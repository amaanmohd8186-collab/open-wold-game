import React from 'react';
import {
  BedDouble,
  Car,
  Flame,
  Glasses,
  Palette,
  Scissors,
  ShieldAlert,
  Shirt,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { HairStyleId, HudSnapshot, OutfitId } from '../game/types';

interface LifestyleModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onSleep: () => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onApplyVehicleMod: (action: 'color' | 'turbo' | 'neon') => void;
  onSpawnGarageVehicle: (kind: 'pegassi' | 'bike' | 'rickshaw' | 'truck') => void;
  onStartBankHeist: () => void;
}

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Vice Classic', swatch: '#f43f5e' },
  { id: 'kurta', label: 'Desi Kurta', swatch: '#f59e0b' },
  { id: 'tactical', label: 'Tactical Ops', swatch: '#334155' },
  { id: 'neon', label: 'Neon Club', swatch: '#22d3ee' },
];

const HAIRSTYLES: Array<{ id: HairStyleId; label: string; swatch: string }> = [
  { id: 'default', label: 'Natural', swatch: '#3d281b' },
  { id: 'blonde', label: 'Sun Blonde', swatch: '#d4a34a' },
  { id: 'crimson', label: 'Crimson', swatch: '#9f1239' },
  { id: 'fade', label: 'Jet Black', swatch: '#18181b' },
];

