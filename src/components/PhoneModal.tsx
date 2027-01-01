import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Briefcase,
  Building2,
  BusFront,
  Camera,
  Car,
  CheckCircle2,
  Coffee,
  Crosshair,
  Dices,
  Dog,
  Dumbbell,
  Flag,
  Flame,
  FlipHorizontal2,
  Gamepad2,
  Glasses,
  Globe2,
  Heart,
  HeartPulse,
  ImagePlus,
  MapPin,
  Music,
  Package,
  Pause,
  Phone,
  Play,
  RotateCcw,
  RotateCw,
  Scissors,
  Shield,
  ShieldAlert,
  Shirt,
  SkipBack,
  SkipForward,
  Sparkles,
  Store,
  Swords,
  Terminal,
  TrainFront,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  Vault,
  Video,
  Volume2,
  VolumeX,
  Wallet,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  CustomMapSettings,
  EmoteId,
  Gta6InteriorId,
  HairStyleId,
  HudSnapshot,
  OutfitId,
  ProtagonistId,
  RideableKind,
  SideJobKind,
} from '../game/types';
import { Item3dThumb } from './Item3dThumb';

const CHEAT_ICON_IDS: Record<string, string> = {
  PANZER: 'veh_rhino',
  FIGHTERJET: 'veh_fighter_jet',
  SUBMARINE: 'veh_submarine',
  MONSTER: 'veh_truck',
  DESIRIDE: 'veh_rickshaw',
  HORSE: 'ride_horse',
  CAMEL: 'ride_camel',
  SKATE: 'ride_skateboard',
  HOVER: 'ride_hoverboard',
  BMXBIKE: 'veh_bmx',
  CYCLE: 'veh_bmx',
  HESOYAM: 'cash',
  NUTTERTOOLS: 'ammo',
  FULLNOS: 'repair_nitro',
  LEAVEMEALONE: 'star_inactive',
};

interface PhoneModalProps {
  hud: HudSnapshot;
  itemIcons?: Record<string, string>;
  onClose: () => void;
  onSwitchProtagonist: (target?: ProtagonistId) => void;
  onCallContact: (contact: 'brian' | 'cal' | 'kallu' | 'verma' | 'squad') => void;
  onStartSideJob: (kind: SideJobKind) => void;
  onBuyProperty: (id: string) => void;
  onCollectEmpireCash: () => void;
  onExecuteCheat: (code: string) => void;
  onOpenCasino: () => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onUploadGlb: (files: File | File[]) => void;
  onClearGlb: () => void;
  onFlipGlbFacing?: () => void;
  onApplyGlbTexture?: (files: File[]) => void;
  onPostSocialReel: () => void;
  onToggleK9?: () => void;
  onTriggerEmote?: (emote: EmoteId) => void;
  onActivateSpecial?: () => void;
  onOpenPhotoMode?: () => void;
  onOpenStats?: () => void;
  onRecruitGroveHomie?: () => void;
  onStartSchoolChallenge?: (kind: 'driving' | 'flight') => void;
  onStartDhabaShift?: () => void;
  onStartRallyTriathlon?: (kind: 'chiliad_rally' | 'triathlon') => void;
  onStartSniperContract?: () => void;
  onBookCabRide?: (preferAuto: boolean) => void;
  onToggleDrone?: () => void;
  onSetCustomGlbScale?: (scale: number) => void;
  onSetCustomGlbArmRelax?: (offset: number) => void;
  onUploadCustomVehicle?: (files: File | File[]) => void;
  onFlipCustomVehicleFacing?: () => void;
  onClearCustomVehicle?: () => void;
  onUploadCustomMap?: (files: File | File[]) => void;
  onUpdateCustomMapSettings?: (patch: Partial<CustomMapSettings>) => void;
  onTeleportToCustomMap?: () => void;
  onClearCustomMap?: () => void;
  onUploadCustomPlaylist?: (files: File | File[]) => void;
  onTogglePlaylistPlayback?: () => void;
  onNextPlaylistTrack?: () => void;
  onPrevPlaylistTrack?: () => void;
  onClearCustomPlaylist?: () => void;
  onFireGrapple?: () => void;
  onToggleWingsuit?: () => void;
  onToggleDiwaliMode?: () => void;
  onToggleHoliMode?: () => void;
  onLaunchFirework?: () => void;
  onThrowGulal?: () => void;
  onSpawnFunRide?: (kind: RideableKind) => void;
  onOpenBharatMap?: () => void;
  onToggleVoiceMuted?: () => void;
  onEnterGta6Interior?: (id: Exclude<Gta6InteriorId, null>) => void;
  onTriggerRandomStreetEvent?: () => void;
  onOpenHeistPlanner?: () => void;
  openStocksNonce?: number;
  onBuyStock?: (symbol: string, qty: number) => void;
  onSellStock?: (symbol: string, qty: number) => void;
  onStartStockSabotage?: (symbol: string) => void;
  onLaunchVipMotorcade?: () => void;
  onTriggerNemesisAmbush?: (id?: string) => void;
}

type PhoneTab = 'contacts' | 'jobs' | 'stocks' | 'fun' | 'reels' | 'cheats' | 'character';

const QUICK_CHEATS: Array<{ code: string; title: string; desc: string }> = [
  { code: 'PANZER', title: 'PANZER', desc: 'Spawn Rhino Army Tank' },
  { code: 'FIGHTERJET', title: 'FIGHTERJET', desc: 'Spawn Tejas Fighter Jet' },
  { code: 'SUBMARINE', title: 'SUBMARINE', desc: 'Spawn Deep-Sea Submarine' },
  { code: 'MONSTER', title: 'MONSTER', desc: 'Spawn Desi Monster Truck' },
  { code: 'DESIRIDE', title: 'DESIRIDE', desc: 'Spawn Nitro Bajaj Auto' },
  { code: 'DOUBLEDECKER', title: 'DOUBLEDECKER', desc: 'Spawn Mumbai Red Double-Decker Bus' },
  { code: 'DIWALI', title: 'DIWALI', desc: 'Toggle Diwali Night & Sky Lanterns' },
  { code: 'HOLI', title: 'HOLI', desc: 'Toggle Holi Mode & Gulal Colors' },
  { code: 'HORSE', title: 'HORSE', desc: 'Spawn Rideable Horse' },
  { code: 'CAMEL', title: 'CAMEL', desc: 'Spawn Rideable Desert Camel' },
  { code: 'SKATE', title: 'SKATE', desc: 'Spawn Trick Skateboard' },
  { code: 'HOVER', title: 'HOVER', desc: 'Spawn Neon Hoverboard' },
  { code: 'SHOWROOM', title: 'SHOWROOM', desc: 'Visit Luxury Car Showroom' },
  { code: 'PENTHOUSE', title: 'PENTHOUSE', desc: 'Visit Sea-View Penthouse Suite' },
  { code: 'EVENT', title: 'EVENT', desc: 'Trigger Random Street Event' },
  { code: 'HEIST', title: 'HEIST', desc: 'Open Grand Heist Planning Board' },
  { code: 'BUS', title: 'BUS', desc: 'Board Volvo AC Sleeper Bus' },
  { code: 'CRUISE', title: 'CRUISE', desc: 'Board Sagarika Luxury Cruise' },
  { code: 'HESOYAM', title: 'HESOYAM', desc: '+$25,000 + Full HP & Armor' },
  { code: 'NUTTERTOOLS', title: 'NUTTERTOOLS', desc: 'Unlock All 18 Weapons + Ammo' },
  { code: 'FULLNOS', title: 'FULLNOS', desc: 'Refill 100% Car Nitro Boost' },
  { code: 'LEAVEMEALONE', title: 'LEAVEMEALONE', desc: 'Clear All Wanted Stars' },
  { code: 'SUPERJUMP', title: 'SUPERJUMP', desc: 'Toggle 2.2x High Jump' },
  { code: 'MOONWALK', title: 'MOONWALK', desc: 'Toggle Low Gravity Moonwalk' },
  { code: 'ROCKETMAN', title: 'ROCKETMAN', desc: 'Spawn Area 69 Thruster Jetpack' },
  { code: 'BUFFMEUP', title: 'BUFFMEUP', desc: 'Max 100% Muscle & 0% Fat' },
  { code: 'BTCDBCB', title: 'BTCDBCB', desc: 'Max 100% Fat Heavyweight' },
  { code: 'CYCLE', title: 'CYCLE', desc: 'Spawn Hero Ranger Gear Cycle' },
  { code: 'BMXBIKE', title: 'BMXBIKE', desc: 'Spawn Hero Ranger Gear Cycle' },
  { code: 'CJPHONEHOME', title: 'CJPHONEHOME', desc: 'Toggle Mega BMX Bunny-Hop' },
  { code: 'AGBDLCID', title: 'AGBDLCID', desc: 'Spawn Swades Combine Harvester' },
  { code: 'DRONE', title: 'DRONE', desc: 'Launch Flyable RC Recon Drone' },
];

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

