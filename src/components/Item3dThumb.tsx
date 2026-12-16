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

const FALLBACK_META: Record<string, { bg: string; glyph: string; accent: string }> = {
  chai: { bg: 'from-[#92400e] via-[#b45309] to-[#451a03]', glyph: 'CH', accent: '#fde68a' },
  lassi: { bg: 'from-[#f59e0b] via-[#fbbf24] to-[#78350f]', glyph: 'LS', accent: '#fef9c3' },
  medkit: { bg: 'from-[#dc2626] via-[#ef4444] to-[#7f1d1d]', glyph: '+', accent: '#ffffff' },
  vest: { bg: 'from-[#0284c7] via-[#0369a1] to-[#0c4a6e]', glyph: 'KV', accent: '#bae6fd' },
  disguise: { bg: 'from-[#4f46e5] via-[#6366f1] to-[#1e1b4b]', glyph: 'DG', accent: '#e0e7ff' },
  cash: { bg: 'from-[#16a34a] via-[#15803d] to-[#052e16]', glyph: '$', accent: '#fef08a' },
  ammo: { bg: 'from-[#65a30d] via-[#4d7c0f] to-[#1a2e05]', glyph: 'AM', accent: '#fef08a' },
  repair_nitro: { bg: 'from-[#06b6d4] via-[#0891b2] to-[#083344]', glyph: 'N2', accent: '#cffafe' },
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
    glyph: (label ?? id).slice(0, 2).toUpperCase(),
    accent: '#e2e8f0',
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
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${meta.bg} font-display text-[11px] font-black tracking-tight shadow-[inset_0_-3px_6px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,255,255,0.3)]`}
          style={{ color: meta.accent }}
        >
          {meta.glyph}
        </span>
      )}
    </span>
  );
};
