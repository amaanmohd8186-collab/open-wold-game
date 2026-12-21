import { useEffect, useState } from 'react';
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
  TrainFront,
  Trophy,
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
  REALISM_SPOTS,
  type RealismSpotKey,
  type RealismUpgradeUiState,
} from '../game/realIndiaRealismPack';

interface AsiaGymHUDProps {
  visible: boolean;
  getEngine: () => LeonidaEngine | null;
}

type PanelTab = 'gym' | 'asia' | 'isro' | 'mela' | 'india' | 'trophies';

export function AsiaGymHUD({ visible, getEngine }: AsiaGymHUDProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>('india');
  const [difficulty, setDifficulty] = useState<GymDifficulty>('pehalwan');
  const [state, setState] = useState<AsiaGymUiState | null>(null);
  const [isro, setIsro] = useState<ISROOfficeUiState | null>(null);
  const [mela, setMela] = useState<MelaParkUiState | null>(null);
  const [india, setIndia] = useState<RealIndiaUiState | null>(null);
  const [realism, setRealism] = useState<RealismUpgradeUiState | null>(null);

  useEffect(() => {
    if (!visible) return;
    const id = window.setInterval(() => {
      const eng = getEngine();
      const next = eng?.getAsiaGymState?.() ?? null;
      if (next) setState(next);
      const nextIsro = eng?.getIsroOfficeState?.() ?? null;
      if (nextIsro) setIsro(nextIsro);
      const nextMela = eng?.getMelaParkState?.() ?? null;
      if (nextMela) setMela(nextMela);
      const nextIndia = eng?.getRealIndiaState?.() ?? null;
      if (nextIndia) setIndia(nextIndia);
      const nextRealism = eng?.getRealismPackState?.() ?? null;
      if (nextRealism) setRealism(nextRealism);
    }, 80);
    return () => window.clearInterval(id);
  }, [visible, getEngine]);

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

      {/* Active Elevated Bharat Metro POV Bar */}
      {realism?.isRidingMetro && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#38bdf8]/80 bg-[#081524]/95 px-4 py-2 text-xs font-bold text-white shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
          <TrainFront className="h-4 w-4 text-[#38bdf8]" />
          <span className="text-[#fde68a]">Bharat Metro: {realism.currentMetroStation}</span>
          <button
            type="button"
            onClick={() => getEngine()?.toggleBharatMetroRide?.()}
            className="cursor-pointer rounded bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-400"
          >
            Exit Metro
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

          {/* 6 Clean Tabs */}
          <div className="mb-2.5 grid grid-cols-6 gap-0.5 rounded-lg bg-white/5 p-1 text-[8.5px] font-bold">
            {(
              [
                ['india', 'India', Car],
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