export const LifestyleModal: React.FC<LifestyleModalProps> = ({
  hud,
  onClose,
  onSleep,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onApplyVehicleMod,
  onSpawnGarageVehicle,
  onStartBankHeist,
}) => {
  if (!hud.activeModal) return null;

  const pid = hud.protagonist;
  const activeOutfit = hud.activeOutfit[pid];
  const activeHair = hud.activeHair[pid];
  const shadesOn = hud.sunglassesOn[pid];
  const maskOn = hud.maskOn[pid];

  const titles: Record<NonNullable<HudSnapshot['activeModal']>, string> = {
    safehouse: 'Vice Keys Safehouse',
    barber: 'Royal Cut Barber & Salon',
    garage: 'Vice Car Mod & Mechanic',
    heist: 'Leonida Reserve Bank Vault',
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060912]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={titles[hud.activeModal]}
    >
      <div className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#f43f5e]/45 bg-[#0b101a] text-[#f8fafc] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#111827] px-4 py-3">
          <div>
            <div className="font-display text-base font-bold tracking-wide text-[#f8fafc]">
              {titles[hud.activeModal]}
            </div>
            <div className="text-[11px] text-[#94a3b8]">
              {pid === 'lucia' ? 'Lucia Caminos' : 'Jason Duval'} · Cash:{' '}
              <span className="font-mono-num font-bold text-[#34d399]">
                ${hud.cash.toLocaleString()}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#1e293b] text-[#e2e8f0] hover:border-[#f43f5e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {hud.activeModal === 'safehouse' && (
            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={onSleep}
                className="flex min-h-[54px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#10b981]/50 bg-[#10b981]/15 px-4 py-2.5 text-left hover:bg-[#10b981]/25"
              >
                <div className="flex items-center gap-3">
                  <BedDouble className="h-5 w-5 text-[#34d399]" />
                  <div>
                    <div className="text-sm font-bold text-[#f8fafc]">Sleep (+8 Hours)</div>
                    <div className="text-[11px] text-[#cbd5e1]">
                      Full HP, Stamina, Hunger & clear Wanted stars
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#34d399]">REST</span>
              </button>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                  <span>Wardrobe Outfits</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {OUTFITS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => onSetOutfit(o.id)}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
                        activeOutfit === o.id
                          ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                          : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                        style={{ backgroundColor: o.swatch }}
                      />
                      <span>{o.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  <Car className="h-3.5 w-3.5 text-[#22d3ee]" />
                  <span>Safehouse Garage Delivery</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { kind: 'pegassi', label: 'Pegassi Infernus' },
                      { kind: 'bike', label: 'Bullet 650 Bike' },
                      { kind: 'rickshaw', label: 'Bajaj Auto' },
                      { kind: 'truck', label: 'Keys 4x4 Pickup' },
                    ] as const
                  ).map(({ kind, label }) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => onSpawnGarageVehicle(kind)}
                      className="flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#22d3ee]/30 bg-[#141c2b] px-3 text-xs font-semibold text-[#e2e8f0] hover:border-[#22d3ee]"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {hud.activeModal === 'barber' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-[#cbd5e1]">
                <Scissors className="h-4 w-4 text-[#f43f5e]" />
                <span>Pick hair tone & sunglasses for {pid === 'lucia' ? 'Lucia' : 'Jason'}:</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {HAIRSTYLES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onSetHairStyle(h.id)}
                    className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 text-xs font-semibold ${
                      activeHair === h.id
                        ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                        : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-white/50"
                      style={{ backgroundColor: h.swatch }}
                    />
                    <span>{h.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onToggleSunglasses}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  shadesOn
                    ? 'border-[#fbbf24] bg-[#fbbf24]/15 text-[#fde68a]'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Glasses className="h-4 w-4" />
                  <span>Aviator Sunglasses</span>
                </span>
                <span>{shadesOn ? 'EQUIPPED' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleHeistMask}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  maskOn
                    ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#cffafe]'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Heist Gas Mask</span>
                </span>
                <span>{maskOn ? 'EQUIPPED' : 'OFF'}</span>
              </button>
            </div>
          )}

          {hud.activeModal === 'garage' && (
            <div className="flex flex-col gap-3">
              {!hud.currentVehicleMod ? (
                <div className="rounded-xl border border-[#f59e0b]/40 bg-[#141c2b] p-3.5 text-xs text-[#fde68a]">
                  Drive or park any car, auto, or sports bike near Vice Mod Garage first to tune it.
                </div>
              ) : (
                <div className="rounded-xl border border-[#22d3ee]/30 bg-[#141c2b] p-3 text-xs">
                  <div className="font-bold text-[#22d3ee]">Active Vehicle Tune</div>
                  <div className="mt-1 flex items-center gap-3 text-[#cbd5e1]">
                    <span>Paint #{hud.currentVehicleMod.colorIndex + 1}</span>
                    <span>·</span>
                    <span>Turbo: {hud.currentVehicleMod.turbo ? 'INSTALLED' : 'Stock'}</span>
                    <span>·</span>
                    <span>Neon: {hud.currentVehicleMod.neon ? 'ON' : 'OFF'}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onApplyVehicleMod('color')}
                className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-4 text-xs font-semibold hover:border-[#22d3ee]"
              >
                <span className="flex items-center gap-2.5">
                  <Palette className="h-4 w-4 text-[#f43f5e]" />
                  <span>Cycle Custom Metallic Paint</span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">$150</span>
              </button>

              <button
                type="button"
                disabled={Boolean(hud.currentVehicleMod?.turbo)}
                onClick={() => onApplyVehicleMod('turbo')}
                className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  hud.currentVehicleMod?.turbo
                    ? 'cursor-not-allowed border-[#34d399]/40 bg-[#10b981]/10 text-[#34d399]'
                    : 'cursor-pointer border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#fbbf24]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Flame className="h-4 w-4 text-[#f97316]" />
                  <span>Install Twin Turbo (+28% Speed)</span>
                </span>
                <span className="font-mono-num font-bold">
                  {hud.currentVehicleMod?.turbo ? 'OWNED' : '$650'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onApplyVehicleMod('neon')}
                className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-4 text-xs font-semibold hover:border-[#22d3ee]"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#22d3ee]" />
                  <span>
                    {hud.currentVehicleMod?.neon ? 'Switch Neon Underglow OFF' : 'Install Neon Underglow'}
                  </span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">
                  {hud.currentVehicleMod?.neon ? 'FREE' : '$300'}
                </span>
              </button>
            </div>
          )}

          {hud.activeModal === 'heist' && (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-[#f43f5e]/45 bg-[#141c2b] p-3.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#fb7185]">
                  <ShieldAlert className="h-5 w-5" />
                  <span>High-Risk Vault Breach</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">
                  Drill open the Leonida Reserve vault for{' '}
                  <span className="font-mono-num font-bold text-[#34d399]">$18,500</span> cash and{' '}
                  <span className="font-bold text-[#fbbf24]">+300 Respect</span>. Triggers a 4-Star
                  police response and armed guards outside!
                </p>
              </div>

              <button
                type="button"
                disabled={hud.heistCooldownSec > 0}
                onClick={onStartBankHeist}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl text-sm font-bold ${
                  hud.heistCooldownSec > 0
                    ? 'cursor-not-allowed bg-[#1e293b] text-[#94a3b8]'
                    : 'cursor-pointer bg-[#f43f5e] text-white hover:bg-[#e11d48]'
                }`}
              >
                <Wrench className="h-4 w-4" />
                <span>
                  {hud.heistCooldownSec > 0
                    ? `Vault Locked (${hud.heistCooldownSec}s)`
                    : 'Crack Bank Vault (+$18,500)'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
