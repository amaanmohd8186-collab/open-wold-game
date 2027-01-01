import React, { useMemo, useState } from 'react';
import { LandmarkInfo, MinimapBlip, WeatherType } from '../game/types';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerHeading: number;
  district: string;
  blips: MinimapBlip[];
  landmarks: LandmarkInfo[];
  customWaypoint: { x: number; z: number } | null;
  gpsRoute?: Array<{ x: number; z: number }>;
  weather?: WeatherType;
  wetness?: number;
  onOpenWorldMap?: () => void;
}

// Leonida Skyway orbital loop & 4 curved ramps (matches curvedHighwaySystem.ts)
const SKYWAY_LOOP: Array<[number, number]> = [
  [-48, -90],
  [0, -92],
  [52, -90],
  [92, -82],
  [108, -54],
  [111, -10],
  [108, 36],
  [96, 76],
  [64, 98],
  [0, 102],
  [-64, 96],
  [-89, 70],
  [-92, 24],
  [-92, -24],
  [-88, -70],
];

const SKYWAY_RAMPS: Array<Array<[number, number]>> = [
  [[-24, -76], [-8, -78], [10, -82], [28, -87], [46, -90.4]],
  [[76, -48], [79, -60], [88, -70], [99, -72], [106.5, -56]],
  [[76, 48], [79, 61], [88, 71], [99, 70], [106.5, 48]],
  [[-76, -4], [-79, 12], [-84, 28], [-89, 42], [-91.2, 56]],
];

// Stylized architectural city block footprints inside mainland grid for 3D depth relief
const CITY_BLOCKS: Array<[number, number, number, number]> = [
  [-70, -70, 26, 26],
  [-30, -70, 24, 26],
  [8, -70, 24, 26],
  [46, -70, 24, 26],
  [-70, -30, 24, 24],
  [46, -30, 24, 24],
  [-70, 8, 24, 24],
  [46, 8, 24, 24],
  [-70, 46, 24, 24],
  [-30, 46, 24, 24],
  [8, 46, 24, 24],
  [46, 46, 24, 24],
  [196, -46, 24, 28],
  [234, -46, 26, 12],
  [196, 44, 26, 20],
  [234, 44, 26, 20],
];

