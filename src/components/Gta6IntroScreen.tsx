import React, { useCallback, useEffect, useState } from 'react';
import { Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { cinemaAudio } from '../game/cinemaAudio';

interface Gta6IntroScreenProps {
  worldLoadPct: number;
  hasCareerSave: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
  onContinue: () => void;
  onOpenLobby: () => void;
}

function BharatSkylineLogo() {
  return (
    <div className="pointer-events-none relative flex flex-col items-center">
      {/* Subtle warm saffron glow behind skyline silhouette */}
      <div
        aria-hidden="true"
        className="intro-logo-halo pointer-events-none absolute top-1/2 left-1/2 h-[150px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 sm:h-[190px] sm:w-[440px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245,158,11,0.32) 0%, rgba(234,88,12,0.18) 46%, rgba(9,12,20,0) 74%)',
        }}
      />

      <svg
        viewBox="0 0 640 198"
        className="relative z-10 h-[106px] w-auto overflow-visible drop-shadow-[0_12px_28px_rgba(0,0,0,0.86)] sm:h-[138px] md:h-[154px]"
        role="img"
        aria-label="BHARAT — Incredible Open-World"
      >
        <defs>
          <linearGradient id="bharatHorizonBar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ea580c" stopOpacity="0" />
            <stop offset="28%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#fef08a" />
            <stop offset="72%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bharatTitleMetal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#f8fafc" />
            <stop offset="82%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="bharatSkylineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#d97706" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#451a03" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Original Indian architectural skyline silhouette (towers, dome, India Gate arch, Sea Link pylon) */}
        <path
          d="
            M 62 100 L 88 100 L 88 78 L 106 78 L 106 58 L 122 58 L 122 100
            L 140 100 L 140 70 L 160 70 L 160 100
            L 176 100 L 176 66 L 182 48 L 188 66 L 188 100
            L 202 100 L 202 86 L 214 86
            C 214 64, 232 48, 246 40
            C 260 48, 278 64, 278 86
            L 290 86 L 290 100
            L 304 100 L 304 38 L 338 38 L 338 100
            L 329 100 L 329 76 C 329 66, 313 66, 313 76 L 313 100
            L 338 100 L 354 100 L 354 62 L 372 62 L 372 100
            L 388 100 L 404 40 L 410 40 L 426 100
            L 442 100 L 442 68 L 464 68 L 464 100
            L 480 100 L 480 54 L 502 54 L 502 100
            L 516 100 L 516 76 L 542 76 L 542 100
            L 578 100 L 578 104 L 62 104 Z
          "
          fill="url(#bharatSkylineGrad)"
          opacity="0.82"
        />

        {/* Sea Link cable accent */}
        <g stroke="#fef08a" strokeWidth="1" opacity="0.55">
          <line x1="407" y1="45" x2="378" y2="100" />
          <line x1="407" y1="52" x2="386" y2="100" />
          <line x1="407" y1="45" x2="438" y2="100" />
          <line x1="407" y1="52" x2="430" y2="100" />
        </g>

        <rect x="64" y="101" width="512" height="2.6" rx="1.3" fill="url(#bharatHorizonBar)" />

        <text
          x="320"
          y="156"
          textAnchor="middle"
          className="font-display"
          fontSize="84"
          fontWeight="700"
          letterSpacing="16"
          fill="url(#bharatTitleMetal)"
          stroke="#0a0d16"
          strokeWidth="8"
          paintOrder="stroke"
        >
          BHARAT
        </text>

        <text
          x="320"
          y="186"
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          letterSpacing="7"
          fill="#fde68a"
          opacity="0.96"
        >
          INCREDIBLE OPEN-WORLD
        </text>
      </svg>
    </div>
  );
}

