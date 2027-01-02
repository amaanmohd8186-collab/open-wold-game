import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Banknote,
  BedDouble,
  BusFront,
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
  Flag,
  Flame,
  Gamepad2,
  Hand,
  Heart,
  Landmark,
  Map as MapIcon,
  Maximize2,
  Moon,
  Music,
  Pause,
  PhoneIncoming,
  Radio,
  RotateCw,
  Scissors,
  Shield,
  ShieldAlert,
  Ship,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Swords,
  Target,
  TrainFront,
  Trophy,
  Users,
  Vault,
  Volume2,
  VolumeX,
  Waves,
  Car,
  FastForward,
  Plane,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  AirdropKind,
  BeardStyleId,
  CustomMapSettings,
  EmoteId,
  Gta6InteriorId,
  GymExerciseId,
  HairStyleId,
  HeistApproach,
  HeistCrewSelection,
  HeistTargetId,
  HudSnapshot,
  InventoryItemId,
  OutfitId,
  PlaneControlAction,
  ProtagonistId,
  RadioStationId,
  RideableKind,
  SideJobKind,
  SquadOrderMode,
  TattooId,
  TimeOfDay,
  TrainControlAction,
  TransitControlAction,
  TransitMode,
  TurnSignalMode,
  VehicleKind,
  WeaponAttachmentFlags,
  WeaponId,
} from '../game/types';
import { GYM_STATIONS } from '../game/uiMeta';
import { CHAPTER_MISSIONS } from '../game/data';
import { HeistPlannerModal } from './HeistPlannerModal';
import { Item3dThumb } from './Item3dThumb';
import { LifestyleModal } from './LifestyleModal';
import { Minimap } from './Minimap';
import { ControlsAndProgressModal } from './ControlsAndProgressModal';
import { MobileTouchControls } from './MobileTouchControls';
import { PhoneModal } from './PhoneModal';
import { WorldMapModal } from './WorldMapModal';

interface GameHUDProps {
  hud: HudSnapshot;
  itemIcons?: Record<string, string>;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onSetDayCycleAuto: (auto: boolean) => void;
  onCycleWeather: () => void;
  onCycleCamera: () => void;
  onCycleScopeZoom?: () => void;
  onToggleInteriorCamera?: () => void;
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
  onUploadGlb: (files: File | File[]) => void;
  onClearGlb: () => void;
  onFlipGlbFacing?: () => void;
  onApplyGlbTexture?: (files: File[]) => void;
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
  onSwingCricketBat: (kind?: 'loft' | 'drive' | 'defend') => void;
  onAdjustCricketAim: (delta: number) => void;
  onStopCricket: () => void;
  onToggleTrailerHitch: () => void;
  onHotwireAttempt: () => void;
  onCancelHotwire: () => void;
  onServeDhabaOrder: (dishId: 'chai' | 'paratha' | 'lassi' | 'samosa') => void;
  onStartDhabaShift: () => void;
  onStartRallyTriathlon: (kind: 'chiliad_rally' | 'triathlon') => void;
  onStartSniperContract: () => void;
  onTravelToIndiaState: (stateId: string, startAtGate?: boolean) => void;
  onCabToAirportGate: () => void;
  onSkipAirportFlight: () => void;
  onCancelAirportFlight: () => void;
  onCycleAirportView?: () => void;
  onExitParkedPlane?: () => void;
  onAirportControl?: (action: PlaneControlAction) => void;
  onToggleVipSiren: () => void;
  onSetBeardStyle: (id: BeardStyleId) => void;
  onSetTattooStyle: (id: TattooId) => void;
  onRecruitGroveHomie: () => void;
  onLowriderInput: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onShootBasketball: () => void;
  onStartSchoolChallenge: (kind: 'driving' | 'flight') => void;
  onCancelSchool: () => void;
  onToggleCover?: () => void;
  onPhoneOpenChange?: (open: boolean) => void;
  onSetTurnSignal?: (mode: TurnSignalMode) => void;
  onToggleSeatbelt?: () => void;
  onLookBehind?: (active: boolean) => void;
  onWheelieControl?: (pressed: boolean) => void;
  onClaimTrunkItem?: (item: 'ammoMags' | 'medkits' | 'vests' | 'chai') => void;
  onCloseTrunk?: () => void;
  onRefillTrunkStash?: () => void;
  onBookCabRide?: (preferAuto: boolean) => void;
  onToggleCabHurry?: () => void;
  onSkipCabRide?: () => void;
  onCancelCabRide?: () => void;
  onFishingAction?: () => void;
  onCancelFishing?: () => void;
  onToggleDrone?: () => void;
  onDroneEmp?: () => void;
  onSnapDronePhoto?: () => void;
  onCycleDroneVision?: () => void;
  onToggleBulletTime?: () => void;
  onOpenGunWorkbench?: () => void;
  onPlayTrailer?: () => void;
  onToggleFestiveMode?: () => void;
  onTravelByTrain?: (stateId: string, startAtStation?: boolean) => void;
  onAutoToRailwayStation?: () => void;
  onSkipRailwayJourney?: () => void;
  onCancelRailwayJourney?: () => void;
  onCycleRailwayView?: () => void;
  onExitParkedTrain?: () => void;
  onRailwayControl?: (action: TrainControlAction) => void;
  onSetCustomGlbScale?: (scale: number) => void;
  onSetCustomGlbArmRelax?: (offset: number) => void;
  onUploadCustomVehicle?: (files: File | File[]) => void;
  onFlipCustomVehicleFacing?: () => void;
  onClearCustomVehicle?: () => void;
  onUploadCustomMap?: (files: File | File[]) => void;
  onUpdateCustomMapSettings?: (patch: Partial<CustomMapSettings>) => void;
  onTeleportToCustomMap?: () => void;
  onClearCustomMap?: () => void;
  onUploadCustomPlaylist?: (files: File | File[]) => void;
  onTogglePlaylistPlayback?: () => void;
  onNextPlaylistTrack?: () => void;
  onPrevPlaylistTrack?: () => void;
  onClearCustomPlaylist?: () => void;
  onFireGrapple?: () => void;
  onToggleWingsuit?: () => void;
  onToggleDiwaliMode?: () => void;
  onToggleHoliMode?: () => void;
  onLaunchFirework?: () => void;
  onThrowGulal?: () => void;
  onSpawnFunRide?: (kind: RideableKind) => void;
  onExitFunRide?: () => void;
  onOpenBharatMap?: () => void;
  onToggleVoiceMuted?: () => void;
  onNpcSocialAction?: (action: 'greet' | 'threaten' | 'rob') => void;
  onIntimidateWitness?: () => void;
  onSurrenderToPolice?: () => void;
  onBribePolice?: () => void;
  onTriggerRandomStreetEvent?: () => void;
  onInteractStreetEvent?: () => void;
  onEnterGta6Interior?: (id: Exclude<Gta6InteriorId, null>) => void;
  onExitGta6Interior?: () => void;
  onShowroomTestDrive?: (kind: VehicleKind) => void;
  onShowroomBuy?: (kind: VehicleKind) => void;
  onSupermartBuy?: (item: 'chai' | 'lassi' | 'medkit') => void;
  onSupermartRob?: () => void;
  onPenthouseAction?: (
    action: 'sit' | 'tv' | 'wardrobe' | 'sleep' | 'heal' | 'theme' | 'garage' | 'war_table' | 'stock_desk' | 'trophy_rack',
  ) => void;
  onBuyStock?: (symbol: string, qty: number) => void;
  onSellStock?: (symbol: string, qty: number) => void;
  onStartStockSabotage?: (symbol: string) => void;
  onLaunchVipMotorcade?: () => void;
  onTriggerNemesisAmbush?: (id?: string) => void;
  onToggleSniperThermal?: () => void;
  onHospitalAction?: (action: 'heal' | 'medkit' | 'rest') => void;
  onPoliceHqAction?: (action: 'bail' | 'armor' | 'ammo' | 'tipoff') => void;
  onStartGymExercise?: (id: GymExerciseId, startSet?: boolean) => void;
  onTriggerGymMiniGame?: () => void;
  onStopGymSet?: () => void;
  onExitGymStation?: () => void;
  onBuyGymShake?: () => void;
  onSalonAction?: (action: 'barber' | 'tattoo' | 'stand' | 'hair' | 'beard' | 'ink' | 'studio') => void;
  onFightClubAction?: (action: 'surface' | 'start' | 'next' | 'stop' | 'jab' | 'heavy' | 'block' | 'dodge') => void;
  onMegaGarageAction?: (action: 'select' | 'paint' | 'swap' | 'drive' | 'mod' | 'penthouse', slot?: number) => void;
  onStadiumAction?: (action: 'start_football' | 'stop_football' | 'shoot_left' | 'shoot_center' | 'shoot_right' | 'cricket') => void;
  onTravelByTransit?: (stateId: string, mode: TransitMode, startAtHub?: boolean) => void;
  onAutoToTransitHub?: () => void;
  onSkipTransitJourney?: () => void;
  onSkipCutscene?: () => void;
  onResolveTacticalChoice?: (pick: 'honor' | 'rogue') => void;
  onDismissIncomingCall?: () => void;
  onCancelTransitJourney?: () => void;
  onCycleTransitView?: () => void;
  onTransitControl?: (action: TransitControlAction) => void;
  onCycleMetroView?: () => void;
  onOpenHeistPlanner?: () => void;
  onStartPlannedHeist?: (target: HeistTargetId, approach: HeistApproach, crew: HeistCrewSelection) => void;
  onAutoStageHeist?: () => void;
  onTriggerHeistBreach?: () => void;
  onCancelPlannedHeist?: () => void;
  onSetSquadOrder?: (order: SquadOrderMode) => void;
  onCycleCustomAmmo?: () => void;
  onRequestAirdrop?: (kind?: AirdropKind) => void;
  onTriggerPlateSwap?: () => void;
  onInteractNightclub?: () => void;
  onTriggerClubRaid?: () => void;
  onTriggerHarpoon?: () => void;
  onTriggerWingsuitPad?: () => void;
  onShowroomRestockAndPlate?: () => void;
  onCoopMissionSwitch?: () => void;
  onTriggerSetPieceAction?: () => void;
  onSkipVillainIntro?: () => void;
}

const WantedStar: React.FC<{ active: boolean; icons?: Record<string, string> }> = ({ active, icons }) => {
  const src = active ? icons?.star_active : icons?.star_inactive;
  if (src) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`h-4 w-4 object-contain lg:h-[18px] lg:w-[18px] ${
          active ? 'drop-shadow-[0_0_5px_rgba(244,63,94,0.85)]' : 'opacity-70'
        }`}
      />
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" className="lg:h-4 lg:w-4" aria-hidden="true">
      <polygon
        points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"
        fill={active ? '#f43f5e' : 'none'}
        stroke={active ? '#fda4af' : '#64748b'}
        strokeWidth="1.7"
      />
    </svg>
  );
};

const HAIR_HEX: Record<ProtagonistId, Record<HairStyleId, string>> = {
  jason: { default: '#4a3424', blonde: '#d9a441', crimson: '#7f1d1d', fade: '#18181b' },
  lucia: { default: '#1c1412', blonde: '#c29248', crimson: '#881337', fade: '#09090b' },
};

const OUTFIT_HEX: Record<ProtagonistId, Record<OutfitId, string>> = {
  jason: { vice: '#18181b', kurta: '#d97706', tactical: '#334155', neon: '#0284c7', warrior: '#d29c76' },
  lucia: { vice: '#2c332d', kurta: '#f59e0b', tactical: '#18181b', neon: '#9333ea', warrior: '#7c3aed' },
};

const OUTFIT_BG_CLASS: Record<ProtagonistId, Record<OutfitId, string>> = {
  jason: {
    vice: 'from-[#27272a]/85 via-[#0f172a] to-[#06090f]',
    kurta: 'from-[#d97706]/75 via-[#1c1917] to-[#090d16]',
    tactical: 'from-[#334155]/85 via-[#0f172a] to-[#020617]',
    neon: 'from-[#0284c7]/80 via-[#0f172a] to-[#082f49]',
    warrior: 'from-[#b45309]/80 via-[#291509] to-[#090705]',
  },
  lucia: {
    vice: 'from-[#3f4a3c]/85 via-[#181f1a] to-[#090d0b]',
    kurta: 'from-[#f59e0b]/75 via-[#1c1917] to-[#090d16]',
    tactical: 'from-[#334155]/85 via-[#0f172a] to-[#020617]',
    neon: 'from-[#9333ea]/80 via-[#1e1038] to-[#090d16]',
    warrior: 'from-[#6d28d9]/85 via-[#1e1038] to-[#080612]',
  },
};