function catmullRomToSvgPath(
  pts: Array<[number, number]>,
  toX: (wx: number) => number,
  toY: (wz: number) => number,
  closed: boolean,
): string {
  const n = pts.length;
  if (n < 2) return '';
  const get = (i: number) => pts[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
  const [sx, sy] = get(0);
  let d = `M ${toX(sx).toFixed(2)} ${toY(sy).toFixed(2)}`;
  const count = closed ? n : n - 1;
  for (let i = 0; i < count; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${toX(c1x).toFixed(2)} ${toY(c1y).toFixed(2)}, ${toX(c2x).toFixed(2)} ${toY(c2y).toFixed(2)}, ${toX(p2[0]).toFixed(2)} ${toY(p2[1]).toFixed(2)}`;
  }
  return closed ? `${d} Z` : d;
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
  weather = 'clear',
  wetness = 0,
  onOpenWorldMap,
}) => {
  const [tilt3d, setTilt3d] = useState(true);

  const viewW = 196;
  const viewH = 148;
  const cx = viewW / 2;
  const cy = viewH / 2;
  const scale = viewH / 580;

  const toMapX = (wx: number) => cx + (wx - 22) * scale;
  const toMapY = (wz: number) => cy + (wz - 10) * scale;

  const px = toMapX(playerX);
  const py = toMapY(playerZ);
  const headingDeg = (-playerHeading * 180) / Math.PI;

  const { skywayPath, rampPaths } = useMemo(
    () => ({
      skywayPath: catmullRomToSvgPath(SKYWAY_LOOP, toMapX, toMapY, true),
      rampPaths: SKYWAY_RAMPS.map((r) => catmullRomToSvgPath(r, toMapX, toMapY, false)),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // In 3D mode: zoomed-in heading-up GPS centered forward of the player (like GTA V/VI)
  const zoom3d = 2.65;
  const anchorY = viewH * 0.66;
  const worldTransform = tilt3d
    ? `translate(${cx.toFixed(1)} ${anchorY.toFixed(1)}) scale(${zoom3d}) rotate(${(-headingDeg).toFixed(1)}) translate(${(-px).toFixed(1)} ${(-py).toFixed(1)})`
    : undefined;

  const roadLines = [-76, -38, 38, 76];

  return (
    <div className="pointer-events-none flex flex-col gap-0.5">
      <div
        role="button"
        tabIndex={0}
        onClick={onOpenWorldMap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenWorldMap?.();
          }
        }}
        title="Open Full Leonida World Map (M)"
        className="pointer-events-auto relative h-[62px] w-[82px] cursor-pointer overflow-hidden rounded-xl border-2 border-[#38bdf8]/45 bg-[#072638] shadow-[0_8px_22px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors hover:border-[#22d3ee] [perspective:280px] sm:h-[82px] sm:w-[108px] lg:h-[112px] lg:w-[152px] [@media(max-height:500px)]:h-[56px] [@media(max-height:500px)]:w-[76px]"
      >
        <div
          className={`h-full w-full transition-transform duration-300 ${
            tilt3d
              ? 'origin-[50%_70%] [transform:rotateX(44deg)_scale(1.34)]'
              : 'origin-center [transform:rotateX(0deg)_scale(1)]'
          }`}
        >
          <svg viewBox={`0 0 ${viewW} ${viewH}`} className="block h-full w-full" aria-hidden="true">
            <defs>
              <radialGradient id="mmOceanGrad" cx="50%" cy="55%" r="72%">
                <stop offset="0%" stopColor="#0f7490" />
                <stop offset="100%" stopColor="#072b3e" />
              </radialGradient>
              <linearGradient id="mmConeGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Atlantic Vice Bay Backdrop */}
            <rect x={-120} y={-120} width={viewW + 240} height={viewH + 240} fill="url(#mmOceanGrad)" />

            <g transform={worldTransform}>
              {/* Subtle extruded ocean-bed drop shadows under major landmasses */}
              <g fill="#041824" fillOpacity={0.58} transform="translate(0, 1.8)">
                <rect x={toMapX(-96)} y={toMapY(-96)} width={188 * scale} height={192 * scale} rx={2.5} />
                <rect x={toMapX(178)} y={toMapY(-72)} width={100 * scale} height={144 * scale} rx={2.5} />
                <rect x={toMapX(144)} y={toMapY(158)} width={90 * scale} height={56 * scale} rx={2.2} />
                <rect x={toMapX(-170)} y={toMapY(-48)} width={74 * scale} height={124 * scale} rx={1.8} />
                <rect x={toMapX(52)} y={toMapY(96)} width={66 * scale} height={66 * scale} rx={1.5} />
                <rect x={toMapX(-92)} y={toMapY(-126)} width={184 * scale} height={32 * scale} rx={2} />
                <rect x={toMapX(-126)} y={toMapY(98)} width={168 * scale} height={110 * scale} rx={2.2} />
              </g>

              {/* Grassrivers Swamp */}
              <rect x={toMapX(-126)} y={toMapY(98)} width={168 * scale} height={110 * scale} rx={2} fill="#115e59" />
              <rect x={toMapX(-81)} y={toMapY(138)} width={26 * scale} height={28 * scale} fill="#4d412c" />
              <rect x={toMapX(-32)} y={toMapY(162)} width={28 * scale} height={24 * scale} fill="#4d412c" />
              <line x1={toMapX(0)} y1={toMapY(93)} x2={toMapX(0)} y2={toMapY(152)} stroke="#a16207" strokeWidth={1.6} />
              <line x1={toMapX(-68)} y1={toMapY(152)} x2={toMapX(0)} y2={toMapY(152)} stroke="#a16207" strokeWidth={1.6} />

              {/* Escobar International Runway & Apron */}
              <rect x={toMapX(-170)} y={toMapY(-48)} width={74 * scale} height={124 * scale} rx={1.5} fill="#1e293b" />
              <rect x={toMapX(-144)} y={toMapY(-42)} width={24 * scale} height={112 * scale} fill="#0f172a" />
              <line
                x1={toMapX(-132)}
                y1={toMapY(-40)}
                x2={toMapX(-132)}
                y2={toMapY(68)}
                stroke="#e2e8f0"
                strokeWidth={0.9}
                strokeDasharray="2 2"
              />
              <line x1={toMapX(-120)} y1={toMapY(38)} x2={toMapX(-84)} y2={toMapY(38)} stroke="#334155" strokeWidth={3.2} />

              {/* Vicewood Hills Ridge */}
              <rect x={toMapX(-92)} y={toMapY(-126)} width={184 * scale} height={32 * scale} rx={2} fill="#14532d" />
              <line x1={toMapX(0)} y1={toMapY(-84)} x2={toMapX(0)} y2={toMapY(-112)} stroke="#475569" strokeWidth={2} />

              {/* Mount Chiliad Peak */}
              <circle cx={toMapX(-220)} cy={toMapY(-176)} r={36 * scale} fill="#3f6212" />
              <circle cx={toMapX(-220)} cy={toMapY(-176)} r={12 * scale} fill="#cbd5e1" opacity={0.88} />

              {/* Area 69 Restricted Military Base */}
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

              {/* Swades Kisan Gaon */}
              <rect x={toMapX(-170)} y={toMapY(-146)} width={70 * scale} height={64 * scale} rx={2} fill="#365314" />

              {/* Grove Street Desi Mohalla */}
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

              {/* Sunshine Autos, North Point Mall & Fairway */}
              <rect x={toMapX(-116)} y={toMapY(-76)} width={26 * scale} height={24 * scale} rx={1} fill="#334155" />
              <rect x={toMapX(90)} y={toMapY(-124)} width={36 * scale} height={42 * scale} rx={1.5} fill="#4c1d95" />
              <line x1={toMapX(122)} y1={toMapY(-114)} x2={toMapX(146)} y2={toMapY(-114)} stroke="#a16207" strokeWidth={2.2} />
              <rect x={toMapX(142)} y={toMapY(-146)} width={62 * scale} height={58 * scale} rx={2.5} fill="#15803d" />

              {/* Vice City Mainland Urban Slab */}
              <rect
                x={toMapX(-96)}
                y={toMapY(-96)}
                width={188 * scale}
                height={192 * scale}
                rx={2.5}
                fill="#141a28"
                stroke="#334155"
                strokeWidth={0.5}
              />

              {/* Vice Port Container Docks */}
              <rect x={toMapX(52)} y={toMapY(96)} width={66 * scale} height={66 * scale} rx={1.2} fill="#1e293b" />
              <line x1={toMapX(76)} y1={toMapY(84)} x2={toMapX(76)} y2={toMapY(158)} stroke="#334155" strokeWidth={3.4} />

              {/* Starfish Island */}
              <rect
                x={toMapX(178)}
                y={toMapY(-72)}
                width={100 * scale}
                height={144 * scale}
                rx={2.5}
                fill="#141a28"
                stroke="#334155"
                strokeWidth={0.5}
              />
              <rect x={toMapX(226)} y={toMapY(-32)} width={34 * scale} height={34 * scale} fill="#1f4d3b" />

              {/* South Keys Tropical Island */}
              <rect x={toMapX(144)} y={toMapY(158)} width={90 * scale} height={56 * scale} rx={2} fill="#141a28" />

              {/* Vice Central Park */}
              <rect x={toMapX(-26)} y={toMapY(-26)} width={52 * scale} height={52 * scale} rx={1.4} fill="#1f4d3b" />

              {/* 3D Extruded-Look City Block Footprints */}
              {CITY_BLOCKS.map(([bx, bz, bw, bd], idx) => (
                <g key={idx}>
                  <rect
                    x={toMapX(bx)}
                    y={toMapY(bz) + 0.9}
                    width={bw * scale}
                    height={bd * scale}
                    rx={0.9}
                    fill="#080c14"
                  />
                  <rect
                    x={toMapX(bx)}
                    y={toMapY(bz)}
                    width={bw * scale}
                    height={bd * scale}
                    rx={0.9}
                    fill="#243044"
                    stroke="#3b4d68"
                    strokeWidth={0.35}
                  />
                </g>
              ))}

              {/* Three Sea Bridges + Skyline Flyover */}
              <line x1={toMapX(84)} y1={toMapY(-54)} x2={toMapX(188)} y2={toMapY(-54)} stroke="#64748b" strokeWidth={3.8} />
              <line x1={toMapX(84)} y1={toMapY(36)} x2={toMapX(188)} y2={toMapY(36)} stroke="#64748b" strokeWidth={3.8} />
              <line x1={toMapX(188)} y1={toMapY(62)} x2={toMapX(188)} y2={toMapY(166)} stroke="#ca8a04" strokeWidth={3.0} />
              <line x1={toMapX(-76)} y1={toMapY(88)} x2={toMapX(76)} y2={toMapY(88)} stroke="#64748b" strokeWidth={3.2} />

              {/* Starfish Island Roads */}
              <line x1={toMapX(188)} y1={toMapY(-64)} x2={toMapX(188)} y2={toMapY(64)} stroke="#334155" strokeWidth={3.4} />
              <line x1={toMapX(268)} y1={toMapY(-64)} x2={toMapX(268)} y2={toMapY(64)} stroke="#334155" strokeWidth={3.4} />
              <line x1={toMapX(182)} y1={toMapY(-54)} x2={toMapX(274)} y2={toMapY(-54)} stroke="#334155" strokeWidth={3.4} />
              <line x1={toMapX(182)} y1={toMapY(36)} x2={toMapX(274)} y2={toMapY(36)} stroke="#334155" strokeWidth={3.4} />

              {/* Mainland Boulevards */}
              {roadLines.map((c) => (
                <React.Fragment key={c}>
                  <line x1={toMapX(c)} y1={toMapY(-84)} x2={toMapX(c)} y2={toMapY(84)} stroke="#36465e" strokeWidth={3.5} />
                  <line x1={toMapX(-84)} y1={toMapY(c)} x2={toMapX(84)} y2={toMapY(c)} stroke="#36465e" strokeWidth={3.5} />
                </React.Fragment>
              ))}

              {/* Curved Elevated Leonida Skyway Loop + 4 On/Off Ramps */}
              {rampPaths.map((d, i) => (
                <g key={i}>
                  <path d={d} fill="none" stroke="#020617" strokeOpacity={0.55} strokeWidth={2.4} strokeLinecap="round" transform="translate(0, 0.8)" />
                  <path d={d} fill="none" stroke="#64748b" strokeWidth={1.6} strokeLinecap="round" />
                </g>
              ))}
              <path d={skywayPath} fill="none" stroke="#020617" strokeOpacity={0.62} strokeWidth={3.4} transform="translate(0, 1.1)" />
              <path d={skywayPath} fill="none" stroke="#f43f5e" strokeOpacity={0.45} strokeWidth={2.9} />
              <path d={skywayPath} fill="none" stroke="#475569" strokeWidth={2.0} />
              <path d={skywayPath} fill="none" stroke="#22d3ee" strokeOpacity={0.55} strokeWidth={0.55} />

              {/* Vice Bay Superyacht */}
              <ellipse
                cx={toMapX(248)}
                cy={toMapY(116)}
                rx={15 * scale}
                ry={4.5 * scale}
                fill="#f8fafc"
                stroke="#22d3ee"
                strokeWidth={0.8}
              />

              {/* Elevated Metro Rail Loop */}
              <circle
                cx={toMapX(0)}
                cy={toMapY(0)}
                r={58 * scale}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.05}
                strokeOpacity={0.78}
                strokeDasharray="3 1.5"
              />
              <rect x={toMapX(58) - 1.8} y={toMapY(0) - 1.8} width={3.6} height={3.6} rx={0.7} fill="#38bdf8" />
              <rect x={toMapX(-58) - 1.8} y={toMapY(0) - 1.8} width={3.6} height={3.6} rx={0.7} fill="#38bdf8" />

              {/* Hospital & Police HQ Quick Icons */}
              <g transform={`translate(${toMapX(-30.5)}, ${toMapY(-18)})`}>
                <circle r={2.2} fill="#0f172a" stroke="#ef4444" strokeWidth={0.5} />
                <rect x={-1.1} y={-0.38} width={2.2} height={0.76} fill="#ef4444" />
                <rect x={-0.38} y={-1.1} width={0.76} height={2.2} fill="#ef4444" />
              </g>
              <g transform={`translate(${toMapX(30.5)}, ${toMapY(18)})`}>
                <circle r={2.2} fill="#0b132b" stroke="#3b82f6" strokeWidth={0.6} />
                <circle r={0.95} fill="#fbbf24" />
              </g>

              {/* Road-Graph GPS Route Polyline */}
              {gpsRoute && gpsRoute.length >= 2 ? (
                <>
                  <polyline
                    points={gpsRoute.map((pt) => `${toMapX(pt.x)},${toMapY(pt.z)}`).join(' ')}
                    fill="none"
                    stroke="#06b6d4"
                    strokeOpacity={0.38}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points={gpsRoute.map((pt) => `${toMapX(pt.x)},${toMapY(pt.z)}`).join(' ')}
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth={1.65}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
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
                <circle key={lm.name} cx={toMapX(lm.x)} cy={toMapY(lm.z)} r={1.6} fill="#94a3b8" opacity={0.72} />
              ))}

              {/* Blips */}
              {blips.map((b, i) => {
                const bx = toMapX(b.x);
                const by = toMapY(b.z);
                const s = tilt3d ? 0.62 : 1;
                if (b.type === 'speedtrap') {
                  return (
                    <polygon
                      key={i}
                      transform={`translate(${bx}, ${by}) scale(${s})`}
                      points="0,-2.6 2.4,2 -2.4,2"
                      fill="#facc15"
                    />
                  );
                }
                if (b.type === 'mission') {
                  return (
                    <g key={i} transform={`translate(${bx}, ${by}) scale(${s})`}>
                      <circle r={5.5} fill="#f43f5e" fillOpacity={0.28} stroke="#f43f5e" strokeWidth={1.3} />
                      <circle r={2.3} fill="#fb7185" />
                    </g>
                  );
                }
                if (b.type === 'waypoint') {
                  return (
                    <g key={i} transform={`translate(${bx}, ${by}) scale(${s})`}>
                      <rect x={-3.4} y={-3.4} width={6.8} height={6.8} transform="rotate(45)" fill="#22d3ee" />
                    </g>
                  );
                }
                if (b.type === 'gym') {
                  return (
                    <rect
                      key={i}
                      transform={`translate(${bx}, ${by}) scale(${s})`}
                      x={-2.4}
                      y={-2.4}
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
                  return <circle key={i} cx={bx} cy={by} r={2 * s} fill="#14b8a6" stroke="#0b101a" strokeWidth={0.5} />;
                }
                if (b.type === 'enemy') {
                  return (
                    <rect
                      key={i}
                      transform={`translate(${bx}, ${by}) scale(${s}) rotate(45)`}
                      x={-2}
                      y={-2}
                      width={4}
                      height={4}
                      fill="#f43f5e"
                      stroke="#0b101a"
                      strokeWidth={0.6}
                    />
                  );
                }
                if (b.type === 'turf') {
                  return (
                    <g key={i} transform={`translate(${bx}, ${by})`}>
                      <circle r={6.2} fill="#f43f5e" fillOpacity={0.18} stroke="#fb7185" strokeWidth={0.9} strokeDasharray="2 1.5" />
                    </g>
                  );
                }
                if (b.type === 'job') {
                  return (
                    <g key={i} transform={`translate(${bx}, ${by}) scale(${s})`}>
                      <polygon points="0,-4.5 4,0 0,4.5 -4,0" fill="#fbbf24" stroke="#0b101a" strokeWidth={0.8} />
                    </g>
                  );
                }
                if (b.type === 'race') {
                  return (
                    <g key={i} transform={`translate(${bx}, ${by}) scale(${s})`}>
                      <circle r={5} fill="#38bdf8" fillOpacity={0.28} stroke="#facc15" strokeWidth={1.3} />
                      <circle r={2} fill="#facc15" />
                    </g>
                  );
                }
                if (b.type === 'gas_station') {
                  return (
                    <rect
                      key={i}
                      transform={`translate(${bx}, ${by}) scale(${s})`}
                      x={-2.2}
                      y={-2.2}
                      width={4.4}
                      height={4.4}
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
                      transform={`translate(${bx}, ${by}) scale(${s})`}
                      points="0,-3.6 3.4,0 0,3.6 -3.4,0"
                      fill="#34d399"
                      stroke="#0b101a"
                      strokeWidth={0.7}
                    />
                  );
                }
                if (b.type === 'patrol') {
                  return <circle key={i} cx={bx} cy={by} r={2 * s} fill="#3b82f6" />;
                }
                if (b.type === 'stash') {
                  return <circle key={i} cx={bx} cy={by} r={1.5 * s} fill="#fde047" />;
                }
                if (b.type === 'rampage') {
                  return <circle key={i} cx={bx} cy={by} r={2.2 * s} fill="#ef4444" stroke="#ffffff" strokeWidth={0.5} />;
                }
                return (
                  <rect
                    key={i}
                    transform={`translate(${bx}, ${by}) scale(${s})`}
                    x={-1.4}
                    y={-1.4}
                    width={2.8}
                    height={2.8}
                    fill="#cbd5e1"
                    opacity={0.8}
                  />
                );
              })}

              {/* 2D-mode player arrow inside world space */}
              {!tilt3d && (
                <g transform={`translate(${px}, ${py}) rotate(${headingDeg})`}>
                  <polygon points="0,-6.5 4.8,5.2 0,2.5 -4.8,5.2" fill="#020617" opacity={0.6} transform="translate(0, 1.2)" />
                  <polygon points="0,-6.5 0,2.5 -4.8,5.2" fill="#67e8f9" />
                  <polygon points="0,-6.5 4.8,5.2 0,2.5" fill="#0891b2" />
                  <polygon points="0,-6.5 4.8,5.2 0,2.5 -4.8,5.2" fill="none" stroke="#0b101a" strokeWidth={0.85} />
                </g>
              )}
            </g>

            {/* 3D-mode fixed-forward faceted player chevron + view cone */}
            {tilt3d && (
              <g transform={`translate(${cx}, ${anchorY})`}>
                <polygon points="0,0 -22,-42 22,-42" fill="url(#mmConeGrad)" />
                <polygon points="0,-9.5 7,7.5 0,3.6 -7,7.5" fill="#020617" opacity={0.65} transform="translate(0, 2)" />
                <polygon points="0,-9.5 0,3.6 -7,7.5" fill="#a5f3fc" />
                <polygon points="0,-9.5 7,7.5 0,3.6" fill="#0284c7" />
                <polygon points="0,-9.5 7,7.5 0,3.6 -7,7.5" fill="none" stroke="#06121e" strokeWidth={1.1} />
              </g>
            )}
          </svg>
        </div>

        {/* Horizon atmospheric depth + live weather visor tint */}
        <div
          className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
            weather === 'storm'
              ? 'bg-gradient-to-b from-[#0f172a]/88 via-[#1e293b]/20 to-[#020617]/55'
              : weather === 'rain'
                ? 'bg-gradient-to-b from-[#0c2033]/82 via-[#0f344d]/16 to-[#04111d]/48'
                : tilt3d
                  ? 'bg-gradient-to-b from-[#04111d]/82 via-transparent to-[#04111d]/45'
                  : 'bg-gradient-to-b from-[#04111d]/22 via-transparent to-[#04111d]/25'
          }`}
        />

        {/* Subtle North compass tick around radar bezel */}
        <div
          className="pointer-events-none absolute top-0.5 right-1 font-mono text-[8px] font-bold tracking-widest text-[#bae6fd]/85 tabular-nums drop-shadow"
          aria-hidden="true"
        >
          {(() => {
            const deg = ((Math.round((-playerHeading * 180) / Math.PI) % 360) + 360) % 360;
            const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
            return `${dirs[Math.round(deg / 45) % 8]} ${deg}°`;
          })()}
        </div>

        {/* Compact 3D / 2D Projection Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTilt3d((v) => !v);
          }}
          aria-label={tilt3d ? 'Switch minimap to full 2D view' : 'Switch minimap to 3D GPS view'}
          className="absolute top-1 left-1 rounded border border-[#38bdf8]/50 bg-[#07101d]/92 px-1 py-[1px] text-[8px] font-extrabold tracking-wider text-[#67e8f9] uppercase hover:border-[#22d3ee]"
        >
          {tilt3d ? '3D' : '2D'}
        </button>

        <span className="pointer-events-none absolute right-1 bottom-0.5 rounded bg-[#07101d]/90 px-1 text-[8px] font-bold tracking-wider text-[#22d3ee] uppercase">
          M
        </span>
      </div>
      <div className="flex max-w-[152px] items-center gap-1.5 px-0.5 text-[9px] font-semibold tracking-wide text-[#f8fafc]/90 sm:text-[10px] [@media(max-height:500px)]:hidden">
        <span className="truncate">{district}</span>
        {weather !== 'clear' && (
          <>
            <span className="text-white/35" aria-hidden="true">·</span>
            <span className="shrink-0 font-mono text-[8px] font-medium tracking-wider text-[#7dd3fc] uppercase tabular-nums">
              {weather === 'storm' ? 'Storm' : 'Rain'}
              {wetness > 0.15 ? ` ${Math.round(wetness * 100)}%` : ''}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
