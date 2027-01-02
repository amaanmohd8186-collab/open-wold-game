import React, { useEffect, useState } from 'react';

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

function renderVehicleSilhouette(id: string): React.ReactNode | null {
  if (!id.startsWith('veh_') && !id.startsWith('ride_')) return null;
  const kind = id.replace(/^(veh_|ride_)/, '');

  if (kind === 'superbike' || kind === 'bullet_350' || kind === 'bike' || kind === 'pizza_boy' || kind === 'bmx') {
    return (
      <svg viewBox="0 0 40 24" className="h-[74%] w-[78%]" aria-hidden="true">
        <circle cx="9" cy="17" r="4.5" fill="none" stroke="#f5b851" strokeWidth="1.8" />
        <circle cx="31" cy="17" r="4.5" fill="none" stroke="#f5b851" strokeWidth="1.8" />
        <path
          d="M9 17 L16 11 L24 11 L28 7 L31 17 M15 11 L20 16 L27 12"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M18 9 L25 9.5 L28 11.5" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (kind === 'rickshaw') {
    return (
      <svg viewBox="0 0 40 24" className="h-[74%] w-[78%]" aria-hidden="true">
        <path
          d="M8 17 L10 8 Q14 5 22 5 L28 10 L32 13 L32 17 Z"
          fill="#fbbf24"
          stroke="#0f172a"
          strokeWidth="1"
        />
        <rect x="12" y="7.5" width="8" height="4.5" rx="0.8" fill="#0f172a" />
        <circle cx="12" cy="18" r="3" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.3" />
        <circle cx="29" cy="18" r="3" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.3" />
      </svg>
    );
  }

  if (kind === 'thar_4x4' || kind === 'truck' || kind === 'monster_truck' || kind === 'ambulance' || kind === 'fire_truck' || kind === 'police') {
    return (
      <svg viewBox="0 0 40 24" className="h-[74%] w-[82%]" aria-hidden="true">
        <path
          d="M5 16 L6 10 L11 6 L25 6 L28 10 L35 11 L35 16 Z"
          fill="#cbd5e1"
          stroke="#1e293b"
          strokeWidth="0.9"
        />
        <rect x="12" y="7.5" width="6" height="3.2" rx="0.6" fill="#0f172a" />
        <rect x="19.5" y="7.5" width="5.5" height="3.2" rx="0.6" fill="#0f172a" />
        <circle cx="11.5" cy="17.5" r="3.4" fill="#0f172a" stroke="#f5b851" strokeWidth="1.4" />
        <circle cx="29.5" cy="17.5" r="3.4" fill="#0f172a" stroke="#f5b851" strokeWidth="1.4" />
      </svg>
    );
  }

  if (kind === 'boat' || kind === 'jetski' || kind === 'airboat' || kind === 'submarine') {
    return (
      <svg viewBox="0 0 40 24" className="h-[74%] w-[82%]" aria-hidden="true">
        <path d="M4 14 L36 14 L31 19 L9 19 Z" fill="#e2e8f0" />
        <path d="M12 14 L16 9 L25 9 L28 14 Z" fill="#38bdf8" />
        <path d="M3 20 Q20 17 37 20" stroke="#67e8f9" strokeWidth="1.4" fill="none" />
      </svg>
    );
  }

  if (kind === 'helicopter' || kind === 'plane' || kind === 'cargo_plane') {
    return (
      <svg viewBox="0 0 40 24" className="h-[74%] w-[82%]" aria-hidden="true">
        <line x1="7" y1="6" x2="33" y2="6" stroke="#f5b851" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="20" y1="6" x2="20" y2="10" stroke="#cbd5e1" strokeWidth="1.5" />
        <ellipse cx="21" cy="13" rx="8" ry="4" fill="#e2e8f0" />
        <path d="M13 13 L5 11 L5 15 Z" fill="#94a3b8" />
        <line x1="15" y1="18.5" x2="28" y2="18.5" stroke="#94a3b8" strokeWidth="1.4" />
      </svg>
    );
  }

  // Sleek supercar / coupe silhouette for pegassi, cheetah, convertible, and default cars
  return (
    <svg viewBox="0 0 42 24" className="h-[76%] w-[84%]" aria-hidden="true">
      <defs>
        <linearGradient id="vehSilBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <path
        d="M4 15.5 L6.5 11.2 L14.5 7.5 L25.5 7.5 L32 11 L37.5 12.2 L38 15.5 Z"
        fill="url(#vehSilBody)"
        stroke="#0f172a"
        strokeWidth="0.7"
      />
      <path d="M15 8.8 L24.5 8.8 L29.2 11.2 L12.5 11.2 Z" fill="#0f172a" />
      <rect x="35.2" y="12.6" width="2.2" height="1.4" rx="0.4" fill="#fde047" />
      <circle cx="11.5" cy="16.4" r="3.2" fill="#090d16" stroke="#f5b851" strokeWidth="1.4" />
      <circle cx="30.5" cy="16.4" r="3.2" fill="#090d16" stroke="#f5b851" strokeWidth="1.4" />
    </svg>
  );
}

export const Item3dThumb: React.FC<Item3dThumbProps> = ({
  id,
  icons,
  label,
  size = 'sm',
  className = '',
}) => {
  const src = icons?.[id];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const meta = FALLBACK_META[id] ?? {
    bg: 'from-[#1e293b] via-[#131a28] to-[#090d16]',
    glyph: (label ?? id).replace(/^(veh_|mod_|ride_|gear_)/, '').slice(0, 2).toUpperCase(),
    textClass: 'text-[#e2e8f0]',
  };
  const vehicleSilhouette = renderVehicleSilhouette(id);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-[#090d16] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_10px_rgba(0,0,0,0.45)] ${SIZE_CLASS[size]} ${className}`}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={label ?? id}
          draggable={false}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain p-0.5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.75)]"
        />
      ) : vehicleSilhouette ? (
        <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1e293b] via-[#131a2a] to-[#090d16] shadow-[inset_0_1px_2px_rgba(255,255,255,0.2)]">
          {vehicleSilhouette}
        </span>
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
