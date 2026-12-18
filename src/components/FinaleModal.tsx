import React from 'react';
import { HudSnapshot } from '../game/types';
import { FINALE_CHOICES } from '../game/data';

interface FinaleModalProps {
  hud: HudSnapshot;
  onSelectChoice: (choiceId: 'empire' | 'family' | 'ghost') => void;
  onContinueFreeRoam: () => void;
}

export const FinaleModal: React.FC<FinaleModalProps> = ({
  hud,
  onSelectChoice,
  onContinueFreeRoam,
}) => {
  const honourVal = hud.honour ?? 0;
  const honourTitle = hud.honourTitle ?? 'Grey Operative';

  if (hud.phase === 'ending' && hud.selectedEnding) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/90 p-5">
        <div className="w-full max-w-lg rounded-2xl border border-amber-400/55 bg-[#111827] p-6 shadow-2xl sm:p-8">
          <div className="text-xs font-semibold tracking-[0.16em] text-amber-300 uppercase">
            Operation Trishul · Finale Complete
          </div>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
            {hud.selectedEnding.endingTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]/90">
            {hud.selectedEnding.endingSummary}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/10 py-4 text-center">
            <div>
              <div className="font-mono-num text-lg font-bold text-[#34d399]">
                ${hud.cash.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#cbd5e1]/75">Final Cash</div>
            </div>
            <div>
              <div className="font-mono-num text-lg font-bold text-[#fbbf24]">
                {hud.respect}
              </div>
              <div className="text-[11px] text-[#cbd5e1]/75">Respect</div>
            </div>
            <div>
              <div className="font-mono-num text-lg font-bold text-[#38bdf8]">
                {honourVal >= 0 ? `+${honourVal}` : honourVal}
              </div>
              <div className="text-[11px] text-[#cbd5e1]/75">{honourTitle}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueFreeRoam}
            className="mt-6 min-h-[48px] w-full cursor-pointer rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-[#0b0e17] hover:bg-amber-400"
          >
            Continue Bharat Free Roam
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/90 p-5">
      <div className="w-full max-w-xl rounded-2xl border border-amber-400/55 bg-[#111827] p-6 shadow-2xl sm:p-8">
        <div className="text-xs font-semibold tracking-[0.16em] text-amber-300 uppercase">
          Act V · Chapter 20 · Operation Trishul Finale
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
          Bharat Ka Bhavishya Chuno
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]/90">
          Rudra &ldquo;Kaal&rdquo; Oberoi aur uska Kaal Chakra syndicate khatam ho chuka hai. Major Arjun Rathore aur Agent Kavya Nair ki kahani kaise khatam hogi?
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {FINALE_CHOICES.map((c) => {
            const accent =
              c.id === 'family'
                ? 'hover:border-emerald-400'
                : c.id === 'ghost'
                  ? 'hover:border-cyan-400'
                  : 'hover:border-rose-400';
            const subColor =
              c.id === 'family'
                ? 'text-emerald-300'
                : c.id === 'ghost'
                  ? 'text-cyan-300'
                  : 'text-rose-300';
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectChoice(c.id)}
                className={`min-h-[60px] cursor-pointer rounded-xl border border-white/15 bg-[#182235] p-4 text-left transition-colors hover:bg-[#1d2a40] ${accent}`}
              >
                <div className="font-display text-sm font-bold text-[#f8fafc]">{c.title}</div>
                <div className={`mt-0.5 text-xs ${subColor}`}>{c.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
