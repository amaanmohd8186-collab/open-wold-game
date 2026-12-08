import React from 'react';
import { HudSnapshot } from '../game/types';
import { FINALE_CHOICES } from '../game/world';

interface FinaleModalProps {
  hud: HudSnapshot;
  onSelectChoice: (choiceId: 'empire' | 'family') => void;
  onContinueFreeRoam: () => void;
}

export const FinaleModal: React.FC<FinaleModalProps> = ({
  hud,
  onSelectChoice,
  onContinueFreeRoam,
}) => {
  if (hud.phase === 'ending' && hud.selectedEnding) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/88 p-5">
        <div className="w-full max-w-lg rounded-2xl border border-[#22d3ee]/50 bg-[#111827] p-6 shadow-2xl sm:p-8">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#22d3ee] uppercase">
            Chapter 5 Finale Complete
          </div>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
            {hud.selectedEnding.endingTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]/90">
            {hud.selectedEnding.endingSummary}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/10 py-4 text-center">
            <div>
              <div className="font-mono-num text-xl font-bold text-[#34d399]">
                ${hud.cash.toLocaleString()}
              </div>
              <div className="text-xs text-[#cbd5e1]/75">Final Cash</div>
            </div>
            <div>
              <div className="font-mono-num text-xl font-bold text-[#fbbf24]">
                {hud.respect}
              </div>
              <div className="text-xs text-[#cbd5e1]/75">Leonida Respect</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueFreeRoam}
            className="mt-6 min-h-[48px] w-full cursor-pointer rounded-xl bg-[#f43f5e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#fb7185]"
          >
            Continue Vice City Free Roam
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/88 p-5">
      <div className="w-full max-w-xl rounded-2xl border border-[#f43f5e]/55 bg-[#111827] p-6 shadow-2xl sm:p-8">
        <div className="text-xs font-semibold tracking-[0.16em] text-[#fb7185] uppercase">
          Chapter 5 · Top of the World, Ma · Pegassi Tower Penthouse
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
          Niko Bellic&apos;s Ultimatum
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]/90">
          You delivered the Coast Guard Marina cargo to Giorgio Gallo&apos;s Pegassi Tower penthouse—only to find Niko Bellic waiting as Gallo&apos;s true boss. How do Jason and Lucia end their story in Leonida?
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {FINALE_CHOICES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectChoice(c.id)}
              className="min-h-[60px] cursor-pointer rounded-xl border border-white/15 bg-[#182235] p-4 text-left transition-colors hover:border-[#22d3ee] hover:bg-[#1d2a40]"
            >
              <div className="font-display text-sm font-bold text-[#f8fafc]">{c.title}</div>
              <div className="mt-0.5 text-xs text-[#22d3ee]">{c.subtitle}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
