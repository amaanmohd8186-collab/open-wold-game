import { VEHICLE_SPECS } from './data';
import { DEFAULT_LOBBY_PAINT_HEX, LobbyCameraPreset } from './starterData';
import type {
  BeardStyleId,
  EmoteId,
  HairStyleId,
  OutfitId,
  ProtagonistId,
  VehicleKind,
  WeatherType,
} from './types';

export interface Lobby2DState {
  elapsed: number;
  gameTimeHours: number;
  weather: WeatherType;
  selected: ProtagonistId;
  preset: LobbyCameraPreset;
  orbitYaw: number;
  orbitPitch: number;
  zoom: number;
  activeOutfit: Record<ProtagonistId, OutfitId>;
  activeHair: Record<ProtagonistId, HairStyleId>;
  sunglassesOn: Record<ProtagonistId, boolean>;
  maskOn: Record<ProtagonistId, boolean>;
  beardStyle: Record<ProtagonistId, BeardStyleId>;
  vehicleKind: VehicleKind;
  paintHex: number | null;
  neonOn: boolean;
  spoilerOn: boolean;
  activeEmote: EmoteId | null;
  emoteTarget: ProtagonistId;
  emoteElapsed: number;
}

const HAIR_CSS: Record<ProtagonistId, Record<HairStyleId, string>> = {
  jason: { default: '#3c281b', blonde: '#d4a34a', crimson: '#7f1d1d', fade: '#141519' },
  lucia: { default: '#231612', blonde: '#c29248', crimson: '#881337', fade: '#0d0e12' },
};

const OUTFIT_CSS: Record<
  ProtagonistId,
  Record<OutfitId, { top: string; inner: string; pants: string; boots: string }>
> = {
  jason: {
    vice: { top: '#181c23', inner: '#f1f5f9', pants: '#2c4362', boots: '#141519' },
    warrior: { top: '#d29c76', inner: '#d29c76', pants: '#171b22', boots: '#111318' },
    kurta: { top: '#fef3c7', inner: '#d97706', pants: '#f8fafc', boots: '#5c3a21' },
    tactical: { top: '#18181b', inner: '#334155', pants: '#0f172a', boots: '#0b0d12' },
    neon: { top: '#0284c7', inner: '#fde047', pants: '#1e293b', boots: '#0f172a' },
  },
  lucia: {
    vice: { top: '#2f3730', inner: '#18181b', pants: '#485139', boots: '#14161a' },
    warrior: { top: '#161920', inner: '#f5b851', pants: '#29302e', boots: '#e2e8f0' },
    kurta: { top: '#f59e0b', inner: '#7c2d12', pants: '#f8fafc', boots: '#6b4226' },
    tactical: { top: '#18181b', inner: '#475569', pants: '#0f172a', boots: '#0b0d12' },
    neon: { top: '#9333ea', inner: '#22d3ee', pants: '#1e1b4b', boots: '#0f172a' },
  },
};

function hexCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

