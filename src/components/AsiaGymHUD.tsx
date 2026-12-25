import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Car,
  Dumbbell,
  FerrisWheel,
  Flag,
  HeartPulse,
  Landmark,
  MapPin,
  Orbit,
  Package,
  Sparkles,
  TrainFront,
  Trophy,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LeonidaEngine } from '../game/engine';
import {
  ASIA_EVENTS,
  GYM_EVENTS,
  type AsiaGymUiState,
  type GymDifficulty,
} from '../game/asiaAndGymSystem';
import type { ISROOfficeUiState } from '../game/isroOfficeSystem';
import type { MelaParkUiState, MelaRideId } from '../game/melaJhulaPark';
import {
  INDIA_SPOTS,
  type IndiaSpotKey,
  type RealIndiaUiState,
} from '../game/realIndiaPack';
import {
  type BharatMetroViewMode,
  METRO_STATIONS,
  REALISM_SPOTS,
  type RealismSpotKey,
  type RealismUpgradeUiState,
} from '../game/realIndiaRealismPack';
import type { GtaRealismUiState } from '../game/gtaRealismPack';
import type {
  GarageModState,
  NeonColorKey,
  RimStyleKey,
  SpoilerTier,
} from '../game/garageAndAiTrafficPack';
import type {
  FestivalMode,
  UltraMegaUiState,
  WardrobeOutfitId,
} from '../game/ultraMegaWorldPack';
import type { UltraVfxUiState } from '../game/ultraVfxPack';
import type { MeterDownUiState } from '../game/mumbaiMeterDownPack';
import type { PhotocinematicUiState } from '../game/photocinematicCharacterPack';
import type { PhotocinematicWorldUiState } from '../game/photocinematicMasterPack';

interface AsiaGymHUDProps {
  visible: boolean;
  getEngine: () => LeonidaEngine | null;
}

type PanelTab = 'gym' | 'asia' | 'isro' | 'mela' | 'india' | 'garage' | 'ultra' | 'trophies';

