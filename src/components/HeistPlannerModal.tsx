import React, { useState } from 'react';
import { Crosshair, ShieldAlert, Skull, Sparkles, Users, Vault, X } from 'lucide-react';
import { HeistApproach, HeistCrewSelection, HeistTargetId } from '../game/types';

interface HeistPlannerModalProps {
  open: boolean;
  onClose: () => void;
  onLaunch: (target: HeistTargetId, approach: HeistApproach, crew: HeistCrewSelection) => void;
}

const TARGETS: Array<{
  id: HeistTargetId;
  name: string;
  location: string;
  gross: number;
  note: string;
}> = [
  {
    id: 'rbi_vault',
    name: 'Reserve Bank Vault',
    location: 'Downtown Connaught',
    gross: 45000,
    note: 'Heavy gold bullion · Max security',
  },
  {
    id: 'zaveri_diamonds',
    name: 'Zaveri Diamond Exchange',
    location: 'North Bazaar Arcade',
    gross: 35000,
    note: 'Fast vault · Cleaner escape route',
  },
];

const DRIVERS: Array<{ id: HeistCrewSelection['driverId']; name: string; cut: number; trait: string }> = [
  { id: 'raju', name: 'Raju', cut: 10, trait: 'Street Auto & Sedan · Budget' },
  { id: 'vikram', name: 'Vikram', cut: 18, trait: 'Armored SUV + Nitro Escape' },
];

const HACKERS: Array<{ id: HeistCrewSelection['hackerId']; name: string; cut: number; trait: string }> = [
  { id: 'neha', name: 'Neha', cut: 10, trait: '4.5s Vault Hack · Budget' },
  { id: 'kabir', name: 'Kabir', cut: 18, trait: '2.5s Instant Silent Override' },
];

const GUNMEN: Array<{ id: HeistCrewSelection['gunmanId']; name: string; cut: number; trait: string }> = [
  { id: 'bunty', name: 'Bunty', cut: 8, trait: 'Desi Katta + Pistol Backup' },
  { id: 'rana', name: 'Rana', cut: 16, trait: 'Heavy Rifle + Extra Armor' },
];

export function computeHeistPayout(target: HeistTargetId, crew: HeistCrewSelection): {
  gross: number;
  cutPct: number;
  net: number;
} {
  const gross = target === 'rbi_vault' ? 45000 : 35000;
  const d = DRIVERS.find((x) => x.id === crew.driverId)?.cut ?? 10;
  const h = HACKERS.find((x) => x.id === crew.hackerId)?.cut ?? 10;
  const g = GUNMEN.find((x) => x.id === crew.gunmanId)?.cut ?? 8;
  const cutPct = d + h + g;
  const net = Math.round(gross * (1 - cutPct / 100));
  return { gross, cutPct, net };
}

