import { CheckCircle2, Flame, Trophy, X } from 'lucide-react';
import type { DailyMissionItem, DailyMissionsState } from '../game/dailyMissionsPack';

interface DailyMissionsModalProps {
  open: boolean;
  state: DailyMissionsState | null;
  onClaim: (id: DailyMissionItem['id']) => void;
  onClose: () => void;
}

export function DailyMissionsModal({ open, state, onClaim, onClose }: DailyMissionsModalProps) {
  if (!open || !state) return null;

  const doneCount = state.missions.filter((m) => m.claimed).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/75 p-3 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#0c1220] p-4 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <div>
              <h2 className="font-display text-sm font-bold tracking-wider uppercase">
                Daily Challenges
              </h2>
              <p className="text-[11px] text-slate-400">
                {doneCount}/3 Claimed · All 3 = +$5,000+ Jackpot
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-orange-400/40 bg-orange-500/15 px-2 py-1 text-[10px] font-bold text-orange-200">
              <Flame className="h-3 w-3" />
              <span>{state.streak}d Streak</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close daily missions"
              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-2.5">
          {state.missions.map((m) => {
            const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
            const ready = !m.claimed && m.progress >= m.target;
            return (
              <div
                key={m.id}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">{m.title}</div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {Math.floor(m.progress)} / {m.target} {m.unit}
                    </div>
                  </div>
                  {m.claimed ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Claimed
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => onClaim(m.id)}
                      className="cursor-pointer rounded-lg border border-amber-300 bg-amber-500/25 px-2.5 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-500/40"
                    >
                      Claim +${m.reward.toLocaleString()}
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] font-semibold text-amber-200">
                      +${m.reward.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all ${
                      m.claimed || ready ? 'bg-emerald-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
