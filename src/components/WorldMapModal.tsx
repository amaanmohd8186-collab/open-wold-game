import React, { useRef, useState } from 'react';
import {
  BusFront,
  Camera,
  CheckCircle2,
  Compass,
  Globe2,
  MapPin,
  Navigation,
  Plane,
  Radar,
  RotateCcw,
  Search,
  Ship,
  TrainFront,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { INDIA_STATES_DATA } from '../game/data';
import { getStateRegionalProfile } from '../game/indiaRegionalCatalog';
import { BIOME_LABELS, getStateTravelMeta, getStationMeta, isCoastalState } from '../game/uiMeta';
import {
  CustomMapSettings,
  HudSnapshot,
  IndiaRegionId,
  IndiaStateInfo,
  TransitMode,
} from '../game/types';

interface WorldMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onFastTravel?: (x: number, z: number, label: string, cost?: number) => void;
  onTravelToIndiaState?: (stateId: string, startAtGate?: boolean) => void;
  onTravelByTrain?: (stateId: string, startAtStation?: boolean) => void;
  onTravelByTransit?: (stateId: string, mode: TransitMode, startAtHub?: boolean) => void;
  onUploadCustomMap?: (files: File | File[]) => void;
  onUpdateCustomMapSettings?: (patch: Partial<CustomMapSettings>) => void;
  onTeleportToCustomMap?: () => void;
  onClearCustomMap?: () => void;
}

type AtlasMode = 'bharat' | 'radar';
type MapCategoryFilter = 'all' | 'missions' | 'shops' | 'enemies' | 'vehicles' | 'collectibles';
type RegionFilter = 'All' | IndiaRegionId;

const WORLD_MIN_X = -275;
const WORLD_MAX_X = 305;
const WORLD_MIN_Z = -215;
const WORLD_MAX_Z = 225;
const VB_W = WORLD_MAX_X - WORLD_MIN_X; // 580
const VB_H = WORLD_MAX_Z - WORLD_MIN_Z; // 440

