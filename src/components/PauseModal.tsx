import React from 'react';
import { HudSnapshot } from '../game/types';
import { CHAPTER_MISSIONS } from '../game/world';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({ hud, onResume, onReturnTitle }) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/84 p-5">
      <div className="w-full max-w-md rounded-2xl border border-[#f43f5e]/45 bg-[#111827] p-6 shadow-2xl sm:p-7">
        <div className="text-xs font-semibold tracking-[0.16em] text-[#22d3ee] uppercase">
          Paused · {hud.district}
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
          Leonida VI — Vice City
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4 text-center">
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
              {hud.stashesCollected}/{hud.totalStashes}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Stashes</div>
          </div>
        </div>

        <div className="mt-5 space-y-1.5 text-xs text-[#cbd5e1]/85 md:hidden">
          <div>Left Stick — Walk, Sprint, or Steer Vehicle</div>
          <div>Fire / Hit &amp; Weapon Toggle — Fight NPCs &amp; Switch Guns</div>
          <div>Bag Button — Use Chai, Lassi, Medkit, Armor &amp; Disguise</div>
        </div>

        <div className="mt-5 hidden space-y-1.5 text-xs text-[#cbd5e1]/85 md:block">
          <div>WASD / Arrows — Move or Drive · Left Click / V — Punch / Shoot</div>
          <div>1–5 Weapons · R Reload · 6–9 Use Bag Items · E Shop / Gym</div>
          <div>F Enter/Exit Ride · Tab Jason/Lucia · Space Drift/Jump · C Camera</div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[48px] flex-1 cursor-pointer rounded-xl bg-[#f43f5e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#fb7185]"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[48px] cursor-pointer rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-[#f8fafc] hover:bg-white/5"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