export function AsiaGymHUD({ visible, getEngine }: AsiaGymHUDProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>('india');
  const [difficulty, setDifficulty] = useState<GymDifficulty>('pehalwan');
  const [state, setState] = useState<AsiaGymUiState | null>(null);
  const [isro, setIsro] = useState<ISROOfficeUiState | null>(null);
  const [mela, setMela] = useState<MelaParkUiState | null>(null);
  const [india, setIndia] = useState<RealIndiaUiState | null>(null);
  const [realism, setRealism] = useState<RealismUpgradeUiState | null>(null);
  const [gtaFx, setGtaFx] = useState<GtaRealismUiState | null>(null);
  const [garage, setGarage] = useState<GarageModState | null>(null);
  const [ultra, setUltra] = useState<UltraMegaUiState | null>(null);
  const [vfx, setVfx] = useState<UltraVfxUiState | null>(null);
  const [meter, setMeter] = useState<MeterDownUiState | null>(null);
  const [photoChar, setPhotoChar] = useState<PhotocinematicUiState | null>(null);
  const [photoWorld, setPhotoWorld] = useState<PhotocinematicWorldUiState | null>(null);
  const [gyroOn, setGyroOn] = useState(false);
  const [smooth60On, setSmooth60On] = useState(false);

  const prevSnapshotsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    const syncIfChanged = <T,>(
      key: string,
      next: T | null,
      setter: (val: T) => void,
    ) => {
      if (!next) return;
      const serialized = JSON.stringify(next);
      if (prevSnapshotsRef.current[key] !== serialized) {
        prevSnapshotsRef.current[key] = serialized;
        setter(next);
      }
    };

    const poll = () => {
      const eng = getEngine();
      if (!eng) return;
      // Always keep screen-space VFX and active overlays fresh
      syncIfChanged('vfx', eng.getUltraVfxState?.() ?? null, setVfx);
      syncIfChanged('meter', eng.getMumbaiMeterState?.() ?? null, setMeter);
      syncIfChanged('photoChar', eng.getPhotocinematicState?.() ?? null, setPhotoChar);
      syncIfChanged('asia', eng.getAsiaGymState?.() ?? null, setState);
      syncIfChanged('india', eng.getRealIndiaState?.() ?? null, setIndia);
      syncIfChanged('realism', eng.getRealismPackState?.() ?? null, setRealism);
      syncIfChanged('isro', eng.getIsroOfficeState?.() ?? null, setIsro);
      syncIfChanged('mela', eng.getMelaParkState?.() ?? null, setMela);
      const nextGyro = eng.isGyroSteerEnabled?.() ?? false;
      setGyroOn((prev) => (prev === nextGyro ? prev : nextGyro));
      const nextSmooth = eng.isSmooth60Enabled?.() ?? false;
      setSmooth60On((prev) => (prev === nextSmooth ? prev : nextSmooth));

      if (open) {
        syncIfChanged('gtaFx', eng.getGtaRealismState?.() ?? null, setGtaFx);
        syncIfChanged('garage', eng.getGarageModState?.() ?? null, setGarage);
        syncIfChanged('ultra', eng.getUltraMegaState?.() ?? null, setUltra);
        syncIfChanged('photoWorld', eng.getPhotocinematicWorldState?.() ?? null, setPhotoWorld);
      }
    };

    poll();
    const intervalMs = open || Boolean(state?.activeMiniGame) || Boolean(state?.activeRace) || Boolean(meter?.active) ? 120 : 250;
    const id = window.setInterval(poll, intervalMs);
    return () => window.clearInterval(id);
  }, [
    visible,
    open,
    Boolean(state?.activeMiniGame),
    Boolean(state?.activeRace),
    Boolean(meter?.active),
    getEngine,
  ]);

  // Allow SPACE to mash/time taps during active Gym or Patangbaazi mini-games
  useEffect(() => {
    if (!visible || !state?.activeMiniGame || state.activeMiniGame.phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        getEngine()?.triggerGymAction?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, state?.activeMiniGame?.id, state?.activeMiniGame?.phase, getEngine]);

  if (!visible) return null;

  const mini = state?.activeMiniGame ?? null;
  const race = state?.activeRace ?? null;

  return (
    <>
      {/* Screen-Space Ultra VFX: Sun Lens Flare Orbs */}
      {vfx && vfx.lensFlareOpacity > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-300"
          style={{ opacity: vfx.lensFlareOpacity }}
          aria-hidden="true"
        >
          <div className="absolute right-[18%] top-[10%] h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,248,214,0.68)_0%,rgba(251,191,36,0.28)_42%,transparent_72%)] blur-md" />
          <div className="absolute right-[31%] top-[24%] h-14 w-14 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.34)_0%,rgba(249,115,22,0.12)_65%,transparent_100%)]" />
          <div className="absolute right-[42%] top-[36%] h-9 w-9 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,transparent_72%)]" />
          <div className="absolute right-[52%] top-[46%] h-20 w-20 rounded-full border border-amber-200/20 bg-[radial-gradient(circle,rgba(254,243,199,0.16)_0%,transparent_70%)]" />
        </div>
      )}

      {/* Screen-Space Ultra VFX: Rain / Mud Splatter Droplets */}
      {vfx && vfx.mudSplatterOpacity > 0.05 && (
        <div
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden transition-opacity duration-200"
          style={{ opacity: vfx.mudSplatterOpacity }}
          aria-hidden="true"
        >
          <div className="absolute left-[6%] bottom-[18%] h-5 w-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.65),rgba(120,53,15,0.32)_65%,transparent_82%)]" />
          <div className="absolute left-[14%] top-[22%] h-6 w-3 rounded-full bg-[linear-gradient(180deg,transparent,rgba(186,230,253,0.42),rgba(255,255,255,0.72))]" />
          <div className="absolute right-[9%] bottom-[24%] h-7 w-5 rounded-full bg-[radial-gradient(circle_at_40%_30%,rgba(255,255,255,0.58),rgba(120,53,15,0.3)_62%,transparent_80%)]" />
          <div className="absolute right-[16%] top-[16%] h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(224,242,254,0.65),rgba(56,189,248,0.2)_68%,transparent_84%)]" />
        </div>
      )}

      {/* Screen-Space Ultra VFX: Heavy Crash Glass-Crack Shatter & Slow-Mo Color Grade */}
      {vfx && vfx.crashCrackAlpha > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-150"
          style={{
            opacity: vfx.crashCrackAlpha,
            boxShadow: 'inset 0 0 110px rgba(244,63,94,0.55)',
          }}
          aria-hidden="true"
        >
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <g stroke="rgba(255,255,255,0.78)" strokeWidth="0.28" fill="none">
              <path d="M0 0 L12 16 L8 28 L19 41" />
              <path d="M12 16 L24 12 L34 22" />
              <path d="M100 0 L86 18 L92 31 L79 44" />
              <path d="M86 18 L73 14 L64 25" />
            </g>
          </svg>
        </div>
      )}

      {vfx && vfx.slowMoGradeAlpha > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-150"
          style={{
            opacity: vfx.slowMoGradeAlpha,
            boxShadow: 'inset 0 0 140px rgba(245,158,11,0.52)',
            background: 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(15,23,42,0.42) 100%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Monsoon Puddle Splash Screen-Edge Flash */}
      {meter && meter.splashAlpha > 0.04 && (
        <div
          className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-150"
          style={{
            opacity: meter.splashAlpha,
            boxShadow: 'inset 0 0 90px rgba(125,211,252,0.72), inset 0 -42px 80px rgba(224,242,254,0.45)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Cinema Reel Mode Top Frame Indicator */}
      {meter?.reelMode && (
        <div
          className="pointer-events-none fixed inset-x-0 top-3 z-30 flex flex-col items-center gap-1"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2 rounded-full border border-amber-300/70 bg-black/75 px-3.5 py-1 font-mono text-[10px] font-black tracking-[0.18em] text-amber-200 uppercase shadow-lg">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
            <span>CINEMA MODE • {meter.reelShotLabel}</span>
          </div>
        </div>
      )}

      {/* Active Meter Down: Heavy Driver Mumbai Auto Overlay */}
      {meter?.active && (
        <div className="fixed bottom-4 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 flex-col items-center gap-1.5">
          {(meter.passengerQuote || meter.trainPassing) && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {meter.passengerQuote && (
                <div className="rounded-lg border border-amber-300/45 bg-[#1a1106]/90 px-2.5 py-1 text-[10px] font-semibold italic text-amber-100 shadow-lg">
                  &ldquo;{meter.passengerQuote}&rdquo;
                </div>
              )}
              {meter.trainPassing && (
                <div className="flex items-center gap-1 rounded-lg border border-rose-400/70 bg-rose-950/90 px-2 py-1 text-[9.5px] font-black tracking-wide text-rose-200 uppercase shadow-lg">
                  <TrainFront className="h-3 w-3" />
                  <span>Mumbai Local Passing</span>
                </div>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-400/85 bg-[#120d06]/95 px-3.5 py-2 text-[10.5px] font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
            <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[9px] font-black tracking-wider text-white uppercase">
              {meter.hired ? 'HIRED' : 'STOP'}
            </span>
            <span className="font-mono text-sm font-black text-amber-300">
              ₹{meter.fareRs.toFixed(2)}
            </span>
            {meter.nightTariff && (
              <span className="rounded bg-indigo-500/80 px-1.5 py-0.5 font-mono text-[9px] font-black text-indigo-50 uppercase">
                NIGHT 1.5x
              </span>
            )}
            <span className="font-mono text-[10px] text-cyan-300">
              {meter.tripKm.toFixed(1)} km
            </span>
            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9.5px] font-black text-amber-200">
              ★ {meter.rating.toFixed(1)}
            </span>
            <span className="hidden text-white/85 sm:inline">
              • {meter.destName} ({meter.destDistM}m)
            </span>
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] text-emerald-300">
              Rides: {meter.ridesCompleted}
            </span>
            {meter.streakCount > 0 && (
              <span className="hidden rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] text-amber-200 md:inline">
                Tip +₹{meter.lastTipRs} ({meter.streakCount}x)
              </span>
            )}
            {meter.nearChaiTapri && (
              <button
                type="button"
                onClick={() => getEngine()?.buyMumbaiChaiBreak?.()}
                className="cursor-pointer rounded bg-orange-500 px-2 py-0.5 text-[9.5px] font-extrabold text-white hover:bg-orange-400"
              >
                Chai ₹10
              </button>
            )}
            <button
              type="button"
              onClick={() => getEngine()?.honkHorn?.()}
              className="cursor-pointer rounded bg-amber-500/90 px-2 py-0.5 text-[9.5px] font-extrabold text-[#120d06] hover:bg-amber-400"
            >
              Horn
            </button>
            <button
              type="button"
              onClick={() => getEngine()?.toggleMumbaiReelMode?.()}
              className={`cursor-pointer rounded px-2 py-0.5 text-[9.5px] font-extrabold ${
                meter.reelMode
                  ? 'bg-amber-300 text-[#120d06]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              Reel
            </button>
            <button
              type="button"
              onClick={() => {
                void getEngine()?.toggleGyroSteer?.();
              }}
              className={`cursor-pointer rounded px-2 py-0.5 text-[9.5px] font-extrabold ${
                gyroOn
                  ? 'bg-cyan-400 text-[#061322]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              Tilt
            </button>
            <button
              type="button"
              onClick={() => getEngine()?.toggleSmooth60?.()}
              className={`cursor-pointer rounded px-2 py-0.5 text-[9.5px] font-extrabold ${
                smooth60On
                  ? 'bg-emerald-400 text-[#041b12]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              60 FPS
            </button>
            <button
              type="button"
              onClick={() => getEngine()?.stopMeterDownMumbai?.()}
              className="cursor-pointer rounded bg-rose-500 px-2 py-0.5 text-[9.5px] font-extrabold text-white hover:bg-rose-400"
            >
              End Meter
            </button>
          </div>
        </div>
      )}

      {/* Active Photocinematic Portrait Close-Up Inspect Bar */}
      {photoChar?.faceCloseUpActive && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-cyan-400/80 bg-[#061322]/95 px-3.5 py-2 text-[10.5px] font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
          <Sparkles className="h-4 w-4 text-cyan-300" />
          <span className="text-cyan-200">Photocinematic 3D Inspect</span>
          <button
            type="button"
            onClick={() => getEngine()?.togglePhotocinematicArmor?.()}
            className={`cursor-pointer rounded px-2 py-0.5 text-[9.5px] font-extrabold ${
              photoChar.armorEquipped
                ? 'bg-amber-400 text-[#120b02]'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {photoChar.armorEquipped ? 'Armor: ON' : 'Equip Armor'}
          </button>
          <button
            type="button"
            onClick={() => getEngine()?.togglePhotocinematicCloseUp?.()}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[9.5px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit Close-Up
          </button>
        </div>
      )}

      {/* Active Riding NPC Auto/Taxi Overlay */}
      {india?.ridingNpcTaxiLabel && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#22d3ee]/80 bg-[#081524]/95 px-4 py-2 text-xs font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
          <Car className="h-4 w-4 text-[#22d3ee]" />
          <span className="text-[#fde68a]">NPC Driving: {india.ridingNpcTaxiLabel}</span>
          <button
            type="button"
            onClick={() => getEngine()?.boardNearestNpcVehicle?.()}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit Ride
          </button>
        </div>
      )}

      {/* Active Mela Ride Camera Overlay */}
      {mela?.activeRide && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#f5b851]/80 bg-[#120d1f]/95 px-4 py-2 text-xs font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
          <FerrisWheel className="h-4 w-4 text-[#fde047]" />
          <span className="text-[#fde68a]">{mela.activeRideLabel}</span>
          <button
            type="button"
            onClick={() => getEngine()?.cycleMelaSpeed?.()}
            className="cursor-pointer rounded bg-[#22d3ee]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#67e8f9] uppercase hover:bg-[#22d3ee]/35"
          >
            {mela.speedMode}
          </button>
          <button
            type="button"
            onClick={() => getEngine()?.setMelaRide?.(null)}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit Ride
          </button>
        </div>
      )}

      {/* Active Elevated Bharat Skyline Metro First-Person Bar */}
      {realism?.isRidingMetro && (
        <div className="fixed bottom-4 left-1/2 z-40 flex max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-xl border border-[#38bdf8]/80 bg-[#071426]/95 px-3.5 py-2 text-[10px] font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-1.5">
            <TrainFront className="h-4 w-4 text-[#38bdf8]" />
            <span className="text-[#fde68a]">{realism.currentMetroStation}</span>
            <span className="rounded bg-[#0c4a6e] px-1.5 py-0.5 font-mono text-[9px] text-[#7dd3fc]">
              {realism.metroStatus}
            </span>
            <span className="font-mono text-[#22d3ee]">{realism.metroSpeedKmh} KM/H</span>
            <span className="font-mono text-white/75">• {realism.metroOnboardCount} riders</span>
          </div>

          <div className="flex items-center gap-1 border-l border-white/15 pl-2">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => getEngine()?.setBharatMetroCoach?.(idx)}
                className={`cursor-pointer rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                  realism.metroCoachIdx === idx
                    ? 'bg-[#22d3ee] text-[#06131f]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                C{idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 border-l border-white/15 pl-2">
            {(
              [
                ['window_left', 'L-Win'],
                ['window_right', 'R-Win'],
                ['cab_fp', 'Cab FP'],
                ['aisle_fp', 'Aisle'],
              ] as Array<[BharatMetroViewMode, string]>
            ).map(([mode, lbl]) => (
              <button
                key={mode}
                type="button"
                onClick={() => getEngine()?.setBharatMetroView?.(mode)}
                className={`cursor-pointer rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                  realism.metroViewMode === mode
                    ? 'bg-[#f59e0b] text-[#170f02]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => getEngine()?.toggleBharatMetroRide?.()}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit
          </button>
        </div>
      )}

      {/* Active Passenger Auto-Rickshaw Drop-Off Bar */}
      {ultra?.autoRideActive && (
        <div className="fixed bottom-16 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-emerald-400/80 bg-[#071e15]/95 px-4 py-1.5 text-xs font-bold text-white shadow-xl">
          <span className="text-emerald-300">Auto-Rickshaw Passenger Ride Active</span>
          <button
            type="button"
            onClick={() => getEngine()?.toggleAutoRickshawRide?.()}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit Auto
          </button>
        </div>
      )}

      {/* Active All-Asia Checkpoint Race HUD Bar */}
      {race && (
        <div className="fixed top-[72px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[#22d3ee]/75 bg-[#08121f]/95 px-4 py-1.5 text-xs font-bold text-white shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
          <Flag className="h-3.5 w-3.5 text-[#22d3ee]" />
          <span className="text-[#fde68a]">{race.name}</span>
          <span className="font-mono text-[#22d3ee]">
            {race.checkpointIdx + 1}/{race.totalCheckpoints}
          </span>
          <span className="font-mono text-white/90">{race.distanceM}m</span>
          <span className={`font-mono ${race.timeLeftSec < 10 ? 'text-rose-400' : 'text-emerald-300'}`}>
            {race.timeLeftSec.toFixed(1)}s
          </span>
          <button
            type="button"
            onClick={() => getEngine()?.stopAsiaEvent?.()}
            className="ml-1 cursor-pointer rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/80 hover:bg-rose-500/80 hover:text-white"
          >
            Quit
          </button>
        </div>
      )}

      {/* Active Tiffin Delivery Countdown Bar */}
      {realism?.activeDelivery && (
        <div
          className={`fixed left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[#f59e0b]/80 bg-[#1a1107]/95 px-4 py-1.5 text-xs font-bold text-white shadow-[0_8px_28px_rgba(0,0,0,0.65)] ${
            race ? 'top-[112px]' : 'top-[72px]'
          }`}
        >
          <Package className="h-3.5 w-3.5 text-[#fbbf24]" />
          <span className="text-[#fde68a]">
            Tiffin for {realism.activeDelivery.customerName} ({realism.activeDelivery.spotLabel})
          </span>
          <span className="font-mono text-[#38bdf8]">{realism.activeDelivery.distanceM}m</span>
          <span
            className={`font-mono ${
              realism.activeDelivery.timeLeftSec < 12 ? 'text-rose-400' : 'text-emerald-300'
            }`}
          >
            {realism.activeDelivery.timeLeftSec.toFixed(1)}s
          </span>
          <span className="font-mono text-[#fbbf24]">+₹{realism.activeDelivery.rewardCash}</span>
          <button
            type="button"
            onClick={() => getEngine()?.cancelTiffinDelivery?.()}
            className="ml-1 cursor-pointer rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/80 hover:bg-rose-500/80 hover:text-white"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Active Gym / Arm Wrestling / Patangbaazi Mini-Game Dock (Bottom Center) */}
      {mini && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[340px] max-w-[94vw] -translate-x-1/2 rounded-2xl border border-[#f5b851]/80 bg-[#0c1220]/96 p-3.5 text-white shadow-[0_18px_48px_rgba(0,0,0,0.85)]">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Dumbbell className="h-4 w-4 text-[#f5b851]" />
              <span className="font-display text-xs font-extrabold tracking-wide text-[#fde68a] uppercase">
                {mini.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#22d3ee]">
                {mini.timeLeftSec.toFixed(1)}s
              </span>
              <button
                type="button"
                onClick={() => getEngine()?.stopGymEvent?.()}
                className="cursor-pointer rounded p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
                aria-label="Close Competition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mb-2 text-[10.5px] font-semibold text-white/85">{mini.statusText}</div>

          {/* Arm Wrestling Tug-of-War Bar */}
          {mini.id === 'arm_wrestling' ? (
            <div className="mb-2.5">
              <div className="mb-1 flex justify-between text-[9.5px] font-bold uppercase">
                <span className="text-rose-400">Rival</span>
                <span className="text-sky-300">You ({Math.round(mini.progress)}%)</span>
              </div>
              <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/20 bg-rose-950">
                <div
                  className="h-full bg-gradient-to-r from-[#0284c7] to-[#22d3ee] transition-[width] duration-75"
                  style={{ width: `${Math.max(2, Math.min(100, mini.progress))}%` }}
                />
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#fde68a]" />
              </div>
            </div>
          ) : mini.id === 'akhara_duel' ? (
            <div
              className={`mb-2.5 flex h-12 items-center justify-center rounded-xl border text-sm font-extrabold tracking-widest uppercase transition-colors ${
                mini.flashActive
                  ? 'border-[#fde68a] bg-[#f5b851] text-[#140d02]'
                  : 'border-white/15 bg-white/5 text-white/50'
              }`}
            >
              {mini.flashActive ? 'STRIKE NOW!' : `WAIT • ROUND ${mini.round}/${mini.totalRounds}`}
            </div>
          ) : (
            /* Timing Needle / Sweet Spot Bar (Bench, Deadlift, Punch Bag, Pull-Ups, Kite Duel) */
            <div className="mb-2.5 space-y-1.5">
              {mini.id !== 'deadlift' && (
                <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/20 bg-[#1e293b]">
                  <div
                    className="absolute top-0 bottom-0 bg-emerald-500/80"
                    style={{
                      left: `${mini.zoneMin}%`,
                      width: `${Math.max(4, mini.zoneMax - mini.zoneMin)}%`,
                    }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-sm bg-[#fde68a] shadow-[0_0_8px_#fde68a]"
                    style={{ left: `${mini.needle}%` }}
                  />
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-white/70">
                  Progress: {mini.score}/{mini.target}
                </span>
                <span className="font-mono text-[#34d399]">{Math.round(mini.progress)}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#f5b851] to-[#34d399]"
                  style={{ width: `${Math.min(100, mini.progress)}%` }}
                />
              </div>
            </div>
          )}

          {mini.phase === 'playing' ? (
            <button
              type="button"
              onClick={() => getEngine()?.triggerGymAction?.()}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f97316] to-[#f5b851] py-2.5 text-xs font-extrabold tracking-wider text-[#120b02] uppercase active:scale-95"
            >
              <Zap className="h-4 w-4" />
              <span>
                {mini.id === 'arm_wrestling' || mini.id === 'deadlift'
                  ? 'MASH POWER (SPACE)'
                  : 'STRIKE / LIFT (SPACE)'}
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (mini.id === 'patang_duel') getEngine()?.startAsiaEvent?.('patang_duel');
                  else getEngine()?.startGymEvent?.(mini.id, mini.difficulty);
                }}
                className="cursor-pointer rounded-lg bg-[#22d3ee] py-2 text-xs font-extrabold text-[#06121f] hover:brightness-110"
              >
                Rematch
              </button>
              <button
                type="button"
                onClick={() => getEngine()?.stopGymEvent?.()}
                className="cursor-pointer rounded-lg border border-white/20 bg-white/10 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                Done
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toast Notification */}
      {state?.toastText && !mini && (
        <div className="pointer-events-none fixed top-[118px] left-1/2 z-30 -translate-x-1/2 rounded-lg border border-[#f5b851]/80 bg-[#141008]/95 px-4 py-1.5 text-xs font-extrabold text-[#fde68a] shadow-lg">
          {state.toastText}
        </div>
      )}

      {/* Floating Button (Bottom-Right beside Pro Pack) */}
      <div className="fixed right-[112px] bottom-[154px] z-30 sm:right-[126px] sm:bottom-[178px]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#f97316]/80 bg-[#1a0f08]/95 px-2.5 py-1.5 text-[10px] font-extrabold tracking-wider text-[#fed7aa] uppercase shadow-[0_6px_18px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 hover:border-[#f5b851]"
        >
          <Trophy className="h-3.5 w-3.5 text-[#f5b851]" />
          <span>Asia &amp; Gym</span>
        </button>
      </div>

      {/* Collapsible Competitions Drawer */}
      {open && (
        <div className="fixed right-3 bottom-[194px] z-40 w-[316px] max-w-[94vw] rounded-2xl border border-[#f97316]/55 bg-[#0b101d]/96 p-3 text-white shadow-[0_20px_50px_rgba(0,0,0,0.82)] sm:right-5 sm:bottom-[218px] sm:w-[342px]">
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-[#f5b851]" />
              <span className="font-display text-xs font-extrabold tracking-wider text-[#fde68a] uppercase">
                Asia Cup &amp; Gym Arena
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close Asia & Gym"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 8 Clean Tabs */}
          <div className="mb-2.5 grid grid-cols-8 gap-0.5 rounded-lg bg-white/5 p-1 text-[7.5px] font-bold">
            {(
              [
                ['india', 'India', Car],
                ['garage', 'Mods', Wrench],
                ['ultra', 'Ultra+', Sparkles],
                ['gym', 'Gym', Dumbbell],
                ['asia', 'Asia', Flag],
                ['isro', 'ISRO', Orbit],
                ['mela', 'Mela', FerrisWheel],
                ['trophies', 'Cups', Trophy],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md py-1 ${
                  tab === id ? 'bg-[#f97316] text-[#0c0a09]' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Ultra 3D Mega World Expansion Tab */}
          {tab === 'ultra' && (
            <div className="space-y-2 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  getEngine()?.launchMeterDownMumbai?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-amber-400/80 bg-gradient-to-r from-[#2e1b06] via-[#3a2007] to-[#122d26] px-2.5 py-2 text-[10px] font-black text-amber-200 shadow-md hover:brightness-110"
              >
                <span>METER DOWN: Mumbai Auto Drive</span>
                <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[8.5px] text-[#140d03] uppercase">
                  {meter?.active ? 'Active' : '1st Person'}
                </span>
              </button>

              {/* Photocinematic 3D Character Realism (SSS Skin, Strand Hair, Scratched Titanium Armor) */}
              <div className="rounded-lg border border-cyan-400/45 bg-gradient-to-br from-[#071a2b] to-[#111827] p-2">
                <div className="mb-1.5 flex items-center justify-between font-bold text-cyan-200">
                  <span>Photocinematic Character PBR+</span>
                  <span className="font-mono text-[8.5px] text-emerald-300 uppercase">
                    {photoChar?.realismEnabled ?? true ? 'SSS + 4K Maps' : 'Standard'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.togglePhotocinematicRealism?.()}
                    className={`cursor-pointer rounded py-1.5 text-[8.5px] font-extrabold ${
                      photoChar?.realismEnabled ?? true
                        ? 'bg-cyan-400 text-[#04121f]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    SSS Skin: {photoChar?.realismEnabled ?? true ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.togglePhotocinematicArmor?.()}
                    className={`cursor-pointer rounded py-1.5 text-[8.5px] font-extrabold ${
                      photoChar?.armorEquipped
                        ? 'bg-amber-400 text-[#120b02]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    Armor: {photoChar?.armorEquipped ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      getEngine()?.togglePhotocinematicCloseUp?.();
                      setOpen(false);
                    }}
                    className={`cursor-pointer rounded py-1.5 text-[8.5px] font-extrabold ${
                      photoChar?.faceCloseUpActive
                        ? 'bg-fuchsia-400 text-[#140318]'
                        : 'bg-sky-500/25 text-sky-200 hover:bg-sky-500/40'
                    }`}
                  >
                    Close-Up
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleVolumetricRays?.()}
                    className={`cursor-pointer rounded py-1 text-[8px] font-extrabold ${
                      photoWorld?.volumetricRays ?? true
                        ? 'bg-amber-400 text-[#120b02]'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    God Rays
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleWetReflections?.()}
                    className={`cursor-pointer rounded py-1 text-[8px] font-extrabold ${
                      photoWorld?.wetReflections ?? true
                        ? 'bg-sky-400 text-[#04121f]'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    Wet Mirror
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleCinematicDof?.()}
                    className={`cursor-pointer rounded py-1 text-[8px] font-extrabold ${
                      photoWorld?.cinematicDof ?? true
                        ? 'bg-violet-400 text-[#110424]'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    DSLR DOF
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleClothAndFaces?.()}
                    className={`cursor-pointer rounded py-1 text-[8px] font-extrabold ${
                      photoWorld?.clothAndFaces ?? true
                        ? 'bg-emerald-400 text-[#03140b]'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    Cloth/Face
                  </button>
                </div>
              </div>

              {/* Live Indian Festivals */}
              <div className="rounded-lg border border-amber-400/35 bg-amber-950/20 p-2">
                <div className="mb-1 flex items-center justify-between font-bold text-amber-200">
                  <span>Live Indian Festivals (3D)</span>
                  <span className="font-mono text-[9px] uppercase text-amber-400">{ultra?.festival ?? 'off'}</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['off', 'diwali', 'holi', 'baraat'] as FestivalMode[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => getEngine()?.setFestivalMode?.(f)}
                      className={`cursor-pointer rounded py-1 text-[9px] font-extrabold capitalize ${
                        ultra?.festival === f
                          ? 'bg-amber-400 text-[#120b02]'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D Character Wardrobe */}
              <div className="rounded-lg border border-fuchsia-400/35 bg-fuchsia-950/20 p-2">
                <div className="mb-1 font-bold text-fuchsia-200">3D Wardrobe &amp; Outfits</div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['default', 'Classic'],
                      ['kurta', 'Kurta'],
                      ['jacket', 'Biker'],
                      ['police', 'Police'],
                      ['racing', 'Racing'],
                      ['neon_helmet', 'Neon'],
                    ] as Array<[WardrobeOutfitId, string]>
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => getEngine()?.setWardrobeOutfit?.(id)}
                      className={`cursor-pointer rounded py-1 text-[9px] font-bold ${
                        ultra?.wardrobe === id
                          ? 'bg-fuchsia-400 text-[#120416]'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Airport ATC, Vande Bharat Phatak & Police Tactics */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => getEngine()?.triggerAtcCallout?.()}
                  className="cursor-pointer rounded-md border border-sky-400/45 bg-sky-950/40 py-1.5 text-[9px] font-extrabold text-sky-200 hover:bg-sky-900/50"
                >
                  ATC Takeoff Clear
                </button>
                <div className="flex items-center justify-center rounded-md border border-white/15 bg-white/5 px-2 text-[9px] font-bold text-white/85">
                  Phatak: <span className={`ml-1 font-mono ${ultra?.phatakClosed ? 'text-rose-400' : 'text-emerald-300'}`}>{ultra?.phatakClosed ? 'CLOSED' : 'OPEN'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => getEngine()?.togglePoliceRoadblock?.()}
                  className={`cursor-pointer rounded-md border py-1.5 text-[9px] font-extrabold ${
                    ultra?.roadblockActive
                      ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                      : 'border-white/20 bg-white/10 text-white/85'
                  }`}
                >
                  {ultra?.roadblockActive ? 'Clear Spike Strip' : 'Police Roadblock'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.hideInSecretGarage?.()}
                  className="cursor-pointer rounded-md border border-emerald-400/50 bg-emerald-950/40 py-1.5 text-[9px] font-extrabold text-emerald-300"
                >
                  Hide Garage (0 Stars)
                </button>
              </div>

              {/* Mega Stunts, Street Food, Auto Ride & Destructible Props */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    getEngine()?.jumpToMegaStuntRamp?.();
                    setOpen(false);
                  }}
                  className="cursor-pointer rounded-md border border-orange-400/50 bg-orange-950/40 py-1.5 text-[9px] font-extrabold text-orange-200"
                >
                  Mega Stunt Ramp
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.buyChaiSamosaBuff?.()}
                  className="cursor-pointer rounded-md border border-yellow-400/50 bg-yellow-950/35 py-1.5 text-[9px] font-extrabold text-yellow-200"
                >
                  {ultra && ultra.chaiBuffSec > 0 ? `Chai Buff ${ultra.chaiBuffSec}s` : 'Chai & Samosa'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    getEngine()?.toggleAutoRickshawRide?.();
                    setOpen(false);
                  }}
                  className="cursor-pointer rounded-md border border-emerald-400/50 bg-emerald-950/35 py-1.5 text-[9px] font-extrabold text-emerald-200"
                >
                  {ultra?.autoRideActive ? 'Exit Auto Ride' : 'Auto Drop-Off Ride'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.resetCityProps?.()}
                  className="cursor-pointer rounded-md border border-cyan-400/45 bg-cyan-950/35 py-1.5 text-[9px] font-extrabold text-cyan-200"
                >
                  Reset Props ({ultra?.propsSmashed ?? 0}/{ultra?.totalProps ?? 14})
                </button>
              </div>

              <div className="flex items-center justify-between rounded bg-white/5 px-2 py-1 font-mono text-[9px] text-white/70">
                <span>Vande Bharat: {ultra?.trainSpeedKmh ?? 123} km/h</span>
                <span>Stunts: {ultra?.stuntsLanded ?? 0} • ATC: {ultra?.atcClearedCount ?? 0}</span>
              </div>
            </div>
          )}

          {/* Full Garage Modding Studio Tab */}
          {tab === 'garage' && (
            <div className="space-y-2 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  getEngine()?.visitModShowroom?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#22d3ee] to-[#a855f7] py-1.5 font-extrabold text-[#0b1020] hover:brightness-110"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>Drive to Rotating Mod Showroom</span>
              </button>

              {/* Neon Underglow */}
              <div className="rounded-lg border border-white/15 bg-white/5 p-2">
                <div className="mb-1 flex items-center justify-between font-bold text-[#7dd3fc]">
                  <span>Neon Underglow</span>
                  <span className="text-[9px] uppercase text-white/60">{garage?.neonColor ?? 'off'}</span>
                </div>
                <div className="grid grid-cols-6 gap-1">
                  {(['off', 'cyan', 'magenta', 'emerald', 'amber', 'crimson'] as NeonColorKey[]).map((c) => {
                    const swatch =
                      c === 'off'
                        ? 'bg-slate-700'
                        : c === 'cyan'
                          ? 'bg-cyan-400'
                          : c === 'magenta'
                            ? 'bg-pink-500'
                            : c === 'emerald'
                              ? 'bg-emerald-400'
                              : c === 'amber'
                                ? 'bg-amber-400'
                                : 'bg-red-500';
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => getEngine()?.setGarageNeon?.(c)}
                        className={`cursor-pointer rounded border py-1 text-[8.5px] font-bold uppercase ${
                          garage?.neonColor === c ? 'border-white ring-1 ring-white/80' : 'border-white/15'
                        }`}
                      >
                        <span className={`mx-auto mb-0.5 block h-2.5 w-2.5 rounded-full ${swatch}`} />
                        {c === 'magenta' ? 'pink' : c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spoilers */}
              <div className="rounded-lg border border-white/15 bg-white/5 p-2">
                <div className="mb-1 font-bold text-[#fde68a]">Spoiler Upgrade</div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['stock', 'Stock'],
                      ['lip', 'Lip'],
                      ['gt_wing', 'GT Wing'],
                      ['track_carbon', 'Track'],
                    ] as Array<[SpoilerTier, string]>
                  ).map(([tier, label]) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => getEngine()?.setGarageSpoiler?.(tier)}
                      className={`cursor-pointer rounded border py-1 text-[9px] font-bold ${
                        garage?.spoiler === tier
                          ? 'border-[#f59e0b] bg-[#f59e0b]/25 text-[#fde68a]'
                          : 'border-white/15 bg-white/5 text-white/75'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Wheel Rims */}
              <div className="rounded-lg border border-white/15 bg-white/5 p-2">
                <div className="mb-1 font-bold text-[#f9a8d4]">Custom Wheel Rims</div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['stock', 'Alloy'],
                      ['gold_mesh', 'Gold'],
                      ['matte_black', 'Stealth'],
                      ['neon_chrome', 'Neon'],
                    ] as Array<[RimStyleKey, string]>
                  ).map(([style, label]) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => getEngine()?.setGarageRims?.(style)}
                      className={`cursor-pointer rounded border py-1 text-[9px] font-bold ${
                        garage?.rimStyle === style
                          ? 'border-[#ec4899] bg-[#ec4899]/25 text-[#fbcfe8]'
                          : 'border-white/15 bg-white/5 text-white/75'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Performance Tuning & Paint */}
              <div className="rounded-lg border border-white/15 bg-white/5 p-2">
                <div className="mb-1.5 font-bold text-emerald-300">Performance Tuning & Stance</div>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleGarageEngine?.()}
                    className="cursor-pointer rounded border border-emerald-400/40 bg-emerald-950/50 py-1.5 font-bold text-emerald-200 hover:bg-emerald-900/50"
                  >
                    Engine: Lv.{garage?.engineLevel ?? 1}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleGarageTurbo?.()}
                    className="cursor-pointer rounded border border-cyan-400/40 bg-cyan-950/50 py-1.5 font-bold text-cyan-200 hover:bg-cyan-900/50"
                  >
                    Turbo: T{garage?.turboLevel ?? 0}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleGarageHandling?.()}
                    className="cursor-pointer rounded border border-amber-400/40 bg-amber-950/50 py-1.5 font-bold text-amber-200 hover:bg-amber-900/50"
                  >
                    Grip/Brake: Lv.{garage?.handlingLevel ?? 1}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleGarageStance?.()}
                    className="cursor-pointer rounded border border-purple-400/40 bg-purple-950/50 py-1.5 font-bold text-purple-200 hover:bg-purple-900/50 uppercase"
                  >
                    Stance: {garage?.stance ?? 'stock'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => getEngine()?.cycleGaragePaint?.()}
                  className="mt-1.5 w-full cursor-pointer rounded border border-white/20 bg-white/10 py-1 font-bold text-white hover:bg-white/20"
                >
                  Cycle Metallic Clearcoat Paint
                </button>
              </div>

              {/* Smart AI Traffic Telemetry Footer */}
              <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0b1523] px-2 py-1 text-[9px] font-semibold text-white/70">
                <span>AI Merges: {garage?.laneMerges ?? 0}</span>
                <span>Honks: {garage?.honksTriggered ?? 0}</span>
                <span>Dodges: {garage?.pedsDodged ?? 0}</span>
              </div>
            </div>
          )}

          {/* Tab 1: Gym Competitions + Arm Wrestling */}
          {tab === 'gym' && (
            <div className="space-y-2 text-[10.5px]">
              <button
                type="button"
                onClick={() => {
                  getEngine()?.visitGymArena?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#f5b851]/60 bg-[#2a1d0c] py-1.5 text-[10px] font-extrabold text-[#fde68a] hover:bg-[#3b2912]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Go to 3D Gym &amp; Akhara Arena</span>
              </button>

              <div className="flex items-center justify-between gap-1 text-[9.5px]">
                <span className="font-bold text-white/60 uppercase">Difficulty:</span>
                <div className="flex gap-1">
                  {(['rookie', 'pehalwan', 'titan'] as GymDifficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`cursor-pointer rounded px-2 py-0.5 font-bold uppercase ${
                        difficulty === d
                          ? 'bg-[#22d3ee] text-[#04121f]'
                          : 'bg-white/10 text-white/70 hover:bg-white/15'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[235px] space-y-1.5 overflow-y-auto pr-0.5">
                {GYM_EVENTS.map((ev) => {
                  const best = state?.gymBests[ev.id];
                  return (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-white">
                          {ev.name}{' '}
                          <span className="text-[9px] font-semibold text-[#fdba74]">
                            • {ev.hindiTag}
                          </span>
                        </div>
                        <div className="text-[9px] text-white/60">
                          ₹{ev.rewardCash}+ {best ? `· Best: ${best} ${ev.unit}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          getEngine()?.visitGymArena?.();
                          getEngine()?.startGymEvent?.(ev.id, difficulty);
                          setOpen(false);
                        }}
                        className="shrink-0 cursor-pointer rounded-md bg-[#f5b851] px-2.5 py-1 text-[10px] font-extrabold text-[#120b02] hover:brightness-110"
                      >
                        Play
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: All-Asia Competitions */}
          {tab === 'asia' && (
            <div className="max-h-[290px] space-y-1.5 overflow-y-auto pr-0.5 text-[10.5px]">
              {ASIA_EVENTS.map((ev) => {
                const cleared = state?.asiaCleared.includes(ev.id) ?? false;
                return (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-white">
                        {cleared ? '✓ ' : ''}
                        {ev.name}
                      </div>
                      <div className="text-[9px] text-[#7dd3fc]">
                        {ev.region} · +{ev.points} pts · ₹{ev.rewardCash}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        getEngine()?.startAsiaEvent?.(ev.id);
                        setOpen(false);
                      }}
                      className={`shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-[10px] font-extrabold ${
                        cleared
                          ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                          : 'bg-[#22d3ee] text-[#05121e] hover:brightness-110'
                      }`}
                    >
                      {cleared ? 'Replay' : 'Start'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 3: ISRO Office HQ & 3D Astronaut Lab */}
          {tab === 'isro' && (
            <div className="space-y-2 text-[10.5px]">
              <div className="rounded-lg border border-[#38bdf8]/40 bg-[#0b1f33] p-2.5">
                <div className="font-bold text-[#7dd3fc]">ISRO HQ — Antariksh Bhavan</div>
                <div className="mt-0.5 text-[9.5px] text-white/75">
                  Full glass Mission Control office with live telemetry screens, rotating Earth/Moon
                  hologram &amp; 3D Gaganyaan astronauts (no rocket launch animation).
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  getEngine()?.visitIsroOffice?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#22d3ee] py-2 text-[10.5px] font-extrabold text-[#041320] hover:brightness-110"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Enter ISRO Office Campus</span>
              </button>
              <button
                type="button"
                onClick={() => getEngine()?.togglePlayerAstronautSuit?.()}
                className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-2 text-[10.5px] font-extrabold transition-colors ${
                  isro?.astronautSuitActive
                    ? 'border-[#34d399] bg-emerald-500/20 text-emerald-300'
                    : 'border-[#f5b851]/60 bg-[#2a1d0c] text-[#fde68a] hover:bg-[#3a2811]'
                }`}
              >
                <Orbit className="h-3.5 w-3.5" />
                <span>
                  {isro?.astronautSuitActive
                    ? '3D Astronaut Suit: ON (Tap to Remove)'
                    : 'Wear 3D Astronaut Suit'}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleIsroZeroGPause?.()}
                  className="cursor-pointer rounded-md border border-white/15 bg-white/5 py-1.5 text-[10px] font-bold text-white hover:bg-white/10"
                >
                  Zero-G: {isro?.zeroGRotationPaused ? 'Paused' : 'Live'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.cycleIsroControlMode?.()}
                  className="cursor-pointer rounded-md border border-white/15 bg-white/5 py-1.5 text-[10px] font-bold text-[#7dd3fc] hover:bg-white/10"
                >
                  Screen: {(isro?.activeControlMode ?? 'orbit').toUpperCase()}
                </button>
              </div>
            </div>
          )}

          {/* Tab 1: Real India & NPC Vehicle Drivers */}
          {tab === 'india' && (
            <div className="space-y-2 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  getEngine()?.launchMeterDownMumbai?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-amber-400/85 bg-gradient-to-r from-[#311c05] to-[#0f2c27] px-2.5 py-2 text-[10px] font-black text-amber-200 shadow-md hover:brightness-110"
              >
                <span>METER DOWN: Heavy Driver Auto</span>
                <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#120b02] uppercase">
                  {meter?.active ? `₹${meter.fareRs.toFixed(0)} Live` : 'Golden Hour'}
                </span>
              </button>

              <div className="rounded-lg border border-[#22d3ee]/40 bg-[#0a1d2e] p-2">
                <div className="mb-1.5 flex items-center justify-between font-bold text-[#67e8f9]">
                  <span>NPC Vehicle Drivers ({india?.npcDriverCount ?? 4} Live)</span>
                  <span className="text-[9px] text-white/65">
                    {india?.trainApproaching ? 'Train Passing' : india?.tollOpen ? 'Toll Open' : 'Street Live'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleNpcChauffeur?.()}
                    className={`cursor-pointer rounded-md border py-1.5 font-extrabold ${
                      india?.chauffeurActive
                        ? 'border-[#34d399] bg-emerald-500/25 text-emerald-300'
                        : 'border-[#f5b851]/60 bg-[#2a1d0c] text-[#fde68a]'
                    }`}
                  >
                    {india?.chauffeurActive ? 'NPC Driver: ON' : 'Hire NPC Driver'}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.boardNearestNpcVehicle?.()}
                    className={`cursor-pointer rounded-md border py-1.5 font-extrabold ${
                      india?.ridingNpcTaxiLabel
                        ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                        : 'border-[#22d3ee]/60 bg-[#0d2d44] text-[#7dd3fc]'
                    }`}
                  >
                    {india?.ridingNpcTaxiLabel ? 'Exit NPC Taxi' : 'Ride NPC Auto/Taxi'}
                  </button>
                </div>
                {india?.chauffeurActive && (
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleNpcChauffeurMode?.()}
                    className="mt-1.5 w-full cursor-pointer rounded bg-white/10 py-1 text-[9.5px] font-bold text-white hover:bg-white/15"
                  >
                    Driver Route: {india.chauffeurMode === 'waypoint' ? 'To GPS Pin' : 'City Cruise Loop'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    getEngine()?.hijackMovingNpcCar?.();
                    setOpen(false);
                  }}
                  className="mt-1.5 flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-rose-500/75 bg-rose-600/25 py-1.5 text-[10px] font-extrabold text-rose-200 hover:bg-rose-500/40"
                >
                  <Car className="h-3 w-3" />
                  <span>Chalti NPC Car Chino (Hijack)</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => getEngine()?.drinkCuttingChai?.()}
                  className="cursor-pointer rounded border border-[#f59e0b]/50 bg-[#2c1a06] py-1.5 font-bold text-[#fde68a]"
                >
                  Chai ({india?.chaiCount ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleShaadiBaraat?.()}
                  className={`cursor-pointer rounded border py-1.5 font-bold ${
                    india?.baraatActive
                      ? 'border-[#ec4899] bg-[#ec4899]/25 text-[#f9a8d4]'
                      : 'border-white/15 bg-white/5 text-white/70'
                  }`}
                >
                  Baraat: {india?.baraatActive ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.startlePigeons?.()}
                  className="cursor-pointer rounded border border-white/15 bg-white/5 py-1.5 font-bold text-white hover:bg-white/10"
                >
                  Fly Birds
                </button>
              </div>

              {/* Metro Ride, Tiffin Delivery & Neighborhood Life Services */}
              <div className="rounded-lg border border-[#f59e0b]/40 bg-[#1a1209] p-2">
                <div className="mb-1.5 flex items-center justify-between font-bold text-[#fde68a]">
                  <span>Metro, Tiffin & City Life</span>
                  <span className="font-mono text-[9px] text-white/70">
                    Dirt: {realism?.vehicleDirtPct ?? 0}% • Washes: {realism?.washesCompleted ?? 0}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      getEngine()?.toggleBharatMetroRide?.();
                      setOpen(false);
                    }}
                    className={`flex cursor-pointer items-center justify-center gap-1 rounded-md border py-1.5 font-extrabold ${
                      realism?.isRidingMetro
                        ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                        : 'border-[#38bdf8]/60 bg-[#0b2538] text-[#7dd3fc]'
                    }`}
                  >
                    <TrainFront className="h-3 w-3" />
                    <span>{realism?.isRidingMetro ? 'Exit Metro' : 'Ride Metro'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (realism?.activeDelivery) {
                        getEngine()?.cancelTiffinDelivery?.();
                      } else {
                        getEngine()?.startTiffinDelivery?.();
                        setOpen(false);
                      }
                    }}
                    className={`flex cursor-pointer items-center justify-center gap-1 rounded-md border py-1.5 font-extrabold ${
                      realism?.activeDelivery
                        ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                        : 'border-[#f59e0b]/60 bg-[#2c1b07] text-[#fde68a]'
                    }`}
                  >
                    <Package className="h-3 w-3" />
                    <span>
                      {realism?.activeDelivery ? 'Cancel Tiffin' : `Tiffin Gig (${realism?.deliveriesCompleted ?? 0})`}
                    </span>
                  </button>
                </div>

                {/* 4 Elevated Skyline Metro Stations Quick Board */}
                <div className="mt-1.5 grid grid-cols-4 gap-1">
                  {METRO_STATIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        getEngine()?.jumpToBharatMetroStation?.(st.id);
                        setOpen(false);
                      }}
                      className="cursor-pointer truncate rounded border border-[#38bdf8]/40 bg-[#081a2c] py-1 text-[8px] font-bold text-[#bae6fd] hover:border-[#22d3ee]"
                    >
                      {st.shortName}
                    </button>
                  ))}
                </div>

                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.useBharatAtm?.()}
                    className="flex cursor-pointer items-center justify-center gap-1 rounded border border-emerald-400/50 bg-emerald-950/50 py-1.5 font-bold text-emerald-300 hover:bg-emerald-900/50"
                  >
                    <Landmark className="h-2.5 w-2.5" />
                    <span>{realism && realism.atmCooldownSec > 0 ? `ATM ${realism.atmCooldownSec}s` : 'ATM +₹500'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.healAtMohallaClinic?.()}
                    className="flex cursor-pointer items-center justify-center gap-1 rounded border border-sky-400/50 bg-sky-950/50 py-1.5 font-bold text-sky-300 hover:bg-sky-900/50"
                  >
                    <HeartPulse className="h-2.5 w-2.5" />
                    <span>{realism && realism.clinicCooldownSec > 0 ? `Heal ${realism.clinicCooldownSec}s` : 'Clinic'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.ringMandirBell?.()}
                    className="flex cursor-pointer items-center justify-center gap-1 rounded border border-amber-400/50 bg-amber-950/50 py-1.5 font-bold text-amber-200 hover:bg-amber-900/50"
                  >
                    <Bell className="h-2.5 w-2.5" />
                    <span>{realism && realism.templeCooldownSec > 0 ? `Bell ${realism.templeCooldownSec}s` : 'Mandir Bell'}</span>
                  </button>
                </div>
              </div>

              {/* GTA Action, Chopper, Sirens & Live Mod Showroom */}
              <div className="rounded-lg border border-rose-500/40 bg-[#190d16] p-2">
                <div className="mb-1.5 flex items-center justify-between font-bold text-rose-200">
                  <span>GTA Action & Mod Showroom</span>
                  <button
                    type="button"
                    onClick={() => {
                      getEngine()?.visitModShowroom?.();
                      setOpen(false);
                    }}
                    className="cursor-pointer rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] text-cyan-300 hover:bg-cyan-500/35"
                  >
                    Visit Pad
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.togglePoliceChopper?.()}
                    className={`cursor-pointer rounded border py-1.5 font-bold ${
                      gtaFx?.chopperActive
                        ? 'border-rose-400 bg-rose-500/30 text-white'
                        : 'border-white/15 bg-white/5 text-white/80'
                    }`}
                  >
                    Chopper: {gtaFx?.chopperActive ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleGtaSlowMo?.()}
                    className={`cursor-pointer rounded border py-1.5 font-bold ${
                      gtaFx?.slowMoActive
                        ? 'border-amber-400 bg-amber-500/30 text-amber-200'
                        : 'border-white/15 bg-white/5 text-white/80'
                    }`}
                  >
                    Slow-Mo: {gtaFx?.slowMoActive ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.dispatch108Ambulance?.()}
                    className="cursor-pointer rounded border border-sky-400/50 bg-sky-950/60 py-1.5 font-bold text-sky-200 hover:bg-sky-900/60"
                  >
                    108 Ambulance
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.dispatchFiretruck?.()}
                    className="cursor-pointer rounded border border-orange-400/50 bg-orange-950/60 py-1.5 font-bold text-orange-200 hover:bg-orange-900/60"
                  >
                    Firetruck Siren
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => getEngine()?.cycleShowroomCarPaint?.()}
                    className="cursor-pointer rounded border border-fuchsia-400/50 bg-fuchsia-950/50 py-1 font-bold text-fuchsia-200 hover:bg-fuchsia-900/50"
                  >
                    Paint
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleShowroomUnderglow?.()}
                    className={`cursor-pointer rounded border py-1 font-bold ${
                      gtaFx?.underglowOn
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    Neon
                  </button>
                  <button
                    type="button"
                    onClick={() => getEngine()?.toggleShowroomSpoiler?.()}
                    className={`cursor-pointer rounded border py-1 font-bold ${
                      gtaFx?.spoilerOn
                        ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    Spoiler
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1 text-[9px] font-bold tracking-wider text-white/55 uppercase">
                  Visit Street Services & Landmarks
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {(Object.keys(REALISM_SPOTS) as RealismSpotKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        getEngine()?.visitRealismSpot?.(k);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer items-center gap-1 truncate rounded border border-[#38bdf8]/25 bg-[#0b1f30] px-2 py-1 text-left text-[9.5px] font-semibold text-[#bae6fd] hover:bg-[#12304a]"
                    >
                      <MapPin className="h-2.5 w-2.5 shrink-0 text-[#38bdf8]" />
                      <span className="truncate">{REALISM_SPOTS[k].name}</span>
                    </button>
                  ))}
                  {(Object.keys(INDIA_SPOTS) as IndiaSpotKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        getEngine()?.visitIndiaSpot?.(k);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer items-center gap-1 truncate rounded border border-white/12 bg-white/5 px-2 py-1 text-left text-[9.5px] font-semibold text-white/90 hover:bg-white/15"
                    >
                      <MapPin className="h-2.5 w-2.5 shrink-0 text-[#f97316]" />
                      <span className="truncate">{INDIA_SPOTS[k].name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: 3D Bharat Mela Jhula Park */}
          {tab === 'mela' && (
            <div className="space-y-2 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  getEngine()?.visitMelaPark?.();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#ec4899] to-[#f59e0b] py-2 font-extrabold text-[#120b1a] hover:brightness-110"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Enter Bharat Mela Jhula Park</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['ferris', 'Ferris Wheel'],
                    ['pirate', 'Pirate Ship'],
                    ['breakdance', 'Break Dance'],
                    ['coaster', 'Roller Coaster'],
                    ['carousel', 'Carousel'],
                    ['droptower', 'Drop Tower'],
                  ] as Array<[MelaRideId, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      getEngine()?.setMelaRide?.(mela?.activeRide === id ? null : id);
                      setOpen(false);
                    }}
                    className={`cursor-pointer rounded-md border py-1.5 font-bold ${
                      mela?.activeRide === id
                        ? 'border-[#fde047] bg-[#f59e0b]/25 text-[#fde68a]'
                        : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                    }`}
                  >
                    {mela?.activeRide === id ? `Exit ${label}` : `Ride ${label}`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => getEngine()?.cycleMelaSpeed?.()}
                  className="cursor-pointer rounded-md border border-[#22d3ee]/45 bg-[#0b2330] py-1.5 font-bold text-[#67e8f9] uppercase"
                >
                  {mela?.speedMode ?? 'normal'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.popMelaBalloon?.()}
                  className="cursor-pointer rounded-md border border-[#f43f5e]/50 bg-[#2c0b16] py-1.5 font-bold text-[#fda4af]"
                >
                  Pop ({mela?.balloonsPopped ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.triggerMelaBounce?.()}
                  className="cursor-pointer rounded-md border border-[#34d399]/50 bg-[#0b291e] py-1.5 font-bold text-[#6ee7b7]"
                >
                  Bounce!
                </button>
              </div>
            </div>
          )}

          {/* Tab 5: Trophies & Rank Progress */}
          {tab === 'trophies' && (
            <div className="space-y-2.5 text-[11px]">
              <div className="rounded-xl border border-[#f5b851]/45 bg-[#1e1508] p-3 text-center">
                <div className="text-[9.5px] font-bold tracking-widest text-[#fde68a] uppercase">
                  Current Rank
                </div>
                <div className="font-display mt-0.5 text-base font-extrabold text-white">
                  {state?.rankTitle ?? 'Rookie Contender'}
                </div>
                <div className="mt-1 text-[10px] text-white/75">
                  {state?.trophiesWon ?? 0} / {state?.totalTrophies ?? 13} Trophies Unlocked
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <div className="font-mono text-sm font-extrabold text-[#22d3ee]">
                    {state?.asiaPoints ?? 0}
                  </div>
                  <div className="text-[9px] text-white/60 uppercase">Asia Pts</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <div className="font-mono text-sm font-extrabold text-[#f97316]">
                    {state?.gymWins ?? 0}
                  </div>
                  <div className="text-[9px] text-white/60 uppercase">Gym Wins</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <div className="font-mono text-sm font-extrabold text-[#34d399]">
                    ₹{(state?.totalPrizeCash ?? 0).toLocaleString()}
                  </div>
                  <div className="text-[9px] text-white/60 uppercase">Prizes</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
