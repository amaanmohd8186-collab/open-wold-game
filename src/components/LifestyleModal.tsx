import React, { useEffect, useState } from 'react';
import {
  BedDouble,
  Car,
  Crosshair,
  Dices,
  Flame,
  Glasses,
  Music,
  Palette,
  Scissors,
  ShieldAlert,
  Shirt,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { BEARD_STYLES, TATTOO_STYLES } from '../game/data';
import {
  BeardStyleId,
  HairStyleId,
  HudSnapshot,
  OutfitId,
  TattooId,
  VehicleKind,
  WeaponAttachmentFlags,
  WeaponId,
} from '../game/types';
import { Item3dThumb } from './Item3dThumb';

interface LifestyleModalProps {
  hud: HudSnapshot;
  itemIcons?: Record<string, string>;
  onClose: () => void;
  onSleep: () => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onSetBeardStyle: (beard: BeardStyleId) => void;
  onSetTattooStyle: (tattoo: TattooId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onApplyVehicleMod: (
    action: 'color' | 'turbo' | 'neon' | 'spoiler' | 'rim' | 'suspension' | 'tint' | 'horn' | 'truck_art',
  ) => void;
  onSpawnGarageVehicle: (kind: 'pegassi' | 'bike' | 'rickshaw' | 'truck') => void;
  onSpawnSunshineVehicle?: (kind: VehicleKind) => void;
  onDeliverImportExport?: () => void;
  onStartBankHeist: () => void;
  onBuyWeaponOrAmmo: (id: WeaponId) => void;
  onBuyWeaponAttachment: (mod: keyof WeaponAttachmentFlags) => void;
  onBuyGearPack: (pack: 'armor' | 'medkit') => void;
  onCasinoOutcome?: (
    netCashDelta: number,
    respectDelta: number,
    title: string,
    subtitle: string,
  ) => void;
}

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Bharat Signature', swatch: '#27272a' },
  { id: 'warrior', label: 'Warrior Mode', swatch: '#d97706' },
  { id: 'kurta', label: 'Desi Kurta', swatch: '#f59e0b' },
  { id: 'tactical', label: 'Tactical Ops', swatch: '#334155' },
  { id: 'neon', label: 'Neon Club', swatch: '#22d3ee' },
];

const HAIRSTYLES: Array<{ id: HairStyleId; label: string; swatch: string }> = [
  { id: 'default', label: 'Natural', swatch: '#3d281b' },
  { id: 'blonde', label: 'Sun Blonde', swatch: '#d4a34a' },
  { id: 'crimson', label: 'Crimson', swatch: '#9f1239' },
  { id: 'fade', label: 'Jet Black', swatch: '#18181b' },
];

const WEAPON_PRICES: Record<WeaponId, number> = {
  fists: 0,
  bat: 0,
  katana: 450,
  chainsaw: 900,
  pistol: 80,
  katta: 420,
  taser: 380,
  smg: 650,
  shotgun: 850,
  rifle: 1400,
  sniper: 2400,
  flamethrower: 3200,
  minigun: 6500,
  rpg: 4200,
  stinger: 5400,
  grenade: 550,
  sticky_c4: 1800,
  molotov: 480,
};

const ATTACHMENT_LIST: Array<{
  key: keyof WeaponAttachmentFlags;
  label: string;
  desc: string;
  price: number;
}> = [
  { key: 'suppressor', label: 'Tactical Suppressor', desc: 'Stealth shots + lower police heat', price: 600 },
  { key: 'extMag', label: 'Extended Mags (+50%)', desc: 'Increases magazine capacity across guns', price: 750 },
  { key: 'redDot', label: 'Red-Dot Optic', desc: 'Crisp reflex sight mounted on barrel rail', price: 500 },
  { key: 'goldFinish', label: '24K Gold Finish', desc: 'Luxury Vice gold chrome plating', price: 1500 },
];

type CasinoTab = 'teenpatti' | 'slots' | 'dance';

interface PlayingCard {
  rank: number; // 2..14 (14 = Ace)
  suit: 'S' | 'H' | 'D' | 'C';
  label: string;
}

const SUIT_GLYPHS: Record<PlayingCard['suit'], string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
};

const RANK_LABELS: Record<number, string> = {
  14: 'A',
  13: 'K',
  12: 'Q',
  11: 'J',
};

