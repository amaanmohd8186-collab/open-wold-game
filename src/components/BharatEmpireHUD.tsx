import React, { useState } from 'react';
import {
  Building2,
  Car,
  CloudRain,
  Crosshair,
  Crown,
  Disc3,
  Flame,
  Paintbrush,
  Radio,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
  Truck,
  Users,
  Wallet,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';

type EmpireTab = 'empire' | 'arena' | 'toys';

interface BharatEmpireHUDProps {
  hud: HudSnapshot;
  onCollectVault: () => void;
  onUpgradeBusiness: (businessId: string) => void;
  onCallSquad: () => void;
  onStartContract: (kind: 'food_delivery' | 'vip_taxi') => void;
  onTrackConvoy: () => void;
  onLaunchLanterns: () => void;
  onSpawnMegaVehicle: (kind: 'jcb_excavator' | 'road_roller' | 'bullet_350') => void;
  onStartBoss: (bossId: 'kaal_bhairav' | 'raja_viper' | 'don_vikram') => void;
  onToggleMonsoon: () => void;
  onToggleTrunkBass: () => void;
  onCycleWrap: () => void;
  onDeployRamp: () => void;
  onQuickRepairArmor: () => void;
  onLaunchNightLeague: (mode: 'drag' | 'drift') => void;
  onToggleKabaddi: () => void;
  onStartCricket: () => void;
  onSpawnToy: (kind: 'thar_4x4' | 'mafia_suv') => void;
}

const BOSS_CARDS: Array<{
  id: 'kaal_bhairav' | 'raja_viper' | 'don_vikram';
  name: string;
  arena: string;
  reward: string;
}> = [
  { id: 'kaal_bhairav', name: 'Kaal Bhairav', arena: 'Iron Cage Pit', reward: '$6,500' },
  { id: 'raja_viper', name: 'Raja Viper', arena: 'Highway Oil Yard', reward: '$9,000' },
  { id: 'don_vikram', name: 'Don Vikram', arena: 'Dockyard Helipad', reward: '$14,000' },
];

export const BharatEmpireHUD: React.FC<BharatEmpireHUDProps> = ({
  hud,
  onCollectVault,
  onUpgradeBusiness,
  onCallSquad,
  onStartContract,
  onTrackConvoy,
  onLaunchLanterns,
  onSpawnMegaVehicle,
  onStartBoss,
  onToggleMonsoon,
  onToggleTrunkBass,
  onCycleWrap,
  onDeployRamp,
  onQuickRepairArmor,
  onLaunchNightLeague,
  onToggleKabaddi,
  onStartCricket,
  onSpawnToy,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<EmpireTab>('empire');
  const mega = hud.megaExpansion;
  const ng = hud.nextGenAction;
  if (hud.phase !== 'playing' || !mega) return null;

  const accentBorder =
    mega.contextPrompt?.accent === 'cyan'
      ? 'border-cyan-400/60 text-cyan-100'
      : mega.contextPrompt?.accent === 'red'
        ? 'border-red-400/60 text-red-100'
        : mega.contextPrompt?.accent === 'green'
          ? 'border-emerald-400/60 text-emerald-100'
          : 'border-amber-400/60 text-amber-100';

  return (
    <>
      {/* Sleek Empire quick button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="pointer-events-auto fixed top-24 right-3 z-30 flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-amber-200 shadow-lg backdrop-blur-md transition hover:border-amber-300 hover:bg-slate-900/90"
        title="Open Bharat Empire & Action Hub"
      >
        <Building2 className="h-3.5 w-3.5 text-amber-400" />
        <span>EMPIRE</span>
        <span className="font-mono text-amber-400">{mega.empireControlPct}%</span>
        {(hud.pendingEmpireCash > 0 || ng?.activeBoss) && (
          <span className="ml-0.5 h-2 w-2 rounded-full bg-emerald-400" />
        )}
      </button>

      {/* Active Boss Fight HP Bar */}
      {ng?.activeBoss && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-30 w-80 -translate-x-1/2 rounded-xl border border-rose-500/70 bg-slate-950/88 px-4 py-2 text-xs text-rose-50 shadow-2xl backdrop-blur-md">
          <div className="mb-1 flex items-center justify-between font-bold">
            <span className="flex items-center gap-1.5 text-rose-300">
              <Crown className="h-3.5 w-3.5 text-amber-400" />
              {ng.activeBoss.name}
            </span>
            <span className="font-mono text-[11px] text-amber-300">
              {ng.activeBoss.hp}/{ng.activeBoss.maxHp} · {ng.activeBoss.distM}m
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-100"
              style={{ width: `${Math.max(0, Math.min(100, (ng.activeBoss.hp / Math.max(1, ng.activeBoss.maxHp)) * 100))}%` }}
            />
          </div>
          <div className="mt-1 text-[10px] text-slate-300">
            {ng.activeBoss.title} · Bounty ${ng.activeBoss.rewardCash.toLocaleString()}
          </div>
        </div>
      )}

      {/* Chopper Spotlight Lock Warning */}
      {ng && ng.chopperSpotlightLockPct > 15 && !ng.activeBoss && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-30 w-64 -translate-x-1/2 rounded-xl border border-red-500/70 bg-red-950/85 px-3 py-1.5 text-xs text-red-100 shadow-xl backdrop-blur-md">
          <div className="mb-1 flex items-center justify-between font-bold">
            <span className="flex items-center gap-1 text-red-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              CHOPPER SPOTLIGHT
            </span>
            <span className="font-mono">{ng.chopperSpotlightLockPct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full bg-red-400 transition-all duration-100"
              style={{ width: `${ng.chopperSpotlightLockPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Active Turf Raid Alert Strip */}
      {mega.activeRaid && !ng?.activeBoss && (
        <div className="pointer-events-auto fixed top-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-red-500/65 bg-red-950/85 px-4 py-2 text-xs text-red-50 shadow-xl backdrop-blur-md">
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
          <div>
            <div className="font-bold tracking-wide uppercase">
              Raid: {mega.activeRaid.turfName}
            </div>
            <div className="text-[11px] text-red-200">
              {mega.activeRaid.enemiesLeft} enemies · {mega.activeRaid.timeLeftSec}s left
            </div>
          </div>
          <button
            type="button"
            disabled={mega.squadCooldownSec > 0}
            onClick={onCallSquad}
            className="rounded-lg border border-emerald-400/55 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/35 disabled:opacity-45"
          >
            {mega.squadCooldownSec > 0 ? `${mega.squadCooldownSec}s` : 'Squad'}
          </button>
        </div>
      )}

      {/* Active Contract Strip */}
      {mega.activeContract && !mega.activeRaid && !ng?.activeBoss && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-amber-400/55 bg-slate-950/80 px-4 py-2 text-xs text-amber-50 shadow-xl backdrop-blur-md">
          <Truck className="h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <div className="font-bold text-amber-300">{mega.activeContract.title}</div>
            <div className="text-[11px] text-slate-200">
              {mega.activeContract.targetLabel} · {mega.activeContract.distM}m ·{' '}
              <span className="font-mono font-semibold text-amber-300">
                {mega.activeContract.timeLeftSec}s
              </span>
              {mega.activeContract.streak > 0 && ` · x${mega.activeContract.streak + 1}`}
            </div>
          </div>
        </div>
      )}

      {/* Monsoon Flood Depth Strip */}
      {ng && ng.monsoonFloodDepthM >= 0.06 && (
        <div className="pointer-events-none fixed top-34 right-3 z-30 flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-slate-950/75 px-2.5 py-1 text-[11px] text-cyan-200 backdrop-blur-md">
          <CloudRain className="h-3.5 w-3.5 text-cyan-300" />
          <span>Flood {Math.round(ng.monsoonFloodDepthM * 100)}cm</span>
        </div>
      )}

      {/* Active Armored Convoy Pill */}
      {(mega.convoyActive || mega.convoyLootReady) && (
        <div className="pointer-events-none fixed top-42 right-3 z-30 flex items-center gap-2 rounded-lg border border-cyan-400/45 bg-slate-950/75 px-2.5 py-1.5 text-[11px] text-cyan-100 backdrop-blur-md">
          <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
          {mega.convoyLootReady ? (
            <span className="font-bold text-amber-300">Loot Crate · {mega.convoyDistM}m</span>
          ) : (
            <span>
              Convoy <span className="font-mono text-amber-300">{mega.convoyHpPct}%</span> ·{' '}
              {mega.convoyDistM}m
            </span>
          )}
        </div>
      )}

      {/* Kabaddi Live Raid Meter */}
      {ng?.kabaddi.active && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-30 w-68 -translate-x-1/2 rounded-xl border border-emerald-400/60 bg-slate-950/88 p-3 text-xs text-slate-100 shadow-xl backdrop-blur-md">
          <div className="mb-1 flex items-center justify-between font-bold">
            <span className="text-emerald-300">GULLY KABADDI</span>
            <span className="font-mono text-amber-300">
              Score {ng.kabaddi.score} · Tags {ng.kabaddi.tagsThisRaid}
            </span>
          </div>
          <div className="mb-1 flex justify-between text-[10px] text-slate-300">
            <span>
              {ng.kabaddi.phase === 'returning'
                ? 'Sprint Left across yellow midline!'
                : 'Tag red defenders on right side!'}
            </span>
            <span className="font-mono">{ng.kabaddi.breathPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-100"
              style={{ width: `${ng.kabaddi.breathPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Interactive Kite Duel Meter */}
      {mega.kiteActive && !ng?.kabaddi.active && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-30 w-64 -translate-x-1/2 rounded-xl border border-cyan-400/55 bg-slate-950/85 p-3 text-xs text-slate-100 shadow-xl backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between font-bold">
            <span className="flex items-center gap-1 text-cyan-300">
              <Wind className="h-3.5 w-3.5" /> Patang Duel
            </span>
            <span className="text-[11px] text-amber-300">{mega.kiteWindLabel}</span>
          </div>
          <div className="mb-1 text-[10px] text-slate-300">String Tension (Steer A/D + W)</div>
          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-400 transition-all duration-100"
              style={{ width: `${mega.kiteTensionPct}%` }}
            />
          </div>
          <div className="mb-1 text-[10px] text-slate-300">Cut Progress</div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-all duration-100"
              style={{ width: `${mega.kiteRivalProgressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Contextual Action Prompt */}
      {(mega.contextPrompt || (ng?.kabaddi.nearCourt && !ng.kabaddi.active)) &&
        !mega.kiteActive &&
        !ng?.kabaddi.active && (
          <div
            className={`pointer-events-none fixed bottom-28 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-xl border bg-slate-950/80 px-3.5 py-2 text-xs font-semibold shadow-xl backdrop-blur-md ${
              mega.contextPrompt ? accentBorder : 'border-emerald-400/60 text-emerald-100'
            }`}
          >
            <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
              {mega.contextPrompt ? mega.contextPrompt.keyHint : 'E'}
            </span>
            <span>{mega.contextPrompt ? mega.contextPrompt.label : 'Start Gully Kabaddi Raid'}</span>
          </div>
        )}

      {/* Full Empire Command Panel (3 Tabs) */}
      {open && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm">
          <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-slate-950/95 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-amber-400" />
                <div>
                  <div className="text-sm font-black tracking-wide text-amber-200">
                    BHARAT EMPIRE &amp; ACTION HUB
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Control: {mega.empireControlPct}% · Bosses: {ng?.bossesDefeated.length ?? 0}/3 · Kabaddi Best:{' '}
                    {ng?.kabaddi.bestScore ?? 0}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-slate-800 text-slate-200 hover:border-amber-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3-Tab Switcher */}
            <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-slate-900/60 px-3 py-2 text-xs font-bold">
              {(
                [
                  { id: 'empire', label: 'Empire' },
                  { id: 'arena', label: 'Boss & Arena' },
                  { id: 'toys', label: 'Wrap & Toys' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-lg py-1.5 transition ${
                    tab === t.id
                      ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/60'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
              {tab === 'empire' && (
                <>
                  {/* Vault + Squad */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onCollectVault}
                      disabled={hud.pendingEmpireCash <= 0}
                      className="flex items-center justify-between rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2.5 text-left hover:bg-emerald-500/25 disabled:opacity-45"
                    >
                      <div>
                        <div className="flex items-center gap-1 font-bold text-emerald-200">
                          <Wallet className="h-3.5 w-3.5" /> Vault Cash
                        </div>
                        <div className="text-[10px] text-emerald-300/80">Tap to collect</div>
                      </div>
                      <span className="font-mono text-sm font-black text-emerald-300">
                        ${hud.pendingEmpireCash.toLocaleString()}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onCallSquad}
                      disabled={mega.squadCooldownSec > 0}
                      className="flex items-center justify-between rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3 py-2.5 text-left hover:bg-cyan-500/25 disabled:opacity-45"
                    >
                      <div>
                        <div className="flex items-center gap-1 font-bold text-cyan-200">
                          <Users className="h-3.5 w-3.5" /> Squad Backup
                        </div>
                        <div className="text-[10px] text-cyan-300/80">3 Armed Allies</div>
                      </div>
                      <span className="font-mono text-xs font-bold text-cyan-200">
                        {mega.squadCooldownSec > 0 ? `${mega.squadCooldownSec}s` : 'CALL'}
                      </span>
                    </button>
                  </div>

                  {/* Hustle Contracts & Live Events */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Street Contracts &amp; World Events
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onStartContract('food_delivery');
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-slate-900 px-3 py-2 text-left hover:border-amber-400"
                      >
                        <Flame className="h-4 w-4 text-amber-400" />
                        <div>
                          <div className="font-bold">Hot Tiffin Run</div>
                          <div className="text-[10px] text-slate-400">Timed Delivery</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onStartContract('vip_taxi');
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-slate-900 px-3 py-2 text-left hover:border-amber-400"
                      >
                        <Car className="h-4 w-4 text-amber-400" />
                        <div>
                          <div className="font-bold">VIP Desi Taxi</div>
                          <div className="text-[10px] text-slate-400">Clean Ride Bonus</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onTrackConvoy();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-red-400/35 bg-slate-900 px-3 py-2 text-left hover:border-red-400"
                      >
                        <Crosshair className="h-4 w-4 text-red-400" />
                        <div>
                          <div className="font-bold">Convoy Heist</div>
                          <div className="text-[10px] text-slate-400">+$5,500 Cash Van</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLaunchLanterns();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-slate-900 px-3 py-2 text-left hover:border-cyan-400"
                      >
                        <Sparkles className="h-4 w-4 text-amber-300" />
                        <div>
                          <div className="font-bold">Sky Lanterns</div>
                          <div className="text-[10px] text-slate-400">Akash Diya Wave</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* 6 Mohalla Businesses Upgrades */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Mohalla Businesses (Upgrade Lv 1 → 3)
                    </div>
                    <div className="space-y-1.5">
                      {mega.businesses.map((biz) => (
                        <div
                          key={biz.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2"
                        >
                          <div>
                            <div className="font-bold text-slate-100">
                              {biz.name}{' '}
                              <span className="ml-1 font-mono text-[10px] text-amber-400">
                                Lv {biz.level}/{biz.maxLevel}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {biz.district} · +${biz.currentIncome}/cycle
                              {!biz.unlocked && ' · Capture Turf to Unlock'}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!biz.unlocked || biz.level >= biz.maxLevel}
                            onClick={() => onUpgradeBusiness(biz.id)}
                            className="rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 disabled:opacity-40"
                          >
                            {biz.level >= biz.maxLevel ? 'MAX' : `$${biz.upgradeCost.toLocaleString()}`}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {tab === 'arena' && (
                <>
                  {/* 3 Rival Gangster Boss Battles */}
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-rose-300 uppercase">
                      <Swords className="h-3.5 w-3.5" /> Underworld Boss Arenas
                    </div>
                    <div className="space-y-1.5">
                      {BOSS_CARDS.map((b) => {
                        const beaten = ng?.bossesDefeated.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            className="flex items-center justify-between rounded-xl border border-rose-500/35 bg-slate-900/85 px-3 py-2"
                          >
                            <div>
                              <div className="font-bold text-slate-100">
                                {b.name}{' '}
                                {beaten && (
                                  <span className="ml-1 font-mono text-[10px] text-emerald-400">KO&apos;d</span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {b.arena} · Bounty {b.reward}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onStartBoss(b.id);
                                setOpen(false);
                              }}
                              className="rounded-lg border border-rose-400/50 bg-rose-500/20 px-3 py-1.5 text-[11px] font-bold text-rose-100 hover:bg-rose-500/35"
                            >
                              Fight
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Street Sports & Midnight Racing */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Desi Street Sports &amp; Midnight Racing
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onToggleKabaddi();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-2.5 text-left hover:bg-emerald-500/25"
                      >
                        <Trophy className="h-4 w-4 text-emerald-300" />
                        <div>
                          <div className="font-bold text-emerald-100">
                            {ng?.kabaddi.active ? 'Stop Kabaddi' : 'Gully Kabaddi'}
                          </div>
                          <div className="text-[10px] text-emerald-200/80">Tag &amp; Return Raid</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onStartCricket();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2.5 text-left hover:bg-amber-500/25"
                      >
                        <Zap className="h-4 w-4 text-amber-300" />
                        <div>
                          <div className="font-bold text-amber-100">Street Cricket</div>
                          <div className="text-[10px] text-amber-200/80">Instant Pitch Match</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLaunchNightLeague('drag');
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-slate-900 px-3 py-2.5 text-left hover:border-cyan-400"
                      >
                        <Flame className="h-4 w-4 text-cyan-300" />
                        <div>
                          <div className="font-bold">Midnight Drag</div>
                          <div className="text-[10px] text-slate-400">Express Strip Sprint</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLaunchNightLeague('drift');
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-fuchsia-400/40 bg-slate-900 px-3 py-2.5 text-left hover:border-fuchsia-400"
                      >
                        <Disc3 className="h-4 w-4 text-fuchsia-300" />
                        <div>
                          <div className="font-bold">Night Drift Cup</div>
                          <div className="text-[10px] text-slate-400">32s Slide Score</div>
                        </div>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {tab === 'toys' && (
                <>
                  {/* Monsoon + DJ Bass + Custom Wrap + Stunt Ramp + Repair */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Atmosphere, Audio &amp; Open-World Toys
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onToggleMonsoon}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left ${
                          ng?.monsoonForced
                            ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                            : 'border-cyan-400/35 bg-slate-900 text-slate-200 hover:border-cyan-400'
                        }`}
                      >
                        <CloudRain className="h-4 w-4 text-cyan-300" />
                        <div>
                          <div className="font-bold">Monsoon Flood</div>
                          <div className="text-[10px] text-slate-300">
                            {ng?.monsoonForced ? 'ON · Wading Active' : 'OFF · Summon Storm'}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={onToggleTrunkBass}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left ${
                          ng?.trunkBassOn
                            ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                            : 'border-amber-400/35 bg-slate-900 text-slate-200 hover:border-amber-400'
                        }`}
                      >
                        <Disc3 className="h-4 w-4 text-amber-300" />
                        <div>
                          <div className="font-bold">Trunk DJ Bass</div>
                          <div className="text-[10px] text-slate-300">
                            {ng?.trunkBassOn ? 'Subwoofer Thumping' : 'Enable Sub Pulse'}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={onCycleWrap}
                        className="flex items-center gap-2 rounded-xl border border-orange-400/40 bg-slate-900 px-3 py-2.5 text-left hover:border-orange-400"
                      >
                        <Paintbrush className="h-4 w-4 text-orange-300" />
                        <div>
                          <div className="font-bold">Cycle Car Wrap</div>
                          <div className="text-[10px] text-orange-200 uppercase">
                            {ng?.activeLivery.replace('_', ' ') ?? 'none'}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeployRamp();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-slate-900 px-3 py-2.5 text-left hover:border-cyan-400"
                      >
                        <Zap className="h-4 w-4 text-cyan-300" />
                        <div>
                          <div className="font-bold">Drop Stunt Ramp</div>
                          <div className="text-[10px] text-slate-400">
                            Active: {ng?.portableRampCount ?? 0}/2
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onQuickRepairArmor();
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/55 bg-emerald-500/20 px-3 py-2.5 font-bold text-emerald-100 hover:bg-emerald-500/30"
                  >
                    <Wrench className="h-4 w-4" />
                    Instant Auto-Repair, Full Fuel &amp; 100% Armor
                  </button>

                  {/* Heavy & Torque Desi Fleet Spawner */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Heavy &amp; Flood-Wading Fleet
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSpawnMegaVehicle('jcb_excavator');
                          setOpen(false);
                        }}
                        className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-2 py-2 text-center font-bold text-amber-200 hover:bg-amber-500/25"
                      >
                        JCB 3DX
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSpawnMegaVehicle('road_roller');
                          setOpen(false);
                        }}
                        className="rounded-xl border border-slate-400/40 bg-slate-800 px-2 py-2 text-center font-bold text-slate-100 hover:bg-slate-700"
                      >
                        Road Roller
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSpawnMegaVehicle('bullet_350');
                          setOpen(false);
                        }}
                        className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-2 py-2 text-center font-bold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        Bullet 350
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSpawnToy('thar_4x4');
                          setOpen(false);
                        }}
                        className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-2 py-2 text-center font-bold text-emerald-200 hover:bg-emerald-500/25"
                      >
                        Thar 4x4 Monsoon
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSpawnToy('mafia_suv');
                          setOpen(false);
                        }}
                        className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-2 py-2 text-center font-bold text-rose-200 hover:bg-rose-500/25"
                      >
                        Mafia SUV VIP
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
