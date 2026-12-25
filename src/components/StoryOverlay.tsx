import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Heart,
  MapPin,
  Phone,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import type { LeonidaEngine } from '../game/engine';
import {
  STORY_CHAPTERS,
  STORY_ENDINGS,
  type StoryEndingId,
  type StoryUiState,
} from '../game/bharatStorySystem';

interface StoryOverlayProps {
  visible: boolean;
  getEngine: () => LeonidaEngine | null;
}

export function StoryOverlay({ visible, getEngine }: StoryOverlayProps) {
  const [story, setStory] = useState<StoryUiState | null>(null);
  const [expanded, setExpanded] = useState(false);
  const lastJsonRef = useRef('');

  useEffect(() => {
    if (!visible) return;
    const poll = () => {
      const next = getEngine()?.getBharatStoryState?.() ?? null;
      if (!next) return;
      const serialized = JSON.stringify(next);
      if (serialized !== lastJsonRef.current) {
        lastJsonRef.current = serialized;
        setStory(next);
      }
    };
    poll();
    const id = window.setInterval(poll, 340);
    return () => window.clearInterval(id);
  }, [visible, getEngine]);

  if (!visible || !story) return null;

  const ch = story.activeChapter;
  const eng = () => getEngine();
  const doneCount = story.completedIds.length;
  const chosenEndingDef = story.selectedEnding
    ? STORY_ENDINGS.find((e) => e.id === story.selectedEnding) ?? null
    : null;

  const renderEndingIcon = (id: StoryEndingId) => {
    if (id === 'duty') return <Shield className="h-5 w-5 text-cyan-300" />;
    if (id === 'kingpin') return <Crown className="h-5 w-5 text-amber-300" />;
    return <Heart className="h-5 w-5 text-rose-300" />;
  };

  return (
    <>
      {/* Sleek GTA-6 Left Pill tucked below Minimap (collapsed by default so zero overlap) */}
      <div className="fixed left-2 top-[102px] z-20 flex flex-col gap-1 sm:left-3 sm:top-[126px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (!story.started) {
                eng()?.startBharatStory?.();
              } else {
                eng()?.toggleBharatStoryJournal?.();
              }
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-200 backdrop-blur-md transition hover:border-amber-300/70 hover:bg-black/75"
          >
            <BookOpen className="h-3 w-3 text-amber-400" />
            <span>
              {story.started && ch
                ? `CH ${ch.id} · ${story.distToTargetM}m`
                : story.started
                  ? `STORY ${doneCount}/${STORY_CHAPTERS.length}`
                  : 'STORY'}
            </span>
            {!story.started && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />}
          </button>

          {story.started && ch && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? 'Collapse story card' : 'Expand story card'}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/80 backdrop-blur-md hover:border-amber-300/60 hover:text-white"
            >
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>

        {/* Expandable Compact Objective Card */}
        {expanded && story.started && ch && !story.introCardOpen && !story.journalOpen && !story.endingModalOpen && (
          <div className="w-[215px] rounded-xl border border-white/15 bg-black/70 p-2 text-[9.5px] text-white shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate font-mono text-[8.5px] font-black tracking-wider text-amber-300 uppercase">
                {ch.locationName}
              </span>
              <span className="font-mono text-[8.5px] font-bold text-rose-200">
                Trust {story.trust}%
              </span>
            </div>
            <p className="mt-1 line-clamp-2 leading-snug text-white/85">{ch.objective}</p>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all"
                style={{ width: `${story.trust}%` }}
              />
            </div>
            <div className="mt-2 flex gap-1">
              <button
                type="button"
                onClick={() => eng()?.openBharatStoryCall?.()}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded bg-white/15 py-0.5 text-[9px] font-bold text-amber-200 hover:bg-white/25"
              >
                <Phone className="h-2.5 w-2.5" />
                <span>Call</span>
              </button>
              <button
                type="button"
                onClick={() => eng()?.teleportToBharatStoryTarget?.()}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded bg-cyan-500/85 py-0.5 text-[9px] font-bold text-[#04141d] hover:bg-cyan-400"
              >
                <MapPin className="h-2.5 w-2.5" />
                <span>Go</span>
              </button>
              <button
                type="button"
                onClick={() => eng()?.completeBharatStoryChapter?.()}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded bg-emerald-500/90 py-0.5 text-[9px] font-bold text-[#041a10] hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-2.5 w-2.5" />
                <span>Done</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Cinematic Chapter Intro Card */}
      {story.introCardOpen && ch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-4 backdrop-blur-sm">
          <div className="relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-400/75 bg-gradient-to-b from-[#1e1208] via-[#120b09] to-[#09080c] p-5 text-white shadow-[0_24px_80px_rgba(0,0,0,0.92)]">
            <div className="flex items-center justify-between">
              <span className="rounded bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-black tracking-[0.18em] text-amber-300 uppercase">
                {ch.actTitle}
              </span>
              <span className="font-mono text-[10px] font-bold text-white/60">
                CHAPTER {ch.id} / {STORY_CHAPTERS.length}
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-black tracking-tight text-amber-100 sm:text-2xl">
              {ch.title}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-amber-400/90">
              {ch.hindiTag}
            </p>

            {ch.villainCard && (
              <div className="mt-3 rounded-xl border border-rose-400/35 bg-rose-950/35 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black tracking-wider text-rose-200 uppercase">
                    {ch.villainCard.name}
                  </span>
                  <span className="text-[10px] font-semibold text-rose-300/80">
                    {ch.villainCard.alias}
                  </span>
                </div>
                <p className="mt-1 text-[11px] italic text-white/85">
                  &ldquo;{ch.villainCard.quote}&rdquo;
                </p>
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-white/80">
              {ch.summary}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                Reward: +₹{ch.rewardCash.toLocaleString('en-IN')}
              </span>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-200">
                +{ch.rewardRespect} Respect
              </span>
              <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-cyan-200">
                Spot: {ch.locationName}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => eng()?.openBharatStoryCall?.()}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-[#120b02] hover:bg-amber-300"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start &amp; Answer Call</span>
              </button>
              <button
                type="button"
                onClick={() => eng()?.teleportToBharatStoryTarget?.()}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Go There</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hinglish Phone / Radio Call + Moral Choice Panel */}
      {story.callOpen && ch && !story.introCardOpen && !story.endingModalOpen && (
        <div className="fixed bottom-12 right-3 z-40 w-[310px] max-w-[92vw] overflow-hidden rounded-2xl border border-emerald-400/65 bg-[#071110]/95 text-white shadow-[0_18px_48px_rgba(0,0,0,0.85)] backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 bg-emerald-950/60 px-3.5 py-2">
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 animate-pulse text-emerald-300" />
              <span className="font-mono text-[10px] font-black tracking-wider text-emerald-200 uppercase">
                Live Call · CH {ch.id}
              </span>
            </div>
            <button
              type="button"
              onClick={() => eng()?.closeBharatStoryCall?.()}
              className="cursor-pointer rounded p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close call"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-[260px] space-y-2 overflow-y-auto p-3 text-[11px]">
            {ch.callLines.map((line, i) => (
              <div
                key={i}
                className="rounded-xl border border-white/10 bg-white/5 p-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-amber-300">{line.speaker}</span>
                  <span className="text-[9px] font-semibold text-white/50">{line.role}</span>
                </div>
                <p className="mt-0.5 leading-snug text-white/90">&ldquo;{line.text}&rdquo;</p>
              </div>
            ))}

            {ch.choice && !story.choiceMadeForChapter && (
              <div className="space-y-1.5 rounded-xl border border-amber-400/40 bg-amber-950/30 p-2">
                <p className="text-[10px] font-black text-amber-200">
                  {ch.choice.prompt}
                </p>
                {ch.choice.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => eng()?.pickBharatStoryChoice?.(opt.id)}
                    className="w-full cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-left transition hover:border-amber-300 hover:bg-amber-400/20"
                  >
                    <div className="text-[10.5px] font-black text-white">{opt.label}</div>
                    <div className="text-[9px] text-amber-100/80">{opt.subtitle}</div>
                  </button>
                ))}
              </div>
            )}

            {story.lastReply && (
              <div className="rounded-xl border border-cyan-400/40 bg-cyan-950/35 p-2">
                <div className="text-[10px] font-black text-cyan-300">{story.lastReply.speaker}</div>
                <p className="mt-0.5 text-[10.5px] italic text-white/90">
                  &ldquo;{story.lastReply.text}&rdquo;
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-1.5 border-t border-white/10 p-2">
            <button
              type="button"
              onClick={() => eng()?.teleportToBharatStoryTarget?.()}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-cyan-500/85 py-1.5 text-[10px] font-black text-[#04141d] hover:bg-cyan-400"
            >
              <MapPin className="h-3 w-3" />
              <span>Go to Spot</span>
            </button>
            <button
              type="button"
              onClick={() => eng()?.completeBharatStoryChapter?.()}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-emerald-400 py-1.5 text-[10px] font-black text-[#041a10] hover:bg-emerald-300"
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Complete Ch.{ch.id}</span>
            </button>
          </div>
        </div>
      )}

      {/* Story Journal Modal (All 3 Acts + Meters) */}
      {story.journalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4 backdrop-blur-sm">
          <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/65 bg-[#100b08] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-950/70 to-rose-950/50 px-5 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <h2 className="text-base font-black tracking-wide text-amber-100">
                    OP-SINDHOOR: Gully se Antariksh
                  </h2>
                </div>
                <p className="text-[10.5px] text-amber-200/80">
                  Underworld Kingpin · Spy Betrayal Duo · Family Revenge
                </p>
              </div>
              <button
                type="button"
                onClick={() => eng()?.toggleBharatStoryJournal?.(false)}
                className="cursor-pointer rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Close journal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 border-b border-white/10 bg-black/30 px-5 py-2.5 text-[10px]">
              <div>
                <div className="flex justify-between font-bold text-rose-200">
                  <span>Arjun ↔ Kavya</span>
                  <span>{story.trust}%</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-rose-400" style={{ width: `${story.trust}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-bold text-cyan-200">
                  <span>Family Revenge</span>
                  <span>{story.familyVengeance}%</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-cyan-400" style={{ width: `${story.familyVengeance}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-bold text-amber-200">
                  <span>Kingpin Power</span>
                  <span>{story.kingpinPower}%</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${story.kingpinPower}%` }} />
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {STORY_CHAPTERS.map((item, idx) => {
                const isDone = story.completedIds.includes(item.id);
                const isCurrent = idx === story.currentChapterIndex;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 ${
                      isCurrent
                        ? 'border-amber-400/80 bg-amber-500/12'
                        : isDone
                          ? 'border-emerald-500/40 bg-emerald-950/20'
                          : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9.5px] font-black text-amber-300">
                          CH {item.id}
                        </span>
                        <span className="truncate text-xs font-black text-white">
                          {item.title}
                        </span>
                        {isDone && (
                          <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[8.5px] font-black text-emerald-300">
                            DONE
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-white/70">
                        {item.actTitle} · {item.locationName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => eng()?.jumpToBharatStoryChapter?.(idx)}
                      className="shrink-0 cursor-pointer rounded-lg bg-amber-400 px-3 py-1 text-[10px] font-black text-[#120b02] hover:bg-amber-300"
                    >
                      {isCurrent ? 'Play' : 'Jump'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-5 py-2.5">
              <button
                type="button"
                onClick={() => eng()?.replayBharatStory?.()}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[10.5px] font-bold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart Story</span>
              </button>
              <button
                type="button"
                onClick={() => eng()?.toggleBharatStoryJournal?.(false)}
                className="cursor-pointer rounded-lg bg-amber-400 px-4 py-1.5 text-[10.5px] font-black text-[#120b02] hover:bg-amber-300"
              >
                Back to Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3-Ending Finale Modal */}
      {story.endingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-400/80 bg-gradient-to-b from-[#1a1008] to-[#08070b] p-5 text-white shadow-2xl">
            <div className="text-center">
              <span className="rounded bg-amber-400/20 px-3 py-0.5 font-mono text-[10px] font-black tracking-[0.2em] text-amber-300 uppercase">
                OP-SINDHOOR · FINALE
              </span>
              <h2 className="mt-2 text-2xl font-black text-amber-100">
                {chosenEndingDef ? chosenEndingDef.title : 'Apna Aakhiri Faisla Chuno'}
              </h2>
              <p className="mt-1 text-xs text-white/75">
                {chosenEndingDef
                  ? chosenEndingDef.summary
                  : `Trust: ${story.trust}% · Kingpin Power: ${story.kingpinPower}% · Family Revenge: ${story.familyVengeance}%`}
              </p>
            </div>

            {!chosenEndingDef && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {STORY_ENDINGS.map((end) => (
                  <button
                    key={end.id}
                    type="button"
                    onClick={() => eng()?.selectBharatStoryEnding?.(end.id)}
                    className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-white/15 bg-white/5 p-3 text-left transition hover:border-amber-300 hover:bg-amber-400/15"
                  >
                    <div className="flex items-center gap-2">
                      {renderEndingIcon(end.id)}
                      <span className="font-mono text-[9px] font-black text-amber-300 uppercase">
                        {end.badge}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-black text-white">{end.title}</div>
                      <div className="text-[10px] text-amber-200/80">{end.hindiTitle}</div>
                    </div>
                    <p className="text-[10px] leading-snug text-white/75">{end.summary}</p>
                    <span className="mt-auto rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                      +₹{end.bonusCash.toLocaleString('en-IN')}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => eng()?.replayBharatStory?.()}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Story</span>
              </button>
              <button
                type="button"
                onClick={() => eng()?.closeBharatStoryEnding?.()}
                className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2 text-xs font-black text-[#120b02] hover:bg-amber-300"
              >
                Free Roam Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
