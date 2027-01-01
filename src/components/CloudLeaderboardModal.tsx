import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Cloud,
  CloudDownload,
  CloudUpload,
  Copy,
  Hand,
  LogIn,
  LogOut,
  Mic,
  MicOff,
  Navigation,
  RefreshCw,
  Rocket,
  Trophy,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {
  type CloudCareerSnapshot,
  fetchGlobalLeaderboard,
  type LeaderboardEntry,
  type LeaderboardSortKey,
  loadCareerFromCloud,
  saveCareerAndLeaderboard,
  signInWithGoogleCloud,
  signOutCloud,
} from '../game/cloudSync';
import type { StuntChampionshipHudState } from '../game/types';

import type { CoopEventKind, MultiplayerStatus } from '../game/multiplayerClient';

export type CloudModalTab = 'cloud' | 'leaderboard' | 'stunt' | 'multiplayer';

interface CloudLeaderboardModalProps {
  open: boolean;
  initialTab?: CloudModalTab;
  user: User | null;
  stuntState: StuntChampionshipHudState | null | undefined;
  multiplayerState?: MultiplayerStatus | null;
  exportSnapshot: () => CloudCareerSnapshot | null;
  onApplyCloudCareer: (data: Partial<CloudCareerSnapshot>) => void;
  onLaunchStunt: (vehicleKind: 'rickshaw' | 'thar_4x4') => void;
  onTeleportStuntPark: () => void;
  onCreateRoom?: (name: string) => void;
  onJoinRoom?: (code: string, name: string) => void;
  onLeaveRoom?: () => void;
  onSendMultiplayerEvent?: (kind: CoopEventKind) => void;
  onStartCoopRace?: (mode: 'drag' | 'drift') => void;
  onTeleportToPeer?: (peerId: string) => void;
  voiceState?: { active: boolean; muted: boolean; error: string | null };
  onToggleVoice?: () => void;
  onToggleVoiceMute?: () => void;
  onClose: () => void;
}

