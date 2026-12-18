import { VEHICLE_SPECS } from './data';
import { DEFAULT_LOBBY_PAINT_HEX } from './starterData';

function hexToCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

function shadeHex(hex: number, factor: number): string {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

/**
 * Generates crisp procedural 2D Canvas thumbnails for vehicles and weapons in 2D mode
 * (zero WebGL calls).
 */
export function render2dItemIcons(): Record<string, string> {
  if (typeof document === 'undefined') return {};
  const icons: Record<string, string> = {};
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return icons;

  const drawWheel = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  };

  for (const [kind, spec] of Object.entries(VEHICLE_SPECS)) {
    ctx.clearRect(0, 0, 96, 64);
    const primary = kind === 'pegassi' ? DEFAULT_LOBBY_PAINT_HEX : spec.primaryColor;
    const accent = spec.accentColor;

    // Soft ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(48, 50, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createLinearGradient(0, 16, 0, 48);
    grad.addColorStop(0, shadeHex(primary, 1.32));
    grad.addColorStop(0.55, hexToCss(primary));
    grad.addColorStop(1, shadeHex(primary, 0.58));

    if (kind === 'bmx' || kind === 'bike' || kind === 'superbike' || kind === 'bullet_350' || kind === 'pizza_boy') {
      drawWheel(26, 44, 10);
      drawWheel(70, 44, 10);
      ctx.strokeStyle = grad;
      ctx.lineWidth = kind === 'bmx' ? 3.2 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(26, 44);
      ctx.lineTo(44, 30);
      ctx.lineTo(62, 30);
      ctx.lineTo(70, 44);
      ctx.stroke();
      ctx.fillStyle = hexToCss(accent);
      ctx.beginPath();
      ctx.ellipse(44, 29, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (kind !== 'bmx') {
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(50, 24, 14, 10, 4);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(69, 28, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (kind === 'pizza_boy') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(22, 18, 13, 12);
      }
    } else if (kind === 'rickshaw') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.roundRect(22, 30, 50, 15, 5);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(25, 30);
      ctx.lineTo(31, 14);
      ctx.lineTo(61, 14);
      ctx.lineTo(68, 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(54, 18, 10, 10);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(32, 18, 17, 11);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(73, 35, 3, 0, Math.PI * 2);
      ctx.fill();
      drawWheel(30, 46, 7.5);
      drawWheel(65, 46, 7.5);
    } else if (kind === 'helicopter') {
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(54, 34, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(18, 31, 24, 5);
      ctx.fillStyle = hexToCss(accent);
      ctx.beginPath();
      ctx.arc(61, 32, 8, -0.9, 0.9);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(20, 18);
      ctx.lineTo(86, 18);
      ctx.moveTo(54, 18);
      ctx.lineTo(54, 24);
      ctx.moveTo(18, 25);
      ctx.lineTo(18, 41);
      ctx.moveTo(40, 48);
      ctx.lineTo(70, 48);
      ctx.stroke();
    } else if (kind === 'fighter_jet' || kind === 'seaplane') {
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(12, 34);
      ctx.lineTo(78, 29);
      ctx.lineTo(88, 34);
      ctx.lineTo(78, 39);
      ctx.lineTo(14, 39);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hexToCss(accent);
      ctx.beginPath();
      ctx.moveTo(16, 33);
      ctx.lineTo(24, 16);
      ctx.lineTo(32, 33);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(66, 30, 8, 3.5, 0, Math.PI, 0);
      ctx.fill();
    } else if (kind === 'boat' || kind === 'jetski' || kind === 'airboat' || kind === 'submarine') {
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(14, 34);
      ctx.lineTo(84, 34);
      ctx.lineTo(72, 46);
      ctx.lineTo(20, 46);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hexToCss(accent);
      ctx.fillRect(34, 24, 24, 10);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 48);
      ctx.quadraticCurveTo(48, 44, 86, 48);
      ctx.stroke();
    } else if (kind === 'rhino') {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(14, 36, 68, 13, 6);
      ctx.fill();
      ctx.fillStyle = grad;
      ctx.fillRect(18, 28, 58, 10);
      ctx.beginPath();
      ctx.roundRect(30, 18, 28, 12, 4);
      ctx.fill();
      ctx.fillRect(56, 21, 28, 4);
    } else if (kind === 'thar_4x4' || kind === 'truck' || kind === 'desi_truck' || kind === 'monster_truck' || kind === 'firetruck' || kind === 'ambulance' || kind === 'double_decker') {
      const tall = kind === 'double_decker' ? 10 : 18;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(14, tall, 66, 46 - tall, 5);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(56, tall + 4, 16, 10);
      if (kind === 'desi_truck' || kind === 'double_decker') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(14, 34, 66, 4);
      }
      if (kind === 'ambulance') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(30, 26, 12, 4);
        ctx.fillRect(34, 22, 4, 12);
      }
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(78, 33, 4, 5);
      const wr = kind === 'monster_truck' ? 11 : 8;
      drawWheel(28, 46, wr);
      drawWheel(66, 46, wr);
    } else {
      // Sleek supercar / coupe / sedan / patrol / kaali_peeli
      const isSupercar = kind === 'pegassi' || kind === 'cheetah' || kind === 'convertible';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(10, 40);
      ctx.lineTo(14, isSupercar ? 30 : 28);
      ctx.lineTo(30, isSupercar ? 21 : 19);
      ctx.lineTo(58, isSupercar ? 21 : 19);
      ctx.lineTo(74, 30);
      ctx.lineTo(86, 35);
      ctx.lineTo(86, 43);
      ctx.lineTo(10, 43);
      ctx.closePath();
      ctx.fill();

      // Cabin glass
      if (kind !== 'convertible') {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(33, 29);
        ctx.lineTo(38, 22);
        ctx.lineTo(56, 22);
        ctx.lineTo(66, 29);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(41, 23);
        ctx.lineTo(50, 23);
        ctx.lineTo(46, 28);
        ctx.lineTo(38, 28);
        ctx.closePath();
        ctx.fill();
      }
      if (kind === 'kaali_peeli') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(31, 18, 27, 4);
      }
      if (kind === 'patrol' || kind === 'scorpio_police') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(42, 16, 6, 3);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(48, 16, 6, 3);
      }
      // Subtle chrome highlight along beltline
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, 33);
      ctx.lineTo(78, 34);
      ctx.stroke();
      // Headlight & taillight
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(82, 35, 4, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(10, 34, 4, 3);
      drawWheel(26, 44, 7.5);
      drawWheel(69, 44, 7.5);
    }

    icons[`veh_${kind}`] = canvas.toDataURL('image/png');
  }

  return icons;
}
