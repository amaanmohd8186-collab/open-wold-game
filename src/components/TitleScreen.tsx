import React, { useRef, useState } from 'react';
import { Upload, Users } from 'lucide-react';
import { ProtagonistId } from '../game/types';

interface TitleScreenProps {
  onStart: (protagonist: ProtagonistId) => void;
  onUploadGlb: (who: ProtagonistId, file: File) => void;
  customGlbName: Record<ProtagonistId, string | null>;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onUploadGlb,
  customGlbName,
}) => {
  const [selected, setSelected] = useState<ProtagonistId>('lucia');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadGlb(selected, file);
    }
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-t from-[#0b0e17]/92 via-[#0b0e17]/32 to-[#0b0e17]/68 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-6 lg:px-14 lg:py-12">
      {/* Top quiet subtitle line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-[0.16em] text-[#fbcfe8]/85 uppercase sm:text-xs">
        <span>State of Leonida · 8-Mission Story &amp; Street Combat</span>
        <span className="hidden sm:inline">Vice City · Leonida Keys · Pegassi Tower</span>
      </div>

      {/* Center-left bespoke SVG lockup over calm negative space */}
      <div className="my-auto max-w-2xl py-2">
        <svg
          viewBox="0 0 540 165"
          className="w-full max-w-[300px] drop-shadow-[0_6px_24px_rgba(0,0,0,0.68)] sm:max-w-[380px] lg:max-w-[520px]"
          aria-label="Leonida VI Vice City"
        >
          {/* Neon Vice Horizon Emblem */}
          <g transform="translate(52, 74)">
            <circle cx="0" cy="0" r="30" fill="none" stroke="#f43f5e" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#22d3ee" strokeWidth="2" />
            <line x1="-26" y1="6" x2="26" y2="6" stroke="#fbbf24" strokeWidth="2.2" />
            <line x1="-20" y1="14" x2="20" y2="14" stroke="#f43f5e" strokeWidth="2" />
          </g>

          <text
            x="108"
            y="78"
            fill="#f8fafc"
            fontFamily="Chakra Petch, sans-serif"
            fontWeight="700"
            fontSize="52"
            letterSpacing="3"
          >
            LEONIDA
          </text>
          <text
            x="366"
            y="78"
            fill="#f43f5e"
            fontFamily="Chakra Petch, sans-serif"
            fontWeight="700"
            fontSize="52"
            letterSpacing="2"
          >
            VI
          </text>
          <line x1="110" y1="94" x2="452" y2="94" stroke="#22d3ee" strokeOpacity="0.5" strokeWidth="1.4" />
          <text
            x="110"
            y="122"
            fill="#fbcfe8"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="500"
            fontSize="16"
            letterSpacing="5.5"
          >
            VICE CITY · LUCIA &amp; JASON
          </text>
        </svg>

        <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#f8fafc]/85 sm:text-sm lg:mt-4 lg:text-base">
          Play as Lucia Caminos and Jason Duval across Vice City, Leonida Keys, Barber, Safehouse, Car Mod Garage, Bank Heist, and Gang Turfs.
        </p>

        {/* Character Selector + Optional Offline .GLB Attach */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelected('lucia')}
            className={`flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
              selected === 'lucia'
                ? 'border-[#f43f5e] bg-[#f43f5e]/25 text-white'
                : 'border-white/15 bg-[#0b101a]/80 text-[#cbd5e1]'
            }`}
          >
            <Users className="h-3.5 w-3.5 text-[#f43f5e]" />
            <span>Lucia Caminos</span>
          </button>
          <button
            type="button"
            onClick={() => setSelected('jason')}
            className={`flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold ${
              selected === 'jason'
                ? 'border-[#22d3ee] bg-[#22d3ee]/25 text-white'
                : 'border-white/15 bg-[#0b101a]/80 text-[#cbd5e1]'
            }`}
          >
            <Users className="h-3.5 w-3.5 text-[#22d3ee]" />
            <span>Jason Duval</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".glb,.gltf"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#fbbf24]/50 bg-[#0b101a]/85 px-3.5 text-xs font-semibold text-[#fde68a] hover:border-[#fbbf24]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>
              {customGlbName[selected]
                ? `.GLB: ${customGlbName[selected]}`
                : `Load ${selected === 'lucia' ? 'Lucia' : 'Jason'} .GLB`}
            </span>
          </button>
        </div>

        <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5 lg:mt-6">
          <button
            type="button"
            onClick={() => onStart(selected)}
            className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#f43f5e] px-7 py-3 text-sm font-semibold tracking-wide text-white shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-[#fb7185] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] sm:w-auto sm:rounded-lg"
          >
            Enter Vice City as {selected === 'lucia' ? 'Lucia' : 'Jason'}
          </button>
          <span className="hidden text-xs text-[#fbcfe8]/75 lg:inline">Press Enter or Space</span>
        </div>
      </div>

      <div className="border-t border-white/15 pt-2.5 text-[11px] leading-relaxed tracking-wide text-[#e2e8f0]/80 lg:pt-4 lg:text-xs">
        <span className="lg:hidden">
          Left Stick Move &amp; Steer · Swipe Rotate Camera · Phone for .GLB, Jobs &amp; Contacts
        </span>
        <span className="hidden lg:inline">
          WASD Move/Drive · Click/J Attack · P Phone (.GLB/Jobs) · E Shop/Safehouse/Garage · F Ride/Boat · Tab Lucia/Jason
        </span>
      </div>
    </div>
  );
};
