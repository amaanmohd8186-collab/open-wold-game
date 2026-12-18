import React, { useState } from 'react';
import { BookOpen, Car, Compass, Crosshair, Gamepad2, Plane, Trophy, X } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface ControlsAndProgressModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  initialTab?: 'progress' | 'controls';
}

const CONTROL_GROUPS: Array<{
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  rows: Array<{ keys: string; desc: string }>;
}> = [
  {
    title: 'On Foot & Parkour',
    icon: Gamepad2,
    rows: [
      { keys: 'W A S D / Arrows', desc: 'Move & steer camera direction' },
      { keys: 'Shift (Hold)', desc: 'Sprint faster' },
      { keys: 'Space', desc: 'Jump / Climb & vault low ledges' },
      { keys: 'C', desc: 'Crouch / Sprint-slide while running' },
      { keys: 'E', desc: 'Interact, salute Amar Jawan Jyoti, ladders, wheels & bells' },
      { keys: 'F', desc: 'Enter or exit nearest vehicle / gondola' },
      { keys: 'Q', desc: 'Take cover behind nearby walls or cars' },
      { keys: 'Tab', desc: 'Open weapon wheel' },
    ],
  },
  {
    title: 'Driving, Bikes & Traffic',
    icon: Car,
    rows: [
      { keys: 'W / S', desc: 'Accelerate, brake & reverse' },
      { keys: 'A / D', desc: 'Steer (bikes lean automatically)' },
      { keys: 'Space', desc: 'Handbrake drift' },
      { keys: 'Shift', desc: 'Nitro boost (when unlocked)' },
      { keys: 'H', desc: 'Horn — nearby AI cars slow & yield right-of-way' },
      { keys: 'Z / X', desc: 'Left / right indicators & hazard' },
      { keys: 'R', desc: 'Cycle car radio station' },
      { keys: 'V', desc: 'Switch camera (Chase, Wide, Hood, Cockpit, Cinematic)' },
    ],
  },
  {
    title: 'Flights, Train, Bus & Cruise',
    icon: Plane,
    rows: [
      { keys: 'M', desc: 'Open India & City Map to book Flight / Train / Bus / Cruise' },
      { keys: 'E (at Gate/Coach)', desc: 'Walk inside parked Air Bharat plane or Vande Bharat train' },
      { keys: 'Mouse Drag', desc: 'Look around inside cabin, cockpit, bus, metro & cruise' },
      { keys: 'V / View Button', desc: 'Switch Cabin, Window/Wing, Cockpit/Cab & Outside views' },
      { keys: 'Space / Skip', desc: 'Skip active cutscene or jump straight to arrival' },
    ],
  },
  {
    title: 'Combat & Wanted',
    icon: Crosshair,
    rows: [
      { keys: 'Left Click', desc: 'Fire weapon / Melee punch or kick' },
      { keys: 'Right Click', desc: 'Aim down sights for tight accuracy' },
      { keys: '1 – 9 / 0 / - / =', desc: 'Quick-select weapons' },
      { keys: 'F / L / B', desc: 'Interact with nearby robbery, ally recruit or bribe' },
      { keys: 'Dodge / Cover', desc: 'Outrun police & avoid state highway patrol when wanted' },
    ],
  },
  {
    title: 'World, Shortcuts & States',
    icon: Compass,
    rows: [
      { keys: 'P', desc: 'Open Smartphone (jobs, contacts, settings, saves)' },
      { keys: 'M', desc: 'Full Interactive Map & Fast Travel' },
      { keys: 'T', desc: 'Switch between Major Arjun & Agent Kavya' },
      { keys: 'Shift + H', desc: 'Toggle clean minimal HUD' },
      { keys: 'F1', desc: 'Open or close this 100% Progress & Controls Guide' },
      { keys: 'Esc', desc: 'Close modal, skip cutscene or pause' },
    ],
  },
];