export const PhoneModal: React.FC<PhoneModalProps> = ({
  hud,
  itemIcons,
  onClose,
  onSwitchProtagonist,
  onCallContact,
  onStartSideJob,
  onBuyProperty,
  onCollectEmpireCash,
  onExecuteCheat,
  onOpenCasino,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onUploadGlb,
  onClearGlb,
  onFlipGlbFacing,
  onApplyGlbTexture,
  onPostSocialReel,
  onToggleK9,
  onTriggerEmote,
  onActivateSpecial,
  onOpenPhotoMode,
  onOpenStats,
  onRecruitGroveHomie,
  onStartSchoolChallenge,
  onStartDhabaShift,
  onStartRallyTriathlon,
  onStartSniperContract,
  onBookCabRide,
  onToggleDrone,
  onSetCustomGlbScale,
  onSetCustomGlbArmRelax,
  onUploadCustomVehicle,
  onFlipCustomVehicleFacing,
  onClearCustomVehicle,
  onUploadCustomMap,
  onUpdateCustomMapSettings,
  onTeleportToCustomMap,
  onClearCustomMap,
  onUploadCustomPlaylist,
  onTogglePlaylistPlayback,
  onNextPlaylistTrack,
  onPrevPlaylistTrack,
  onClearCustomPlaylist,
  onFireGrapple,
  onToggleWingsuit,
  onToggleDiwaliMode,
  onToggleHoliMode,
  onLaunchFirework,
  onThrowGulal,
  onSpawnFunRide,
  onOpenBharatMap,
  onToggleVoiceMuted,
  onEnterGta6Interior,
  onTriggerRandomStreetEvent,
  onOpenHeistPlanner,
  openStocksNonce,
  onBuyStock,
  onSellStock,
  onStartStockSabotage,
  onLaunchVipMotorcade,
  onTriggerNemesisAmbush,
}) => {
  const [tab, setTab] = useState<PhoneTab>(() => (openStocksNonce && openStocksNonce > 0 ? 'stocks' : 'contacts'));
  const [cheatInput, setCheatInput] = useState('');
  const lastStocksNonceRef = useRef(openStocksNonce ?? 0);

  useEffect(() => {
    if (openStocksNonce && openStocksNonce !== lastStocksNonceRef.current) {
      lastStocksNonceRef.current = openStocksNonce;
      setTab('stocks');
    }
  }, [openStocksNonce]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const texInputRef = useRef<HTMLInputElement | null>(null);
  const vehicleInputRef = useRef<HTMLInputElement | null>(null);
  const mapInputRef = useRef<HTMLInputElement | null>(null);
  const playlistInputRef = useRef<HTMLInputElement | null>(null);

  const pid = hud.protagonist;
  const activeOutfit = hud.activeOutfit[pid];
  const activeHair = hud.activeHair[pid];
  const shadesOn = hud.sunglassesOn[pid];
  const maskOn = hud.maskOn[pid];
  const customGlb = hud.customGlbName[pid];
  const customGlbMeta = hud.customGlbMeta?.[pid] ?? null;
  const fun = hud.funExtras;
  const customMap = fun.customMap;
  const glbScale = fun.customGlbScale[pid] ?? 1;
  const glbArmRelax = fun.customGlbArmRelax[pid] ?? 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onUploadGlb(list);
    }
    e.target.value = '';
  };

  const handleTextureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onApplyGlbTexture?.(list);
    }
    e.target.value = '';
  };

  const handleVehicleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onUploadCustomVehicle?.(list);
    }
    e.target.value = '';
  };

  const handleMapFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onUploadCustomMap?.(list);
    }
    e.target.value = '';
  };

  const handlePlaylistChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    if (list.length > 0) {
      onUploadCustomPlaylist?.(list);
    }
    e.target.value = '';
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060912]/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Leonida Smartphone"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#22d3ee]/45 bg-[#0b101a] text-[#f8fafc] shadow-2xl">
        {/* Phone Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#111827] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22d3ee]/15 text-[#22d3ee]">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wide text-[#f8fafc]">
                LEONIDA OS · {hud.gameTimeFormatted}
              </div>
              <div className="text-[11px] text-[#94a3b8]">
                {pid === 'lucia' ? 'Agent Kavya Nair' : 'Major Arjun Rathore'} ·{' '}
                <span className="font-mono-num text-[#34d399]">${hud.cash.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close smartphone"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#1e293b] text-[#e2e8f0] hover:border-[#f43f5e]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-7 gap-1 border-b border-white/10 bg-[#0f172a] p-1.5">
          {(
            [
              { id: 'contacts', label: 'Calls', icon: Phone },
              { id: 'jobs', label: 'Empire', icon: Briefcase },
              { id: 'stocks', label: 'Dalal X', icon: TrendingUp },
              { id: 'fun', label: 'Fun', icon: Gamepad2 },
              { id: 'reels', label: 'Reels', icon: Video },
              { id: 'cheats', label: 'Cheats', icon: Terminal },
              { id: 'character', label: 'Style', icon: Sparkles },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-[#f43f5e] text-white'
                  : 'bg-[#141c2b] text-[#cbd5e1] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {tab === 'contacts' && (
            <div className="flex flex-col gap-2.5">
              {onBookCabRide && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onBookCabRide(false);
                      onClose();
                    }}
                    className="flex min-h-[54px] cursor-pointer items-center justify-between rounded-xl border border-[#fbbf24]/55 bg-[#141c2b] px-3 py-2 text-left hover:border-[#fbbf24]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#fef08a]">Kaali-Peeli Cab</div>
                      <div className="truncate text-[10px] text-[#94a3b8]">Passenger ride</div>
                    </div>
                    <span className="font-mono-num ml-1 shrink-0 text-[11px] font-bold text-[#fbbf24]">$40</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBookCabRide(true);
                      onClose();
                    }}
                    className="flex min-h-[54px] cursor-pointer items-center justify-between rounded-xl border border-[#34d399]/55 bg-[#141c2b] px-3 py-2 text-left hover:border-[#34d399]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#6ee7b7]">Desi Auto Ride</div>
                      <div className="truncate text-[10px] text-[#94a3b8]">Real-time drop</div>
                    </div>
                    <span className="font-mono-num ml-1 shrink-0 text-[11px] font-bold text-[#34d399]">$40</span>
                  </button>
                </div>
              )}

              {onToggleDrone && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleDrone();
                    onClose();
                  }}
                  className="flex min-h-[54px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#38bdf8]/55 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#38bdf8]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#38bdf8]/15 text-[#38bdf8]">
                      <Camera className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#f8fafc]">
                        {hud.droneState?.active ? 'Recall RC Recon Drone' : 'Fly RC Recon Drone'}
                      </div>
                      <div className="text-[11px] text-[#94a3b8]">Live camera, 160m range, photo & EMP pulse [;]</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#38bdf8]">
                    {hud.droneState?.active ? 'RECALL' : 'FREE'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onCallContact('brian');
                  onClose();
                }}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#22d3ee]/30 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#22d3ee]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#22d3ee]/15 text-[#22d3ee]">
                    <Car className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f8fafc]">Brian Heer</div>
                    <div className="text-[11px] text-[#94a3b8]">Deliver Nagasaki Bullet 650 Bike</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#34d399]">FREE</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onCallContact('cal');
                  onClose();
                }}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#f43f5e]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f43f5e]/15 text-[#fb7185]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f8fafc]">Cal Hampton</div>
                    <div className="text-[11px] text-[#94a3b8]">Jam Police Scanners (-2 Wanted Stars)</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#fbbf24]">$150</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onCallContact('kallu');
                  onClose();
                }}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#fbbf24]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fbbf24]/15 text-[#fbbf24]">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f8fafc]">Kallu Arms Drop</div>
                    <div className="text-[11px] text-[#94a3b8]">+50 Armor & +2 Mags for all weapons</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#fbbf24]">$200</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onCallContact('verma');
                  onClose();
                }}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#34d399]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#34d399]/15 text-[#34d399]">
                    <HeartPulse className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f8fafc]">Dr. Verma Ambulance</div>
                    <div className="text-[11px] text-[#94a3b8]">+55 Health & +30 Energy restored</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#fbbf24]">$100</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onCallContact('squad');
                  onClose();
                }}
                className={`flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left ${
                  hud.squadActive
                    ? 'border-[#f59e0b] bg-[#f59e0b]/15'
                    : 'border-white/10 bg-[#141c2b] hover:border-[#f59e0b]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f59e0b]/15 text-[#fbbf24]">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f8fafc]">Bhaichara Squad Backup</div>
                    <div className="text-[11px] text-[#94a3b8]">Deploy 2 armed street allies to fight with you</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-[#fbbf24]">
                  {hud.squadActive ? 'ACTIVE' : '$500'}
                </span>
              </button>

              {onRecruitGroveHomie && (
                <button
                  type="button"
                  onClick={() => {
                    onRecruitGroveHomie();
                    onClose();
                  }}
                  className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#22c55e]/45 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#22c55e]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#22c55e]/15 text-[#4ade80]">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#f8fafc]">Recruit Grove Street Homie</div>
                      <div className="text-[11px] text-[#94a3b8]">Green-bandana street crew backup (Max 3)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#4ade80]">
                    {hud.groveHomieCount}/3 · FREE
                  </span>
                </button>
              )}

              {onStartSniperContract && (
                <button
                  type="button"
                  onClick={() => {
                    onStartSniperContract();
                    onClose();
                  }}
                  className="flex min-h-[56px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#f43f5e]/55 bg-[#141c2b] px-3.5 py-2.5 text-left hover:border-[#f43f5e]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f43f5e]/15 text-[#fb7185]">
                      <Crosshair className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#f8fafc]">Rival Boss Sniper Contract</div>
                      <div className="text-[11px] text-[#94a3b8]">Eliminate guarded boss (+$600 long-range sniper bonus)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$2,200</span>
                </button>
              )}
            </div>
          )}

          {tab === 'jobs' && (
            <div className="flex flex-col gap-3">
              {/* Empire Safe & Casino Launcher */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={hud.pendingEmpireCash <= 0}
                  onClick={onCollectEmpireCash}
                  className={`flex min-h-[52px] items-center justify-between rounded-xl border px-3 py-2 text-left text-xs ${
                    hud.pendingEmpireCash > 0
                      ? 'cursor-pointer border-[#34d399]/60 bg-[#10b981]/15 text-[#ecfdf5] hover:bg-[#10b981]/25'
                      : 'cursor-not-allowed border-white/10 bg-[#141c2b] text-[#64748b]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-[#34d399]" />
                    <div>
                      <div className="font-bold">Empire Vault</div>
                      <div className="text-[10px] text-[#94a3b8]">Collect safe cash</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">
                    ${hud.pendingEmpireCash.toLocaleString()}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCasino();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#f43f5e]/50 bg-[#f43f5e]/15 px-3 py-2 text-left text-xs hover:bg-[#f43f5e]/25"
                >
                  <div className="flex items-center gap-2">
                    <Dices className="h-4 w-4 text-[#fb7185]" />
                    <div>
                      <div className="font-bold text-[#f8fafc]">Teen Patti &amp; Casino</div>
                      <div className="text-[10px] text-[#fda4af]">Cards, Slots &amp; Malibu Dance</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#fbbf24]">PLAY</span>
                </button>
              </div>

              {hud.activeJob && (
                <div className="rounded-xl border border-[#fbbf24]/50 bg-[#141c2b] p-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#fbbf24]">
                    <span>ACTIVE: {hud.activeJob.title}</span>
                    <span className="font-mono-num">{Math.ceil(hud.activeJob.timeLeft)}s</span>
                  </div>
                  <div className="mt-1 text-xs text-[#e2e8f0]">{hud.activeJob.targetLabel}</div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('taxi');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#22d3ee]/35 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#22d3ee]"
                >
                  <div className="flex items-center gap-2.5">
                    <Car className="h-4 w-4 text-[#22d3ee]" />
                    <div>
                      <div className="text-xs font-bold">Auto / Cab Passenger Job</div>
                      <div className="text-[11px] text-[#94a3b8]">Pick up & drop passenger across Vice</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$750</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('delivery');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#f59e0b]/35 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#f59e0b]"
                >
                  <div className="flex items-center gap-2.5">
                    <Package className="h-4 w-4 text-[#f59e0b]" />
                    <div>
                      <div className="text-xs font-bold">Kirana Express Delivery</div>
                      <div className="text-[11px] text-[#94a3b8]">Fast parcel run to city landmark</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$600</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('pizza');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#fb923c]/40 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#fb923c]"
                >
                  <div className="flex items-center gap-2.5">
                    <Package className="h-4 w-4 text-[#fb923c]" />
                    <div>
                      <div className="text-xs font-bold">Well Stacked Pizza Delivery</div>
                      <div className="text-[11px] text-[#94a3b8]">Hot slice drop (+$450 bonus on Pizza Boy)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$750</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('paramedic');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#34d399]/40 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#34d399]"
                >
                  <div className="flex items-center gap-2.5">
                    <HeartPulse className="h-4 w-4 text-[#34d399]" />
                    <div>
                      <div className="text-xs font-bold">Paramedic Ambulance Rescue</div>
                      <div className="text-[11px] text-[#94a3b8]">Rush patient to Medical (+25 Max HP up to 150)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$1,200</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('firefighter');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#38bdf8]/40 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#38bdf8]"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="h-4 w-4 text-[#38bdf8]" />
                    <div>
                      <div className="text-xs font-bold">Vice Fire Rescue</div>
                      <div className="text-[11px] text-[#94a3b8]">Douse blaze using Firetruck Water Cannon</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$1,400</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('vigilante');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#f43f5e]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#f43f5e]"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="h-4 w-4 text-[#fb7185]" />
                    <div>
                      <div className="text-xs font-bold">Vigilante Most Wanted</div>
                      <div className="text-[11px] text-[#94a3b8]">Hunt armed Vice fugitive target</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$1,600</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('kisan_harvest');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#84cc16]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#84cc16]"
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#a3e635]" />
                    <div>
                      <div className="text-xs font-bold">Gaon Tractor Kisan Harvest</div>
                      <div className="text-[11px] text-[#94a3b8]">Haul Gaon Khet harvest (+$700 bonus in Tractor)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$1,400</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartSideJob('highway_cargo');
                    onClose();
                  }}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#f97316]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#f97316]"
                >
                  <div className="flex items-center gap-2.5">
                    <Package className="h-4 w-4 text-[#fb923c]" />
                    <div>
                      <div className="text-xs font-bold">All-India Highway Truck Cargo</div>
                      <div className="text-[11px] text-[#94a3b8]">Hitch cargo trailer (+50% haul bonus!)</div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#34d399]">+$2,200</span>
                </button>

                {onStartDhabaShift && (
                  <button
                    type="button"
                    onClick={() => {
                      onStartDhabaShift();
                      onClose();
                    }}
                    className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#f59e0b]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#fbbf24]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Coffee className="h-4 w-4 text-[#fbbf24]" />
                      <div>
                        <div className="text-xs font-bold">Bharat Dhaba Owner Shift</div>
                        <div className="text-[11px] text-[#94a3b8]">Serve Chai, Paratha, Lassi & Samosa orders</div>
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-[#34d399]">+$1,400+</span>
                  </button>
                )}

                {onStartRallyTriathlon && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onStartRallyTriathlon('chiliad_rally');
                        onClose();
                      }}
                      className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#a855f7]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#c084fc]"
                    >
                      <div className="flex items-center gap-2.5">
                        <Flag className="h-4 w-4 text-[#c084fc]" />
                        <div>
                          <div className="text-xs font-bold">Mount Chiliad Off-Road Rally</div>
                          <div className="text-[11px] text-[#94a3b8]">7 mountain dirt checkpoints to summit</div>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-[#34d399]">+$2,800</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onStartRallyTriathlon('triathlon');
                        onClose();
                      }}
                      className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-xl border border-[#22d3ee]/45 bg-[#141c2b] px-3.5 py-2 text-left hover:border-[#22d3ee]"
                    >
                      <div className="flex items-center gap-2.5">
                        <Trophy className="h-4 w-4 text-[#22d3ee]" />
                        <div>
                          <div className="text-xs font-bold">Vice Beach Ironman Triathlon</div>
                          <div className="text-[11px] text-[#94a3b8]">Ocean swim + sprint challenge (+8 Stamina)</div>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-[#34d399]">+$3,200</span>
                    </button>
                  </>
                )}
              </div>

              {onStartSchoolChallenge && (
                <div className="rounded-xl border border-[#38bdf8]/35 bg-[#141c2b] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wider text-[#38bdf8] uppercase">
                      San Andreas Driving &amp; Flight School
                    </span>
                    <span className="text-[10px] text-[#94a3b8]">6 Timed Gates</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onStartSchoolChallenge('driving');
                        onClose();
                      }}
                      className="flex min-h-[46px] cursor-pointer flex-col items-start justify-center rounded-lg border border-white/15 bg-[#0f172a] px-3 py-1.5 text-left hover:border-[#22d3ee]"
                    >
                      <span className="text-xs font-bold text-[#f8fafc]">Driving School</span>
                      <span className="font-mono-num text-[10px] text-[#fbbf24]">
                        {hud.schoolMedals.driving ? `Medal: ${hud.schoolMedals.driving.toUpperCase()}` : 'Not Cleared'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onStartSchoolChallenge('flight');
                        onClose();
                      }}
                      className="flex min-h-[46px] cursor-pointer flex-col items-start justify-center rounded-lg border border-white/15 bg-[#0f172a] px-3 py-1.5 text-left hover:border-[#22d3ee]"
                    >
                      <span className="text-xs font-bold text-[#f8fafc]">Flight School</span>
                      <span className="font-mono-num text-[10px] text-[#fbbf24]">
                        {hud.schoolMedals.flight ? `Medal: ${hud.schoolMedals.flight.toUpperCase()}` : 'Not Cleared'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wider text-[#f43f5e] uppercase">
                    Capturable Gang Turfs (+$500/25s)
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {hud.turfs.map((turf) => (
                    <div
                      key={turf.id}
                      className="flex items-center justify-between rounded-lg bg-[#0f172a] px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin
                          className={`h-3.5 w-3.5 ${
                            turf.captured ? 'text-[#34d399]' : 'text-[#f43f5e]'
                          }`}
                        />
                        <span className="font-medium">{turf.name}</span>
                      </div>
                      {turf.captured ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-[#34d399]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Owned
                        </span>
                      ) : (
                        <span className="font-mono-num text-[11px] text-[#fb7185]">
                          W{turf.wave}/{turf.maxWaves} · {turf.enemiesLeft} guards
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#22d3ee]/25 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#22d3ee] uppercase">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>Property Empire (Income / 25s)</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {hud.properties.map((prop) => (
                    <div
                      key={prop.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#0f172a] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#f8fafc]">{prop.name}</div>
                        <div className="text-[10px] text-[#94a3b8]">
                          {prop.district} ·{' '}
                          <span className="font-mono-num text-[#34d399]">+${prop.incomePerCycle}/25s</span>
                        </div>
                      </div>
                      {prop.owned ? (
                        <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#34d399]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Owned
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={hud.cash < prop.cost}
                          onClick={() => onBuyProperty(prop.id)}
                          className={`min-h-[34px] shrink-0 cursor-pointer rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                            hud.cash >= prop.cost
                              ? 'bg-[#22d3ee] text-[#0b101a] hover:bg-[#67e8f9]'
                              : 'cursor-not-allowed bg-[#1e293b] text-[#64748b]'
                          }`}
                        >
                          Buy ${prop.cost.toLocaleString()}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-[#141c2b] px-3 py-2.5 text-xs">
                <div>
                  <div className="font-bold text-[#f8fafc]">Grand Heist · Reserve Bank &amp; Diamonds</div>
                  <div className="text-[11px] text-[#94a3b8]">Pick Target, Stealth/Loud &amp; 3-Crew Cut · Up to $45,000</div>
                </div>
                {onOpenHeistPlanner && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenHeistPlanner();
                    }}
                    className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-extrabold whitespace-nowrap text-[#0b101a] hover:bg-amber-400"
                  >
                    <Vault className="h-3.5 w-3.5 shrink-0" />
                    <span>Plan Grand Heist</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'stocks' && (
            <div className="flex flex-col gap-3">
              {/* Dalal X Portfolio Summary */}
              <div className="flex items-center justify-between rounded-xl border border-[#22d3ee]/40 bg-[#141c2b] px-3.5 py-2.5">
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-[#22d3ee] uppercase">
                    Dalal X Stock Exchange
                  </div>
                  <div className="font-mono text-base font-extrabold text-[#f8fafc] tabular-nums">
                    ${(hud.gta6Realism?.portfolioValue ?? 0).toLocaleString()}
                    <span className="ml-1.5 text-[11px] font-medium text-[#94a3b8]">Portfolio</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-semibold text-[#94a3b8] uppercase">Net P&amp;L</div>
                  <div
                    className={`font-mono text-sm font-extrabold tabular-nums ${
                      (hud.gta6Realism?.totalStockProfit ?? 0) >= 0 ? 'text-[#34d399]' : 'text-[#f43f5e]'
                    }`}
                  >
                    {(hud.gta6Realism?.totalStockProfit ?? 0) >= 0 ? '+' : ''}
                    ${Math.round(hud.gta6Realism?.totalStockProfit ?? 0).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Active Rival Sabotage Alert */}
              {hud.gta6Realism?.activeSabotage && (
                <div className="rounded-xl border border-amber-400/55 bg-amber-500/12 px-3 py-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-amber-300">
                    <span>SABOTAGE: {hud.gta6Realism.activeSabotage.targetName}</span>
                    <span className="font-mono tabular-nums">{hud.gta6Realism.activeSabotage.timeLeftSec}s</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#e2e8f0]">
                    Destroy target ({hud.gta6Realism.activeSabotage.distM}m away) to crash{' '}
                    <span className="font-mono font-bold text-[#fb7185]">{hud.gta6Realism.activeSabotage.symbol}</span>{' '}
                    &amp; earn +${hud.gta6Realism.activeSabotage.rewardCash.toLocaleString()}
                  </div>
                </div>
              )}

              {/* Live Ticker List */}
              <div className="flex flex-col gap-2">
                {(hud.gta6Realism?.stocks ?? []).map((st) => {
                  const up = st.changePct >= 0;
                  return (
                    <div
                      key={st.symbol}
                      className="rounded-xl border border-white/10 bg-[#141c2b] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-extrabold text-[#fbbf24]">{st.symbol}</span>
                            <span className="truncate font-semibold text-[#f8fafc]">{st.name}</span>
                          </div>
                          <div className="text-[10px] text-[#94a3b8]">
                            {st.sector} · Owned:{' '}
                            <span className="font-mono font-bold text-[#e2e8f0] tabular-nums">
                              {st.sharesOwned}
                            </span>
                            {st.sharesOwned > 0 && ` @ $${Math.round(st.avgBuyPrice)}`}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-mono text-sm font-extrabold text-[#f8fafc] tabular-nums">
                            ${st.price.toFixed(0)}
                          </div>
                          <div
                            className={`flex items-center justify-end gap-0.5 font-mono text-[10px] font-bold tabular-nums ${
                              up ? 'text-[#34d399]' : 'text-[#fb7185]'
                            }`}
                          >
                            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            <span>
                              {up ? '+' : ''}
                              {st.changePct.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-5 gap-1">
                        <button
                          type="button"
                          disabled={hud.cash < st.price}
                          onClick={() => onBuyStock?.(st.symbol, 1)}
                          className={`min-h-[34px] cursor-pointer rounded-lg text-[10px] font-bold ${
                            hud.cash >= st.price
                              ? 'bg-[#34d399] text-[#0b101a] hover:bg-[#6ee7b7]'
                              : 'cursor-not-allowed bg-[#1e293b] text-[#64748b]'
                          }`}
                        >
                          Buy 1
                        </button>
                        <button
                          type="button"
                          disabled={hud.cash < st.price * 5}
                          onClick={() => onBuyStock?.(st.symbol, 5)}
                          className={`min-h-[34px] cursor-pointer rounded-lg text-[10px] font-bold ${
                            hud.cash >= st.price * 5
                              ? 'bg-[#22d3ee] text-[#0b101a] hover:bg-[#67e8f9]'
                              : 'cursor-not-allowed bg-[#1e293b] text-[#64748b]'
                          }`}
                        >
                          Buy 5
                        </button>
                        <button
                          type="button"
                          disabled={st.sharesOwned <= 0}
                          onClick={() => onSellStock?.(st.symbol, 1)}
                          className={`min-h-[34px] cursor-pointer rounded-lg border text-[10px] font-bold ${
                            st.sharesOwned > 0
                              ? 'border-rose-400/50 bg-[#0f172a] text-rose-300 hover:border-rose-400'
                              : 'cursor-not-allowed border-white/5 bg-[#0f172a]/50 text-[#64748b]'
                          }`}
                        >
                          Sell 1
                        </button>
                        <button
                          type="button"
                          disabled={st.sharesOwned <= 0}
                          onClick={() => onSellStock?.(st.symbol, st.sharesOwned)}
                          className={`min-h-[34px] cursor-pointer rounded-lg border text-[10px] font-bold ${
                            st.sharesOwned > 0
                              ? 'border-rose-400/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                              : 'cursor-not-allowed border-white/5 bg-[#0f172a]/50 text-[#64748b]'
                          }`}
                        >
                          Sell All
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onStartStockSabotage?.(st.symbol);
                            onClose();
                          }}
                          className="min-h-[34px] cursor-pointer rounded-lg border border-amber-400/50 bg-amber-500/15 text-[10px] font-extrabold text-amber-300 hover:bg-amber-500/25"
                          title={`Sabotage ${st.sabotageTargetLabel}`}
                        >
                          Sabotage
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* VIP Motorcade & Nemesis Vendettas */}
              <div className="rounded-xl border border-[#f43f5e]/35 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#fb7185] uppercase">
                    <Swords className="h-3.5 w-3.5" />
                    <span>VIP Convoy &amp; Nemesis Lieutenants</span>
                  </span>
                  {onLaunchVipMotorcade && (
                    <button
                      type="button"
                      onClick={() => {
                        onLaunchVipMotorcade();
                        onClose();
                      }}
                      className="min-h-[32px] cursor-pointer rounded-lg bg-[#fbbf24] px-2.5 text-[10px] font-extrabold whitespace-nowrap text-[#0b101a] hover:bg-[#fde047]"
                    >
                      Intercept VIP ($5,500)
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  {(hud.gta6Realism?.nemeses ?? []).map((nem) => (
                    <div
                      key={nem.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#0f172a] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-bold text-[#f8fafc]">{nem.name}</span>
                          <span className="rounded bg-[#f43f5e]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#fda4af]">
                            R{nem.rank}
                          </span>
                        </div>
                        <div className="truncate text-[10px] text-[#94a3b8]">
                          {nem.alias} · {nem.trait} ·{' '}
                          <span className="font-mono text-[#34d399]">${nem.bountyCash.toLocaleString()}</span>
                        </div>
                      </div>
                      {nem.status === 'eliminated' ? (
                        <span className="shrink-0 text-[10px] font-bold text-[#34d399]">TROPHY WON</span>
                      ) : nem.activeInWorld ? (
                        <span className="shrink-0 font-mono text-[10px] font-bold text-[#f43f5e] tabular-nums">
                          {nem.distM}m ACTIVE
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onTriggerNemesisAmbush?.(nem.id);
                            onClose();
                          }}
                          className="min-h-[32px] shrink-0 cursor-pointer rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/15 px-2.5 text-[10px] font-bold text-[#fda4af] hover:bg-[#f43f5e]/30"
                        >
                          Hunt Now
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'fun' && (
            <div className="flex flex-col gap-3">
              {/* GTA 6 Living City Quick Access */}
              <div className="rounded-xl border border-emerald-500/35 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>City Life, Interiors &amp; Transit</span>
                  </div>
                  {onToggleVoiceMuted && (
                    <button
                      type="button"
                      onClick={onToggleVoiceMuted}
                      className={`flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold whitespace-nowrap ${
                        hud.gta6.voiceMuted
                          ? 'border-rose-500/40 bg-[#0b101a] text-rose-300'
                          : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      }`}
                    >
                      {hud.gta6.voiceMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span>Voice {hud.gta6.voiceMuted ? 'OFF' : 'ON'}</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('showroom');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-amber-400/40 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-amber-200 hover:bg-amber-500/15"
                  >
                    <Car className="h-3.5 w-3.5 shrink-0" />
                    <span>Showroom</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('supermart');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-emerald-400/40 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-emerald-200 hover:bg-emerald-500/15"
                  >
                    <Store className="h-3.5 w-3.5 shrink-0" />
                    <span>24x7 Mart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('penthouse');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-sky-400/40 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-sky-200 hover:bg-sky-500/15"
                  >
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Penthouse</span>
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('hospital');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-teal-400/40 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-teal-200 hover:bg-teal-500/15"
                  >
                    <HeartPulse className="h-3.5 w-3.5 shrink-0" />
                    <span>Hospital</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('police_hq');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-blue-400/40 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-blue-200 hover:bg-blue-500/15"
                  >
                    <Shield className="h-3.5 w-3.5 shrink-0" />
                    <span>Police HQ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('iron_gym');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-orange-400/45 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-orange-200 hover:bg-orange-500/15"
                  >
                    <Dumbbell className="h-3.5 w-3.5 shrink-0" />
                    <span>Iron Gym</span>
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('salon');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-amber-400/45 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-amber-200 hover:bg-amber-500/15"
                  >
                    <Scissors className="h-3.5 w-3.5 shrink-0" />
                    <span>Salon &amp; Ink</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('fight_club');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-400/45 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-rose-200 hover:bg-rose-500/15"
                  >
                    <Swords className="h-3.5 w-3.5 shrink-0" />
                    <span>Fight Club</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('mega_garage');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-yellow-400/45 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-yellow-200 hover:bg-yellow-500/15"
                  >
                    <Wrench className="h-3.5 w-3.5 shrink-0" />
                    <span>Mega Garage</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterGta6Interior?.('stadium');
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-emerald-400/45 bg-[#0b101a] px-2 text-[11px] font-semibold whitespace-nowrap text-emerald-200 hover:bg-emerald-500/15"
                  >
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span>Stadium</span>
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onTriggerRandomStreetEvent?.();
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-400/40 bg-[#0b101a] px-2.5 text-[11px] font-semibold whitespace-nowrap text-rose-200 hover:bg-rose-500/15"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    <span>Street Event</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBharatMap?.();
                    }}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-cyan-400/40 bg-[#0b101a] px-2.5 text-[11px] font-semibold whitespace-nowrap text-cyan-200 hover:bg-cyan-500/15"
                  >
                    <BusFront className="h-3.5 w-3.5 shrink-0" />
                    <span>Bus / Cruise</span>
                  </button>
                </div>
                {onUploadCustomMap && (
                  <button
                    type="button"
                    onClick={() => setTab('character')}
                    className="mt-1.5 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-sky-400/45 bg-[#0c1929] px-2.5 text-[11px] font-bold whitespace-nowrap text-sky-200 hover:bg-sky-500/20"
                  >
                    <Globe2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span>
                      {customMap.active
                        ? `Custom 3D Map Active: ${customMap.fileName}`
                        : 'Custom 3D Map GLB (Import)'}
                    </span>
                  </button>
                )}
              </div>

              {/* My MP3 Radio */}
              <div className="rounded-xl border border-[#22d3ee]/40 bg-[#141c2b] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#67e8f9]">
                    <Music className="h-4 w-4 shrink-0" />
                    <span>My MP3 Radio</span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#94a3b8]">
                    {fun.playlistCount} {fun.playlistCount === 1 ? 'track' : 'tracks'}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] text-[#e2e8f0]">
                  {fun.playlistTrackName
                    ? `${fun.playlistTrackName} · ${fun.playlistPlaying ? 'Playing' : 'Paused'}`
                    : 'Add offline MP3/WAV/M4A/OGG songs (saved on device).'}
                </p>
                <input
                  ref={playlistInputRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a,.ogg"
                  multiple
                  onChange={handlePlaylistChange}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playlistInputRef.current?.click()}
                    className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#22d3ee] px-3 text-xs font-bold whitespace-nowrap text-[#0b101a]"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>Add MP3</span>
                  </button>
                  <button
                    type="button"
                    disabled={fun.playlistCount === 0}
                    onClick={() => onPrevPlaylistTrack?.()}
                    aria-label="Previous track"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#0b101a] text-[#e2e8f0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={fun.playlistCount === 0}
                    onClick={() => onTogglePlaylistPlayback?.()}
                    aria-label={fun.playlistPlaying ? 'Pause music' : 'Play music'}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#34d399]/60 bg-[#0b101a] text-[#34d399] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {fun.playlistPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={fun.playlistCount === 0}
                    onClick={() => onNextPlaylistTrack?.()}
                    aria-label="Next track"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#0b101a] text-[#e2e8f0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={fun.playlistCount === 0}
                    onClick={() => onClearCustomPlaylist?.()}
                    aria-label="Clear playlist"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#f43f5e]/50 bg-[#0b101a] text-[#fda4af] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Festivals */}
              <div className="rounded-xl border border-white/10 bg-[#141c2b] p-3">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#fbbf24] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Festivals</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleDiwaliMode?.()}
                    className={`flex min-h-[42px] cursor-pointer items-center justify-between rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                      fun.diwaliActive
                        ? 'border-[#f59e0b] bg-[#f59e0b]/20 text-[#fef3c7]'
                        : 'border-white/15 bg-[#0b101a] text-[#e2e8f0]'
                    }`}
                  >
                    <span>Diwali Night</span>
                    <span className="font-mono text-[10px] font-bold text-[#fbbf24]">
                      {fun.diwaliActive ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLaunchFirework?.();
                      onClose();
                    }}
                    className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#fb923c]/50 bg-[#0b101a] px-3 text-xs font-semibold whitespace-nowrap text-[#fed7aa]"
                  >
                    <Flame className="h-3.5 w-3.5 shrink-0 text-[#fb923c]" />
                    <span>Fire Rocket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleHoliMode?.()}
                    className={`flex min-h-[42px] cursor-pointer items-center justify-between rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                      fun.holiActive
                        ? 'border-[#ec4899] bg-[#ec4899]/20 text-[#fce7f3]'
                        : 'border-white/15 bg-[#0b101a] text-[#e2e8f0]'
                    }`}
                  >
                    <span>Holi Mode</span>
                    <span className="font-mono text-[10px] font-bold text-[#f472b6]">
                      {fun.holiActive ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onThrowGulal?.();
                      onClose();
                    }}
                    className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#f472b6]/50 bg-[#0b101a] px-3 text-xs font-semibold whitespace-nowrap text-[#fbcfe8]"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f472b6]" />
                    <span>Throw Gulal</span>
                  </button>
                </div>
              </div>

              {/* Spawn Rides */}
              <div className="rounded-xl border border-white/10 bg-[#141c2b] p-3">
                <div className="mb-2 text-[11px] font-bold tracking-wider text-[#34d399] uppercase">
                  Spawn Rides
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'horse', label: 'Horse', sub: 'Fast gallop' },
                      { id: 'camel', label: 'Camel', sub: 'Desert mount' },
                      { id: 'skateboard', label: 'Skateboard', sub: 'Kickflip tricks' },
                      { id: 'hoverboard', label: 'Hoverboard', sub: 'Neon glide' },
                    ] as const
                  ).map((ride) => (
                    <button
                      key={ride.id}
                      type="button"
                      onClick={() => {
                        onSpawnFunRide?.(ride.id);
                        onClose();
                      }}
                      className="flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#0b101a] px-2.5 py-1.5 text-left hover:border-[#34d399]"
                    >
                      <Item3dThumb
                        id={`ride_${ride.id}`}
                        icons={itemIcons}
                        label={ride.label}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold whitespace-nowrap text-[#f8fafc]">{ride.label}</div>
                        <div className="text-[10px] text-[#94a3b8]">{ride.sub}</div>
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onExecuteCheat('CYCLE');
                      onClose();
                    }}
                    className="col-span-2 flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#0b101a] px-2.5 py-1.5 text-left hover:border-[#34d399]"
                  >
                    <Item3dThumb
                      id="veh_bmx"
                      icons={itemIcons}
                      label="Hero Cycle"
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold whitespace-nowrap text-[#f8fafc]">Hero Gear Cycle</div>
                      <div className="text-[10px] text-[#94a3b8]">No fuel · brass bell · stunt hop</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Gear & Rail */}
              <div className="rounded-xl border border-white/10 bg-[#141c2b] p-3">
                <div className="mb-2 text-[11px] font-bold tracking-wider text-[#38bdf8] uppercase">
                  Gear &amp; Rail
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onFireGrapple?.();
                      onClose();
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#38bdf8]/50 bg-[#0b101a] px-3 text-xs font-semibold whitespace-nowrap text-[#bae6fd]"
                  >
                    {itemIcons?.gear_grapple ? (
                      <Item3dThumb id="gear_grapple" icons={itemIcons} label="Grapple Hook" size="xs" />
                    ) : (
                      <Anchor className="h-3.5 w-3.5 shrink-0 text-[#38bdf8]" />
                    )}
                    <span>Grapple Hook</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleWingsuit?.();
                      onClose();
                    }}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                      fun.wingsuitActive
                        ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                        : 'border-white/15 bg-[#0b101a] text-[#e2e8f0]'
                    }`}
                  >
                    {itemIcons?.gear_wingsuit ? (
                      <Item3dThumb id="gear_wingsuit" icons={itemIcons} label="Wingsuit" size="xs" />
                    ) : (
                      <Zap className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
                    )}
                    <span>{fun.wingsuitActive ? 'Wingsuit ON' : 'Wingsuit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBharatMap?.();
                    }}
                    className="col-span-2 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#facc15] px-3 text-xs font-extrabold whitespace-nowrap text-[#0b101a] hover:bg-[#fde047]"
                  >
                    <TrainFront className="h-4 w-4 shrink-0" />
                    <span>Book Train (Vande Bharat)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'reels' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-xl border border-[#f43f5e]/45 bg-gradient-to-r from-[#f43f5e]/20 to-[#22d3ee]/15 px-3.5 py-2.5">
                <div>
                  <div className="text-[10px] font-bold tracking-wider text-[#fda4af] uppercase">
                    Leonida Reels Creator
                  </div>
                  <div className="font-mono-num text-lg font-extrabold text-[#f8fafc]">
                    {hud.followers.toLocaleString()}{' '}
                    <span className="text-xs font-medium text-[#22d3ee]">Followers</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onPostSocialReel}
                  className="flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#f43f5e] px-3 py-2 text-xs font-bold text-white shadow-md hover:bg-[#fb7185] active:scale-[0.98]"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Post Reel</span>
                </button>
              </div>

              {hud.socialFeed.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#141c2b] p-4 text-center text-xs text-[#94a3b8]">
                  Hit jumps, ride zip-lines, or tap Post Reel to trend across Vice City!
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {hud.socialFeed.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-xl border border-white/10 bg-[#141c2b] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#f8fafc]">{post.author}</span>{' '}
                          <span className="text-[11px] text-[#22d3ee]">{post.handle}</span>
                        </div>
                        <span className="shrink-0 rounded bg-[#f43f5e]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#fda4af] uppercase">
                          {post.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#e2e8f0]/90">
                        {post.caption}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-[#94a3b8]">
                        <span className="flex items-center gap-1 font-mono-num font-semibold text-[#fb7185]">
                          <Heart className="h-3 w-3 fill-[#fb7185]" />
                          {post.likes.toLocaleString()}
                        </span>
                        <span className="font-mono-num">{post.timeStr}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'cheats' && (
            <div className="flex flex-col gap-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cheatInput.trim()) return;
                  onExecuteCheat(cheatInput);
                  setCheatInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={cheatInput}
                  onChange={(e) => setCheatInput(e.target.value)}
                  placeholder="Enter code (e.g. PANZER, HESOYAM)"
                  aria-label="Cheat code input"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#22d3ee]/40 bg-[#141c2b] px-3 font-mono-num text-xs uppercase text-[#f8fafc] placeholder:normal-case placeholder:text-[#64748b] focus:border-[#22d3ee] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#f43f5e] px-4 text-xs font-bold text-white hover:bg-[#fb7185]"
                >
                  Apply
                </button>
              </form>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {QUICK_CHEATS.map((c) => {
                  const isActive =
                    (c.code === 'SUPERJUMP' && hud.cheatsActive.superJump) ||
                    (c.code === 'MOONWALK' && hud.cheatsActive.lowGravity) ||
                    (c.code === 'DIWALI' && fun.diwaliActive) ||
                    (c.code === 'HOLI' && fun.holiActive);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => onExecuteCheat(c.code)}
                      className={`flex min-h-[50px] cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                        isActive
                          ? 'border-[#22d3ee] bg-[#22d3ee]/18 text-[#ecfeff]'
                          : 'border-white/10 bg-[#141c2b] text-[#e2e8f0] hover:border-[#22d3ee]/50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2 pr-2">
                        {CHEAT_ICON_IDS[c.code] && itemIcons?.[CHEAT_ICON_IDS[c.code]] && (
                          <Item3dThumb
                            id={CHEAT_ICON_IDS[c.code]}
                            icons={itemIcons}
                            label={c.title}
                            size="xs"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-mono-num font-bold text-[#fbbf24]">{c.title}</div>
                          <div className="truncate text-[10px] text-[#94a3b8]">{c.desc}</div>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-[#22d3ee]">
                        {isActive ? 'ON' : 'RUN'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'character' && (
            <div className="flex flex-col gap-3">
              {/* Protagonist Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] p-2.5">
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  {(() => {
                    const pKey = `portrait_${pid}${hud.sunglassesOn[pid] ? '_shades' : ''}${hud.maskOn[pid] ? '_mask' : ''}`;
                    const pSrc = itemIcons?.[pKey];
                    return pSrc ? (
                      <img
                        src={pSrc}
                        alt={pid === 'lucia' ? 'Agent Kavya Nair' : 'Major Arjun Rathore'}
                        className="h-9 w-9 shrink-0 rounded-lg border border-white/15 bg-[#0b101a] object-contain"
                        draggable={false}
                      />
                    ) : (
                      <Users className="h-4 w-4 text-[#22d3ee]" />
                    );
                  })()}
                  <span>Active: {pid === 'lucia' ? 'Agent Kavya Nair' : 'Major Arjun Rathore'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchProtagonist()}
                  className="min-h-[38px] cursor-pointer rounded-lg bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a]"
                >
                  Switch {pid === 'lucia' ? 'Jason' : 'Lucia'}
                </button>
              </div>

              {/* K9 Companion, Special Skill & Tools */}
              <div className="grid grid-cols-2 gap-2">
                {onToggleK9 && (
                  <button
                    type="button"
                    onClick={onToggleK9}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs font-semibold ${
                      hud.k9Active
                        ? 'border-[#34d399] bg-[#10b981]/20 text-[#ecfdf5]'
                        : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Dog className="h-4 w-4 text-[#fbbf24]" />
                      <span>K9 Rex</span>
                    </span>
                    <span>{hud.k9Active ? 'ON' : 'OFF'}</span>
                  </button>
                )}
                {onActivateSpecial && (
                  <button
                    type="button"
                    onClick={() => {
                      onActivateSpecial();
                      onClose();
                    }}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs font-semibold ${
                      hud.specialActive || hud.specialMeter >= 100
                        ? 'border-[#f43f5e] bg-[#f43f5e]/20 text-white'
                        : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Zap className="h-4 w-4 text-[#fbbf24]" />
                      <span>{pid === 'jason' ? 'Wheelman' : 'Deadeye'}</span>
                    </span>
                    <span className="font-mono-num">{Math.round(hud.specialMeter)}%</span>
                  </button>
                )}
                {onOpenPhotoMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPhotoMode();
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#22d3ee]/40 bg-[#141c2b] px-3 text-xs font-semibold text-[#67e8f9]"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Photo Drone</span>
                  </button>
                )}
                {onOpenStats && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStats();
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#fbbf24]/40 bg-[#141c2b] px-3 text-xs font-semibold text-[#fde68a]"
                  >
                    <Trophy className="h-4 w-4" />
                    <span>Stats &amp; Skills</span>
                  </button>
                )}
              </div>

              {/* Character Emotes */}
              {onTriggerEmote && (
                <div>
                  <div className="mb-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                    Character Emotes
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'wave', label: 'Wave' },
                        { id: 'celebrate', label: 'Hype' },
                        { id: 'flex', label: 'Flex' },
                        { id: 'dance', label: 'Dance' },
                      ] as const
                    ).map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => {
                          onTriggerEmote(em.id);
                          onClose();
                        }}
                        className="min-h-[44px] cursor-pointer rounded-xl border border-white/10 bg-[#141c2b] px-1 text-xs font-semibold text-[#e2e8f0] hover:border-[#22d3ee]"
                      >
                        {em.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom 3D Character Importer */}
              <div className="rounded-xl border border-[#22d3ee]/45 bg-[#111827] p-3">
                <div className="text-xs font-bold text-[#22d3ee]">
                  Custom 3D Character (.GLB / .GLTF / .FBX / .OBJ)
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#cbd5e1]/85">
                  Import any <span className="font-semibold text-white">.glb, .gltf, .fbx, or .obj</span> model
                  offline onto {pid === 'lucia' ? 'Lucia' : 'Jason'}. Static .obj characters are{' '}
                  <span className="font-semibold text-[#67e8f9]">auto-rigged</span> with real walk, run, jump,
                  and seated limb animation! Select <span className="text-white">.obj + .mtl + .png</span>{' '}
                  together for colors.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <input
                  ref={texInputRef}
                  type="file"
                  accept="image/*,.mtl"
                  multiple
                  onChange={handleTextureChange}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{customGlb ? 'Change 3D Model' : 'Load 3D Character'}</span>
                  </button>
                  {customGlb && (
                    <button
                      type="button"
                      onClick={onClearGlb}
                      className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#f43f5e]/50 bg-[#1e293b] px-3 text-xs font-semibold text-[#fda4af]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
                {customGlb && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-medium text-[#34d399]">
                        Active: {customGlb}
                      </span>
                      {customGlbMeta && (
                        <span className="shrink-0 rounded-md border border-[#22d3ee]/40 bg-[#0b101a] px-1.5 py-0.5 text-[10px] font-bold text-[#67e8f9]">
                          {customGlbMeta.modeLabel}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onFlipGlbFacing?.()}
                        className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#1e293b] px-2.5 text-[11px] font-semibold text-white"
                      >
                        <FlipHorizontal2 className="h-3.5 w-3.5 text-[#fbbf24]" />
                        <span>Flip 180°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => texInputRef.current?.click()}
                        className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#1e293b] px-2.5 text-[11px] font-semibold text-white"
                      >
                        <ImagePlus className="h-3.5 w-3.5 text-[#34d399]" />
                        <span>{customGlbMeta?.hasTexture ? 'Change Texture' : '+ Add Texture'}</span>
                      </button>
                    </div>
                    <div className="mt-2 space-y-2 rounded-lg border border-white/10 bg-[#0b101a] p-2.5">
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#cbd5e1]">Height / Scale</span>
                          <span className="font-mono font-bold text-[#22d3ee]">
                            {glbScale.toFixed(2)}x
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.65}
                          max={1.45}
                          step={0.05}
                          value={glbScale}
                          onChange={(e) => onSetCustomGlbScale?.(parseFloat(e.target.value))}
                          aria-label="Custom model height scale"
                          className="h-2 w-full cursor-pointer accent-[#22d3ee]"
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#cbd5e1]">Arm Relax</span>
                          <span className="font-mono font-bold text-[#fbbf24]">
                            {glbArmRelax >= 0 ? `+${glbArmRelax.toFixed(2)}` : glbArmRelax.toFixed(2)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-0.35}
                          max={0.55}
                          step={0.05}
                          value={glbArmRelax}
                          onChange={(e) => onSetCustomGlbArmRelax?.(parseFloat(e.target.value))}
                          aria-label="Custom model arm relax offset"
                          className="h-2 w-full cursor-pointer accent-[#fbbf24]"
                        />
                      </div>
                      <div className="text-[10px] text-[#94a3b8]">
                        Auto-saved offline on this device.
                      </div>
                    </div>
                    {customGlbMeta?.format === 'obj' && !customGlbMeta.hasTexture && (
                      <div className="text-[10px] leading-snug text-[#fde68a]/90">
                        Model looks grey/white? Tap <span className="font-semibold">+ Add Texture</span> to pick
                        its .png/.jpg skin image, or use a <span className="font-semibold">.glb</span> file.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Custom 3D Vehicle Importer */}
              <div className="rounded-xl border border-[#facc15]/40 bg-[#111827] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#fde047]">
                    <Car className="h-4 w-4 shrink-0" />
                    <span>Custom 3D Vehicle</span>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-[#94a3b8] uppercase">
                    {(fun.customVehicleKind ?? hud.vehicleKind ?? 'Active').replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#cbd5e1]/85">
                  {fun.customVehicleName
                    ? `Active: ${fun.customVehicleName} · Saved offline.`
                    : 'Sit in any vehicle first, then upload a .glb, .gltf, .fbx, or .obj (+ .mtl/.png) model.'}
                </p>
                <input
                  ref={vehicleInputRef}
                  type="file"
                  accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
                  multiple
                  onChange={handleVehicleFileChange}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => vehicleInputRef.current?.click()}
                    className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#facc15] px-3 text-xs font-bold whitespace-nowrap text-[#0b101a]"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>{fun.customVehicleName ? 'Change Vehicle 3D' : 'Upload Vehicle 3D'}</span>
                  </button>
                  {fun.customVehicleName && (
                    <>
                      <button
                        type="button"
                        onClick={() => onFlipCustomVehicleFacing?.()}
                        className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#1e293b] px-2.5 text-xs font-semibold whitespace-nowrap text-white"
                      >
                        <FlipHorizontal2 className="h-3.5 w-3.5 text-[#fbbf24]" />
                        <span>Flip 180°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onClearCustomVehicle?.()}
                        className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#f43f5e]/50 bg-[#1e293b] px-2.5 text-xs font-semibold whitespace-nowrap text-[#fda4af]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Custom 3D Map Importer (GLB / GLTF / FBX / OBJ) */}
              {onUploadCustomMap && (
                <div className="rounded-xl border border-[#38bdf8]/45 bg-[#111827] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#7dd3fc]">
                      <Globe2 className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                      <span>Custom 3D Map (GLB / OBJ / FBX)</span>
                    </div>
                    {customMap.active && (
                      <span className="font-mono text-[10px] font-semibold text-[#34d399] uppercase">
                        {customMap.savedLocally ? 'Saved offline' : 'Session only'}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-[11px] leading-relaxed text-[#cbd5e1]/85">
                    {customMap.loading
                      ? 'Importing 3D map & building walkable collision grid...'
                      : customMap.active
                        ? `${customMap.fileName} · ${customMap.widthM}×${customMap.depthM}m · ${customMap.meshCount} meshes`
                        : 'Upload a .glb, .gltf (+ .bin/textures), .fbx, or .obj (+ .mtl/.png) city map with auto ground & wall collision.'}
                  </p>

                  {customMap.error && (
                    <p className="mt-1.5 rounded-lg border border-[#f43f5e]/45 bg-[#f43f5e]/12 px-2.5 py-1.5 text-[11px] font-medium text-[#fda4af]">
                      {customMap.error}
                    </p>
                  )}

                  <input
                    ref={mapInputRef}
                    type="file"
                    accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
                    multiple
                    onChange={handleMapFileChange}
                    className="hidden"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={customMap.loading}
                      onClick={() => mapInputRef.current?.click()}
                      className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#38bdf8] px-3 text-xs font-bold whitespace-nowrap text-[#0b101a] disabled:opacity-60"
                    >
                      <Upload className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {customMap.loading
                          ? 'Loading Map...'
                          : customMap.active
                            ? 'Change 3D Map'
                            : 'Upload 3D Map'}
                      </span>
                    </button>
                    {customMap.active && (
                      <button
                        type="button"
                        onClick={() => onClearCustomMap?.()}
                        className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#f43f5e]/50 bg-[#1e293b] px-3 text-xs font-semibold whitespace-nowrap text-[#fda4af]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Map</span>
                      </button>
                    )}
                  </div>

                  {customMap.active && !customMap.loading && (
                    <div className="mt-3 flex flex-col gap-2.5 border-t border-white/10 pt-2.5">
                      {/* Mode & Orientation Toggles */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomMapSettings?.({
                              hideDefaultCity: !customMap.settings.hideDefaultCity,
                            })
                          }
                          className={`min-h-[38px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                            customMap.settings.hideDefaultCity
                              ? 'border-[#38bdf8] bg-[#0284c7]/25 text-[#e0f2fe]'
                              : 'border-white/15 bg-[#1e293b] text-[#cbd5e1]'
                          }`}
                        >
                          {customMap.settings.hideDefaultCity ? 'Replace City: ON' : 'Overlay on City'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomMapSettings?.({
                              autoCollision: !customMap.settings.autoCollision,
                            })
                          }
                          className={`min-h-[38px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                            customMap.settings.autoCollision
                              ? 'border-[#34d399]/60 bg-[#065f46]/35 text-[#a7f3d0]'
                              : 'border-white/15 bg-[#1e293b] text-[#94a3b8]'
                          }`}
                        >
                          Auto-Collision: {customMap.settings.autoCollision ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomMapSettings?.({
                              flipZUp: !customMap.settings.flipZUp,
                            })
                          }
                          className={`min-h-[38px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                            customMap.settings.flipZUp
                              ? 'border-[#fbbf24]/60 bg-[#78350f]/40 text-[#fde68a]'
                              : 'border-white/15 bg-[#1e293b] text-[#cbd5e1]'
                          }`}
                        >
                          Flip Z-Up: {customMap.settings.flipZUp ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomMapSettings?.({
                              rotationDeg: (customMap.settings.rotationDeg + 90) % 360,
                            })
                          }
                          className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/15 bg-[#1e293b] px-2 text-[11px] font-bold whitespace-nowrap text-[#e2e8f0]"
                        >
                          <RotateCw className="h-3.5 w-3.5 text-[#38bdf8]" />
                          <span>Rotate 90° ({customMap.settings.rotationDeg}°)</span>
                        </button>
                      </div>

                      {/* Scale Slider + Presets */}
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#cbd5e1]">Map Scale</span>
                          <span className="font-mono-num font-bold text-[#7dd3fc]">
                            {customMap.settings.scale.toFixed(2)}x
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={6}
                          step={0.05}
                          value={customMap.settings.scale}
                          onChange={(e) =>
                            onUpdateCustomMapSettings?.({ scale: parseFloat(e.target.value) })
                          }
                          className="h-2 w-full cursor-pointer accent-[#38bdf8]"
                        />
                        <div className="mt-1.5 grid grid-cols-5 gap-1">
                          {[0.25, 0.5, 1, 2, 4].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => onUpdateCustomMapSettings?.({ scale: preset })}
                              className={`min-h-[30px] cursor-pointer rounded-md border text-[10px] font-bold ${
                                Math.abs(customMap.settings.scale - preset) < 0.02
                                  ? 'border-[#38bdf8] bg-[#38bdf8]/25 text-white'
                                  : 'border-white/10 bg-[#0b101a] text-[#94a3b8]'
                              }`}
                            >
                              {preset}x
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Height Offset (Y) Slider */}
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#cbd5e1]">Height Offset (Y)</span>
                          <span className="font-mono-num font-bold text-[#7dd3fc]">
                            {customMap.settings.offsetY >= 0 ? '+' : ''}
                            {customMap.settings.offsetY.toFixed(1)}m
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-60}
                          max={80}
                          step={0.5}
                          value={customMap.settings.offsetY}
                          onChange={(e) =>
                            onUpdateCustomMapSettings?.({ offsetY: parseFloat(e.target.value) })
                          }
                          className="h-2 w-full cursor-pointer accent-[#38bdf8]"
                        />
                      </div>

                      {/* Teleport CTA */}
                      <button
                        type="button"
                        onClick={() => {
                          onTeleportToCustomMap?.();
                          onClose();
                        }}
                        className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#22d3ee] px-3 text-xs font-bold whitespace-nowrap text-[#0b101a]"
                      >
                        <MapPin className="h-4 w-4 shrink-0" />
                        <span>Teleport to Center</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Wardrobe Outfits */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  <Shirt className="h-3.5 w-3.5 text-[#f43f5e]" />
                  <span>Outfit Style</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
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

              {/* Hair Color & Aviators */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-[#94a3b8] uppercase">
                  Hair Tone & Aviators
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {HAIRSTYLES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => onSetHairStyle(h.id)}
                      className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-1 text-[10px] font-semibold ${
                        activeHair === h.id
                          ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-white'
                          : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/40"
                        style={{ backgroundColor: h.swatch }}
                      />
                      <span>{h.label}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onToggleSunglasses}
                  className={`mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 text-xs font-semibold ${
                    shadesOn
                      ? 'border-[#fbbf24] bg-[#fbbf24]/15 text-[#fde68a]'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Glasses className="h-4 w-4" />
                    <span>Vice Aviator Sunglasses</span>
                  </span>
                  <span>{shadesOn ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleHeistMask}
                  className={`mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 text-xs font-semibold ${
                    maskOn
                      ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#cffafe]'
                      : 'border-white/10 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Heist Gas Mask</span>
                  </span>
                  <span>{maskOn ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
