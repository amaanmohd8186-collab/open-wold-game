import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Car,
  CloudLightning,
  Film,
  Flag,
  Flame,
  Sparkles,
  TrafficCone,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type { LeonidaEngine } from '../game/engine';
import {
  BHARAT_BUSINESSES,
  BHARAT_RIMS,
  BHARAT_WRAPS,
  type ProPackUiState,
} from '../game/bharatUpgradesSystem';
import type { ActionWeatherUiState } from '../game/bharatActionAndWeatherPack';
import type { DesiEmoteId, Ultra3DUiState } from '../game/ultra3DAnimations';
import { Eye, Mountain, Shield, Truck } from 'lucide-react';

interface BharatProPackHUDProps {
  visible: boolean;
  getEngine: () => LeonidaEngine | null;
}

type DrawerTab = 'tune' | 'business' | 'race' | 'fx' | 'ultra';

export function BharatProPackHUD({ visible, getEngine }: BharatProPackHUDProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>('tune');
  const [state, setState] = useState<ProPackUiState | null>(null);
  const [ultra, setUltra] = useState<Ultra3DUiState | null>(null);
  const [actionState, setActionState] = useState<ActionWeatherUiState | null>(null);
  const [plateDraft, setPlateDraft] = useState('MH 01 VI 2026');
  const prevRef = useRef({ pro: '', ultra: '', action: '' });

  useEffect(() => {
    const onToggle = () => {
      setOpen((prev) => {
        if (!prev && state?.plateText) setPlateDraft(state.plateText);
        return !prev;
      });
    };
    window.addEventListener('bharat:toggle_pro_pack', onToggle);
    return () => window.removeEventListener('bharat:toggle_pro_pack', onToggle);
  }, [state?.plateText]);

  useEffect(() => {
    if (!visible) return;
    const poll = () => {
      const eng = getEngine();
      if (!eng) return;
      const next = eng.getProPackState?.() ?? null;
      if (next) {
        const s = JSON.stringify(next);
        if (s !== prevRef.current.pro) {
          prevRef.current.pro = s;
          setState(next);
        }
      }
      const uNext = eng.getUltra3DState?.() ?? null;
      if (uNext) {
        const s = JSON.stringify(uNext);
        if (s !== prevRef.current.ultra) {
          prevRef.current.ultra = s;
          setUltra(uNext);
        }
      }
      const aNext = eng.getActionWeatherState?.() ?? null;
      if (aNext) {
        const s = JSON.stringify(aNext);
        if (s !== prevRef.current.action) {
          prevRef.current.action = s;
          setActionState(aNext);
        }
      }
    };
    poll();
    const id = window.setInterval(poll, open ? 200 : 380);
    return () => window.clearInterval(id);
  }, [visible, open, getEngine]);

  if (!visible) return null;

  const sigColor =
    state?.currentSignalPhase === 'RED'
      ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
      : state?.currentSignalPhase === 'YELLOW'
        ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
        : 'bg-emerald-400 shadow-[0_0_8px_#34d399]';

  return (
    <>
      {/* Animated Radial Nitro Speed-Lines Overlay */}
      {ultra && ultra.speedLinesIntensity > 0.05 && (
        <div
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden transition-opacity duration-150"
          style={{
            opacity: Math.min(0.85, ultra.speedLinesIntensity),
            background:
              'repeating-conic-gradient(from 0deg at 50% 50%, rgba(34,211,238,0.22) 0deg 1.4deg, transparent 1.4deg 11deg)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.95) 84%)',
            maskImage:
              'radial-gradient(circle at 50% 50%, transparent 46%, rgba(0,0,0,0.95) 84%)',
          }}
        />
      )}

      {/* Cinematic Hindi Voice Cutscene Letterbox Bars + Subtitle */}
      {state?.cutsceneActive && (
        <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between">
          <div className="h-[11vh] w-full bg-black/92 transition-all duration-500" />
          <div className="flex flex-col items-center bg-black/92 px-6 py-4 text-center">
            <span className="font-display text-[11px] font-bold tracking-[0.22em] text-[#f5b851] uppercase">
              {state.cutsceneTitle}
            </span>
            <p className="mt-1 max-w-xl text-sm font-medium text-white/95 sm:text-base">
              {state.cutsceneSubtitle}
            </p>
            <button
              type="button"
              onClick={() => getEngine()?.stopProCutscene()}
              className="pointer-events-auto mt-2 cursor-pointer rounded-md border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-wider text-white/85 uppercase hover:bg-white/20"
            >
              Skip Cutscene
            </button>
          </div>
        </div>
      )}

      {/* Animated Race Timer Pill */}
      {state?.raceActive && (
        <div className="pointer-events-none fixed top-[74px] left-1/2 z-30 -translate-x-1/2 animate-pulse rounded-xl border border-[#22d3ee]/70 bg-[#08121f]/90 px-4 py-1.5 shadow-[0_0_24px_rgba(34,211,238,0.35)]">
          <div className="flex items-center gap-3 text-xs font-bold tracking-wider text-white">
            <span className="text-[#22d3ee]">NH-48 RACE</span>
            <span className="font-mono text-[#f5b851]">{state.raceElapsedSec.toFixed(1)}s</span>
            <span className="text-white/80">
              Gate {Math.min(state.raceCheckpoint + 1, state.raceTotalCheckpoints)}/{state.raceTotalCheckpoints}
            </span>
          </div>
        </div>
      )}

      {/* Ghat / Ocean Ghost Time-Trial Pill */}
      {actionState?.ghostTrialActive && (
        <div className="pointer-events-auto fixed top-[74px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-cyan-400/75 bg-[#071520]/94 px-3 py-1 text-[11px] font-bold text-white shadow-lg">
          <span className="text-cyan-300 uppercase">
            {actionState.ghostTrackId === 'ghat' ? 'GHAT GHOST' : 'OCEAN GHOST'}
          </span>
          <span className="font-mono text-amber-300">{actionState.ghostElapsedSec.toFixed(1)}s</span>
          <span className="text-white/80">
            Gate {Math.min(actionState.ghostCheckpoint + 1, actionState.ghostTotalCheckpoints)}/{actionState.ghostTotalCheckpoints}
          </span>
          <button
            type="button"
            onClick={() => getEngine()?.stopGhostTrial()}
            className="cursor-pointer rounded bg-rose-500/85 px-1.5 py-0.5 text-[9px] font-black text-white hover:bg-rose-500"
          >
            Stop
          </button>
        </div>
      )}

      {/* Active Vision Optics Badge */}
      {actionState && actionState.visionMode !== 'normal' && (
        <button
          type="button"
          onClick={() => getEngine()?.cycleVisionMode()}
          className="pointer-events-auto fixed top-[106px] right-3 z-20 flex cursor-pointer items-center gap-1 rounded-full border border-emerald-400/60 bg-[#061412]/90 px-2.5 py-0.5 text-[9.5px] font-black text-emerald-300 shadow"
        >
          <Eye className="h-3 w-3" />
          <span>{actionState.visionMode === 'night_vision' ? 'NIGHT VISION' : 'THERMAL FLIR'}</span>
        </button>
      )}

      {/* Floating Stunt Combo / Business Income Pop */}
      {(state?.stuntComboText || state?.lastIncomeToast || actionState?.lastStuntLabel) && (
        <div className="pointer-events-none fixed top-[118px] left-1/2 z-30 -translate-x-1/2 rounded-lg border border-[#f5b851]/80 bg-[#141008]/92 px-3.5 py-1.5 text-center shadow-[0_0_20px_rgba(245,184,81,0.45)] transition-transform duration-300">
          {(actionState?.lastStuntLabel || state?.stuntComboText) && (
            <div className="font-display text-xs font-extrabold tracking-wide text-[#fde68a]">
              {actionState?.lastStuntLabel ?? state?.stuntComboText}
              {actionState && (
                <div className="mt-1 rounded-xl border border-amber-400/45 bg-amber-950/25 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-200">
                      Empire Tier Lv.{actionState.empireLevel}/5
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-300">
                      +₹{actionState.empireLevel * 250}/12s
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={actionState.empireLevel >= 5}
                      onClick={() => getEngine()?.upgradeEmpireTier()}
                      className={`cursor-pointer rounded-md py-1.5 text-[10px] font-extrabold ${
                        actionState.empireLevel >= 5
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-400 text-[#0e0a04] hover:brightness-110'
                      }`}
                    >
                      {actionState.empireLevel >= 5
                        ? 'Kingpin Maxed'
                        : `Upgrade ($${actionState.empireUpgradeCost})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => getEngine()?.toggleEmpireBodyguard()}
                      className={`flex cursor-pointer items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] font-extrabold ${
                        actionState.bodyguardActive
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                          : 'border-white/20 bg-white/10 text-white'
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      <span>{actionState.bodyguardActive ? 'Guard ON' : 'Bodyguard'}</span>
                    </button>
                  </div>
                </div>
              )}
              {/* Ghat & Ocean Ghost Replay Time-Trial + Cash Convoy Hijack */}
              {actionState && (
                <div className="space-y-1.5 rounded-xl border border-cyan-400/35 bg-cyan-950/25 p-2">
                  <div className="text-[9.5px] font-bold tracking-wider text-cyan-200 uppercase">
                    Ghost Replay Time-Trials &amp; Convoy
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        getEngine()?.startGhatOrOceanGhostTrial('ghat', true);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer flex-col items-start rounded-lg bg-[#0d2233] px-2.5 py-1.5 text-left hover:bg-[#13324b]"
                    >
                      <span className="flex items-center gap-1 font-extrabold text-cyan-200">
                        <Mountain className="h-3 w-3" /> Ghats Sprint
                      </span>
                      <span className="font-mono text-[9px] text-amber-300">
                        PB: {actionState.ghostBestSec.ghat ? `${actionState.ghostBestSec.ghat}s` : 'Ghost Ready'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        getEngine()?.startGhatOrOceanGhostTrial('ocean', true);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer flex-col items-start rounded-lg bg-[#0d2233] px-2.5 py-1.5 text-left hover:bg-[#13324b]"
                    >
                      <span className="flex items-center gap-1 font-extrabold text-cyan-200">
                        <Flag className="h-3 w-3" /> Ocean Ghost
                      </span>
                      <span className="font-mono text-[9px] text-amber-300">
                        PB: {actionState.ghostBestSec.ocean ? `${actionState.ghostBestSec.ocean}s` : 'Ghost Ready'}
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      getEngine()?.trackCashConvoy();
                      setOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-amber-400/50 bg-[#231808] px-2.5 py-1.5 text-[10px] font-extrabold text-amber-200 hover:bg-[#33220b]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-amber-400" />
                      {actionState.convoyCrateReady ? 'Loot Cash Crate Now!' : 'Track Cash Convoy'}
                    </span>
                    <span className="font-mono text-[9.5px] text-emerald-300">
                      {actionState.convoyActive
                        ? `${actionState.convoyDistM}m · ${actionState.convoyHpPct}%`
                        : actionState.convoyCrateReady
                          ? 'CRATE'
                          : 'RESPAWNING'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
          {state?.lastIncomeToast && (
            <div className="text-[11px] font-bold text-[#34d399]">{state.lastIncomeToast}</div>
          )}
        </div>
      )}

      {/* Animated Glassmorphic Pro Pack Drawer (opened from sleek bottom dock) */}
      {open && (
        <div className="fixed bottom-12 right-3 z-40 max-h-[78vh] w-[300px] max-w-[92vw] overflow-y-auto rounded-2xl border border-[#f5b851]/45 bg-[#09111f]/96 p-3 text-white shadow-[0_20px_50px_rgba(0,0,0,0.85)] sm:right-5 sm:w-[324px]">
          <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#f5b851]" />
              <span className="font-display text-xs font-extrabold tracking-wider text-[#fde68a] uppercase">
                Bharat Pro Pack
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close Pro Pack"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 5 Tabs */}
          <div className="mb-3 grid grid-cols-5 gap-1 rounded-lg bg-white/5 p-1 text-[9.5px] font-bold">
            {(
              [
                ['tune', 'Tune', Car],
                ['business', 'Biz', Building2],
                ['race', 'Race', Flag],
                ['fx', 'FX', CloudLightning],
                ['ultra', 'Ultra', Wind],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex cursor-pointer items-center justify-center gap-0.5 rounded-md py-1.5 transition-all ${
                  tab === id
                    ? 'bg-[#f5b851] text-[#0b101b] shadow-sm'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Car Wrap, Alloy Rims & Custom HSRP Plate */}
          {tab === 'tune' && (
            <div className="space-y-2.5 text-[11px]">
              <div>
                <div className="mb-1 text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  Custom HSRP Number Plate
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    maxLength={14}
                    value={plateDraft}
                    onChange={(e) => setPlateDraft(e.target.value.toUpperCase())}
                    placeholder="MH 01 VI 2026"
                    className="flex-1 rounded-md border border-white/20 bg-white/10 px-2 py-1 font-mono text-[11px] font-bold text-white outline-none focus:border-[#22d3ee]"
                  />
                  <button
                    type="button"
                    onClick={() => getEngine()?.setCustomPlate(plateDraft)}
                    className="cursor-pointer rounded-md bg-[#22d3ee] px-2.5 py-1 text-[10px] font-extrabold text-[#06111c] hover:brightness-110"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1 text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  Car Paint Wrap
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {BHARAT_WRAPS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => getEngine()?.applyProWrap(w.hex)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-1.5 py-1 text-[9.5px] font-semibold transition-all ${
                        state?.wrapHex === w.hex
                          ? 'border-[#f5b851] bg-white/15'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <span className="h-3 w-3 shrink-0 rounded-full border border-white/30" style={{ background: w.hex }} />
                      <span className="truncate">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  Alloy Rim Finish
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BHARAT_RIMS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => getEngine()?.applyProRim(r.hex)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-semibold transition-all ${
                        state?.rimHex === r.hex
                          ? 'border-[#22d3ee] bg-white/15'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.hex }} />
                      <span>{r.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Indian Businesses & Passive ₹ Income */}
          {tab === 'business' && (
            <div className="space-y-1.5 text-[10.5px]">
              <div className="flex items-center justify-between text-[9.5px] text-white/60">
                <span>Passive Income Every 10s</span>
                <span className="font-mono font-bold text-[#34d399]">
                  Earned ₹{(state?.totalPassiveEarned ?? 0).toLocaleString()}
                </span>
              </div>
              {BHARAT_BUSINESSES.map((b) => {
                const owned = state?.ownedBusinessIds.includes(b.id) ?? false;
                return (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-white">{b.name}</div>
                      <div className="text-[9.5px] text-[#fde68a]">
                        +₹{b.incomePerTick}/10s · {b.hindiTag}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={owned}
                      onClick={() => getEngine()?.buyProBusiness(b.id)}
                      className={`shrink-0 rounded-md px-2.5 py-1 text-[10px] font-extrabold transition-all ${
                        owned
                          ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                          : 'cursor-pointer bg-[#f5b851] text-[#0c111b] hover:brightness-110'
                      }`}
                    >
                      {owned ? 'Owned' : `₹${b.price}`}
                    </button>
                  </div>
                );
              })}
              {actionState && (
                <div className="mt-1 rounded-xl border border-amber-400/45 bg-amber-950/25 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-200">
                      Empire Tier Lv.{actionState.empireLevel}/5
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-300">
                      +₹{actionState.empireLevel * 250}/12s
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={actionState.empireLevel >= 5}
                      onClick={() => getEngine()?.upgradeEmpireTier()}
                      className={`cursor-pointer rounded-md py-1.5 text-[10px] font-extrabold ${
                        actionState.empireLevel >= 5
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-400 text-[#0e0a04] hover:brightness-110'
                      }`}
                    >
                      {actionState.empireLevel >= 5
                        ? 'Kingpin Maxed'
                        : `Upgrade ($${actionState.empireUpgradeCost})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => getEngine()?.toggleEmpireBodyguard()}
                      className={`flex cursor-pointer items-center justify-center gap-1 rounded-md border py-1.5 text-[10px] font-extrabold ${
                        actionState.bodyguardActive
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                          : 'border-white/20 bg-white/10 text-white'
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      <span>{actionState.bodyguardActive ? 'Guard ON' : 'Bodyguard'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Street Race, Ghost Car, Crew Convoy & Leaderboard */}
          {tab === 'race' && (
            <div className="space-y-2 text-[10.5px]">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    state?.raceActive
                      ? getEngine()?.stopProStreetRace()
                      : getEngine()?.startProStreetRace()
                  }
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-2 font-extrabold transition-all ${
                    state?.raceActive
                      ? 'bg-rose-500 text-white'
                      : 'bg-[#22d3ee] text-[#04121d] hover:brightness-110'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{state?.raceActive ? 'Stop Race' : 'Start NH-48 Race'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleProConvoy()}
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border py-2 font-bold transition-all ${
                    state?.convoyActive
                      ? 'border-[#f5b851] bg-[#f5b851]/20 text-[#fde68a]'
                      : 'border-white/20 bg-white/5 text-white hover:bg-white/10'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>{state?.convoyActive ? 'Convoy ON' : 'Crew Convoy'}</span>
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                <span className="text-white/70">Stunt Jump Score</span>
                <span className="font-mono font-bold text-[#fde68a]">{state?.stuntScore ?? 0} PTS</span>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  <span>Top Race Times</span>
                  <span>{state?.ghostAvailable ? 'Ghost Ready' : 'No Ghost Yet'}</span>
                </div>
                {(!state || state.leaderboard.length === 0) ? (
                  <div className="rounded-lg bg-white/5 px-2.5 py-2 text-[10px] text-white/55">
                    Finish a race to record your time &amp; cyan Ghost car!
                  </div>
                ) : (
                  <div className="space-y-1">
                    {state.leaderboard.slice(0, 3).map((entry, idx) => (
                      <div
                        key={`${entry.timeSec}-${idx}`}
                        className="flex items-center justify-between rounded-md bg-white/5 px-2.5 py-1 text-[10px]"
                      >
                        <span className="font-bold text-[#22d3ee]">#{idx + 1} {entry.plate}</span>
                        <span className="font-mono font-bold text-white">{entry.timeSec}s</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* Ghat & Ocean Ghost Replay Time-Trial + Cash Convoy Hijack */}
              {actionState && (
                <div className="space-y-1.5 rounded-xl border border-cyan-400/35 bg-cyan-950/25 p-2">
                  <div className="text-[9.5px] font-bold tracking-wider text-cyan-200 uppercase">
                    Ghost Replay Time-Trials &amp; Convoy
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        getEngine()?.startGhatOrOceanGhostTrial('ghat', true);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer flex-col items-start rounded-lg bg-[#0d2233] px-2.5 py-1.5 text-left hover:bg-[#13324b]"
                    >
                      <span className="flex items-center gap-1 font-extrabold text-cyan-200">
                        <Mountain className="h-3 w-3" /> Ghats Sprint
                      </span>
                      <span className="font-mono text-[9px] text-amber-300">
                        PB: {actionState.ghostBestSec.ghat ? `${actionState.ghostBestSec.ghat}s` : 'Ghost Ready'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        getEngine()?.startGhatOrOceanGhostTrial('ocean', true);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer flex-col items-start rounded-lg bg-[#0d2233] px-2.5 py-1.5 text-left hover:bg-[#13324b]"
                    >
                      <span className="flex items-center gap-1 font-extrabold text-cyan-200">
                        <Flag className="h-3 w-3" /> Ocean Ghost
                      </span>
                      <span className="font-mono text-[9px] text-amber-300">
                        PB: {actionState.ghostBestSec.ocean ? `${actionState.ghostBestSec.ocean}s` : 'Ghost Ready'}
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      getEngine()?.trackCashConvoy();
                      setOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-amber-400/50 bg-[#231808] px-2.5 py-1.5 text-[10px] font-extrabold text-amber-200 hover:bg-[#33220b]"
                  >
                    <span className="flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-amber-400" />
                      {actionState.convoyCrateReady ? 'Loot Cash Crate Now!' : 'Track Cash Convoy'}
                    </span>
                    <span className="font-mono text-[9.5px] text-emerald-300">
                      {actionState.convoyActive
                        ? `${actionState.convoyDistM}m · ${actionState.convoyHpPct}%`
                        : actionState.convoyCrateReady
                          ? 'CRATE'
                          : 'RESPAWNING'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Monsoon Storm Lightning, Signals & Hindi Cutscenes */}
          {tab === 'fx' && (
            <div className="space-y-2 text-[10.5px]">
              <button
                type="button"
                onClick={() => getEngine()?.triggerProMonsoonLightning()}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#38bdf8]/60 bg-[#0c263b] py-2 font-bold text-[#7dd3fc] transition-all hover:bg-[#123654]"
              >
                <CloudLightning className="h-4 w-4" />
                <span>Monsoon Storm &amp; Lightning</span>
              </button>
              <button
                type="button"
                onClick={() => getEngine()?.toggleProTrafficSignals()}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-bold text-white transition-all hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <TrafficCone className="h-4 w-4 text-[#f5b851]" />
                  Smart Traffic Signals
                </span>
                <span className="flex items-center gap-1.5 text-[10px]">
                  <span className={`h-2.5 w-2.5 rounded-full ${sigColor}`} />
                  {state?.trafficSignalsActive ? state.currentSignalPhase : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => getEngine()?.cycleVisionMode()}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-emerald-400/45 bg-[#08221d] px-3 py-2 font-bold text-emerald-200 transition-all hover:bg-[#0d332b]"
              >
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-emerald-300" />
                  <span>Camera Vision Optics</span>
                </span>
                <span className="font-mono text-[10px] uppercase text-cyan-200">
                  {actionState?.visionMode === 'night_vision'
                    ? 'NIGHT VISION'
                    : actionState?.visionMode === 'thermal'
                      ? 'THERMAL'
                      : 'NORMAL'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => getEngine()?.cycleVisionMode()}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-emerald-400/45 bg-[#08221d] px-3 py-2 font-bold text-emerald-200 transition-all hover:bg-[#0d332b]"
              >
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-emerald-300" />
                  <span>Camera Vision Optics</span>
                </span>
                <span className="font-mono text-[10px] uppercase text-cyan-200">
                  {actionState?.visionMode === 'night_vision'
                    ? 'NIGHT VISION'
                    : actionState?.visionMode === 'thermal'
                      ? 'THERMAL'
                      : 'NORMAL'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  getEngine()?.playProHindiCutscene();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f97316] to-[#f5b851] py-2 font-extrabold text-[#120d05] shadow-md transition-all hover:brightness-110"
              >
                <Film className="h-4 w-4" />
                <span>Play Hindi Voice Cutscene</span>
              </button>
            </div>
          )}

          {/* Tab 5: Ultra 3D Code Animations & Desi Hero Emotes */}
          {tab === 'ultra' && (
            <div className="space-y-2 text-[10px]">
              <div>
                <div className="mb-1 text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  Desi Hero Emotes (Procedural 3D)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['namaste', 'Namaste'],
                      ['bhangra', 'Bhangra'],
                      ['salute', 'Salute'],
                      ['selfie', 'Selfie'],
                    ] as Array<[DesiEmoteId, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => getEngine()?.triggerUltraEmote(id)}
                      className={`cursor-pointer rounded-md border py-1.5 font-bold transition-all ${
                        ultra?.activeEmote === id
                          ? 'border-[#22d3ee] bg-[#22d3ee]/25 text-[#67e8f9]'
                          : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => getEngine()?.triggerUltraPataka()}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#f97316] to-[#ef4444] py-2 font-extrabold text-white shadow-md transition-all hover:brightness-110"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Pataka Backfire + Shockwave ({ultra?.patakaCount ?? 0})</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleUltraFireworks()}
                  className={`cursor-pointer rounded-md border py-1.5 font-bold ${
                    ultra?.fireworksActive
                      ? 'border-[#f5b851] bg-[#f5b851]/20 text-[#fde68a]'
                      : 'border-white/15 bg-white/5 text-white/75'
                  }`}
                >
                  Fireworks: {ultra?.fireworksActive ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleUltraLanterns()}
                  className={`cursor-pointer rounded-md border py-1.5 font-bold ${
                    ultra?.lanternsActive
                      ? 'border-[#f97316] bg-[#f97316]/20 text-[#fdba74]'
                      : 'border-white/15 bg-white/5 text-white/75'
                  }`}
                >
                  Lanterns: {ultra?.lanternsActive ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleUltraSnow()}
                  className={`cursor-pointer rounded-md border py-1.5 font-bold ${
                    ultra?.snowActive
                      ? 'border-[#7dd3fc] bg-[#0ea5e9]/20 text-[#bae6fd]'
                      : 'border-white/15 bg-white/5 text-white/75'
                  }`}
                >
                  3D Snow: {ultra?.snowActive ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => getEngine()?.toggleUltraBirds()}
                  className={`cursor-pointer rounded-md border py-1.5 font-bold ${
                    ultra?.birdsEnabled
                      ? 'border-[#34d399] bg-[#10b981]/20 text-[#6ee7b7]'
                      : 'border-white/15 bg-white/5 text-white/75'
                  }`}
                >
                  Birds: {ultra?.birdsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => getEngine()?.toggleUltraOcean()}
                className={`w-full cursor-pointer rounded-md border py-1.5 font-bold ${
                  ultra?.oceanWavesEnabled
                    ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#67e8f9]'
                    : 'border-white/15 bg-white/5 text-white/75'
                }`}
              >
                GLSL Ocean Waves: {ultra?.oceanWavesEnabled ? 'ON' : 'OFF'}
              </button>

              <div className="border-t border-white/10 pt-2">
                <div className="mb-1 text-[9.5px] font-bold tracking-wider text-white/55 uppercase">
                  Visit New 3D Shader Zones
                </div>
                <button
                  type="button"
                  onClick={() => {
                    getEngine()?.visitLanternSouk();
                    setOpen(false);
                  }}
                  className="w-full cursor-pointer rounded-md border border-[#f5b851]/60 bg-[#2a1d0c] py-1.5 font-bold text-[#fde68a] hover:bg-[#3a2810]"
                >
                  Lantern Souk
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