function createDeck(): PlayingCard[] {
  const suits: PlayingCard['suit'][] = ['S', 'H', 'D', 'C'];
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (let r = 2; r <= 14; r += 1) {
      const rLabel = RANK_LABELS[r] ?? String(r);
      deck.push({ rank: r, suit, label: `${rLabel}${SUIT_GLYPHS[suit]}` });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function evaluateTeenPatti(cards: PlayingCard[]): { tier: number; score: number; name: string } {
  const sorted = [...cards].sort((a, b) => b.rank - a.rank);
  const [c1, c2, c3] = sorted;
  const sameSuit = c1.suit === c2.suit && c2.suit === c3.suit;
  const isTrail = c1.rank === c2.rank && c2.rank === c3.rank;
  const isNormalSeq = c1.rank === c2.rank + 1 && c2.rank === c3.rank + 1;
  const isAceLowSeq = c1.rank === 14 && c2.rank === 3 && c3.rank === 2;
  const isSeq = isNormalSeq || isAceLowSeq;
  const highRankForSeq = isAceLowSeq ? 14 : c1.rank;

  if (isTrail) {
    return { tier: 6, score: 60000 + c1.rank * 100, name: 'Trail (Three of a Kind)' };
  }
  if (sameSuit && isSeq) {
    return { tier: 5, score: 50000 + highRankForSeq * 100, name: 'Pure Sequence' };
  }
  if (isSeq) {
    return { tier: 4, score: 40000 + highRankForSeq * 100, name: 'Sequence (Run)' };
  }
  if (sameSuit) {
    return { tier: 3, score: 30000 + c1.rank * 100 + c2.rank * 10 + c3.rank, name: 'Color (Flush)' };
  }
  if (c1.rank === c2.rank || c2.rank === c3.rank || c1.rank === c3.rank) {
    const pairRank = c1.rank === c2.rank || c1.rank === c3.rank ? c1.rank : c2.rank;
    const kicker = c1.rank === pairRank ? (c2.rank === pairRank ? c3.rank : c2.rank) : c1.rank;
    return { tier: 2, score: 20000 + pairRank * 100 + kicker, name: 'Pair' };
  }
  return { tier: 1, score: 10000 + c1.rank * 225 + c2.rank * 15 + c3.rank, name: 'High Card' };
}

const SLOT_SYMBOLS = ['777', 'CROWN', 'PALM', 'GOLD', 'VICE'] as const;

export const LifestyleModal: React.FC<LifestyleModalProps> = ({
  hud,
  onClose,
  onSleep,
  onSetOutfit,
  onSetHairStyle,
  onSetBeardStyle,
  onSetTattooStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onApplyVehicleMod,
  onSpawnGarageVehicle,
  onSpawnSunshineVehicle,
  onDeliverImportExport,
  onStartBankHeist,
  onBuyWeaponOrAmmo,
  onBuyWeaponAttachment,
  onBuyGearPack,
  onCasinoOutcome,
  itemIcons,
}) => {
  const [casinoTab, setCasinoTab] = useState<CasinoTab>('teenpatti');
  const [betAmount, setBetAmount] = useState<number>(200);
  const [tpState, setTpState] = useState<{
    player: PlayingCard[];
    dealer: PlayingCard[];
    playerRank: string;
    dealerRank: string;
    result: string;
    won: boolean | null;
  } | null>(null);
  const [slotReels, setSlotReels] = useState<[string, string, string]>(['777', 'CROWN', 'VICE']);
  const [slotStatus, setSlotStatus] = useState<string>('Pick bet and spin the Vice neon reels!');
  const [dancePhase, setDancePhase] = useState<number>(0);
  const [danceStreak, setDanceStreak] = useState<number>(0);
  const [danceFeedback, setDanceFeedback] = useState<string>('Tap HIT BEAT inside the glowing 38–62% zone!');

  useEffect(() => {
    if (hud.activeModal !== 'casino' || casinoTab !== 'dance') return;
    const id = window.setInterval(() => {
      setDancePhase((prev) => (prev + 4) % 100);
    }, 36);
    return () => window.clearInterval(id);
  }, [hud.activeModal, casinoTab]);

  if (!hud.activeModal) return null;

  const pid = hud.protagonist;
  const activeOutfit = hud.activeOutfit[pid];
  const activeHair = hud.activeHair[pid];
  const shadesOn = hud.sunglassesOn[pid];
  const maskOn = hud.maskOn[pid];
  const isSandbox = hud.gameMode === 'sandbox';

  const titles: Record<NonNullable<HudSnapshot['activeModal']>, string> = {
    safehouse: 'Vice Keys Safehouse',
    barber: 'Royal Cut Barber & Salon',
    garage: 'Vice Car Mod & Mechanic',
    heist: 'Leonida Reserve Bank Vault',
    arms: 'Bhai Arms & Tactical Bench',
    sunshine: 'Sunshine Autos · Import / Export',
    casino: 'Malibu Club · Teen Patti & Casino',
  };

  const handleDealTeenPatti = () => {
    if (!onCasinoOutcome) return;
    if (hud.cash < betAmount && !isSandbox) {
      setTpState({
        player: [],
        dealer: [],
        playerRank: '-',
        dealerRank: '-',
        result: `Need $${betAmount} cash to play this table.`,
        won: false,
      });
      return;
    }
    const deck = createDeck();
    const player = deck.slice(0, 3);
    const dealer = deck.slice(3, 6);
    const pEval = evaluateTeenPatti(player);
    const dEval = evaluateTeenPatti(dealer);
    const playerWins = pEval.score > dEval.score;
    const tie = pEval.score === dEval.score;
    const netDelta = tie ? 0 : playerWins ? betAmount * (pEval.tier >= 4 ? 2 : 1) : -betAmount;
    const msg = tie
      ? 'Split Pot! Exact tie hand.'
      : playerWins
        ? `JEET GAYE! Won +$${netDelta.toLocaleString()} (${pEval.name})`
        : `Dealer Wins! Lost -$${betAmount.toLocaleString()} (${dEval.name})`;
    setTpState({
      player,
      dealer,
      playerRank: pEval.name,
      dealerRank: dEval.name,
      result: msg,
      won: tie ? null : playerWins,
    });
    if (netDelta !== 0) {
      onCasinoOutcome(
        netDelta,
        playerWins ? 25 : 0,
        playerWins ? 'TEEN PATTI WINNER' : 'CASINO TABLE LOSS',
        msg,
      );
    }
  };

  const handleSpinSlots = () => {
    if (!onCasinoOutcome) return;
    if (hud.cash < betAmount && !isSandbox) {
      setSlotStatus(`Need $${betAmount} cash to spin!`);
      return;
    }
    const pick = () => SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    const r1 = pick();
    const r2 = pick();
    const r3 = pick();
    setSlotReels([r1, r2, r3]);
    if (r1 === r2 && r2 === r3) {
      const mult = r1 === '777' ? 8 : 5;
      const win = betAmount * mult;
      const msg = `JACKPOT ${r1} ×3! Won +$${win.toLocaleString()}`;
      setSlotStatus(msg);
      onCasinoOutcome(win, 45, 'VICE NEON JACKPOT', msg);
    } else if (r1 === r2 || r2 === r3 || r1 === r3) {
      const win = Math.round(betAmount * 0.8);
      const msg = `Double Match! Won +$${win.toLocaleString()}`;
      setSlotStatus(msg);
      onCasinoOutcome(win, 10, 'SLOTS PAYOUT', msg);
    } else {
      const msg = `No match — Lost -$${betAmount.toLocaleString()}`;
      setSlotStatus(msg);
      onCasinoOutcome(-betAmount, 0, 'SLOTS SPIN', msg);
    }
  };

  const handleDanceHit = () => {
    if (!onCasinoOutcome) return;
    if (dancePhase >= 34 && dancePhase <= 66) {
      const nextStreak = danceStreak + 1;
      if (nextStreak >= 5) {
        setDanceStreak(0);
        setDanceFeedback('5-BEAT CROWD FRENZY! +$350 Cash & +40 Respect!');
        onCasinoOutcome(350, 40, 'MALIBU DANCE FLOOR KING', '+$350 Crowd Tip & +40 Respect');
      } else {
        setDanceStreak(nextStreak);
        setDanceFeedback(`PERFECT BEAT! Streak ${nextStreak}/5 — keep tapping!`);
      }
    } else {
      setDanceStreak(0);
      setDanceFeedback('Missed beat! Wait until marker enters the cyan 34–66% zone.');
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060912]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={titles[hud.activeModal]}
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#f43f5e]/45 bg-[#0b101a] text-[#f8fafc] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#111827] px-4 py-3">
          <div>
            <div className="font-display text-base font-bold tracking-wide text-[#f8fafc]">
              {titles[hud.activeModal]}
            </div>
            <div className="text-[11px] text-[#94a3b8]">
              {pid === 'lucia' ? 'Agent Kavya Nair' : 'Major Arjun Rathore'} · Cash:{' '}
              <span className="font-mono-num font-bold text-[#34d399]">
                ${hud.cash.toLocaleString()}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#1e293b] text-[#e2e8f0] hover:border-[#f43f5e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {hud.activeModal === 'arms' && (
            <div className="flex flex-col gap-4">
              {/* Quick Combat Supplies */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onBuyGearPack('armor')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-[#38bdf8]/45 bg-[#141c2b] px-3 text-xs font-semibold hover:border-[#38bdf8]"
                >
                  <span className="flex items-center gap-2">
                    <Item3dThumb id="vest" icons={itemIcons} label="Kevlar Vest" size="sm" />
                    <span>Kevlar Vest</span>
                  </span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">
                    {isSandbox ? 'FREE' : '$350'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onBuyGearPack('medkit')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-[#34d399]/45 bg-[#141c2b] px-3 text-xs font-semibold hover:border-[#34d399]"
                >
                  <span className="flex items-center gap-2">
                    <Item3dThumb id="medkit" icons={itemIcons} label="Trauma Medkit" size="sm" />
                    <span>Trauma Medkit</span>
                  </span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">
                    {isSandbox ? 'FREE' : '$200'}
                  </span>
                </button>
              </div>

              {/* Tactical Attachments & Gold Finish */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#22d3ee] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Tactical Attachments &amp; Skins</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {ATTACHMENT_LIST.map((mod) => {
                    const owned = hud.weaponMods[mod.key];
                    const cost = isSandbox ? 0 : mod.price;
                    return (
                      <button
                        key={mod.key}
                        type="button"
                        onClick={() => onBuyWeaponAttachment(mod.key)}
                        className={`flex min-h-[52px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs ${
                          owned
                            ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#ecfeff]'
                            : 'border-white/12 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]/60'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Item3dThumb id={`mod_${mod.key}`} icons={itemIcons} label={mod.label} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate font-bold">{mod.label}</div>
                            <div className="truncate text-[10px] text-[#94a3b8]">{mod.desc}</div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono-num text-[11px] font-bold text-[#fbbf24]">
                          {owned ? (mod.key === 'extMag' ? 'FITTED' : 'ON') : cost === 0 ? 'FREE' : `$${cost}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 12-Weapon Arsenal */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#f43f5e] uppercase">
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>12-Weapon Armory &amp; Ammo</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {hud.weapons
                    .filter((w) => w.id !== 'fists' && w.id !== 'bat')
                    .map((w) => {
                      const basePrice = WEAPON_PRICES[w.id];
                      const price = isSandbox
                        ? 0
                        : w.unlocked
                          ? Math.max(80, Math.round(basePrice * 0.25))
                          : basePrice;
                      const isEquipped = hud.equippedWeapon === w.id;
                      return (
                        <div
                          key={w.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                            isEquipped
                              ? 'border-[#f43f5e]/70 bg-[#f43f5e]/12'
                              : 'border-white/10 bg-[#141c2b]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Item3dThumb id={w.id} icons={itemIcons} label={w.shortName} size="md" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 font-bold text-[#f8fafc]">
                                <span className="truncate">{w.name}</span>
                                {isEquipped && (
                                  <span className="shrink-0 rounded bg-[#f43f5e] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                                    Equipped
                                  </span>
                                )}
                              </div>
                              <div className="font-mono-num text-[10px] text-[#94a3b8]">
                                DMG {w.damage} · RNG {w.range}m
                                {!w.isMelee && w.unlocked && ` · Ammo ${w.ammo}/${w.reserveAmmo}`}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onBuyWeaponOrAmmo(w.id)}
                            className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 text-[11px] font-bold whitespace-nowrap ${
                              w.unlocked
                                ? 'border border-[#22d3ee]/50 bg-[#0f172a] text-[#22d3ee] hover:bg-[#1e293b]'
                                : 'bg-[#f43f5e] text-white hover:bg-[#fb7185]'
                            }`}
                          >
                            {w.unlocked
                              ? w.isMelee
                                ? 'Equip'
                                : `Ammo ${price === 0 ? 'FREE' : `$${price}`}`
                              : `Buy ${price === 0 ? 'FREE' : `$${price.toLocaleString()}`}`}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {hud.activeModal === 'safehouse' && (
            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={onSleep}
                className="flex min-h-[54px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#10b981]/50 bg-[#10b981]/15 px-4 py-2.5 text-left hover:bg-[#10b981]/25"
              >
                <div className="flex items-center gap-3">
                  <BedDouble className="h-5 w-5 text-[#34d399]" />
                  <div>
                    <div className="text-sm font-bold text-[#f8fafc]">Sleep (+8 Hours)</div>
                    <div className="text-[11px] text-[#cbd5e1]">
                      Full HP, Stamina, Hunger &amp; clear Wanted stars
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#34d399]">REST</span>
              </button>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                  <span>Wardrobe Outfits</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {OUTFITS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => onSetOutfit(o.id)}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
                        activeOutfit === o.id
                          ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                          : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                        style={{ backgroundColor: o.swatch }}
                      />
                      <span>{o.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  <Car className="h-3.5 w-3.5 text-[#22d3ee]" />
                  <span>Safehouse Garage Delivery</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { kind: 'pegassi', label: 'Pegassi Infernus' },
                      { kind: 'bike', label: 'Bullet 650 Bike' },
                      { kind: 'rickshaw', label: 'Bajaj Auto' },
                      { kind: 'truck', label: 'Keys 4x4 Pickup' },
                    ] as const
                  ).map(({ kind, label }) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => onSpawnGarageVehicle(kind)}
                      className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-[#22d3ee]/30 bg-[#141c2b] px-2.5 text-left text-xs font-semibold text-[#e2e8f0] hover:border-[#22d3ee]"
                    >
                      <Item3dThumb id={`veh_${kind}`} icons={itemIcons} label={label} size="xs" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {hud.activeModal === 'barber' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-[#cbd5e1]">
                <Scissors className="h-4 w-4 text-[#f43f5e]" />
                <span>Pick hair tone &amp; sunglasses for {pid === 'lucia' ? 'Lucia' : 'Jason'}:</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {HAIRSTYLES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onSetHairStyle(h.id)}
                    className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 text-xs font-semibold ${
                      activeHair === h.id
                        ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                        : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-white/50"
                      style={{ backgroundColor: h.swatch }}
                    />
                    <span>{h.label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onToggleSunglasses}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  shadesOn
                    ? 'border-[#fbbf24] bg-[#fbbf24]/15 text-[#fde68a]'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Glasses className="h-4 w-4" />
                  <span>Aviator Sunglasses</span>
                </span>
                <span>{shadesOn ? 'EQUIPPED' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleHeistMask}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  maskOn
                    ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#cffafe]'
                    : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Heist Gas Mask</span>
                </span>
                <span>{maskOn ? 'EQUIPPED' : 'OFF'}</span>
              </button>

              {/* San Andreas Physique Stats */}
              <div className="rounded-xl border border-white/10 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold tracking-wider text-[#22d3ee] uppercase">
                  <span>Physique Stats</span>
                  <span className="text-[10px] font-normal text-[#94a3b8]">Gym +Muscle · Cluckin +Fat · BMX -Fat</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold text-[#fb923c]">
                      <span>Muscle</span>
                      <span className="font-mono-num">{Math.round(hud.muscle)}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#f97316] transition-[width] duration-150"
                        style={{ width: `${Math.min(100, hud.muscle)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold text-[#fde047]">
                      <span>Body Fat</span>
                      <span className="font-mono-num">{Math.round(hud.fat)}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#eab308] transition-[width] duration-150"
                        style={{ width: `${Math.min(100, hud.fat)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3D Beard Styles */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  3D Beard &amp; Mustache Trim
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BEARD_STYLES.map((b) => {
                    const equipped = hud.beardStyle[pid] === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onSetBeardStyle(b.id)}
                        className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs font-semibold ${
                          equipped
                            ? 'border-[#34d399] bg-[#10b981]/20 text-white'
                            : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                        }`}
                      >
                        <span className="truncate">{b.label}</span>
                        <span className="ml-1.5 shrink-0 font-mono-num text-[11px] text-[#fbbf24]">
                          {equipped ? 'ON' : isSandbox ? 'FREE' : `$${b.cost}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Body Tattoos */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  Grove Ink &amp; Body Tattoos
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {TATTOO_STYLES.map((t) => {
                    const equipped = hud.tattooStyle[pid] === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSetTattooStyle(t.id)}
                        className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs font-semibold ${
                          equipped
                            ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                            : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-white/40"
                            style={{ backgroundColor: t.accent }}
                          />
                          <span className="truncate">{t.label}</span>
                        </span>
                        <span className="ml-1.5 shrink-0 font-mono-num text-[11px] text-[#fbbf24]">
                          {equipped ? 'INKED' : isSandbox ? 'FREE' : `$${t.cost}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {hud.activeModal === 'garage' && (
            <div className="flex flex-col gap-3">
              {!hud.currentVehicleMod ? (
                <div className="rounded-xl border border-[#f59e0b]/40 bg-[#141c2b] p-3.5 text-xs text-[#fde68a]">
                  Drive or park any car, auto, or sports bike near Vice Mod Garage first to tune it.
                </div>
              ) : (
                <div className="rounded-xl border border-[#22d3ee]/30 bg-[#141c2b] p-3 text-xs">
                  <div className="font-bold text-[#22d3ee]">Active Vehicle Tune</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#cbd5e1]">
                    <span>Paint #{hud.currentVehicleMod.colorIndex + 1}</span>
                    <span>·</span>
                    <span>Turbo: {hud.currentVehicleMod.turbo ? 'INSTALLED' : 'Stock'}</span>
                    <span>·</span>
                    <span>Neon: {hud.currentVehicleMod.neon ? 'ON' : 'OFF'}</span>
                    <span>·</span>
                    <span>Spoiler: {hud.currentVehicleMod.spoiler ? 'GT WING' : 'Stock'}</span>
                    <span>·</span>
                    <span className="capitalize">Rims: {hud.currentVehicleMod.rimStyle.replace('_', ' ')}</span>
                    <span>·</span>
                    <span className="capitalize">Stance: {hud.currentVehicleMod.suspensionMode}</span>
                    <span>·</span>
                    <span className="capitalize">Tint: {hud.currentVehicleMod.windowTint}</span>
                    <span>·</span>
                    <span className="capitalize">Horn: {hud.currentVehicleMod.hornStyle.replace('_', ' ')}</span>
                    <span>·</span>
                    <span>Truck Art: {hud.currentVehicleMod.truckArt ? 'DESI KIT' : 'Stock'}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onApplyVehicleMod('color')}
                className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-4 text-xs font-semibold hover:border-[#22d3ee]"
              >
                <span className="flex items-center gap-2.5">
                  <Palette className="h-4 w-4 text-[#f43f5e]" />
                  <span>Cycle Custom Metallic Paint</span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">$150</span>
              </button>

              <button
                type="button"
                disabled={Boolean(hud.currentVehicleMod?.turbo)}
                onClick={() => onApplyVehicleMod('turbo')}
                className={`flex min-h-[48px] items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  hud.currentVehicleMod?.turbo
                    ? 'cursor-not-allowed border-[#34d399]/40 bg-[#10b981]/10 text-[#34d399]'
                    : 'cursor-pointer border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#fbbf24]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Flame className="h-4 w-4 text-[#f97316]" />
                  <span>Install Twin Turbo (+28% Speed)</span>
                </span>
                <span className="font-mono-num font-bold">
                  {hud.currentVehicleMod?.turbo ? 'OWNED' : '$650'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onApplyVehicleMod('neon')}
                className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-4 text-xs font-semibold hover:border-[#22d3ee]"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#22d3ee]" />
                  <span>
                    {hud.currentVehicleMod?.neon ? 'Switch Neon Underglow OFF' : 'Install Neon Underglow'}
                  </span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">
                  {hud.currentVehicleMod?.neon ? 'FREE' : '$300'}
                </span>
              </button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onApplyVehicleMod('spoiler')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-3.5 text-xs font-semibold hover:border-[#f43f5e]"
                >
                  <span>{hud.currentVehicleMod?.spoiler ? 'Remove GT Wing' : 'GT Carbon Spoiler'}</span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">
                    {hud.currentVehicleMod?.spoiler ? 'FREE' : '$350'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onApplyVehicleMod('rim')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-3.5 text-xs font-semibold hover:border-[#22d3ee]"
                >
                  <span>Cycle Wheel Rims</span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">$200</span>
                </button>

                <button
                  type="button"
                  onClick={() => onApplyVehicleMod('suspension')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-3.5 text-xs font-semibold hover:border-[#22d3ee]"
                >
                  <span>Air Suspension Stance</span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">$250</span>
                </button>

                <button
                  type="button"
                  onClick={() => onApplyVehicleMod('tint')}
                  className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-3.5 text-xs font-semibold hover:border-[#22d3ee]"
                >
                  <span>Window Tint Shade</span>
                  <span className="font-mono-num font-bold text-[#fbbf24]">$180</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onApplyVehicleMod('horn')}
                className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#141c2b] px-4 text-xs font-semibold hover:border-[#fbbf24]"
              >
                <span className="flex items-center gap-2.5">
                  <Music className="h-4 w-4 text-[#fbbf24]" />
                  <span>Cycle Musical / Air Horn</span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">$120</span>
              </button>

              <button
                type="button"
                onClick={() => onApplyVehicleMod('truck_art')}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border px-4 text-xs font-semibold ${
                  hud.currentVehicleMod?.truckArt
                    ? 'border-[#f59e0b] bg-[#f59e0b]/15 text-[#fde68a]'
                    : 'border-white/15 bg-[#141c2b] text-[#f8fafc] hover:border-[#f59e0b]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#f59e0b]" />
                  <span>
                    {hud.currentVehicleMod?.truckArt
                      ? 'Remove Desi Truck Art Kit'
                      : 'Desi Truck Art Kit (Mala & Horn OK Please)'}
                  </span>
                </span>
                <span className="font-mono-num font-bold text-[#fbbf24]">
                  {hud.currentVehicleMod?.truckArt ? 'FITTED' : '$200'}
                </span>
              </button>
            </div>
          )}

          {hud.activeModal === 'heist' && (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-[#f43f5e]/45 bg-[#141c2b] p-3.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#fb7185]">
                  <ShieldAlert className="h-5 w-5" />
                  <span>High-Risk Vault Breach</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">
                  Drill open the Leonida Reserve vault for{' '}
                  <span className="font-mono-num font-bold text-[#34d399]">$18,500</span> cash and{' '}
                  <span className="font-bold text-[#fbbf24]">+300 Respect</span>. Triggers a 4-Star
                  police response and armed guards outside!
                </p>
              </div>

              <button
                type="button"
                disabled={hud.heistCooldownSec > 0}
                onClick={onStartBankHeist}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl text-sm font-bold ${
                  hud.heistCooldownSec > 0
                    ? 'cursor-not-allowed bg-[#1e293b] text-[#94a3b8]'
                    : 'cursor-pointer bg-[#f43f5e] text-white hover:bg-[#e11d48]'
                }`}
              >
                <Wrench className="h-4 w-4" />
                <span>
                  {hud.heistCooldownSec > 0
                    ? `Vault Locked (${hud.heistCooldownSec}s)`
                    : 'Crack Bank Vault (+$18,500)'}
                </span>
              </button>
            </div>
          )}

          {hud.activeModal === 'sunshine' && (
            <div className="flex flex-col gap-3.5">
              <div className="rounded-xl border border-[#22d3ee]/40 bg-[#141c2b] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
                    Import / Export Wanted List
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">
                    {hud.importExportDelivered.length}/{hud.importExportTargets.length} Delivered
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#94a3b8]">
                  Drive any target ride into the Sunshine bay (-92.5, -64) for $3,500 each (+$10,000 collector bonus for all 4).
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { kind: 'cheetah', label: '1986 Vice Cheetah' },
                      { kind: 'pegassi', label: 'Pegassi Infernus' },
                      { kind: 'convertible', label: 'Leonida Drop-Top' },
                      { kind: 'truck', label: 'Keys 4x4 Pickup' },
                    ] as const
                  ).map(({ kind, label }) => {
                    const done = hud.importExportDelivered.includes(kind);
                    return (
                      <div
                        key={kind}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-[11px] font-semibold ${
                          done
                            ? 'border-[#34d399]/50 bg-[#10b981]/15 text-[#6ee7b7]'
                            : 'border-white/10 bg-[#0f172a] text-[#e2e8f0]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Item3dThumb id={`veh_${kind}`} icons={itemIcons} label={label} size="xs" />
                          <span className="truncate">{label}</span>
                        </span>
                        <span className="ml-1 shrink-0 text-[10px] font-bold">
                          {done ? 'DONE' : '$3.5K'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {onDeliverImportExport && (
                <button
                  type="button"
                  onClick={onDeliverImportExport}
                  className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#f43f5e] px-4 text-xs font-bold text-white whitespace-nowrap hover:bg-[#fb7185]"
                >
                  <Car className="h-4 w-4" />
                  <span>Deliver Nearby / Active Vehicle (+$3,500)</span>
                </button>
              )}

              {onSpawnSunshineVehicle && (
                <div>
                  <div className="mb-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                    Sunshine Showroom Pull-Out
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { kind: 'cheetah', label: 'Vice Cheetah' },
                        { kind: 'pegassi', label: 'Pegassi Infernus' },
                        { kind: 'convertible', label: 'Vice Drop-Top' },
                        { kind: 'pizza_boy', label: 'Pizza Boy Scooter' },
                      ] as const
                    ).map(({ kind, label }) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => onSpawnSunshineVehicle(kind)}
                        className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-[#22d3ee]/35 bg-[#141c2b] px-2.5 text-left text-xs font-semibold text-[#e2e8f0] whitespace-nowrap hover:border-[#22d3ee]"
                      >
                        <Item3dThumb id={`veh_${kind}`} icons={itemIcons} label={label} size="xs" />
                        <span className="truncate">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {hud.activeModal === 'casino' && (
            <div className="flex flex-col gap-3.5">
              {/* Sub-game switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#141c2b] p-1">
                {(
                  [
                    { id: 'teenpatti', label: 'Teen Patti', icon: Dices },
                    { id: 'slots', label: 'Neon Slots', icon: Sparkles },
                    { id: 'dance', label: 'Dance Floor', icon: Music },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCasinoTab(id)}
                    className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-bold ${
                      casinoTab === id
                        ? 'bg-[#f43f5e] text-white'
                        : 'text-[#cbd5e1] hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {(casinoTab === 'teenpatti' || casinoTab === 'slots') && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] px-3 py-2 text-xs">
                  <span className="font-semibold text-[#94a3b8]">Table Stake</span>
                  <div className="flex gap-1.5">
                    {[50, 200, 500].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setBetAmount(amt)}
                        className={`min-h-[34px] cursor-pointer rounded-lg px-2.5 font-mono-num text-xs font-bold ${
                          betAmount === amt
                            ? 'bg-[#22d3ee] text-[#0b101a]'
                            : 'bg-[#0f172a] text-[#cbd5e1]'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {casinoTab === 'teenpatti' && (
                <div className="flex flex-col gap-3 rounded-xl border border-[#f43f5e]/35 bg-[#141c2b] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#fbbf24]">DESI TEEN PATTI (3-CARD POKER)</span>
                    <span className="text-[11px] text-[#94a3b8]">Trail / Pure Seq pays 2x</span>
                  </div>

                  {tpState && tpState.player.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#0b101a] p-3">
                      <div>
                        <div className="text-[10px] font-bold text-[#22d3ee] uppercase">Your Hand</div>
                        <div className="mt-1.5 flex gap-1.5">
                          {tpState.player.map((c, idx) => (
                            <div
                              key={idx}
                              className={`flex h-12 w-10 items-center justify-center rounded-md border border-white/25 bg-[#f8fafc] font-mono-num text-xs font-bold ${
                                c.suit === 'H' || c.suit === 'D' ? 'text-[#e11d48]' : 'text-[#0f172a]'
                              }`}
                            >
                              {c.label}
                            </div>
                          ))}
                        </div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#e2e8f0]">
                          {tpState.playerRank}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-bold text-[#fb7185] uppercase">Dealer Hand</div>
                        <div className="mt-1.5 flex gap-1.5">
                          {tpState.dealer.map((c, idx) => (
                            <div
                              key={idx}
                              className={`flex h-12 w-10 items-center justify-center rounded-md border border-white/25 bg-[#f8fafc] font-mono-num text-xs font-bold ${
                                c.suit === 'H' || c.suit === 'D' ? 'text-[#e11d48]' : 'text-[#0f172a]'
                              }`}
                            >
                              {c.label}
                            </div>
                          ))}
                        </div>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#e2e8f0]">
                          {tpState.dealerRank}
                        </div>
                      </div>
                    </div>
                  )}

                  {tpState && (
                    <div
                      className={`rounded-lg px-3 py-2 text-center text-xs font-bold ${
                        tpState.won === true
                          ? 'bg-[#10b981]/20 text-[#34d399]'
                          : tpState.won === false
                            ? 'bg-[#f43f5e]/20 text-[#fda4af]'
                            : 'bg-[#fbbf24]/20 text-[#fde68a]'
                      }`}
                    >
                      {tpState.result}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDealTeenPatti}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#f43f5e] text-sm font-bold text-white hover:bg-[#fb7185]"
                  >
                    <Dices className="h-4 w-4" />
                    <span>Deal 3 Cards (${betAmount})</span>
                  </button>
                </div>
              )}

              {casinoTab === 'slots' && (
                <div className="flex flex-col gap-3 rounded-xl border border-[#22d3ee]/35 bg-[#141c2b] p-3.5">
                  <div className="text-center text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
                    Vice Neon 777 Slots (Up to 8× Jackpot)
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0b101a] p-3">
                    {slotReels.map((sym, idx) => (
                      <div
                        key={idx}
                        className="flex h-16 items-center justify-center rounded-lg border border-[#fbbf24]/45 bg-[#111827] font-mono-num text-sm font-extrabold text-[#fbbf24]"
                      >
                        {sym}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg bg-[#0b101a] px-3 py-2 text-center text-xs font-semibold text-[#e2e8f0]">
                    {slotStatus}
                  </div>
                  <button
                    type="button"
                    onClick={handleSpinSlots}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#22d3ee] text-sm font-bold text-[#0b101a] hover:bg-[#67e8f9]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Spin Vice Reels (${betAmount})</span>
                  </button>
                </div>
              )}

              {casinoTab === 'dance' && (
                <div className="flex flex-col gap-3 rounded-xl border border-[#a855f7]/45 bg-[#141c2b] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#e879f9]">MALIBU CLUB DANCE BEAT</span>
                    <span className="font-mono-num font-bold text-[#34d399]">
                      Streak {danceStreak}/5
                    </span>
                  </div>
                  <div className="relative h-9 w-full overflow-hidden rounded-lg border border-white/15 bg-[#0b101a]">
                    <div
                      className="absolute top-0 bottom-0 bg-[#22d3ee]/30 border-x border-[#22d3ee]"
                      style={{ left: '34%', width: '32%' }}
                    />
                    <div
                      className="absolute top-1 bottom-1 w-2 rounded-full bg-[#f43f5e]"
                      style={{ left: `calc(${dancePhase}% - 4px)` }}
                    />
                  </div>
                  <div className="rounded-lg bg-[#0b101a] px-3 py-2 text-center text-xs text-[#e2e8f0]">
                    {danceFeedback}
                  </div>
                  <button
                    type="button"
                    onClick={handleDanceHit}
                    className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a855f7] text-sm font-bold text-white hover:bg-[#c084fc]"
                  >
                    <Music className="h-4 w-4" />
                    <span>HIT BEAT (5 Streak = +$350 &amp; +40 Respect)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