const INDIA_OUTLINE_PATH =
  'M 162,28 L 194,24 L 222,40 L 216,66 L 200,82 L 220,104 L 216,128 L 248,142 L 278,156 L 316,162 L 330,144 L 348,148 L 346,168 L 372,164 L 398,136 L 444,126 L 464,146 L 448,176 L 434,210 L 424,242 L 408,236 L 396,244 L 386,214 L 368,200 L 342,208 L 334,236 L 312,248 L 298,274 L 266,304 L 244,344 L 220,388 L 212,434 L 184,468 L 166,478 L 144,440 L 128,390 L 116,336 L 106,282 L 82,272 L 56,244 L 58,214 L 82,208 L 76,184 L 106,154 L 136,124 L 142,92 L 138,58 Z';

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  hud,
  onClose,
  onSetWaypoint,
  onClearWaypoint,
  onFastTravel,
  onTravelToIndiaState,
  onTravelByTrain,
  onTravelByTransit,
  onUploadCustomMap,
  onUpdateCustomMapSettings,
  onTeleportToCustomMap,
  onClearCustomMap,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mapFileInputRef = useRef<HTMLInputElement | null>(null);
  const customMap = hud.funExtras.customMap;
  const [atlasMode, setAtlasMode] = useState<AtlasMode>('bharat');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [selectedState, setSelectedState] = useState<IndiaStateInfo>(
    () =>
      INDIA_STATES_DATA.find((s) => s.name === hud.district) ??
      INDIA_STATES_DATA.find((s) => s.id === 'delhi') ??
      INDIA_STATES_DATA[0],
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [categoryFilter, setCategoryFilter] = useState<MapCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapTilt3d, setMapTilt3d] = useState(false);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const toSvgX = (wx: number) => wx - WORLD_MIN_X;
  const toSvgY = (wz: number) => wz - WORLD_MIN_Z;

  const px = toSvgX(hud.playerX);
  const py = toSvgY(hud.playerZ);
  const headingDeg = (-hud.playerHeading * 180) / Math.PI;

  const roadLines = [-76, -38, 38, 76];

  const curW = VB_W / zoom;
  const curH = VB_H / zoom;
  const vbX = Math.max(0, Math.min(VB_W - curW, (VB_W - curW) * 0.5 + pan.x));
  const vbY = Math.max(0, Math.min(VB_H - curH, (VB_H - curH) * 0.5 + pan.y));

  const clampPan = (nx: number, ny: number, z: number) => {
    const w = VB_W / z;
    const h = VB_H / z;
    const maxPx = (VB_W - w) * 0.5;
    const maxPy = (VB_H - h) * 0.5;
    return {
      x: Math.max(-maxPx, Math.min(maxPx, nx)),
      y: Math.max(-maxPy, Math.min(maxPy, ny)),
    };
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(2.6, +(prev + delta).toFixed(2)));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d.active || !svgRef.current) return;
    const dxPx = e.clientX - d.startX;
    const dyPx = e.clientY - d.startY;
    if (Math.hypot(dxPx, dyPx) > 5) {
      d.moved = true;
    }
    if (d.moved && zoom > 1) {
      const rect = svgRef.current.getBoundingClientRect();
      const dxWorld = (dxPx / rect.width) * curW;
      const dyWorld = (dyPx / rect.height) * curH;
      setPan(clampPan(d.origPanX - dxWorld, d.origPanY - dyWorld, zoom));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    dragRef.current.active = false;
    if (d.moved || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const fracX = (e.clientX - rect.left) / rect.width;
    const fracY = (e.clientY - rect.top) / rect.height;
    const svgX = vbX + fracX * curW;
    const svgY = vbY + fracY * curH;
    const worldX = Math.max(-270, Math.min(295, svgX + WORLD_MIN_X));
    const worldZ = Math.max(-210, Math.min(220, svgY + WORLD_MIN_Z));
    onSetWaypoint(worldX, worldZ);
  };

  const waypointDist = hud.customWaypoint
    ? Math.round(Math.hypot(hud.customWaypoint.x - hud.playerX, hud.customWaypoint.z - hud.playerZ))
    : null;

  const filteredBlips = hud.blips.filter((b) => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'missions') {
      return b.type === 'mission' || b.type === 'job' || b.type === 'race' || b.type === 'waypoint';
    }
    if (categoryFilter === 'shops') {
      return b.type === 'store' || b.type === 'gym' || b.type === 'gas_station';
    }
    if (categoryFilter === 'enemies') {
      return b.type === 'enemy' || b.type === 'turf' || b.type === 'patrol' || b.type === 'rampage';
    }
    if (categoryFilter === 'vehicles') {
      return b.type === 'vehicle' || b.type === 'ally';
    }
    return b.type === 'stash' || b.type === 'speedtrap';
  });

  const filteredLandmarks = hud.landmarks.filter((lm) =>
    lm.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const filteredStates = INDIA_STATES_DATA.filter((st) => {
    if (regionFilter !== 'All' && st.region !== regionFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      st.name.toLowerCase().includes(q) ||
      st.capital.toLowerCase().includes(q) ||
      st.landmark.toLowerCase().includes(q) ||
      st.shortName.toLowerCase().includes(q)
    );
  });

  const discoveredSet = new Set(hud.discoveredDistricts);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060913]/92 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bharat All-India Interactive Atlas (28 States, 8 UTs & 3D Village)"
    >
      <div className="flex h-full max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#22d3ee]/40 bg-[#0b101a] shadow-2xl">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f172a] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f97316]/60 bg-[#f97316]/15 text-[#fb923c]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold tracking-wider text-[#f8fafc] uppercase sm:text-lg">
                  Bharat Atlas (28 States, 8 UTs &amp; 3D Village)
                </h2>
                <span className="rounded-md bg-[#10b981]/20 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#34d399] uppercase">
                  Passport {hud.discoveredDistricts.length}/{INDIA_STATES_DATA.length}
                </span>
              </div>
              <p className="text-[11px] text-[#94a3b8]">
                Click any State or Gaon to Fly, Train, or Pin GPS · Current Location:{' '}
                <span className="font-semibold text-[#f8fafc]">{hud.district}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch between Bharat Atlas SVG Map and Live 3D Sector Radar */}
            <div className="flex items-center rounded-xl border border-white/15 bg-[#141c2b] p-0.5">
              <button
                type="button"
                onClick={() => setAtlasMode('bharat')}
                className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  atlasMode === 'bharat'
                    ? 'bg-[#f97316] text-[#0b101a]'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" />
                <span>All 36 States + Gaon</span>
              </button>
              <button
                type="button"
                onClick={() => setAtlasMode('radar')}
                className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  atlasMode === 'radar'
                    ? 'bg-[#22d3ee] text-[#0b101a]'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                <Radar className="h-3.5 w-3.5" />
                <span>3D City Radar</span>
              </button>
            </div>

            {onTravelToIndiaState && (
              <button
                type="button"
                onClick={() => {
                  onTravelToIndiaState('village');
                  onClose();
                }}
                className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#84cc16]/60 bg-[#365314]/80 px-3 text-xs font-bold text-[#ecfccb] transition-colors hover:bg-[#4d7c0f]"
              >
                <Plane className="h-3.5 w-3.5 text-[#bef264]" />
                <span>3D Village (Gaon)</span>
              </button>
            )}

            {onUploadCustomMap && (
              <>
                <input
                  ref={mapFileInputRef}
                  type="file"
                  accept=".glb,.gltf,.fbx,.obj,.mtl,.bin,.png,.jpg,.jpeg,.webp"
                  multiple
                  onChange={(e) => {
                    const list = e.target.files ? Array.from(e.target.files) : [];
                    if (list.length > 0) onUploadCustomMap(list);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => mapFileInputRef.current?.click()}
                  className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap transition-colors ${
                    customMap.active
                      ? 'border-[#38bdf8] bg-[#0284c7] text-white hover:bg-[#0369a1]'
                      : 'border-[#38bdf8]/60 bg-[#0c4a6e]/80 text-[#e0f2fe] hover:bg-[#0369a1]'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5 shrink-0" />
                  <span>{customMap.loading ? 'Loading 3D...' : customMap.active ? 'Change 3D Map' : '3D Map GLB'}</span>
                </button>
              </>
            )}

            <div className="hidden items-center gap-2.5 rounded-xl border border-white/10 bg-[#141c2b] px-3 py-1.5 text-xs xl:flex">
              <span className="flex items-center gap-1 font-mono-num text-[#facc15]">
                <Camera className="h-3.5 w-3.5" />
                Traps {hud.speedTrapsCleared}/{hud.totalSpeedTraps}
              </span>
              <span className="text-white/20">|</span>
              <span className="font-mono-num text-[#34d399]">
                Tikis {hud.stashesCollected}/{hud.totalStashes} · Stunts {hud.uniqueStuntsCompleted}/{hud.totalUniqueStunts}
              </span>
              {waypointDist !== null && (
                <>
                  <span className="text-white/20">|</span>
                  <span className="flex items-center gap-1 font-mono-num font-bold text-[#22d3ee]">
                    <Navigation className="h-3.5 w-3.5" />
                    {waypointDist}m
                  </span>
                </>
              )}
            </div>

            {hud.customWaypoint && onFastTravel && atlasMode === 'radar' && (
              <button
                type="button"
                onClick={() => {
                  if (hud.customWaypoint) {
                    onFastTravel(hud.customWaypoint.x, hud.customWaypoint.z, 'GPS Pin', 150);
                    onClose();
                  }
                }}
                className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a] hover:bg-[#67e8f9]"
              >
                <Plane className="h-3.5 w-3.5" />
                <span>Fast Travel ($150)</span>
              </button>
            )}

            {hud.customWaypoint && (
              <button
                type="button"
                onClick={onClearWaypoint}
                className="flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-[#f43f5e]/50 bg-[#f43f5e]/15 px-2.5 py-1.5 text-xs font-semibold text-[#fda4af] hover:bg-[#f43f5e]/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Pin</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#141c2b] px-3 py-1.5 text-xs font-semibold text-[#f8fafc] hover:border-[#22d3ee]"
            >
              <X className="h-4 w-4" />
              <span>Close (M)</span>
            </button>
          </div>
        </div>

        {/* Custom 3D Map Inline Control Strip */}
        {(customMap.active || customMap.loading || customMap.error) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#38bdf8]/30 bg-[#0c1929] px-4 py-2 text-xs">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="rounded bg-[#0284c7] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                Custom 3D Map
              </span>
              {customMap.loading ? (
                <span className="font-semibold text-[#7dd3fc]">
                  Importing 3D map &amp; building collision grid...
                </span>
              ) : customMap.error ? (
                <span className="font-semibold text-[#fda4af]">{customMap.error}</span>
              ) : (
                <span className="truncate font-semibold text-[#e0f2fe]">
                  {customMap.fileName}{' '}
                  <span className="font-mono-num text-[11px] text-[#7dd3fc]">
                    · {customMap.widthM}×{customMap.depthM}m · {customMap.meshCount} meshes
                  </span>
                </span>
              )}
            </div>
            {customMap.active && !customMap.loading && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCustomMapSettings?.({ hideDefaultCity: !customMap.settings.hideDefaultCity })
                  }
                  className={`min-h-[32px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                    customMap.settings.hideDefaultCity
                      ? 'border-[#38bdf8] bg-[#0284c7]/30 text-[#e0f2fe]'
                      : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  {customMap.settings.hideDefaultCity ? 'Replace City' : 'Overlay City'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCustomMapSettings?.({ autoCollision: !customMap.settings.autoCollision })
                  }
                  className={`min-h-[32px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                    customMap.settings.autoCollision
                      ? 'border-[#34d399]/60 bg-[#065f46]/40 text-[#a7f3d0]'
                      : 'border-white/15 bg-[#141c2b] text-[#94a3b8]'
                  }`}
                >
                  Collision {customMap.settings.autoCollision ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCustomMapSettings?.({ flipZUp: !customMap.settings.flipZUp })
                  }
                  className={`min-h-[32px] cursor-pointer rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap ${
                    customMap.settings.flipZUp
                      ? 'border-[#fbbf24]/60 bg-[#78350f]/45 text-[#fde68a]'
                      : 'border-white/15 bg-[#141c2b] text-[#cbd5e1]'
                  }`}
                >
                  Flip Z
                </button>
                <div className="flex items-center overflow-hidden rounded-lg border border-white/15 bg-[#141c2b]">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCustomMapSettings?.({
                        scale: Math.max(0.1, +(customMap.settings.scale - 0.25).toFixed(2)),
                      })
                    }
                    className="min-h-[32px] cursor-pointer px-2 text-xs font-bold text-white hover:bg-[#1e293b]"
                  >
                    −
                  </button>
                  <span className="px-1.5 font-mono-num text-[11px] font-bold text-[#7dd3fc]">
                    {customMap.settings.scale.toFixed(2)}x
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCustomMapSettings?.({
                        scale: Math.min(6, +(customMap.settings.scale + 0.25).toFixed(2)),
                      })
                    }
                    className="min-h-[32px] cursor-pointer px-2 text-xs font-bold text-white hover:bg-[#1e293b]"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportToCustomMap?.();
                    onClose();
                  }}
                  className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg bg-[#22d3ee] px-2.5 text-[11px] font-bold whitespace-nowrap text-[#0b101a]"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Teleport</span>
                </button>
                <button
                  type="button"
                  onClick={() => onClearCustomMap?.()}
                  className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#f43f5e]/55 bg-[#f43f5e]/15 px-2 text-[11px] font-bold whitespace-nowrap text-[#fda4af]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Filter Strip */}
        {atlasMode === 'bharat' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b101a] px-4 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'North', 'West', 'Central', 'East', 'South', 'North-East', 'Islands'] as const).map(
                (reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                      regionFilter === reg
                        ? 'border-[#f97316] bg-[#f97316]/20 text-[#fed7aa]'
                        : 'border-white/10 bg-[#141c2b] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    {reg === 'All' ? `All ${INDIA_STATES_DATA.length}` : reg}
                  </button>
                ),
              )}
            </div>
            <div className="text-[11px] font-medium text-[#94a3b8]">
              18 States = <span className="text-[#fbbf24]">+$25,000</span> · All {INDIA_STATES_DATA.length}/{INDIA_STATES_DATA.length} ={' '}
              <span className="text-[#34d399]">+$100,000 Bharat Ratna</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#0b101a] px-4 py-2">
            {(
              [
                { id: 'all', label: 'All Blips' },
                { id: 'missions', label: 'Missions' },
                { id: 'shops', label: 'Shops & Fuel' },
                { id: 'enemies', label: 'Enemies & Turf' },
                { id: 'vehicles', label: 'Vehicles' },
                { id: 'collectibles', label: 'Tikis & Traps' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategoryFilter(f.id)}
                className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                  categoryFilter === f.id
                    ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                    : 'border-white/10 bg-[#141c2b] text-[#94a3b8] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMapTilt3d((v) => !v)}
              className={`ml-auto min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-bold tracking-wide uppercase transition-colors ${
                mapTilt3d
                  ? 'border-[#f43f5e] bg-[#f43f5e]/25 text-[#ffe4e6]'
                  : 'border-[#38bdf8]/40 bg-[#141c2b] text-[#7dd3fc] hover:border-[#22d3ee]'
              }`}
            >
              {mapTilt3d ? '3D Tilt ON' : '3D Tilt'}
            </button>
          </div>
        )}

        {/* Main Content Split: Map + Sidebar */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {atlasMode === 'bharat' ? (
            /* ALL-INDIA INTERACTIVE SVG MAP (ALL 28 STATES + 8 UTs) */
            <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#071526] via-[#0a1d33] to-[#06182c] p-2">
              <svg viewBox="0 0 500 500" className="h-full max-h-[540px] w-full select-none">
                <defs>
                  <linearGradient id="indiaLandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e3a5f" />
                    <stop offset="50%" stopColor="#14304d" />
                    <stop offset="100%" stopColor="#0f293d" />
                  </linearGradient>
                  <linearGradient id="tricolorStroke" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" />
                    <stop offset="50%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                </defs>

                {/* Subtle Maritime Grid & Ocean Labels */}
                <g stroke="#1e293b" strokeWidth={0.7} strokeDasharray="3 4">
                  <line x1={0} y1={125} x2={500} y2={125} />
                  <line x1={0} y1={250} x2={500} y2={250} />
                  <line x1={0} y1={375} x2={500} y2={375} />
                  <line x1={125} y1={0} x2={125} y2={500} />
                  <line x1={250} y1={0} x2={250} y2={500} />
                  <line x1={375} y1={0} x2={375} y2={500} />
                </g>
                <text x={56} y={365} fill="#38bdf8" fillOpacity={0.35} fontSize={10} fontWeight="bold" letterSpacing={2}>
                  ARABIAN SEA
                </text>
                <text x={295} y={365} fill="#38bdf8" fillOpacity={0.35} fontSize={10} fontWeight="bold" letterSpacing={2}>
                  BAY OF BENGAL
                </text>
                <text x={182} y={492} fill="#38bdf8" fillOpacity={0.42} fontSize={10} fontWeight="bold" letterSpacing={3}>
                  INDIAN OCEAN
                </text>

                {/* Himalayan Crest Accent */}
                <path
                  d="M 148,46 L 166,30 L 188,38 L 210,28 L 234,54"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={2}
                  strokeOpacity={0.45}
                />

                {/* India Mainland 3D Relief Extrusion + Silhouette */}
                <path d={INDIA_OUTLINE_PATH} fill="#030b14" fillOpacity={0.78} transform="translate(0, 8)" />
                <path d={INDIA_OUTLINE_PATH} fill="#0b2239" stroke="#1e3a5f" strokeWidth={1.2} transform="translate(0, 4)" />
                <path
                  d={INDIA_OUTLINE_PATH}
                  fill="url(#indiaLandGrad)"
                  stroke="url(#tricolorStroke)"
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                />

                {/* Lakshadweep & Andaman Island Arcs */}
                <g fill="#14304d" stroke="#34d399" strokeWidth={1.3}>
                  <circle cx={98} cy={436} r={5} />
                  <circle cx={102} cy={450} r={4.5} />
                  <circle cx={96} cy={463} r={3.5} />
                  <ellipse cx={416} cy={406} rx={5.5} ry={14} transform="rotate(-12 416 406)" />
                  <ellipse cx={421} cy={432} rx={4.5} ry={11} transform="rotate(-8 421 432)" />
                </g>

                {/* Highway & Flight Route Lines connecting Selected State to Delhi Hub */}
                {selectedState && (
                  <line
                    x1={180}
                    y1={146}
                    x2={selectedState.mapX}
                    y2={selectedState.mapY}
                    stroke="#fbbf24"
                    strokeWidth={1.6}
                    strokeDasharray="4 3"
                    strokeOpacity={0.75}
                  />
                )}

                {/* All 36 Indian States & UTs Nodes */}
                {INDIA_STATES_DATA.map((st) => {
                  const visibleByRegion = regionFilter === 'All' || st.region === regionFilter;
                  const isSelected = selectedState.id === st.id;
                  const isCurrent = hud.district === st.name;
                  const isVisited = discoveredSet.has(st.name);
                  return (
                    <g
                      key={st.id}
                      transform={`translate(${st.mapX}, ${st.mapY})`}
                      onClick={() => {
                        if (selectedState.id === st.id && onTravelToIndiaState) {
                          onTravelToIndiaState(st.id, false);
                          onClose();
                        } else {
                          setSelectedState(st);
                        }
                      }}
                      className="cursor-pointer"
                      opacity={visibleByRegion ? 1 : 0.25}
                    >
                      {isSelected && (
                        <circle
                          r={13}
                          fill={st.accentColor}
                          fillOpacity={0.2}
                          stroke={st.accentColor}
                          strokeWidth={1.6}
                        />
                      )}
                      {isCurrent && (
                        <circle
                          r={9.5}
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth={1.8}
                          strokeDasharray="3 2"
                        />
                      )}
                      <circle
                        r={isSelected ? 5.6 : 4.2}
                        fill={isVisited ? '#10b981' : st.accentColor}
                        stroke="#0b101a"
                        strokeWidth={1.3}
                      />
                      <text
                        y={-7.2}
                        textAnchor="middle"
                        fontSize={isSelected ? 8.5 : 6.7}
                        fontWeight="bold"
                        fill={isSelected ? '#ffffff' : isVisited ? '#86efac' : '#e2e8f0'}
                        stroke="#060913"
                        strokeWidth={2.2}
                        paintOrder="stroke"
                      >
                        {st.shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Selected State Action Card */}
              {(() => {
                const selMeta = getStateTravelMeta(selectedState.id);
                const curMeta = getStateTravelMeta(hud.activeStateId);
                const selStn = getStationMeta(selectedState.id);
                const curStn = getStationMeta(hud.activeStateId);
                const regProfile = getStateRegionalProfile(selectedState.id);
                return (
                  <div className="pointer-events-auto absolute bottom-3 left-3 right-3 flex flex-col gap-2 rounded-xl border border-white/15 bg-[#0b101a]/95 px-3.5 py-2.5 shadow-xl sm:right-auto sm:max-w-2xl">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: selectedState.accentColor }}
                        />
                        <span className="truncate font-display text-sm font-bold text-[#f8fafc]">
                          {selectedState.name}
                        </span>
                        <span className="font-mono text-[10px] font-bold tracking-wider text-[#38bdf8]">
                          {curMeta.iata} → {selMeta.iata} · {curStn.code} → {selStn.code}
                        </span>
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                          {regProfile.areaKm2.toLocaleString()} km²
                        </span>
                        {discoveredSet.has(selectedState.name) && (
                          <span className="text-[10px] font-bold text-[#34d399]">Visited</span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#cbd5e1]">
                        {BIOME_LABELS[selMeta.biome]} · {selMeta.tempC}°C {selMeta.weatherLabel} · {selectedState.landmark}
                      </p>
                      <p className="truncate text-[10px] font-semibold text-amber-200/90">
                        Cities: {regProfile.cities.map((c) => c.name).join(' · ')}
                      </p>
                      <p className="truncate text-[10px] text-[#94a3b8]">
                        GI Items: {regProfile.items.slice(0, 3).map((it) => it.name).join(' · ')}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onTravelToIndiaState && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onTravelToIndiaState(selectedState.id, false);
                              onClose();
                            }}
                            className="flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f97316] px-2.5 text-xs font-extrabold text-[#0b101a] hover:bg-[#fb923c]"
                          >
                            <Plane className="h-3.5 w-3.5 shrink-0" />
                            <span>Fly via Airport</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onTravelToIndiaState(selectedState.id, true);
                              onClose();
                            }}
                            className="flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#38bdf8]/50 bg-[#141c2b] px-2.5 text-xs font-semibold text-[#7dd3fc] hover:bg-[#0ea5e9]/20"
                          >
                            <Navigation className="h-3.5 w-3.5 shrink-0" />
                            <span>Board Now</span>
                          </button>
                        </>
                      )}
                      {onTravelByTrain && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onTravelByTrain(selectedState.id, false);
                              onClose();
                            }}
                            className="flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#facc15] px-2.5 text-xs font-extrabold text-[#0b101a] hover:bg-[#fde047]"
                          >
                            <TrainFront className="h-3.5 w-3.5 shrink-0" />
                            <span>Train via Station</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onTravelByTrain(selectedState.id, true);
                              onClose();
                            }}
                            className="flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#facc15]/50 bg-[#141c2b] px-2.5 text-xs font-semibold text-[#fef08a] hover:bg-[#facc15]/20"
                          >
                            <TrainFront className="h-3.5 w-3.5 shrink-0" />
                            <span>Board Train</span>
                          </button>
                        </>
                      )}
                      {onTravelByTransit && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onTravelByTransit(selectedState.id, 'bus', true);
                              onClose();
                            }}
                            className="flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#10b981] px-2.5 text-xs font-extrabold text-[#0b101a] hover:bg-[#34d399]"
                          >
                            <BusFront className="h-3.5 w-3.5 shrink-0" />
                            <span>Volvo Bus</span>
                          </button>
                          {isCoastalState(selectedState.id) && (
                            <button
                              type="button"
                              onClick={() => {
                                onTravelByTransit(selectedState.id, 'cruise', true);
                                onClose();
                              }}
                              className="flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0ea5e9] px-2.5 text-xs font-extrabold text-[#0b101a] hover:bg-[#38bdf8]"
                            >
                              <Ship className="h-3.5 w-3.5 shrink-0" />
                              <span>Cruise Ship</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            /* LIVE 3D SECTOR RADAR (INDIANIZED ZONES + REAL-TIME BLIPS) */
            <div className="relative flex-1 overflow-hidden bg-[#072638] [perspective:900px]">
              <svg
                ref={svgRef}
                viewBox={`${vbX} ${vbY} ${curW} ${curH}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className={`h-full w-full cursor-crosshair select-none touch-none transition-transform duration-300 ${
                  mapTilt3d
                    ? 'origin-[50%_58%] [transform:rotateX(36deg)_scale(1.18)]'
                    : 'origin-center [transform:rotateX(0deg)_scale(1)]'
                }`}
              >
                {/* Arabian Sea & Bay of Bengal */}
                <rect x={0} y={0} width={VB_W} height={VB_H} fill="#0e7490" />

                {/* Himalayan Snow Ridge (J&K, Ladakh, Himachal, Uttarakhand) */}
                <rect
                  x={toSvgX(-92)}
                  y={toSvgY(-126)}
                  width={184}
                  height={32}
                  rx={6}
                  fill="#14532d"
                  stroke="#166534"
                  strokeWidth={1}
                />
                <path
                  d={`M ${toSvgX(-26)} ${toSvgY(-96)} L ${toSvgX(-12)} ${toSvgY(-106)} L ${toSvgX(14)} ${toSvgY(-113)} L ${toSvgX(0)} ${toSvgY(-119)}`}
                  fill="none"
                  stroke="#475569"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
                <line
                  x1={toSvgX(-44)}
                  y1={toSvgY(-38)}
                  x2={toSvgX(-44)}
                  y2={toSvgY(38)}
                  stroke="#38bdf8"
                  strokeWidth={3.5}
                  strokeDasharray="3 2"
                  opacity={0.75}
                />

                {/* Kerala Alleppey Backwaters (-126..42, 98..208) */}
                <rect
                  x={toSvgX(-126)}
                  y={toSvgY(98)}
                  width={168}
                  height={110}
                  rx={6}
                  fill="#115e59"
                  stroke="#2dd4bf"
                  strokeOpacity={0.3}
                  strokeWidth={1}
                />
                <rect x={toSvgX(-81)} y={toSvgY(138)} width={26} height={28} rx={3} fill="#4d412c" />
                <rect x={toSvgX(-32)} y={toSvgY(162)} width={28} height={24} rx={3} fill="#4d412c" />
                <rect x={toSvgX(11)} y={toSvgY(123)} width={22} height={22} rx={3} fill="#4d412c" />
                <line x1={toSvgX(0)} y1={toSvgY(93)} x2={toSvgX(0)} y2={toSvgY(152)} stroke="#a16207" strokeWidth={4} />
                <line x1={toSvgX(-68)} y1={toSvgY(152)} x2={toSvgX(0)} y2={toSvgY(152)} stroke="#a16207" strokeWidth={4} />

                {/* Bengaluru / IGI International Airport (-170..-96, -48..76) */}
                <rect x={toSvgX(-170)} y={toSvgY(-48)} width={74} height={124} rx={3} fill="#1e293b" />
                <rect x={toSvgX(-144)} y={toSvgY(-42)} width={24} height={112} fill="#0f172a" />
                <line
                  x1={toSvgX(-132)}
                  y1={toSvgY(-40)}
                  x2={toSvgX(-132)}
                  y2={toSvgY(68)}
                  stroke="#e2e8f0"
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                />
                <line x1={toSvgX(-120)} y1={toSvgY(38)} x2={toSvgX(-84)} y2={toSvgY(38)} stroke="#334155" strokeWidth={8} />

                {/* Mount Chiliad Peak (-258..-182, -210..-140) */}
                <circle
                  cx={toSvgX(-220)}
                  cy={toSvgY(-176)}
                  r={40}
                  fill="#3f6212"
                  stroke="#a3e635"
                  strokeWidth={1.2}
                />
                <circle cx={toSvgX(-220)} cy={toSvgY(-176)} r={14} fill="#e2e8f0" fillOpacity={0.85} />
                <line x1={toSvgX(-220)} y1={toSvgY(-140)} x2={toSvgX(-166)} y2={toSvgY(-114)} stroke="#78716c" strokeWidth={4} strokeDasharray="3 2" />

                {/* Area 69 Restricted Military Base (-262..-184, -26..66) */}
                <rect
                  x={toSvgX(-262)}
                  y={toSvgY(-26)}
                  width={78}
                  height={92}
                  rx={4}
                  fill="#292524"
                  stroke="#ef4444"
                  strokeWidth={1.6}
                  strokeDasharray="5 3"
                />
                <rect x={toSvgX(-240)} y={toSvgY(-12)} width={36} height={60} rx={2} fill="#1c1917" />

                {/* Grove Street Desi Mohalla (-186..-128, 76..144) */}
                <rect
                  x={toSvgX(-186)}
                  y={toSvgY(76)}
                  width={58}
                  height={68}
                  rx={4}
                  fill="#14532d"
                  stroke="#22c55e"
                  strokeWidth={1.3}
                />
                <circle
                  cx={toSvgX(-156)}
                  cy={toSvgY(112)}
                  r={12}
                  fill="#1f2937"
                  stroke="#4ade80"
                  strokeWidth={1.5}
                />
                <line x1={toSvgX(-156)} y1={toSvgY(76)} x2={toSvgX(-156)} y2={toSvgY(102)} stroke="#334155" strokeWidth={6} />

                {/* Swades Kisan Gaon — Real 3D Indian Village (-170..-100, -146..-82) */}
                <rect
                  x={toSvgX(-170)}
                  y={toSvgY(-146)}
                  width={70}
                  height={64}
                  rx={5}
                  fill="#365314"
                  stroke="#84cc16"
                  strokeWidth={1.1}
                />
                <rect x={toSvgX(-165)} y={toSvgY(-138)} width={22} height={16} rx={2} fill="#eab308" fillOpacity={0.75} />
                <rect x={toSvgX(-124)} y={toSvgY(-138)} width={20} height={16} rx={2} fill="#4d7c0f" fillOpacity={0.9} />
                <line x1={toSvgX(-166)} y1={toSvgY(-112)} x2={toSvgX(-100)} y2={toSvgY(-112)} stroke="#a16207" strokeWidth={5.5} />
                <line x1={toSvgX(-136)} y1={toSvgY(-142)} x2={toSvgX(-136)} y2={toSvgY(-76)} stroke="#a16207" strokeWidth={5.5} />

                {/* Bharat Railway Junction (-168..-118, -80..-50) */}
                <rect x={toSvgX(-168)} y={toSvgY(-80)} width={50} height={30} rx={3} fill="#1e293b" stroke="#facc15" strokeWidth={1.1} />
                <line x1={toSvgX(-166)} y1={toSvgY(-71)} x2={toSvgX(-120)} y2={toSvgY(-71)} stroke="#facc15" strokeWidth={1.3} strokeDasharray="3 2" />

                {/* Jharkhand Autos (-116..-90, -76..-52) */}
                <rect x={toSvgX(-116)} y={toSvgY(-76)} width={26} height={24} rx={3} fill="#334155" stroke="#22d3ee" strokeWidth={0.8} />

                {/* Punjab Mall & Chandigarh Fairway */}
                <rect x={toSvgX(90)} y={toSvgY(-124)} width={36} height={42} rx={3} fill="#4c1d95" stroke="#f472b6" strokeWidth={0.9} />
                <line x1={toSvgX(122)} y1={toSvgY(-114)} x2={toSvgX(146)} y2={toSvgY(-114)} stroke="#a16207" strokeWidth={6} />
                <rect x={toSvgX(142)} y={toSvgY(-146)} width={62} height={58} rx={5} fill="#15803d" stroke="#86efac" strokeWidth={0.9} />

                {/* Delhi NCR / Rajasthan / Haryana Mainland (-96..92, -96..96) */}
                <rect x={toSvgX(-96)} y={toSvgY(-96)} width={188} height={192} rx={3} fill="#141926" />
                <rect
                  x={toSvgX(-78)}
                  y={toSvgY(-28)}
                  width={30}
                  height={56}
                  rx={2}
                  fill="#581c87"
                  fillOpacity={0.35}
                  stroke="#d946ef"
                  strokeWidth={0.8}
                  strokeOpacity={0.65}
                />
                <rect x={toSvgX(-26)} y={toSvgY(-26)} width={52} height={52} rx={2} fill="#1f4d3b" />

                {/* Gujarat Statue of Unity & Port Docks (52..118, 96..162) */}
                <rect x={toSvgX(52)} y={toSvgY(96)} width={66} height={66} rx={2} fill="#1e293b" />
                <line x1={toSvgX(76)} y1={toSvgY(84)} x2={toSvgX(76)} y2={toSvgY(158)} stroke="#334155" strokeWidth={11} />
                <line x1={toSvgX(76)} y1={toSvgY(134)} x2={toSvgX(116)} y2={toSvgY(134)} stroke="#334155" strokeWidth={9} />

                {/* UP Taj Mahal & Goa Coast Island (178..278, -72..72) */}
                <rect x={toSvgX(178)} y={toSvgY(-72)} width={100} height={144} rx={4} fill="#141926" />
                <rect x={toSvgX(226)} y={toSvgY(-32)} width={34} height={34} fill="#1f4d3b" />

                {/* Hyderabad Charminar & Andaman Island (144..234, 158..214) */}
                <rect x={toSvgX(144)} y={toSvgY(158)} width={90} height={56} rx={5} fill="#141926" />
                <rect x={toSvgX(131)} y={toSvgY(184)} width={16} height={8} fill="#a16207" />
                <line x1={toSvgX(188)} y1={toSvgY(162)} x2={toSvgX(188)} y2={toSvgY(198)} stroke="#334155" strokeWidth={9} />
                <line x1={toSvgX(162)} y1={toSvgY(188)} x2={toSvgX(218)} y2={toSvgY(188)} stroke="#334155" strokeWidth={9} />

                {/* Howrah & Puducherry Sea Bridges */}
                <line x1={toSvgX(84)} y1={toSvgY(-54)} x2={toSvgX(188)} y2={toSvgY(-54)} stroke="#475569" strokeWidth={9} />
                <line x1={toSvgX(84)} y1={toSvgY(36)} x2={toSvgX(188)} y2={toSvgY(36)} stroke="#475569" strokeWidth={9} />
                <line x1={toSvgX(188)} y1={toSvgY(62)} x2={toSvgX(188)} y2={toSvgY(166)} stroke="#eab308" strokeWidth={8} />
                <line x1={toSvgX(-76)} y1={toSvgY(88)} x2={toSvgX(76)} y2={toSvgY(88)} stroke="#475569" strokeWidth={7} />

                {/* Odisha Ferris Pier & Chennai Marina */}
                <line x1={toSvgX(92)} y1={toSvgY(-22)} x2={toSvgX(144)} y2={toSvgY(-22)} stroke="#a16207" strokeWidth={6} />
                <line x1={toSvgX(92)} y1={toSvgY(58)} x2={toSvgX(123)} y2={toSvgY(58)} stroke="#a16207" strokeWidth={6} />

                {/* Island & Mainland Boulevards */}
                <line x1={toSvgX(188)} y1={toSvgY(-64)} x2={toSvgX(188)} y2={toSvgY(64)} stroke="#2e3b4e" strokeWidth={9} />
                <line x1={toSvgX(268)} y1={toSvgY(-64)} x2={toSvgX(268)} y2={toSvgY(64)} stroke="#2e3b4e" strokeWidth={9} />
                <line x1={toSvgX(182)} y1={toSvgY(-54)} x2={toSvgX(274)} y2={toSvgY(-54)} stroke="#2e3b4e" strokeWidth={9} />
                <line x1={toSvgX(182)} y1={toSvgY(36)} x2={toSvgX(274)} y2={toSvgY(36)} stroke="#2e3b4e" strokeWidth={9} />

                {roadLines.map((c) => (
                  <React.Fragment key={c}>
                    <line x1={toSvgX(c)} y1={toSvgY(-84)} x2={toSvgX(c)} y2={toSvgY(84)} stroke="#2e3b4e" strokeWidth={10} />
                    <line x1={toSvgX(-84)} y1={toSvgY(c)} x2={toSvgX(84)} y2={toSvgY(c)} stroke="#2e3b4e" strokeWidth={10} />
                  </React.Fragment>
                ))}

                {/* Curved Elevated Leonida Skyway Orbital Loop & 4 Ramps */}
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path
                    d={`M ${toSvgX(-48)} ${toSvgY(-90)} Q ${toSvgX(0)} ${toSvgY(-95)} ${toSvgX(52)} ${toSvgY(-90)} Q ${toSvgX(98)} ${toSvgY(-84)} ${toSvgX(108)} ${toSvgY(-54)} Q ${toSvgX(113)} ${toSvgY(-10)} ${toSvgX(108)} ${toSvgY(36)} Q ${toSvgX(99)} ${toSvgY(84)} ${toSvgX(64)} ${toSvgY(98)} Q ${toSvgX(0)} ${toSvgY(105)} ${toSvgX(-64)} ${toSvgY(96)} Q ${toSvgX(-92)} ${toSvgY(74)} ${toSvgX(-92)} ${toSvgY(24)} L ${toSvgX(-92)} ${toSvgY(-24)} Q ${toSvgX(-90)} ${toSvgY(-78)} ${toSvgX(-48)} ${toSvgY(-90)} Z`}
                    stroke="#020617"
                    strokeOpacity={0.55}
                    strokeWidth={11}
                    transform="translate(0, 4)"
                  />
                  <path
                    d={`M ${toSvgX(-48)} ${toSvgY(-90)} Q ${toSvgX(0)} ${toSvgY(-95)} ${toSvgX(52)} ${toSvgY(-90)} Q ${toSvgX(98)} ${toSvgY(-84)} ${toSvgX(108)} ${toSvgY(-54)} Q ${toSvgX(113)} ${toSvgY(-10)} ${toSvgX(108)} ${toSvgY(36)} Q ${toSvgX(99)} ${toSvgY(84)} ${toSvgX(64)} ${toSvgY(98)} Q ${toSvgX(0)} ${toSvgY(105)} ${toSvgX(-64)} ${toSvgY(96)} Q ${toSvgX(-92)} ${toSvgY(74)} ${toSvgX(-92)} ${toSvgY(24)} L ${toSvgX(-92)} ${toSvgY(-24)} Q ${toSvgX(-90)} ${toSvgY(-78)} ${toSvgX(-48)} ${toSvgY(-90)} Z`}
                    stroke="#f43f5e"
                    strokeOpacity={0.5}
                    strokeWidth={9.5}
                  />
                  <path
                    d={`M ${toSvgX(-48)} ${toSvgY(-90)} Q ${toSvgX(0)} ${toSvgY(-95)} ${toSvgX(52)} ${toSvgY(-90)} Q ${toSvgX(98)} ${toSvgY(-84)} ${toSvgX(108)} ${toSvgY(-54)} Q ${toSvgX(113)} ${toSvgY(-10)} ${toSvgX(108)} ${toSvgY(36)} Q ${toSvgX(99)} ${toSvgY(84)} ${toSvgX(64)} ${toSvgY(98)} Q ${toSvgX(0)} ${toSvgY(105)} ${toSvgX(-64)} ${toSvgY(96)} Q ${toSvgX(-92)} ${toSvgY(74)} ${toSvgX(-92)} ${toSvgY(24)} L ${toSvgX(-92)} ${toSvgY(-24)} Q ${toSvgX(-90)} ${toSvgY(-78)} ${toSvgX(-48)} ${toSvgY(-90)} Z`}
                    stroke="#475569"
                    strokeWidth={6.5}
                  />
                  <path
                    d={`M ${toSvgX(-48)} ${toSvgY(-90)} Q ${toSvgX(0)} ${toSvgY(-95)} ${toSvgX(52)} ${toSvgY(-90)} Q ${toSvgX(98)} ${toSvgY(-84)} ${toSvgX(108)} ${toSvgY(-54)} Q ${toSvgX(113)} ${toSvgY(-10)} ${toSvgX(108)} ${toSvgY(36)} Q ${toSvgX(99)} ${toSvgY(84)} ${toSvgX(64)} ${toSvgY(98)} Q ${toSvgX(0)} ${toSvgY(105)} ${toSvgX(-64)} ${toSvgY(96)} Q ${toSvgX(-92)} ${toSvgY(74)} ${toSvgX(-92)} ${toSvgY(24)} L ${toSvgX(-92)} ${toSvgY(-24)} Q ${toSvgX(-90)} ${toSvgY(-78)} ${toSvgX(-48)} ${toSvgY(-90)} Z`}
                    stroke="#22d3ee"
                    strokeOpacity={0.55}
                    strokeWidth={1.4}
                  />
                  <path d={`M ${toSvgX(-24)} ${toSvgY(-76)} Q ${toSvgX(10)} ${toSvgY(-82)} ${toSvgX(46)} ${toSvgY(-90.4)}`} stroke="#64748b" strokeWidth={5} />
                  <path d={`M ${toSvgX(76)} ${toSvgY(-48)} Q ${toSvgX(90)} ${toSvgY(-74)} ${toSvgX(106.5)} ${toSvgY(-56)}`} stroke="#64748b" strokeWidth={5} />
                  <path d={`M ${toSvgX(76)} ${toSvgY(48)} Q ${toSvgX(90)} ${toSvgY(74)} ${toSvgX(106.5)} ${toSvgY(48)}`} stroke="#64748b" strokeWidth={5} />
                  <path d={`M ${toSvgX(-76)} ${toSvgY(-4)} Q ${toSvgX(-85)} ${toSvgY(30)} ${toSvgX(-91.2)} ${toSvgY(56)}`} stroke="#64748b" strokeWidth={5} />
                </g>

                {/* Walkable Hospital & Police HQ Badges */}
                <g transform={`translate(${toSvgX(-30.5)}, ${toSvgY(-18)})`}>
                  <circle r={5.2} fill="#0f172a" stroke="#ef4444" strokeWidth={1.4} />
                  <rect x={-2.8} y={-0.95} width={5.6} height={1.9} fill="#ef4444" />
                  <rect x={-0.95} y={-2.8} width={1.9} height={5.6} fill="#ef4444" />
                </g>
                <g transform={`translate(${toSvgX(30.5)}, ${toSvgY(18)})`}>
                  <circle r={5.2} fill="#0b132b" stroke="#3b82f6" strokeWidth={1.5} />
                  <polygon points="0,-2.8 0.9,-0.8 3,-0.6 1.4,0.8 1.9,2.8 0,1.7 -1.9,2.8 -1.4,0.8 -3,-0.6 -0.9,-0.8" fill="#fbbf24" />
                </g>

                {/* Elevated Metro Rail Loop */}
                <circle
                  cx={toSvgX(0)}
                  cy={toSvgY(0)}
                  r={58}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={2.4}
                  strokeOpacity={0.85}
                  strokeDasharray="5 3"
                />

                {/* Indianized Sector Labels */}
                <g fontSize={7.2} fontWeight="bold" fill="#94a3b8" fillOpacity={0.82} textAnchor="middle">
                  <text x={toSvgX(-220)} y={toSvgY(-192)} fill="#fde047">MOUNT CHILIAD PEAK</text>
                  <text x={toSvgX(-222)} y={toSvgY(20)} fill="#fca5a5">AREA 69 RESTRICTED</text>
                  <text x={toSvgX(-156)} y={toSvgY(112)} fill="#4ade80">GROVE STREET MOHALLA</text>
                  <text x={toSvgX(-118)} y={toSvgY(54)} fill="#38bdf8">DRIVING / FLIGHT SCHOOL</text>
                  <text x={toSvgX(-135)} y={toSvgY(-120)} fill="#bef264">DESI VILLAGE · GAON</text>
                  <text x={toSvgX(0)} y={toSvgY(-110)} fill="#bae6fd">J&amp;K · LADAKH · HIMALAYAS</text>
                  <text x={toSvgX(-103)} y={toSvgY(-62)} fill="#67e8f9">JHARKHAND</text>
                  <text x={toSvgX(108)} y={toSvgY(-102)} fill="#fde047">PUNJAB</text>
                  <text x={toSvgX(173)} y={toSvgY(-118)} fill="#86efac">CHANDIGARH</text>
                  <text x={toSvgX(-143)} y={toSvgY(-60)} fill="#fde047">RAILWAY JN</text>
                  <text x={toSvgX(-58)} y={toSvgY(18)} fill="#34d399">ISBT BUS</text>
                  <text x={toSvgX(108)} y={toSvgY(122)} fill="#38bdf8">SEA PORT</text>
                  <text x={toSvgX(-132)} y={toSvgY(-42)}>BENGALURU / IGI</text>
                  <text x={toSvgX(-106)} y={toSvgY(-24)} fill="#f472b6">BOLLYWOOD STUDIO</text>
                  <text x={toSvgX(-58)} y={toSvgY(24)} fill="#fb923c">HAWA MAHAL · RJ</text>
                  <text x={toSvgX(-60)} y={toSvgY(0)} fill="#f0abfc">RAJASTHAN</text>
                  <text x={toSvgX(0)} y={toSvgY(2)} fill="#f8fafc">DELHI · INDIA GATE</text>
                  <text x={toSvgX(76)} y={toSvgY(-38)} fill="#fde047">TOLL PLAZA</text>
                  <text x={toSvgX(76)} y={toSvgY(-6)} fill="#fda4af">MUMBAI MARINE DR</text>
                  <text x={toSvgX(142)} y={toSvgY(92)} fill="#22d3ee">LAKSHADWEEP</text>
                  <text x={toSvgX(228)} y={toSvgY(-14)} fill="#f8fafc">UP · TAJ MAHAL</text>
                  <text x={toSvgX(228)} y={toSvgY(30)} fill="#fb7185">GOA COAST</text>
                  <text x={toSvgX(-52)} y={toSvgY(196)} fill="#5eead4">KERALA BACKWATERS</text>
                  <text x={toSvgX(85)} y={toSvgY(122)} fill="#fde047">GUJARAT PORT</text>
                  <text x={toSvgX(190)} y={toSvgY(206)} fill="#c084fc">HYDERABAD · ANDAMAN</text>
                </g>

                {hud.customWaypoint && (
                  <line
                    x1={px}
                    y1={py}
                    x2={toSvgX(hud.customWaypoint.x)}
                    y2={toSvgY(hud.customWaypoint.z)}
                    stroke="#22d3ee"
                    strokeWidth={2.2}
                    strokeDasharray="5 4"
                    opacity={0.9}
                  />
                )}

                {hud.landmarks.map((lm) => (
                  <g key={lm.name} transform={`translate(${toSvgX(lm.x)}, ${toSvgY(lm.z)})`}>
                    <circle r={2.6} fill="#cbd5e1" stroke="#0b101a" strokeWidth={0.8} />
                  </g>
                ))}

                {hud.wantedStars >= 2 && (
                  <circle
                    cx={px}
                    cy={py}
                    r={18 + hud.wantedStars * 5}
                    fill="#ef4444"
                    fillOpacity={0.14}
                    stroke="#f43f5e"
                    strokeWidth={1.3}
                    strokeDasharray="4 3"
                  />
                )}

                {filteredBlips.map((b, i) => {
                  const bx = toSvgX(b.x);
                  const by = toSvgY(b.z);
                  if (b.type === 'speedtrap') {
                    return (
                      <g key={i} transform={`translate(${bx}, ${by})`}>
                        <polygon points="0,-4.8 4.6,3.5 -4.6,3.5" fill="#facc15" stroke="#0b101a" strokeWidth={1} />
                      </g>
                    );
                  }
                  if (b.type === 'mission') {
                    return (
                      <g key={i} transform={`translate(${bx}, ${by})`}>
                        <circle r={8} fill="#f43f5e" fillOpacity={0.28} stroke="#f43f5e" strokeWidth={1.6} />
                        <circle r={3.5} fill="#fb7185" />
                      </g>
                    );
                  }
                  if (b.type === 'waypoint') {
                    return (
                      <g key={i} transform={`translate(${bx}, ${by})`}>
                        <circle r={9} fill="#22d3ee" fillOpacity={0.22} stroke="#22d3ee" strokeWidth={1.6} />
                        <rect x={-4.5} y={-4.5} width={9} height={9} transform="rotate(45)" fill="#22d3ee" stroke="#0b101a" strokeWidth={1} />
                      </g>
                    );
                  }
                  if (b.type === 'turf') {
                    return (
                      <circle
                        key={i}
                        cx={bx}
                        cy={by}
                        r={13}
                        fill="#f43f5e"
                        fillOpacity={0.16}
                        stroke="#fb7185"
                        strokeWidth={1.4}
                        strokeDasharray="3 2"
                      />
                    );
                  }
                  if (b.type === 'gym') {
                    return <rect key={i} x={bx - 3.2} y={by - 3.2} width={6.4} height={6.4} rx={1.2} fill="#f97316" stroke="#0b101a" strokeWidth={0.9} />;
                  }
                  if (b.type === 'store') {
                    return <circle key={i} cx={bx} cy={by} r={2.8} fill="#14b8a6" stroke="#0b101a" strokeWidth={0.8} />;
                  }
                  if (b.type === 'stash') {
                    return <circle key={i} cx={bx} cy={by} r={2.3} fill="#fde047" />;
                  }
                  if (b.type === 'rampage') {
                    return <circle key={i} cx={bx} cy={by} r={3.4} fill="#ef4444" stroke="#ffffff" strokeWidth={0.9} />;
                  }
                  if (b.type === 'patrol') {
                    return <circle key={i} cx={bx} cy={by} r={2.8} fill="#3b82f6" />;
                  }
                  if (b.type === 'enemy') {
                    return <rect key={i} x={bx - 2.6} y={by - 2.6} width={5.2} height={5.2} transform={`rotate(45 ${bx} ${by})`} fill="#f43f5e" />;
                  }
                  if (b.type === 'job') {
                    return <polygon key={i} points={`${bx},${by - 5.5} ${bx + 5},${by} ${bx},${by + 5.5} ${bx - 5},${by}`} fill="#fbbf24" stroke="#0b101a" strokeWidth={0.9} />;
                  }
                  if (b.type === 'race') {
                    return <circle key={i} cx={bx} cy={by} r={5.2} fill="#38bdf8" fillOpacity={0.32} stroke="#facc15" strokeWidth={1.5} />;
                  }
                  if (b.type === 'gas_station') {
                    return <rect key={i} x={bx - 3.6} y={by - 3.6} width={7.2} height={7.2} rx={1.4} fill="#f59e0b" stroke="#0b101a" strokeWidth={0.9} />;
                  }
                  if (b.type === 'ally') {
                    return <polygon key={i} points={`${bx},${by - 5} ${bx + 4.5},${by} ${bx},${by + 5} ${bx - 4.5},${by}`} fill="#34d399" stroke="#0b101a" strokeWidth={1} />;
                  }
                  return <rect key={i} x={bx - 1.8} y={by - 1.8} width={3.6} height={3.6} fill="#cbd5e1" opacity={0.75} />;
                })}

                {hud.customWaypoint && (
                  <g transform={`translate(${toSvgX(hud.customWaypoint.x)}, ${toSvgY(hud.customWaypoint.z)})`}>
                    <circle r={10} fill="#22d3ee" fillOpacity={0.22} stroke="#22d3ee" strokeWidth={1.8} />
                    <circle r={3.6} fill="#ffffff" stroke="#0b101a" strokeWidth={1.1} />
                  </g>
                )}

                <g transform={`translate(${px}, ${py}) rotate(${headingDeg})`}>
                  <polygon points="0,-8.5 6.2,6.5 0,3.2 -6.2,6.5" fill="#22d3ee" stroke="#0b101a" strokeWidth={1.4} />
                </g>
              </svg>

              <div className="pointer-events-auto absolute bottom-3 left-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-[#0b101a]/92 px-3 py-2 text-[10px] text-[#cbd5e1] shadow-lg">
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#22d3ee]" /> GPS Pin</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#fb7185]" /> Mission</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full border border-white bg-[#ef4444]" /> Rampage</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#34d399]" /> Partner</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" /> RON Fuel</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 bg-[#facc15]" /> Speed Cam</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#14b8a6]" /> Shop</span>
                <span className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#fde047]" /> Jade Tiki</span>
              </div>

              <div className="pointer-events-auto absolute right-3 bottom-3 flex items-center gap-1 rounded-xl border border-white/15 bg-[#0b101a]/92 p-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => handleZoom(-0.4)}
                  title="Zoom Out"
                  className="cursor-pointer rounded-lg p-1.5 text-[#f8fafc] hover:bg-[#141c2b]"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[40px] text-center font-mono-num text-xs font-bold text-[#22d3ee]">
                  {zoom.toFixed(1)}x
                </span>
                <button
                  type="button"
                  onClick={() => handleZoom(0.4)}
                  title="Zoom In"
                  className="cursor-pointer rounded-lg p-1.5 text-[#f8fafc] hover:bg-[#141c2b]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset Map View"
                  className="cursor-pointer rounded-lg p-1.5 text-[#cbd5e1] hover:bg-[#141c2b]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Right Sidebar: All 36 States & UTs Directory (or Radar Landmarks) */}
          <div className="flex max-h-[250px] w-full flex-col border-t border-white/10 bg-[#0b101a] lg:max-h-none lg:w-80 lg:border-t-0 lg:border-l">
            <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#f97316] uppercase">
                <MapPin className="h-3.5 w-3.5" />
                {atlasMode === 'bharat' ? 'All 36 States, UTs & Gaon' : 'GPS Landmarks'}
              </span>
              <span className="font-mono-num text-[11px] text-[#94a3b8]">
                {atlasMode === 'bharat'
                  ? `${filteredStates.length}/${INDIA_STATES_DATA.length}`
                  : `${filteredLandmarks.length}/${hud.landmarks.length}`}
              </span>
            </div>
            <div className="border-b border-white/10 p-2">
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#141c2b] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-[#94a3b8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={atlasMode === 'bharat' ? 'Search state, city, monument...' : 'Search landmark or spot...'}
                  className="w-full bg-transparent text-xs text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {atlasMode === 'bharat' ? (
                <div className="grid grid-cols-1 gap-1.5">
                  {filteredStates.map((st) => {
                    const isSel = selectedState.id === st.id;
                    const isVisited = discoveredSet.has(st.name);
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                          isSel
                            ? 'border-[#f97316] bg-[#f97316]/15 text-[#fff7ed]'
                            : 'border-white/10 bg-[#141c2b] text-[#e2e8f0]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedState(st)}
                          className="flex min-h-[34px] min-w-0 flex-1 cursor-pointer flex-col justify-center text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-semibold">{st.name}</span>
                            <span className="shrink-0 text-[10px] font-bold text-[#38bdf8]">
                              {getStateTravelMeta(st.id).iata}
                            </span>
                            {isVisited && <CheckCircle2 className="h-3 w-3 shrink-0 text-[#34d399]" />}
                          </div>
                          <span className="truncate text-[10px] text-[#94a3b8]">
                            {BIOME_LABELS[getStateTravelMeta(st.id).biome]} · {getStateTravelMeta(st.id).tempC}°C
                          </span>
                        </button>
                        {onTravelToIndiaState && (
                          <button
                            type="button"
                            title={`Fly via Airport to ${st.name}`}
                            aria-label={`Fly to ${st.name}`}
                            onClick={() => {
                              onTravelToIndiaState(st.id, false);
                              onClose();
                            }}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#f97316]/45 bg-[#0b101a] text-[#fb923c] hover:bg-[#f97316] hover:text-[#0b101a]"
                          >
                            <Plane className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {onTravelByTrain && (
                          <button
                            type="button"
                            title={`Train via Station to ${st.name}`}
                            aria-label={`Train to ${st.name}`}
                            onClick={() => {
                              onTravelByTrain(st.id, false);
                              onClose();
                            }}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#facc15]/45 bg-[#0b101a] text-[#fde047] hover:bg-[#facc15] hover:text-[#0b101a]"
                          >
                            <TrainFront className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-1.5">
                  {filteredLandmarks.map((lm) => {
                    const dist = Math.round(Math.hypot(lm.x - hud.playerX, lm.z - hud.playerZ));
                    const isPinned =
                      hud.customWaypoint !== null &&
                      Math.hypot(hud.customWaypoint.x - lm.x, hud.customWaypoint.z - lm.z) < 4;
                    return (
                      <div
                        key={lm.name}
                        className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors ${
                          isPinned
                            ? 'border-[#22d3ee] bg-[#22d3ee]/15 text-[#ecfeff]'
                            : 'border-white/10 bg-[#141c2b] text-[#e2e8f0]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSetWaypoint(lm.x, lm.z)}
                          className="flex min-h-[34px] min-w-0 flex-1 cursor-pointer items-center justify-between text-left"
                        >
                          <span className="truncate font-medium">{lm.name}</span>
                          <span className="ml-2 shrink-0 font-mono-num text-[10px] text-[#94a3b8]">
                            {dist}m
                          </span>
                        </button>
                        {onFastTravel && (
                          <button
                            type="button"
                            title={`Fast Travel to ${lm.name} ($150)`}
                            onClick={() => {
                              onFastTravel(lm.x, lm.z, lm.name, 150);
                              onClose();
                            }}
                            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#22d3ee]/35 bg-[#0b101a] text-[#22d3ee] hover:bg-[#22d3ee] hover:text-[#0b101a]"
                          >
                            <Plane className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
