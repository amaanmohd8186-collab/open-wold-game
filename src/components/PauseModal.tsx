import React from 'react';
import { Save, SlidersHorizontal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GraphicsQuality, HudSnapshot } from '../game/types';
import { CHAPTER_MISSIONS } from '../game/world';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onReturnTitle: () => void;
  onSaveGame: () => void;
  onSetGraphicsQuality: (q: GraphicsQuality) => void;
  onSetMasterVolume: (vol: number) => void;
  onToggleMute: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  hud,
  onResume,
  onReturnTitle,
  onSaveGame,
  onSetGraphicsQuality,
  onSetMasterVolume,
  onToggleMute,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/84 p-5">
      <div className="w-full max-w-md rounded-2xl border border-[#f43f5e]/45 bg-[#111827] p-6 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#22d3ee] uppercase">
            Paused · {hud.district}
          </div>
          <span className="rounded bg-[#1e293b] px-2 py-0.5 text-[10px] font-bold text-[#fbbf24] uppercase">
            {hud.gameMode === 'sandbox' ? 'Sandbox' : 'Story'}
          </span>
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
          Leonida VI — Vice City
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-3 border-y border-white/10 py-3.5 text-center">
          <div>
            <div className="font-mono-num text-lg font-bold text-[#34d399]">
              ${hud.cash.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Cash</div>
          </div>
          <div>
            <div className="font-mono-num text-lg font-bold text-[#f8fafc]">
              {hud.completedChapters.length}/{CHAPTER_MISSIONS.length}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Missions · {hud.kills} KO</div>
          </div>
          <div>
            <div className="font-mono-num text-lg font-bold text-[#fb7185]">
              {hud.stashesCollected}/{hud.totalStashes} · {hud.uniqueStuntsCompleted}/{hud.totalUniqueStunts}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Tikis · Stunts</div>
          </div>
        </div>

        {/* Graphics Quality & Volume Settings */}
        <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#0b101a] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1]">
              <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>Graphics Quality</span>
            </span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'ultra_8k', label: '8K ULTRA' },
                  { id: 'high', label: '4K HIGH' },
                  { id: 'low', label: 'LOW' },
                ] as const
              ).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSetGraphicsQuality(q.id)}
                  className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold uppercase whitespace-nowrap ${
                    hud.graphicsQuality === q.id
                      ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                      : 'border-white/12 bg-[#141c2b] text-[#94a3b8]'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#141c2b] text-[#22d3ee]"
            >
              {hud.muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#22d3ee]" />
              )}
            </button>
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#cbd5e1]">
                <span className="flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3 text-[#22d3ee]" />
                  Master Volume
                </span>
                <span className="font-mono-num text-[#22d3ee]">
                  {hud.muted ? 'MUTED' : `${Math.round(hud.masterVolume * 100)}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(hud.masterVolume * 100)}
                onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[#f43f5e]"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1 text-[11px] text-[#cbd5e1]/85 md:hidden">
          <div>Stick — Walk, Sprint, or Steer · Aim / Scope &amp; Fire</div>
          <div>Roll / Crouch · Partner Follow/Hold · Bag Items</div>
        </div>

        <div className="mt-4 hidden space-y-1 text-[11px] text-[#cbd5e1]/85 md:block">
          <div>WASD Move/Drive · LMB Fire · RMB Aim &amp; Sniper Scope · Drive-By in Car</div>
          <div>1–= All 12 Weapons · R Reload · Y/U/I/O/K Bag Items · E Shop/Interior</div>
          <div>X Crouch · V Dodge Roll · G Partner Follow/Hold · F Ride · Tab Switch</div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[46px] flex-1 cursor-pointer rounded-xl bg-[#f43f5e] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap hover:bg-[#fb7185]"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onSaveGame}
            className="flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#10b981]/50 bg-[#10b981]/15 px-3.5 py-2 text-xs font-bold text-[#6ee7b7] whitespace-nowrap hover:bg-[#10b981]/25"
          >
            <Save className="h-4 w-4" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[46px] cursor-pointer rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-[#f8fafc] whitespace-nowrap hover:bg-white/5"
          >
            Lobby
          </button>
        </div>
      </div>
    </div>
  );
};
