import { useCallback, useEffect, useRef, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { FinaleModal } from './components/FinaleModal';
import { GameHUD } from './components/GameHUD';
import { PauseModal } from './components/PauseModal';
import { TitleScreen } from './components/TitleScreen';
import { LeonidaEngine } from './game/engine';
import { HudSnapshot } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  protagonist: 'lucia',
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
  district: 'Vice Central Plaza',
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
  sunglassesOn: { jason: false, lucia: false },
  maskOn: { jason: false, lucia: false },
  customGlbName: { jason: null, lucia: null },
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
  gameTimeHours: 17.25,
  gameTimeFormatted: '17:15',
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
  lobbyStarterVehicle: 'convertible',
  isCrouching: false,
  isAiming: false,
  isSniperScoped: false,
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
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(checkPortraitMobile);
  const [portraitDismissed, setPortraitDismissed] = useState(false);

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
    const syncOrientation = () => {
      const portrait = checkPortraitMobile();
      setIsPortraitMobile(portrait);
      if (!portrait) {
        setPortraitDismissed(false);
      }
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
    };
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const engine = new LeonidaEngine(mount, (snapshot) => {
        setHud(snapshot);
      });
      engineRef.current = engine;
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.',
      );
      return undefined;
    }
  }, []);

  const handleStartGame = (who?: 'jason' | 'lucia') => {
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) {
      void requestLandscapeFullscreen();
    }
    engineRef.current?.startGame(who);
  };

  const handleContinueCareer = () => {
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024) {
      void requestLandscapeFullscreen();
    }
    engineRef.current?.continueSavedCareer();
  };

  if (webglError) {
    return (
      <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0b0e17] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#f43f5e]/35 bg-[#111827] p-8">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">Leonida VI</h1>
          <p className="mt-3 text-sm text-[#cbd5e1]/80">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#0b0e17]">
      <div ref={canvasMountRef} className="h-full w-full" />

      {hud.phase === 'title' && (
        <TitleScreen
          hud={hud}
          onStart={handleStartGame}
          onContinueCareer={handleContinueCareer}
          onSelectProtagonist={(who) => engineRef.current?.switchProtagonist(who)}
          onSetGameMode={(mode) => engineRef.current?.setGameMode(mode)}
          onSetOutfit={(outfit) => engineRef.current?.setOutfit(outfit)}
          onSetHairStyle={(hair) => engineRef.current?.setHairStyle(hair)}
          onToggleSunglasses={() => engineRef.current?.toggleSunglasses()}
          onSetStarterVehicle={(kind) => engineRef.current?.setLobbyStarterVehicle(kind)}
          onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onSetMasterVolume={(vol) => engineRef.current?.setMasterVolume(vol)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onUploadGlb={(who, file) => {
            engineRef.current?.switchProtagonist(who);
            void engineRef.current?.loadCustomGlbForActive(file);
          }}
        />
      )}

      {hud.phase === 'playing' && (
        <GameHUD
          hud={hud}
          onSetTimeOfDay={(tod) => engineRef.current?.setTimeOfDay(tod)}
          onSetDayCycleAuto={(auto) => engineRef.current?.setDayCycleAuto(auto)}
          onCycleWeather={() => engineRef.current?.cycleWeather()}
          onCycleCamera={() => engineRef.current?.cycleCameraMode()}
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
          onUploadGlb={(file) => {
            void engineRef.current?.loadCustomGlbForActive(file);
          }}
          onClearGlb={() => engineRef.current?.clearCustomGlbForActive()}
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
        />
      )}

      {hud.phase === 'paused' && (
        <PauseModal
          hud={hud}
          onResume={() => engineRef.current?.setPhase('playing')}
          onReturnTitle={() => engineRef.current?.setPhase('title')}
          onSaveGame={() => engineRef.current?.saveCareer()}
          onSetGraphicsQuality={(q) => engineRef.current?.setGraphicsQuality(q)}
          onSetMasterVolume={(vol) => engineRef.current?.setMasterVolume(vol)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {(hud.phase === 'finale_choice' || hud.phase === 'ending') && (
        <FinaleModal
          hud={hud}
          onSelectChoice={(id) => engineRef.current?.chooseFinale(id)}
          onContinueFreeRoam={() => engineRef.current?.setPhase('playing')}
        />
      )}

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
            onClick={() => void requestLandscapeFullscreen()}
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
