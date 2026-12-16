import React from 'react';
import { LandmarkInfo, MinimapBlip } from '../game/types';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerHeading: number;
  district: string;
  blips: MinimapBlip[];
  landmarks: LandmarkInfo[];
  customWaypoint: { x: number; z: number } | null;
  gpsRoute?: Array<{ x: number; z: number }>;
  onOpenWorldMap?: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  playerX,
  playerZ,
  playerHeading,
  district,
  blips,
  landmarks,
  customWaypoint,
  gpsRoute,
  onOpenWorldMap,
}) => {
  const size = 148;
  const half = size / 2;
  const scale = size / 590;

  const toMapX = (wx: number) => half + (wx - 22) * scale;
  const toMapY = (wz: number) => half + (wz - 10) * scale;

  const px = toMapX(playerX);
  const py = toMapY(playerZ);
  const headingDeg = (-playerHeading * 180) / Math.PI;

  const roadLines = [-76, -38, 38, 76];

  return (
    <div className="pointer-events-none flex flex-col gap-0.5">
      <button
        type="button"
        onClick={onOpenWorldMap}
        title="Open Full Leonida World Map (M)"
        className="pointer-events-auto relative h-[86px] w-[86px] cursor-pointer overflow-hidden rounded-lg border-2 border-white/25 bg-[#0b101a]/92 shadow-lg transition-colors hover:border-[#22d3ee] sm:h-[96px] sm:w-[96px] lg:h-[112px] lg:w-[112px]"
      >
        <svg viewBox={`0 0 ${size} ${size}`} className="block h-full w-full">
              {/* Atlantic Vice Bay Backdrop */}
              <rect x={0} y={0} width={size} height={size} fill="#0e7490" />

              {/* Grassrivers Swamp (-126..42, 98..208) */}
              <rect
                x={toMapX(-126)}
                y={toMapY(98)}
                width={168 * scale}
                height={110 * scale}
                rx={2}
                fill="#115e59"
              />
              <rect x={toMapX(-81)} y={toMapY(138)} width={26 * scale} height={28 * scale} fill="#4d412c" />
              <rect x={toMapX(-32)} y={toMapY(162)} width={28 * scale} height={24 * scale} fill="#4d412c" />
              <line x1={toMapX(0)} y1={toMapY(93)} x2={toMapX(0)} y2={toMapY(152)} stroke="#a16207" strokeWidth={1.6} />
              <line x1={toMapX(-68)} y1={toMapY(152)} x2={toMapX(0)} y2={toMapY(152)} stroke="#a16207" strokeWidth={1.6} />

              {/* Escobar International Runway & Apron (-170..-96, -48..76) */}
              <rect
                x={toMapX(-170)}
                y={toMapY(-48)}
                width={74 * scale}
                height={124 * scale}
                rx={1.5}
                fill="#1e293b"
              />
              <rect
                x={toMapX(-144)}
                y={toMapY(-42)}
                width={24 * scale}
                height={112 * scale}
                fill="#0f172a"
              />
              <line
                x1={toMapX(-132)}
                y1={toMapY(-40)}
                x2={toMapX(-132)}
                y2={toMapY(68)}
                stroke="#e2e8f0"
                strokeWidth={0.9}
                strokeDasharray="2 2"
              />
              <line
                x1={toMapX(-120)}
                y1={toMapY(38)}
                x2={toMapX(-84)}
                y2={toMapY(38)}
                stroke="#334155"
                strokeWidth={3.4}
              />

              {/* Vicewood Hills Ridge (-92..92, -126..-94) */}
              <rect
                x={toMapX(-92)}
                y={toMapY(-126)}
                width={184 * scale}
                height={32 * scale}
                rx={2}
                fill="#14532d"
              />
              <line x1={toMapX(0)} y1={toMapY(-84)} x2={toMapX(0)} y2={toMapY(-112)} stroke="#475569" strokeWidth={2} />

              {/* Mount Chiliad Peak (-258..-182, -210..-140) */}
              <circle cx={toMapX(-220)} cy={toMapY(-176)} r={36 * scale} fill="#3f6212" />
              <circle cx={toMapX(-220)} cy={toMapY(-176)} r={12 * scale} fill="#cbd5e1" opacity={0.85} />

              {/* Area 69 Restricted Military Base (-262..-184, -26..66) */}
              <rect
                x={toMapX(-262)}
                y={toMapY(-26)}
                width={78 * scale}
                height={92 * scale}
                rx={2}
                fill="#292524"
                stroke="#ef4444"
                strokeWidth={0.9}
              />

              {/* Swades Kisan Gaon (-170..-100, -146..-82) */}
              <rect x={toMapX(-170)} y={toMapY(-146)} width={70 * scale} height={64 * scale} rx={2} fill="#365314" />

              {/* Grove Street Desi Mohalla (-186..-128, 76..144) */}
              <rect
                x={toMapX(-186)}
                y={toMapY(76)}
                width={58 * scale}
                height={68 * scale}
                rx={2}
                fill="#14532d"
                stroke="#22c55e"
                strokeWidth={0.8}
              />
              <circle cx={toMapX(-156)} cy={toMapY(112)} r={12 * scale} fill="#1f2937" stroke="#22c55e" strokeWidth={0.7} />

              {/* Sunshine Autos (-116..-90, -76..-52) & North Point Mall (90..126, -124..-82) */}
              <rect x={toMapX(-116)} y={toMapY(-76)} width={26 * scale} height={24 * scale} rx={1} fill="#334155" />
              <rect x={toMapX(90)} y={toMapY(-124)} width={36 * scale} height={42 * scale} rx={1.5} fill="#4c1d95" />
              <line x1={toMapX(122)} y1={toMapY(-114)} x2={toMapX(146)} y2={toMapY(-114)} stroke="#a16207" strokeWidth={2.2} />
              <rect x={toMapX(142)} y={toMapY(-146)} width={62 * scale} height={58 * scale} rx={2.5} fill="#15803d" />

              {/* Vice City Mainland Urban Slab (-96..92, -96..96) */}
              <rect
                x={toMapX(-96)}
                y={toMapY(-96)}
                width={188 * scale}
                height={192 * scale}
                rx={2}
                fill="#141926"
              />

              {/* Vice Port Container Docks (52..118, 96..162) */}
              <rect
                x={toMapX(52)}
                y={toMapY(96)}
                width={66 * scale}
                height={66 * scale}
                rx={1.2}
                fill="#1e293b"
              />
              <line x1={toMapX(76)} y1={toMapY(84)} x2={toMapX(76)} y2={toMapY(158)} stroke="#2e3b4e" strokeWidth={3.6} />

              {/* Starfish Island (178..278, -72..72) */}
              <rect
                x={toMapX(178)}
                y={toMapY(-72)}
                width={100 * scale}
                height={144 * scale}
                rx={2.5}
                fill="#141926"
              />
              <rect
                x={toMapX(226)}
                y={toMapY(-32)}
                width={34 * scale}
                height={34 * scale}
                fill="#1f4d3b"
              />

              {/* South Keys Tropical Island (144..234, 158..214) */}
              <rect
                x={toMapX(144)}
                y={toMapY(158)}
                width={90 * scale}
                height={56 * scale}
                rx={2}
                fill="#141926"
              />

              {/* Vice Central Park */}
              <rect
                x={toMapX(-26)}
                y={toMapY(-26)}
                width={52 * scale}
                height={52 * scale}
                fill="#1f4d3b"
              />

              {/* Three Sea Bridges + Skyline Flyover */}
              <line x1={toMapX(84)} y1={toMapY(-54)} x2={toMapX(188)} y2={toMapY(-54)} stroke="#475569" strokeWidth={4.2} />
              <line x1={toMapX(84)} y1={toMapY(36)} x2={toMapX(188)} y2={toMapY(36)} stroke="#475569" strokeWidth={4.2} />
              <line x1={toMapX(188)} y1={toMapY(62)} x2={toMapX(188)} y2={toMapY(166)} stroke="#ca8a04" strokeWidth={3.2} />
              <line x1={toMapX(-76)} y1={toMapY(88)} x2={toMapX(76)} y2={toMapY(88)} stroke="#475569" strokeWidth={3.4} />

              {/* Starfish Island Roads */}
              <line x1={toMapX(188)} y1={toMapY(-64)} x2={toMapX(188)} y2={toMapY(64)} stroke="#2e3b4e" strokeWidth={3.6} />
              <line x1={toMapX(268)} y1={toMapY(-64)} x2={toMapX(268)} y2={toMapY(64)} stroke="#2e3b4e" strokeWidth={3.6} />
              <line x1={toMapX(182)} y1={toMapY(-54)} x2={toMapX(274)} y2={toMapY(-54)} stroke="#2e3b4e" strokeWidth={3.6} />
              <line x1={toMapX(182)} y1={toMapY(36)} x2={toMapX(274)} y2={toMapY(36)} stroke="#2e3b4e" strokeWidth={3.6} />

              {/* Mainland Boulevards */}
              {roadLines.map((c) => (
                <React.Fragment key={c}>
                  <line
                    x1={toMapX(c)}
                    y1={toMapY(-84)}
                    x2={toMapX(c)}
                    y2={toMapY(84)}
                    stroke="#2e3b4e"
                    strokeWidth={3.8}
                  />
                  <line
                    x1={toMapX(-84)}
                    y1={toMapY(c)}
                    x2={toMapX(84)}
                    y2={toMapY(c)}
                    stroke="#2e3b4e"
                    strokeWidth={3.8}
                  />
                </React.Fragment>
              ))}

              {/* Vice Bay Superyacht (248, 116) */}
              <ellipse
                cx={toMapX(248)}
                cy={toMapY(116)}
                rx={15 * scale}
                ry={4.5 * scale}
                fill="#f8fafc"
                stroke="#22d3ee"
                strokeWidth={0.8}
              />

              {/* Elevated Metro Rail Loop & Boarding Stations */}
              <circle
                cx={toMapX(0)}
                cy={toMapY(0)}
                r={58 * scale}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.15}
                strokeOpacity={0.8}
                strokeDasharray="3 1.5"
              />
              <rect x={toMapX(58) - 2} y={toMapY(0) - 2} width={4} height={4} rx={0.8} fill="#38bdf8" />
              <rect x={toMapX(-58) - 2} y={toMapY(0) - 2} width={4} height={4} rx={0.8} fill="#38bdf8" />

              {/* Road-Graph GPS Route Polyline */}
              {gpsRoute && gpsRoute.length >= 2 ? (
                <polyline
                  points={gpsRoute.map((pt) => `${toMapX(pt.x)},${toMapY(pt.z)}`).join(' ')}
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : customWaypoint ? (
                <line
                  x1={px}
                  y1={py}
                  x2={toMapX(customWaypoint.x)}
                  y2={toMapY(customWaypoint.z)}
                  stroke="#22d3ee"
                  strokeWidth={1.2}
                  strokeDasharray="2.5 2"
                />
              ) : null}

              {/* Landmark markers */}
              {landmarks.map((lm) => (
                <circle
                  key={lm.name}
                  cx={toMapX(lm.x)}
                  cy={toMapY(lm.z)}
                  r={2.1}
                  fill="#94a3b8"
                  opacity={0.75}
                />
              ))}

          {/* Blips */}
          {blips.map((b, i) => {
            const bx = toMapX(b.x);
            const by = toMapY(b.z);
            if (b.type === 'speedtrap') {
              return (
                <polygon
                  key={i}
                  points={`${bx},${by - 2.6} ${bx + 2.4},${by + 2} ${bx - 2.4},${by + 2}`}
                  fill="#facc15"
                />
              );
            }
            if (b.type === 'mission') {
              return (
                <g key={i} transform={`translate(${bx}, ${by})`}>
                  <circle r={5.5} fill="#f43f5e" fillOpacity={0.28} stroke="#f43f5e" strokeWidth={1.3} />
                  <circle r={2.3} fill="#fb7185" />
                </g>
              );
            }
            if (b.type === 'waypoint') {
              return (
                <g key={i} transform={`translate(${bx}, ${by})`}>
                  <rect x={-3.6} y={-3.6} width={7.2} height={7.2} transform="rotate(45)" fill="#22d3ee" />
                </g>
              );
            }
            if (b.type === 'gym') {
              return (
                <rect
                  key={i}
                  x={bx - 2.4}
                  y={by - 2.4}
                  width={4.8}
                  height={4.8}
                  rx={1}
                  fill="#f97316"
                  stroke="#0b101a"
                  strokeWidth={0.7}
                />
              );
            }
            if (b.type === 'store') {
              return <circle key={i} cx={bx} cy={by} r={2} fill="#14b8a6" stroke="#0b101a" strokeWidth={0.6} />;
            }
            if (b.type === 'enemy') {
              return (
                <rect
                  key={i}
                  x={bx - 2}
                  y={by - 2}
                  width={4}
                  height={4}
                  transform={`rotate(45 ${bx} ${by})`}
                  fill="#f43f5e"
                  stroke="#0b101a"
                  strokeWidth={0.6}
                />
              );
            }
            if (b.type === 'turf') {
              return (
                <g key={i} transform={`translate(${bx}, ${by})`}>
                  <circle r={6.5} fill="#f43f5e" fillOpacity={0.18} stroke="#fb7185" strokeWidth={1.1} strokeDasharray="2 1.5" />
                </g>
              );
            }
            if (b.type === 'job') {
              return (
                <g key={i} transform={`translate(${bx}, ${by})`}>
                  <polygon points="0,-4.5 4,0 0,4.5 -4,0" fill="#fbbf24" stroke="#0b101a" strokeWidth={0.8} />
                </g>
              );
            }
            if (b.type === 'race') {
              return (
                <g key={i} transform={`translate(${bx}, ${by})`}>
                  <circle r={5} fill="#38bdf8" fillOpacity={0.28} stroke="#facc15" strokeWidth={1.3} />
                  <circle r={2} fill="#facc15" />
                </g>
              );
            }
            if (b.type === 'gas_station') {
              return (
                <rect
                  key={i}
                  x={bx - 2.3}
                  y={by - 2.3}
                  width={4.6}
                  height={4.6}
                  rx={0.8}
                  fill="#f59e0b"
                  stroke="#0b101a"
                  strokeWidth={0.6}
                />
              );
            }
            if (b.type === 'ally') {
              return (
                <polygon
                  key={i}
                  points={`${bx},${by - 3.6} ${bx + 3.4},${by} ${bx},${by + 3.6} ${bx - 3.4},${by}`}
                  fill="#34d399"
                  stroke="#0b101a"
                  strokeWidth={0.7}
                />
              );
            }
            if (b.type === 'patrol') {
              return <circle key={i} cx={bx} cy={by} r={2} fill="#3b82f6" />;
            }
            if (b.type === 'stash') {
              return <circle key={i} cx={bx} cy={by} r={1.5} fill="#fde047" />;
            }
            if (b.type === 'rampage') {
              return <circle key={i} cx={bx} cy={by} r={2.2} fill="#ef4444" stroke="#ffffff" strokeWidth={0.5} />;
            }
            return <rect key={i} x={bx - 1.4} y={by - 1.4} width={2.8} height={2.8} fill="#cbd5e1" opacity={0.8} />;
          })}

          {/* Player Directional Chevron */}
          <g transform={`translate(${px}, ${py}) rotate(${headingDeg})`}>
            <polygon points="0,-6 4.5,5 0,2.6 -4.5,5" fill="#22d3ee" stroke="#0b101a" strokeWidth={0.9} />
          </g>
        </svg>
        <span className="absolute right-1 bottom-0.5 rounded bg-[#0b101a]/90 px-1 text-[8px] font-bold tracking-wider text-[#22d3ee] uppercase">
          M
        </span>
      </button>
      <div className="max-w-[96px] truncate px-0.5 text-[10px] font-semibold tracking-wide text-[#f8fafc]/90 lg:max-w-[112px]">
        {district}
      </div>
    </div>
  );
};
