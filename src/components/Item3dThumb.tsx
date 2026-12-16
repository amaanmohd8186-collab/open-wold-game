import React from 'react';

interface Item3dThumbProps {
  id: string;
  icons?: Record<string, string>;
  label?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<Item3dThumbProps['size']>, string> = {
  xs: 'h-7 w-7 rounded-md',
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-14 w-14 rounded-xl',
};

const FALLBACK_META: Record<string, { bg: string; glyph: string; textClass: string }> = {
  chai: { bg: 'from-[#92400e] via-[#b45309] to-[#451a03]', glyph: 'CH', textClass: 'text-[#fde68a]' },
  lassi: { bg: 'from-[#f59e0b] via-[#fbbf24] to-[#78350f]', glyph: 'LS', textClass: 'text-[#fef9c3]' },
  medkit: { bg: 'from-[#dc2626] via-[#ef4444] to-[#7f1d1d]', glyph: '+', textClass: 'text-white' },
  vest: { bg: 'from-[#0284c7] via-[#0369a1] to-[#0c4a6e]', glyph: 'KV', textClass: 'text-[#bae6fd]' },
  disguise: { bg: 'from-[#4f46e5] via-[#6366f1] to-[#1e1b4b]', glyph: 'DG', textClass: 'text-[#e0e7ff]' },
  cash: { bg: 'from-[#16a34a] via-[#15803d] to-[#052e16]', glyph: '$', textClass: 'text-[#fef08a]' },
  ammo: { bg: 'from-[#65a30d] via-[#4d7c0f] to-[#1a2e05]', glyph: 'AM', textClass: 'text-[#fef08a]' },
  repair_nitro: { bg: 'from-[#06b6d4] via-[#0891b2] to-[#083344]', glyph: 'N2', textClass: 'text-[#cffafe]' },
  fists: { bg: 'from-[#b45309] via-[#d97706] to-[#451a03]', glyph: 'FS', textClass: 'text-[#fef3c7]' },
  stinger: { bg: 'from-[#166534] via-[#15803d] to-[#052e16]', glyph: 'ST', textClass: 'text-[#dcfce7]' },
  mod_suppressor: { bg: 'from-[#334155] via-[#1e293b] to-[#020617]', glyph: 'SL', textClass: 'text-[#67e8f9]' },
  mod_extMag: { bg: 'from-[#475569] via-[#1e293b] to-[#020617]', glyph: 'XM', textClass: 'text-[#fde68a]' },
  mod_redDot: { bg: 'from-[#991b1b] via-[#450a0a] to-[#090d16]', glyph: 'RD', textClass: 'text-[#fca5a5]' },
  mod_goldFinish: { bg: 'from-[#f59e0b] via-[#d97706] to-[#78350f]', glyph: 'AU', textClass: 'text-[#fef9c3]' },
  ride_horse: { bg: 'from-[#78350f] via-[#92400e] to-[#451a03]', glyph: 'HR', textClass: 'text-[#fde68a]' },
  ride_camel: { bg: 'from-[#a16207] via-[#ca8a04] to-[#422006]', glyph: 'CM', textClass: 'text-[#fef3c7]' },
  ride_skateboard: { bg: 'from-[#be123c] via-[#e11d48] to-[#4c0519]', glyph: 'SK', textClass: 'text-[#ffe4e6]' },
  ride_hoverboard: { bg: 'from-[#0284c7] via-[#06b6d4] to-[#082f49]', glyph: 'HB', textClass: 'text-[#cffafe]' },
  gear_grapple: { bg: 'from-[#0369a1] via-[#0284c7] to-[#082f49]', glyph: 'GR', textClass: 'text-[#fde047]' },
  gear_wingsuit: { bg: 'from-[#c2410c] via-[#ea580c] to-[#431407]', glyph: 'WS', textClass: 'text-[#ffedd5]' },
  emblem_leonida: { bg: 'from-[#e11d48] via-[#0f172a] to-[#0284c7]', glyph: 'VI', textClass: 'text-[#fde047]' },
};

export const Item3dThumb: React.FC<Item3dThumbProps> = ({
  id,
  icons,
  label,
  size = 'sm',
  className = '',
}) => {
  const src = icons?.[id];
  const meta = FALLBACK_META[id] ?? {
    bg: 'from-[#334155] via-[#1e293b] to-[#0f172a]',
    glyph: (label ?? id).replace(/^(veh_|mod_|ride_|gear_)/, '').slice(0, 2).toUpperCase(),
    textClass: 'text-[#e2e8f0]',
  };

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-[#090d16] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_10px_rgba(0,0,0,0.45)] ${SIZE_CLASS[size]} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={label ?? id}
          draggable={false}
          className="h-full w-full object-contain p-0.5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.75)]"
        />
      ) : (
        <span
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${meta.bg} ${meta.textClass} font-display text-[11px] font-black tracking-tight shadow-[inset_0_-3px_6px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,255,255,0.3)]`}
        >
          {meta.glyph}
        </span>
      )}
    </span>
  );
};