export const HeistPlannerModal: React.FC<HeistPlannerModalProps> = ({ open, onClose, onLaunch }) => {
  const [target, setTarget] = useState<HeistTargetId>('rbi_vault');
  const [approach, setApproach] = useState<HeistApproach>('stealth');
  const [crew, setCrew] = useState<HeistCrewSelection>({
    driverId: 'raju',
    hackerId: 'neha',
    gunmanId: 'bunty',
  });

  if (!open) return null;

  const { gross, cutPct, net } = computeHeistPayout(target, crew);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-amber-500/40 bg-[#0b101a] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#141c2b] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <Vault className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold tracking-wide text-white uppercase sm:text-base">
                Grand Heist Planning Board
              </h2>
              <p className="text-[11px] text-slate-400">
                Lucia &amp; Jason · 3-Stage Operation (Getaway · Breach · Escape)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label="Close heist planner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Board */}
        <div className="grid flex-1 gap-3 overflow-y-auto p-3 sm:grid-cols-2 sm:p-4">
          {/* Column 1: Target & Approach */}
          <div className="flex flex-col gap-3">
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
                <Crosshair className="h-3.5 w-3.5" /> 1. Select Target
              </div>
              <div className="grid gap-2">
                {TARGETS.map((t) => {
                  const active = target === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTarget(t.id)}
                      className={`min-h-[44px] rounded-lg border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-white'
                          : 'border-slate-800 bg-[#141c2b] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{t.name}</span>
                        <span className="font-mono text-sm font-bold whitespace-nowrap text-emerald-400">
                          ${t.gross.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {t.location} · {t.note}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">
                <ShieldAlert className="h-3.5 w-3.5" /> 2. Approach
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setApproach('stealth')}
                  className={`min-h-[44px] rounded-lg border p-2.5 text-left ${
                    approach === 'stealth'
                      ? 'border-cyan-400 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-[#141c2b] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-400" /> Stealth
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-400">Hack keypad silently · Low heat</p>
                </button>
                <button
                  type="button"
                  onClick={() => setApproach('loud')}
                  className={`min-h-[44px] rounded-lg border p-2.5 text-left ${
                    approach === 'loud'
                      ? 'border-rose-400 bg-rose-500/15 text-white'
                      : 'border-slate-800 bg-[#141c2b] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                    <Skull className="h-3.5 w-3.5 text-rose-400" /> Loud
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-400">C4 blast + 4 guards · Fast grab</p>
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: 3 Crew Slots */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              <Users className="h-3.5 w-3.5" /> 3. Hire Crew
            </div>

            {/* Driver */}
            <div>
              <div className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">Driver</div>
              <div className="grid grid-cols-2 gap-1.5">
                {DRIVERS.map((d) => {
                  const active = crew.driverId === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setCrew((c) => ({ ...c, driverId: d.id }))}
                      className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-left ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/15 text-white'
                          : 'border-slate-800 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{d.name}</span>
                        <span className="font-mono text-amber-300 whitespace-nowrap">{d.cut}%</span>
                      </div>
                      <div className="truncate text-[10px] text-slate-400">{d.trait}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hacker */}
            <div>
              <div className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">Hacker</div>
              <div className="grid grid-cols-2 gap-1.5">
                {HACKERS.map((h) => {
                  const active = crew.hackerId === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setCrew((c) => ({ ...c, hackerId: h.id }))}
                      className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-left ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/15 text-white'
                          : 'border-slate-800 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{h.name}</span>
                        <span className="font-mono text-amber-300 whitespace-nowrap">{h.cut}%</span>
                      </div>
                      <div className="truncate text-[10px] text-slate-400">{h.trait}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gunman */}
            <div>
              <div className="mb-1 text-[10px] font-semibold text-slate-400 uppercase">Gunman</div>
              <div className="grid grid-cols-2 gap-1.5">
                {GUNMEN.map((g) => {
                  const active = crew.gunmanId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setCrew((c) => ({ ...c, gunmanId: g.id }))}
                      className={`min-h-[44px] rounded-lg border px-2.5 py-2 text-left ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/15 text-white'
                          : 'border-slate-800 bg-[#141c2b] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{g.name}</span>
                        <span className="font-mono text-amber-300 whitespace-nowrap">{g.cut}%</span>
                      </div>
                      <div className="truncate text-[10px] text-slate-400">{g.trait}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Payout & Launch */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#141c2b] px-4 py-2.5">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Gross</div>
              <div className="font-mono font-bold text-slate-200">${gross.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Crew Cut</div>
              <div className="font-mono font-bold text-amber-400">-{cutPct}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Your Net Take</div>
              <div className="font-mono text-base font-extrabold text-emerald-400">${net.toLocaleString()}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold whitespace-nowrap text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onLaunch(target, approach, crew);
                onClose();
              }}
              className="min-h-[42px] rounded-lg bg-amber-500 px-5 text-xs font-extrabold tracking-wide whitespace-nowrap text-slate-950 uppercase hover:bg-amber-400"
            >
              Launch Heist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
