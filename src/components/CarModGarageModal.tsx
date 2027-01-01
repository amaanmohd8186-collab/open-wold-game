import { Flame, Gauge, Paintbrush, Sparkles, X } from 'lucide-react';
import {
  type CarModConfig,
  MOD_EXHAUST_PRESETS,
  MOD_FLAME_PRESETS,
  MOD_LIVERY_PRESETS,
  MOD_PAINT_PRESETS,
  MOD_PLATE_STYLES,
  MOD_RIM_PRESETS,
  MOD_UNDERGLOW_PRESETS,
} from '../game/carModGaragePack';

interface CarModGarageModalProps {
  open: boolean;
  vehicleName: string;
  config: CarModConfig;
  onUpdate: (patch: Partial<CarModConfig>) => void;
  onClose: () => void;
}

const hexToCss = (hex: number) => `#${hex.toString(16).padStart(6, '0')}`;

export function CarModGarageModal({
  open,
  vehicleName,
  config,
  onUpdate,
  onClose,
}: CarModGarageModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/75 p-3 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-cyan-400/35 bg-[#0c1220] p-4 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Paintbrush className="h-4 w-4 text-cyan-300" />
            <div>
              <h2 className="font-display text-sm font-bold tracking-wider uppercase">
                Bharat Mod Garage
              </h2>
              <p className="text-[11px] text-slate-400">{vehicleName || 'Drive a vehicle to mod'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage"
            className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-3.5 text-xs">
          <div>
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Metallic Clearcoat Paint
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {MOD_PAINT_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onUpdate({ paintHex: p.hex })}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[10px] font-semibold ${
                    config.paintHex === p.hex
                      ? 'border-cyan-300 bg-cyan-500/20 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                    style={{ backgroundColor: hexToCss(p.hex) }}
                  />
                  <span className="truncate">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              <Sparkles className="h-3 w-3 text-cyan-300" />
              <span>Neon Underglow</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {MOD_UNDERGLOW_PRESETS.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => onUpdate({ underglowHex: g.hex })}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-semibold ${
                    config.underglowHex === g.hex
                      ? 'border-cyan-300 bg-cyan-500/20 text-cyan-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {g.hex !== null && (
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: hexToCss(g.hex) }}
                    />
                  )}
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Alloy Rim Finish
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {MOD_RIM_PRESETS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onUpdate({ rimFinish: r.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-semibold ${
                    config.rimFinish === r.id
                      ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              <Flame className="h-3 w-3 text-amber-300" />
              <span>Nitro Exhaust Flame</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {MOD_FLAME_PRESETS.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => onUpdate({ exhaustFlameHex: f.hex })}
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border py-1.5 text-[10px] font-semibold ${
                    config.exhaustFlameHex === f.hex
                      ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: hexToCss(f.hex) }}
                  />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              <Gauge className="h-3 w-3 text-emerald-300" />
              <span>Exhaust Sound &amp; Tune</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {MOD_EXHAUST_PRESETS.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onUpdate({ exhaustTone: ex.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-semibold ${
                    config.exhaustTone === ex.id
                      ? 'border-emerald-300 bg-emerald-500/20 text-emerald-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              <span>Suspension Stance</span>
              <span className="font-mono text-cyan-300">
                {config.rideHeightOffset === 0
                  ? 'STOCK'
                  : config.rideHeightOffset < 0
                    ? `SLAMMED ${Math.round(config.rideHeightOffset * 100)}cm`
                    : `LIFTED +${Math.round(config.rideHeightOffset * 100)}cm`}
              </span>
            </div>
            <input
              type="range"
              min={-0.22}
              max={0.26}
              step={0.02}
              value={config.rideHeightOffset}
              onChange={(e) => onUpdate({ rideHeightOffset: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer accent-cyan-400"
            />
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Racing Stripes &amp; Decals
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {MOD_LIVERY_PRESETS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => onUpdate({ livery: lv.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 text-[10px] font-semibold ${
                    config.livery === lv.id
                      ? 'border-orange-300 bg-orange-500/25 text-orange-100'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              VIP 3D Number Plate (IND)
            </div>
            <input
              type="text"
              maxLength={14}
              value={config.plateText}
              onChange={(e) => onUpdate({ plateText: e.target.value.toUpperCase() })}
              placeholder="DL 01 VI 0001"
              className="mb-1.5 w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 font-mono text-xs font-bold tracking-widest text-white uppercase outline-none focus:border-cyan-400"
            />
            <div className="grid grid-cols-5 gap-1">
              {MOD_PLATE_STYLES.map((ps) => (
                <button
                  key={ps.id}
                  type="button"
                  onClick={() => onUpdate({ plateStyle: ps.id })}
                  className={`cursor-pointer rounded-lg border py-1 text-[10px] font-bold ${
                    config.plateStyle === ps.id
                      ? 'border-cyan-300 ring-1 ring-cyan-300'
                      : 'border-white/15 opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: ps.bg, color: ps.fg }}
                >
                  {ps.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
