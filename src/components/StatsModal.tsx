import React from 'react';
import { Award, CheckCircle2, Compass, Gauge, Medal, Shield, Trophy, X } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface StatsModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ hud, onClose }) => {
  const unlockedCount = hud.achievements.filter((a) => a.unlocked).length;
  const medalEntries = Object.values(hud.missionMedals);
  const goldCount = medalEntries.filter((m) => m === 'gold').length;
  const silverCount = medalEntries.filter((m) => m === 'silver').length;
  const bronzeCount = medalEntries.filter((m) => m === 'bronze').length;

  const skillList = [
    { label: 'Stamina', value: hud.skills.stamina, barColor: 'bg-[#22d3ee]', text: 'Sprint & swim efficiency' },
    { label: 'Strength', value: hud.skills.strength, barColor: 'bg-[#f43f5e]', text: 'Melee punch power & max HP' },
    { label: 'Driving', value: hud.skills.driving, barColor: 'bg-[#fbbf24]', text: 'Cornering grip & stunt stability' },
    { label: 'Shooting', value: hud.skills.shooting, barColor: 'bg-[#10b981]', text: 'Gun damage & recoil precision' },
  ];

  const statCards = [
    { label: 'Distance Traveled', value: `${hud.careerStats.distanceKm.toFixed(2)} km`, accent: 'text-[#22d3ee]' },
    { label: 'Lifetime Earnings', value: `$${hud.careerStats.cashEarned.toLocaleString()}`, accent: 'text-[#34d399]' },
    { label: 'Top Speed', value: `${hud.careerStats.maxSpeedKmh} km/h`, accent: 'text-[#fbbf24]' },
    { label: 'Shots Fired', value: hud.careerStats.shotsFired.toLocaleString(), accent: 'text-[#f8fafc]' },
    { label: 'World Events', value: String(hud.careerStats.eventsCleared), accent: 'text-[#fb7185]' },
    { label: 'Districts Found', value: `${hud.discoveredDistricts.length}/${hud.totalDistricts}`, accent: 'text-[#38bdf8]' },
  ];

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060913]/88 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Leonida Career Stats and Trophies"
    >
      <div className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#22d3ee]/40 bg-[#0b101a] text-[#f8fafc] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#111827] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold tracking-wide uppercase sm:text-lg">
                Career Stats &amp; Skills
              </h2>
              <p className="text-[11px] text-[#94a3b8]">
                {hud.protagonist === 'jason' ? 'Major Arjun Rathore' : 'Agent Kavya Nair'} ·{' '}
                {unlockedCount}/{hud.achievements.length} Trophies Unlocked
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stats modal"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#1e293b] text-[#f8fafc] hover:border-[#f43f5e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* Character Skills */}
          <section>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
              <Gauge className="h-4 w-4" />
              <span>Protagonist Attributes</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {skillList.map((sk) => (
                <div
                  key={sk.label}
                  className="rounded-xl border border-white/10 bg-[#141c2b] p-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{sk.label}</span>
                    <span className="font-mono-num text-[#f8fafc]">{Math.round(sk.value)}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${sk.barColor} transition-[width] duration-150`}
                      style={{ width: `${Math.min(100, sk.value)}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[10px] text-[#94a3b8]">{sk.text}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Career Metrics & Medals */}
          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#fbbf24] uppercase">
                <Compass className="h-4 w-4" />
                <span>Leonida Lifetime Telemetry</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-[#facc15]">
                  <Medal className="h-3.5 w-3.5" /> Gold {goldCount}
                </span>
                <span className="text-[#cbd5e1]">Silver {silverCount}</span>
                <span className="text-[#fb923c]">Bronze {bronzeCount}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {statCards.map((st) => (
                <div
                  key={st.label}
                  className="rounded-xl border border-white/10 bg-[#141c2b] px-3 py-2.5"
                >
                  <div className={`font-mono-num text-base font-extrabold ${st.accent}`}>
                    {st.value}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#94a3b8]">{st.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Achievements */}
          <section>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-[#34d399] uppercase">
              <Award className="h-4 w-4" />
              <span>Trophies ({unlockedCount}/{hud.achievements.length})</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {hud.achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 ${
                    ach.unlocked
                      ? 'border-[#10b981]/55 bg-[#10b981]/10'
                      : 'border-white/10 bg-[#141c2b]/65 opacity-75'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      ach.unlocked ? 'bg-[#10b981]/25 text-[#34d399]' : 'bg-white/5 text-[#64748b]'
                    }`}
                  >
                    {ach.unlocked ? <CheckCircle2 className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#f8fafc]">{ach.title}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#94a3b8]">{ach.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
