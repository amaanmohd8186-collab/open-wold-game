import React, { useRef, useState } from 'react';
import { Camera, Check, Eye, EyeOff, RotateCcw, Sliders, X } from 'lucide-react';
import { HudSnapshot, PhotoFilterId, PhotoModeState } from '../game/types';

export const PHOTO_FILTER_CSS: Record<PhotoFilterId, string> = {
  normal: 'none',
  neon_vice: 'contrast(1.18) saturate(1.45) hue-rotate(-8deg)',
  golden_sunset: 'sepia(0.28) saturate(1.38) contrast(1.08) brightness(1.04)',
  noir_bw: 'grayscale(1) contrast(1.32) brightness(0.96)',
};

const FILTER_OPTIONS: Array<{ id: PhotoFilterId; label: string }> = [
  { id: 'normal', label: 'Natural' },
  { id: 'neon_vice', label: 'Neon Vice' },
  { id: 'golden_sunset', label: 'Golden Hour' },
  { id: 'noir_bw', label: 'Noir B&W' },
];

interface PhotoModeOverlayProps {
  hud: HudSnapshot;
  onUpdatePhotoMode: (patch: Partial<PhotoModeState>) => void;
  onCaptureScreenshot: () => string | null;
  onExitPhotoMode: () => void;
}

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  hud,
  onUpdatePhotoMode,
  onCaptureScreenshot,
  onExitPhotoMode,
}) => {
  const pm = hud.photoMode;
  const [savedToast, setSavedToast] = useState(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const handleOrbitDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleOrbitMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    onUpdatePhotoMode({
      yaw: pm.yaw - dx * 0.008,
      pitch: Math.max(-0.55, Math.min(1.05, pm.pitch + dy * 0.006)),
    });
  };

  const handleOrbitUp = () => {
    dragRef.current.active = false;
  };

  const handleSnap = () => {
    const rawDataUrl = onCaptureScreenshot();
    if (!rawDataUrl) return;

    const triggerDownload = (url: string) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = `leonida-vi-${hud.protagonist}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2000);
    };

    const filterCss = PHOTO_FILTER_CSS[pm.filter];
    if (filterCss === 'none') {
      triggerDownload(rawDataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        triggerDownload(rawDataUrl);
        return;
      }
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0);
      triggerDownload(canvas.toDataURL('image/png'));
    };
    img.onerror = () => triggerDownload(rawDataUrl);
    img.src = rawDataUrl;
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      {/* Fullscreen Drag-to-Orbit Layer */}
      <div
        onPointerDown={handleOrbitDown}
        onPointerMove={handleOrbitMove}
        onPointerUp={handleOrbitUp}
        onPointerCancel={handleOrbitUp}
        className="pointer-events-auto absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        aria-label="Drag to orbit photo mode camera"
      />

      {pm.hideUi ? (
        <div className="pointer-events-auto relative z-10 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onUpdatePhotoMode({ hideUi: false })}
            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-[#0b101a]/88 px-3.5 text-xs font-semibold text-[#f8fafc] shadow-lg"
          >
            <Eye className="h-4 w-4 text-[#22d3ee]" />
            <span>Show UI</span>
          </button>
          <button
            type="button"
            onClick={handleSnap}
            className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#f43f5e] px-4 text-xs font-bold text-white shadow-lg"
          >
            <Camera className="h-4 w-4" />
            <span>Snap</span>
          </button>
        </div>
      ) : (
        <>
          {/* Top Bar */}
          <div className="pointer-events-auto relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#22d3ee]/40 bg-[#0b101a]/92 px-4 py-2.5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f43f5e]/20 text-[#fb7185]">
                <Camera className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-bold tracking-wide text-[#f8fafc] uppercase">
                  Leonida Photo Drone · {hud.district}
                </div>
                <div className="text-[11px] text-[#94a3b8]">
                  Drag anywhere to orbit · {hud.gameTimeFormatted} · Esc to return
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdatePhotoMode({ hideUi: true })}
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#141c2b] px-3 text-xs font-semibold text-[#e2e8f0] hover:border-[#22d3ee]"
              >
                <EyeOff className="h-4 w-4" />
                <span>Hide UI</span>
              </button>
              <button
                type="button"
                onClick={handleSnap}
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#f43f5e] px-4 text-xs font-bold text-white hover:bg-[#fb7185]"
              >
                {savedToast ? <Check className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                <span>{savedToast ? 'Saved PNG!' : 'Capture PNG'}</span>
              </button>
              <button
                type="button"
                onClick={onExitPhotoMode}
                aria-label="Exit Photo Mode"
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#141c2b] px-3 text-xs font-semibold text-[#f8fafc] hover:border-[#f43f5e]"
              >
                <X className="h-4 w-4" />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Bottom Controls Panel */}
          <div className="pointer-events-auto relative z-10 mx-auto w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b101a]/94 p-3.5 shadow-2xl">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
                <Sliders className="h-3.5 w-3.5" />
                Camera &amp; Color Grading
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdatePhotoMode({
                    fov: 52,
                    filter: 'normal',
                    pitch: 0.25,
                    heightOffset: 1.4,
                    orbitDist: 6.2,
                  })
                }
                className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#141c2b] px-2.5 text-[11px] font-semibold text-[#cbd5e1] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Lens</span>
              </button>
            </div>

            {/* Filter Presets */}
            <div className="grid grid-cols-4 gap-1.5">
              {FILTER_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdatePhotoMode({ filter: f.id })}
                  className={`min-h-[44px] cursor-pointer rounded-xl border px-2 text-xs font-semibold transition-colors ${
                    pm.filter === f.id
                      ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1] hover:border-[#22d3ee]/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Lens Sliders */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-[11px] text-[#cbd5e1]">
                <div className="flex justify-between">
                  <span>Lens FOV</span>
                  <span className="font-mono-num font-bold text-[#22d3ee]">{Math.round(pm.fov)}°</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={85}
                  value={Math.round(pm.fov)}
                  onChange={(e) => onUpdatePhotoMode({ fov: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-[#22d3ee]"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] text-[#cbd5e1]">
                <div className="flex justify-between">
                  <span>Drone Distance</span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">{pm.orbitDist.toFixed(1)}m</span>
                </div>
                <input
                  type="range"
                  min={2.5}
                  max={18}
                  step={0.5}
                  value={pm.orbitDist}
                  onChange={(e) => onUpdatePhotoMode({ orbitDist: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-[#f43f5e]"
                />
              </label>

              <label className="flex flex-col gap-1 text-[11px] text-[#cbd5e1]">
                <div className="flex justify-between">
                  <span>Drone Elevation</span>
                  <span className="font-mono-num font-bold text-[#34d399]">
                    {pm.heightOffset.toFixed(1)}m
                  </span>
                </div>
                <input
                  type="range"
                  min={-0.4}
                  max={6}
                  step={0.2}
                  value={pm.heightOffset}
                  onChange={(e) => onUpdatePhotoMode({ heightOffset: Number(e.target.value) })}
                  className="h-1.5 w-full cursor-pointer accent-[#10b981]"
                />
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
