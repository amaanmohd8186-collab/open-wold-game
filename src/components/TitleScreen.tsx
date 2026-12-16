import React, { useRef } from 'react';
import {
  Car,
  Glasses,
  Play,
  RotateCcw,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GameMode,
  GraphicsQuality,
  HairStyleId,
  HudSnapshot,
  OutfitId,
  ProtagonistId,
  VehicleKind,
} from '../game/types';

interface TitleScreenProps {
  hud: HudSnapshot;
  onStart: (protagonist: ProtagonistId) => void;
  onContinueCareer: () => void;
  onSelectProtagonist: (who: ProtagonistId) => void;
  onSetGameMode: (mode: GameMode) => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onSetStarterVehicle: (kind: VehicleKind) => void;
  onSetGraphicsQuality: (quality: GraphicsQuality) => void;
  onSetMasterVolume: (vol: number) => void;
  onToggleMute: () => void;
  onUploadGlb: (who: ProtagonistId, files: File | File[]) => void;
}

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Vice', swatch: '#f43f5e' },
  { id: 'kurta', label: 'Desi', swatch: '#f59e0b' },
  { id: 'tactical', label: 'Ops', swatch: '#334155' },
  { id: 'neon', label: 'Neon', swatch: '#22d3ee' },
];

const HAIRSTYLES: Array<{ id: HairStyleId; label: string; swatch: string }> = [
  { id: 'default', label: 'Natural', swatch: '#3d281b' },
  { id: 'blonde', label: 'Blonde', swatch: '#d4a34a' },
  { id: 'crimson', label: 'Crimson', swatch: '#9f1239' },
  { id: 'fade', label: 'Jet', swatch: '#18181b' },
];