export const Gta6IntroScreen: React.FC<Gta6IntroScreenProps> = ({
  worldLoadPct,
  hasCareerSave,
  muted,
  onToggleMute,
  onPlay,
  onContinue,
  onOpenLobby,
}) => {
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const unlockAndPlaySynth = useCallback(() => {
    if (muted) return;
    cinemaAudio.setMuted(false);
    cinemaAudio.startIntroSynth();
    setAudioUnlocked(true);
  }, [muted]);

  useEffect(() => {
    if (muted) {
      cinemaAudio.setMuted(true);
    } else if (audioUnlocked) {
      cinemaAudio.setMuted(false);
      cinemaAudio.startIntroSynth();
    }
  }, [muted, audioUnlocked]);

  useEffect(() => {
    return () => {
      cinemaAudio.stopIntroSynth();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        cinemaAudio.stopIntroSynth();
        onPlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onPlay]);

  const handlePlay = () => {
    cinemaAudio.stopIntroSynth();
    onPlay();
  };

  const handleContinue = () => {
    cinemaAudio.stopIntroSynth();
    onContinue();
  };

  const handleOpenLobby = () => {
    cinemaAudio.stopIntroSynth();
    onOpenLobby();
  };

  const handleSoundButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioUnlocked && !muted) {
      unlockAndPlaySynth();
      return;
    }
    if (muted) {
      setAudioUnlocked(true);
      cinemaAudio.setMuted(false);
      onToggleMute();
      cinemaAudio.startIntroSynth();
    } else {
      cinemaAudio.stopIntroSynth();
      onToggleMute();
    }
  };

  const loadPct = Math.max(0, Math.min(100, Math.round(worldLoadPct)));
  const isReady = loadPct >= 100;

  return (
    <div
      role="presentation"
      onClick={() => {
        if (!audioUnlocked && !muted) unlockAndPlaySynth();
      }}
      className="pointer-events-auto fixed inset-0 z-30 flex flex-col justify-between overflow-hidden text-white select-none"
    >
      {/* Feather-light edge scrims only — center viewport reveals 100% real unobstructed live 3D game */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#070a12]/88 via-[#070a12]/42 to-transparent"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
        <div className="text-[11px] font-medium tracking-[0.2em] text-amber-100/85 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] sm:text-xs">
          <span>Live 3D Showcase</span>
        </div>

        <button
          type="button"
          onClick={handleSoundButton}
          aria-label={muted ? 'Unmute intro music' : 'Mute intro music'}
          className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-md border border-white/20 bg-black/45 px-2.5 text-white/90 backdrop-blur-sm transition-colors hover:border-amber-300/50 hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-300" />
          ) : (
            <Volume2 className={`h-4 w-4 ${audioUnlocked ? 'text-amber-300' : 'text-white/85'}`} />
          )}
        </button>
      </header>

      {/* Open unobstructed live 3D hero / car / city center space */}
      <div className="pointer-events-none flex-1" aria-hidden="true" />

      {/* Lower-third floating BHARAT skyline logo + Play / Continue / 3D Lobby + minimal loading bar */}
      <footer className="relative z-10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="intro-rise mx-auto flex w-full max-w-4xl flex-col items-center">
          <BharatSkylineLogo />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-5 sm:gap-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePlay();
              }}
              className="font-display flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-md bg-gradient-to-r from-[#d97706] via-[#ea580c] to-[#f59e0b] px-8 py-2.5 text-sm font-bold tracking-[0.14em] whitespace-nowrap text-white uppercase shadow-[0_8px_28px_rgba(234,88,12,0.5)] transition-transform duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white active:scale-[0.97] sm:min-h-[48px] sm:px-10 sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Play Game</span>
            </button>

            {hasCareerSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleContinue();
                }}
                className="font-display flex min-h-[46px] cursor-pointer items-center gap-2 rounded-md border border-white/25 bg-black/50 px-6 py-2.5 text-sm font-semibold tracking-[0.1em] whitespace-nowrap text-white uppercase backdrop-blur-sm transition-colors hover:border-amber-300/70 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-400 active:scale-[0.97] sm:min-h-[48px]"
              >
                <span>Continue</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenLobby();
              }}
              className="font-display flex min-h-[46px] cursor-pointer items-center gap-2 rounded-md border border-white/25 bg-black/50 px-6 py-2.5 text-sm font-semibold tracking-[0.1em] whitespace-nowrap text-white uppercase backdrop-blur-sm transition-colors hover:border-amber-300/60 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-amber-400 active:scale-[0.97] sm:min-h-[48px]"
            >
              <SlidersHorizontal className="h-4 w-4 text-amber-300" />
              <span>3D Lobby</span>
            </button>
          </div>

          <div className="mt-5 flex w-full flex-col gap-2 sm:mt-6">
            <div className="flex items-center justify-between gap-4 text-[11px] text-white/85 sm:text-xs">
              <span className="intro-prompt font-medium tracking-[0.12em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                {isReady ? 'Press Enter or tap Play to begin' : 'Streaming city assets'}
              </span>
              <span className="font-mono-num text-xs font-bold text-amber-200">{loadPct}%</span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={loadPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="World streaming progress"
              className="h-[2px] w-full overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full bg-gradient-to-r from-[#ea580c] via-[#f59e0b] to-[#fde68a] transition-[transform] duration-300 ease-out"
                style={{
                  width: '100%',
                  transform: `scaleX(${loadPct / 100})`,
                  transformOrigin: 'left center',
                }}
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