function shade(hex: number, f: number): string {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// Deterministic skyline silhouette towers
const LEFT_TOWERS = [
  [0.01, 0.14, 0.028], [0.04, 0.18, 0.025], [0.07, 0.11, 0.03], [0.105, 0.16, 0.026],
  [0.138, 0.19, 0.024], [0.168, 0.12, 0.03], [0.205, 0.15, 0.025], [0.24, 0.21, 0.022],
  [0.27, 0.14, 0.028], [0.305, 0.17, 0.024], [0.338, 0.22, 0.022], [0.37, 0.13, 0.028],
  [0.405, 0.16, 0.025],
] as const;

const RIGHT_TOWERS = [
  [0.77, 0.12, 0.024], [0.80, 0.17, 0.022], [0.83, 0.13, 0.026], [0.86, 0.18, 0.022],
  [0.888, 0.14, 0.025], [0.918, 0.2, 0.024], [0.948, 0.15, 0.026], [0.976, 0.18, 0.028],
] as const;

export function drawLobby2DScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: Lobby2DState,
): void {
  const hr = ((s.gameTimeHours % 24) + 24) % 24;
  const isNight = hr >= 19.6 || hr < 5.2;
  const isDay = hr >= 8.5 && hr < 16.2;
  const isDawn = hr >= 5.2 && hr < 8.5;
  const isOvercast = s.weather === 'storm' ? 0.65 : s.weather === 'rain' ? 0.35 : 0;

  // Camera framing transform for Duo / Hero / Ride / Wide + gentle user parallax
  let focusX = 0.5;
  let focusY = 0.52;
  let scale = 1.02;
  if (s.preset === 'hero') {
    focusX = s.selected === 'jason' ? 0.36 : 0.44;
    focusY = 0.54;
    scale = 1.56;
  } else if (s.preset === 'ride') {
    focusX = 0.66;
    focusY = 0.62;
    scale = 1.48;
  } else if (s.preset === 'wide') {
    focusX = 0.5;
    focusY = 0.5;
    scale = 0.96;
  }
  scale = Math.max(0.92, Math.min(1.9, scale * s.zoom));
  const driftX = Math.sin(s.elapsed * 0.22) * 8 - s.orbitYaw * 90;
  const driftY = Math.cos(s.elapsed * 0.18) * 3 - s.orbitPitch * 34;

  ctx.save();
  // Base background fallback (prevents gaps at edges on wide/parallax)
  ctx.fillStyle = isNight ? '#0a1022' : isDay ? '#6cb8f0' : '#d89b6e';
  ctx.fillRect(0, 0, w, h);

  ctx.translate(w * 0.5 + driftX, h * 0.5 + driftY);
  ctx.scale(scale, scale);
  ctx.translate(-w * focusX, -h * focusY);

  const horizonY = h * 0.47;

  // 1. Dynamic Sky Gradient
  const sky = ctx.createLinearGradient(0, -h * 0.15, 0, horizonY);
  if (isNight) {
    sky.addColorStop(0, '#070c1c');
    sky.addColorStop(0.55, '#141d3b');
    sky.addColorStop(1, '#2d2b4e');
  } else if (isDay) {
    sky.addColorStop(0, '#2c7fd1');
    sky.addColorStop(0.58, '#87c9f8');
    sky.addColorStop(1, '#f4efe0');
  } else if (isDawn) {
    sky.addColorStop(0, '#3e4e85');
    sky.addColorStop(0.5, '#d47f86');
    sky.addColorStop(1, '#ffd9a8');
  } else {
    // Signature 18:45 golden-hour sunset
    sky.addColorStop(0, '#4f6e92');
    sky.addColorStop(0.32, '#9fa8b0');
    sky.addColorStop(0.62, '#e8c499');
    sky.addColorStop(0.86, '#f6d29d');
    sky.addColorStop(1, '#ffdfa4');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-w * 0.25, -h * 0.25, w * 1.5, horizonY + h * 0.26);

  // Night stars
  if (isNight) {
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197) % 1000) / 1000 * w;
      const sy = ((i * 313) % 1000) / 1000 * (horizonY * 0.85);
      const r = (i % 3 === 0 ? 1.6 : 0.9) * (0.7 + 0.3 * Math.sin(s.elapsed * 2 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun / Moon bloom on upper right above Himalayan peaks
  const sunX = w * 0.84;
  const sunY = h * (isDay ? 0.16 : 0.25);
  const sunGlow = ctx.createRadialGradient(sunX, sunY, w * 0.01, sunX, sunY, w * 0.26);
  if (isNight) {
    sunGlow.addColorStop(0, 'rgba(232,240,255,0.95)');
    sunGlow.addColorStop(0.15, 'rgba(180,205,255,0.28)');
    sunGlow.addColorStop(1, 'rgba(180,205,255,0)');
  } else {
    sunGlow.addColorStop(0, 'rgba(255,252,235,0.96)');
    sunGlow.addColorStop(0.18, 'rgba(255,222,150,0.58)');
    sunGlow.addColorStop(0.55, 'rgba(248,175,98,0.22)');
    sunGlow.addColorStop(1, 'rgba(248,175,98,0)');
  }
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - w * 0.3, -h * 0.1, w * 0.6, h * 0.65);

  // Soft painted clouds
  ctx.fillStyle = isNight
    ? 'rgba(55,68,105,0.35)'
    : isDay
      ? 'rgba(255,255,255,0.68)'
      : 'rgba(255,230,196,0.42)';
  for (let i = 0; i < 6; i++) {
    const cx = (((i * 0.22 + s.elapsed * 0.0025) % 1.3) - 0.15) * w;
    const cy = h * (0.12 + (i % 3) * 0.085);
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * (0.11 + (i % 2) * 0.05), h * 0.028, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.06, cy + 4, w * 0.08, h * 0.02, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Snow-capped Himalayan Peaks (Right Horizon)
  const drawPeak = (px: number, pw: number, ph: number, body: string, snow: string) => {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(px - pw * 0.55, horizonY);
    ctx.lineTo(px, horizonY - ph);
    ctx.lineTo(px + pw * 0.58, horizonY);
    ctx.closePath();
    ctx.fill();
    // Sunlit snow cap
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(px, horizonY - ph);
    ctx.lineTo(px - pw * 0.18, horizonY - ph * 0.58);
    ctx.lineTo(px - pw * 0.06, horizonY - ph * 0.66);
    ctx.lineTo(px + pw * 0.04, horizonY - ph * 0.54);
    ctx.lineTo(px + pw * 0.22, horizonY - ph * 0.6);
    ctx.closePath();
    ctx.fill();
  };
  const mtnBody = isNight ? '#28334e' : isDay ? '#6d83a3' : '#b79f96';
  const mtnSnow = isNight ? '#9fb3d6' : isDay ? '#f8fafc' : '#fff0db';
  drawPeak(w * 0.89, w * 0.26, h * 0.3, mtnBody, mtnSnow);
  drawPeak(w * 0.99, w * 0.24, h * 0.26, isNight ? '#1f2840' : '#a88f86', mtnSnow);
  drawPeak(w * 0.79, w * 0.2, h * 0.19, isNight ? '#242e47' : '#c7ad9e', mtnSnow);

  // 3. Layered Glowing Indian Skyline (Left & Right)
  const drawSkyline = (towers: ReadonlyArray<readonly [number, number, number]>, seed: number) => {
    for (let i = 0; i < towers.length; i++) {
      const [tx, th, tw] = towers[i];
      const bx = tx * w;
      const bw = tw * w;
      const bh = th * h * 0.68;
      const by = horizonY - bh;
      const tGrad = ctx.createLinearGradient(bx, by, bx, horizonY);
      if (isNight) {
        tGrad.addColorStop(0, '#182038');
        tGrad.addColorStop(1, '#262f52');
      } else if (isDay) {
        tGrad.addColorStop(0, '#6a89ab');
        tGrad.addColorStop(1, '#9ab2c9');
      } else {
        tGrad.addColorStop(0, '#5a6382');
        tGrad.addColorStop(1, '#8c7e8d');
      }
      ctx.fillStyle = tGrad;
      ctx.fillRect(bx, by, bw, bh);

      // Lit glowing window pixels
      if (!isDay) {
        const cols = Math.max(2, Math.floor(bw / 6));
        const rows = Math.max(3, Math.floor(bh / 7));
        for (let r = 1; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const hash = (i * 31 + r * 17 + c * 13 + seed) % 11;
            if (hash > (isNight ? 4 : 6)) {
              ctx.fillStyle =
                hash === 10
                  ? 'rgba(255,215,130,0.9)'
                  : hash === 9
                    ? 'rgba(130,210,255,0.75)'
                    : 'rgba(255,235,190,0.62)';
              ctx.fillRect(bx + 2 + c * 5.2, by + 3 + r * 6.2, 2.8, 2.6);
            }
          }
        }
      }
    }
  };
  drawSkyline(LEFT_TOWERS, 7);
  drawSkyline(RIGHT_TOWERS, 53);

  // 4. Shimmering Bay Water
  const bayBottom = h * 0.62;
  const waterGrad = ctx.createLinearGradient(0, horizonY, 0, bayBottom);
  if (isNight) {
    waterGrad.addColorStop(0, '#131d36');
    waterGrad.addColorStop(1, '#0b1224');
  } else if (isDay) {
    waterGrad.addColorStop(0, '#3899d6');
    waterGrad.addColorStop(1, '#186a9e');
  } else {
    waterGrad.addColorStop(0, '#e3b58d');
    waterGrad.addColorStop(0.55, '#c69878');
    waterGrad.addColorStop(1, '#8c695a');
  }
  ctx.fillStyle = waterGrad;
  ctx.fillRect(-w * 0.25, horizonY, w * 1.5, bayBottom - horizonY);

  // Animated water shimmer ripples
  ctx.fillStyle = isNight ? 'rgba(180,210,255,0.22)' : 'rgba(255,235,180,0.34)';
  for (let i = 0; i < 24; i++) {
    const ry = horizonY + 4 + (i / 24) * (bayBottom - horizonY - 12);
    const rw = w * (0.04 + (i % 5) * 0.025);
    const rx = ((i * 0.13 + Math.sin(s.elapsed * 0.7 + i) * 0.02) % 1.1 - 0.05) * w;
    ctx.fillRect(rx, ry, rw, 1.5);
  }

  // 5. Bandra-Worli Sea Link (Left Bay)
  const pylonX = w * 0.215;
  const pylonBaseY = h * 0.455;
  const pylonTopY = h * 0.205;
  const deckLeftY = h * 0.48;
  const deckMidY = h * 0.415;
  const deckRightY = h * 0.435;

  // Stay cable fan
  ctx.strokeStyle = isNight ? 'rgba(180,200,230,0.45)' : 'rgba(255,236,205,0.58)';
  ctx.lineWidth = 1.1;
  for (let k = 0; k < 10; k++) {
    const t = k / 9;
    const anchorY = pylonTopY + (pylonBaseY - pylonTopY) * (0.08 + t * 0.34);
    const lx = pylonX - w * (0.03 + t * 0.16);
    const ly = deckMidY + (deckLeftY - deckMidY) * ((pylonX - lx) / (w * 0.25));
    ctx.beginPath();
    ctx.moveTo(pylonX - 6, anchorY);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    const rx = pylonX + w * (0.03 + t * 0.13);
    const ry = deckMidY + (deckRightY - deckMidY) * ((rx - pylonX) / (w * 0.18));
    ctx.beginPath();
    ctx.moveTo(pylonX + 6, anchorY);
    ctx.lineTo(rx, ry);
    ctx.stroke();
  }

  // Bridge deck
  ctx.fillStyle = isNight ? '#1f263b' : '#4d464a';
  ctx.beginPath();
  ctx.moveTo(-w * 0.1, deckLeftY + 12);
  ctx.lineTo(pylonX, deckMidY);
  ctx.lineTo(w * 0.42, deckRightY);
  ctx.lineTo(w * 0.42, deckRightY + 9);
  ctx.lineTo(pylonX, deckMidY + 11);
  ctx.lineTo(-w * 0.1, deckLeftY + 26);
  ctx.closePath();
  ctx.fill();

  // Glowing traffic light trails moving along Sea Link
  for (let k = 0; k < 8; k++) {
    const u = ((k * 0.13 + s.elapsed * 0.045) % 1);
    const tx = -w * 0.05 + u * w * 0.45;
    const ty = u < 0.58
      ? deckLeftY + 14 + (deckMidY - deckLeftY - 12) * (u / 0.58)
      : deckMidY + 2 + (deckRightY - deckMidY) * ((u - 0.58) / 0.42);
    ctx.fillStyle = k % 2 === 0 ? 'rgba(255,220,145,0.88)' : 'rgba(248,113,113,0.85)';
    ctx.fillRect(tx, ty + (k % 2 === 0 ? 1 : 4), 16, 2);
  }

  // Twin A-frame Sea Link Pylons
  ctx.strokeStyle = isNight ? '#94a3b8' : '#e6d8cc';
  ctx.lineWidth = Math.max(4, w * 0.0055);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pylonX - w * 0.025, pylonBaseY);
  ctx.lineTo(pylonX - w * 0.009, pylonTopY);
  ctx.moveTo(pylonX + w * 0.025, pylonBaseY);
  ctx.lineTo(pylonX + w * 0.009, pylonTopY);
  ctx.moveTo(pylonX - w * 0.015, pylonTopY + (pylonBaseY - pylonTopY) * 0.35);
  ctx.lineTo(pylonX + w * 0.015, pylonTopY + (pylonBaseY - pylonTopY) * 0.35);
  ctx.stroke();

  // 6. Left Terrace Wing & Right Mughal Sandstone Domed Pavilion
  // Left heritage wing
  ctx.fillStyle = isNight ? '#242936' : '#584e4a';
  ctx.beginPath();
  ctx.moveTo(-w * 0.1, h * 0.5);
  ctx.lineTo(w * 0.15, h * 0.5);
  ctx.lineTo(w * 0.19, h * 0.54);
  ctx.lineTo(w * 0.19, h * 0.65);
  ctx.lineTo(-w * 0.1, h * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d6c5b2';
  ctx.fillRect(-w * 0.05, h * 0.5, w * 0.2, 4);

  // Right Mughal sandstone domed pavilion
  const pavX = w * 0.85;
  const pavY = h * 0.51;
  ctx.fillStyle = isNight ? '#2b242c' : '#6c4d41';
  ctx.beginPath();
  ctx.moveTo(pavX - w * 0.02, pavY + h * 0.02);
  ctx.lineTo(w * 1.12, pavY - h * 0.01);
  ctx.lineTo(w * 1.12, h * 0.69);
  ctx.lineTo(pavX - w * 0.02, h * 0.65);
  ctx.closePath();
  ctx.fill();
  // Mughal onion dome
  const domeX = w * 0.99;
  const domeY = pavY - h * 0.015;
  ctx.fillStyle = isNight ? '#3a3240' : '#967060';
  ctx.beginPath();
  ctx.arc(domeX, domeY, w * 0.05, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(domeX - w * 0.012, domeY - w * 0.044);
  ctx.lineTo(domeX, domeY - w * 0.072);
  ctx.lineTo(domeX + w * 0.012, domeY - w * 0.044);
  ctx.closePath();
  ctx.fill();
  // Glowing golden arches
  for (let a = 0; a < 3; a++) {
    const ax = w * (0.91 + a * 0.055);
    const ay = h * 0.575;
    const archGlow = ctx.createRadialGradient(ax, ay + 12, 2, ax, ay + 12, 26);
    archGlow.addColorStop(0, '#ffd88a');
    archGlow.addColorStop(0.6, '#d97706');
    archGlow.addColorStop(1, 'rgba(120,53,15,0.2)');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, 11, Math.PI, 0);
    ctx.lineTo(ax + 11, ay + 36);
    ctx.lineTo(ax - 11, ay + 36);
    ctx.closePath();
    ctx.fill();
  }

  // 7. Terracotta Cobblestone Forecourt
  const floorTopY = h * 0.585;
  const floorGrad = ctx.createLinearGradient(0, floorTopY, 0, h * 1.15);
  if (isNight) {
    floorGrad.addColorStop(0, '#252630');
    floorGrad.addColorStop(1, '#14151c');
  } else {
    floorGrad.addColorStop(0, '#968072');
    floorGrad.addColorStop(0.45, '#7e6656');
    floorGrad.addColorStop(1, '#584438');
  }
  ctx.fillStyle = floorGrad;
  ctx.fillRect(-w * 0.25, floorTopY, w * 1.5, h * 0.65);

  // Subtle perspective stone paving grid
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.05)' : 'rgba(42,26,18,0.24)';
  ctx.lineWidth = 1;
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * w * 0.045, floorTopY);
    ctx.lineTo(w * 0.5 + i * w * 0.14, h * 1.1);
    ctx.stroke();
  }
  for (let r = 1; r <= 10; r++) {
    const t = (r / 10) ** 1.55;
    const ry = floorTopY + t * (h * 0.48);
    ctx.beginPath();
    ctx.moveTo(-w * 0.1, ry);
    ctx.lineTo(w * 1.1, ry);
    ctx.stroke();
  }

  // 8. 3-Stepped Cream-Marble Dais with Warm Amber LED Under-Step Strips
  const drawStep = (padX: number, topY: number, botY: number, depth: number) => {
    const lx = w * (0.12 - padX);
    const rx = w * (0.88 + padX);
    const tlx = w * (0.21 - padX * 0.7);
    const trx = w * (0.79 + padX * 0.7);

    // Top deck face
    const topGrad = ctx.createLinearGradient(0, topY, 0, botY);
    if (isNight) {
      topGrad.addColorStop(0, '#3a404f');
      topGrad.addColorStop(1, '#262b36');
    } else {
      topGrad.addColorStop(0, '#d8d0c7');
      topGrad.addColorStop(1, '#b8aea5');
    }
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.moveTo(tlx, topY);
    ctx.lineTo(trx, topY);
    ctx.lineTo(rx, botY);
    ctx.lineTo(lx, botY);
    ctx.closePath();
    ctx.fill();

    // Front bevel riser
    ctx.fillStyle = isNight ? '#1b1f29' : '#4f4a49';
    ctx.fillRect(lx, botY, rx - lx, depth);

    // Glowing amber LED strip tucked under the step lip
    ctx.fillStyle = 'rgba(245, 184, 81, 0.88)';
    ctx.fillRect(lx + 4, botY + 1, rx - lx - 8, 2.2);
    ctx.fillStyle = 'rgba(245, 184, 81, 0.2)';
    ctx.fillRect(lx, botY + 2, rx - lx, 5);
  };
  drawStep(0.055, h * 0.625, h * 0.79, 10);
  drawStep(0.03, h * 0.61, h * 0.755, 10);
  drawStep(0.0, h * 0.595, h * 0.72, 11);

  // Subtle decorative inset frame on marble dais top
  ctx.strokeStyle = isNight ? 'rgba(245,184,81,0.28)' : 'rgba(130,90,68,0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.23, h * 0.608);
  ctx.lineTo(w * 0.77, h * 0.608);
  ctx.lineTo(w * 0.845, h * 0.706);
  ctx.lineTo(w * 0.155, h * 0.706);
  ctx.closePath();
  ctx.stroke();

  // 9. Animated Quatrefoil Turquoise Water Fountain (Front Center)
  const fx = w * 0.525;
  const fy = h * 0.885;
  const frx = w * 0.068;
  const fry = h * 0.044;
  // Stone rim
  ctx.fillStyle = isNight ? '#3d3e48' : '#8f7d70';
  ctx.beginPath();
  ctx.ellipse(fx, fy + 4, frx * 1.12, fry * 1.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isNight ? '#525461' : '#b7a697';
  ctx.beginPath();
  ctx.ellipse(fx, fy, frx * 1.08, fry * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  // Turquoise water basin
  const poolGrad = ctx.createRadialGradient(fx, fy - 4, 4, fx, fy, frx);
  poolGrad.addColorStop(0, '#5eead4');
  poolGrad.addColorStop(0.55, '#0ea5e9');
  poolGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 1, frx * 0.94, fry * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  // Animated concentric ripple
  const rip = (s.elapsed * 0.75) % 1;
  ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - rip) * 0.65})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 1, frx * (0.2 + rip * 0.7), fry * (0.2 + rip * 0.7), 0, 0, Math.PI * 2);
  ctx.stroke();
  // Sparkling rising water jets
  ctx.fillStyle = 'rgba(240, 249, 255, 0.88)';
  for (let d = 0; d < 28; d++) {
    const t = (s.elapsed * 1.35 + d / 28) % 1;
    const spread = ((d % 7) - 3) * (w * 0.0048) * t;
    const jetH = h * (0.11 + (d % 3) * 0.018);
    const dy = fy - 4 - 4 * t * (1 - t) * jetH;
    const dr = 1.6 + (1 - t) * 1.4;
    ctx.beginPath();
    ctx.arc(fx + spread, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10. Topiary trees (left wing + foreground framing)
  const drawTopiary = (tx: number, ty: number, r: number) => {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(tx, ty + r * 0.92, r * 0.75, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(tx - r * 0.3, ty - r * 0.3, r * 0.15, tx, ty, r);
    g.addColorStop(0, isNight ? '#243c29' : '#4d6f32');
    g.addColorStop(0.65, isNight ? '#16281a' : '#2e4a1e');
    g.addColorStop(1, '#101d0d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
  };
  drawTopiary(w * 0.045, h * 0.61, w * 0.032);
  drawTopiary(w * 0.138, h * 0.59, w * 0.028);
  drawTopiary(w * 0.22, h * 0.585, w * 0.026);

  // 11. Rotating Obsidian Turntable + Showcase Vehicle (Right of Dais)
  const vx = w * 0.7;
  const vy = h * 0.665;
  const trx = w * 0.118;
  const tryy = h * 0.042;
  // Base shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(vx, vy + 12, trx * 1.08, tryy * 1.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Turntable skirt
  ctx.fillStyle = '#181c24';
  ctx.beginPath();
  ctx.ellipse(vx, vy + 7, trx, tryy, 0, 0, Math.PI * 2);
  ctx.fill();
  // Animated rotating gold LED ring segments
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2 + s.elapsed * 0.35;
    const a1 = a0 + 0.36;
    if (Math.sin((a0 + a1) * 0.5) < -0.15) continue;
    ctx.strokeStyle = '#f5b851';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(vx, vy + 7, trx * 0.96, tryy * 0.96, 0, a0, a1);
    ctx.stroke();
  }
  // Glossy turntable deck
  const deckG = ctx.createRadialGradient(vx - 14, vy - 4, 8, vx, vy, trx);
  deckG.addColorStop(0, '#3a414d');
  deckG.addColorStop(0.6, '#1f242e');
  deckG.addColorStop(1, '#12151c');
  ctx.fillStyle = deckG;
  ctx.beginPath();
  ctx.ellipse(vx, vy, trx * 0.96, tryy * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,184,81,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Vehicle neon underglow
  const spec = VEHICLE_SPECS[s.vehicleKind] ?? VEHICLE_SPECS.pegassi;
  const paint = s.paintHex !== null ? s.paintHex : s.vehicleKind === 'pegassi' ? DEFAULT_LOBBY_PAINT_HEX : spec.primaryColor;
  if (s.neonOn) {
    const ng = ctx.createRadialGradient(vx, vy + 2, 10, vx, vy + 2, trx * 0.78);
    ng.addColorStop(0, 'rgba(245,184,81,0.42)');
    ng.addColorStop(1, 'rgba(245,184,81,0)');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.ellipse(vx, vy + 2, trx * 0.8, tryy * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw sleek 3/4 angled showcase vehicle
  drawShowcaseVehicle(ctx, vx, vy - 2, w * 0.16, s.vehicleKind, paint, s.spoilerOn, s.elapsed);

  // 12. Stylized Animated Jason (Left) & Lucia (Center-Left)
  const heroScale = Math.min(w, h) / 480;
  drawLobbyHero(ctx, w * 0.285, h * 0.705, heroScale, 'jason', s);
  drawLobbyHero(ctx, w * 0.39, h * 0.678, heroScale * 0.91, 'lucia', s);

  // Foreground framing topiaries at very bottom
  drawTopiary(w * 0.365, h * 0.99, w * 0.058);
  drawTopiary(w * 0.635, h * 0.975, w * 0.048);
  drawTopiary(w * 0.815, h * 0.835, w * 0.056);
  drawTopiary(w * 0.945, h * 0.765, w * 0.046);

  ctx.restore();

  // Overcast & Rain/Storm overlay (screen-space)
  if (isOvercast > 0) {
    ctx.fillStyle = `rgba(18, 28, 44, ${isOvercast * 0.36})`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(210, 232, 255, 0.42)';
    ctx.lineWidth = 1.2;
    const drops = s.weather === 'storm' ? 95 : 55;
    for (let i = 0; i < drops; i++) {
      const rx = ((i * 97 + s.elapsed * 240) % (w + 80)) - 40;
      const ry = ((i * 173 + s.elapsed * 780) % (h + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 18);
      ctx.stroke();
    }
  }
}

function drawShowcaseVehicle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  kind: VehicleKind,
  paintHex: number,
  spoilerOn: boolean,
  elapsed: number,
): void {
  const bob = Math.sin(elapsed * 2.2) * 1.1;
  ctx.save();
  ctx.translate(cx, cy + bob);
  // Subtle shadow under chassis
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.beginPath();
  ctx.ellipse(0, 4, len * 0.48, len * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyG = ctx.createLinearGradient(-len * 0.4, -len * 0.28, len * 0.4, len * 0.05);
  bodyG.addColorStop(0, shade(paintHex, 1.42));
  bodyG.addColorStop(0.42, hexCss(paintHex));
  bodyG.addColorStop(0.8, shade(paintHex, 0.56));
  bodyG.addColorStop(1, shade(paintHex, 0.35));

  const wheel = (wx: number, wy: number, r: number) => {
    ctx.fillStyle = '#07090d';
    ctx.beginPath();
    ctx.ellipse(wx, wy, r * 0.78, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.ellipse(wx, wy, r * 0.44, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  if (kind === 'bmx' || kind === 'bullet_350' || kind === 'superbike') {
    const r = len * 0.14;
    wheel(-len * 0.24, -r * 0.65, r);
    wheel(len * 0.24, -r * 0.65, r);
    ctx.strokeStyle = bodyG;
    ctx.lineWidth = kind === 'bmx' ? 4 : 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.24, -r * 0.65);
    ctx.lineTo(-len * 0.08, -len * 0.24);
    ctx.lineTo(len * 0.14, -len * 0.24);
    ctx.lineTo(len * 0.24, -r * 0.65);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(len * 0.02, -len * 0.25, len * 0.1, len * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    if (kind !== 'bmx') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-len * 0.23, -len * 0.24, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (kind === 'rickshaw') {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.roundRect(-len * 0.34, -len * 0.2, len * 0.68, len * 0.18, 6);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-len * 0.3, -len * 0.2);
    ctx.lineTo(-len * 0.22, -len * 0.42);
    ctx.lineTo(len * 0.22, -len * 0.42);
    ctx.lineTo(len * 0.32, -len * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(-len * 0.24, -len * 0.36, len * 0.15, len * 0.14);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-len * 0.04, -len * 0.36, len * 0.24, len * 0.15);
    wheel(-len * 0.22, -len * 0.04, len * 0.09);
    wheel(len * 0.22, -len * 0.04, len * 0.09);
    ctx.restore();
    return;
  }

  const isSuv = kind === 'thar_4x4' || kind === 'truck';
  if (isSuv) {
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.roundRect(-len * 0.44, -len * 0.34, len * 0.88, len * 0.3, 6);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-len * 0.38, -len * 0.3, len * 0.28, len * 0.13);
    ctx.fillRect(-len * 0.05, -len * 0.3, len * 0.32, len * 0.13);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-len * 0.42, -len * 0.15, len * 0.032, 0, Math.PI * 2);
    ctx.fill();
    wheel(-len * 0.26, -len * 0.04, len * 0.105);
    wheel(len * 0.27, -len * 0.04, len * 0.105);
    ctx.restore();
    return;
  }

  // Flagship 3/4 angled front-left sleek supercar (Pegassi Infernus VI / Cheetah / Cabrio)
  if (spoilerOn) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(len * 0.32, -len * 0.28, 4, len * 0.11);
    ctx.fillRect(len * 0.24, -len * 0.3, len * 0.2, 4.5);
  }

  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, -len * 0.04); // front splitter left
  ctx.lineTo(-len * 0.46, -len * 0.15); // nose tip
  ctx.lineTo(-len * 0.18, -len * 0.24); // hood crest
  ctx.lineTo(len * 0.02, -len * 0.33); // windshield top
  ctx.lineTo(len * 0.28, -len * 0.31); // roof rear
  ctx.lineTo(len * 0.46, -len * 0.19); // engine deck
  ctx.lineTo(len * 0.48, -len * 0.04); // rear bumper
  ctx.lineTo(len * 0.22, -len * 0.01);
  ctx.lineTo(-len * 0.24, 0);
  ctx.closePath();
  ctx.fill();

  // Sharp metallic highlight along front hood & side shoulder
  ctx.strokeStyle = 'rgba(255,244,225,0.62)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, -len * 0.14);
  ctx.lineTo(-len * 0.08, -len * 0.2);
  ctx.lineTo(len * 0.42, -len * 0.17);
  ctx.stroke();

  // Tinted windshield & side glass
  if (kind !== 'convertible') {
    const glassG = ctx.createLinearGradient(-len * 0.1, -len * 0.32, len * 0.22, -len * 0.18);
    glassG.addColorStop(0, '#334155');
    glassG.addColorStop(0.5, '#0f172a');
    glassG.addColorStop(1, '#1e293b');
    ctx.fillStyle = glassG;
    ctx.beginPath();
    ctx.moveTo(-len * 0.14, -len * 0.21);
    ctx.lineTo(len * 0.02, -len * 0.31);
    ctx.lineTo(len * 0.18, -len * 0.3);
    ctx.lineTo(len * 0.04, -len * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(len * 0.06, -len * 0.2);
    ctx.lineTo(len * 0.19, -len * 0.29);
    ctx.lineTo(len * 0.29, -len * 0.28);
    ctx.lineTo(len * 0.22, -len * 0.19);
    ctx.closePath();
    ctx.fill();
  }

  // Front grille & glowing headlights
  ctx.fillStyle = '#090b0f';
  ctx.beginPath();
  ctx.roundRect(-len * 0.42, -len * 0.08, len * 0.24, len * 0.055, 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, -len * 0.13);
  ctx.lineTo(-len * 0.36, -len * 0.14);
  ctx.lineTo(-len * 0.34, -len * 0.11);
  ctx.lineTo(-len * 0.43, -len * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -len * 0.13);
  ctx.lineTo(-len * 0.08, -len * 0.14);
  ctx.lineTo(-len * 0.07, -len * 0.11);
  ctx.lineTo(-len * 0.17, -len * 0.1);
  ctx.closePath();
  ctx.fill();

  // Rear wheel & front-right wheel visible in 3/4 view
  wheel(len * 0.04, -len * 0.045, len * 0.095);
  wheel(len * 0.34, -len * 0.06, len * 0.09);

  ctx.restore();
}

function drawLobbyHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  feetY: number,
  sc: number,
  pid: ProtagonistId,
  s: Lobby2DState,
): void {
  const isJ = pid === 'jason';
  const outfit = s.activeOutfit[pid];
  const pal = OUTFIT_CSS[pid][outfit];
  const hair = HAIR_CSS[pid][s.activeHair[pid]];
  const skin = isJ ? '#d49e77' : '#d8a682';
  const isWarrior = outfit === 'warrior';
  const isPower = s.activeEmote === 'power' && s.emoteTarget === pid && s.emoteElapsed < 2.6;
  const breath = Math.sin(s.elapsed * 2.1 + (isJ ? 0 : 1.5)) * 1.4;
  const crouch = isPower && !isJ ? 18 : 0;

  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(sc, sc);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Power Aura VFX behind hero (Lucia purple shadow burst / Jason golden fire-ember aura)
  if (isPower) {
    const p = s.emoteElapsed / 2.6;
    const fade = Math.sin(Math.min(1, p) * Math.PI);
    const auraR = 44 + Math.sin(s.elapsed * 18) * 8 + p * 26;
    const g = ctx.createRadialGradient(0, -68 + crouch, 6, 0, -68 + crouch, auraR);
    if (isJ) {
      g.addColorStop(0, `rgba(255,245,180,${fade * 0.85})`);
      g.addColorStop(0.5, `rgba(245,158,11,${fade * 0.55})`);
      g.addColorStop(1, 'rgba(245,158,11,0)');
    } else {
      g.addColorStop(0, `rgba(243,232,255,${fade * 0.9})`);
      g.addColorStop(0.5, `rgba(168,85,247,${fade * 0.62})`);
      g.addColorStop(1, 'rgba(126,34,206,0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -68 + crouch, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting sparks
    ctx.fillStyle = isJ ? '#fde047' : '#e9d5ff';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + s.elapsed * 6.5;
      const rr = 28 + ((i * 11) % 34);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rr, -70 + crouch + Math.sin(a) * rr * 0.72, 2.5 * fade, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.translate(0, crouch);

  // Legs
  const stance = isJ ? 11 : 10;
  ctx.fillStyle = pal.pants;
  ctx.beginPath();
  ctx.roundRect(-stance - 6, -62, 13, 55 - crouch * 0.4, 4);
  ctx.roundRect(stance - 7, -62, 13, 55 - crouch * 0.4, 4);
  ctx.fill();
  // Tactical knee pads / warrior thigh straps
  if (!isJ || isWarrior) {
    ctx.fillStyle = '#14171d';
    ctx.fillRect(-stance - 5, -36, 11, 7);
    ctx.fillRect(stance - 6, -36, 11, 7);
  }
  // Boots / sneakers
  ctx.fillStyle = pal.boots;
  ctx.beginPath();
  ctx.roundRect(-stance - 7, -11, 15, 11, 3);
  ctx.roundRect(stance - 7, -11, 15, 11, 3);
  ctx.fill();
  if (!isJ && isWarrior) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-stance - 7, -3, 15, 3);
    ctx.fillRect(stance - 7, -3, 15, 3);
  }

  // Waist belt with silver buckle
  ctx.fillStyle = '#12141a';
  ctx.fillRect(-15, -66 + breath * 0.3, 30, 5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-4, -66 + breath * 0.3, 8, 5);

  // Torso
  const torsoW = isJ ? (isWarrior ? 22 : 19) : 14;
  ctx.fillStyle = pal.top;
  ctx.beginPath();
  ctx.moveTo(-torsoW, -108 + breath);
  ctx.lineTo(torsoW, -108 + breath);
  ctx.lineTo(isJ ? 14 : 11, -66 + breath * 0.3);
  ctx.lineTo(isJ ? -14 : -11, -66 + breath * 0.3);
  ctx.closePath();
  ctx.fill();

  if (isJ) {
    if (isWarrior) {
      // Sculpted shirtless 6-pack abs & pec line shading
      ctx.fillStyle = 'rgba(107, 62, 38, 0.48)';
      ctx.fillRect(-12, -98 + breath, 10, 8);
      ctx.fillRect(2, -98 + breath, 10, 8);
      for (let r = 0; r < 3; r++) {
        ctx.fillRect(-7, -86 + r * 6 + breath * 0.6, 5.5, 4);
        ctx.fillRect(1.5, -86 + r * 6 + breath * 0.6, 5.5, 4);
      }
    } else if (outfit === 'vice') {
      // White inner tee V-cut inside black leather biker jacket
      ctx.fillStyle = pal.inner;
      ctx.beginPath();
      ctx.moveTo(-7, -108 + breath);
      ctx.lineTo(7, -108 + breath);
      ctx.lineTo(5, -66 + breath * 0.3);
      ctx.lineTo(-5, -66 + breath * 0.3);
      ctx.closePath();
      ctx.fill();
      // Jacket lapels
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13, -106 + breath);
      ctx.lineTo(-6, -88 + breath);
      ctx.moveTo(13, -106 + breath);
      ctx.lineTo(6, -88 + breath);
      ctx.stroke();
    }
  } else {
    // Lucia bare midriff below cropped tactical tank
    if (outfit === 'vice' || outfit === 'warrior') {
      ctx.fillStyle = skin;
      ctx.fillRect(-10, -78 + breath * 0.5, 20, 12);
    }
    // Gold chest emblem accent
    if (outfit === 'warrior' || outfit === 'vice') {
      ctx.fillStyle = '#f5b851';
      ctx.fillRect(-4, -96 + breath, 8, 2.5);
    }
  }

  // Arms & Iconic Poses
  ctx.lineCap = 'round';
  const sleeveColor = isJ && !isWarrior ? pal.top : skin;
  if (isJ) {
    // Left arm (viewer's right): strong ready fist down-side
    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = isWarrior ? 10 : 9;
    ctx.beginPath();
    ctx.moveTo(torsoW - 1, -103 + breath);
    ctx.lineTo(torsoW + 7, -80 + breath);
    ctx.lineTo(torsoW + 5, -58 + breath);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(torsoW + 5, -56 + breath, 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Right arm (viewer's left): heroic raised fist
    ctx.strokeStyle = sleeveColor;
    ctx.beginPath();
    ctx.moveTo(-torsoW + 1, -103 + breath);
    ctx.lineTo(-torsoW - 11, -86 + breath);
    ctx.lineTo(-torsoW - 7, -108 + breath);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-torsoW - 7, -110 + breath, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Lucia confident arms-crossed stance
    ctx.strokeStyle = skin;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-torsoW, -103 + breath);
    ctx.lineTo(-torsoW - 6, -88 + breath);
    ctx.lineTo(10, -87 + breath);
    ctx.moveTo(torsoW, -103 + breath);
    ctx.lineTo(torsoW + 6, -88 + breath);
    ctx.lineTo(-10, -85 + breath);
    ctx.stroke();
  }

  // Neck & Head
  ctx.fillStyle = skin;
  ctx.fillRect(-4.5, -115 + breath, 9, 8);
  ctx.beginPath();
  ctx.ellipse(0, -124 + breath, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = hair;
  if (isJ) {
    ctx.beginPath();
    ctx.ellipse(0, -132 + breath, 10.5, 6.5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-10, -133 + breath, 20, 4);
  } else {
    // High ponytail
    ctx.beginPath();
    ctx.ellipse(0, -131 + breath, 11, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -136 + breath, 5, 9, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beard (Jason)
  if (isJ && s.beardStyle.jason !== 'none') {
    ctx.fillStyle = hair;
    ctx.globalAlpha = s.beardStyle.jason === 'stubble' ? 0.58 : 0.92;
    ctx.beginPath();
    ctx.arc(0, -120 + breath, 8.8, 0.15, Math.PI - 0.15);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Mask or Sunglasses
  if (s.maskOn[pid]) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, -123 + breath, 10.2, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-6, -126 + breath, 4, 2);
    ctx.fillRect(2, -126 + breath, 4, 2);
  } else if (s.sunglassesOn[pid]) {
    ctx.fillStyle = '#090b0f';
    ctx.fillRect(-7.5, -126.5 + breath, 6, 3.8);
    ctx.fillRect(1.5, -126.5 + breath, 6, 3.8);
    ctx.fillRect(-1.5, -125.5 + breath, 3, 1.4);
  } else {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-5, -125 + breath, 2.5, 1.8);
    ctx.fillRect(2.5, -125 + breath, 2.5, 1.8);
  }

  // Subtle golden selection ring under active hero when in Hero preset
  if (s.preset === 'hero' && s.selected === pid) {
    ctx.strokeStyle = 'rgba(245,184,81,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