const STARTER_RIDES: Array<{ kind: VehicleKind; label: string }> = [
  { kind: 'convertible', label: 'Vice Drop-Top' },
  { kind: 'pegassi', label: 'Pegassi Infernus' },
  { kind: 'bike', label: 'Bullet 650' },
  { kind: 'rickshaw', label: 'Bajaj Auto' },
  { kind: 'truck', label: 'Keys 4x4' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hud,
  onStart,
  onContinueCareer,
  onSelectProtagonist,
  onSetGameMode,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onSetStarterVehicle,
  onSetGraphicsQuality,
  onSetMasterVolume,
  onToggleMute,
  onUploadGlb,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const selected = hud.protagonist;
  const activeOutfit = hud.activeOutfit[selected];
  const activeHair = hud.activeHair[selected];
  const shadesOn = hud.sunglassesOn[selected];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onUploadGlb(selected, list);
    }
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-r from-[#080b14]/90 via-transparent to-[#080b14]/88 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:py-7">
      {/* Top Ocean Drive Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#fbcfe8]/85 uppercase">
        <span>State of Leonida · Ocean Drive 3D Lobby</span>
        <span className="hidden font-mono-num text-[#22d3ee] sm:inline">
          Vice City · Vicewood Hills · Express Tunnel · Grassrivers
        </span>
      </div>

      {/* Main Split Lobby Leaving Center 3D Lucia + Jason + Ride Visible */}
      <div className="my-auto flex flex-col justify-between gap-4 py-3 lg:flex-row lg:items-end">
        {/* Left Panel: Title + Mode + Protagonist + Career Actions */}
        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0b101a]/88 p-4 shadow-2xl sm:p-5">
          <svg
            viewBox="0 0 540 132"
            className="w-full max-w-[280px] sm:max-w-[340px]"
            aria-label="Leonida VI Vice City"
          >
            <g transform="translate(44, 62)">
              <circle cx="0" cy="0" r="28" fill="none" stroke="#f43f5e" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="20" fill="none" stroke="#22d3ee" strokeWidth="2" />
              <line x1="-24" y1="6" x2="24" y2="6" stroke="#fbbf24" strokeWidth="2.2" />
              <line x1="-18" y1="14" x2="18" y2="14" stroke="#f43f5e" strokeWidth="2" />
            </g>
            <text
              x="92"
              y="68"
              fill="#f8fafc"
              fontFamily="Chakra Petch, sans-serif"
              fontWeight="700"
              fontSize="48"
              letterSpacing="3"
            >
              LEONIDA
            </text>
            <text
              x="332"
              y="68"
              fill="#f43f5e"
              fontFamily="Chakra Petch, sans-serif"
              fontWeight="700"
              fontSize="48"
              letterSpacing="2"
            >
              VI
            </text>
            <line x1="94" y1="84" x2="420" y2="84" stroke="#22d3ee" strokeOpacity="0.5" strokeWidth="1.4" />
            <text
              x="94"
              y="108"
              fill="#fbcfe8"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="500"
              fontSize="14.5"
              letterSpacing="4.5"
            >
              VICE CITY · LUCIA &amp; JASON
            </text>
          </svg>

          {/* Game Mode Switch */}
          <div className="mt-3">
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-[#94a3b8] uppercase">
              Game Mode
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSetGameMode('story')}
                className={`flex min-h-[42px] cursor-pointer flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition-colors ${
                  hud.gameMode === 'story'
                    ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="text-xs font-bold whitespace-nowrap">Story Mode</span>
                <span className="text-[10px] text-[#cbd5e1]/80">8 Missions · Earn &amp; Unlock</span>
              </button>
              <button
                type="button"
                onClick={() => onSetGameMode('sandbox')}
                className={`flex min-h-[42px] cursor-pointer flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition-colors ${
                  hud.gameMode === 'sandbox'
                    ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="text-xs font-bold whitespace-nowrap">Free-Roam Sandbox</span>
                <span className="text-[10px] text-[#cbd5e1]/80">All 12 Guns &amp; $50k Free</span>
              </button>
            </div>
          </div>

          {/* Protagonist Switcher + Custom GLB */}
          <div className="mt-3">
            <div className="mb-1.5 text-[10px] font-bold tracking-wider text-[#94a3b8] uppercase">
              Active Partner in Showcase
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectProtagonist('lucia')}
                className={`flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
                  selected === 'lucia'
                    ? 'border-[#f43f5e] bg-[#f43f5e]/25 text-white'
                    : 'border-white/12 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#f43f5e]" />
                <span>Lucia Caminos</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectProtagonist('jason')}
                className={`flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
                  selected === 'jason'
                    ? 'border-[#22d3ee] bg-[#22d3ee]/25 text-white'
                    : 'border-white/12 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#22d3ee]" />
                <span>Jason Duval</span>
              </button>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
              multiple
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#fbbf24]/45 bg-[#141c2b] px-3 text-xs font-semibold text-[#fde68a] hover:border-[#fbbf24]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">
                {hud.customGlbName[selected]
                  ? `3D Model Loaded: ${hud.customGlbName[selected]}`
                  : `Import Custom ${selected === 'lucia' ? 'Lucia' : 'Jason'} 3D (.GLB / .FBX / .OBJ)`}
              </span>
            </button>
          </div>

          {/* Launch / Continue CTAs */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {hud.hasSavedCareer && (
              <button
                type="button"
                onClick={onContinueCareer}
                className="flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#10b981]/60 bg-[#10b981]/20 px-4 text-xs font-bold text-[#6ee7b7] whitespace-nowrap hover:bg-[#10b981]/30"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Continue Career</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onStart(selected)}
              className="flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#f43f5e] px-5 text-sm font-bold text-white shadow-lg whitespace-nowrap transition-transform duration-150 hover:scale-[1.01] hover:bg-[#fb7185] active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play as {selected === 'lucia' ? 'Lucia' : 'Jason'}</span>
            </button>
          </div>
        </div>

        {/* Right Panel: Live 3D Customizer, Starter Ride & Settings */}
        <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#0b101a]/88 p-4 shadow-2xl sm:p-5">
          {/* Quick Outfit & Hair */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-[#94a3b8] uppercase">
              <span className="flex items-center gap-1">
                <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                Look &amp; Style
              </span>
              <button
                type="button"
                onClick={onToggleSunglasses}
                className={`flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                  shadesOn
                    ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-[#fde68a]'
                    : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <Glasses className="h-3 w-3" />
                <span>Shades {shadesOn ? 'ON' : 'OFF'}</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {OUTFITS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onSetOutfit(o.id)}
                  className={`flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 text-[11px] font-semibold whitespace-nowrap ${
                    activeOutfit === o.id
                      ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: o.swatch }}
                  />
                  <span>{o.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {HAIRSTYLES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSetHairStyle(h.id)}
                  className={`flex min-h-[34px] cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-semibold whitespace-nowrap ${
                    activeHair === h.id
                      ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: h.swatch }}
                  />
                  <span>{h.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Starter Showcase Ride */}
          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#94a3b8] uppercase">
              <Car className="h-3.5 w-3.5 text-[#22d3ee]" />
              <span>Showcase Starter Ride</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STARTER_RIDES.map((r) => (
                <button
                  key={r.kind}
                  type="button"
                  onClick={() => onSetStarterVehicle(r.kind)}
                  className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold whitespace-nowrap ${
                    hud.lobbyStarterVehicle === r.kind
                      ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics & Audio Volume */}
          <div className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#cbd5e1]">
                <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
                <span>Graphics</span>
              </span>
              <div className="flex gap-1">
                {(
                  [
                    { id: 'ultra_8k', label: '8K ULTRA' },
                    { id: 'high', label: '4K HIGH' },
                    { id: 'low', label: 'LOW' },
                  ] as const
                ).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSetGraphicsQuality(q.id)}
                    className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold uppercase whitespace-nowrap ${
                      hud.graphicsQuality === q.id
                        ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                        : 'border-white/10 bg-[#141c2b] text-[#94a3b8]'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#141c2b] text-[#22d3ee]"
              >
                {hud.muted ? (
                  <VolumeX className="h-4 w-4 text-rose-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#22d3ee]" />
                )}
              </button>
              <div className="flex flex-1 flex-col">
                <div className="flex items-center justify-between text-[10px] font-semibold text-[#cbd5e1]">
                  <span className="flex items-center gap-1">
                    <SlidersHorizontal className="h-3 w-3 text-[#22d3ee]" />
                    Master Volume
                  </span>
                  <span className="font-mono-num text-[#22d3ee]">
                    {hud.muted ? 'MUTED' : `${Math.round(hud.masterVolume * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(hud.masterVolume * 100)}
                  onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                  className="mt-1 h-1.5 w-full cursor-pointer accent-[#f43f5e]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Keybinds Bar */}
      <div className="border-t border-white/12 pt-2 text-[11px] leading-relaxed tracking-wide text-[#e2e8f0]/80">
        <span className="lg:hidden">
          Stick Move/Steer · Aim/Scope · Crouch · Dodge Roll · Partner Follow/Hold · Arms Bench
        </span>
        <span className="hidden lg:inline">
          WASD Move/Drive · LMB Fire / RMB Aim &amp; Scope · 1–= All 12 Guns · X Crouch · V Dodge Roll · G Partner Follow/Hold · E Shop/Interior · F Drive
        </span>
      </div>
    </div>
  );
};
