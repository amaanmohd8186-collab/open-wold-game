import React, { useRef, useState } from 'react';
import {
  Camera,
  Compass,
  MapPin,
  Navigation,
  Plane,
  RotateCcw,
  Search,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface WorldMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
  onSetWaypoint: (x: number, z: number) => void;
  onClearWaypoint: () => void;
  onFastTravel?: (x: number, z: number, label: string, cost?: number) => void;
}

type MapCategoryFilter = 'all' | 'missions' | 'shops' | 'enemies' | 'vehicles' | 'collectibles';

const WORLD_MIN_X = -180;
const WORLD_MAX_X = 290;
const WORLD_MIN_Z = -154;
const WORLD_MAX_Z = 224;
const VB_W = WORLD_MAX_X - WORLD_MIN_X; // 470
const VB_H = WORLD_MAX_Z - WORLD_MIN_Z; // 378

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  hud,
  onClose,
  onSetWaypoint,
  onClearWaypoint,
  onFastTravel,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [categoryFilter, setCategoryFilter] = useState<MapCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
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
    const worldX = Math.max(-175, Math.min(282, svgX + WORLD_MIN_X));
    const worldZ = Math.max(-148, Math.min(218, svgY + WORLD_MIN_Z));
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

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060913]/92 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Leonida VI Interactive World Atlas"
    >
      <div className="flex h-full max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#22d3ee]/40 bg-[#0b101a] shadow-2xl">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f172a] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#f43f5e]/50 bg-[#f43f5e]/15 text-[#fb7185]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold tracking-wider text-[#f8fafc] uppercase sm:text-lg">
                  Leonida State Atlas
                </h2>
                <span className="text-[11px] font-semibold tracking-wider text-[#22d3ee] uppercase">
                  GPS Active · Areas {hud.discoveredDistricts.length}/{hud.totalDistricts}
                </span>
              </div>
              <p className="text-[11px] text-[#94a3b8]">
                Click anywhere on map to pin GPS route · Currently in{' '}
                <span className="font-semibold text-[#f8fafc]">{hud.district}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-3 rounded-xl border border-white/10 bg-[#141c2b] px-3 py-1.5 text-xs sm:flex">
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

            {hud.customWaypoint && onFastTravel && (
              <button
                type="button"
                onClick={() => {
                  if (hud.customWaypoint) {
                    onFastTravel(hud.customWaypoint.x, hud.customWaypoint.z, 'GPS Pin', 150);
                    onClose();
                  }
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#22d3ee] px-3 text-xs font-bold text-[#0b101a] hover:bg-[#67e8f9]"
              >
                <Plane className="h-3.5 w-3.5" />
                <span>Fast Travel ($150)</span>
              </button>
            )}

            {hud.customWaypoint && (
              <button
                type="button"
                onClick={onClearWaypoint}
                className="flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-[#f43f5e]/50 bg-[#f43f5e]/15 px-2.5 py-1.5 text-xs font-semibold text-[#fda4af] hover:bg-[#f43f5e]/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Pin</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#141c2b] px-3 py-1.5 text-xs font-semibold text-[#f8fafc] hover:border-[#22d3ee]"
            >
              <X className="h-4 w-4" />
              <span>Close (M)</span>
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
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
              className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                categoryFilter === f.id
                  ? 'border-[#22d3ee] bg-[#22d3ee]/20 text-[#ecfeff]'
                  : 'border-white/10 bg-[#141c2b] text-[#94a3b8] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Main Content: Interactive Map + Landmark Quick-Pin Sidebar */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Interactive SVG Map Canvas */}
          <div className="relative flex-1 overflow-hidden bg-[#0a4e68]">
            <svg
              ref={svgRef}
              viewBox={`${vbX} ${vbY} ${curW} ${curH}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="h-full w-full cursor-crosshair select-none touch-none"
            >
              {/* Vice Bay & Atlantic Ocean */}
              <rect x={0} y={0} width={VB_W} height={VB_H} fill="#0e7490" />

              {/* Vicewood Hills North Ridge & Switchback */}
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
              {/* Vicewood Express Highway Tunnel */}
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

              {/* Grassrivers Gator Swamp (-126..42, 98..208) */}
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
              {/* 3 Swamp Dirt Islands */}
              <rect x={toSvgX(-81)} y={toSvgY(138)} width={26} height={28} rx={3} fill="#4d412c" />
              <rect x={toSvgX(-32)} y={toSvgY(162)} width={28} height={24} rx={3} fill="#4d412c" />
              <rect x={toSvgX(11)} y={toSvgY(123)} width={22} height={22} rx={3} fill="#4d412c" />
              {/* Wooden Swamp Boardwalk */}
              <line x1={toSvgX(0)} y1={toSvgY(93)} x2={toSvgX(0)} y2={toSvgY(152)} stroke="#a16207" strokeWidth={4} />
              <line x1={toSvgX(-68)} y1={toSvgY(152)} x2={toSvgX(0)} y2={toSvgY(152)} stroke="#a16207" strokeWidth={4} />

              {/* Escobar International Airport (-170..-96, -48..76) */}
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

              {/* Sunshine Autos (-116..-90, -76..-52) */}
              <rect x={toSvgX(-116)} y={toSvgY(-76)} width={26} height={24} rx={3} fill="#334155" stroke="#22d3ee" strokeWidth={0.8} />

              {/* North Point Vice Mall (90..126, -124..-82), Timber Bridge & Leaf Links Golf Island (142..204, -146..-88) */}
              <rect x={toSvgX(90)} y={toSvgY(-124)} width={36} height={42} rx={3} fill="#4c1d95" stroke="#f472b6" strokeWidth={0.9} />
              <line x1={toSvgX(122)} y1={toSvgY(-114)} x2={toSvgX(146)} y2={toSvgY(-114)} stroke="#a16207" strokeWidth={6} />
              <rect x={toSvgX(142)} y={toSvgY(-146)} width={62} height={58} rx={5} fill="#15803d" stroke="#86efac" strokeWidth={0.9} />

              {/* Vice City Mainland (-96..92, -96..96) */}
              <rect x={toSvgX(-96)} y={toSvgY(-96)} width={188} height={192} rx={3} fill="#141926" />

              {/* Wynwood Neon Arts Highlight */}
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

              {/* Central Park */}
              <rect x={toSvgX(-26)} y={toSvgY(-26)} width={52} height={52} rx={2} fill="#1f4d3b" />

              {/* Vice Port Container Docks (52..118, 96..162) */}
              <rect x={toSvgX(52)} y={toSvgY(96)} width={66} height={66} rx={2} fill="#1e293b" />
              <line x1={toSvgX(76)} y1={toSvgY(84)} x2={toSvgX(76)} y2={toSvgY(158)} stroke="#334155" strokeWidth={11} />
              <line x1={toSvgX(76)} y1={toSvgY(134)} x2={toSvgX(116)} y2={toSvgY(134)} stroke="#334155" strokeWidth={9} />
              <rect x={toSvgX(58)} y={toSvgY(110)} width={4} height={8} fill="#dc2626" />
              <rect x={toSvgX(58)} y={toSvgY(130)} width={4} height={8} fill="#0284c7" />
              <rect x={toSvgX(90)} y={toSvgY(112)} width={8} height={4} fill="#16a34a" />

              {/* Starfish Island (178..278, -72..72) */}
              <rect x={toSvgX(178)} y={toSvgY(-72)} width={100} height={144} rx={4} fill="#141926" />
              <rect x={toSvgX(226)} y={toSvgY(-32)} width={34} height={34} fill="#1f4d3b" />

              {/* South Keys Island (144..234, 158..214) & Dock */}
              <rect x={toSvgX(144)} y={toSvgY(158)} width={90} height={56} rx={5} fill="#141926" />
              <rect x={toSvgX(131)} y={toSvgY(184)} width={16} height={8} fill="#a16207" />
              <line x1={toSvgX(188)} y1={toSvgY(162)} x2={toSvgX(188)} y2={toSvgY(198)} stroke="#334155" strokeWidth={9} />
              <line x1={toSvgX(162)} y1={toSvgY(188)} x2={toSvgX(218)} y2={toSvgY(188)} stroke="#334155" strokeWidth={9} />

              {/* Sea Bridges & Skyline Flyover */}
              <line x1={toSvgX(84)} y1={toSvgY(-54)} x2={toSvgX(188)} y2={toSvgY(-54)} stroke="#475569" strokeWidth={9} />
              <line x1={toSvgX(84)} y1={toSvgY(36)} x2={toSvgX(188)} y2={toSvgY(36)} stroke="#475569" strokeWidth={9} />
              <line x1={toSvgX(188)} y1={toSvgY(62)} x2={toSvgX(188)} y2={toSvgY(166)} stroke="#eab308" strokeWidth={8} />
              <line x1={toSvgX(-76)} y1={toSvgY(88)} x2={toSvgX(76)} y2={toSvgY(88)} stroke="#475569" strokeWidth={7} />

              {/* Del Perro Ferris Pier & Marina Pier */}
              <line x1={toSvgX(92)} y1={toSvgY(-22)} x2={toSvgX(144)} y2={toSvgY(-22)} stroke="#a16207" strokeWidth={6} />
              <line x1={toSvgX(92)} y1={toSvgY(58)} x2={toSvgX(123)} y2={toSvgY(58)} stroke="#a16207" strokeWidth={6} />

              {/* Starfish Roads */}
              <line x1={toSvgX(188)} y1={toSvgY(-64)} x2={toSvgX(188)} y2={toSvgY(64)} stroke="#2e3b4e" strokeWidth={9} />
              <line x1={toSvgX(268)} y1={toSvgY(-64)} x2={toSvgX(268)} y2={toSvgY(64)} stroke="#2e3b4e" strokeWidth={9} />
              <line x1={toSvgX(182)} y1={toSvgY(-54)} x2={toSvgX(274)} y2={toSvgY(-54)} stroke="#2e3b4e" strokeWidth={9} />
              <line x1={toSvgX(182)} y1={toSvgY(36)} x2={toSvgX(274)} y2={toSvgY(36)} stroke="#2e3b4e" strokeWidth={9} />

              {/* Mainland Boulevards */}
              {roadLines.map((c) => (
                <React.Fragment key={c}>
                  <line x1={toSvgX(c)} y1={toSvgY(-84)} x2={toSvgX(c)} y2={toSvgY(84)} stroke="#2e3b4e" strokeWidth={10} />
                  <line x1={toSvgX(-84)} y1={toSvgY(c)} x2={toSvgX(84)} y2={toSvgY(c)} stroke="#2e3b4e" strokeWidth={10} />
                </React.Fragment>
              ))}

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

              {/* District Labels */}
              <g fontSize={7.2} fontWeight="bold" fill="#94a3b8" fillOpacity={0.78} textAnchor="middle">
                <text x={toSvgX(0)} y={toSvgY(-110)}>VICEWOOD HILLS</text>
                <text x={toSvgX(-103)} y={toSvgY(-62)} fill="#67e8f9">SUNSHINE</text>
                <text x={toSvgX(108)} y={toSvgY(-102)} fill="#f0abfc">VICE MALL</text>
                <text x={toSvgX(173)} y={toSvgY(-118)} fill="#86efac">LEAF LINKS GOLF</text>
                <text x={toSvgX(-132)} y={toSvgY(-53)}>ESCOBAR INTL</text>
                <text x={toSvgX(-106)} y={toSvgY(-24)} fill="#f472b6">BOLLYWOOD STUDIO</text>
                <text x={toSvgX(-58)} y={toSvgY(24)} fill="#fb923c">CHOR BAZAAR</text>
                <text x={toSvgX(-60)} y={toSvgY(0)} fill="#f0abfc">WYNWOOD ARTS</text>
                <text x={toSvgX(0)} y={toSvgY(2)}>CENTRAL PLAZA</text>
                <text x={toSvgX(76)} y={toSvgY(-38)} fill="#fde047">TOLL PLAZA</text>
                <text x={toSvgX(76)} y={toSvgY(-6)}>OCEAN DRIVE</text>
                <text x={toSvgX(142)} y={toSvgY(92)} fill="#22d3ee">SHIPWRECK</text>
                <text x={toSvgX(228)} y={toSvgY(8)}>STARFISH ISLAND</text>
                <text x={toSvgX(-52)} y={toSvgY(196)} fill="#5eead4">GRASSRIVERS SWAMP</text>
                <text x={toSvgX(85)} y={toSvgY(122)} fill="#fde047">VICE PORT DOCKS</text>
                <text x={toSvgX(190)} y={toSvgY(206)} fill="#67e8f9">SOUTH KEYS</text>
              </g>

              {/* Dashed GPS Line if Custom Waypoint Active */}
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

              {/* Landmarks */}
              {hud.landmarks.map((lm) => (
                <g key={lm.name} transform={`translate(${toSvgX(lm.x)}, ${toSvgY(lm.z)})`}>
                  <circle r={2.6} fill="#cbd5e1" stroke="#0b101a" strokeWidth={0.8} />
                </g>
              ))}

              {/* Wanted Heat Zone Circle */}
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

              {/* Live Blips */}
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

              {/* Custom Waypoint Pin Marker */}
              {hud.customWaypoint && (
                <g transform={`translate(${toSvgX(hud.customWaypoint.x)}, ${toSvgY(hud.customWaypoint.z)})`}>
                  <circle r={10} fill="#22d3ee" fillOpacity={0.22} stroke="#22d3ee" strokeWidth={1.8} />
                  <circle r={3.6} fill="#ffffff" stroke="#0b101a" strokeWidth={1.1} />
                </g>
              )}

              {/* Player Arrow */}
              <g transform={`translate(${px}, ${py}) rotate(${headingDeg})`}>
                <polygon points="0,-8.5 6.2,6.5 0,3.2 -6.2,6.5" fill="#22d3ee" stroke="#0b101a" strokeWidth={1.4} />
              </g>
            </svg>

            {/* Floating Map Legend + Zoom Controls */}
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

          {/* Right Fast-Pin Landmarks List */}
          <div className="flex max-h-[240px] w-full flex-col border-t border-white/10 bg-[#0b101a] lg:max-h-none lg:w-76 lg:border-t-0 lg:border-l">
            <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#22d3ee] uppercase">
                <MapPin className="h-3.5 w-3.5" />
                GPS Landmarks
              </span>
              <span className="font-mono-num text-[11px] text-[#94a3b8]">
                {filteredLandmarks.length}/{hud.landmarks.length}
              </span>
            </div>
            <div className="border-b border-white/10 p-2">
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#141c2b] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-[#94a3b8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search district or spot..."
                  className="w-full bg-transparent text-xs text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