export const ControlsAndProgressModal: React.FC<ControlsAndProgressModalProps> = ({
  hud,
  onClose,
  initialTab = 'progress',
}) => {
  const [tab, setTab] = useState<'progress' | 'controls'>(initialTab);
  const comp = hud.completion;
  const pct = comp ? Math.max(0, Math.min(100, comp.percent)) : 0;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0b101a] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#101827] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-extrabold tracking-wide text-white uppercase">
                Bharat VI · Career & Guide
              </h2>
              <p className="text-[11px] text-slate-400">
                100% Open-World Completion & Full Keyboard Reference
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#182235] text-slate-300 hover:border-amber-400/60 hover:text-white"
            aria-label="Close guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-white/10 bg-[#0d1422] px-4 py-2">
          <button
            type="button"
            onClick={() => setTab('progress')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              tab === 'progress'
                ? 'border-amber-400 bg-amber-400 text-[#0b101a]'
                : 'border-white/10 bg-[#141d2e] text-slate-300 hover:text-white'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>100% Progress ({pct}%)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('controls')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              tab === 'controls'
                ? 'border-cyan-400 bg-cyan-400 text-[#0b101a]'
                : 'border-white/10 bg-[#141d2e] text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Controls & Tips</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'progress' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-400/30 bg-[#11192a] p-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                      Total Career Completion
                    </p>
                    <p className="font-mono text-3xl font-black text-white">{pct}%</p>
                  </div>
                  <div className="text-right text-xs text-slate-300">
                    <div>
                      Cash:{' '}
                      <span className="font-mono font-bold text-emerald-400">
                        ${Math.round(hud.cash).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      Respect:{' '}
                      <span className="font-mono font-bold text-amber-300">
                        {Math.round(hud.respect).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      Distance:{' '}
                      <span className="font-mono font-bold text-cyan-300">
                        {(hud.careerStats?.distanceKm ?? 0).toFixed(1)} km
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#090e18]">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  {pct >= 100
                    ? 'Legend of Bharat! You completed 100% of every milestone.'
                    : 'Complete all 20 Operation Trishul chapters, explore Indian states, finish State Dispatch missions, buy properties, and unlock achievements to hit 100%.'}
                </p>
              </div>

              {(() => {
                const honour = Math.max(-100, Math.min(100, hud.honour ?? 0));
                const hPct = Math.round(((honour + 100) / 200) * 100);
                const hTitle = hud.honourTitle ?? 'Grey Operative';
                const isHero = honour >= 20;
                const isRogue = honour <= -20;
                return (
                  <div className="rounded-xl border border-white/10 bg-[#11192a] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold tracking-wide text-slate-200 uppercase">
                        Honour (Deshbhakti) vs Rogue (Khauf)
                      </span>
                      <span
                        className={`font-mono font-extrabold ${
                          isHero ? 'text-emerald-300' : isRogue ? 'text-rose-300' : 'text-amber-300'
                        }`}
                      >
                        {hTitle} ({honour >= 0 ? `+${honour}` : honour})
                      </span>
                    </div>
                    <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#090e18]">
                      <div
                        className={`h-full rounded-full ${
                          isHero ? 'bg-emerald-400' : isRogue ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${hPct}%` }}
                      />
                      <div className="absolute top-0 left-1/2 h-full w-0.5 -translate-x-1/2 bg-white/40" />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-slate-400">
                      <span>Shadow Don (-100)</span>
                      <span>Salute Amar Jawan &amp; Story Choices</span>
                      <span>Param Veer (+100)</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(comp?.items ?? []).map((item) => {
                  const ratio = item.total > 0 ? Math.min(1, item.done / item.total) : 0;
                  const doneAll = item.total > 0 && item.done >= item.total;
                  return (
                    <div
                      key={item.label}
                      className={`rounded-xl border p-3 ${
                        doneAll
                          ? 'border-emerald-400/50 bg-[#0f1f1b]'
                          : 'border-white/10 bg-[#11192a]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-100">{item.label}</span>
                        <span
                          className={`font-mono font-extrabold ${
                            doneAll ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {item.done}/{item.total}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#090e18]">
                        <div
                          className={`h-full rounded-full ${
                            doneAll ? 'bg-emerald-400' : 'bg-cyan-400'
                          }`}
                          style={{ width: `${Math.round(ratio * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {CONTROL_GROUPS.map((grp) => {
                const Icon = grp.icon;
                return (
                  <div
                    key={grp.title}
                    className="rounded-xl border border-white/10 bg-[#11192a] p-3"
                  >
                    <div className="mb-2 flex items-center gap-2 border-b border-white/10 pb-1.5">
                      <Icon className="h-4 w-4 text-cyan-400" />
                      <h3 className="text-xs font-extrabold tracking-wide text-cyan-200 uppercase">
                        {grp.title}
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {grp.rows.map((r) => (
                        <div
                          key={r.keys}
                          className="flex items-start justify-between gap-2 rounded-lg bg-[#0b101a] px-2.5 py-1.5 text-[11px]"
                        >
                          <span className="shrink-0 rounded border border-amber-400/40 bg-[#182235] px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                            {r.keys}
                          </span>
                          <span className="text-right text-slate-300">{r.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
