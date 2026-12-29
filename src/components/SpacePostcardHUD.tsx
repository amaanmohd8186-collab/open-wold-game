import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Flag,
  Globe,
  Image as ImageIcon,
  Moon,
  Music,
  Rocket,
  Sparkles,
  Store,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import { SOLAR_BODIES } from '../game/spaceMoonSystem';

interface PostcardItem {
  id: number;
  title: string;
  url: string;
  date: string;
}

interface SpacePostcardHUDProps {
  hud: HudSnapshot;
  onLaunchToSpace: () => void;
  onEnterSolarSystem: () => void;
  onLandOnMoon: () => void;
  onFocusBody: (id: string) => void;
  onPlantFlag: () => void;
  onReturnToEarth: () => void;
  onOrbitSpace: (dx: number, dy: number) => void;
  onZoomSpace: (deltaY: number) => void;
  onCycleMusicalHorn: () => void;
  onTakePostcard: () => void;
  onOpenBazaar?: () => void;
}

function loadPostcards(): PostcardItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem('bharat_postcards') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export const SpacePostcardHUD: React.FC<SpacePostcardHUDProps> = ({
  hud,
  onLaunchToSpace,
  onEnterSolarSystem,
  onLandOnMoon,
  onFocusBody,
  onPlantFlag,
  onReturnToEarth,
  onOrbitSpace,
  onZoomSpace,
  onCycleMusicalHorn,
  onTakePostcard,
  onOpenBazaar,
}) => {
  const [albumOpen, setAlbumOpen] = useState(false);
  const [postcards, setPostcards] = useState<PostcardItem[]>([]);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [meterActive, setMeterActive] = useState(false);
  const dragRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const onMeter = (e: Event) => {
      setMeterActive(Boolean((e as CustomEvent<boolean>).detail));
    };
    window.addEventListener('bharat:meter_active', onMeter);
    return () => window.removeEventListener('bharat:meter_active', onMeter);
  }, []);

  if (hud.phase !== 'playing') return null;

  const space = hud.spaceState;
  const inSpace = Boolean(space && space.mode !== 'none');

  const openAlbum = () => {
    setPostcards(loadPostcards());
    setAlbumOpen(true);
  };

  const deleteCard = (id: number) => {
    const next = postcards.filter((p) => p.id !== id);
    setPostcards(next);
    try {
      localStorage.setItem('bharat_postcards', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const clearAll = () => {
    setPostcards([]);
    try {
      localStorage.removeItem('bharat_postcards');
    } catch {
      // ignore
    }
  };

  // Normal outdoor sleek GTA 6 bottom pill dock — auto-hides during active minigames/hotwire/jobs so zero overlaps
  if (!inSpace) {
    const busyMinigame = Boolean(
      meterActive ||
        hud.hudMinimal ||
        hud.activeModal ||
        hud.photoMode.active ||
        hud.hotwireState ||
        hud.dhabaShiftState ||
        hud.gullyCricketState ||
        hud.danceMiniGame ||
        hud.shootingRangeState ||
        hud.activeBoxingMatch ||
        hud.robberyState ||
        hud.activeJob ||
        hud.activeRace,
    );
    if (busyMinigame) return null;
    return (
      <>
        <div className="pointer-events-auto fixed bottom-2 left-1/2 z-20 flex max-w-[92vw] -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#080d17]/82 px-2 py-1 text-slate-100 shadow-lg">
          <button
            type="button"
            onClick={onLaunchToSpace}
            title="Launch Rocket to Moon & Solar System"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-orange-600/90 px-2 py-1 text-[10px] font-bold text-white transition hover:bg-orange-500 active:scale-95"
          >
            <Rocket className="h-3 w-3" />
            <span className="hidden sm:inline">Moon</span>
          </button>
          <button
            type="button"
            onClick={onTakePostcard}
            title="Save State Monument Postcard Selfie"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold text-amber-200 transition hover:bg-white/20 active:scale-95"
          >
            <Camera className="h-3 w-3" />
            <span className="hidden sm:inline">Selfie</span>
          </button>
          <button
            type="button"
            onClick={openAlbum}
            title="Open Postcard Album"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold text-sky-200 transition hover:bg-white/20 active:scale-95"
          >
            <ImageIcon className="h-3 w-3" />
            <span>{hud.postcardCount ?? 0}</span>
          </button>
          <button
            type="button"
            onClick={onCycleMusicalHorn}
            title="Play Musical Desi Pressure Horn"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold text-emerald-200 transition hover:bg-white/20 active:scale-95"
          >
            <Music className="h-3 w-3" />
          </button>
          {onOpenBazaar && (
            <button
              type="button"
              onClick={onOpenBazaar}
              title="Open State Cities & Authentic GI Items Bazaar"
              className="flex cursor-pointer items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-[10px] font-black text-slate-950 transition hover:bg-amber-300 active:scale-95"
            >
              <Store className="h-3 w-3" />
              <span>{hud.currentCityName ? hud.currentCityName.split(' ')[0] : 'Cities'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('bharat:toggle_asia_gym'))}
            title="Asia Cup, Gym, Meter Down Auto, Metro & Modes"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-orange-500/25 px-2 py-1 text-[10px] font-extrabold text-amber-200 transition hover:bg-orange-500/40 active:scale-95"
          >
            <Trophy className="h-3 w-3 text-amber-300" />
            <span>Hub</span>
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('bharat:toggle_pro_pack'))}
            title="Bharat Pro Pack: Wraps, Business, Ghost & FX"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-cyan-500/20 px-2 py-1 text-[10px] font-extrabold text-cyan-200 transition hover:bg-cyan-500/35 active:scale-95"
          >
            <Sparkles className="h-3 w-3 text-cyan-300" />
            <span>Pro</span>
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('bharat:cycle_vision'))}
            title="Cycle Camera Optics: Normal / Night-Vision / Thermal"
            className="flex cursor-pointer items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-1 text-[10px] font-extrabold text-emerald-200 transition hover:bg-emerald-500/35 active:scale-95"
          >
            <Eye className="h-3 w-3 text-emerald-300" />
            <span className="hidden sm:inline">Optics</span>
          </button>
        </div>

        {albumOpen && (
          <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
            <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-amber-400/40 bg-[#0b1120] text-slate-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-amber-300" />
                  <h2 className="text-sm font-black tracking-wide uppercase">Postcard Album ({postcards.length})</h2>
                </div>
                <div className="flex items-center gap-2">
                  {postcards.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="rounded-lg bg-red-950/80 px-2.5 py-1 text-[11px] font-bold text-red-200 hover:bg-red-900"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAlbumOpen(false)}
                    className="rounded-lg bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto p-4">
                {postcards.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    Abhi koi postcard save nahi hai. Kisi monument ya chaand par Selfie dabao!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {postcards.map((card) => (
                      <div key={card.id} className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
                        <img src={card.url} alt={card.title} className="h-36 w-full object-cover" />
                        <div className="flex items-center justify-between px-3 py-2">
                          <div>
                            <div className="text-xs font-bold text-amber-200">{card.title}</div>
                            <div className="text-[10px] text-slate-400">{card.date}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteCard(card.id)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // ---- SPACE / LAUNCH / SOLAR SYSTEM / MOON UI ----
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: e.clientX, y: e.clientY, active: true };
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    onOrbitSpace(dx, dy);
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    onZoomSpace(e.deltaY);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-40 select-none">
      {/* Full-viewport transparent drag/zoom capture for 3D Solar System & Moon orbit */}
      {space!.mode !== 'launch' && (
        <div
          className="pointer-events-auto absolute inset-0 cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
        />
      )}

      {/* Minimal Top-Center Title / Fact Badge */}
      <div className="pointer-events-none absolute top-4 left-1/2 w-[min(92vw,440px)] -translate-x-1/2 rounded-xl border border-slate-700/80 bg-[#020617]/90 px-4 py-2 text-center text-slate-100 shadow-xl">
        <div className="text-sm font-black tracking-wide text-amber-300">{space!.bodyTitle}</div>
        <div className="mt-0.5 text-[11px] text-slate-300">{space!.bodyFact}</div>
        {space!.mode === 'launch' && (
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-orange-500 transition-all duration-100"
              style={{ width: `${Math.round(space!.launchProgress * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Side Panels) */}
      {space!.mode !== 'launch' && (
        <div className="pointer-events-auto absolute bottom-4 left-1/2 flex w-[min(95vw,820px)] -translate-x-1/2 flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex items-center gap-1 rounded-full border border-slate-700 bg-[#020617]/92 px-3 py-1 text-[10px] font-bold tracking-wide text-slate-200 uppercase hover:bg-slate-800"
          >
            {dockCollapsed ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          {!dockCollapsed && (
            <div className="flex w-full flex-col gap-2 rounded-2xl border border-slate-700/90 bg-[#020617]/92 p-2.5 text-slate-100 shadow-2xl">
              {space!.mode === 'solar_system' && (
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {SOLAR_BODIES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onFocusBody(b.id)}
                      className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                        space!.focusBody === b.id
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {b.id.charAt(0).toUpperCase() + b.id.slice(1)}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                {space!.mode === 'solar_system' ? (
                  <button
                    type="button"
                    onClick={onLandOnMoon}
                    className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-black text-white hover:bg-sky-500 active:scale-95"
                  >
                    <Moon className="h-4 w-4" />
                    <span>Land on Moon (Chaand)</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onPlantFlag}
                      className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-black text-white hover:bg-orange-500 active:scale-95"
                    >
                      <Flag className="h-4 w-4" />
                      <span>{space!.flagPlanted ? 'Move Tiranga Flag' : 'Plant Tiranga Flag'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onEnterSolarSystem}
                      className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 active:scale-95"
                    >
                      <Globe className="h-4 w-4" />
                      <span>Solar System</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onTakePostcard}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-slate-700 active:scale-95"
                >
                  <Camera className="h-4 w-4" />
                  <span>Selfie</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToEarth}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-black text-white hover:bg-emerald-600 active:scale-95"
                >
                  <Rocket className="h-4 w-4" />
                  <span>Back to India</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