export function CloudLeaderboardModal({
  open,
  initialTab = 'leaderboard',
  user,
  stuntState,
  multiplayerState,
  exportSnapshot,
  onApplyCloudCareer,
  onLaunchStunt,
  onTeleportStuntPark,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onSendMultiplayerEvent,
  onStartCoopRace,
  onTeleportToPeer,
  voiceState,
  onToggleVoice,
  onToggleVoiceMute,
  onClose,
}: CloudLeaderboardModalProps) {
  const [tab, setTab] = useState<CloudModalTab>(initialTab);
  const [sortKey, setSortKey] = useState<LeaderboardSortKey>('stuntBestM');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (user?.displayName && !playerName) {
      setPlayerName(user.displayName.slice(0, 20));
    }
  }, [user, playerName]);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStatusMsg(null);
    }
  }, [open, initialTab]);

  const refreshLeaderboard = useCallback(async (key: LeaderboardSortKey) => {
    setLoading(true);
    try {
      const list = await fetchGlobalLeaderboard(key);
      setEntries(list);
    } catch (err) {
      const isRate = err instanceof Error && err.message === 'RATE_EXCEEDED';
      setStatusMsg({
        text: isRate
          ? 'Server busy — please wait a few seconds and retry.'
          : 'Unable to load global rankings right now.',
        tone: 'err',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && tab === 'leaderboard') {
      void refreshLeaderboard(sortKey);
    }
  }, [open, tab, sortKey, refreshLeaderboard]);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setBusyAction('auth');
    setStatusMsg(null);
    try {
      await signInWithGoogleCloud();
      setStatusMsg({ text: 'Signed in with Google! Ready to sync Cloud Save & Ranks.', tone: 'ok' });
    } catch {
      setStatusMsg({ text: 'Google sign-in cancelled or blocked by popup.', tone: 'err' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveCloud = async () => {
    if (!user) return;
    const snap = exportSnapshot();
    if (!snap) return;
    setBusyAction('save');
    setStatusMsg(null);
    try {
      await saveCareerAndLeaderboard(user, snap);
      setStatusMsg({
        text: `Saved! $${snap.cash.toLocaleString()} · Stunt ${snap.stuntBestM}m synced to Cloud & Global Ranks.`,
        tone: 'ok',
      });
      if (tab === 'leaderboard') void refreshLeaderboard(sortKey);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.startsWith('RATE_COOLDOWN:')) {
        setStatusMsg({ text: `Already synced — wait ${msg.split(':')[1]}s before saving again.`, tone: 'err' });
      } else if (msg === 'RATE_EXCEEDED') {
        setStatusMsg({ text: 'Too many requests — please wait 15s and try again.', tone: 'err' });
      } else {
        setStatusMsg({ text: 'Cloud sync failed. Please try again.', tone: 'err' });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleLoadCloud = async () => {
    if (!user) return;
    setBusyAction('load');
    setStatusMsg(null);
    try {
      const data = await loadCareerFromCloud(user);
      if (!data) {
        setStatusMsg({ text: 'No previous Cloud Save found for this Google account yet.', tone: 'err' });
      } else {
        onApplyCloudCareer(data);
        setStatusMsg({ text: 'Cloud Career restored cleanly!', tone: 'ok' });
      }
    } catch (err) {
      const isRate = err instanceof Error && err.message === 'RATE_EXCEEDED';
      setStatusMsg({
        text: isRate
          ? 'Too many requests — please wait a few seconds and try again.'
          : 'Unable to load Cloud Save right now.',
        tone: 'err',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/80 p-3 backdrop-blur-md">
      <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0c1220] p-4 text-white shadow-2xl sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold tracking-wide text-white uppercase sm:text-lg">
                Bharat Cloud &amp; Stunt Ranks
              </h2>
              <p className="text-[11px] text-slate-400">
                {user ? `Signed in as ${user.displayName || user.email}` : 'Google Cloud Save · Global Leaderboard · Mega-Ramp Arena'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Navigation Tabs */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'stunt', label: 'Stunt Park', icon: Rocket },
              { id: 'multiplayer', label: 'Co-op', icon: Users },
              { id: 'leaderboard', label: 'Ranks', icon: Trophy },
              { id: 'cloud', label: 'Cloud', icon: Cloud },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                tab === id
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {statusMsg && (
          <div
            className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium ${
              statusMsg.tone === 'ok'
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {tab === 'stunt' && (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-cyan-400/25 bg-[#111a2e] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                  Auto-Rickshaw &amp; Thar Mega-Ramp Arena
                </span>
                <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                  Vice Bay Deck
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Hit emerald Boost Pads, launch off the 9.8m steel mega-ramp, pull backflips, and clear all 8 glowing sky rings for massive cash rewards!
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <div className="text-[10px] text-slate-400 uppercase">Best Jump</div>
                  <div className="mt-0.5 text-sm font-bold text-amber-300">{stuntState?.bestJumpDistM ?? 0} m</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <div className="text-[10px] text-slate-400 uppercase">Rings</div>
                  <div className="mt-0.5 text-sm font-bold text-cyan-300">
                    {stuntState?.ringsCleared ?? 0}/{stuntState?.totalRings ?? 8}
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2">
                  <div className="text-[10px] text-slate-400 uppercase">Best Clear</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-300">
                    {stuntState?.bestTimeSec ? `${stuntState.bestTimeSec}s` : '--'}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onLaunchStunt('rickshaw');
                  onClose();
                }}
                className="cursor-pointer rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-500/25 to-emerald-500/20 px-4 py-3 text-left transition hover:border-amber-300 active:scale-[0.99]"
              >
                <div className="text-xs font-bold text-amber-200 uppercase">Launch Bajaj Auto-Rickshaw</div>
                <div className="mt-0.5 text-[11px] text-slate-300">Light chassis · Huge air &amp; crazy flips</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLaunchStunt('thar_4x4');
                  onClose();
                }}
                className="cursor-pointer rounded-xl border border-cyan-400/50 bg-gradient-to-r from-cyan-500/25 to-indigo-500/20 px-4 py-3 text-left transition hover:border-cyan-300 active:scale-[0.99]"
              >
                <div className="text-xs font-bold text-cyan-200 uppercase">Launch Mahindra Thar 4x4</div>
                <div className="mt-0.5 text-[11px] text-slate-300">Heavy torque · Long-distance mega-jumps</div>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onTeleportStuntPark();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-xs font-semibold text-white hover:bg-white/[0.1]"
            >
              Teleport Current Ride to Stunt Park
            </button>
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { k: 'stuntBestM', label: 'Stunt (m)' },
                    { k: 'bestCash', label: 'Richest ($)' },
                    { k: 'driftBest', label: 'Drift Score' },
                    { k: 'stuntRingsCleared', label: 'Rings' },
                  ] as const
                ).map(({ k, label }) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSortKey(k)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      sortKey === k
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void refreshLeaderboard(sortKey)}
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {loading && entries.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">Loading Global Leaderboard...</div>
              ) : entries.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] py-8 text-center text-xs text-slate-400">
                  No scores uploaded yet! Sign in &amp; sync your score to claim #1!
                </div>
              ) : (
                entries.map((entry, idx) => {
                  const isMe = user?.uid === entry.uid;
                  const metricText =
                    sortKey === 'stuntBestM'
                      ? `${entry.stuntBestM} m`
                      : sortKey === 'bestCash'
                        ? `$${entry.bestCash.toLocaleString()}`
                        : sortKey === 'driftBest'
                          ? `${entry.driftBest.toLocaleString()} pts`
                          : `${entry.stuntRingsCleared} rings`;
                  return (
                    <div
                      key={entry.uid}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                        isMe
                          ? 'border-amber-400/50 bg-amber-500/15'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950'
                              : idx === 1
                                ? 'bg-slate-300 text-slate-950'
                                : idx === 2
                                  ? 'bg-orange-400 text-slate-950'
                                  : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">
                            {entry.displayName} {isMe ? '(You)' : ''}
                          </div>
                          <div className="text-[10px] text-slate-400">{entry.vehicleUsed}</div>
                        </div>
                      </div>
                      <div className="font-display text-sm font-bold text-amber-300">{metricText}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === 'cloud' && (
          <div className="mt-4 space-y-3">
            {!user ? (
              <div className="rounded-xl border border-white/10 bg-[#111a2e] p-4 text-center">
                <p className="text-xs leading-relaxed text-slate-300">
                  Sign in with Google to save your Bharat VI cash, properties, chapters &amp; stunt records to Cloud Firestore and compete globally.
                </p>
                <button
                  type="button"
                  disabled={busyAction === 'auth'}
                  onClick={() => void handleGoogleLogin()}
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg hover:bg-amber-300 disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{busyAction === 'auth' ? 'Signing in...' : 'Sign In with Google'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5">
                  <div>
                    <div className="text-xs font-bold text-emerald-200">{user.displayName || 'Bharat Player'}</div>
                    <div className="text-[10px] text-emerald-300/80">{user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutCloud()}
                    className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-black/50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleSaveCloud()}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/20 py-3 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>{busyAction === 'save' ? 'Saving...' : 'Sync Up & Submit'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleLoadCloud()}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 py-3 text-xs font-bold text-amber-100 hover:bg-amber-500/30 disabled:opacity-50"
                  >
                    <CloudDownload className="h-4 w-4" />
                    <span>{busyAction === 'load' ? 'Loading...' : 'Load Cloud Save'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'multiplayer' && (
          <div className="mt-4 space-y-3">
            {multiplayerState?.lastError && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {multiplayerState.lastError}
              </div>
            )}

            {!multiplayerState?.roomCode ? (
              <div className="space-y-3 rounded-xl border border-cyan-400/25 bg-[#111a2e] p-3.5">
                <div>
                  <label className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Display Name
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder={user?.displayName || 'Bharat Driver'}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/35 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onCreateRoom?.(playerName.trim() || user?.displayName || 'Bharat Driver')}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/20 py-2.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                >
                  <Users className="h-4 w-4" />
                  <span>Create New Co-op Room</span>
                </button>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={8}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="ROOM CODE"
                    className="flex-1 rounded-lg border border-white/15 bg-black/35 px-3 py-2 font-mono text-xs tracking-widest text-white uppercase placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    disabled={joinCode.trim().length < 4}
                    onClick={() =>
                      onJoinRoom?.(joinCode.trim(), playerName.trim() || user?.displayName || 'Bharat Driver')
                    }
                    className="cursor-pointer rounded-lg border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/30 disabled:opacity-45"
                  >
                    Join Room
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2.5">
                  <div>
                    <div className="text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                      Live Room Code
                    </div>
                    <div className="font-mono text-lg font-extrabold tracking-[0.2em] text-white">
                      {multiplayerState.roomCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!multiplayerState.roomCode) return;
                        void navigator.clipboard?.writeText(multiplayerState.roomCode);
                        setCopiedCode(true);
                        window.setTimeout(() => setCopiedCode(false), 1800);
                      }}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-black/35 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-black/55"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onLeaveRoom?.()}
                      className="cursor-pointer rounded-lg border border-rose-400/35 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                    >
                      Leave
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSendMultiplayerEvent?.('horn')}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Honk Horn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendMultiplayerEvent?.('wave')}
                    className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <Hand className="h-3.5 w-3.5" />
                    <span>Wave Hi</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleVoice?.()}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold ${
                      voiceState?.active
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                        : 'border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                    }`}
                  >
                    {voiceState?.active ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                    <span>{voiceState?.active ? 'Voice ON (Leave)' : 'Join Voice Chat'}</span>
                  </button>
                  {voiceState?.active && (
                    <button
                      type="button"
                      onClick={() => onToggleVoiceMute?.()}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold ${
                        voiceState.muted
                          ? 'border-rose-400/60 bg-rose-500/25 text-rose-100'
                          : 'border-cyan-400/45 bg-cyan-500/15 text-cyan-100'
                      }`}
                    >
                      {voiceState.muted ? 'Muted' : 'Mic Live'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onStartCoopRace?.('drag');
                      onClose();
                    }}
                    className="cursor-pointer rounded-xl border border-rose-400/45 bg-rose-500/20 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/30"
                  >
                    Start Co-op Drag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onStartCoopRace?.('drift');
                      onClose();
                    }}
                    className="cursor-pointer rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/20 py-2 text-xs font-bold text-fuchsia-100 hover:bg-fuchsia-500/30"
                  >
                    Start Drift Battle
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {([
                    { id: 'follow', label: 'Follow' },
                    { id: 'race', label: 'Race!' },
                    { id: 'help', label: 'Help!' },
                    { id: 'police', label: 'Police!' },
                    { id: 'gg', label: 'GG!' },
                  ] as Array<{ id: CoopEventKind; label: string }>).map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => onSendMultiplayerEvent?.(em.id)}
                      className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] py-1.5 text-[10px] font-bold text-slate-100 hover:border-cyan-300/60 hover:bg-cyan-500/20"
                    >
                      {em.label}
                    </button>
                  ))}
                </div>

                <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                  {multiplayerState.peers.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] py-6 text-center text-xs text-slate-400">
                      Share code <span className="font-mono font-bold text-white">{multiplayerState.roomCode}</span> with a friend to drive together in real-time!
                    </div>
                  ) : (
                    multiplayerState.peers.map((peer) => (
                      <div
                        key={peer.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-1.5 font-semibold text-white">
                            <span>{peer.name}</span>
                            {peer.wantedStars && peer.wantedStars > 0 ? (
                              <span className="text-[10px] font-bold text-amber-300">
                                {'★'.repeat(Math.min(5, peer.wantedStars))}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {peer.vehicleKind ? `Driving ${peer.vehicleKind}` : 'On foot'} · {Math.round(peer.speedKmh)} km/h
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onTeleportToPeer?.(peer.id);
                            onClose();
                          }}
                          className="flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30"
                        >
                          <Navigation className="h-3 w-3" />
                          <span>Teleport</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
