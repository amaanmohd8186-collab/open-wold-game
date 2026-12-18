import React from 'react';
import {
  Box,
  Camera,
  Layers,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHAPTER_MISSIONS } from '../game/data';
import type { ActiveRenderMode, RenderModePreference } from '../game/renderMode';
import { AudioMixerSettings, GraphicsQuality, HudSnapshot } from '../game/types';

interface PauseModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onReturnTitle: () => void;
  onSaveGame: () => void;
  onSetGraphicsQuality: (q: GraphicsQuality) => void;
  onSetMasterVolume: (vol: number) => void;
  onToggleMute: () => void;
  onSetAudioMixer?: (patch: Partial<AudioMixerSettings>) => void;
  onRetryLastMission?: () => void;
  onOpenPhotoMode?: () => void;
  onOpenStats?: () => void;
  onToggleAutoDrs?: () => void;
  renderModePreference?: RenderModePreference;
  activeRenderMode?: ActiveRenderMode;
  webglSupported?: boolean;
  onSetRenderMode?: (pref: RenderModePreference) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  hud,
  onResume,
  onReturnTitle,
  onSaveGame,
  onSetGraphicsQuality,
  onSetMasterVolume,
  onToggleMute,
  onSetAudioMixer,
  onRetryLastMission,
  onOpenPhotoMode,
  onOpenStats,
  onToggleAutoDrs,
  renderModePreference = 'auto',
  activeRenderMode = '3d',
  webglSupported = true,
  onSetRenderMode,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e17]/84 p-4">
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#f43f5e]/45 bg-[#111827] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#22d3ee] uppercase">
            Paused · {hud.district}
          </div>
          <span className="text-[11px] font-bold tracking-wider text-[#fbbf24] uppercase">
            {hud.gameMode === 'sandbox' ? 'Sandbox' : 'Story'}
          </span>
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#f8fafc]">
          Bharat Grand Open-World VI
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-3 border-y border-white/10 py-3 text-center">
          <div>
            <div className="font-mono-num text-lg font-bold text-[#34d399]">
              ${hud.cash.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Cash</div>
          </div>
          <div>
            <div className="font-mono-num text-lg font-bold text-[#f8fafc]">
              {hud.completedChapters.length}/{CHAPTER_MISSIONS.length}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Missions · {hud.kills} KO</div>
          </div>
          <div>
            <div className="font-mono-num text-lg font-bold text-[#fb7185]">
              {hud.discoveredDistricts.length}/{hud.totalDistricts}
            </div>
            <div className="text-[11px] text-[#cbd5e1]/75">Districts</div>
          </div>
        </div>

        {/* Quick Tools Row */}
        {(onOpenPhotoMode || onOpenStats || (hud.lastFailedChapterId && onRetryLastMission)) && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            {onOpenPhotoMode && (
              <button
                type="button"
                onClick={onOpenPhotoMode}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#22d3ee]/45 bg-[#141c2b] px-3 text-xs font-semibold text-[#67e8f9] hover:border-[#22d3ee]"
              >
                <Camera className="h-4 w-4" />
                <span>Photo Drone</span>
              </button>
            )}
            {onOpenStats && (
              <button
                type="button"
                onClick={onOpenStats}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#fbbf24]/45 bg-[#141c2b] px-3 text-xs font-semibold text-[#fde68a] hover:border-[#fbbf24]"
              >
                <Trophy className="h-4 w-4" />
                <span>Career &amp; Skills</span>
              </button>
            )}
            {hud.lastFailedChapterId && onRetryLastMission && (
              <button
                type="button"
                onClick={onRetryLastMission}
                className="col-span-2 flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#f43f5e]/55 bg-[#f43f5e]/15 px-3 text-xs font-bold text-[#fda4af] hover:bg-[#f43f5e]/25"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retry Last Failed Mission</span>
              </button>
            )}
          </div>
        )}

        {/* Graphics Quality & Audio Mixer Settings */}
        <div className="mt-3.5 space-y-3 rounded-xl border border-white/10 bg-[#0b101a] p-3">
          {onSetRenderMode && (
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1]">
                {activeRenderMode === '2d' ? (
                  <Layers className="h-3.5 w-3.5 text-[#22d3ee]" />
                ) : (
                  <Box className="h-3.5 w-3.5 text-[#f59e0b]" />
                )}
                <span>Display Mode</span>
              </span>
              <div className="flex gap-1">
                {(
                  [
                    { id: 'auto', label: 'AUTO', disabled: false },
                    { id: '3d', label: '3D', disabled: !webglSupported },
                    { id: '2d', label: '2D', disabled: false },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={m.disabled}
                    title={m.disabled ? 'WebGL2 3D GPU not detected on this device' : undefined}
                    onClick={() => onSetRenderMode(m.id)}
                    className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 py-1 text-[10px] font-bold uppercase whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 ${
                      renderModePreference === m.id
                        ? 'border-[#fbbf24] bg-[#fbbf24]/20 text-white'
                        : 'border-white/12 bg-[#141c2b] text-[#94a3b8]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1]">
              <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>Graphics Quality</span>
            </span>
            <div className="flex gap-1">
              {(activeRenderMode === '2d'
                ? ([
                    { id: 'high', label: 'HD' },
                    { id: 'low', label: 'FAST' },
                  ] as const)
                : ([
                    { id: 'ultra_8k', label: '8K ULTRA' },
                    { id: 'high', label: '4K HIGH' },
                    { id: 'low', label: 'LOW' },
                  ] as const)
              ).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSetGraphicsQuality(q.id)}
                  className={`min-h-[34px] cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold uppercase whitespace-nowrap ${
                    (activeRenderMode === '2d' && q.id === 'high' && hud.graphicsQuality !== 'low') ||
                    hud.graphicsQuality === q.id
                      ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                      : 'border-white/12 bg-[#141c2b] text-[#94a3b8]'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {onToggleAutoDrs && activeRenderMode === '3d' && (
            <button
              type="button"
              onClick={onToggleAutoDrs}
              className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between rounded-lg border px-3 text-[11px] font-semibold ${
                hud.autoDrs
                  ? 'border-[#10b981]/60 bg-[#10b981]/15 text-[#6ee7b7]'
                  : 'border-white/10 bg-[#141c2b] text-[#94a3b8]'
              }`}
            >
              <span>Auto 60 FPS Lock (Dynamic Resolution)</span>
              <span>{hud.autoDrs ? 'ACTIVE' : '100% LOCKED'}</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#141c2b] text-[#22d3ee]"
            >
              {hud.muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#22d3ee]" />
              )}
            </button>
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#cbd5e1]">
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

          {onSetAudioMixer && (
            <div className="space-y-2 border-t border-white/10 pt-2.5">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'sfx', label: 'SFX', val: hud.audioMixer.sfx },
                    { key: 'radio', label: 'Radio', val: hud.audioMixer.radio },
                    { key: 'ambience', label: 'City', val: hud.audioMixer.ambience },
                  ] as const
                ).map((ch) => (
                  <label key={ch.key} className="flex flex-col gap-1 text-[10px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>{ch.label}</span>
                      <span className="font-mono-num text-[#22d3ee]">{Math.round(ch.val * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(ch.val * 100)}
                      onChange={(e) =>
                        onSetAudioMixer({ [ch.key]: Number(e.target.value) / 100 })
                      }
                      className="h-1.5 w-full cursor-pointer accent-[#22d3ee]"
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onSetAudioMixer({ bassBoost: !hud.audioMixer.bassBoost })}
                className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between rounded-lg border px-3 text-[11px] font-semibold ${
                  hud.audioMixer.bassBoost
                    ? 'border-[#f43f5e] bg-[#f43f5e]/15 text-[#fda4af]'
                    : 'border-white/10 bg-[#141c2b] text-[#94a3b8]'
                }`}
              >
                <span>Deep Bass Boost EQ</span>
                <span>{hud.audioMixer.bassBoost ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-3.5 hidden space-y-1 text-[11px] text-[#cbd5e1]/85 md:block">
          <div>WASD Move/Drive · T Special Skill · Shift+P Photo Drone · Shift+B K9 Rex</div>
          <div>Shift+H Clean HUD · X Crouch · V Roll · G Partner · F Ride · Tab Switch</div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[46px] flex-1 cursor-pointer rounded-xl bg-[#f43f5e] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap hover:bg-[#fb7185]"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onSaveGame}
            className="flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#10b981]/50 bg-[#10b981]/15 px-3.5 py-2 text-xs font-bold text-[#6ee7b7] whitespace-nowrap hover:bg-[#10b981]/25"
          >
            <Save className="h-4 w-4" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[46px] cursor-pointer rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-[#f8fafc] whitespace-nowrap hover:bg-white/5"
          >
            Lobby
          </button>
        </div>
      </div>
    </div>
  );
};
