import React, { useRef, useState } from 'react';
import {
  Briefcase,
  Building2,
  Car,
  CheckCircle2,
  Glasses,
  HeartPulse,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Shield,
  ShieldAlert,
  Shirt,
  Sparkles,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { HairStyleId, HudSnapshot, OutfitId, ProtagonistId, SideJobKind } from '../game/types';

interface PhoneModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onSwitchProtagonist: (target?: ProtagonistId) => void;
  onCallContact: (contact: 'brian' | 'cal' | 'kallu' | 'verma') => void;
  onStartSideJob: (kind: SideJobKind) => void;
  onBuyProperty: (id: string) => void;
  onSetOutfit: (outfit: OutfitId) => void;
  onSetHairStyle: (hair: HairStyleId) => void;
  onToggleSunglasses: () => void;
  onToggleHeistMask: () => void;
  onUploadGlb: (file: File) => void;
  onClearGlb: () => void;
}

type PhoneTab = 'contacts' | 'jobs' | 'character';

const OUTFITS: Array<{ id: OutfitId; label: string; swatch: string }> = [
  { id: 'vice', label: 'Vice Classic', swatch: '#f43f5e' },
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
  onClose,
  onSwitchProtagonist,
  onCallContact,
  onStartSideJob,
  onBuyProperty,
  onSetOutfit,
  onSetHairStyle,
  onToggleSunglasses,
  onToggleHeistMask,
  onUploadGlb,
  onClearGlb,
}) => {
  const [tab, setTab] = useState<PhoneTab>('contacts');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pid = hud.protagonist;
  const activeOutfit = hud.activeOutfit[pid];
  const activeHair = hud.activeHair[pid];
  const shadesOn = hud.sunglassesOn[pid];
  const maskOn = hud.maskOn[pid];
  const customGlb = hud.customGlbName[pid];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadGlb(file);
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
      <div className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#22d3ee]/45 bg-[#0b101a] text-[#f8fafc] shadow-2xl">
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
                {pid === 'lucia' ? 'Lucia Caminos' : 'Jason Duval'} ·{' '}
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
        <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-[#0f172a] p-1.5">
          {(
            [
              { id: 'contacts', label: 'Contacts', icon: Phone },
              { id: 'jobs', label: 'Jobs & Turf', icon: Briefcase },
              { id: 'character', label: 'Character / GLB', icon: Sparkles },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors ${
                tab === id
                  ? 'bg-[#f43f5e] text-white'
                  : 'bg-[#141c2b] text-[#cbd5e1] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {tab === 'contacts' && (
            <div className="flex flex-col gap-2.5">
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
            </div>
          )}

          {tab === 'jobs' && (
            <div className="flex flex-col gap-3">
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
              </div>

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
                          {turf.enemiesLeft} guards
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

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] px-3 py-2.5 text-xs">
                <div>
                  <div className="font-bold text-[#f8fafc]">Leonida Reserve Bank Heist</div>
                  <div className="text-[11px] text-[#94a3b8]">Location: Bank Vault (-19, -32) · $18,500</div>
                </div>
                <span
                  className={`font-mono-num text-xs font-bold ${
                    hud.heistCooldownSec > 0 ? 'text-[#fb7185]' : 'text-[#34d399]'
                  }`}
                >
                  {hud.heistCooldownSec > 0 ? `${hud.heistCooldownSec}s` : 'READY'}
                </span>
              </div>
            </div>
          )}

          {tab === 'character' && (
            <div className="flex flex-col gap-3">
              {/* Protagonist Toggle */}
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141c2b] p-2.5">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Users className="h-4 w-4 text-[#22d3ee]" />
                  <span>Active: {pid === 'lucia' ? 'Lucia Caminos' : 'Jason Duval'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchProtagonist()}
                  className="min-h-[38px] cursor-pointer rounded-lg bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a]"
                >
                  Switch {pid === 'lucia' ? 'Jason' : 'Lucia'}
                </button>
              </div>

              {/* Custom .GLB Character Importer */}
              <div className="rounded-xl border border-[#22d3ee]/45 bg-[#111827] p-3">
                <div className="text-xs font-bold text-[#22d3ee]">
                  Custom .GLB 3D Character (CGTrader / Blender)
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#cbd5e1]/85">
                  Download any character <span className="font-semibold text-white">.glb</span> file
                  (like the CGTrader Lucia GTA 6 model) and load it offline onto{' '}
                  {pid === 'lucia' ? 'Lucia' : 'Jason'}. Auto-scaled with walk & run animation.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".glb,.gltf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{customGlb ? 'Change .GLB File' : 'Load .GLB Character'}</span>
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
                  <div className="mt-1.5 truncate text-[11px] font-medium text-[#34d399]">
                    Active .GLB: {customGlb}
                  </div>
                )}
              </div>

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
