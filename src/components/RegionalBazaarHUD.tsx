import React, { useMemo, useState } from 'react';
import {
  Backpack,
  Compass,
  MapPin,
  Navigation,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { INDIA_STATES_DATA } from '../game/data';
import {
  getStateRegionalProfile,
  TOTAL_REGIONAL_ITEMS_COUNT,
} from '../game/indiaRegionalCatalog';
import { getStateInfo } from '../game/uiMeta';
import type { HudSnapshot, RegionalItemCategory } from '../game/types';

interface RegionalBazaarHUDProps {
  hud: HudSnapshot;
  open: boolean;
  onClose: () => void;
  onBuyItem: (itemId: string) => void;
  onUseItem: (itemId: string) => void;
  onGoToCity: (x: number, z: number, cityName: string) => void;
  onPinCityGps: (x: number, z: number) => void;
}

type BazaarTab = 'cities' | 'items' | 'jhola';

const CATEGORY_BADGES: Record<RegionalItemCategory, { label: string; cls: string }> = {
  food: { label: 'Local Food', cls: 'bg-emerald-950 text-emerald-300 border-emerald-500/40' },
  craft: { label: 'GI Craft', cls: 'bg-amber-950 text-amber-300 border-amber-500/40' },
  apparel: { label: 'Wearable', cls: 'bg-sky-950 text-sky-300 border-sky-500/40' },
  souvenir: { label: 'Collectible', cls: 'bg-fuchsia-950 text-fuchsia-300 border-fuchsia-500/40' },
};

export const RegionalBazaarHUD: React.FC<RegionalBazaarHUDProps> = ({
  hud,
  open,
  onClose,
  onBuyItem,
  onUseItem,
  onGoToCity,
  onPinCityGps,
}) => {
  const [tab, setTab] = useState<BazaarTab>('cities');
  const [browseStateId, setBrowseStateId] = useState<string>(hud.activeStateId || 'delhi');

  const activeStateId = hud.activeStateId || 'delhi';
  const viewStateId = tab === 'cities' ? activeStateId : browseStateId;
  const stateInfo = useMemo(() => getStateInfo(viewStateId), [viewStateId]);
  const profile = useMemo(() => getStateRegionalProfile(viewStateId), [viewStateId]);

  if (!open || hud.phase !== 'playing') return null;

  const bag = hud.regionalBag ?? [];
  const collectedSet = new Set(hud.regionalCollectedIds ?? []);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#060913]/88 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="State Cities and Authentic Regional Bazaar"
    >
      <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0b1120] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0f172a] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Store className="h-4 w-4 text-amber-400" />
              <h2 className="truncate font-display text-sm font-black tracking-wide uppercase sm:text-base">
                {stateInfo.name} · Cities &amp; Regional Haat
              </h2>
              <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                GI Collection {collectedSet.size}/{TOTAL_REGIONAL_ITEMS_COUNT}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              Real Area: <span className="font-semibold text-slate-200">{profile.areaKm2.toLocaleString()} km²</span> ·{' '}
              {profile.highwayCode} · {profile.language}
              {hud.currentCityName ? ` · Inside ${hud.currentCityName}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
              ₹{hud.cash.toLocaleString()}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              aria-label="Close Bazaar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs & State Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0b1120] px-4 py-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('cities')}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tab === 'cities'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>State Cities (4)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBrowseStateId(activeStateId);
                setTab('items');
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tab === 'items'
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Real Items UPI ({profile.items.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('jhola')}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tab === 'jhola'
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Backpack className="h-3.5 w-3.5" />
              <span>My Jhola ({bag.reduce((s, e) => s + e.qty, 0)})</span>
            </button>
          </div>

          {tab === 'items' && (
            <select
              value={browseStateId}
              onChange={(e) => setBrowseStateId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 outline-none focus:border-amber-400"
              aria-label="Inspect any Indian state items"
            >
              {INDIA_STATES_DATA.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.shortName} · {st.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Content Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {tab === 'cities' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-300">
                <span className="font-bold text-amber-300">Known For:</span> {profile.knownFor}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {profile.cities.map((city) => {
                  const isHere = hud.currentCityName === city.name;
                  return (
                    <div
                      key={city.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        isHere
                          ? 'border-amber-400 bg-amber-950/25'
                          : 'border-slate-800 bg-slate-900/90'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-black text-white">
                            {city.name}
                          </h3>
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                            {city.archStyle}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-amber-300">{city.tagline}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Famous for: <span className="text-slate-200">{city.specialty}</span>
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onGoToCity(city.x, city.z, city.name);
                            onClose();
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-black text-slate-950 hover:bg-amber-400"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>Drive / Go to City</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onPinCityGps(city.x, city.z);
                            onClose();
                          }}
                          className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                          title="Pin GPS Route"
                        >
                          <MapPin className="h-3.5 w-3.5 text-sky-400" />
                          <span>GPS</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'items' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {profile.items.map((item) => {
                const badge = CATEGORY_BADGES[item.category];
                const owned = collectedSet.has(item.id);
                const canAfford = hud.cash >= item.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-3.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-white">{item.name}</h3>
                        <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold text-amber-300">
                        From {item.city} · {item.effectLabel}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-300">
                        {owned ? 'Collected in Album' : 'New GI Discovery'}
                      </span>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyItem(item.id)}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                          canAfford
                            ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                            : 'cursor-not-allowed bg-slate-800 text-slate-500'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>UPI ₹{item.price.toLocaleString()}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'jhola' && (
            <div>
              {bag.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400">
                  <Backpack className="mb-2 h-8 w-8 text-slate-600" />
                  <p className="text-sm font-semibold text-slate-300">Your Regional Jhola is empty</p>
                  <p className="mt-1 max-w-sm text-xs">
                    Visit any State City Haat in 3D or buy GI-tagged regional food, textiles &amp; crafts via BharatUPI!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {bag.map((entry) => {
                    const badge = CATEGORY_BADGES[entry.category];
                    const actionText =
                      entry.category === 'food'
                        ? 'Eat / Consume'
                        : entry.category === 'apparel'
                          ? 'Wear / Equip'
                          : 'Inspect Artifact';
                    return (
                      <div
                        key={entry.itemId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-white">
                              {entry.name}
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                              ×{entry.qty}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {entry.city} · {entry.effectLabel}
                          </p>
                          <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onUseItem(entry.itemId)}
                          className="shrink-0 rounded-lg bg-sky-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
                        >
                          {actionText}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