const ProtagonistPortrait: React.FC<{
  who: ProtagonistId;
  outfit: OutfitId;
  hair: HairStyleId;
  sunglasses: boolean;
  mask: boolean;
  wanted: number;
  icons?: Record<string, string>;
}> = ({ who, outfit, hair, sunglasses, mask, wanted, icons }) => {
  const skin = who === 'jason' ? '#d29c76' : '#c68863';
  const hairCol = HAIR_HEX[who][hair];
  const topCol = OUTFIT_HEX[who][outfit];
  const suffix = `${sunglasses ? '_shades' : ''}${mask ? '_mask' : ''}`;
  const portraitSrc = icons?.[`portrait_${who}${suffix}`] ?? icons?.[`portrait_${who}`];
  return (
    <div
      className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_3px_10px_rgba(0,0,0,0.6)] lg:h-11 lg:w-11 ${
        OUTFIT_BG_CLASS[who][outfit]
      } ${wanted > 0 ? 'border-[#f43f5e] shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'border-[#22d3ee]/55'}`}
    >
      {portraitSrc ? (
        <img
          src={portraitSrc}
          alt={who === 'lucia' ? 'Kavya' : 'Arjun'}
          draggable={false}
          className="h-full w-full scale-110 object-cover object-top drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]"
        />
      ) : (
        <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="viceBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={who === 'lucia' ? '#881337' : '#0f766e'} stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" fill="url(#viceBg)" />
          <path d="M5,40 C7,30 13,27 20,27 C27,27 33,30 35,40 Z" fill={topCol} />
          <rect x="17" y="22" width="6" height="7" rx="2" fill={skin} />
          {who === 'lucia' && <ellipse cx="29" cy="18" rx="4" ry="7" fill={hairCol} />}
          <ellipse cx="20" cy="16.5" rx="7.2" ry="8.4" fill={skin} />
          <path d="M12.5,15 C12.5,8.5 16,6.5 20,6.5 C24,6.5 27.5,8.5 27.5,15 C25,11.5 15,11.5 12.5,15 Z" fill={hairCol} />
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
          {mask ? (
            <path d="M13.2,17.8 L26.8,17.8 L25.2,23.8 C22,25.2 18,25.2 14.8,23.8 Z" fill="#18181b" />
          ) : (
            <path d="M17.5,20.5 Q20,22 22.5,20.5" stroke="#7c2d12" strokeWidth="1" fill="none" strokeLinecap="round" />
          )}
        </svg>
      )}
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
  onCycleScopeZoom,
  onToggleInteriorCamera,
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
  onFlipGlbFacing,
  onApplyGlbTexture,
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
  onAdjustCricketAim,
  onStopCricket,
  onToggleTrailerHitch,
  onHotwireAttempt,
  onCancelHotwire,
  onServeDhabaOrder,
  onStartDhabaShift,
  onStartRallyTriathlon,
  onStartSniperContract,
  onTravelToIndiaState,
  onCabToAirportGate,
  onSkipAirportFlight,
  onCancelAirportFlight,
  onCycleAirportView,
  onExitParkedPlane,
  onAirportControl,
  onToggleVipSiren,
  onSetBeardStyle,
  onSetTattooStyle,
  onRecruitGroveHomie,
  onLowriderInput,
  onShootBasketball,
  onStartSchoolChallenge,
  onCancelSchool,
  onToggleCover,
  onPhoneOpenChange,
  onSetTurnSignal,
  onToggleSeatbelt,
  onLookBehind,
  onWheelieControl,
  onClaimTrunkItem,
  onCloseTrunk,
  onRefillTrunkStash,
  onBookCabRide,
  onToggleCabHurry,
  onSkipCabRide,
  onCancelCabRide,
  onFishingAction,
  onCancelFishing,
  onToggleDrone,
  onDroneEmp,
  onSnapDronePhoto,
  onCycleDroneVision,
  onToggleBulletTime,
  onOpenGunWorkbench,
  onPlayTrailer,
  onToggleFestiveMode,
  onTravelByTrain,
  onAutoToRailwayStation,
  onSkipRailwayJourney,
  onCancelRailwayJourney,
  onCycleRailwayView,
  onExitParkedTrain,
  onRailwayControl,
  onSetCustomGlbScale,
  onSetCustomGlbArmRelax,
  onUploadCustomVehicle,
  onFlipCustomVehicleFacing,
  onClearCustomVehicle,
  onUploadCustomMap,
  onUpdateCustomMapSettings,
  onTeleportToCustomMap,
  onClearCustomMap,
  onUploadCustomPlaylist,
  onTogglePlaylistPlayback,
  onNextPlaylistTrack,
  onPrevPlaylistTrack,
  onClearCustomPlaylist,
  onFireGrapple,
  onToggleWingsuit,
  onToggleDiwaliMode,
  onToggleHoliMode,
  onLaunchFirework,
  onThrowGulal,
  onSpawnFunRide,
  onExitFunRide,
  onOpenBharatMap,
  onToggleVoiceMuted,
  onNpcSocialAction,
  onIntimidateWitness,
  onSurrenderToPolice,
  onBribePolice,
  onTriggerRandomStreetEvent,
  onInteractStreetEvent,
  onEnterGta6Interior,
  onExitGta6Interior,
  onShowroomTestDrive,
  onShowroomBuy,
  onSupermartBuy,
  onSupermartRob,
  onPenthouseAction,
  onBuyStock,
  onSellStock,
  onStartStockSabotage,
  onLaunchVipMotorcade,
  onTriggerNemesisAmbush,
  onToggleSniperThermal,
  onHospitalAction,
  onPoliceHqAction,
  onStartGymExercise,
  onTriggerGymMiniGame,
  onStopGymSet,
  onExitGymStation,
  onBuyGymShake,
  onSalonAction,
  onFightClubAction,
  onMegaGarageAction,
  onStadiumAction,
  onTravelByTransit,
  onAutoToTransitHub,
  onSkipTransitJourney,
  onSkipCutscene,
  onResolveTacticalChoice,
  onDismissIncomingCall,
  onCancelTransitJourney,
  onCycleTransitView,
  onTransitControl,
  onCycleMetroView,
  onOpenHeistPlanner,
  onStartPlannedHeist,
  onAutoStageHeist,
  onTriggerHeistBreach,
  onCancelPlannedHeist,
  onSetSquadOrder,
  onCycleCustomAmmo,
  onRequestAirdrop,
  onTriggerPlateSwap,
  onInteractNightclub,
  onTriggerClubRaid,
  onTriggerHarpoon,
  onTriggerWingsuitPad,
  onShowroomRestockAndPlate,
  onCoopMissionSwitch,
  onTriggerSetPieceAction,
  onSkipVillainIntro,
  itemIcons,
}) => {
  const [dockOpen, setDockOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [transitHudCollapsed, setTransitHudCollapsed] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [stocksTabNonce, setStocksTabNonce] = useState(0);
  const [gymMenuOpen, setGymMenuOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [heistPlannerOpen, setHeistPlannerOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<'progress' | 'controls'>('progress');
  const [showQuickTips, setShowQuickTips] = useState(false);
  const [touchMode, setTouchMode] = useState<boolean>(isCompactTouchDevice);
  const lastOpenMapSignalRef = useRef(hud.openMapSignal);
  const lastHeistSignalRef = useRef(hud.gta6.openHeistPlannerSignal);
  const lastOpenStocksSignalRef = useRef(hud.gta6Realism?.openStocksSignal ?? 0);
  const transitLookPointerId = useRef<number | null>(null);
  const transitLastLookPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isTransitCinematic = Boolean(
    (hud.airportFlight &&
      (hud.airportFlight.isInspectingParked || hud.airportFlight.phase !== 'going_to_airport')) ||
      (hud.railwayJourney &&
        (hud.railwayJourney.isInspectingParked || hud.railwayJourney.phase !== 'going_to_station')),
  );
  const canDragTransitLook = Boolean(
    (hud.airportFlight && hud.airportFlight.canToggleView && hud.airportFlight.isInsideView) ||
      (hud.railwayJourney &&
        !hud.airportFlight &&
        hud.railwayJourney.canToggleView &&
        hud.railwayJourney.isInsideView) ||
      (hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney &&
        hud.transitJourney.canToggleView &&
        hud.transitJourney.isInsideView) ||
      (hud.isRidingMetro &&
        !hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney &&
        hud.metroViewMode !== undefined &&
        hud.metroViewMode !== 'outside') ||
      (!touchMode &&
        Boolean(hud.gta6.gym?.activeMachine || hud.gta6.salon?.chair || hud.gta6.fightClub?.active)),
  );

  useEffect(() => {
    onPhoneOpenChange?.(phoneOpen);
  }, [phoneOpen, onPhoneOpenChange]);

  useEffect(() => {
    if (hud.openMapSignal !== lastOpenMapSignalRef.current) {
      lastOpenMapSignalRef.current = hud.openMapSignal;
      setMapOpen(true);
    }
  }, [hud.openMapSignal]);

  useEffect(() => {
    if (hud.gta6.openHeistPlannerSignal !== lastHeistSignalRef.current) {
      lastHeistSignalRef.current = hud.gta6.openHeistPlannerSignal;
      setHeistPlannerOpen(true);
    }
  }, [hud.gta6.openHeistPlannerSignal]);

  useEffect(() => {
    const sig = hud.gta6Realism?.openStocksSignal ?? 0;
    if (sig !== lastOpenStocksSignalRef.current) {
      lastOpenStocksSignalRef.current = sig;
      if (sig > 0) {
        setStocksTabNonce((n) => n + 1);
        setPhoneOpen(true);
      }
    }
  }, [hud.gta6Realism?.openStocksSignal]);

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
      if (e.code === 'F1') {
        e.preventDefault();
        setGuideTab('controls');
        setGuideOpen((v) => !v);
      } else if (e.code === 'KeyP' && !e.shiftKey) {
        setPhoneOpen((v) => !v);
      } else if (e.code === 'KeyM') {
        setMapOpen((v) => !v);
      } else if (e.code === 'Escape') {
        setMapOpen(false);
        setPhoneOpen(false);
        setGuideOpen(false);
        setToolsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const characterLabel = hud.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair';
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
                                : hud.nearbySpot?.kind === 'metro_station' ||
                                    hud.nearbySpot?.kind === 'biome_railway'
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
                                                : hud.nearbySpot?.kind === 'basketball'
                                                  ? Trophy
                                                  : hud.nearbySpot?.kind === 'eat_cluckin'
                                                    ? Coffee
                                                    : hud.nearbySpot?.kind === 'lowrider_meet'
                                                      ? Music
                                                      : hud.nearbySpot?.kind === 'burglary'
                                                        ? ShieldAlert
                                                        : hud.nearbySpot?.kind === 'tattoo'
                                                          ? Scissors
                                                          : hud.nearbySpot?.kind === 'recruit_homie'
                                                            ? Users
                                                            : hud.nearbySpot?.kind === 'dhaba_shift'
                                                              ? Coffee
                                                              : hud.nearbySpot?.kind === 'triathlon'
                                                                ? Trophy
                                                                : hud.nearbySpot?.kind === 'school' ||
                                                                    hud.nearbySpot?.kind === 'spray_tag' ||
                                                                    hud.nearbySpot?.kind === 'chiliad_rally'
                                                                  ? Flag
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
    my_playlist: hud.funExtras.playlistTrackName
      ? hud.funExtras.playlistTrackName.slice(0, 14)
      : 'My MP3',
  };
  const radioLabel = radioLabels[hud.radioStation];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between pl-[max(0.4rem,env(safe-area-inset-left))] pr-[max(0.4rem,env(safe-area-inset-right))] pt-[max(0.35rem,env(safe-area-inset-top))] pb-1.5 sm:px-4 sm:py-3 lg:p-5 [@media(max-height:500px)]:pt-[max(0.25rem,env(safe-area-inset-top))] [@media(max-height:500px)]:pb-1">
      {/* Nitro Active Edge Speed Glow */}
      {hud.nitroActive && hud.mode === 'driving' && !hud.outcomeOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 border-[3px] border-[#22d3ee]/45 shadow-[inset_0_0_85px_rgba(34,211,238,0.28)]"
        />
      )}
      {/* 21:9 Cinema Letterbox Bars (Director Mode or 8s Action Replay) */}
      {(hud.cinematic?.directorMode || hud.cinematic?.replayActive) && !hud.outcomeOverlay && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 right-0 left-0 z-30 h-[9vh] bg-black/95 transition-all duration-300"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 h-[9vh] bg-black/95 transition-all duration-300"
          />
          <div className="pointer-events-auto fixed bottom-[2vh] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-white/15 bg-[#090d16]/88 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md">
            <span className="text-amber-300 uppercase tracking-wider">
              {hud.cinematic.replayActive
                ? `Replay ${hud.cinematic.replayProgressPct}%`
                : hud.cinematic.directorAngleLabel}
            </span>
            {!hud.cinematic.replayActive && (
              <>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('bharat:cinematic_next_angle'))}
                  className="cursor-pointer rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] hover:bg-white/20"
                >
                  Next Cut
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('bharat:cinematic_slowmo'))}
                  className={`cursor-pointer rounded border px-2 py-0.5 text-[10px] ${
                    hud.cinematic.directorSlowMo
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                      : 'border-white/15 bg-white/10 text-slate-200'
                  }`}
                >
                  Slow-Mo
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('bharat:cinematic_grade'))}
                  className="cursor-pointer rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-200 hover:bg-amber-500/25"
                >
                  Look: {hud.cinematic.colorGrade.replace('_', ' ')}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent(
                    hud.cinematic?.replayActive ? 'bharat:cinematic_stop_replay' : 'bharat:cinematic_director',
                  ),
                )
              }
              className="cursor-pointer rounded border border-rose-400/45 bg-rose-500/20 px-2 py-0.5 text-[10px] text-rose-200 hover:bg-rose-500/30"
            >
              Exit
            </button>
          </div>
        </>
      )}
      {/* Compact Live Stunt Park Scorebar (shown only inside arena) */}
      {hud.stuntChampionship?.insideArena && !hud.streetLeague?.active && !hud.outcomeOverlay && (
        <div className="pointer-events-none fixed top-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-cyan-400/45 bg-[#090d16]/88 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md">
          <span className="text-cyan-300 uppercase tracking-wider">Stunt Park</span>
          <span className="text-white/25">|</span>
          <span>
            Rings <span className="font-mono-num text-cyan-200">{hud.stuntChampionship.ringsCleared}/{hud.stuntChampionship.totalRings}</span>
          </span>
          <span>
            Jump <span className="font-mono-num text-amber-300">{hud.stuntChampionship.currentJumpDistM}m</span>
          </span>
          <span className="hidden sm:inline">
            Best <span className="font-mono-num text-emerald-300">{hud.stuntChampionship.bestJumpDistM}m</span>
          </span>
          {hud.stuntChampionship.runTimeSec > 0 && (
            <span className="font-mono-num text-slate-300">{hud.stuntChampionship.runTimeSec.toFixed(1)}s</span>
          )}
        </div>
      )}
      {/* Compact Live Street Drag & Drift League Overlay */}
      {hud.streetLeague?.active && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed top-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-rose-400/50 bg-[#090d16]/92 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md">
          <span className="font-bold tracking-wider text-rose-300 uppercase">
            {hud.streetLeague.mode === 'drag' ? 'Drag Race' : 'Drift League'}
          </span>
          <span className="text-white/25">|</span>
          {hud.streetLeague.phase === 'countdown' ? (
            <span className="font-display text-sm font-extrabold text-amber-300">
              {hud.streetLeague.countdownSec > 0 ? `START IN ${hud.streetLeague.countdownSec}` : 'GO!'}
            </span>
          ) : hud.streetLeague.phase === 'done' ? (
            <span className="font-bold text-emerald-300">{hud.streetLeague.lastResult || 'Finished!'}</span>
          ) : hud.streetLeague.mode === 'drag' ? (
            <span className="font-mono-num text-cyan-200">{hud.streetLeague.elapsedSec.toFixed(1)}s</span>
          ) : (
            <>
              <span className="font-mono-num text-amber-300">{hud.streetLeague.driftScore} pts</span>
              <span className="font-mono-num text-slate-300">{Math.max(0, Math.round(32 - hud.streetLeague.elapsedSec))}s</span>
            </>
          )}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('bharat:cancel_street_league'))}
            className="cursor-pointer rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-white/20"
          >
            Exit
          </button>
        </div>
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
                    className={`absolute flex h-14 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 text-center transition-transform hover:scale-105 ${
                      selected
                        ? 'border-[#f43f5e] bg-[#f43f5e] text-white shadow-lg'
                        : 'border-white/15 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]'
                    }`}
                  >
                    <Item3dThumb id={w.id} icons={itemIcons} label={w.shortName} size="xs" className="mb-0.5 h-6 w-6 border-0 bg-transparent shadow-none" />
                    <span className="max-w-full truncate text-[9px] leading-tight font-bold">{w.shortName}</span>
                    {!w.isMelee && (
                      <span className="font-mono-num text-[8px] leading-tight opacity-85">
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

      {/* Lowrider Hydraulics Rhythm Contest Overlay */}
      {hud.lowriderBattle && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed bottom-24 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 rounded-2xl border border-[#22c55e]/65 bg-[#090d16]/94 px-5 py-3 shadow-2xl">
          <div className="flex w-full items-center justify-between gap-4 text-xs font-bold">
            <span className="text-[#4ade80]">LOWRIDER HYDRAULICS</span>
            <span className="font-mono-num text-[#22d3ee]">
              {hud.lowriderBattle.score}/{hud.lowriderBattle.targetScore}
            </span>
            <span className="font-mono-num text-[#facc15]">
              {Math.ceil(hud.lowriderBattle.timeLeft)}s
            </span>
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
              const active = hud.lowriderBattle?.targetKey === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => onLowriderInput(dir)}
                  className={`flex h-12 w-12 cursor-pointer flex-col items-center justify-center rounded-xl border-2 font-bold transition-transform active:scale-95 ${
                    active
                      ? 'scale-105 border-[#22d3ee] bg-[#22c55e] text-[#052e16] shadow-lg'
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

      {/* Grove Street Basketball Shooting Overlay */}
      {hud.basketballState && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed bottom-24 left-1/2 z-20 flex w-[270px] -translate-x-1/2 flex-col items-center gap-2 rounded-2xl border border-[#f97316]/70 bg-[#090d16]/94 px-4 py-3 shadow-2xl">
          <div className="flex w-full items-center justify-between text-xs font-bold">
            <span className="text-[#fb923c]">GROVE HOOPS</span>
            <span className="font-mono-num text-[#34d399]">Pts: {hud.basketballState.points}</span>
            <span className="font-mono-num text-[#facc15]">
              Shots: {hud.basketballState.shotsLeft}
            </span>
          </div>
          <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/15 bg-[#141c2b]">
            <div
              className="absolute top-0 bottom-0 border-x border-[#4ade80] bg-[#22c55e]/35"
              style={{ left: '38%', width: '24%' }}
            />
            <div
              className="absolute top-0 bottom-0 w-2 rounded-full bg-[#f43f5e]"
              style={{ left: `calc(${Math.max(2, Math.min(98, hud.basketballState.meterPct))}% - 4px)` }}
            />
          </div>
          <button
            type="button"
            onClick={onShootBasketball}
            className="flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#f97316] text-xs font-extrabold tracking-wide text-[#0b101a] uppercase shadow-md hover:bg-[#fb923c] active:scale-[0.98]"
          >
            SHOOT BALL [SPACE]
          </button>
        </div>
      )}

      {/* Night Stealth Burglary Noise & Crates Overlay */}
      {hud.burglaryState && !hud.outcomeOverlay && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-20 flex w-[270px] -translate-x-1/2 flex-col gap-1.5 rounded-2xl border border-[#a855f7]/70 bg-[#090d16]/94 px-4 py-2.5 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#c084fc]">NIGHT BURGLARY</span>
            <span className="font-mono-num text-[#34d399]">
              +${hud.burglaryState.cashLooted.toLocaleString()}
            </span>
            <span className="font-mono-num text-[#facc15]">
              {Math.ceil(hud.burglaryState.timeLeft)}s
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#e2e8f0]">
            <span>Crates Left: {hud.burglaryState.cratesLeft}/{hud.burglaryState.totalCrates}</span>
            <span className="font-mono-num font-bold text-[#fda4af]">
              Noise {Math.round(hud.burglaryState.noisePct)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full transition-[width] duration-75 ${
                hud.burglaryState.noisePct >= 75
                  ? 'bg-[#ef4444]'
                  : hud.burglaryState.noisePct >= 45
                    ? 'bg-[#f59e0b]'
                    : 'bg-[#22d3ee]'
              }`}
              style={{ width: `${Math.min(100, hud.burglaryState.noisePct)}%` }}
            />
          </div>
        </div>
      )}

      {/* Driving & Flight School Gate Tracker */}
      {hud.schoolState && !hud.outcomeOverlay && (
        <div className="pointer-events-auto fixed bottom-24 left-1/2 z-20 flex items-center gap-3 rounded-2xl border border-[#38bdf8]/70 bg-[#090d16]/94 px-4 py-2.5 shadow-2xl">
          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#38bdf8] uppercase">
              {hud.schoolState.title}
            </div>
            <div className="font-mono-num text-xs font-semibold text-[#f8fafc]">
              Gate {hud.schoolState.gateIndex + 1}/{hud.schoolState.totalGates} ·{' '}
              <span className="text-[#facc15]">{Math.ceil(hud.schoolState.timeLeft)}s</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelSchool}
            className="min-h-[34px] cursor-pointer rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/15 px-2.5 text-[11px] font-bold text-[#fda4af] hover:bg-[#f43f5e]/25"
          >
            Quit
          </button>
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

      {/* High-Speed Cinematic Motion Blur, Chromatic Tunnel & Nitro Speed-Lines (GPU Composited) */}
      {hud.mode === 'driving' &&
        !hud.outcomeOverlay &&
        (hud.nitroActive || hud.speedKmh >= 95) && (() => {
          const speedFactor = Math.min(1, Math.max(0, (hud.speedKmh - 95) / 145));
          const blurPx = hud.nitroActive
            ? Math.min(10, 4.5 + speedFactor * 5.5)
            : Math.min(6.5, speedFactor * 6.5);
          const streakOpacity = hud.nitroActive
            ? 0.58
            : Math.min(0.38, 0.06 + speedFactor * 0.32);
          return (
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
              {/* Peripheral Radial Motion Blur Ring (keeps center road crisp) */}
              <div
                className="absolute inset-0 transition-opacity duration-150"
                style={{
                  opacity: hud.nitroActive ? 0.92 : Math.min(0.78, speedFactor * 0.9),
                  backdropFilter: `blur(${blurPx.toFixed(1)}px) saturate(${hud.nitroActive ? 1.32 : 1.08})`,
                  WebkitBackdropFilter: `blur(${blurPx.toFixed(1)}px) saturate(${hud.nitroActive ? 1.32 : 1.08})`,
                  WebkitMaskImage:
                    'radial-gradient(ellipse at 50% 52%, transparent 38%, rgba(0,0,0,0.42) 66%, rgba(0,0,0,1) 96%)',
                  maskImage:
                    'radial-gradient(ellipse at 50% 52%, transparent 38%, rgba(0,0,0,0.42) 66%, rgba(0,0,0,1) 96%)',
                }}
              />
              {/* Directional Radial Speed Streaks */}
              <div
                className="absolute -inset-8 transition-opacity duration-150"
                style={{
                  opacity: streakOpacity,
                  transform: hud.nitroActive ? 'scale(1.06)' : 'scale(1.02)',
                  backgroundImage: hud.nitroActive
                    ? 'repeating-conic-gradient(from 4deg at 50% 52%, rgba(34,211,238,0.48) 0deg 0.85deg, transparent 0.85deg 4.8deg, rgba(251,146,60,0.34) 4.8deg 5.3deg, transparent 5.3deg 9.5deg, rgba(244,63,94,0.28) 9.5deg 10deg, transparent 10deg 14deg)'
                    : 'repeating-conic-gradient(from 0deg at 50% 52%, rgba(248,250,252,0.28) 0deg 0.65deg, transparent 0.65deg 8.5deg)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse at 50% 52%, transparent 42%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,1) 100%)',
                  maskImage:
                    'radial-gradient(ellipse at 50% 52%, transparent 42%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,1) 100%)',
                }}
              />
              {/* Subtle Chromatic Nitro Edge Tunnel Vignette */}
              {(hud.nitroActive || hud.speedKmh >= 165) && (
                <div
                  className="absolute inset-0 transition-opacity duration-150"
                  style={{
                    opacity: hud.nitroActive ? 0.52 : Math.min(0.32, (hud.speedKmh - 165) / 140),
                    boxShadow: hud.nitroActive
                      ? 'inset 0 0 110px rgba(6,182,212,0.55), inset 0 0 220px rgba(244,63,94,0.28)'
                      : 'inset 0 0 120px rgba(15,23,42,0.6)',
                  }}
                />
              )}
            </div>
          );
        })()}



      {/* Real Glass Optical Sniper Scope Overlay */}
      {hud.isSniperScoped && (() => {
        const swayPxX = (hud.scopeSwayX ?? 0) * 680;
        const swayPxY = (hud.scopeSwayY ?? 0) * 680 - (hud.scopeRecoil ?? 0) * 16;
        const recoilScale = 1 + (hud.scopeRecoil ?? 0) * 0.045;
        const thermalOn = Boolean(hud.gta6Realism?.sniperThermalOn);
        const reticleColor = hud.aimTargetHostile ? '#f43f5e' : thermalOn ? '#fbbf24' : '#22d3ee';
        const zoomLabel = `${hud.scopeZoom ?? 4}X`;
        const rangeLabel = hud.scopeRangeMeters && hud.scopeRangeMeters < 180 ? `${hud.scopeRangeMeters}m` : '---';
        return (
          <div
            className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            {/* Eyepiece vignette + subtle cyan or FLIR thermal glass coating */}
            <div
              className="absolute inset-0"
              style={{
                background: thermalOn
                  ? 'radial-gradient(circle at center, rgba(251,146,60,0.16) 0%, rgba(14,116,144,0.22) 26%, rgba(15,23,42,0.62) 31%, rgba(2,6,14,0.97) 36%, #000 48%)'
                  : 'radial-gradient(circle at center, rgba(186,230,253,0.03) 0%, rgba(56,189,248,0.07) 26%, rgba(15,23,42,0.55) 31%, rgba(2,6,14,0.97) 36%, #000 48%)',
              }}
            />

            {/* Optical glass lens assembly with dynamic breathing sway & recoil kick */}
            <div
              className="relative flex h-[64vmin] w-[64vmin] items-center justify-center will-change-transform"
              style={{
                transform: `translate3d(${swayPxX.toFixed(1)}px, ${swayPxY.toFixed(1)}px, 0) scale(${recoilScale.toFixed(3)})`,
              }}
            >
              <svg viewBox="0 0 240 240" className="h-full w-full drop-shadow-[0_0_12px_rgba(34,211,238,0.22)]">
                <defs>
                  <linearGradient id="lensSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.22" />
                    <stop offset="32%" stopColor="#38bdf8" stopOpacity="0.04" />
                    <stop offset="70%" stopColor="#0ea5e9" stopOpacity="0" />
                    <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.12" />
                  </linearGradient>
                  <radialGradient id="glassEdge" cx="50%" cy="50%" r="50%">
                    <stop offset="82%" stopColor="transparent" />
                    <stop offset="94%" stopColor="#0891b2" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#020617" stopOpacity="0.92" />
                  </radialGradient>
                </defs>

                {/* Coated glass surface & chromatic inner rim */}
                <circle cx="120" cy="120" r="106" fill="url(#lensSheen)" />
                <circle cx="120" cy="120" r="106" fill="url(#glassEdge)" />
                <circle cx="120" cy="120" r="106" fill="none" stroke="#0f172a" strokeWidth="6" />
                <circle cx="120" cy="120" r="103" fill="none" stroke="#38bdf8" strokeOpacity="0.32" strokeWidth="0.9" />
                <circle cx="120" cy="120" r="100" fill="none" stroke="#f43f5e" strokeOpacity="0.12" strokeWidth="0.6" />

                {/* Curved glass specular reflection arc */}
                <path
                  d="M 52 72 A 82 82 0 0 1 118 38"
                  fill="none"
                  stroke="#e0f2fe"
                  strokeOpacity="0.34"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 186 168 A 82 82 0 0 1 132 200"
                  fill="none"
                  stroke="#7dd3fc"
                  strokeOpacity="0.18"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                {/* Outer heavy duplex posts */}
                <line x1="16" y1="120" x2="64" y2="120" stroke="#020617" strokeWidth="2.8" />
                <line x1="176" y1="120" x2="224" y2="120" stroke="#020617" strokeWidth="2.8" />
                <line x1="120" y1="16" x2="120" y2="64" stroke="#020617" strokeWidth="2.8" />
                <line x1="120" y1="176" x2="120" y2="224" stroke="#020617" strokeWidth="2.8" />

                {/* Fine etched crosshair lines */}
                <line x1="16" y1="120" x2="112" y2="120" stroke="#f8fafc" strokeOpacity="0.82" strokeWidth="0.65" />
                <line x1="128" y1="120" x2="224" y2="120" stroke="#f8fafc" strokeOpacity="0.82" strokeWidth="0.65" />
                <line x1="120" y1="16" x2="120" y2="112" stroke="#f8fafc" strokeOpacity="0.82" strokeWidth="0.65" />
                <line x1="120" y1="128" x2="120" y2="224" stroke="#f8fafc" strokeOpacity="0.82" strokeWidth="0.65" />

                {/* Windage mil-dot ticks */}
                {[72, 84, 96, 108, 132, 144, 156, 168].map((x) => (
                  <g key={`wx-${x}`}>
                    <line x1={x} y1={x % 24 === 0 ? 115.5 : 117.5} x2={x} y2={x % 24 === 0 ? 124.5 : 122.5} stroke="#e2e8f0" strokeOpacity="0.8" strokeWidth="0.7" />
                    <circle cx={x} cy="120" r="0.9" fill="#f8fafc" fillOpacity="0.9" />
                  </g>
                ))}

                {/* Elevation / Bullet Drop Compensator (BDC) ticks */}
                {[72, 84, 96, 108, 132, 144, 156, 168].map((y) => (
                  <g key={`wy-${y}`}>
                    <line
                      x1={y > 120 && y % 24 === 0 ? 113 : 117}
                      y1={y}
                      x2={y > 120 && y % 24 === 0 ? 127 : 123}
                      y2={y}
                      stroke={y > 120 ? '#e0f2fe' : '#e2e8f0'}
                      strokeOpacity="0.8"
                      strokeWidth="0.7"
                    />
                    <circle cx="120" cy={y} r="0.9" fill="#f8fafc" fillOpacity="0.9" />
                  </g>
                ))}

                {/* Glowing center precision dot */}
                <circle cx="120" cy="120" r="4.2" fill="none" stroke={reticleColor} strokeOpacity="0.45" strokeWidth="0.6" />
                <circle cx="120" cy="120" r="1.5" fill={reticleColor} />
              </svg>

              {/* Unboxed minimal tabular optics readouts tucked in lower bezel rim */}
              <div className="absolute bottom-[13%] left-1/2 flex -translate-x-1/2 items-center gap-4 font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-200/90 tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                <button
                  type="button"
                  onClick={() => onCycleScopeZoom?.()}
                  className="pointer-events-auto cursor-pointer transition hover:text-white"
                  title="Scroll wheel or click to zoom (4X / 8X / 12X)"
                >
                  {zoomLabel}
                </button>
                <span className="h-2.5 w-px bg-cyan-300/35" />
                <span className={hud.aimTargetHostile ? 'text-rose-400' : thermalOn ? 'text-amber-300' : 'text-cyan-200/90'}>
                  RNG {rangeLabel}
                </span>
                <span className="h-2.5 w-px bg-cyan-300/35" />
                <button
                  type="button"
                  onClick={() => onToggleSniperThermal?.()}
                  className={`pointer-events-auto cursor-pointer rounded border px-2 py-0.5 text-[10px] font-extrabold transition ${
                    thermalOn
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-cyan-400/40 bg-[#0b101a]/80 text-cyan-200 hover:border-amber-300'
                  }`}
                  title="Toggle FLIR Thermal Imaging [T]"
                >
                  {thermalOn ? 'FLIR ON [T]' : 'THERMAL [T]'}
                </button>
              </div>
              <div className="absolute bottom-[7%] left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.22em] text-slate-300/55 uppercase">
                Scroll Zoom · T Thermal
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dynamic Center Aim Reticle (On Foot or Drive-By) + Holographic Red-Dot ADS */}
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
            {hud.isRedDotAds ? (
              <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_0_8px_rgba(244,63,94,0.65)]">
                <circle cx="32" cy="32" r="18" fill="none" stroke={hud.aimTargetHostile ? '#fb7185' : '#f43f5e'} strokeOpacity="0.82" strokeWidth="1.4" />
                <line x1="8" y1="32" x2="18" y2="32" stroke="#f43f5e" strokeOpacity="0.85" strokeWidth="1.4" />
                <line x1="46" y1="32" x2="56" y2="32" stroke="#f43f5e" strokeOpacity="0.85" strokeWidth="1.4" />
                <line x1="32" y1="8" x2="32" y2="18" stroke="#f43f5e" strokeOpacity="0.85" strokeWidth="1.4" />
                <line x1="32" y1="46" x2="32" y2="56" stroke="#f43f5e" strokeOpacity="0.85" strokeWidth="1.4" />
                <circle cx="32" cy="32" r="2.2" fill={hud.aimTargetHostile ? '#fef08a' : '#f43f5e'} />
              </svg>
            ) : (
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
            )}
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
        className={`relative z-10 flex items-start justify-between gap-1 sm:gap-2 lg:gap-4 ${
          hud.hudMinimal ? 'hidden' : ''
        }`}
      >
        {touchMode ? (
          <div className="flex shrink-0 flex-col items-start gap-0.5">
            <Minimap
              playerX={hud.playerX}
              playerZ={hud.playerZ}
              playerHeading={hud.playerHeading}
              district={hud.district}
              blips={hud.blips}
              landmarks={hud.landmarks}
              customWaypoint={hud.customWaypoint}
              gpsRoute={hud.gpsRoute}
              weather={hud.weather}
              wetness={hud.weatherWetness ?? 0}
              onOpenWorldMap={() => setMapOpen(true)}
            />
            {hud.gpsTurnHint && (
              <div className="flex max-w-[88px] items-center gap-1 rounded border border-[#22d3ee]/45 bg-[#0b101a]/95 px-1 py-0.5 text-[9px] font-bold text-[#67e8f9] sm:max-w-[132px] sm:px-1.5 sm:text-[10px]">
                <Compass className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="truncate">{hud.gpsTurnHint}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden w-[120px] shrink-0 sm:block lg:w-[140px]" />
        )}

        {/* Top-Center: Compact Mobile Quick Bar + Story Dialogue Banner */}
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1 sm:max-w-md sm:gap-1.5">
          {touchMode && (
            <div className="pointer-events-auto flex max-w-full flex-nowrap items-center justify-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-[#080d17]/78 px-1.5 py-0.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Open story and settings menu"
                className="flex h-6 shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-[#f8fafc] transition hover:bg-white/10 sm:h-7 sm:px-2 sm:text-xs"
              >
                <SlidersHorizontal className="h-3 w-3 text-[#22d3ee]" />
                <span className="hidden min-[540px]:inline">Menu</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchProtagonist()}
                aria-label="Switch Arjun or Kavya"
                className="flex h-6 shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-[#f8fafc] transition hover:bg-white/10 sm:h-7 sm:px-2 sm:text-[11px]"
              >
                <Users className="h-3 w-3 text-[#f43f5e]" />
                <span className="hidden min-[580px]:inline">{hud.protagonist === 'jason' ? 'Arjun' : 'Kavya'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                aria-label="Open World Map"
                className="flex h-6 shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-[#facc15] transition hover:bg-white/10 sm:h-7 sm:px-2 sm:text-[11px]"
              >
                <MapIcon className="h-3 w-3" />
                <span className="hidden min-[540px]:inline">Map</span>
              </button>
              <button
                type="button"
                onClick={() => setPhoneOpen(true)}
                aria-label="Open smartphone"
                className="flex h-6 shrink-0 items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold text-[#22d3ee] transition hover:bg-white/10 sm:h-7 sm:px-2 sm:text-[11px]"
              >
                <Smartphone className="h-3 w-3" />
                <span className="hidden min-[580px]:inline">Phone</span>
              </button>
              <button
                type="button"
                onClick={onRequestLandscapeFullscreen}
                aria-label="Fullscreen landscape mode"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#22d3ee] transition hover:bg-white/10 sm:h-7 sm:w-7"
              >
                <Maximize2 className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#f8fafc] transition hover:bg-white/10 sm:h-7 sm:w-7"
              >
                <Pause className="h-3 w-3" />
              </button>
            </div>
          )}

          {touchMode && mobileMenuOpen && (
            <div className="pointer-events-auto flex max-h-[68vh] w-[min(92vw,264px)] flex-col gap-2 overflow-y-auto rounded-xl border border-[#f43f5e]/45 bg-[#0b101a]/96 p-2.5 shadow-2xl">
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
                {hud.mode === 'driving' && onToggleInteriorCamera && (
                  <button
                    type="button"
                    onClick={onToggleInteriorCamera}
                    className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-1 text-xs font-semibold ${
                      hud.cameraMode === 'cockpit'
                        ? 'border-[#22d3ee] bg-[#0891b2] text-white'
                        : 'border-[#22d3ee]/40 bg-[#141c2b] text-[#e2e8f0]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{hud.cameraMode === 'cockpit' ? 'Outside' : 'Inside'}</span>
                  </button>
                )}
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
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:toggle_story'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-[#141c2b] px-1 text-xs font-medium text-amber-200"
                >
                  <span>Story</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:toggle_asia_gym'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-orange-400/35 bg-[#141c2b] px-1 text-xs font-medium text-amber-200"
                >
                  <span>Bharat Hub</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:open_bazaar'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-[#141c2b] px-1 text-xs font-medium text-amber-300"
                >
                  <span>Cities Bazaar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:toggle_pro_pack'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-cyan-400/35 bg-[#141c2b] px-1 text-xs font-medium text-cyan-200"
                >
                  <span>Pro Pack</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:launch_space'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-orange-500/35 bg-[#141c2b] px-1 text-xs font-medium text-orange-300"
                >
                  <span>Moon / Space</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    window.dispatchEvent(new CustomEvent('bharat:cycle_vision'));
                  }}
                  className="flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-emerald-400/35 bg-[#141c2b] px-1 text-xs font-medium text-emerald-200"
                >
                  <span>Optics</span>
                </button>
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

          {hud.nextGenWorld?.breakingNews && !hud.hotwireState && !hud.gullyCricketState && (
            <div className="pointer-events-none flex max-w-[360px] items-center gap-2 rounded-lg border border-rose-500/55 bg-[#0a0e18]/92 px-3 py-1 text-left shadow-lg sm:max-w-[460px]">
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase ${
                  hud.nextGenWorld.breakingNews.urgency === 'breaking'
                    ? 'bg-rose-600 text-white'
                    : hud.nextGenWorld.breakingNews.urgency === 'empire'
                      ? 'bg-amber-400 text-[#0a0e18]'
                      : hud.nextGenWorld.breakingNews.urgency === 'sport'
                        ? 'bg-emerald-500 text-[#0a0e18]'
                        : 'bg-cyan-400 text-[#0a0e18]'
                }`}
              >
                {hud.nextGenWorld.breakingNews.tag}
              </span>
              <div className="min-w-0 leading-tight">
                <div className="truncate text-[10.5px] font-extrabold text-white">
                  {hud.nextGenWorld.breakingNews.headline}
                </div>
                <div className="truncate text-[9px] text-slate-300">
                  {hud.nextGenWorld.breakingNews.sub}
                </div>
              </div>
            </div>
          )}

          {hud.storyBanner && !hud.hotwireState && !hud.gullyCricketState && (
            <div
              className={`max-w-[290px] rounded-xl border px-3 py-1 text-center shadow-lg sm:max-w-md sm:px-4 ${
                hud.storyBanner.tone === 'neon'
                  ? 'border-[#22d3ee]/40 bg-black/55 text-[#ecfeff]'
                  : hud.storyBanner.tone === 'alert'
                    ? 'border-[#f43f5e]/50 bg-black/55 text-[#ffe4e6]'
                    : 'border-[#fbbf24]/40 bg-black/55 text-[#f8fafc]'
              }`}
            >
              <div className="font-display text-[11px] font-bold tracking-wide sm:text-xs">
                {hud.storyBanner.title}
              </div>
              <div className="truncate text-[9.5px] text-[#e2e8f0]/85 sm:text-[11px]">
                {hud.storyBanner.subtitle}
              </div>
            </div>
          )}

          {hud.npcChatter && !hud.storyBanner && !hud.hotwireState && !hud.gullyCricketState && !hud.dhabaShiftState && (
            <div className="max-w-[290px] truncate rounded-full border border-white/15 bg-[#080d17]/82 px-3 py-0.5 text-center shadow-md">
              <span className="text-[9.5px] font-bold text-[#22d3ee] uppercase">
                {hud.npcChatter.speaker}:{' '}
              </span>
              <span className="text-[10px] text-[#f8fafc]">{hud.npcChatter.line}</span>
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
            <div className="pointer-events-auto w-[312px] rounded-xl border border-[#22c55e]/80 bg-[#0b101a]/95 p-3 text-center shadow-2xl sm:w-[348px]">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider uppercase">
                <span className="text-[#34d399]">REAL 3D GULLY CRICKET</span>
                <span className="rounded bg-[#141c2b] px-1.5 py-0.5 font-mono-num text-[#22d3ee]">
                  {hud.gullyCricketState.deliveryType}
                </span>
                <button
                  type="button"
                  onClick={onStopCricket}
                  className="cursor-pointer rounded border border-white/15 bg-[#141c2b] px-1.5 py-0.5 text-[9px] text-[#fda4af] hover:border-[#f43f5e]"
                >
                  Exit [E]
                </button>
              </div>

              <div className="mt-1.5 flex items-baseline justify-between rounded-lg bg-[#111827] px-2.5 py-1.5">
                <div className="text-left">
                  <span className="font-mono-num text-2xl font-black text-[#f8fafc]">
                    {hud.gullyCricketState.runs}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#f43f5e]">
                    /{hud.gullyCricketState.maxWickets - hud.gullyCricketState.wicketsLeft}
                  </span>
                  <span className="ml-1.5 text-[10px] font-semibold text-[#94a3b8]">
                    Target {hud.gullyCricketState.targetRuns}
                  </span>
                </div>
                <div className="text-right font-mono-num text-[10px]">
                  <div className="font-bold text-[#fbbf24]">
                    Balls {hud.gullyCricketState.ballsLeft}/{hud.gullyCricketState.totalBalls}
                  </div>
                  <div className="text-[#34d399]">
                    ${hud.gullyCricketState.prize.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-1.5 truncate text-[11px] font-medium text-[#e2e8f0]">
                {hud.gullyCricketState.lastBallText}
              </div>

              {/* Sweet-Spot Timing Meter */}
              <div className="mt-2">
                <div className="mb-0.5 flex items-center justify-between text-[9px] font-bold uppercase text-[#94a3b8]">
                  <span>Timing Meter</span>
                  <span className={hud.gullyCricketState.canSwing ? 'text-[#4ade80]' : 'text-[#64748b]'}>
                    {hud.gullyCricketState.canSwing ? 'SWING NOW!' : 'WATCH BALL'}
                  </span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-full border border-white/15 bg-[#141c2b]">
                  <div
                    className="absolute top-0 bottom-0 border-x border-[#4ade80] bg-[#22c55e]/35"
                    style={{ left: '52%', width: '28%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-2 rounded-full bg-[#facc15]"
                    style={{
                      left: `calc(${Math.max(2, Math.min(98, hud.gullyCricketState.timingMeterPct))}% - 4px)`,
                    }}
                  />
                </div>
              </div>

              {/* Shot Aim Direction (-1 Leg .. +1 Off) */}
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAdjustCricketAim(-0.25)}
                  className="flex h-7 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#141c2b] text-[10px] font-bold text-[#e2e8f0] hover:border-[#22d3ee]"
                >
                  A ◀
                </button>
                <div className="relative h-2.5 flex-1 overflow-hidden rounded-full border border-white/10 bg-[#141c2b]">
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/25" />
                  <div
                    className="absolute top-0 bottom-0 w-2.5 rounded-full bg-[#22d3ee]"
                    style={{
                      left: `calc(${((hud.gullyCricketState.shotAim + 1) * 50).toFixed(1)}% - 5px)`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onAdjustCricketAim(0.25)}
                  className="flex h-7 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#141c2b] text-[10px] font-bold text-[#e2e8f0] hover:border-[#22d3ee]"
                >
                  ▶ D
                </button>
              </div>

              {/* 3 Real Shots */}
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSwingCricketBat('loft')}
                  className="flex min-h-[40px] cursor-pointer flex-col items-center justify-center rounded-xl bg-[#22c55e] px-1 text-[10px] font-extrabold text-[#052e16] uppercase shadow-md hover:bg-[#4ade80] active:scale-[0.97]"
                >
                  <span>SIXER</span>
                  <span className="text-[8px] opacity-80">[SPACE]</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSwingCricketBat('drive')}
                  className="flex min-h-[40px] cursor-pointer flex-col items-center justify-center rounded-xl bg-[#22d3ee] px-1 text-[10px] font-extrabold text-[#082f49] uppercase shadow-md hover:bg-[#67e8f9] active:scale-[0.97]"
                >
                  <span>DRIVE</span>
                  <span className="text-[8px] opacity-80">[J / CLICK]</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSwingCricketBat('defend')}
                  className="flex min-h-[40px] cursor-pointer flex-col items-center justify-center rounded-xl border border-white/20 bg-[#1e293b] px-1 text-[10px] font-extrabold text-[#f8fafc] uppercase shadow-md hover:border-[#fbbf24] active:scale-[0.97]"
                >
                  <span>DEFEND</span>
                  <span className="text-[8px] opacity-80">[SHIFT]</span>
                </button>
              </div>
            </div>
          )}

          {hud.hotwireState && !hud.outcomeOverlay && (
            <div className="pointer-events-auto w-[284px] rounded-xl border border-[#f43f5e]/85 bg-[#0b101a]/95 p-3 text-center shadow-2xl">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                <span className="animate-pulse text-[#fb7185]">ALARM · HOTWIRE</span>
                <span className="font-mono-num text-[#fbbf24]">
                  Wire {hud.hotwireState.stage}/{hud.hotwireState.totalStages} ·{' '}
                  {Math.ceil(hud.hotwireState.timeLeft)}s
                </span>
              </div>
              <div className="mt-1 truncate text-xs font-bold text-[#f8fafc]">
                {hud.hotwireState.vehicleName}
              </div>
              <div className="relative mt-2 h-4 w-full overflow-hidden rounded-full border border-white/15 bg-[#141c2b]">
                <div
                  className="absolute top-0 bottom-0 border-x border-[#4ade80] bg-[#22c55e]/45"
                  style={{
                    left: `${hud.hotwireState.targetStart}%`,
                    width: `${hud.hotwireState.targetWidth}%`,
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 w-2 rounded-full bg-[#facc15]"
                  style={{
                    left: `calc(${Math.max(2, Math.min(98, hud.hotwireState.cursorPct))}% - 4px)`,
                  }}
                />
              </div>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={onHotwireAttempt}
                  className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#f43f5e] text-xs font-extrabold text-white uppercase shadow-md hover:bg-[#fb7185] active:scale-[0.97]"
                >
                  SPARK WIRE [SPACE]
                </button>
                <button
                  type="button"
                  onClick={onCancelHotwire}
                  className="min-h-[40px] cursor-pointer rounded-xl border border-white/15 bg-[#141c2b] px-3 text-xs font-semibold text-[#cbd5e1] hover:border-[#f43f5e]"
                >
                  Abort [F]
                </button>
              </div>
            </div>
          )}

          {hud.dhabaShiftState && !hud.outcomeOverlay && (
            <div className="pointer-events-auto w-[308px] rounded-xl border border-[#f59e0b]/80 bg-[#0b101a]/95 p-3 text-center shadow-2xl">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                <span className="text-[#fbbf24]">DHABA OWNER SHIFT</span>
                <span className="font-mono-num text-[#34d399]">
                  {hud.dhabaShiftState.served}/{hud.dhabaShiftState.goal} · ${hud.dhabaShiftState.earnings}
                </span>
                <span className="font-mono-num text-[#fda4af]">
                  {Math.ceil(hud.dhabaShiftState.timeLeft)}s
                </span>
              </div>
              <div className="mt-1.5 rounded-lg bg-[#111827] px-2.5 py-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#cbd5e1]">{hud.dhabaShiftState.customerName}</span>
                  <span className="font-mono-num text-[10px] font-bold text-[#22d3ee]">
                    {hud.dhabaShiftState.combo}x Combo
                  </span>
                </div>
                <div className="mt-0.5 text-sm font-black text-[#fde047]">
                  Order: {hud.dhabaShiftState.orderLabel}
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full transition-[width] duration-75 ${
                      hud.dhabaShiftState.patiencePct < 30 ? 'bg-[#ef4444]' : 'bg-[#22c55e]'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.dhabaShiftState.patiencePct))}%` }}
                  />
                </div>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'chai', num: '1', label: 'Chai' },
                    { id: 'paratha', num: '2', label: 'Paratha' },
                    { id: 'lassi', num: '3', label: 'Lassi' },
                    { id: 'samosa', num: '4', label: 'Samosa' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onServeDhabaOrder(d.id)}
                    className={`flex min-h-[40px] cursor-pointer flex-col items-center justify-center rounded-xl border text-[10px] font-bold transition-transform active:scale-95 ${
                      hud.dhabaShiftState?.orderId === d.id
                        ? 'border-[#fbbf24] bg-[#f59e0b] text-[#0b101a]'
                        : 'border-white/15 bg-[#141c2b] text-[#e2e8f0] hover:border-[#fbbf24]'
                    }`}
                  >
                    <span>{d.label}</span>
                    <span className="font-mono-num text-[8px] opacity-75">[{d.num}]</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {hud.bossAmbushActive && !hud.outcomeOverlay && (
            <div className="animate-pulse rounded-lg border border-[#ef4444]/85 bg-[#450a0a]/92 px-3 py-1 text-[11px] font-bold tracking-wide text-[#fecaca] shadow-lg">
              RIVAL BOSS HIT SQUAD AMBUSH! Eliminate Boss (+$1,500 Bounty)
            </div>
          )}

          {touchMode && hud.mode === 'driving' && (hud.attachedTrailerName || hud.nearbyTrailerName) && (
            <button
              type="button"
              onClick={onToggleTrailerHitch}
              className="pointer-events-auto cursor-pointer rounded-xl border border-[#84cc16]/80 bg-[#0b101a]/92 px-3 py-1.5 text-xs font-bold text-[#bef264] shadow-lg"
            >
              {hud.attachedTrailerName
                ? `Detach ${hud.attachedTrailerName}`
                : `Hitch ${hud.nearbyTrailerName}`}
            </button>
          )}

          {hud.stealthTargetReady && !hud.robberyState && (
            <div className="rounded-lg border border-[#22d3ee]/70 bg-[#0b101a]/92 px-3 py-1 text-[11px] font-bold tracking-wide text-[#67e8f9] shadow-md">
              [LMB / Melee] SILENT STEALTH TAKEDOWN READY
            </div>
          )}

          {hud.turfWarState && (
            <div className="rounded-lg border border-[#22c55e]/75 bg-[#052e16]/92 px-3 py-1.5 text-center shadow-lg">
              <div className="text-[10px] font-bold tracking-wider text-[#4ade80] uppercase">
                GANG TURF WAR · {hud.turfWarState.turfName}
              </div>
              <div className="font-mono-num text-xs font-extrabold text-[#f8fafc]">
                Wave {hud.turfWarState.wave}/{hud.turfWarState.maxWaves} ·{' '}
                <span className="text-[#fda4af]">{hud.turfWarState.enemiesLeft} Rivals Left</span>
              </div>
            </div>
          )}
        </div>

        {/* Top-Right Compact GTA Status Cluster */}
        <div className="flex shrink-0 flex-col items-end gap-1">
          <div className="w-[144px] max-w-[42vw] rounded-xl border border-white/10 bg-[#080d17]/74 px-2 py-1 text-right shadow-lg sm:w-[178px] sm:max-w-none sm:px-2.5 sm:py-1.5 [@media(max-height:500px)]:w-[152px]">
            <div className="flex items-center justify-between gap-1 sm:gap-1.5">
              {/* Weapon Tile */}
              <button
                type="button"
                onClick={onCycleWeapon}
                title="Cycle Weapon (Q / Wheel)"
                className="pointer-events-auto flex h-7 min-w-[40px] cursor-pointer items-center justify-center gap-0.5 rounded-lg border border-white/15 bg-white/8 px-1 hover:border-[#22d3ee] sm:h-8 sm:min-w-[58px] sm:gap-1 sm:px-1.5"
              >
                {activeWeapon && (
                  <Item3dThumb id={activeWeapon.id} icons={itemIcons} label={activeWeapon.shortName} size="xs" />
                )}
                <span className="hidden flex-col items-center leading-tight min-[420px]:flex">
                  <span className="max-w-[38px] truncate text-[8px] font-bold tracking-wide text-[#fbbf24] uppercase sm:max-w-[44px] sm:text-[9px]">
                    {activeWeapon?.shortName ?? 'Fist'}
                  </span>
                  <span className="font-mono-num text-[7px] text-[#cbd5e1] sm:text-[8px]">
                    {activeWeapon?.isMelee
                      ? 'MELEE'
                      : hud.reloading
                        ? 'REL'
                        : `${activeWeapon?.ammo ?? 0}/${activeWeapon?.reserveAmmo ?? 0}`}
                  </span>
                </span>
              </button>

              <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
                <div className="min-w-0 text-right">
                  <div className="flex items-center justify-end gap-1 text-[8.5px] font-semibold sm:text-[10px]">
                    <span className="hidden font-mono-num text-white/70 min-[460px]:inline">
                      {hud.gameTimeFormatted}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSwitchProtagonist()}
                      title="Switch Character"
                      className="pointer-events-auto cursor-pointer truncate text-[#67e8f9] uppercase hover:underline"
                    >
                      {hud.protagonist === 'jason' ? 'Arjun' : 'Kavya'}
                    </button>
                  </div>
                  <div className="font-mono-num truncate text-xs font-black leading-tight tracking-tight text-[#4ade80] sm:text-sm [@media(max-height:500px)]:text-[13px]">
                    ${hud.cash.toLocaleString()}
                  </div>
                </div>
                <div className="hidden min-[480px]:block [@media(max-height:500px)]:hidden">
                  <ProtagonistPortrait
                    who={hud.protagonist}
                    outfit={hud.activeOutfit[hud.protagonist]}
                    hair={hud.activeHair[hud.protagonist]}
                    sunglasses={hud.sunglassesOn[hud.protagonist]}
                    mask={hud.maskOn[hud.protagonist]}
                    wanted={hud.wantedStars}
                    icons={itemIcons}
                  />
                </div>
              </div>
            </div>

            {hud.plantedC4Count > 0 && (
              <button
                type="button"
                onClick={onDetonateC4}
                className="pointer-events-auto mt-1 w-full cursor-pointer rounded border border-[#fda4af] bg-[#e11d48] py-0.5 text-[9px] font-bold tracking-wider text-white uppercase hover:bg-[#be123c] sm:text-[10px]"
              >
                [R] Detonate C4 ×{hud.plantedC4Count}
              </button>
            )}

            {/* Slim Health & Armor Bars */}
            <div className="mt-1 space-y-0.5 sm:mt-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                <div className="flex items-center gap-1">
                  <span className="font-mono-num text-[7.5px] font-bold text-emerald-300">HP</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full transition-[width] duration-100 ${
                        hud.health < 30 ? 'bg-[#ef4444]' : 'bg-[#34d399]'
                      }`}
                      style={{ width: `${Math.min(100, (hud.health / Math.max(100, hud.maxHealth)) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-mono-num text-[7.5px] font-bold text-sky-300">ARM</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full bg-[#38bdf8] transition-[width] duration-100"
                      style={{ width: `${hud.armor}%` }}
                    />
                  </div>
                </div>
              </div>
              {hud.stamina < 97 && (
                <div className="hidden items-center justify-end gap-1 sm:flex sm:gap-1.5 [@media(max-height:500px)]:hidden">
                  <span className="text-[8px] font-bold text-[#67e8f9]">STM</span>
                  <div className="h-1 w-24 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full bg-[#22d3ee] transition-[width] duration-100"
                      style={{ width: `${hud.stamina}%` }}
                    />
                  </div>
                </div>
              )}
              {(hud.isSwimming || hud.isDiving || hud.oxygen < 99) && (
                <div className="flex items-center justify-end gap-1 sm:gap-1.5">
                  <span className="font-mono-num text-[8px] font-bold text-[#38bdf8] sm:text-[9px]">
                    O2 {hud.oxygen}%
                  </span>
                  <div className="h-1 w-14 overflow-hidden rounded-full bg-white/15 sm:w-24">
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
                  <span className="font-mono-num text-[8px] font-bold text-[#38bdf8] sm:text-[9px]">
                    DEPTH -{hud.depthMeters.toFixed(1)}m
                  </span>
                </div>
              )}
            </div>

            {/* Special Skill Badge (Shown only when Ready or Active) */}
            {(hud.specialActive || hud.specialMeter >= 100) && (
              <button
                type="button"
                onClick={onActivateSpecial}
                title="Trigger Signature Skill (T)"
                className={`pointer-events-auto mt-1 flex w-full cursor-pointer items-center justify-between gap-1 rounded border px-1.5 py-0.5 text-[8px] font-bold sm:text-[9px] [@media(max-height:500px)]:hidden ${
                  hud.specialActive
                    ? 'border-[#fbbf24] bg-[#fbbf24]/25 text-[#fde68a]'
                    : 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                }`}
              >
                <span className="flex items-center gap-0.5 truncate">
                  <Zap className="h-2.5 w-2.5 shrink-0 text-[#fbbf24]" />
                  <span className="truncate">{hud.protagonist === 'jason' ? 'WHEELMAN [T]' : 'DEADEYE [T]'}</span>
                </span>
                <span className="font-mono-num shrink-0">{hud.specialActive ? 'ON' : 'READY'}</span>
              </button>
            )}

            {/* Wanted Stars (Shown ONLY when wanted or chopper active) */}
            {(hud.wantedStars > 0 || hud.policeChopperActive) && (
              <div
                className="mt-1 flex items-center justify-end gap-0.5 sm:mt-1.5 sm:gap-1"
                aria-label={`Wanted level ${hud.wantedStars} of 6`}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <WantedStar key={n} active={n <= hud.wantedStars} icons={itemIcons} />
                ))}
              </div>
            )}

            {(hud.wantedStars >= 6 || hud.policeChopperActive) && (
              <div className="mt-0.5 flex items-center justify-end gap-1 sm:mt-1">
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
            <div className="rounded-xl border border-white/10 bg-[#080d17]/78 px-2 py-1 text-right sm:px-2.5">
              <div className="flex items-baseline justify-end gap-1">
                <span className="font-mono-num text-[9px] font-extrabold text-[#fbbf24] sm:text-[10px]">
                  G{hud.vehicleGear}
                </span>
                <span className="font-mono-num text-xs font-bold text-[#f8fafc] sm:text-sm">{hud.speedKmh}</span>
                <span className="text-[9px] font-semibold text-[#22d3ee] sm:text-[10px]">KM/H</span>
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

          {hud.rallyTriathlonState && (
            <div className="max-w-[185px] rounded-xl border border-[#a855f7]/65 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[270px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#c084fc] lg:text-xs">
                <span className="truncate">{hud.rallyTriathlonState.title}</span>
                <span className="font-mono-num text-[#facc15]">
                  {Math.ceil(hud.rallyTriathlonState.timeLeft)}s
                </span>
              </div>
              <div className="mt-0.5 truncate text-[10px] font-semibold text-[#e2e8f0]">
                {hud.rallyTriathlonState.stageLabel}
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#34d399] lg:text-xs">
                CP {hud.rallyTriathlonState.checkpoint + 1}/{hud.rallyTriathlonState.totalCheckpoints} · $
                {hud.rallyTriathlonState.prize.toLocaleString()}
              </div>
            </div>
          )}

          {hud.sniperContractState && (
            <div className="max-w-[185px] rounded-xl border border-[#f43f5e]/70 bg-[#0b101a]/92 px-2.5 py-1.5 text-right shadow-lg lg:max-w-[270px] lg:px-3 lg:py-2">
              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold text-[#fb7185] lg:text-xs">
                <span className="truncate">HIT: {hud.sniperContractState.targetName}</span>
                <span className="font-mono-num text-[#facc15]">
                  {Math.ceil(hud.sniperContractState.timeLeft)}s
                </span>
              </div>
              <div className="mt-0.5 text-[10px] text-[#e2e8f0]">
                {hud.sniperContractState.district} · {hud.sniperContractState.distanceM}m
              </div>
              <div className="mt-0.5 font-mono-num text-[10px] text-[#34d399]">
                ${hud.sniperContractState.rewardCash.toLocaleString()} (+$
                {hud.sniperContractState.sniperBonus} Sniper)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM AREA */}
      <div className="flex flex-col gap-2">
        {touchMode ? (
          isTransitCinematic ? null : (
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
            itemIcons={itemIcons}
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
            isInCover={hud.isInCover}
            onToggleCover={onToggleCover}
            onTogglePartnerMode={onTogglePartnerMode}
            onReload={onReload}
            onUseItem={onUseItem}
            onOpenPhone={() => setPhoneOpen(true)}
            onDetonateC4={onDetonateC4}
            seatbeltOn={hud.seatbeltOn}
            lookBehind={hud.lookBehind}
            droneActive={Boolean(hud.droneState?.active)}
            onToggleSeatbelt={onToggleSeatbelt}
            onLookBehind={onLookBehind}
            onWheelieControl={onWheelieControl}
            onDroneEmp={onDroneEmp}
            onRecallDrone={onToggleDrone}
            onSnapDronePhoto={onSnapDronePhoto}
            funExtras={hud.funExtras}
            onFireGrapple={onFireGrapple}
            onToggleWingsuit={onToggleWingsuit}
            onLaunchFirework={onLaunchFirework}
            onThrowGulal={onThrowGulal}
            onExitFunRide={onExitFunRide}
            cameraMode={hud.cameraMode}
            onToggleInteriorCamera={onToggleInteriorCamera}
            ammoType={hud.nextGenWorld?.ammoType}
            onCycleCustomAmmo={onCycleCustomAmmo}
            underwaterHarpoonCooldown={hud.nextGenWorld?.shipwreck.harpoonCooldownSec}
            onTriggerHarpoon={onTriggerHarpoon}
          />
          )
        ) : (
          /* Desktop GTA San Andreas Bottom Layout: Bottom-Left Radar + Compact Bag, Collapsed Controls, Compact Bottom-Right */
          <div className="flex items-end justify-between gap-3">
            {/* Desktop Bottom-Left: Compact SA Minimap + Slim Bag Strip */}
            <div className="flex flex-col items-start gap-1.5">
              {hud.gpsTurnHint && (
                <div className="flex items-center gap-1.5 rounded border border-[#22d3ee]/45 bg-[#0b101a]/95 px-2 py-0.5 text-[11px] font-bold text-[#67e8f9] shadow">
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  <span>{hud.gpsTurnHint}</span>
                </div>
              )}
              <Minimap
                playerX={hud.playerX}
                playerZ={hud.playerZ}
                playerHeading={hud.playerHeading}
                district={hud.district}
                blips={hud.blips}
                landmarks={hud.landmarks}
                customWaypoint={hud.customWaypoint}
                gpsRoute={hud.gpsRoute}
                weather={hud.weather}
                wetness={hud.weatherWetness ?? 0}
                onOpenWorldMap={() => setMapOpen(true)}
              />
              <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#080d17]/74 px-1.5 py-1 shadow-md">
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
                      className={`inline-flex cursor-pointer items-center gap-1 rounded border px-1 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                        item.count > 0
                          ? 'border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#22d3ee]'
                          : 'cursor-not-allowed border-white/5 bg-[#141c2b]/40 text-[#64748b]'
                      }`}
                    >
                      <Item3dThumb id={item.id} icons={itemIcons} label={item.shortName} size="xs" />
                      <span className="font-mono-num text-[#94a3b8]">{hotkeyMap[item.id]}</span>
                      <span className="font-mono-num font-bold text-[#fbbf24]">×{item.count}</span>
                    </button>
                  );
                })}
                {hud.mode === 'driving' && onSetTurnSignal && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSetTurnSignal(hud.turnSignal === 'left' ? 'off' : 'left')}
                      title="Left Indicator ([)"
                      className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        hud.turnSignal === 'left' || hud.turnSignal === 'hazard'
                          ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0b101a]'
                          : 'border-white/15 bg-[#141c2b] text-[#fbbf24]'
                      }`}
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetTurnSignal(hud.turnSignal === 'right' ? 'off' : 'right')}
                      title="Right Indicator (])"
                      className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        hud.turnSignal === 'right' || hud.turnSignal === 'hazard'
                          ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0b101a]'
                          : 'border-white/15 bg-[#141c2b] text-[#fbbf24]'
                      }`}
                    >
                      ▶
                    </button>
                  </>
                )}
                {hud.mode === 'driving' &&
                  onToggleSeatbelt &&
                  hud.vehicleKind !== 'bike' &&
                  hud.vehicleKind !== 'superbike' &&
                  hud.vehicleKind !== 'bullet_350' &&
                  hud.vehicleKind !== 'bmx' &&
                  hud.vehicleKind !== 'pizza_boy' &&
                  hud.vehicleKind !== 'quad_bike' && (
                    <button
                      type="button"
                      onClick={onToggleSeatbelt}
                      title="Toggle Seatbelt (.)"
                      className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                        hud.seatbeltOn
                          ? 'border-[#34d399] bg-[#064e3b] text-[#6ee7b7]'
                          : 'border-[#f59e0b]/60 bg-[#141c2b] text-[#fde68a]'
                      }`}
                    >
                      {hud.seatbeltOn ? 'Belt ON' : 'Belt [.]'}
                    </button>
                  )}
                {hud.sharpshooterActive && (
                  <span className="rounded bg-[#facc15]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#fde047]">
                    +15% DMG
                  </span>
                )}
              </div>
            </div>

            <div className="pointer-events-auto relative flex flex-col items-center">
              {/* Consolidated Tools Drawer (replaces 15+ scattered floating pills) */}
              {toolsMenuOpen && !hud.hudMinimal && (
                <div className="mb-2 flex w-[min(92vw,420px)] flex-col gap-2 rounded-xl border border-white/15 bg-[#080d17]/95 p-3 text-xs text-white shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-[11px] font-bold tracking-wide text-[#f5b851] uppercase">
                      Bharat Modes &amp; Quick Tools
                    </span>
                    <button
                      type="button"
                      onClick={() => setToolsMenuOpen(false)}
                      className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-white"
                      aria-label="Close tools menu"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:toggle_story'));
                      }}
                      className="cursor-pointer rounded-lg border border-amber-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-amber-200 hover:border-amber-300"
                    >
                      Story Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_bazaar'));
                      }}
                      className="cursor-pointer rounded-lg border border-amber-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-amber-300 hover:border-amber-300"
                    >
                      {hud.currentCityName ? hud.currentCityName.split(' ')[0] : 'Cities'} Bazaar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:toggle_asia_gym'));
                      }}
                      className="cursor-pointer rounded-lg border border-orange-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-orange-200 hover:border-orange-300"
                    >
                      Bharat Hub
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:toggle_pro_pack'));
                      }}
                      className="cursor-pointer rounded-lg border border-cyan-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:border-cyan-300"
                    >
                      Pro Pack
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:launch_space'));
                      }}
                      className="cursor-pointer rounded-lg border border-orange-500/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-orange-300 hover:border-orange-400"
                    >
                      Moon / Space
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:cycle_vision'));
                      }}
                      className="cursor-pointer rounded-lg border border-emerald-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-emerald-200 hover:border-emerald-300"
                    >
                      Optics Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('bharat:take_postcard'))}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-amber-100 hover:border-amber-300"
                    >
                      Selfie ({hud.postcardCount ?? 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_album'));
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-sky-200 hover:border-sky-300"
                    >
                      Postcard Album
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('bharat:cycle_horn'))}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-emerald-200 hover:border-emerald-300"
                    >
                      Musical Horn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        onOpenPhotoMode();
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-cyan-300"
                    >
                      Photo Drone
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        onOpenStats();
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-amber-200 hover:border-amber-300"
                    >
                      Career Stats
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        setGuideTab('progress');
                        setGuideOpen(true);
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-amber-200 hover:border-amber-300"
                    >
                      Guide ({hud.completion?.percent ?? 0}%)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_cloud_modal', { detail: { tab: 'stunt' } }));
                      }}
                      className="cursor-pointer rounded-lg border border-cyan-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:border-cyan-300"
                    >
                      Stunt Park
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_cloud_modal', { detail: { tab: 'leaderboard' } }));
                      }}
                      className="cursor-pointer rounded-lg border border-amber-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-amber-200 hover:border-amber-300"
                    >
                      Cloud &amp; Ranks
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:start_street_league', { detail: { mode: 'drag' } }));
                      }}
                      className="cursor-pointer rounded-lg border border-rose-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-rose-200 hover:border-rose-300"
                    >
                      Drag Race
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:start_street_league', { detail: { mode: 'drift' } }));
                      }}
                      className="cursor-pointer rounded-lg border border-fuchsia-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-fuchsia-200 hover:border-fuchsia-300"
                    >
                      Drift League
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_cloud_modal', { detail: { tab: 'multiplayer' } }));
                      }}
                      className="cursor-pointer rounded-lg border border-emerald-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-emerald-200 hover:border-emerald-300"
                    >
                      Co-op Room
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:cinematic_director'));
                      }}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                        hud.cinematic?.directorMode
                          ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                          : 'border-amber-400/40 bg-[#141c2b] text-amber-200 hover:border-amber-300'
                      }`}
                    >
                      Director Cam
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:cinematic_grade'));
                      }}
                      className="cursor-pointer rounded-lg border border-sky-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-sky-200 hover:border-sky-300"
                    >
                      Film Look
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:cinematic_replay'));
                      }}
                      className="cursor-pointer rounded-lg border border-violet-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-violet-200 hover:border-violet-300"
                    >
                      Replay 8s
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_car_mods'));
                      }}
                      className="cursor-pointer rounded-lg border border-cyan-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-cyan-200 hover:border-cyan-300"
                    >
                      Car Mods
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:toggle_record_clip'));
                      }}
                      className="cursor-pointer rounded-lg border border-rose-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-rose-200 hover:border-rose-300"
                    >
                      Record 8s
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToolsMenuOpen(false);
                        window.dispatchEvent(new CustomEvent('bharat:open_daily_missions'));
                      }}
                      className="cursor-pointer rounded-lg border border-amber-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-semibold text-amber-200 hover:border-amber-300"
                    >
                      Daily Tasks
                    </button>
                    <button
                      type="button"
                      onClick={onToggleK9}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        hud.k9Active
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-white/15 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      K9 Rex: {hud.k9Active ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleFestivalMode}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        hud.festivalMode
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/15 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      Diwali: {hud.festivalMode ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleAutoDrs}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        hud.autoDrs
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-white/15 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      Auto-DRS: {hud.autoDrs ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={onTogglePartnerMode}
                      className="cursor-pointer rounded-lg border border-emerald-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-emerald-200"
                    >
                      Squad: {hud.partnerMode.toUpperCase()}
                    </button>
                    {onSetSquadOrder && (
                      <div className="col-span-2 grid grid-cols-4 gap-1">
                        {(['follow', 'hold', 'flank', 'regroup'] as const).map((ord) => (
                          <button
                            key={ord}
                            type="button"
                            onClick={() => onSetSquadOrder(ord)}
                            className={`cursor-pointer rounded border py-1 text-[9.5px] font-bold uppercase ${
                              hud.partnerMode === ord
                                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                : 'border-white/10 bg-[#111827] text-slate-300'
                            }`}
                          >
                            {ord}
                          </button>
                        ))}
                      </div>
                    )}
                    {onCycleCustomAmmo && (
                      <button
                        type="button"
                        onClick={onCycleCustomAmmo}
                        className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                          hud.nextGenWorld?.ammoType === 'incendiary'
                            ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                            : hud.nextGenWorld?.ammoType === 'ap'
                              ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : 'border-white/15 bg-[#141c2b] text-slate-200'
                        }`}
                      >
                        Ammo: {(hud.nextGenWorld?.ammoType ?? 'standard').toUpperCase()}
                      </button>
                    )}
                    {onTriggerPlateSwap && (
                      <button
                        type="button"
                        onClick={onTriggerPlateSwap}
                        className="cursor-pointer rounded-lg border border-amber-400/40 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-amber-200"
                      >
                        Swap Plate
                      </button>
                    )}
                    {onRequestAirdrop && (
                      <div className="col-span-2 grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={() => onRequestAirdrop('supply')}
                          className="cursor-pointer rounded border border-amber-400/40 bg-[#141c2b] py-1 text-[10px] font-bold text-amber-200"
                        >
                          Drop Ammo
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestAirdrop('armor')}
                          className="cursor-pointer rounded border border-sky-400/40 bg-[#141c2b] py-1 text-[10px] font-bold text-sky-200"
                        >
                          Drop Armor
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestAirdrop('getaway')}
                          className="cursor-pointer rounded border border-emerald-400/40 bg-[#141c2b] py-1 text-[10px] font-bold text-emerald-200"
                        >
                          Drop Bike
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={onToggleDualWield}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        hud.dualWield
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-white/15 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      Dual-Wield: {hud.dualWield ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={onToggleCrouch}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        hud.isCrouching
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-white/15 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      Crouch [X]
                    </button>
                    <button
                      type="button"
                      onClick={onDodgeRoll}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-amber-100"
                    >
                      Dodge Roll [V]
                    </button>
                    <button
                      type="button"
                      onClick={onToggleHudMinimal}
                      className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:border-cyan-300"
                    >
                      Clean HUD
                    </button>
                    {hud.mode === 'driving' && (
                      <>
                        <button
                          type="button"
                          onClick={onTriggerHydraulics}
                          className="cursor-pointer rounded-lg border border-cyan-400/35 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-cyan-200"
                        >
                          Hydraulics [L]
                        </button>
                        <button
                          type="button"
                          onClick={onToggleVipSiren}
                          className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                            hud.vipSirenOn
                              ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                              : 'border-white/15 bg-[#141c2b] text-amber-200'
                          }`}
                        >
                          Lal Batti: {hud.vipSirenOn ? 'ON' : 'OFF'}
                        </button>
                        {onSetTurnSignal && (
                          <button
                            type="button"
                            onClick={() => onSetTurnSignal(hud.turnSignal === 'hazard' ? 'off' : 'hazard')}
                            className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                              hud.turnSignal === 'hazard'
                                ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                                : 'border-white/15 bg-[#141c2b] text-slate-300'
                            }`}
                          >
                            Hazard Lights
                          </button>
                        )}
                        {onLookBehind && (
                          <button
                            type="button"
                            onPointerDown={() => onLookBehind(true)}
                            onPointerUp={() => onLookBehind(false)}
                            onPointerLeave={() => onLookBehind(false)}
                            className="cursor-pointer rounded-lg border border-white/15 bg-[#141c2b] px-2 py-1.5 text-[11px] font-medium text-slate-200"
                          >
                            Hold Rear View
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Sleek 5-Button Unified Bottom Dock */}
              <div className={`mb-1 flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080d17]/74 p-1 shadow-lg ${hud.hudMinimal ? 'hidden' : ''}`}>
                <button
                  type="button"
                  onClick={() => onToggleWeaponWheel(!hud.weaponWheelOpen)}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ${
                    hud.weaponWheelOpen
                      ? 'bg-[#f43f5e] text-white'
                      : 'text-[#fda4af] hover:bg-white/10'
                  }`}
                >
                  <Crosshair className="h-3 w-3" />
                  <span>Wheel [Q]</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold text-[#facc15] hover:bg-white/10"
                >
                  <MapIcon className="h-3 w-3" />
                  <span>Map [M]</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneOpen(true)}
                  className="flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold text-[#22d3ee] hover:bg-white/10"
                >
                  <Smartphone className="h-3 w-3" />
                  <span>Phone [P]</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolsMenuOpen((v) => !v);
                    setDockOpen(false);
                  }}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ${
                    toolsMenuOpen ? 'bg-[#f5b851] text-[#080d17]' : 'text-[#fde68a] hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Tools</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDockOpen((v) => !v);
                    setToolsMenuOpen(false);
                  }}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] font-medium ${
                    dockOpen ? 'bg-white/15 text-white' : 'text-[#e2e8f0] hover:bg-white/10'
                  }`}
                >
                  {dockOpen ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronUp className="h-3 w-3" />
                  )}
                  <span>Controls</span>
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

                    {hud.mode === 'driving' && onToggleInteriorCamera && (
                      <button
                        type="button"
                        onClick={onToggleInteriorCamera}
                        title="Toggle Inside / Outside View (C)"
                        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                          hud.cameraMode === 'cockpit'
                            ? 'border-[#22d3ee] bg-[#0891b2] text-white'
                            : 'border-[#22d3ee]/40 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{hud.cameraMode === 'cockpit' ? 'OUT' : 'INSIDE'}</span>
                      </button>
                    )}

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

              {hud.mode === 'driving' && (hud.attachedTrailerName || hud.nearbyTrailerName) && (
                <button
                  type="button"
                  onClick={onToggleTrailerHitch}
                  className="pointer-events-auto cursor-pointer rounded-lg border border-[#84cc16]/75 bg-[#0b101a]/92 px-3 py-1.5 text-xs font-semibold text-[#bef264] shadow-md hover:border-[#a3e635]"
                >
                  {hud.attachedTrailerName
                    ? `Press H · Detach ${hud.attachedTrailerName}`
                    : `Press H · Hitch ${hud.nearbyTrailerName}`}
                </button>
              )}

              {hud.driftCombo > 40 && hud.mode === 'driving' && (
                <div className="rounded-lg border border-[#22d3ee]/45 bg-[#0b101a]/90 px-3 py-1 font-mono-num text-xs font-bold text-[#67e8f9]">
                  DRIFT +{hud.driftCombo}
                </div>
              )}

              {(hud.mode === 'driving' ||
                hud.isRidingMetro ||
                hud.isClimbingLadder ||
                hud.isSliding ||
                hud.isRidingFerris ||
                hud.isParachuting ||
                hud.isZiplining ||
                hud.isSwimming) && (
              <div className="min-w-[116px] rounded-xl border border-white/12 bg-[#080d17]/78 px-2.5 py-1.5 text-right shadow-lg sm:min-w-[144px] sm:px-3.5 sm:py-2">
                {hud.mode === 'driving' ? (
                  <>
                    <div className="flex items-baseline justify-end gap-1.5 sm:gap-2">
                      <span className="font-mono-num text-[10px] font-extrabold text-[#fbbf24] sm:text-xs">
                        GEAR {hud.vehicleGear}
                      </span>
                      <div className="font-mono-num text-lg font-bold leading-none text-[#f8fafc] sm:text-2xl">
                        {hud.speedKmh} <span className="text-[10px] font-medium text-[#22d3ee] sm:text-xs">KM/H</span>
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
                    {hud.vehicleKind === 'jetpack' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#22d3ee]">
                        Space Ascend · Shift Descend · F Dismount
                      </div>
                    )}
                    {hud.vehicleKind === 'bmx' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#4ade80]">
                        Space Bunny-Hop · Stunt Ramp Ready
                      </div>
                    )}
                    {hud.vehicleKind === 'lowrider' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#c084fc]">
                        [L] Hydraulics Bounce · Grove Street Cruiser
                      </div>
                    )}
                    {hud.vehicleKind === 'harvester' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#fbbf24]">
                        Swades Combine Harvester · Heavy Torque
                      </div>
                    )}
                    {hud.vehicleKind === 'quad_bike' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#fb923c]">
                        Mount Chiliad 4×4 ATV · Trail Climber
                      </div>
                    )}
                    {hud.vehicleKind === 'freight_train' && (
                      <div className="mt-0.5 text-[10px] font-semibold text-[#facc15]">
                        Heavy Diesel Freight · W/S Throttle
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
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-display text-sm font-bold tracking-wide text-[#22d3ee]">
                        VICE ELEVATED METRO
                      </div>
                      {hud.metroViewMode && onCycleMetroView && (
                        <button
                          type="button"
                          onClick={onCycleMetroView}
                          className="pointer-events-auto flex min-h-[26px] cursor-pointer items-center gap-1 rounded-md border border-[#22d3ee]/50 bg-[#0f172a] px-2 text-[10px] font-bold whitespace-nowrap text-[#cffafe] hover:bg-[#1e293b]"
                        >
                          <Eye className="h-3 w-3 text-[#22d3ee]" />
                          <span>
                            {hud.metroViewMode === 'cabin'
                              ? 'Cabin'
                              : hud.metroViewMode === 'cab'
                                ? 'Driver Cab'
                                : 'Outside'}
                          </span>
                        </button>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/80">
                      {hud.metroNextStation
                        ? hud.metroStopped
                          ? `Stopped: ${hud.metroNextStation} · Doors Open`
                          : `Next: ${hud.metroNextStation}`
                        : 'Elevated City Loop'}
                      {hud.metroViewMode ? ' · C View · E/F Exit' : ' · E / F to Hop Off'}
                    </div>
                  </>
                ) : hud.isClimbingLadder ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#facc15]">
                      CLIMBING LADDER
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/80">
                      W / S Climb · E or Space to Let Go
                    </div>
                  </>
                ) : hud.isSliding ? (
                  <>
                    <div className="font-display text-sm font-bold tracking-wide text-[#38bdf8]">
                      TACTICAL SLIDE
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbd5e1]/80">
                      Low-Profile Sprint Slide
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
                ) : null}
              </div>
              )}
            </div>
          </div>
        )}
      </div>

      {phoneOpen && (
        <PhoneModal
          hud={hud}
          itemIcons={itemIcons}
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
          onFlipGlbFacing={onFlipGlbFacing}
          onApplyGlbTexture={onApplyGlbTexture}
          onPostSocialReel={onPostSocialReel}
          onToggleK9={onToggleK9}
          onTriggerEmote={onTriggerEmote}
          onActivateSpecial={onActivateSpecial}
          onOpenPhotoMode={onOpenPhotoMode}
          onOpenStats={onOpenStats}
          onRecruitGroveHomie={onRecruitGroveHomie}
          onStartSchoolChallenge={onStartSchoolChallenge}
          onStartDhabaShift={onStartDhabaShift}
          onStartRallyTriathlon={onStartRallyTriathlon}
          onStartSniperContract={onStartSniperContract}
          onBookCabRide={onBookCabRide}
          onToggleDrone={onToggleDrone}
          onSetCustomGlbScale={onSetCustomGlbScale}
          onSetCustomGlbArmRelax={onSetCustomGlbArmRelax}
          onUploadCustomVehicle={onUploadCustomVehicle}
          onFlipCustomVehicleFacing={onFlipCustomVehicleFacing}
          onClearCustomVehicle={onClearCustomVehicle}
          onUploadCustomMap={onUploadCustomMap}
          onUpdateCustomMapSettings={onUpdateCustomMapSettings}
          onTeleportToCustomMap={onTeleportToCustomMap}
          onClearCustomMap={onClearCustomMap}
          onUploadCustomPlaylist={onUploadCustomPlaylist}
          onTogglePlaylistPlayback={onTogglePlaylistPlayback}
          onNextPlaylistTrack={onNextPlaylistTrack}
          onPrevPlaylistTrack={onPrevPlaylistTrack}
          onClearCustomPlaylist={onClearCustomPlaylist}
          onFireGrapple={onFireGrapple}
          onToggleWingsuit={onToggleWingsuit}
          onToggleDiwaliMode={onToggleDiwaliMode}
          onToggleHoliMode={onToggleHoliMode}
          onLaunchFirework={onLaunchFirework}
          onThrowGulal={onThrowGulal}
          onSpawnFunRide={onSpawnFunRide}
          onOpenBharatMap={onOpenBharatMap}
          onToggleVoiceMuted={onToggleVoiceMuted}
          onEnterGta6Interior={onEnterGta6Interior}
          onTriggerRandomStreetEvent={onTriggerRandomStreetEvent}
          onOpenHeistPlanner={() => {
            setHeistPlannerOpen(true);
            onOpenHeistPlanner?.();
          }}
          openStocksNonce={stocksTabNonce}
          onBuyStock={onBuyStock}
          onSellStock={onSellStock}
          onStartStockSabotage={onStartStockSabotage}
          onLaunchVipMotorcade={onLaunchVipMotorcade}
          onTriggerNemesisAmbush={onTriggerNemesisAmbush}
        />
      )}

      {hud.activeModal && (
        <LifestyleModal
          hud={hud}
          itemIcons={itemIcons}
          onClose={onCloseLifestyleModal}
          onSleep={onSleepAtSafehouse}
          onSetOutfit={onSetOutfit}
          onSetHairStyle={onSetHairStyle}
          onSetBeardStyle={onSetBeardStyle}
          onSetTattooStyle={onSetTattooStyle}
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
      {/* Soft cloud-wisp transition veil during mid-cruise 3D state world swap */}
      {hud.airportFlight && hud.airportFlight.fadeAlpha > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-30 bg-[#eaf4ff] transition-opacity duration-150"
          style={{ opacity: hud.airportFlight.fadeAlpha }}
        />
      )}

      {/* Full-screen drag-to-look layer while seated inside plane or train */}
      {canDragTransitLook && (
        <div
          onPointerDown={(e) => {
            if (transitLookPointerId.current !== null) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            transitLookPointerId.current = e.pointerId;
            transitLastLookPos.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (transitLookPointerId.current !== e.pointerId) return;
            const dx = e.clientX - transitLastLookPos.current.x;
            const dy = e.clientY - transitLastLookPos.current.y;
            transitLastLookPos.current = { x: e.clientX, y: e.clientY };
            onCameraLook(-dx * 0.0085, dy * 0.0045);
          }}
          onPointerUp={(e) => {
            if (transitLookPointerId.current !== e.pointerId) return;
            transitLookPointerId.current = null;
          }}
          onPointerCancel={(e) => {
            if (transitLookPointerId.current !== e.pointerId) return;
            transitLookPointerId.current = null;
          }}
          className="pointer-events-auto fixed inset-0 z-20 cursor-grab touch-none active:cursor-grabbing"
          aria-label="Drag to look around inside"
        />
      )}

      {/* Air Bharat Live Boarding Pass & Flight Status Strip (Compact + Collapsible) */}
      {hud.airportFlight && (
        <div className="pointer-events-auto fixed left-1/2 top-11 z-40 w-[min(92vw,312px)] -translate-x-1/2 rounded-xl border border-white/15 bg-[#0b101a]/95 px-2.5 py-1.5 text-[#f8fafc] shadow-2xl sm:top-13 sm:w-[356px] sm:px-3 sm:py-2 [@media(max-height:500px)]:top-9">
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold tracking-wide">
            <div className="flex min-w-0 items-center gap-1 text-[#fb923c]">
              <Plane className="h-3 w-3 shrink-0" />
              <span className="truncate">AIR {hud.airportFlight.flightNumber}</span>
            </div>
            <div className="shrink-0 font-mono text-[10px] font-extrabold text-[#f8fafc]">
              {hud.airportFlight.fromCode}→{hud.airportFlight.toCode}
            </div>
            <span className="shrink-0 font-mono text-[9px] font-bold tabular-nums text-[#38bdf8]">
              {hud.airportFlight.phase === 'going_to_airport'
                ? `${hud.airportFlight.distanceToAirportM}m`
                : hud.airportFlight.phase === 'checkin_queue' || hud.airportFlight.phase === 'boarding_tarmac'
                  ? hud.airportFlight.isInspectingParked
                    ? `G${hud.airportFlight.gate}`
                    : `${hud.airportFlight.boardedCount}/${hud.airportFlight.totalPassengers}`
                  : hud.airportFlight.speedKts !== undefined && hud.airportFlight.altitudeFt !== undefined
                    ? `${hud.airportFlight.speedKts}KT·${
                        hud.airportFlight.altitudeFt >= 10000
                          ? `FL${Math.round(hud.airportFlight.altitudeFt / 100)}`
                          : `${hud.airportFlight.altitudeFt}FT`
                      }`
                    : `${hud.airportFlight.progressPct}%`}
            </span>
            <button
              type="button"
              onClick={() => setTransitHudCollapsed((v) => !v)}
              aria-label={transitHudCollapsed ? 'Expand flight panel' : 'Collapse flight panel'}
              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-white/15 bg-[#141c2b] text-[#cbd5e1] hover:border-white/40"
            >
              {transitHudCollapsed ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            </button>
          </div>

          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#f97316] transition-all duration-200"
              style={{ width: `${hud.airportFlight.progressPct}%` }}
            />
          </div>

          {!transitHudCollapsed && (
            <>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                <span className="truncate font-semibold text-[#e2e8f0]">{hud.airportFlight.statusText}</span>
                <span className="shrink-0 text-[9px] text-[#94a3b8]">
                  G{hud.airportFlight.gate}·{hud.airportFlight.seat}
                </span>
              </div>

              {(hud.airportFlight.announcement ||
                (hud.airportFlight.canToggleView && hud.airportFlight.isInsideView)) && (
                <p className="mt-0.5 hidden truncate text-[9px] text-[#94a3b8] sm:block [@media(max-height:500px)]:hidden">
                  {hud.airportFlight.announcement || 'Drag screen to look around inside'}
                </p>
              )}

              {(onAirportControl ||
                hud.airportFlight.canCabToAirport ||
                hud.airportFlight.canSkip ||
                hud.airportFlight.canToggleView ||
                hud.airportFlight.isInspectingParked) && (
                <div className="mt-1.5 flex flex-nowrap items-center gap-1 overflow-x-auto border-t border-white/10 pt-1.5">
                  {hud.airportFlight.canToggleView && onCycleAirportView && (
                    <button
                      type="button"
                      onClick={onCycleAirportView}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#38bdf8]/60 bg-[#141c2b] px-2 text-[9px] font-bold whitespace-nowrap text-[#e0f2fe]"
                    >
                      <Eye className="h-2.5 w-2.5 text-[#38bdf8]" />
                      <span>
                        {hud.airportFlight.viewMode === 'cabin'
                          ? 'Seat'
                          : hud.airportFlight.viewMode === 'wing'
                            ? 'Wing'
                            : hud.airportFlight.viewMode === 'cockpit'
                              ? 'Cockpit'
                              : 'Outside'}
                      </span>
                    </button>
                  )}
                  {onAirportControl &&
                    hud.airportFlight.speedKts !== undefined &&
                    (hud.airportFlight.canToggleView || hud.airportFlight.isInspectingParked) && (
                      <>
                        <button
                          type="button"
                          onClick={() => onAirportControl('gear')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.airportFlight.gearDown
                              ? 'border-emerald-400/60 bg-emerald-950/80 text-emerald-200'
                              : 'border-amber-400/60 bg-amber-950/80 text-amber-200'
                          }`}
                        >
                          <ArrowDown className="h-2.5 w-2.5" />
                          <span>G{hud.airportFlight.gearDown ? 'DN' : 'UP'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAirportControl('flaps')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            (hud.airportFlight.flapsDeg ?? 0) > 0
                              ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                              : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                          }`}
                        >
                          <span>F{hud.airportFlight.flapsDeg ?? 0}°</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAirportControl('lights')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.airportFlight.lightsOn
                              ? 'border-yellow-300/60 bg-yellow-950/70 text-yellow-100'
                              : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                          }`}
                        >
                          <Sun className="h-2.5 w-2.5" />
                          <span>Lt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAirportControl('seatbelt')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.airportFlight.seatbeltOn
                              ? 'border-amber-400/70 bg-amber-950/80 text-amber-200'
                              : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                          }`}
                        >
                          <Shield className="h-2.5 w-2.5" />
                          <span>Belt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onAirportControl('throttle')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-orange-400/50 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-orange-200"
                        >
                          <Zap className="h-2.5 w-2.5" />
                          <span>
                            {hud.airportFlight.throttleLevel === 0
                              ? 'Eco'
                              : hud.airportFlight.throttleLevel === 2
                                ? 'Max'
                                : '1.0x'}
                          </span>
                        </button>
                        {hud.airportFlight.isInspectingParked && (
                          <button
                            type="button"
                            onClick={() => onAirportControl('door')}
                            className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                              hud.airportFlight.doorOpen
                                ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                                : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                            }`}
                          >
                            <DoorOpen className="h-2.5 w-2.5" />
                            <span>Door</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onAirportControl('announce')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-white/20 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-[#f8fafc]"
                        >
                          <Volume2 className="h-2.5 w-2.5 text-[#38bdf8]" />
                          <span>PA</span>
                        </button>
                      </>
                    )}
                  {hud.airportFlight.isInspectingParked && onExitParkedPlane && (
                    <button
                      type="button"
                      onClick={onExitParkedPlane}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#f97316] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      <DoorOpen className="h-2.5 w-2.5" />
                      <span>Exit</span>
                    </button>
                  )}
                  {hud.airportFlight.canCabToAirport && (
                    <>
                      <button
                        type="button"
                        onClick={onCancelAirportFlight}
                        className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-white/15 bg-[#141c2b] px-1.5 text-[9px] font-semibold whitespace-nowrap text-[#cbd5e1]"
                      >
                        <X className="h-2.5 w-2.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={onCabToAirportGate}
                        className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#38bdf8] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                      >
                        <Car className="h-2.5 w-2.5" />
                        <span>Cab</span>
                      </button>
                    </>
                  )}
                  {hud.airportFlight.canSkip && (
                    <button
                      type="button"
                      onClick={onSkipAirportFlight}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#f97316] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      <FastForward className="h-2.5 w-2.5" />
                      <span>Skip</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Warm golden mist transition veil during mid-cruise railway world swap */}
      {hud.railwayJourney && hud.railwayJourney.fadeAlpha > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 z-30 bg-[#fef3c7] transition-opacity duration-150"
          style={{ opacity: hud.railwayJourney.fadeAlpha }}
        />
      )}

      {/* Vande Bharat Express Compact Train Cab & Journey Strip */}
      {hud.railwayJourney && !hud.airportFlight && (
        <div className="pointer-events-auto fixed left-1/2 top-11 z-40 w-[min(92vw,306px)] -translate-x-1/2 rounded-xl border border-[#facc15]/40 bg-[#0b101a]/95 px-2.5 py-1.5 text-[#f8fafc] shadow-2xl sm:top-13 sm:w-[340px] sm:px-3 sm:py-2 [@media(max-height:500px)]:top-9">
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold tracking-wide">
            <div className="flex min-w-0 items-center gap-1 text-[#facc15]">
              <TrainFront className="h-3 w-3 shrink-0" />
              <span className="truncate">VB {hud.railwayJourney.trainNumber}</span>
            </div>
            <div className="shrink-0 font-mono text-[10px] font-extrabold text-[#f8fafc]">
              {hud.railwayJourney.fromCode}→{hud.railwayJourney.toCode}
            </div>
            <span className="shrink-0 font-mono text-[9px] font-bold tabular-nums text-[#fde047]">
              {hud.railwayJourney.phase === 'going_to_station'
                ? `${hud.railwayJourney.distanceToStationM}m`
                : hud.railwayJourney.phase === 'ticket_queue' ||
                    hud.railwayJourney.phase === 'boarding_platform'
                  ? hud.railwayJourney.isInspectingParked
                    ? `0 KM/H · ${(hud.railwayJourney.signalAspect ?? 'red').toUpperCase()}`
                    : `${hud.railwayJourney.boardedCount}/${hud.railwayJourney.totalPassengers}`
                  : hud.railwayJourney.speedKmh !== undefined
                    ? `${hud.railwayJourney.speedKmh} KM/H · ${(hud.railwayJourney.signalAspect ?? 'green').toUpperCase()}`
                    : `${hud.railwayJourney.progressPct}%`}
            </span>
            <button
              type="button"
              onClick={() => setTransitHudCollapsed((v) => !v)}
              aria-label={transitHudCollapsed ? 'Expand train panel' : 'Collapse train panel'}
              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-[#facc15]/35 bg-[#141c2b] text-[#fde047] hover:border-[#facc15]"
            >
              {transitHudCollapsed ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            </button>
          </div>

          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#facc15] transition-all duration-200"
              style={{ width: `${hud.railwayJourney.progressPct}%` }}
            />
          </div>

          {!transitHudCollapsed && (
            <>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                <span className="truncate font-semibold text-[#e2e8f0]">
                  {hud.railwayJourney.statusText}
                </span>
                <span className="shrink-0 text-[9px] text-[#94a3b8]">
                  {hud.railwayJourney.platform}·{hud.railwayJourney.coachSeat}
                </span>
              </div>

              {(hud.railwayJourney.announcement ||
                (hud.railwayJourney.canToggleView && hud.railwayJourney.isInsideView)) && (
                <p className="mt-0.5 hidden truncate text-[9px] text-[#94a3b8] sm:block [@media(max-height:500px)]:hidden">
                  {hud.railwayJourney.announcement || 'Drag screen to look inside & out the window'}
                </p>
              )}

              {(onRailwayControl ||
                hud.railwayJourney.canAutoToStation ||
                hud.railwayJourney.canCancel ||
                hud.railwayJourney.canSkip ||
                hud.railwayJourney.canToggleView ||
                hud.railwayJourney.isInspectingParked) && (
                <div className="mt-1.5 flex flex-nowrap items-center gap-1 overflow-x-auto border-t border-white/10 pt-1.5">
                  {hud.railwayJourney.canToggleView && onCycleRailwayView && (
                    <button
                      type="button"
                      onClick={onCycleRailwayView}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#facc15]/60 bg-[#141c2b] px-2 text-[9px] font-bold whitespace-nowrap text-[#fef9c3]"
                    >
                      <Eye className="h-2.5 w-2.5 text-[#facc15]" />
                      <span>
                        {hud.railwayJourney.viewMode === 'cabin'
                          ? 'Seat'
                          : hud.railwayJourney.viewMode === 'window'
                            ? 'Window'
                            : hud.railwayJourney.viewMode === 'cab'
                              ? 'Cab'
                              : 'Outside'}
                      </span>
                    </button>
                  )}
                  {onRailwayControl &&
                    hud.railwayJourney.speedKmh !== undefined &&
                    (hud.railwayJourney.canToggleView || hud.railwayJourney.isInspectingParked) && (
                      <>
                        <button
                          type="button"
                          onClick={() => onRailwayControl('horn')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-yellow-400/60 bg-yellow-950/70 px-1.5 text-[9px] font-bold whitespace-nowrap text-yellow-100"
                        >
                          <Radio className="h-2.5 w-2.5" />
                          <span>Horn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRailwayControl('throttle')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-orange-400/50 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-orange-200"
                        >
                          <Zap className="h-2.5 w-2.5" />
                          <span>
                            {hud.railwayJourney.throttleLevel === 0
                              ? '110'
                              : hud.railwayJourney.throttleLevel === 2
                                ? '180'
                                : '160'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRailwayControl('wipers')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.railwayJourney.wipersOn
                              ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                              : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                          }`}
                        >
                          <CloudRain className="h-2.5 w-2.5" />
                          <span>Wip</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRailwayControl('lights')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.railwayJourney.lightsOn
                              ? 'border-yellow-300/60 bg-yellow-950/70 text-yellow-100'
                              : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                          }`}
                        >
                          <Sun className="h-2.5 w-2.5" />
                          <span>Lt</span>
                        </button>
                        {hud.railwayJourney.isInspectingParked && (
                          <>
                            <button
                              type="button"
                              onClick={() => onRailwayControl('panto')}
                              className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                                hud.railwayJourney.pantoUp
                                  ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                                  : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                              }`}
                            >
                              <Zap className="h-2.5 w-2.5" />
                              <span>Pnt</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRailwayControl('doors')}
                              className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                                hud.railwayJourney.doorsOpen
                                  ? 'border-emerald-400/60 bg-emerald-950/80 text-emerald-200'
                                  : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                              }`}
                            >
                              <DoorOpen className="h-2.5 w-2.5" />
                              <span>Dr</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onRailwayControl('announce')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-white/20 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-[#f8fafc]"
                        >
                          <Volume2 className="h-2.5 w-2.5 text-[#facc15]" />
                          <span>PA</span>
                        </button>
                      </>
                    )}
                  {hud.railwayJourney.isInspectingParked && onExitParkedTrain && (
                    <button
                      type="button"
                      onClick={onExitParkedTrain}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#facc15] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      <DoorOpen className="h-2.5 w-2.5" />
                      <span>Exit</span>
                    </button>
                  )}
                  {hud.railwayJourney.canCancel && (
                    <button
                      type="button"
                      onClick={onCancelRailwayJourney}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-white/15 bg-[#141c2b] px-1.5 text-[9px] font-semibold whitespace-nowrap text-[#cbd5e1]"
                    >
                      <X className="h-2.5 w-2.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                  {hud.railwayJourney.canAutoToStation && (
                    <button
                      type="button"
                      onClick={onAutoToRailwayStation}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#38bdf8] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      <Car className="h-2.5 w-2.5" />
                      <span>Auto</span>
                    </button>
                  )}
                  {hud.railwayJourney.canSkip && (
                    <button
                      type="button"
                      onClick={onSkipRailwayJourney}
                      className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#facc15] px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      <FastForward className="h-2.5 w-2.5" />
                      <span>Skip</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Subtle Radial High-Speed Lines Overlay */}
      {hud.gta6.speedLineOpacity > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 z-10 bg-[repeating-conic-gradient(from_0deg,rgba(255,255,255,0.28)_0deg_1.1deg,transparent_1.1deg_9deg)] [mask-image:radial-gradient(circle,transparent_48%,black_94%)]"
          style={{ opacity: hud.gta6.speedLineOpacity }}
          aria-hidden="true"
        />
      )}

      {/* Rain Droplets on Camera Lens (Outdoors in Rain/Storm) */}
      {(hud.weather === 'rain' || hud.weather === 'storm') &&
        !hud.activeInterior &&
        !hud.outcomeOverlay &&
        !hud.hudMinimal && (
          <div
            className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
            style={{ opacity: hud.weather === 'storm' ? 0.62 : 0.38 }}
            aria-hidden="true"
          >
            <div className="absolute left-[8%] top-[14%] h-4 w-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.68),rgba(186,230,253,0.18)_62%,transparent_76%)] shadow-[0_6px_12px_rgba(14,116,144,0.22)]" />
            <div className="absolute left-[18%] top-[6%] h-6 w-2 rounded-full bg-[linear-gradient(180deg,transparent,rgba(224,242,254,0.42),rgba(255,255,255,0.68))]" />
            <div className="absolute left-[84%] top-[11%] h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.62),rgba(186,230,253,0.14)_62%,transparent_78%)]" />
            <div className="absolute left-[91%] top-[28%] h-7 w-1.5 rounded-full bg-[linear-gradient(180deg,transparent,rgba(224,242,254,0.38),rgba(255,255,255,0.64))]" />
            <div className="absolute left-[12%] top-[72%] h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.58),rgba(186,230,253,0.16)_65%,transparent_78%)]" />
            <div className="absolute left-[86%] top-[66%] h-4 w-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.55),rgba(186,230,253,0.15)_62%,transparent_76%)]" />
            <div className="absolute left-[26%] top-[86%] h-3.5 w-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.54),rgba(186,230,253,0.12)_60%,transparent_76%)]" />
            <div className="absolute left-[74%] top-[82%] h-6 w-2 rounded-full bg-[linear-gradient(180deg,transparent,rgba(224,242,254,0.36),rgba(255,255,255,0.6))]" />
            {hud.weather === 'storm' && (
              <>
                <div className="absolute left-[4%] top-[44%] h-8 w-1.5 rounded-full bg-[linear-gradient(180deg,transparent,rgba(224,242,254,0.35),rgba(255,255,255,0.68))]" />
                <div className="absolute left-[94%] top-[52%] h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.62),rgba(186,230,253,0.18)_62%,transparent_78%)]" />
                <div className="absolute left-[64%] top-[9%] h-3.5 w-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.58),rgba(186,230,253,0.14)_60%,transparent_78%)]" />
              </>
            )}
          </div>
        )}

      {/* Subtle Underwater Caustic Shimmer Veil */}
      {(hud.isDiving || hud.depthMeters > 0.25) && !hud.outcomeOverlay && (
        <div
          className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_50%_18%,rgba(56,189,248,0.22),rgba(2,132,199,0.12)_48%,rgba(8,47,73,0.34)_100%)]"
          aria-hidden="true"
        />
      )}

      {/* Realistic BharatUPI Payment Popup (In-Game Wallet Only) */}
      {hud.upiPayment && (
        <div
          className="pointer-events-none fixed bottom-24 left-1/2 z-50 w-[min(90vw,286px)] -translate-x-1/2 rounded-2xl border border-emerald-400/50 bg-[#0b1120] p-3 text-[#f8fafc] shadow-2xl sm:bottom-28"
          aria-live="polite"
        >
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500 text-[10px] font-black text-white">
                ₹
              </span>
              <span className="text-[11px] font-black tracking-wide text-emerald-300">
                BharatUPI
              </span>
            </div>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                hud.upiPayment.status === 'paid' ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {hud.upiPayment.status === 'paid' ? 'Paid ✓' : 'Processing...'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {hud.upiPayment.status === 'scanning' ? (
              <div className="grid h-12 w-12 shrink-0 grid-cols-4 gap-0.5 rounded-lg bg-white p-1">
                {[1,1,0,1, 1,0,1,0, 0,1,1,1, 1,0,1,1].map((bit, idx) => (
                  <div key={idx} className={bit ? 'bg-[#0f172a]' : 'bg-white'} />
                ))}
              </div>
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-2xl font-black text-white">
                ✓
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-extrabold text-white">
                {hud.upiPayment.merchant}
              </div>
              <div className="truncate text-[10px] text-slate-400">
                {hud.upiPayment.upiId}
              </div>
              <div className="mt-0.5 truncate text-[10px] font-semibold text-amber-200">
                {hud.upiPayment.item}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-black text-emerald-300">
                ₹{hud.upiPayment.amount.toLocaleString()}
              </div>
              <div className="text-[9px] text-slate-400">
                #{hud.upiPayment.refNo}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Volvo Bus / Sagarika Cruise Transition Veil */}
      {hud.transitJourney && hud.transitJourney.fadeAlpha > 0.01 && (
        <div
          className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-150 ${
            hud.transitJourney.mode === 'cruise' ? 'bg-[#bae6fd]' : 'bg-[#d1fae5]'
          }`}
          style={{ opacity: hud.transitJourney.fadeAlpha }}
        />
      )}

      {/* Release / Sleep Fade Veil */}
      {hud.gta6.releaseFlashAlpha > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 z-30 bg-[#020617]"
          style={{ opacity: hud.gta6.releaseFlashAlpha }}
          aria-hidden="true"
        />
      )}

      {/* Volvo AC Bus & Sagarika Cruise Compact Collapsible Strip */}
      {hud.transitJourney && !hud.airportFlight && !hud.railwayJourney && (
        <div
          className={`pointer-events-auto fixed left-1/2 top-11 z-40 w-[min(92vw,312px)] -translate-x-1/2 rounded-xl border bg-[#0b101a]/95 px-2.5 py-1.5 text-[#f8fafc] shadow-2xl sm:top-13 sm:w-[356px] sm:px-3 sm:py-2 [@media(max-height:500px)]:top-9 ${
            hud.transitJourney.mode === 'cruise' ? 'border-sky-400/50' : 'border-emerald-400/50'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold tracking-wide">
            <div
              className={`flex min-w-0 items-center gap-1 ${
                hud.transitJourney.mode === 'cruise' ? 'text-sky-300' : 'text-emerald-300'
              }`}
            >
              {hud.transitJourney.mode === 'cruise' ? (
                <Ship className="h-3 w-3 shrink-0" />
              ) : (
                <BusFront className="h-3 w-3 shrink-0" />
              )}
              <span className="truncate">
                {hud.transitJourney.mode === 'cruise' ? 'CRUISE' : 'BUS'} {hud.transitJourney.serviceCode}
              </span>
            </div>
            <div className="shrink-0 font-mono text-[10px] font-extrabold">
              {hud.transitJourney.fromCode}→{hud.transitJourney.toCode}
            </div>
            <span className="shrink-0 font-mono text-[9px] font-bold tabular-nums text-amber-300">
              {hud.transitJourney.phase === 'going_to_hub'
                ? `${hud.transitJourney.distanceToHubM}m`
                : hud.transitJourney.mode === 'cruise' && hud.transitJourney.speedKnots !== undefined
                  ? `${hud.transitJourney.speedKnots.toFixed(1)}KT·${hud.transitJourney.progressPct}%`
                  : hud.transitJourney.speedKmh !== undefined
                    ? `${Math.round(hud.transitJourney.speedKmh)}KM/H`
                    : `${hud.transitJourney.progressPct}%`}
            </span>
            <button
              type="button"
              onClick={() => setTransitHudCollapsed((v) => !v)}
              aria-label={transitHudCollapsed ? 'Expand transit panel' : 'Collapse transit panel'}
              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border border-white/15 bg-[#141c2b] text-[#cbd5e1]"
            >
              {transitHudCollapsed ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            </button>
          </div>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-200 ${
                hud.transitJourney.mode === 'cruise' ? 'bg-sky-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${hud.transitJourney.progressPct}%` }}
            />
          </div>
          {!transitHudCollapsed && (
            <>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                <span className="truncate font-semibold text-slate-200">{hud.transitJourney.statusText}</span>
                <span className="shrink-0 text-[9px] text-slate-400">{hud.transitJourney.bayLabel}</span>
              </div>
              {(hud.transitJourney.announcement ||
                (hud.transitJourney.canToggleView && hud.transitJourney.isInsideView)) && (
                <p
                  className={`mt-0.5 hidden truncate text-[9px] sm:block [@media(max-height:500px)]:hidden ${
                    hud.transitJourney.mode === 'cruise' ? 'text-sky-300' : 'text-emerald-300'
                  }`}
                >
                  {hud.transitJourney.announcement || 'Drag screen to look around inside · Press C'}
                </p>
              )}
              <div className="mt-1.5 flex flex-nowrap items-center gap-1 overflow-x-auto border-t border-white/10 pt-1.5">
                {hud.transitJourney.canToggleView && onCycleTransitView && (
                  <button
                    type="button"
                    onClick={onCycleTransitView}
                    className={`flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border bg-[#141c2b] px-2 text-[9px] font-bold whitespace-nowrap ${
                      hud.transitJourney.mode === 'cruise'
                        ? 'border-sky-400/60 text-sky-100'
                        : 'border-emerald-400/60 text-emerald-100'
                    }`}
                  >
                    <Eye
                      className={`h-2.5 w-2.5 ${
                        hud.transitJourney.mode === 'cruise' ? 'text-sky-300' : 'text-emerald-300'
                      }`}
                    />
                    <span>
                      {hud.transitJourney.viewMode === 'cabin'
                        ? hud.transitJourney.mode === 'cruise'
                          ? 'Lounge'
                          : 'Cabin'
                        : hud.transitJourney.viewMode === 'window'
                          ? hud.transitJourney.mode === 'cruise'
                            ? 'Deck'
                            : 'Window'
                          : hud.transitJourney.viewMode === 'helm'
                            ? hud.transitJourney.mode === 'cruise'
                              ? 'Bridge'
                              : 'Driver'
                            : 'Outside'}
                    </span>
                  </button>
                )}
                {onTransitControl &&
                  (hud.transitJourney.speedKmh !== undefined || hud.transitJourney.speedKnots !== undefined) &&
                  hud.transitJourney.canToggleView && (() => {
                    const isCruise = hud.transitJourney.mode === 'cruise';
                    const isParked =
                      hud.transitJourney.phase === 'ticket_queue' ||
                      hud.transitJourney.phase === 'boarding' ||
                      hud.transitJourney.phase === 'deboarding';
                    const lvl = hud.transitJourney.throttleLevel ?? 1;
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => onTransitControl('horn')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            isCruise
                              ? 'border-sky-400/60 bg-sky-950/70 text-sky-100'
                              : 'border-emerald-400/60 bg-emerald-950/70 text-emerald-100'
                          }`}
                        >
                          <Radio className="h-2.5 w-2.5" />
                          <span>{isCruise ? 'Horn' : 'Horn'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTransitControl('throttle')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-orange-400/50 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-orange-200"
                        >
                          <Zap className="h-2.5 w-2.5" />
                          <span>
                            {isCruise
                              ? lvl === 0
                                ? 'Half'
                                : lvl === 2
                                  ? '28KT'
                                  : 'Full'
                              : lvl === 0
                                ? '85'
                                : lvl === 2
                                  ? '135'
                                  : '110'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTransitControl('lights')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.transitJourney.lightsOn
                              ? 'border-yellow-300/60 bg-yellow-950/70 text-yellow-100'
                              : 'border-white/15 bg-[#141c2b] text-slate-400'
                          }`}
                        >
                          <Sun className="h-2.5 w-2.5" />
                          <span>Lt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTransitControl('wipers')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.transitJourney.wipersOn
                              ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                              : 'border-white/15 bg-[#141c2b] text-slate-400'
                          }`}
                        >
                          {isCruise ? <Sparkles className="h-2.5 w-2.5" /> : <CloudRain className="h-2.5 w-2.5" />}
                          <span>{isCruise ? 'Deck' : 'Wip'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTransitControl('special')}
                          className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                            hud.transitJourney.specialOn
                              ? 'border-amber-400/70 bg-amber-950/80 text-amber-200'
                              : 'border-white/15 bg-[#141c2b] text-slate-400'
                          }`}
                        >
                          <span>{isCruise ? 'Rdr' : isParked ? 'Knl' : 'Hzd'}</span>
                        </button>
                        {isParked && (
                          <button
                            type="button"
                            onClick={() => onTransitControl('doors')}
                            className={`flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border px-1.5 text-[9px] font-bold whitespace-nowrap ${
                              hud.transitJourney.doorsOpen
                                ? 'border-emerald-400/60 bg-emerald-950/80 text-emerald-200'
                                : 'border-white/15 bg-[#141c2b] text-slate-300'
                            }`}
                          >
                            <span>{isCruise ? 'Gang' : 'Dr'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onTransitControl('announce')}
                          className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-white/20 bg-[#141c2b] px-1.5 text-[9px] font-bold whitespace-nowrap text-slate-100"
                        >
                          <Volume2 className={`h-2.5 w-2.5 ${isCruise ? 'text-sky-300' : 'text-emerald-300'}`} />
                          <span>PA</span>
                        </button>
                      </>
                    );
                  })()}
                {hud.transitJourney.canCancel && (
                  <button
                    type="button"
                    onClick={onCancelTransitJourney}
                    className="flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded-md border border-slate-700 bg-[#141c2b] px-1.5 text-[9px] font-semibold whitespace-nowrap text-slate-200"
                  >
                    <X className="h-2.5 w-2.5" />
                    <span>Cancel</span>
                  </button>
                )}
                {hud.transitJourney.canAutoToHub && (
                  <button
                    type="button"
                    onClick={onAutoToTransitHub}
                    className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-sky-400 px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                  >
                    <Car className="h-2.5 w-2.5" />
                    <span>{hud.transitJourney.mode === 'cruise' ? 'Cab' : 'Auto'}</span>
                  </button>
                )}
                {hud.transitJourney.canSkip && (
                  <button
                    type="button"
                    onClick={onSkipTransitJourney}
                    className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-amber-400 px-2 text-[9px] font-extrabold whitespace-nowrap text-[#0b101a]"
                  >
                    <FastForward className="h-2.5 w-2.5" />
                    <span>Skip</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Operation Trishul RED ALERT / Restricted Area Countdown Banner */}
      {hud.redAlert && !hud.activeCutscene && (
        <div
          className={`pointer-events-none fixed left-1/2 top-11 z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-[11px] font-extrabold tracking-wide shadow-2xl sm:top-14 sm:px-4 sm:py-2 sm:text-xs [@media(max-height:500px)]:top-9 ${
            hud.redAlert.active
              ? 'border-red-500 bg-[#1f0508] text-red-100'
              : 'border-amber-400 bg-[#1c1204] text-amber-100'
          }`}
        >
          <ShieldAlert
            className={`h-5 w-5 shrink-0 ${hud.redAlert.active ? 'text-red-400' : 'text-amber-400'}`}
          />
          <div className="min-w-0">
            <div className="truncate uppercase">
              {hud.redAlert.active
                ? `RED ALERT · ${hud.redAlert.zoneName}`
                : `${hud.redAlert.zoneName} · ${hud.redAlert.countdownSec ?? 5}s`}
            </div>
            <div className="truncate text-[11px] font-semibold opacity-90">{hud.redAlert.message}</div>
          </div>
        </div>
      )}

      {/* Incoming Encrypted Phone Call Toast */}
      {hud.incomingCall && !hud.activeCutscene && (
        <div className="pointer-events-auto fixed right-4 top-28 z-30 w-80 max-w-[88vw] rounded-xl border border-emerald-400/60 bg-[#0b101a] p-3 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/50 bg-[#0e241b] text-emerald-300">
                <PhoneIncoming className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[11px] font-extrabold tracking-wide text-emerald-300 uppercase">
                  {hud.incomingCall.caller}
                </div>
                <div className="truncate text-[10px] text-slate-400">
                  Encrypted Call · {hud.incomingCall.role}
                </div>
              </div>
            </div>
            {onDismissIncomingCall && (
              <button
                type="button"
                onClick={onDismissIncomingCall}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-white/10 bg-[#141d2e] text-slate-400 hover:text-white"
                aria-label="Dismiss call"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <p className="mt-2 text-xs leading-snug text-slate-100">&ldquo;{hud.incomingCall.line}&rdquo;</p>
        </div>
      )}

      {/* 3D Villain Intro Freeze-Frame Card */}
      {hud.bonnieClyde?.villainIntroCard && !hud.activeCutscene && (
        <div className="pointer-events-auto fixed inset-x-0 bottom-20 z-40 flex justify-center px-4">
          <div className="w-full max-w-xl rounded-2xl border border-rose-500/75 bg-[#0a0e18] px-5 py-4 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] font-black tracking-[0.18em] text-rose-400 uppercase">
                  <Swords className="h-3.5 w-3.5 shrink-0" />
                  <span>SYNDICATE NEMESIS · {hud.bonnieClyde.villainIntroCard.title}</span>
                </div>
                <h3 className="font-display mt-1 text-2xl font-black tracking-wide text-white uppercase">
                  {hud.bonnieClyde.villainIntroCard.name}
                </h3>
                <p className="mt-1.5 text-sm italic text-amber-100/90">
                  &ldquo;{hud.bonnieClyde.villainIntroCard.quote}&rdquo;
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="rounded-lg border border-amber-400/50 bg-[#1a1308] px-2.5 py-1 font-mono text-xs font-black tabular-nums text-amber-300">
                  BOUNTY ${hud.bonnieClyde.villainIntroCard.bountyCash.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={onSkipVillainIntro}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-white/20 bg-[#161e2e] px-3 py-1 text-xs font-bold text-slate-200 hover:border-rose-400 hover:text-white"
                >
                  Skip ({hud.bonnieClyde.villainIntroCard.timerSec}s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Nemesis Boss Multi-Phase Health & Armor HUD */}
      {hud.bonnieClyde?.activeBoss && !hud.bonnieClyde.villainIntroCard && !hud.activeCutscene && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-30 w-[min(92vw,420px)] -translate-x-1/2 rounded-xl border border-rose-500/60 bg-[#0a0e18] px-4 py-2.5 text-white shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-black tracking-wide text-white uppercase">
                {hud.bonnieClyde.activeBoss.name}
              </div>
              <div className="truncate text-[10.5px] text-rose-300">
                {hud.bonnieClyde.activeBoss.title}
              </div>
            </div>
            <div className="shrink-0 text-right font-mono text-[10.5px] font-black tabular-nums">
              <span className="rounded border border-rose-400/40 bg-[#230c14] px-2 py-0.5 text-rose-300">
                PHASE {hud.bonnieClyde.activeBoss.phase}/3
              </span>
              <span className="ml-2 text-slate-300">{hud.bonnieClyde.activeBoss.distM}m</span>
            </div>
          </div>
          {hud.bonnieClyde.activeBoss.armorPct > 0 && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-cyan-400 transition-all"
                style={{ width: `${hud.bonnieClyde.activeBoss.armorPct}%` }}
              />
            </div>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-amber-400 transition-all"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, (hud.bonnieClyde.activeBoss.hp / Math.max(1, hud.bonnieClyde.activeBoss.maxHp)) * 100),
                  )}%`,
                }}
              />
            </div>
            <span className="font-mono text-[10px] font-bold tabular-nums text-slate-200">
              {hud.bonnieClyde.activeBoss.hp}/{hud.bonnieClyde.activeBoss.maxHp}
            </span>
          </div>
        </div>
      )}

      {/* Playable Bollywood Set-Piece Progress & Action Bar */}
      {hud.bonnieClyde?.setPiece && !hud.bonnieClyde.villainIntroCard && !hud.activeCutscene && (
        <div
          className={`pointer-events-auto fixed left-1/2 z-30 w-[min(94vw,460px)] -translate-x-1/2 rounded-xl border border-amber-400/65 bg-[#0a0e18] px-4 py-2.5 text-white shadow-xl ${
            hud.bonnieClyde.activeBoss ? 'top-36' : 'top-16'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-black tracking-wider text-amber-300 uppercase">
                <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="truncate">{hud.bonnieClyde.setPiece.title}</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-200">
                {hud.bonnieClyde.setPiece.objective}
              </p>
            </div>
            <button
              type="button"
              onClick={onTriggerSetPieceAction}
              disabled={!hud.bonnieClyde.setPiece.actionReady}
              className={`min-h-[40px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono text-[11px] font-black transition-colors ${
                hud.bonnieClyde.setPiece.actionReady
                  ? 'bg-amber-400 text-[#120b02] hover:bg-amber-300'
                  : 'border border-white/15 bg-[#151c2c] text-slate-400'
              }`}
            >
              {hud.bonnieClyde.setPiece.actionLabel}
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all"
                style={{ width: `${hud.bonnieClyde.setPiece.progressPct}%` }}
              />
            </div>
            <span className="font-mono text-[10px] font-bold tabular-nums text-amber-200">
              {hud.bonnieClyde.setPiece.progressPct}% · {hud.bonnieClyde.setPiece.timerSec}s
            </span>
          </div>
        </div>
      )}

      {/* Co-Op Dual Character Switch Mission Prompt (GTA V / VI Style) */}
      {hud.bonnieClyde?.dualSwitchPrompt && !hud.activeCutscene && !hud.tacticalChoice && (
        <div className="pointer-events-auto fixed bottom-28 right-4 z-30">
          <button
            type="button"
            onClick={onCoopMissionSwitch}
            className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-cyan-400/75 bg-[#0a0e18] px-3.5 py-2 text-left text-white shadow-xl transition hover:border-amber-300 hover:bg-[#11192b]"
          >
            <Users className="h-4 w-4 shrink-0 text-cyan-300" />
            <div>
              <div className="font-mono text-[10px] font-black tracking-wider text-cyan-300 uppercase">
                Switch to {hud.bonnieClyde.dualSwitchPrompt.targetName} [TAB] · {hud.bonnieClyde.dualSwitchPrompt.roleLabel}
              </div>
              <div className="text-[11px] font-medium text-slate-200">
                {hud.bonnieClyde.dualSwitchPrompt.hint}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Tactical Mid-Story Choice Modal (Loyalty vs Betrayal + Arjun-Kavya Trust) */}
      {hud.tacticalChoice && !hud.activeCutscene && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#0b101a] p-5 text-white shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-extrabold tracking-[0.14em] text-amber-300 uppercase">
                Dil, Dushman &amp; Loot · Loyalty vs Betrayal
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-black tabular-nums text-rose-300">
                <Heart className="h-3.5 w-3.5 text-rose-400" />
                <span>
                  Bond {hud.bonnieClyde?.bondTrust ?? 68}% · {hud.bonnieClyde?.bondLabel ?? 'Growing Chemistry'}
                </span>
              </div>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all"
                style={{ width: `${hud.bonnieClyde?.bondTrust ?? 68}%` }}
              />
            </div>
            <h3 className="font-display mt-3 text-xl font-bold text-white">
              {hud.tacticalChoice.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {hud.tacticalChoice.prompt}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onResolveTacticalChoice?.('honor')}
                className="min-h-[84px] cursor-pointer rounded-xl border border-emerald-400/50 bg-[#0f1f1b] p-3.5 text-left transition-colors hover:border-emerald-300 hover:bg-[#132a24]"
              >
                <div className="flex items-center justify-between text-xs font-extrabold tracking-wide text-emerald-300 uppercase">
                  <span>Partner Loyalty</span>
                  <span className="font-mono tabular-nums">
                    +{(hud.tacticalChoice.honorOption.trustDelta ?? 12)}% Trust
                  </span>
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {hud.tacticalChoice.honorOption.label}
                </div>
                <div className="mt-1 text-[11px] text-emerald-200/85">
                  {hud.tacticalChoice.honorOption.desc}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onResolveTacticalChoice?.('rogue')}
                className="min-h-[84px] cursor-pointer rounded-xl border border-rose-400/50 bg-[#210f15] p-3.5 text-left transition-colors hover:border-rose-300 hover:bg-[#2c141c]"
              >
                <div className="flex items-center justify-between text-xs font-extrabold tracking-wide text-rose-300 uppercase">
                  <span>Betrayal / Greed</span>
                  <span className="font-mono tabular-nums">
                    {(hud.tacticalChoice.rogueOption.trustDelta ?? -15)}% Trust
                  </span>
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {hud.tacticalChoice.rogueOption.label}
                </div>
                <div className="mt-1 text-[11px] text-rose-200/85">
                  {hud.tacticalChoice.rogueOption.desc}
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* State Map Border Warning Banner */}
      {hud.borderWarning &&
        !hud.redAlert &&
        !hud.activeCutscene &&
        !hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney && (
          <div className="pointer-events-none fixed left-1/2 top-16 z-30 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-400/70 bg-[#0b101a] px-3.5 py-2 text-xs font-extrabold tracking-wide text-amber-200 shadow-xl">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="whitespace-nowrap">{hud.borderWarning}</span>
          </div>
        )}

      {/* One-Time Quick-Start Controls Tip Strip */}
      {showQuickTips &&
        !hud.activeCutscene &&
        !hud.borderWarning &&
        !hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney &&
        !touchMode && (
          <div className="pointer-events-auto fixed left-1/2 top-28 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-cyan-400/40 bg-[#0b101a] px-3 py-1.5 text-[11px] text-slate-200 shadow-xl">
            <span className="font-bold text-cyan-300">Quick Keys:</span>
            <span className="whitespace-nowrap">
              <b className="font-mono text-amber-300">WASD</b> Move ·{' '}
              <b className="font-mono text-amber-300">F</b> Ride ·{' '}
              <b className="font-mono text-amber-300">E</b> Interact ·{' '}
              <b className="font-mono text-amber-300">H</b> Horn (Yield) ·{' '}
              <b className="font-mono text-amber-300">M</b> India Map ·{' '}
              <b className="font-mono text-amber-300">F1</b> Guide
            </span>
            <button
              type="button"
              onClick={() => {
                setGuideTab('controls');
                setGuideOpen(true);
              }}
              className="cursor-pointer rounded bg-cyan-400 px-2 py-0.5 text-[10px] font-extrabold text-[#0b101a]"
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => {
                setShowQuickTips(false);
                try {
                  localStorage.setItem('bharat_vi_tips_seen_v1', '1');
                } catch {
                  // ignore storage errors
                }
              }}
              className="cursor-pointer text-slate-400 hover:text-white"
              aria-label="Dismiss quick tips"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

      {/* Cinematic Widescreen 2.39:1 Letterbox Cutscene & Trailer Overlay */}
      {hud.activeCutscene && (() => {
        const cs = hud.activeCutscene;
        const pct = Math.max(0, Math.min(100, Math.round((cs.progress ?? (cs.beatIndex / Math.max(1, cs.totalBeats))) * 100)));
        const hasLine = Boolean(cs.line && cs.line.trim().length > 0);
        return (
          <div className="pointer-events-auto fixed inset-0 z-40 flex flex-col justify-between select-none">
            {/* Top Letterbox Bar */}
            <div className="relative flex h-16 items-center justify-between border-b border-rose-500/45 bg-black px-5 sm:h-20 sm:px-8">
              <div className="flex items-center gap-2.5">
                <Sparkles className={`h-4 w-4 ${cs.isTrailer ? 'text-rose-400' : 'text-amber-400'}`} />
                <span className="text-[11px] font-black tracking-[0.22em] text-amber-200 uppercase sm:text-xs">
                  {cs.title}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-1 sm:flex">
                  {Array.from({ length: cs.totalBeats }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1 rounded-full transition-all duration-200 ${
                        idx + 1 === cs.beatIndex
                          ? 'w-6 bg-gradient-to-r from-rose-400 to-amber-300'
                          : idx + 1 < cs.beatIndex
                            ? 'w-2 bg-cyan-400/90'
                            : 'w-2 bg-white/20'
                      }`}
                    />
                  ))}
                </div>
                {cs.canSkip && onSkipCutscene && (
                  <button
                    type="button"
                    onClick={onSkipCutscene}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-400/60 bg-zinc-950 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.14em] text-amber-200 uppercase transition-colors hover:bg-amber-400 hover:text-black"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>
                      {cs.beatIndex < cs.totalBeats ? 'Next · Space' : 'Skip · Esc'}
                    </span>
                  </button>
                )}
              </div>
              {/* Smooth top progress hairline */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 transition-[width] duration-100 ease-linear"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {/* Centered Vice-Neon Movie Title Card */}
            {cs.titleCard && (
              <div className="pointer-events-none flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="px-6 py-4">
                  <div
                    className="bg-gradient-to-r from-rose-400 via-amber-200 to-cyan-300 bg-clip-text text-4xl font-black tracking-[0.18em] text-transparent uppercase sm:text-6xl"
                    style={{ filter: 'drop-shadow(0 6px 28px rgba(0,0,0,0.92))' }}
                  >
                    {cs.titleCard}
                  </div>
                  {cs.titleSub && (
                    <div
                      className="mt-2 text-xs font-extrabold tracking-[0.38em] text-amber-100 uppercase sm:text-sm"
                      style={{ textShadow: '0 2px 14px rgba(0,0,0,0.95)' }}
                    >
                      {cs.titleSub}
                    </div>
                  )}
                  <div className="mx-auto mt-3 h-[2px] w-32 bg-gradient-to-r from-transparent via-rose-400 to-transparent" />
                </div>
              </div>
            )}

            {/* Bottom Letterbox Bar + Hinglish Subtitles */}
            <div className="flex min-h-[96px] flex-col items-center justify-center border-t border-cyan-400/35 bg-black px-5 py-3.5 text-center sm:min-h-[116px] sm:px-8">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="rounded bg-gradient-to-r from-amber-400 to-rose-400 px-2 py-0.5 text-[10px] font-black tracking-[0.14em] text-black uppercase">
                  {cs.speaker}
                </span>
                {cs.role && (
                  <span className="text-[11px] font-semibold tracking-wide text-cyan-300">{cs.role}</span>
                )}
              </div>
              {hasLine ? (
                <p className="max-w-3xl text-sm font-medium leading-relaxed text-white sm:text-base">
                  {cs.line}
                </p>
              ) : (
                <p className="text-[10px] font-bold tracking-[0.28em] text-white/45 uppercase">
                  ESC TO SKIP · SPACE TO CONTINUE
                </p>
              )}
            </div>
          </div>
        );
      })()}

      {/* 100% Career Progress & Controls Guide Modal */}
      {guideOpen && (
        <ControlsAndProgressModal
          hud={hud}
          initialTab={guideTab}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {/* Witness / Roadblock / Police Surrender & Bribe Strip */}
      {(hud.gta6.witness || hud.gta6.canSurrender || hud.gta6.roadblockAheadM !== null) &&
        !hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney && (
          <div className="pointer-events-auto fixed left-1/2 top-16 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-xl border border-rose-500/45 bg-[#0b101a] px-3 py-2 text-xs text-white shadow-xl">
            {hud.gta6.roadblockAheadM !== null && (
              <span className="flex items-center gap-1 font-bold whitespace-nowrap text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Roadblock <span className="font-mono">{hud.gta6.roadblockAheadM}m</span>
              </span>
            )}
            {hud.gta6.witness && (
              <>
                <span className="flex items-center gap-1 font-bold whitespace-nowrap text-rose-300">
                  <Smartphone className="h-3.5 w-3.5" />
                  Witness calling 100 · <span className="font-mono">{hud.gta6.witness.timeLeft}s</span> ·{' '}
                  <span className="font-mono">{hud.gta6.witness.distanceM}m</span>
                </span>
                {hud.gta6.witness.canIntimidate && (
                  <button
                    type="button"
                    onClick={onIntimidateWitness}
                    className="min-h-[34px] cursor-pointer rounded-md bg-rose-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-white"
                  >
                    Intimidate [E]
                  </button>
                )}
              </>
            )}
            {hud.gta6.canSurrender && (
              <>
                <button
                  type="button"
                  onClick={onSurrenderToPolice}
                  className="flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  <Hand className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    Surrender <span className="font-mono">(${hud.gta6.surrenderFine})</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onBribePolice}
                  className="flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md bg-emerald-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                >
                  <Banknote className="h-3.5 w-3.5" />
                  <span>
                    Bribe <span className="font-mono">${hud.gta6.bribeCost}</span>
                  </span>
                </button>
              </>
            )}
          </div>
        )}

      {/* Active Random Street Event Strip */}
      {hud.gta6.streetEvent && !hud.activeHeist && !hud.transitJourney && !hud.airportFlight && !hud.railwayJourney && (
        <div className="pointer-events-auto fixed left-1/2 top-28 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-cyan-400/45 bg-[#0b101a] px-3 py-2 text-xs text-white shadow-xl">
          <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
          <div className="min-w-0">
            <div className="truncate font-bold">{hud.gta6.streetEvent.title}</div>
            <div className="font-mono text-[10px] text-slate-300">
              {hud.gta6.streetEvent.distanceM}m · {hud.gta6.streetEvent.timeLeft}s · +${hud.gta6.streetEvent.rewardCash}
            </div>
          </div>
          {hud.gta6.streetEvent.canInteract && (
            <button
              type="button"
              onClick={onInteractStreetEvent}
              className="min-h-[36px] cursor-pointer rounded-md bg-cyan-400 px-3 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
            >
              {hud.gta6.streetEvent.interactLabel}
            </button>
          )}
        </div>
      )}

      {/* Active Multi-Stage Planned Heist Tracker */}
      {hud.activeHeist && !hud.transitJourney && (
        <div className="pointer-events-auto fixed left-1/2 top-28 z-30 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center gap-2 rounded-xl border border-amber-400/55 bg-[#0b101a] px-3 py-2 text-xs text-white shadow-xl">
          <Vault className="h-4 w-4 shrink-0 text-amber-400" />
          <div className="min-w-0">
            <div className="truncate font-bold text-amber-200">
              {hud.activeHeist.stageLabel} · {hud.activeHeist.targetName}
            </div>
            <div className="truncate text-[10px] text-slate-300">
              {hud.activeHeist.objective} · <span className="font-mono">{hud.activeHeist.distanceM}m</span> · Net{' '}
              <span className="font-mono text-emerald-300">${hud.activeHeist.netTake.toLocaleString()}</span>
            </div>
            {hud.activeHeist.breachPct > 0 && (
              <div className="mt-1 h-1.5 w-36 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-cyan-400" style={{ width: `${hud.activeHeist.breachPct}%` }} />
              </div>
            )}
          </div>
          {hud.activeHeist.canAutoStage && (
            <button
              type="button"
              onClick={onAutoStageHeist}
              className="min-h-[36px] cursor-pointer rounded-md bg-amber-400 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
            >
              Auto-Stage
            </button>
          )}
          {hud.activeHeist.canTriggerBreach && (
            <button
              type="button"
              onClick={onTriggerHeistBreach}
              className="min-h-[36px] cursor-pointer rounded-md bg-rose-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-white"
            >
              {hud.activeHeist.approach === 'stealth' ? 'Hack Vault' : 'Plant C4'}
            </button>
          )}
          <button
            type="button"
            onClick={onCancelPlannedHeist}
            className="flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-slate-700 bg-[#141c2b] text-slate-300"
            aria-label="Cancel heist"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Living NPC Social Bar (Greet / Threaten / Rob) */}
      {hud.gta6.nearbyNpcSocial &&
        !hud.gta6.activeGta6Interior &&
        hud.mode === 'foot' &&
        !hud.transitJourney &&
        !hud.airportFlight &&
        !hud.railwayJourney && (
          <div className="pointer-events-auto fixed bottom-28 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0b101a] p-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => onNpcSocialAction?.('greet')}
              className="min-h-[36px] cursor-pointer rounded-lg bg-emerald-500/20 px-3 text-[11px] font-bold whitespace-nowrap text-emerald-200 hover:bg-emerald-500/30"
            >
              Greet
            </button>
            <button
              type="button"
              onClick={() => onNpcSocialAction?.('threaten')}
              className="min-h-[36px] cursor-pointer rounded-lg bg-amber-500/20 px-3 text-[11px] font-bold whitespace-nowrap text-amber-200 hover:bg-amber-500/30"
            >
              Threaten
            </button>
            <button
              type="button"
              onClick={() => onNpcSocialAction?.('rob')}
              className="min-h-[36px] cursor-pointer rounded-lg bg-rose-500/20 px-3 text-[11px] font-bold whitespace-nowrap text-rose-200 hover:bg-rose-500/30"
            >
              Rob
            </button>
          </div>
        )}

      {/* Walkable 3D Interior Action Panel (Showroom / 24x7 Supermart / Sea-View Penthouse) */}
      {hud.gta6.activeGta6Interior && (
        <div className="pointer-events-auto fixed left-1/2 top-16 z-30 flex max-w-[92vw] -translate-x-1/2 flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-[#0b101a] px-3 py-2 text-xs text-white shadow-xl">
            <span className="font-bold whitespace-nowrap text-amber-300">{hud.gta6.interiorLabel}</span>

            {hud.gta6.activeGta6Interior === 'showroom' &&
              (hud.gta6.nearbyShowroomCar ? (
                <>
                  <span className="font-semibold whitespace-nowrap text-slate-200">
                    {hud.gta6.nearbyShowroomCar.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onShowroomTestDrive?.(hud.gta6.nearbyShowroomCar!.kind)}
                    className="min-h-[34px] cursor-pointer rounded-md bg-cyan-400 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                  >
                    Test Drive
                  </button>
                  <button
                    type="button"
                    onClick={() => onShowroomBuy?.(hud.gta6.nearbyShowroomCar!.kind)}
                    className="min-h-[34px] cursor-pointer rounded-md bg-emerald-400 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                  >
                    Buy <span className="font-mono">${hud.gta6.nearbyShowroomCar.price.toLocaleString()}</span>
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-slate-400">Walk near any rotating car</span>
              ))}

            {hud.gta6.activeGta6Interior === 'supermart' && (
              <>
                <button
                  type="button"
                  onClick={() => onSupermartBuy?.('chai')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Chai $40
                </button>
                <button
                  type="button"
                  onClick={() => onSupermartBuy?.('lassi')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-sky-200"
                >
                  Lassi $60
                </button>
                <button
                  type="button"
                  onClick={() => onSupermartBuy?.('medkit')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200"
                >
                  Medkit $250
                </button>
                {hud.gta6.supermartNearCounter && (
                  <button
                    type="button"
                    onClick={onSupermartRob}
                    disabled={hud.gta6.supermartRobPct > 0 || hud.gta6.supermartRobCooldown > 0}
                    className="min-h-[34px] cursor-pointer rounded-md bg-rose-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-white disabled:opacity-50"
                  >
                    {hud.gta6.supermartRobPct > 0
                      ? `Robbing ${hud.gta6.supermartRobPct}%`
                      : hud.gta6.supermartRobCooldown > 0
                        ? `Wait ${hud.gta6.supermartRobCooldown}s`
                        : 'Rob Register'}
                  </button>
                )}
              </>
            )}

            {hud.gta6.activeGta6Interior === 'penthouse' && (
              <>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('war_table')}
                  className={`min-h-[34px] cursor-pointer rounded-md border px-2.5 text-[11px] font-extrabold whitespace-nowrap ${
                    hud.gta6.penthouseZone === 'war_table'
                      ? 'border-cyan-300 bg-cyan-400 text-[#0b101a]'
                      : 'border-cyan-400/50 bg-[#141c2b] text-cyan-200'
                  }`}
                >
                  War Table [E]
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('stock_desk')}
                  className={`min-h-[34px] cursor-pointer rounded-md border px-2.5 text-[11px] font-extrabold whitespace-nowrap ${
                    hud.gta6.penthouseZone === 'stock_desk'
                      ? 'border-emerald-300 bg-emerald-400 text-[#0b101a]'
                      : 'border-emerald-400/50 bg-[#141c2b] text-emerald-200'
                  }`}
                >
                  Dalal X Desk [E]
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('trophy_rack')}
                  className={`min-h-[34px] cursor-pointer rounded-md border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                    hud.gta6.penthouseZone === 'trophy_rack'
                      ? 'border-amber-300 bg-amber-400 text-[#0b101a]'
                      : 'border-amber-400/45 bg-[#141c2b] text-amber-200'
                  }`}
                >
                  Trophies ({hud.gta6Realism?.penthouseTrophies?.totalHonorScore ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('sit')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Sofa
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('tv')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  TV/Radio
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('wardrobe')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-700 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Outfit
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('sleep')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-amber-500/40 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Save &amp; Sleep
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('heal')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-emerald-500/40 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200"
                >
                  Bar Drink
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('theme')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-fuchsia-500/40 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-fuchsia-200"
                >
                  Theme: {hud.gta6.penthouseTheme}
                </button>
                <button
                  type="button"
                  onClick={() => onPenthouseAction?.('garage')}
                  className="min-h-[34px] cursor-pointer rounded-md bg-amber-400 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                >
                  Mega Garage
                </button>
              </>
            )}

            {hud.gta6.activeGta6Interior === 'hospital' && (
              <>
                <button
                  type="button"
                  onClick={() => onHospitalAction?.('heal')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-teal-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-teal-200"
                >
                  Full Heal $150
                </button>
                <button
                  type="button"
                  onClick={() => onHospitalAction?.('medkit')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-emerald-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200"
                >
                  Medkit $200
                </button>
                <button
                  type="button"
                  onClick={() => onHospitalAction?.('rest')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-sky-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-sky-200"
                >
                  Rest +4h
                </button>
              </>
            )}

            {hud.gta6.activeGta6Interior === 'police_hq' && (
              <>
                <button
                  type="button"
                  onClick={() => onPoliceHqAction?.('bail')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-amber-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Clear Wanted
                </button>
                <button
                  type="button"
                  onClick={() => onPoliceHqAction?.('armor')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-sky-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-sky-200"
                >
                  Kevlar $220
                </button>
                <button
                  type="button"
                  onClick={() => onPoliceHqAction?.('ammo')}
                  className="min-h-[34px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Ammo $180
                </button>
                <button
                  type="button"
                  onClick={() => onPoliceHqAction?.('tipoff')}
                  disabled={hud.gta6.policeTipCooldown > 0}
                  className="min-h-[34px] cursor-pointer rounded-md border border-emerald-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200 disabled:opacity-45"
                >
                  {hud.gta6.policeTipCooldown > 0 ? `Intel ${Math.ceil(hud.gta6.policeTipCooldown)}s` : 'Intel Tip-Off'}
                </button>
              </>
            )}

            {hud.gta6.activeGta6Interior === 'iron_gym' && hud.gta6.gym && (
              <>
                <span className="font-mono text-[11px] font-bold whitespace-nowrap text-amber-300 tabular-nums">
                  {hud.gta6.gym.physiqueTier.toUpperCase()} · MUS {hud.gta6.gym.musclePct}% · DEF {hud.gta6.gym.definitionPct}% · FAT {hud.gta6.gym.fatPct}%
                </span>
                {hud.gta6.gym.pumpActive && (
                  <span className="rounded bg-orange-500/25 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-300">
                    PUMP
                  </span>
                )}
                {hud.gta6.gym.activeMachine ? (
                  <>
                    <span className="font-bold whitespace-nowrap text-orange-300">
                      {hud.gta6.gym.activeMachine.name}
                    </span>
                    {hud.gta6.gym.isWorkingOut ? (
                      <button
                        type="button"
                        onClick={onStopGymSet}
                        className="min-h-[36px] cursor-pointer rounded-md border border-amber-400/55 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                      >
                        Rest
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartGymExercise?.(hud.gta6.gym!.activeMachine!.id, true)}
                        className="min-h-[36px] cursor-pointer rounded-md bg-orange-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                      >
                        Do Set
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onExitGymStation}
                      className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                    >
                      Stand Up
                    </button>
                  </>
                ) : hud.gta6.gym.nearbyMachine ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onStartGymExercise?.(hud.gta6.gym!.nearbyMachine!.id, true)}
                      className="min-h-[36px] cursor-pointer rounded-md bg-orange-500 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      Start {hud.gta6.gym.nearbyMachine.name}
                    </button>
                    {(hud.gta6.gym.nearbyMachine.posture === 'Seated' ||
                      hud.gta6.gym.nearbyMachine.posture === 'Lying' ||
                      hud.gta6.gym.nearbyMachine.posture === 'Yoga') && (
                      <button
                        type="button"
                        onClick={() => onStartGymExercise?.(hud.gta6.gym!.nearbyMachine!.id, false)}
                        className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                      >
                        Sit
                      </button>
                    )}
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => setGymMenuOpen((v) => !v)}
                  className={`flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                    gymMenuOpen
                      ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                      : 'border-orange-400/45 bg-[#141c2b] text-orange-200'
                  }`}
                >
                  <Dumbbell className="h-3.5 w-3.5" />
                  <span>Machines ({GYM_STATIONS.length})</span>
                </button>
                <button
                  type="button"
                  onClick={onBuyGymShake}
                  className="min-h-[36px] cursor-pointer rounded-md border border-emerald-500/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200"
                >
                  Shake $30
                </button>
              </>
            )}

            {hud.gta6.activeGta6Interior === 'salon' && hud.gta6.salon && (
              <>
                {hud.gta6.salon.chair ? (
                  <button
                    type="button"
                    onClick={() => onSalonAction?.('stand')}
                    className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                  >
                    Stand Up
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onSalonAction?.('barber')}
                      className="min-h-[36px] cursor-pointer rounded-md bg-amber-400 px-2.5 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                    >
                      Sit Barber
                    </button>
                    <button
                      type="button"
                      onClick={() => onSalonAction?.('tattoo')}
                      className="min-h-[36px] cursor-pointer rounded-md border border-cyan-400/50 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-cyan-200"
                    >
                      Sit Tattoo
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onSalonAction?.('hair')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Hair
                </button>
                <button
                  type="button"
                  onClick={() => onSalonAction?.('beard')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Beard
                </button>
                <button
                  type="button"
                  onClick={() => onSalonAction?.('ink')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-cyan-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-cyan-200"
                >
                  Tattoo
                </button>
                <button
                  type="button"
                  onClick={() => onSalonAction?.('studio')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-amber-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Full Studio
                </button>
              </>
            )}

            {hud.gta6.activeGta6Interior === 'fight_club' && hud.gta6.fightClub && (
              <>
                <button
                  type="button"
                  onClick={() => onFightClubAction?.('surface')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-amber-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Ring: {hud.gta6.fightClub.surface === 'akhaada' ? 'Mitti Akhaada' : 'Boxing'}
                </button>
                {!hud.gta6.fightClub.active ? (
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('start')}
                    className="min-h-[36px] cursor-pointer rounded-md bg-rose-500 px-3 text-[11px] font-extrabold whitespace-nowrap text-white"
                  >
                    Start Dangal ($500+)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('stop')}
                    className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                  >
                    Leave Ring
                  </button>
                )}
              </>
            )}

            {hud.gta6.activeGta6Interior === 'mega_garage' && hud.gta6.megaGarage && (
              <>
                <span className="font-bold whitespace-nowrap text-amber-300">
                  Bay {hud.gta6.megaGarage.selectedSlot + 1}: {hud.gta6.megaGarage.slots[hud.gta6.megaGarage.selectedSlot]?.name}
                </span>
                <button
                  type="button"
                  onClick={() => onMegaGarageAction?.('drive')}
                  className="min-h-[36px] cursor-pointer rounded-md bg-emerald-500 px-3 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                >
                  Drive Out
                </button>
                <button
                  type="button"
                  onClick={() => onMegaGarageAction?.('paint')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-cyan-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-cyan-200"
                >
                  Paint
                </button>
                <button
                  type="button"
                  onClick={() => onMegaGarageAction?.('swap')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-amber-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Swap Ride
                </button>
                <button
                  type="button"
                  onClick={() => onMegaGarageAction?.('mod')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                >
                  Mod Shop
                </button>
                <button
                  type="button"
                  onClick={() => onMegaGarageAction?.('penthouse')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-fuchsia-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-fuchsia-200"
                >
                  Penthouse
                </button>
                {onShowroomRestockAndPlate && (
                  <button
                    type="button"
                    onClick={onShowroomRestockAndPlate}
                    className="min-h-[36px] cursor-pointer rounded-md border border-emerald-400/50 bg-[#10241d] px-2.5 text-[11px] font-bold whitespace-nowrap text-emerald-200"
                  >
                    Restock &amp; Swap Plate
                  </button>
                )}
              </>
            )}

            {hud.gta6.activeGta6Interior === 'stadium' && hud.gta6.stadium && (
              <>
                {!hud.gta6.stadium.footballActive ? (
                  <button
                    type="button"
                    onClick={() => onStadiumAction?.('start_football')}
                    className="min-h-[36px] cursor-pointer rounded-md bg-emerald-500 px-3 text-[11px] font-extrabold whitespace-nowrap text-[#0b101a]"
                  >
                    Play Football Shootout
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStadiumAction?.('stop_football')}
                    className="min-h-[36px] cursor-pointer rounded-md border border-slate-600 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-slate-100"
                  >
                    End Shootout
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStadiumAction?.('cricket')}
                  className="min-h-[36px] cursor-pointer rounded-md border border-amber-400/45 bg-[#141c2b] px-2.5 text-[11px] font-bold whitespace-nowrap text-amber-200"
                >
                  Play Cricket
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setGymMenuOpen(false);
                onExitGta6Interior?.();
              }}
              className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md bg-rose-600 px-3 text-[11px] font-extrabold whitespace-nowrap text-white"
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>

          {hud.gta6.activeGta6Interior === 'iron_gym' && hud.gta6.gym?.isWorkingOut && hud.gta6.gym.activeMachine && (
            <div className="w-[min(92vw,390px)] rounded-lg border border-orange-400/50 bg-[#0b101a] px-3 py-2 text-xs text-white shadow-xl">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                <span className="truncate text-orange-300">
                  {hud.gta6.gym.activeMachine.name} ·{' '}
                  {hud.gta6.gym.miniGame?.mode === 'yoga'
                    ? hud.gta6.gym.miniGame.poseLabel
                    : hud.gta6.gym.activeMachine.muscleGroup}
                </span>
                <span className="shrink-0 font-mono text-amber-200 tabular-nums">
                  {hud.gta6.gym.miniGame?.mode === 'hiit'
                    ? `${hud.gta6.gym.miniGame.speedKmh.toFixed(1)} KM/H · ${hud.gta6.gym.miniGame.inclinePct}% INC`
                    : `Rep ${hud.gta6.gym.currentRep} / ${hud.gta6.gym.repsTarget}`}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-sm bg-slate-800">
                <div
                  className="h-full bg-orange-500 transition-all duration-150"
                  style={{ width: `${hud.gta6.gym.progressPct}%` }}
                />
              </div>
              {hud.gta6.gym.miniGame && (
                <div className="mt-2 rounded-md border border-slate-700 bg-[#141c2b] p-2">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                    <span className={hud.gta6.gym.miniGame.mode === 'yoga' ? 'text-teal-300' : 'text-amber-300'}>
                      {hud.gta6.gym.miniGame.mode === 'yoga' ? 'STAMINA BREATH MINI-GAME' : 'HIIT PACE ZONE MINI-GAME'}
                    </span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      Score {hud.gta6.gym.miniGame.score} · Combo x{hud.gta6.gym.miniGame.combo}
                    </span>
                  </div>
                  <div className="relative h-5 w-full overflow-hidden rounded border border-slate-600 bg-[#0b101a]">
                    <div
                      className={`absolute top-0 bottom-0 ${
                        hud.gta6.gym.miniGame.mode === 'yoga'
                          ? 'border-x border-teal-300 bg-emerald-500/40'
                          : 'border-x border-amber-300 bg-amber-500/40'
                      }`}
                      style={{
                        left: `${hud.gta6.gym.miniGame.zoneStartPct}%`,
                        width: `${hud.gta6.gym.miniGame.zoneEndPct - hud.gta6.gym.miniGame.zoneStartPct}%`,
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-sm bg-white shadow"
                      style={{ left: `${hud.gta6.gym.miniGame.cursorPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onTriggerGymMiniGame}
                      className={`min-h-[40px] flex-1 cursor-pointer rounded-md px-3 text-xs font-extrabold tracking-wide text-[#0b101a] ${
                        hud.gta6.gym.miniGame.mode === 'yoga' ? 'bg-teal-400' : 'bg-amber-400'
                      }`}
                    >
                      {hud.gta6.gym.miniGame.mode === 'yoga' ? 'BREATHE (SPACE)' : 'STRIDE SURGE (SPACE)'}
                    </button>
                    {hud.gta6.gym.miniGame.feedback && (
                      <span
                        className={`min-w-[82px] text-center text-xs font-extrabold ${
                          hud.gta6.gym.miniGame.feedbackTone === 'gold'
                            ? 'text-amber-300'
                            : hud.gta6.gym.miniGame.feedbackTone === 'emerald'
                              ? 'text-emerald-300'
                              : 'text-rose-400'
                        }`}
                      >
                        {hud.gta6.gym.miniGame.feedback}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className="mt-1 text-[10px] text-slate-400">Drag screen to rotate camera</div>
            </div>
          )}

          {hud.gta6.activeGta6Interior === 'iron_gym' && gymMenuOpen && (
            <div className="max-h-[54vh] w-[min(92vw,540px)] overflow-y-auto rounded-xl border border-orange-400/50 bg-[#0b101a] p-2.5 text-white shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-0.5 text-[11px] font-bold text-orange-300">
                <span>ALL GYM MACHINES &amp; EXERCISES ({GYM_STATIONS.length})</span>
                <button
                  type="button"
                  onClick={() => setGymMenuOpen(false)}
                  className="cursor-pointer rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {GYM_STATIONS.map((st) => {
                  const isActive = hud.gta6.gym?.activeMachine?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setGymMenuOpen(false);
                        onStartGymExercise?.(st.id, true);
                      }}
                      className={`flex min-h-[54px] cursor-pointer flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                        isActive
                          ? 'border-orange-400 bg-orange-500/20 text-white'
                          : st.miniGame
                            ? 'border-teal-400/55 bg-[#102226] text-slate-100 hover:border-teal-300'
                            : 'border-slate-700 bg-[#141c2b] text-slate-100 hover:border-orange-400/60'
                      }`}
                    >
                      <span className="truncate text-[11px] font-bold text-white">{st.name}</span>
                      <span className={`text-[10px] ${st.miniGame ? 'text-teal-300' : 'text-orange-300'}`}>
                        {st.muscleGroup} · {st.miniGame ? 'Mini-Game' : st.posture}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hud.gta6.activeGta6Interior === 'mega_garage' && hud.gta6.megaGarage && (
            <div className="flex max-w-[94vw] flex-wrap items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-[#0b101a] p-1.5">
              {hud.gta6.megaGarage.slots.map((s) => (
                <button
                  key={s.slot}
                  type="button"
                  onClick={() => onMegaGarageAction?.('select', s.slot)}
                  className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border px-2 text-[10px] font-bold ${
                    hud.gta6.megaGarage?.selectedSlot === s.slot
                      ? 'border-amber-400 bg-amber-400/20 text-white'
                      : 'border-slate-700 bg-[#141c2b] text-slate-300'
                  }`}
                >
                  <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.colorHex }} />
                  <span>B{s.slot + 1} · {s.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          )}

          {hud.gta6.activeGta6Interior === 'fight_club' && hud.gta6.fightClub?.active && (
            <div className="w-[min(92vw,420px)] rounded-lg border border-rose-500/55 bg-[#0b101a] p-2.5 text-white shadow-2xl">
              <div className="flex items-center justify-between text-[11px] font-extrabold">
                <span className="text-emerald-300">YOU {hud.gta6.fightClub.playerHp} HP</span>
                <span className="text-amber-300">
                  ROUND {hud.gta6.fightClub.round}/{hud.gta6.fightClub.maxRounds} · ${hud.gta6.fightClub.prizeCash}
                </span>
                <span className="text-rose-300">{hud.gta6.fightClub.enemyName.split(' ')[0].toUpperCase()} {hud.gta6.fightClub.enemyHp}</span>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <div className="h-2.5 overflow-hidden rounded-sm bg-slate-800">
                  <div className="h-full bg-emerald-500" style={{ width: `${hud.gta6.fightClub.playerHp}%` }} />
                </div>
                <div className="h-2.5 overflow-hidden rounded-sm bg-slate-800">
                  <div
                    className="h-full bg-rose-500"
                    style={{
                      width: `${Math.min(
                        100,
                        (hud.gta6.fightClub.enemyHp /
                          (hud.gta6.fightClub.round === 1 ? 90 : hud.gta6.fightClub.round === 2 ? 120 : 155)) *
                          100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
                <span className="font-mono text-sky-300">
                  STM {hud.gta6.fightClub.staminaPct}% · Combo x{hud.gta6.fightClub.combo}
                  {hud.nextGenWorld?.akhada.championWon ? ' · Bharat Kesari' : ` · ${hud.nextGenWorld?.akhada.title ?? 'Akhada'}`}
                </span>
                {hud.nextGenWorld?.akhada.slowMoActive ? (
                  <span className="rounded bg-emerald-500 px-1.5 py-0.5 font-extrabold text-[#0b101a]">
                    SLOW-MO PARRY!
                  </span>
                ) : hud.nextGenWorld?.akhada.parryWindowActive ? (
                  <span className="rounded bg-amber-400 px-1.5 py-0.5 font-extrabold text-[#0b101a]">
                    PARRY WINDOW!
                  </span>
                ) : hud.gta6.fightClub.enemyTelegraph ? (
                  <span className="rounded bg-rose-600 px-1.5 py-0.5 font-extrabold text-white">INCOMING! BLOCK / DODGE</span>
                ) : null}
              </div>
              {hud.gta6.fightClub.result ? (
                <div className="mt-2 flex items-center justify-center gap-2">
                  {hud.gta6.fightClub.result === 'win' && (
                    <button
                      type="button"
                      onClick={() => onFightClubAction?.('next')}
                      className="min-h-[40px] cursor-pointer rounded-md bg-amber-400 px-4 text-xs font-extrabold text-[#0b101a]"
                    >
                      Next Opponent
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('start')}
                    className="min-h-[40px] cursor-pointer rounded-md bg-emerald-500 px-4 text-xs font-extrabold text-[#0b101a]"
                  >
                    {hud.gta6.fightClub.result === 'champion' ? 'Defend Title' : 'Rematch'}
                  </button>
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('jab')}
                    className="min-h-[44px] cursor-pointer rounded-md bg-amber-400 text-xs font-extrabold text-[#0b101a]"
                  >
                    JAB
                  </button>
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('heavy')}
                    className={`min-h-[44px] cursor-pointer rounded-md text-xs font-extrabold ${
                      hud.nextGenWorld?.akhada.finisherReady
                        ? 'border-2 border-amber-300 bg-rose-600 text-amber-100'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {hud.nextGenWorld?.akhada.finisherReady ? 'SLAM!' : 'HEAVY'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('block')}
                    className={`min-h-[44px] cursor-pointer rounded-md border text-xs font-extrabold ${
                      hud.nextGenWorld?.akhada.parryWindowActive
                        ? 'border-amber-300 bg-amber-400 text-[#0b101a]'
                        : hud.gta6.fightClub.blocking
                          ? 'border-sky-300 bg-sky-500 text-[#0b101a]'
                          : 'border-sky-400/50 bg-[#141c2b] text-sky-200'
                    }`}
                  >
                    {hud.nextGenWorld?.akhada.parryWindowActive ? 'PARRY!' : 'BLOCK'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onFightClubAction?.('dodge')}
                    className="min-h-[44px] cursor-pointer rounded-md border border-emerald-400/50 bg-[#141c2b] text-xs font-extrabold text-emerald-200"
                  >
                    DODGE
                  </button>
                </div>
              )}
            </div>
          )}

          {hud.gta6.activeGta6Interior === 'stadium' && hud.gta6.stadium?.footballActive && (
            <div className="w-[min(92vw,390px)] rounded-lg border border-emerald-400/55 bg-[#0b101a] p-2.5 text-white shadow-2xl">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-emerald-300">YOU {hud.gta6.stadium.playerGoals}</span>
                <span className="font-mono text-amber-300">
                  KICK {Math.min(hud.gta6.stadium.maxKicks, hud.gta6.stadium.kicksTaken + (hud.gta6.stadium.phase === 'done' ? 0 : 1))}/{hud.gta6.stadium.maxKicks}
                </span>
                <span className="text-rose-300">{hud.gta6.stadium.aiGoals} AI</span>
              </div>
              {hud.gta6.stadium.lastCall && (
                <div
                  className={`mt-1 text-center text-sm font-black ${
                    hud.gta6.stadium.lastTone === 'gold'
                      ? 'text-amber-300'
                      : hud.gta6.stadium.lastTone === 'emerald'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                  }`}
                >
                  {hud.gta6.stadium.lastCall}
                </div>
              )}
              {hud.gta6.stadium.phase === 'aim' && (
                <>
                  <div className="relative mt-1.5 h-3.5 w-full overflow-hidden rounded border border-slate-600 bg-slate-900">
                    <div className="absolute top-0 bottom-0 left-[15%] right-[8%] bg-emerald-500/35" />
                    <div className="absolute top-0 bottom-0 right-0 w-[8%] bg-rose-500/60" />
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${hud.gta6.stadium.powerPct}%` }}
                    />
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onStadiumAction?.('shoot_left')}
                      className="min-h-[44px] cursor-pointer rounded-md bg-emerald-500 text-xs font-extrabold text-[#0b101a]"
                    >
                      SHOOT LEFT
                    </button>
                    <button
                      type="button"
                      onClick={() => onStadiumAction?.('shoot_center')}
                      className="min-h-[44px] cursor-pointer rounded-md bg-amber-400 text-xs font-extrabold text-[#0b101a]"
                    >
                      CENTER
                    </button>
                    <button
                      type="button"
                      onClick={() => onStadiumAction?.('shoot_right')}
                      className="min-h-[44px] cursor-pointer rounded-md bg-emerald-500 text-xs font-extrabold text-[#0b101a]"
                    >
                      SHOOT RIGHT
                    </button>
                  </div>
                </>
              )}
              {hud.gta6.stadium.phase === 'done' && (
                <div className="mt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => onStadiumAction?.('start_football')}
                    className="min-h-[40px] cursor-pointer rounded-md bg-amber-400 px-5 text-xs font-extrabold text-[#0b101a]"
                  >
                    Play Again
                  </button>
                </div>
              )}
            </div>
          )}
          {hud.gta6.supermartRobPct > 0 && (
            <div className="h-2 w-56 overflow-hidden rounded-full border border-rose-500/50 bg-[#0b101a]">
              <div className="h-full bg-rose-500" style={{ width: `${hud.gta6.supermartRobPct}%` }} />
            </div>
          )}
        </div>
      )}

      {/* Active Regional Biome Challenge Tracker */}
      {hud.biomeMission && !hud.airportFlight && !hud.railwayJourney && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-30 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-[#facc15]/40 bg-[#0b101a]/95 px-3.5 py-1.5 text-xs font-semibold text-[#f8fafc] shadow-lg">
          <Trophy className="h-3.5 w-3.5 text-[#facc15]" />
          <span>{hud.biomeMission.title}</span>
          <span className="font-mono text-[#38bdf8]">
            {hud.biomeMission.checkpoint}/{hud.biomeMission.totalCheckpoints}
          </span>
          <span className="font-mono text-[#fbbf24]">{Math.ceil(hud.biomeMission.timeLeft)}s</span>
          <span className="text-[#4ade80]">${hud.biomeMission.rewardCash.toLocaleString()}</span>
        </div>
      )}

      {/* Compact Active Fun / Festival / MP3 Status Strip */}
      {!hud.airportFlight &&
        !hud.railwayJourney &&
        !hud.biomeMission &&
        !hud.droneState?.active &&
        (hud.funExtras.balloonActive ||
          hud.funExtras.ropewayActive ||
          hud.funExtras.activeRide !== null ||
          hud.funExtras.wingsuitActive ||
          hud.funExtras.diwaliActive ||
          hud.funExtras.holiActive ||
          (hud.radioStation === 'my_playlist' && hud.funExtras.playlistTrackName !== null)) && (
          <div className="pointer-events-auto fixed left-1/2 top-16 z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-lg border border-white/15 bg-[#0b101a]/95 px-3 py-1.5 text-[11px] font-semibold text-[#f8fafc] shadow-lg">
            <span className="truncate font-mono">
              {[
                hud.funExtras.balloonActive ? `Balloon · ${Math.round(hud.funExtras.balloonAltM)}m` : null,
                hud.funExtras.ropewayActive ? 'Ropeway' : null,
                hud.funExtras.activeRideLabel ? hud.funExtras.activeRideLabel : null,
                hud.funExtras.wingsuitActive ? 'Wingsuit' : null,
                hud.funExtras.diwaliActive ? 'Diwali' : null,
                hud.funExtras.holiActive ? 'Holi' : null,
                hud.radioStation === 'my_playlist' && hud.funExtras.playlistTrackName
                  ? hud.funExtras.playlistTrackName.slice(0, 18)
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            {(hud.funExtras.balloonActive ||
              hud.funExtras.ropewayActive ||
              hud.funExtras.activeRide !== null) && (
              <button
                type="button"
                onClick={onExitFunRide ?? onEnterExitVehicle}
                className="shrink-0 cursor-pointer rounded border border-[#f43f5e]/55 bg-[#141c2b] px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#fda4af]"
              >
                Exit
              </button>
            )}
            {hud.funExtras.diwaliActive && onLaunchFirework && (
              <button
                type="button"
                onClick={onLaunchFirework}
                className="shrink-0 cursor-pointer rounded border border-[#fb923c]/55 bg-[#141c2b] px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#fed7aa]"
              >
                Fire Rocket
              </button>
            )}
            {hud.funExtras.holiActive && onThrowGulal && (
              <button
                type="button"
                onClick={onThrowGulal}
                className="shrink-0 cursor-pointer rounded border border-[#f472b6]/55 bg-[#141c2b] px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#fbcfe8]"
              >
                Throw Gulal
              </button>
            )}
            {hud.radioStation === 'my_playlist' &&
              hud.funExtras.playlistCount > 1 &&
              onNextPlaylistTrack && (
                <button
                  type="button"
                  onClick={onNextPlaylistTrack}
                  className="shrink-0 cursor-pointer rounded border border-[#22d3ee]/55 bg-[#141c2b] px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#67e8f9]"
                >
                  Next
                </button>
              )}
          </div>
        )}

      {/* Gulmarg Gondola Exit Hint */}
      {hud.isRidingGondola && !hud.airportFlight && !hud.railwayJourney && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-white/15 bg-[#0b101a]/95 px-4 py-1.5 text-xs font-semibold text-[#f8fafc] shadow-lg">
          Gulmarg Gondola · Press E or F to exit
        </div>
      )}

      {/* Realism Action Status & Nearby Context Prompt */}
      {!hud.airportFlight &&
        !hud.railwayJourney &&
        (hud.isRefueling ||
          hud.carWashActive ||
          hud.isCarryingNpc ||
          hud.isSitting ||
          hud.isInCover ||
          hud.meleeComboStep >= 2 ||
          hud.nearbyContextPrompt) && (
          <div className="fixed bottom-28 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5">
            {hud.isRefueling && (
              <div className="pointer-events-none flex min-w-[210px] flex-col gap-1 rounded-lg border border-[#fbbf24]/45 bg-[#0b101a]/95 px-3.5 py-2 text-xs font-semibold text-[#f8fafc] shadow-lg">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[#fde68a]">
                    <Zap className="h-3.5 w-3.5 text-[#fbbf24]" />
                    Refueling Tank
                  </span>
                  <span className="font-mono text-[#fbbf24]">{Math.round(hud.refuelPct)}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded bg-white/10">
                  <div
                    className="h-full bg-[#fbbf24] transition-[width] duration-75"
                    style={{ width: `${Math.min(100, Math.max(0, hud.refuelPct))}%` }}
                  />
                </div>
              </div>
            )}
            {hud.carWashActive && (
              <div className="pointer-events-none flex items-center gap-2 rounded-lg border border-[#38bdf8]/45 bg-[#0b101a]/95 px-3.5 py-1.5 text-xs font-semibold text-[#e0f2fe] shadow-lg">
                <Wrench className="h-3.5 w-3.5 text-[#38bdf8]" />
                <span>Auto Car Wash · Cleaning & Polishing</span>
              </div>
            )}
            {hud.isCarryingNpc && (
              <button
                type="button"
                onClick={onInteractSpot}
                className="flex items-center gap-2 rounded-lg border border-[#34d399]/50 bg-[#0b101a]/95 px-3.5 py-1.5 text-xs font-semibold text-[#d1fae5] shadow-lg"
              >
                <Shield className="h-3.5 w-3.5 text-[#34d399]" />
                <span>Carrying Injured Person · Press E to Revive & Set Down</span>
              </button>
            )}
            {hud.isSitting && !hud.isCarryingNpc && (
              <button
                type="button"
                onClick={onInteractSpot}
                className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#0b101a]/95 px-3.5 py-1.5 text-xs font-semibold text-[#f8fafc] shadow-lg"
              >
                <span>Sitting · Press E, Space, or Move to Stand Up</span>
              </button>
            )}
            {hud.isInCover && !hud.isSitting && !hud.isCarryingNpc && (
              <div className="pointer-events-none flex items-center gap-2 rounded-lg border border-[#38bdf8]/45 bg-[#0b101a]/95 px-3.5 py-1 text-[11px] font-semibold text-[#bae6fd] shadow-lg">
                <Shield className="h-3.5 w-3.5 text-[#38bdf8]" />
                <span>IN COVER · Aim/Fire to Peek · Z to Exit</span>
              </div>
            )}
            {hud.meleeComboStep >= 2 && hud.mode === 'foot' && (
              <div className="pointer-events-none rounded-lg border border-[#fb923c]/50 bg-[#0b101a]/95 px-3 py-1 text-[11px] font-bold tracking-wide text-[#fed7aa] shadow-lg">
                {hud.meleeComboStep === 3 ? 'COMBO x3 · UPPERCUT!' : 'COMBO x2 · ROUNDHOUSE!'}
              </div>
            )}
            {hud.nearbyContextPrompt &&
              !hud.nearbySpot &&
              !hud.isRefueling &&
              !hud.isCarryingNpc &&
              !hud.isSitting && (
                <button
                  type="button"
                  onClick={onInteractSpot}
                  className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-lg border border-[#facc15]/45 bg-[#0b101a]/95 px-3.5 py-1.5 text-xs font-semibold text-[#fef9c3] shadow-lg"
                >
                  <span className="rounded bg-[#facc15] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0b101a]">
                    E
                  </span>
                  <span>{hud.nearbyContextPrompt}</span>
                </button>
              )}
          </div>
        )}

      {/* High-Impact Windshield Crack Flash Overlay */}
      {hud.crashFlashAlpha > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{ opacity: Math.min(0.9, hud.crashFlashAlpha) }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 1200 675" preserveAspectRatio="none" className="h-full w-full">
            <g stroke="#f8fafc" strokeLinecap="round" fill="none">
              <circle cx="910" cy="215" r="22" strokeWidth="2.2" strokeOpacity="0.85" />
              <circle cx="910" cy="215" r="54" strokeWidth="1.2" strokeOpacity="0.55" />
              <circle cx="910" cy="215" r="102" strokeWidth="0.9" strokeOpacity="0.35" />
              <path
                d="M910 215 L1200 40 M910 215 L1190 260 M910 215 L1085 620 M910 215 L790 540 M910 215 L620 290 M910 215 L670 85 M910 215 L880 0 M910 215 L1040 0 M790 540 L720 675 M620 290 L480 355 M1085 620 L1200 660"
                strokeWidth="1.6"
                strokeOpacity="0.72"
              />
              <circle cx="240" cy="145" r="14" strokeWidth="1.6" strokeOpacity="0.5" />
              <path
                d="M240 145 L0 45 M240 145 L110 340 M240 145 L410 190 M240 145 L290 0"
                strokeWidth="1.1"
                strokeOpacity="0.45"
              />
            </g>
            <rect width="1200" height="675" fill="#dc2626" fillOpacity="0.12" />
          </svg>
        </div>
      )}

      {/* Cinematic Camera / Slow-Mo Kill Cam Letterbox Bars */}
      {(hud.cameraMode === 'cinematic' || hud.killCamActive) && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 h-10 bg-black sm:h-14" aria-hidden="true" />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-10 bg-black sm:h-14" aria-hidden="true" />
        </>
      )}

      {/* Driving Status / Stunt / Seatbelt Warning Strip */}
      {hud.mode === 'driving' &&
        !hud.droneState?.active &&
        (hud.isBurnout ||
          hud.isWheelie ||
          hud.isStoppie ||
          hud.isReversing ||
          hud.turnSignal !== 'off' ||
          (!hud.seatbeltOn &&
            hud.speedKmh > 85 &&
            hud.vehicleKind !== 'bike' &&
            hud.vehicleKind !== 'superbike' &&
            hud.vehicleKind !== 'bullet_350' &&
            hud.vehicleKind !== 'bmx' &&
            hud.vehicleKind !== 'pizza_boy' &&
            hud.vehicleKind !== 'quad_bike' &&
            hud.vehicleKind !== 'boat' &&
            hud.vehicleKind !== 'jetski' &&
            hud.vehicleKind !== 'airboat' &&
            hud.vehicleKind !== 'helicopter' &&
            hud.vehicleKind !== 'seaplane' &&
            hud.vehicleKind !== 'fighter_jet' &&
            hud.vehicleKind !== 'submarine' &&
            hud.vehicleKind !== 'jetpack')) && (
          <div className="pointer-events-none fixed left-1/2 top-16 z-30 flex -translate-x-1/2 items-center gap-1.5">
            {(hud.turnSignal === 'left' || hud.turnSignal === 'hazard') && (
              <span className="rounded border border-[#f59e0b] bg-[#0b101a]/95 px-2 py-0.5 text-[11px] font-extrabold text-[#fbbf24]">
                ◀ LEFT
              </span>
            )}
            {hud.turnSignal === 'hazard' && (
              <span className="rounded border border-[#ef4444] bg-[#7f1d1d] px-2 py-0.5 text-[11px] font-extrabold text-white">
                HAZARD
              </span>
            )}
            {(hud.turnSignal === 'right' || hud.turnSignal === 'hazard') && (
              <span className="rounded border border-[#f59e0b] bg-[#0b101a]/95 px-2 py-0.5 text-[11px] font-extrabold text-[#fbbf24]">
                RIGHT ▶
              </span>
            )}
            {hud.isReversing && (
              <span className="rounded border border-white/40 bg-[#0b101a]/95 px-2 py-0.5 text-[11px] font-extrabold text-white">
                REV
              </span>
            )}
            {hud.isBurnout && (
              <span className="rounded border border-[#f97316] bg-[#7c2d12] px-2.5 py-0.5 text-[11px] font-extrabold text-[#fed7aa]">
                BURNOUT
              </span>
            )}
            {hud.isWheelie && (
              <span className="rounded border border-[#facc15] bg-[#713f12] px-2.5 py-0.5 text-[11px] font-extrabold text-[#fef08a]">
                WHEELIE
              </span>
            )}
            {hud.isStoppie && (
              <span className="rounded border border-[#38bdf8] bg-[#0c4a6e] px-2.5 py-0.5 text-[11px] font-extrabold text-[#bae6fd]">
                STOPPIE
              </span>
            )}
            {!hud.seatbeltOn &&
              hud.speedKmh > 85 &&
              hud.vehicleKind !== 'bike' &&
              hud.vehicleKind !== 'superbike' &&
              hud.vehicleKind !== 'bullet_350' &&
              hud.vehicleKind !== 'bmx' &&
              hud.vehicleKind !== 'pizza_boy' &&
              hud.vehicleKind !== 'quad_bike' &&
              hud.vehicleKind !== 'boat' &&
              hud.vehicleKind !== 'jetski' &&
              hud.vehicleKind !== 'airboat' &&
              hud.vehicleKind !== 'helicopter' &&
              hud.vehicleKind !== 'seaplane' &&
              hud.vehicleKind !== 'fighter_jet' &&
              hud.vehicleKind !== 'submarine' &&
              hud.vehicleKind !== 'jetpack' && (
              <span className="rounded border border-[#f59e0b] bg-[#0b101a]/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#fbbf24]">
                  SEATBELT OFF [.]
                </span>
              )}
          </div>
        )}

      {/* GTA 6 Realism Alerts: 6-Star Army Lockdown, Nemesis Vendetta, VIP Convoy, Sabotage, EMP/PIT */}
      {hud.phase === 'playing' &&
        !hud.airportFlight &&
        !hud.railwayJourney &&
        !hud.droneState?.active &&
        hud.gta6Realism &&
        (hud.gta6Realism.armyLockdown.active ||
          hud.gta6Realism.activeNemesisVendetta ||
          hud.gta6Realism.vipMotorcade.active ||
          hud.gta6Realism.activeSabotage ||
          hud.gta6Realism.empStallSec > 0 ||
          hud.gta6Realism.pitWarningSec > 0) && (
          <div className="pointer-events-none fixed right-3 top-28 z-30 flex max-w-[270px] flex-col items-end gap-1.5 sm:right-4">
            {hud.gta6Realism.armyLockdown.active && (
              <div className="rounded-lg border border-rose-500/80 bg-[#0b101a] px-3 py-1.5 text-right text-[11px] text-white shadow-lg">
                <div className="font-extrabold tracking-wide text-rose-400 uppercase">
                  6-Star Army Lockdown
                </div>
                <div className="font-mono text-[10px] text-slate-200 tabular-nums">
                  {hud.gta6Realism.armyLockdown.tankActive
                    ? `Rhino Tank ${hud.gta6Realism.armyLockdown.tankDistM}m`
                    : 'Army Tanks Mobilizing'}
                  {hud.gta6Realism.armyLockdown.airstrikeWarning &&
                  hud.gta6Realism.armyLockdown.jetIncomingSec !== null
                    ? ` · AIRSTRIKE ${hud.gta6Realism.armyLockdown.jetIncomingSec.toFixed(1)}s`
                    : ''}
                </div>
              </div>
            )}
            {hud.gta6Realism.activeNemesisVendetta && (
              <div className="w-full rounded-lg border border-rose-400/70 bg-[#0b101a] px-3 py-1.5 text-right text-[11px] text-white shadow-lg">
                <div className="flex items-center justify-between gap-2 font-extrabold text-rose-300">
                  <span className="truncate">{hud.gta6Realism.activeNemesisVendetta.name}</span>
                  <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                    ${hud.gta6Realism.activeNemesisVendetta.bountyCash.toLocaleString()}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-slate-300">
                  {hud.gta6Realism.activeNemesisVendetta.trait} ·{' '}
                  <span className="font-mono tabular-nums">
                    {hud.gta6Realism.activeNemesisVendetta.distM}m
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                  <div
                    className="h-full bg-rose-500"
                    style={{
                      width: `${Math.max(
                        4,
                        Math.min(
                          100,
                          Math.round(
                            (hud.gta6Realism.activeNemesisVendetta.hp /
                              Math.max(1, hud.gta6Realism.activeNemesisVendetta.maxHp)) *
                              100,
                          ),
                        ),
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
            {hud.gta6Realism.vipMotorcade.active && (
              <div className="rounded-lg border border-amber-400/70 bg-[#0b101a] px-3 py-1.5 text-right text-[11px] text-white shadow-lg">
                <div className="font-extrabold text-amber-300">
                  {hud.gta6Realism.vipMotorcade.briefcaseReady
                    ? 'VIP BRIEFCASE DROPPED!'
                    : 'VIP CONVOY INTERCEPT'}
                </div>
                <div className="font-mono text-[10px] text-slate-200 tabular-nums">
                  {hud.gta6Realism.vipMotorcade.briefcaseReady
                    ? `Loot ${hud.gta6Realism.vipMotorcade.distM}m (+$${hud.gta6Realism.vipMotorcade.rewardCash.toLocaleString()})`
                    : `${hud.gta6Realism.vipMotorcade.distM}m · Armor ${hud.gta6Realism.vipMotorcade.hpPct}%`}
                </div>
              </div>
            )}
            {hud.gta6Realism.activeSabotage && (
              <div className="rounded-lg border border-amber-500/60 bg-[#0b101a] px-3 py-1.5 text-right text-[11px] text-white shadow-lg">
                <div className="font-bold text-amber-300">
                  SABOTAGE · {hud.gta6Realism.activeSabotage.symbol}
                </div>
                <div className="font-mono text-[10px] text-slate-200 tabular-nums">
                  {hud.gta6Realism.activeSabotage.targetName} · {hud.gta6Realism.activeSabotage.distM}m ·{' '}
                  {hud.gta6Realism.activeSabotage.timeLeftSec}s
                </div>
              </div>
            )}
            {hud.gta6Realism.empStallSec > 0 && (
              <div className="rounded-lg border border-cyan-400 bg-[#0b101a] px-3 py-1 font-mono text-[10px] font-extrabold text-cyan-300 tabular-nums shadow-lg">
                EMP GPS SCRAMBLED · {hud.gta6Realism.empStallSec.toFixed(1)}s
              </div>
            )}
            {hud.gta6Realism.pitWarningSec > 0 && (
              <div className="rounded-lg border border-amber-400 bg-[#0b101a] px-3 py-1 font-mono text-[10px] font-extrabold text-amber-300 shadow-lg">
                COP PIT IMPACT!
              </div>
            )}
          </div>
        )}

      {/* Detachable Vehicle Damage Telemetry Strip */}
      {hud.phase === 'playing' &&
        hud.mode === 'driving' &&
        !hud.droneState?.active &&
        hud.gta6Realism?.vehicleDamageParts &&
        (() => {
          const vp = hud.gta6Realism.vehicleDamageParts;
          const tags: string[] = [];
          if (!vp.frontBumperIntact) tags.push('F-BUMPER LOST');
          if (!vp.rearBumperIntact) tags.push('R-BUMPER LOST');
          if (!vp.leftDoorIntact) tags.push('L-DOOR LOST');
          if (!vp.rightDoorIntact) tags.push('R-DOOR LOST');
          if (!vp.hoodIntact) tags.push('HOOD LOST');
          if (vp.windshieldState === 'cracked') tags.push('GLASS CRACKED');
          else if (vp.windshieldState === 'shattered') tags.push('GLASS SHATTERED');
          if (tags.length === 0) return null;
          return (
            <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-lg border border-rose-500/45 bg-[#0b101a] px-2.5 py-1 font-mono text-[9px] font-extrabold text-rose-300 shadow-lg">
              {tags.map((t) => (
                <span key={t} className="rounded bg-rose-500/15 px-1.5 py-0.5">
                  {t}
                </span>
              ))}
            </div>
          );
        })()}

      {/* Next-Level Gameplay & Immersion Contextual HUD (Shipwreck, Wingsuit Course, Nightclub, Airdrop, Plate Swap, Hood Slide) */}
      {hud.phase === 'playing' &&
        !hud.droneState?.active &&
        !hud.airportFlight &&
        !hud.railwayJourney &&
        hud.nextGenWorld &&
        (() => {
          const nw = hud.nextGenWorld;
          return (
            <>
              {/* Compact Squad / Custom Ammo / Plate / Airdrop Telemetry Bar */}
              {!hud.hudMinimal && (
                <div className="pointer-events-auto fixed bottom-3 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-1.5 rounded-lg border border-white/10 bg-[#0a0e18]/90 px-2.5 py-1 text-[10px] font-bold text-slate-200 shadow-lg sm:flex">
                  <button
                    type="button"
                    onClick={onTogglePartnerMode}
                    title="Cycle Squad Order (Follow / Hold / Flank / Regroup)"
                    className="cursor-pointer rounded border border-emerald-400/35 bg-[#111a24] px-2 py-0.5 text-emerald-300 hover:border-emerald-300"
                  >
                    SQUAD: {nw.squadOrder.toUpperCase()}
                  </button>
                  {onCycleCustomAmmo && (
                    <button
                      type="button"
                      onClick={onCycleCustomAmmo}
                      title="Cycle Custom Ammo (Standard / Incendiary / AP)"
                      className={`cursor-pointer rounded border px-2 py-0.5 ${
                        nw.ammoType === 'incendiary'
                          ? 'border-orange-400/65 bg-[#24160b] text-orange-300'
                          : nw.ammoType === 'ap'
                            ? 'border-sky-400/65 bg-[#0c1a2e] text-sky-300'
                            : 'border-white/15 bg-[#141c2b] text-slate-200'
                      }`}
                    >
                      AMMO: {nw.ammoType === 'incendiary' ? `INC (${nw.ammoReserves.incendiary})` : nw.ammoType === 'ap' ? `AP (${nw.ammoReserves.ap})` : 'STD'}
                    </button>
                  )}
                  <span className="rounded border border-amber-400/30 bg-[#141c2b] px-2 py-0.5 font-mono text-amber-200">
                    {nw.plateText}
                  </span>
                  {nw.airdrop.status === 'inbound' && (
                    <span className="rounded border border-cyan-400/50 bg-[#0c1b29] px-2 py-0.5 font-mono text-cyan-200 tabular-nums">
                      DRONE {nw.airdrop.timerSec.toFixed(1)}s ({nw.airdrop.distM}m)
                    </span>
                  )}
                  {nw.airdrop.status === 'landed' && (
                    <span className="rounded border border-emerald-400/60 bg-[#0e261d] px-2 py-0.5 font-mono text-emerald-200 tabular-nums">
                      AIRDROP CRATE {nw.airdrop.distM}m
                    </span>
                  )}
                </div>
              )}

              {/* Pay'n'Spray Plate Swap Context Bar */}
              {nw.nearPayNSpray && onTriggerPlateSwap && (
                <div className="pointer-events-auto fixed bottom-28 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-400/70 bg-[#0a0e18]/94 px-3 py-1.5 text-xs font-bold text-white shadow-xl">
                  <span className="text-amber-300">PAY&apos;N&apos;SPRAY BAY · {nw.plateText}</span>
                  <button
                    type="button"
                    onClick={onTriggerPlateSwap}
                    className="cursor-pointer rounded bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-[#0a0e18]"
                  >
                    Respray &amp; Swap Plate ($450)
                  </button>
                </div>
              )}

              {/* Car Hood-Slide Parkour Ready Prompt */}
              {(nw.parkour.hoodSlideReady || nw.parkour.hoodSliding) && (
                <div className="pointer-events-none fixed bottom-40 left-1/2 z-30 -translate-x-1/2 rounded-md border border-cyan-400/60 bg-[#0a0e18]/92 px-3 py-1 text-[11px] font-extrabold text-cyan-200 shadow-lg">
                  {nw.parkour.hoodSliding ? 'HOOD SLIDE!' : '[SPACE / JUMP] HOOD SLIDE'}
                </div>
              )}

              {/* Skyscraper Wingsuit Launch Pad & Aerial Ring Course */}
              {nw.wingsuitCourse.nearLaunchPad && !nw.wingsuitCourse.active && onTriggerWingsuitPad && (
                <div className="pointer-events-auto fixed bottom-28 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-lg border border-cyan-400/75 bg-[#0a0e18]/94 px-3.5 py-2 text-xs font-bold text-white shadow-2xl">
                  <span className="text-cyan-300">{nw.wingsuitCourse.nearLaunchPad}</span>
                  <button
                    type="button"
                    onClick={onTriggerWingsuitPad}
                    className="cursor-pointer rounded bg-cyan-400 px-3 py-1 text-[11px] font-extrabold text-[#0a0e18]"
                  >
                    Base-Jump &amp; Start Course [F]
                  </button>
                </div>
              )}
              {nw.wingsuitCourse.active && (
                <div className="pointer-events-none fixed top-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-cyan-400/70 bg-[#0a0e18]/92 px-4 py-1.5 text-xs font-bold text-white shadow-xl">
                  <span className="text-cyan-300 uppercase">{nw.wingsuitCourse.courseName}</span>
                  <span className="font-mono text-amber-300 tabular-nums">
                    RING {nw.wingsuitCourse.ringIndex}/{nw.wingsuitCourse.totalRings}
                  </span>
                  <span className="font-mono text-white tabular-nums">
                    {nw.wingsuitCourse.elapsedSec.toFixed(1)}s
                  </span>
                  {nw.wingsuitCourse.speedBoostSec > 0 && (
                    <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-[#0a0e18]">
                      TURBO BOOST
                    </span>
                  )}
                  {nw.wingsuitCourse.bestTimeSec !== null && (
                    <span className="font-mono text-[10px] text-slate-300">
                      Best {nw.wingsuitCourse.bestTimeSec.toFixed(1)}s
                    </span>
                  )}
                </div>
              )}

              {/* Underwater Shipwreck Bullion Vault & Marine Hazards HUD */}
              {(nw.shipwreck.underwater || nw.shipwreck.nearWreck) && (
                <div className="pointer-events-auto fixed top-24 left-1/2 z-30 flex w-[min(92vw,360px)] -translate-x-1/2 flex-col gap-1.5 rounded-xl border border-cyan-400/65 bg-[#0a0e18]/94 p-2.5 text-xs text-white shadow-2xl">
                  <div className="flex items-center justify-between font-extrabold">
                    <span className="text-cyan-300">SUNKEN SHIPWRECK VAULT</span>
                    <span className="font-mono text-amber-300 tabular-nums">
                      Gold {nw.shipwreck.bullionLooted} · O2 {nw.shipwreck.oxygenPct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-slate-300">
                      {nw.shipwreck.vaultOpen
                        ? 'VAULT OPEN — Swim inside for Gold Bullion!'
                        : nw.shipwreck.cutting
                          ? `Torch Cutting Lock: ${nw.shipwreck.lockPct}%`
                          : nw.shipwreck.nearWreck
                            ? `Vault Lock: ${nw.shipwreck.lockPct}% (Stay close to cut)`
                            : 'Dive toward Wreck Beacon'}
                    </span>
                    {nw.shipwreck.sharkDistM !== null && (
                      <span className="font-mono font-bold text-rose-300 tabular-nums">
                        Predator {nw.shipwreck.sharkDistM}m
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className={`h-full ${nw.shipwreck.vaultOpen ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                      style={{ width: `${nw.shipwreck.lockPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-bold text-rose-300">
                      {nw.shipwreck.hazardWarning ?? 'Rebreather Active'}
                    </span>
                    {onTriggerHarpoon && (
                      <button
                        type="button"
                        disabled={nw.shipwreck.harpoonCooldownSec > 0.05}
                        onClick={onTriggerHarpoon}
                        className="shrink-0 cursor-pointer rounded bg-cyan-400 px-2.5 py-1 text-[10px] font-extrabold text-[#0a0e18] disabled:opacity-50"
                      >
                        {nw.shipwreck.harpoonCooldownSec > 0.05
                          ? `Harpoon ${nw.shipwreck.harpoonCooldownSec.toFixed(1)}s`
                          : 'Fire Harpoon [E]'}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Nightclub Empire & Syndicate Raid Defense HUD */}
              {(nw.nightclub.nearClub || nw.nightclub.raidActive) && (
                <div className="pointer-events-auto fixed left-3 top-28 z-30 flex w-[min(86vw,300px)] flex-col gap-1.5 rounded-xl border border-fuchsia-400/65 bg-[#0a0e18]/94 p-2.5 text-xs text-white shadow-2xl sm:left-4">
                  <div className="flex items-center justify-between font-extrabold">
                    <span className="text-fuchsia-300">CLUB INDRA NIGHTCLUB</span>
                    <span className="font-mono text-emerald-300 tabular-nums">
                      Safe ${nw.nightclub.vaultCash.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-300">
                    <span>Hype {nw.nightclub.hypePct}% · DJ {nw.nightclub.partyActive ? 'LIVE' : 'STANDBY'}</span>
                    {nw.nightclub.raidActive && (
                      <span className="font-bold text-rose-300">
                        RAID W{nw.nightclub.raidWave} · {nw.nightclub.raidEnemiesLeft} Left
                      </span>
                    )}
                  </div>
                  {nw.nightclub.raidActive && (
                    <div className="h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full bg-fuchsia-400"
                        style={{ width: `${nw.nightclub.gateHpPct}%` }}
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    {onInteractNightclub && (
                      <button
                        type="button"
                        onClick={onInteractNightclub}
                        className="flex-1 cursor-pointer rounded bg-fuchsia-500 px-2.5 py-1 text-[10px] font-extrabold text-white"
                      >
                        {!nw.nightclub.owned
                          ? 'Buy Club ($25,000)'
                          : nw.nightclub.vaultCash >= 200
                            ? `Collect $${nw.nightclub.vaultCash.toLocaleString()} & Toggle DJ`
                            : nw.nightclub.partyActive
                              ? 'Pause DJ Party'
                              : 'Start DJ Party'}
                      </button>
                    )}
                    {nw.nightclub.owned && !nw.nightclub.raidActive && onTriggerClubRaid && (
                      <button
                        type="button"
                        onClick={onTriggerClubRaid}
                        className="cursor-pointer rounded border border-rose-400/55 bg-[#141c2b] px-2 py-1 text-[10px] font-bold text-rose-200"
                      >
                        Defend Raid
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          );
        })()}

      {/* Animated Car Trunk (Diggi) Stash Panel */}
      {hud.trunkStash?.open && (
        <div className="pointer-events-auto fixed bottom-28 left-1/2 z-40 w-[min(92vw,380px)] -translate-x-1/2 rounded-xl border border-[#fbbf24]/50 bg-[#0b101a]/98 p-3 text-[#f8fafc] shadow-2xl">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="text-xs font-extrabold tracking-wide text-[#fde68a]">
              TRUNK STASH · {hud.trunkStash.vehicleName}
            </div>
            <div className="flex items-center gap-1.5">
              {onRefillTrunkStash && (
                <button
                  type="button"
                  onClick={onRefillTrunkStash}
                  className="cursor-pointer rounded border border-[#22d3ee]/45 bg-[#141c2b] px-2 py-0.5 text-[10px] font-bold text-[#67e8f9] hover:border-[#22d3ee]"
                >
                  Restock
                </button>
              )}
              {onCloseTrunk && (
                <button
                  type="button"
                  onClick={onCloseTrunk}
                  aria-label="Close trunk"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-white/15 bg-[#1e293b] text-[#e2e8f0]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'ammoMags', label: '+2 Ammo Mags', count: hud.trunkStash.ammoMags, color: 'text-[#fde68a]' },
                { id: 'medkits', label: '+1 Medkit', count: hud.trunkStash.medkits, color: 'text-[#6ee7b7]' },
                { id: 'vests', label: '+1 Armor Vest', count: hud.trunkStash.vests, color: 'text-[#67e8f9]' },
                { id: 'chai', label: '+1 Masala Chai', count: hud.trunkStash.chai, color: 'text-[#fdba74]' },
              ] as const
            ).map((slot) => (
              <button
                key={slot.id}
                type="button"
                disabled={slot.count <= 0}
                onClick={() => onClaimTrunkItem?.(slot.id)}
                className={`flex min-h-[38px] items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                  slot.count > 0
                    ? 'cursor-pointer border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#fbbf24]'
                    : 'cursor-not-allowed border-white/5 bg-[#141c2b]/40 text-[#64748b]'
                }`}
              >
                <span className={slot.count > 0 ? slot.color : ''}>{slot.label}</span>
                <span className="font-mono text-[11px] font-bold">×{slot.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Passenger Cab / Auto Ride Bar */}
      {hud.cabRide && (
        <div className="pointer-events-auto fixed bottom-24 left-1/2 z-40 flex w-[min(92vw,420px)] -translate-x-1/2 items-center justify-between gap-2 rounded-xl border border-[#fbbf24]/50 bg-[#0b101a]/95 px-3.5 py-2.5 text-[#f8fafc] shadow-2xl">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#fbbf24]">
              <Car className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {hud.cabRide.phase === 'arriving'
                  ? `${hud.cabRide.vehicleLabel} arriving...`
                  : `Riding to ${hud.cabRide.destLabel}`}
              </span>
            </div>
            <div className="font-mono text-[10px] text-[#94a3b8]">
              {hud.cabRide.distanceM}m left · Fare ${hud.cabRide.fare}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {hud.cabRide.phase === 'riding' && onToggleCabHurry && (
              <button
                type="button"
                onClick={onToggleCabHurry}
                className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-bold ${
                  hud.cabRide.hurry
                    ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0b101a]'
                    : 'border-white/15 bg-[#141c2b] text-[#fde68a]'
                }`}
              >
                Hurry 2x
              </button>
            )}
            {onSkipCabRide && (
              <button
                type="button"
                onClick={onSkipCabRide}
                className="flex cursor-pointer items-center gap-1 rounded-md bg-[#38bdf8] px-2 py-1 text-[11px] font-extrabold text-[#0b101a]"
              >
                <FastForward className="h-3 w-3" />
                <span>Skip</span>
              </button>
            )}
            {onCancelCabRide && (
              <button
                type="button"
                onClick={onCancelCabRide}
                className="cursor-pointer rounded-md border border-white/15 bg-[#1e293b] px-2 py-1 text-[11px] font-bold text-[#e2e8f0]"
              >
                Exit [F]
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fishing Mini-Game Bar */}
      {hud.fishingState && (
        <div className="pointer-events-auto fixed bottom-28 left-1/2 z-40 w-[min(92vw,340px)] -translate-x-1/2 rounded-xl border border-[#38bdf8]/55 bg-[#0b101a]/95 px-3.5 py-2.5 text-[#f8fafc] shadow-2xl">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
            <span className="flex items-center gap-1.5 text-[#7dd3fc]">
              <Anchor className="h-3.5 w-3.5" />
              <span>{hud.fishingState.prompt}</span>
            </span>
            {hud.fishingState.phase === 'reel' && (
              <span className="font-mono text-[#fbbf24]">{hud.fishingState.progressPct}%</span>
            )}
          </div>
          {(hud.fishingState.phase === 'bite' || hud.fishingState.phase === 'reel') && (
            <div className="mt-2 h-2 w-full overflow-hidden rounded bg-white/10">
              <div
                className={`h-full transition-[width] duration-75 ${
                  hud.fishingState.phase === 'bite' ? 'bg-[#f43f5e]' : 'bg-[#22d3ee]'
                }`}
                style={{
                  width: `${
                    hud.fishingState.phase === 'bite' ? hud.fishingState.timerPct : hud.fishingState.progressPct
                  }%`,
                }}
              />
            </div>
          )}
          <div className="mt-2.5 flex items-center justify-end gap-2">
            {(hud.fishingState.phase === 'bite' || hud.fishingState.phase === 'reel') && onFishingAction && (
              <button
                type="button"
                onClick={onFishingAction}
                className="cursor-pointer rounded-md bg-[#22d3ee] px-3 py-1.5 text-xs font-extrabold text-[#0b101a]"
              >
                {hud.fishingState.phase === 'bite' ? 'HOOK! [SPACE]' : 'REEL! [SPACE]'}
              </button>
            )}
            {onCancelFishing && (
              <button
                type="button"
                onClick={onCancelFishing}
                className="cursor-pointer rounded-md border border-white/15 bg-[#1e293b] px-2.5 py-1.5 text-xs font-bold text-[#e2e8f0]"
              >
                Stop [F]
              </button>
            )}
          </div>
        </div>
      )}

      {/* Flyable RC Recon Drone Viewfinder Overlay */}
      {hud.droneState?.active && (() => {
        const vm = hud.droneState.visionMode ?? 'normal';
        const tintClass =
          vm === 'thermal'
            ? 'bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.12)_0%,rgba(124,45,18,0.42)_100%)] mix-blend-screen'
            : vm === 'nv'
              ? 'bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.16)_0%,rgba(6,78,59,0.46)_100%)] mix-blend-screen'
              : '';
        const borderTone =
          vm === 'thermal'
            ? 'border-amber-400'
            : vm === 'nv'
              ? 'border-emerald-400'
              : 'border-[#22d3ee]';
        const textTone =
          vm === 'thermal'
            ? 'text-amber-300'
            : vm === 'nv'
              ? 'text-emerald-300'
              : 'text-[#67e8f9]';
        return (
          <div className="pointer-events-none fixed inset-0 z-30">
            {tintClass && <div className={`absolute inset-0 ${tintClass}`} />}
            <div className={`absolute left-5 top-5 h-7 w-7 border-l-2 border-t-2 ${borderTone}`} />
            <div className={`absolute right-5 top-5 h-7 w-7 border-r-2 border-t-2 ${borderTone}`} />
            <div className={`absolute bottom-5 left-5 h-7 w-7 border-b-2 border-l-2 ${borderTone}`} />
            <div className={`absolute bottom-5 right-5 h-7 w-7 border-b-2 border-r-2 ${borderTone}`} />
            <div className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2">
              <div className={`absolute left-0 top-1/2 h-px w-full opacity-75 ${vm === 'thermal' ? 'bg-amber-400' : vm === 'nv' ? 'bg-emerald-400' : 'bg-[#22d3ee]'}`} />
              <div className={`absolute left-1/2 top-0 h-full w-px opacity-75 ${vm === 'thermal' ? 'bg-amber-400' : vm === 'nv' ? 'bg-emerald-400' : 'bg-[#22d3ee]'}`} />
            </div>
            <div className={`absolute left-1/2 top-5 flex -translate-x-1/2 items-center gap-4 border-b bg-[#0b101a]/75 px-4 py-1.5 font-mono text-[11px] font-semibold tabular-nums backdrop-blur-sm ${borderTone}/50 ${textTone}`}>
              <span>{vm === 'thermal' ? 'IR THERMAL' : vm === 'nv' ? 'NIGHT VISION' : 'RC DRONE'}</span>
              <span>ALT {hud.droneState.altitudeM}m</span>
              <span>
                RNG {hud.droneState.distanceM}/{hud.droneState.maxRangeM}m
              </span>
              {(hud.droneState.taggedCount ?? 0) > 0 && (
                <span className="text-rose-300">TAG {hud.droneState.taggedCount}</span>
              )}
              <span className={hud.droneState.batteryPct < 20 ? 'text-[#f87171]' : 'text-[#4ade80]'}>
                BAT {hud.droneState.batteryPct}%
              </span>
            </div>
            <div className={`pointer-events-auto absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 border bg-[#0b101a]/88 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm rounded-lg ${borderTone}/45`}>
              {onCycleDroneVision && (
                <button
                  type="button"
                  onClick={onCycleDroneVision}
                  className="cursor-pointer rounded border border-white/15 bg-white/5 px-2.5 py-1 text-white hover:bg-white/10"
                >
                  Optic: {vm.toUpperCase()} [V]
                </button>
              )}
              {onDroneEmp && (
                <button
                  type="button"
                  disabled={hud.droneState.empCooldownSec > 0}
                  onClick={onDroneEmp}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 ${
                    hud.droneState.empCooldownSec > 0
                      ? 'cursor-not-allowed bg-[#1e293b] text-[#64748b]'
                      : 'cursor-pointer bg-[#22d3ee] text-[#0b101a]'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>
                    {hud.droneState.empCooldownSec > 0 ? `EMP ${hud.droneState.empCooldownSec}s` : 'EMP Pulse [F]'}
                  </span>
                </button>
              )}
              {onSnapDronePhoto && (
                <button
                  type="button"
                  onClick={onSnapDronePhoto}
                  className="flex cursor-pointer items-center gap-1 rounded border border-[#38bdf8]/50 bg-[#141c2b] px-2.5 py-1 text-[#7dd3fc]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Snap</span>
                </button>
              )}
              {onToggleDrone && (
                <button
                  type="button"
                  onClick={onToggleDrone}
                  className="cursor-pointer rounded border border-[#f43f5e]/55 bg-[#1e293b] px-2.5 py-1 text-[#fda4af]"
                >
                  Recall [ESC]
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Bullet-Time Slow-Motion Vignette & Regenerating Focus Bar */}
      {hud.bulletTimeActive && (
        <div
          className="pointer-events-none fixed inset-0 z-20"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 48%, rgba(14,165,233,0.22) 100%)',
          }}
        />
      )}
      {hud.phase === 'playing' && !hud.droneState?.active && (hud.bulletTimeActive || (hud.focusMeter ?? 100) < 99) && (
        <div className="pointer-events-none fixed left-1/2 bottom-24 z-30 flex -translate-x-1/2 items-center gap-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300 drop-shadow">
            Focus
          </span>
          <div className="h-[3px] w-32 bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                hud.bulletTimeActive ? 'bg-cyan-300' : 'bg-cyan-500/80'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, hud.focusMeter ?? 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Bollywood Slow-Mo Stunt Air-Time HUD */}
      {hud.phase === 'playing' && hud.bollywoodStunt?.active && (
        <div className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center">
          <div className="flex items-center gap-2 rounded-full border border-amber-400/90 bg-black/90 px-4 py-1.5 shadow-[0_0_25px_rgba(250,204,21,0.55)] backdrop-blur-md">
            <span className="text-xs font-black text-amber-300 uppercase sm:text-sm animate-pulse">
              🚀 {hud.bollywoodStunt.rating}
            </span>
            <span className="text-xs font-extrabold text-white">| {hud.bollywoodStunt.airTimeSec}s Air</span>
            <span className="text-xs font-semibold text-cyan-300">({hud.bollywoodStunt.distanceM}m)</span>
          </div>
          <span className="mt-1 text-[10px] font-black tracking-widest text-amber-200 uppercase drop-shadow">
            Hold A/D to Barrel Roll · {hud.bollywoodStunt.rotationRoll}°
          </span>
        </div>
      )}

      {/* Street Chaos Combo Toast */}
      {hud.phase === 'playing' && hud.chaosCombo && (
        <div className="pointer-events-none fixed bottom-36 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-lg border border-rose-500/90 bg-zinc-950/95 px-4 py-1.5 shadow-[0_0_24px_rgba(244,63,94,0.5)]">
          <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white uppercase">
            x{hud.chaosCombo.multiplier}
          </span>
          <span className="text-xs font-black text-rose-200">{hud.chaosCombo.title}</span>
        </div>
      )}

      {/* Underwater Coral Reef Treasure Chest Counter */}
      {hud.phase === 'playing' && (hud.isSwimming || hud.isDiving) && (hud.chestsTotal ?? 0) > 0 && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-30 flex -translate-x-1/2 items-center gap-2 border-b border-amber-400/50 bg-slate-950/65 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-amber-300 tabular-nums backdrop-blur-sm">
          <span>REEF TREASURE</span>
          <span className="text-white">
            {hud.chestsCollected ?? 0}/{hud.chestsTotal ?? 0}
          </span>
        </div>
      )}

      {/* Minimal Quick-Action Strip: 3D Gun Workbench + Bullet-Time Focus */}
      {hud.phase === 'playing' && !hud.droneState?.active && !hud.killCamActive && (
        <div className="pointer-events-auto fixed left-4 bottom-24 z-30 flex flex-col gap-1.5">
          {onOpenGunWorkbench && (
            <button
              type="button"
              onClick={onOpenGunWorkbench}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/72 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-300 backdrop-blur-sm transition-colors hover:border-amber-400/60 hover:bg-slate-900/90"
              title="3D Gun Workbench [Shift+G]"
            >
              <span>Workbench</span>
            </button>
          )}
          {onToggleBulletTime && (
            <button
              type="button"
              onClick={onToggleBulletTime}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                hud.bulletTimeActive
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                  : 'border-white/15 bg-slate-950/72 text-slate-200 hover:border-cyan-400/50'
              }`}
              title="Bullet-Time Focus [Shift+T]"
            >
              <span>Slow-Mo</span>
            </button>
          )}
          {onPlayTrailer && (
            <button
              type="button"
              onClick={onPlayTrailer}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/72 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-300 backdrop-blur-sm transition-colors hover:border-rose-400/60 hover:bg-slate-900/90"
              title="Replay Opening Neon Trailer"
            >
              <span>Trailer</span>
            </button>
          )}
          {onToggleFestiveMode && (
            <button
              type="button"
              onClick={onToggleFestiveMode}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                hud.festiveCombatMode === 'gulal'
                  ? 'border-pink-400 bg-pink-500/25 text-pink-200'
                  : hud.festiveCombatMode === 'diwali'
                    ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                    : 'border-white/15 bg-slate-950/72 text-slate-300 hover:border-pink-400/50'
              }`}
              title="Toggle Festive Combat: Holi Gulal / Diwali Pataka [Tap to Cycle]"
            >
              <span>
                {hud.festiveCombatMode === 'gulal'
                  ? 'Gulal 🌸'
                  : hud.festiveCombatMode === 'diwali'
                    ? 'Pataka 💥'
                    : 'Festive'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Red-Light E-Challan Camera Flash */}
      {hud.echallanFlashAlpha > 0.02 && (
        <div
          className="pointer-events-none fixed inset-0 z-40 border-8 border-[#facc15] bg-white/75"
          style={{ opacity: Math.min(0.85, hud.echallanFlashAlpha) }}
          aria-hidden="true"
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
          onTravelByTrain={onTravelByTrain}
          onTravelByTransit={onTravelByTransit}
          onUploadCustomMap={onUploadCustomMap}
          onUpdateCustomMapSettings={onUpdateCustomMapSettings}
          onTeleportToCustomMap={onTeleportToCustomMap}
          onClearCustomMap={onClearCustomMap}
        />
      )}

      <HeistPlannerModal
        open={heistPlannerOpen}
        onClose={() => setHeistPlannerOpen(false)}
        onLaunch={(target, approach, crew) => {
          onStartPlannedHeist?.(target, approach, crew);
        }}
      />
    </div>
  );
};
