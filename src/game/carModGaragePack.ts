import * as THREE from 'three';

export type ExhaustToneId = 'stock' | 'sport_v8' | 'hyper' | 'pataka';
export type PlateStyleId = 'private' | 'taxi' | 'ev' | 'vip_gold' | 'army';
export type LiveryId =
  | 'none'
  | 'twin_stripes'
  | 'tricolor'
  | 'carbon_hood'
  | 'neon_side'
  | 'royal_tiger'
  | 'gold_bullion'
  | 'police_spec';

export interface CarModConfig {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: 'stock' | 'chrome' | 'gold' | 'matte_black';
  exhaustFlameHex: number;
  exhaustTone: ExhaustToneId;
  rideHeightOffset: number;
  plateText: string;
  plateStyle: PlateStyleId;
  livery: LiveryId;
}

export interface SyncedCarMod {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: CarModConfig['rimFinish'];
  rideHeightOffset: number;
  plateText?: string;
  plateStyle?: PlateStyleId;
  livery?: LiveryId;
}

export const MOD_PAINT_PRESETS: Array<{ label: string; hex: number }> = [
  { label: 'Obsidian', hex: 0x111827 },
  { label: 'Saffron', hex: 0xf97316 },
  { label: 'Vice Cyan', hex: 0x06b6d4 },
  { label: 'Crimson', hex: 0xe11d48 },
  { label: 'Royal Gold', hex: 0xfacc15 },
  { label: 'Emerald', hex: 0x10b981 },
  { label: 'Pearl White', hex: 0xf1f5f9 },
  { label: 'Violet', hex: 0x8b5cf6 },
];

export const MOD_UNDERGLOW_PRESETS: Array<{ label: string; hex: number | null }> = [
  { label: 'Off', hex: null },
  { label: 'Cyan', hex: 0x22d3ee },
  { label: 'Rose', hex: 0xf43f5e },
  { label: 'Gold', hex: 0xfacc15 },
  { label: 'Green', hex: 0x10b981 },
  { label: 'Violet', hex: 0xa855f7 },
];

export const MOD_RIM_PRESETS: Array<{ id: CarModConfig['rimFinish']; label: string }> = [
  { id: 'stock', label: 'Stock' },
  { id: 'chrome', label: 'Chrome' },
  { id: 'gold', label: '24K Gold' },
  { id: 'matte_black', label: 'Stealth' },
];

export const MOD_FLAME_PRESETS: Array<{ label: string; hex: number }> = [
  { label: 'Blue', hex: 0x38bdf8 },
  { label: 'Orange', hex: 0xf97316 },
  { label: 'Pink', hex: 0xf43f5e },
  { label: 'Lime', hex: 0x4ade80 },
];

export const MOD_EXHAUST_PRESETS: Array<{ id: ExhaustToneId; label: string }> = [
  { id: 'stock', label: 'Stock' },
  { id: 'sport_v8', label: 'Sport V8' },
  { id: 'hyper', label: 'Hyper' },
  { id: 'pataka', label: 'Pataka' },
];

export const MOD_PLATE_STYLES: Array<{ id: PlateStyleId; label: string; bg: string; fg: string }> = [
  { id: 'private', label: 'White', bg: '#f8fafc', fg: '#0f172a' },
  { id: 'taxi', label: 'Yellow', bg: '#facc15', fg: '#0f172a' },
  { id: 'ev', label: 'EV Green', bg: '#15803d', fg: '#f8fafc' },
  { id: 'vip_gold', label: 'VIP Gold', bg: '#18181b', fg: '#fde047' },
  { id: 'army', label: 'Army', bg: '#111827', fg: '#f8fafc' },
];

export const MOD_LIVERY_PRESETS: Array<{ id: LiveryId; label: string }> = [
  { id: 'none', label: 'Clean' },
  { id: 'twin_stripes', label: 'Twin' },
  { id: 'tricolor', label: 'Tricolor' },
  { id: 'carbon_hood', label: 'Carbon' },
  { id: 'neon_side', label: 'Neon' },
  { id: 'royal_tiger', label: 'Tiger' },
  { id: 'gold_bullion', label: '24K Gold' },
  { id: 'police_spec', label: 'Police' },
];

const STORAGE_KEY = 'bharat_vi_car_mods_v1';

const DEFAULT_MOD: CarModConfig = {
  paintHex: null,
  underglowHex: null,
  rimFinish: 'stock',
  exhaustFlameHex: 0x38bdf8,
  exhaustTone: 'stock',
  rideHeightOffset: 0,
  plateText: 'DL 01 VI 0001',
  plateStyle: 'private',
  livery: 'none',
};

function sanitizePlateText(raw: string | undefined): string {
  const cleaned = String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 14)
    .trim();
  return cleaned || 'DL 01 VI 0001';
}

function drawPlateTexture(text: string, style: PlateStyleId): THREE.CanvasTexture {
  const pal = MOD_PLATE_STYLES.find((s) => s.id === style) ?? MOD_PLATE_STYLES[0];
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 34, 64);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IND', 17, 42);
    ctx.strokeStyle = style === 'vip_gold' ? '#facc15' : '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 60);
    ctx.fillStyle = pal.fg;
    ctx.font = 'bold 26px monospace';
    ctx.fillText(sanitizePlateText(text), 144, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getVehicleChassisMetrics(vehicleGroup: THREE.Object3D): {
  width: number;
  length: number;
  height: number;
  minY: number;
} {
  const cached = vehicleGroup.userData.carModMetrics as
    | { width: number; length: number; height: number; minY: number }
    | undefined;
  if (cached) return cached;
  // Measure only base vehicle geometry (exclude any previous mod overlays)
  const box = new THREE.Box3();
  vehicleGroup.updateMatrixWorld(true);
  const inv = vehicleGroup.matrixWorld.clone().invert();
  const tmpBox = new THREE.Box3();
  vehicleGroup.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry) return;
    if (
      o.name.startsWith('CarMod') ||
      o.parent?.name === 'CarModUnderglow' ||
      o.parent?.name === 'CarModPlates' ||
      o.parent?.name === 'CarModLivery'
    ) {
      return;
    }
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    if (!o.geometry.boundingBox) return;
    tmpBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
    box.union(tmpBox);
  });
  const size = new THREE.Vector3();
  box.getSize(size);
  const metrics = {
    width: Math.max(1.2, Math.min(2.6, size.x || 1.9)),
    length: Math.max(2.6, Math.min(6.0, size.z || 4.2)),
    height: Math.max(1.0, Math.min(2.6, size.y || 1.4)),
    minY: Number.isFinite(box.min.y) ? box.min.y : 0,
  };
  vehicleGroup.userData.carModMetrics = metrics;
  return metrics;
}

function applyPlatesAndLivery(
  vehicleGroup: THREE.Object3D,
  plateText: string,
  plateStyle: PlateStyleId,
  livery: LiveryId,
): void {
  const metrics = getVehicleChassisMetrics(vehicleGroup);
  const safeText = sanitizePlateText(plateText);
  const plateKey = `${safeText}|${plateStyle}`;

  let platesGrp = vehicleGroup.getObjectByName('CarModPlates') as THREE.Group | undefined;
  if (!platesGrp) {
    platesGrp = new THREE.Group();
    platesGrp.name = 'CarModPlates';
    const plateW = Math.min(0.68, metrics.width * 0.34);
    const plateH = plateW * 0.26;
    const mat = new THREE.MeshBasicMaterial({ map: drawPlateTexture(safeText, plateStyle) });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 });
    const geo = new THREE.BoxGeometry(plateW, plateH, 0.024);
    const mats = [frameMat, frameMat, frameMat, frameMat, mat, frameMat];
    const front = new THREE.Mesh(geo, mats);
    front.name = 'CarModPlateFront';
    front.position.set(0, metrics.minY + 0.44, metrics.length * 0.505);
    const rear = new THREE.Mesh(geo, mats);
    rear.name = 'CarModPlateRear';
    rear.position.set(0, metrics.minY + 0.52, -metrics.length * 0.505);
    rear.rotation.y = Math.PI;
    platesGrp.userData.mat = mat;
    platesGrp.userData.key = plateKey;
    platesGrp.add(front, rear);
    vehicleGroup.add(platesGrp);
  } else if (platesGrp.userData.key !== plateKey) {
    const mat = platesGrp.userData.mat as THREE.MeshBasicMaterial | undefined;
    if (mat) {
      mat.map?.dispose();
      mat.map = drawPlateTexture(safeText, plateStyle);
      mat.needsUpdate = true;
    }
    platesGrp.userData.key = plateKey;
  }

  let liveryGrp = vehicleGroup.getObjectByName('CarModLivery') as THREE.Group | undefined;
  if (liveryGrp && liveryGrp.userData.livery !== livery) {
    liveryGrp.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry?.dispose();
        (o.material as THREE.Material)?.dispose();
      }
    });
    vehicleGroup.remove(liveryGrp);
    liveryGrp = undefined;
  }
  if (livery !== 'none' && !liveryGrp) {
    liveryGrp = new THREE.Group();
    liveryGrp.name = 'CarModLivery';
    liveryGrp.userData.livery = livery;
    const hoodY = metrics.minY + metrics.height * 0.72;
    const roofY = metrics.minY + metrics.height * 0.99;
    const len = metrics.length * 0.74;
    if (livery === 'twin_stripes') {
      const m = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.1 });
      const g = new THREE.BoxGeometry(0.16, 0.02, len);
      const sL = new THREE.Mesh(g, m);
      sL.position.set(-0.14, roofY, -0.05);
      const sR = new THREE.Mesh(g, m);
      sR.position.set(0.14, roofY, -0.05);
      const hL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, metrics.length * 0.34), m);
      hL.position.set(-0.14, hoodY, metrics.length * 0.3);
      const hR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, metrics.length * 0.34), m);
      hR.position.set(0.14, hoodY, metrics.length * 0.3);
      liveryGrp.add(sL, sR, hL, hR);
    } else if (livery === 'tricolor') {
      const colors = [0xff9933, 0xffffff, 0x138808];
      const g = new THREE.BoxGeometry(0.14, 0.022, len);
      const hg = new THREE.BoxGeometry(0.14, 0.022, metrics.length * 0.34);
      colors.forEach((hex, idx) => {
        const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.26, metalness: 0.15 });
        const off = (idx - 1) * 0.15;
        const r = new THREE.Mesh(g, m);
        r.position.set(off, roofY, -0.05);
        const h = new THREE.Mesh(hg, m);
        h.position.set(off, hoodY, metrics.length * 0.3);
        liveryGrp!.add(r, h);
      });
    } else if (livery === 'carbon_hood') {
      const m = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.45 });
      const hood = new THREE.Mesh(new THREE.BoxGeometry(metrics.width * 0.72, 0.03, metrics.length * 0.36), m);
      hood.position.set(0, hoodY + 0.01, metrics.length * 0.29);
      liveryGrp.add(hood);
    } else if (livery === 'neon_side') {
      const m = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      const sg = new THREE.BoxGeometry(0.03, 0.06, metrics.length * 0.68);
      const l = new THREE.Mesh(sg, m);
      l.position.set(-metrics.width * 0.48, metrics.minY + 0.62, 0);
      const r = new THREE.Mesh(sg, m);
      r.position.set(metrics.width * 0.48, metrics.minY + 0.62, 0);
      liveryGrp.add(l, r);
    } else if (livery === 'royal_tiger') {
      const saffron = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.28, metalness: 0.22 });
      const stripe = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.2 });
      const hood = new THREE.Mesh(new THREE.BoxGeometry(metrics.width * 0.56, 0.025, metrics.length * 0.35), saffron);
      hood.position.set(0, hoodY + 0.01, metrics.length * 0.28);
      liveryGrp.add(hood);
      for (let idx = -2; idx <= 2; idx++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(metrics.width * 0.58, 0.028, 0.08), stripe);
        bar.position.set(0, hoodY + 0.014, metrics.length * 0.28 + idx * 0.19);
        bar.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.16;
        liveryGrp.add(bar);
      }
      const sideG = new THREE.BoxGeometry(0.028, 0.14, metrics.length * 0.62);
      const sl = new THREE.Mesh(sideG, saffron);
      sl.position.set(-metrics.width * 0.485, metrics.minY + 0.64, 0);
      const sr = new THREE.Mesh(sideG, saffron);
      sr.position.set(metrics.width * 0.485, metrics.minY + 0.64, 0);
      liveryGrp.add(sl, sr);
    } else if (livery === 'gold_bullion') {
      const gold = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.18,
        metalness: 0.92,
        emissive: 0x92400e,
        emissiveIntensity: 0.18,
      });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, len), gold);
      strip.position.set(0, roofY, -0.04);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, metrics.length * 0.34), gold);
      hood.position.set(0, hoodY + 0.01, metrics.length * 0.3);
      const sideG = new THREE.BoxGeometry(0.03, 0.07, metrics.length * 0.72);
      const sl = new THREE.Mesh(sideG, gold);
      sl.position.set(-metrics.width * 0.485, metrics.minY + 0.56, 0);
      const sr = new THREE.Mesh(sideG, gold);
      sr.position.set(metrics.width * 0.485, metrics.minY + 0.56, 0);
      liveryGrp.add(strip, hood, sl, sr);
    } else if (livery === 'police_spec') {
      const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.15 });
      const blue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.35 });
      const redBar = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const blueBar = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
      const doorG = new THREE.BoxGeometry(0.03, 0.34, metrics.length * 0.42);
      const dl = new THREE.Mesh(doorG, white);
      dl.position.set(-metrics.width * 0.488, metrics.minY + 0.68, 0);
      const dr = new THREE.Mesh(doorG, white);
      dr.position.set(metrics.width * 0.488, metrics.minY + 0.68, 0);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, metrics.length * 0.33), blue);
      hood.position.set(0, hoodY + 0.01, metrics.length * 0.3);
      const beaconL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.18), redBar);
      beaconL.position.set(-0.18, roofY + 0.05, -0.04);
      const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.18), blueBar);
      beaconR.position.set(0.18, roofY + 0.05, -0.04);
      liveryGrp.add(dl, dr, hood, beaconL, beaconR);
    }
    vehicleGroup.add(liveryGrp);
  }
}

export function createUnderglowRig(colorHex: number): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'CarModUnderglow';
  const tubeMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const floorMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sideGeo = new THREE.BoxGeometry(0.08, 0.06, 3.2);
  const tubeL = new THREE.Mesh(sideGeo, tubeMat);
  tubeL.position.set(-0.88, 0.24, 0);
  const tubeR = new THREE.Mesh(sideGeo, tubeMat);
  tubeR.position.set(0.88, 0.24, 0);
  const floorGlow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 4.6), floorMat);
  floorGlow.position.y = 0.04;
  grp.userData.tubeMat = tubeMat;
  grp.userData.floorMat = floorMat;
  grp.add(tubeL, tubeR, floorGlow);
  return grp;
}

export function applySyncedModToVehicleGroup(
  vehicleGroup: THREE.Object3D,
  mod: SyncedCarMod | null | undefined,
  paintMat?: THREE.MeshStandardMaterial | null,
  rimMat?: THREE.MeshStandardMaterial | null,
): void {
  if (!mod) return;
  if (paintMat && typeof mod.paintHex === 'number') {
    paintMat.color.setHex(mod.paintHex);
    const phys = paintMat as THREE.MeshPhysicalMaterial;
    if ('clearcoat' in phys) {
      phys.clearcoat = 0.92;
      phys.clearcoatRoughness = 0.12;
    }
    paintMat.needsUpdate = true;
  }
  if (rimMat) {
    if (rimMat.userData.origColor === undefined) {
      rimMat.userData.origColor = rimMat.color.getHex();
      rimMat.userData.origMetal = rimMat.metalness;
      rimMat.userData.origRough = rimMat.roughness;
    }
    if (mod.rimFinish === 'stock') {
      rimMat.color.setHex(rimMat.userData.origColor as number);
      rimMat.metalness = rimMat.userData.origMetal as number;
      rimMat.roughness = rimMat.userData.origRough as number;
    } else {
      const hex = mod.rimFinish === 'gold' ? 0xfbbf24 : mod.rimFinish === 'chrome' ? 0xe2e8f0 : 0x18181b;
      rimMat.color.setHex(hex);
      rimMat.metalness = mod.rimFinish === 'matte_black' ? 0.25 : 0.94;
      rimMat.roughness = mod.rimFinish === 'matte_black' ? 0.72 : 0.16;
    }
    rimMat.needsUpdate = true;
  }
  let glowGrp = vehicleGroup.getObjectByName('CarModUnderglow') as THREE.Group | undefined;
  if (typeof mod.underglowHex === 'number') {
    if (!glowGrp) {
      glowGrp = createUnderglowRig(mod.underglowHex);
      vehicleGroup.add(glowGrp);
    }
    glowGrp.visible = true;
    (glowGrp.userData.tubeMat as THREE.MeshBasicMaterial | undefined)?.color.setHex(mod.underglowHex);
    (glowGrp.userData.floorMat as THREE.MeshBasicMaterial | undefined)?.color.setHex(mod.underglowHex);
  } else if (glowGrp) {
    glowGrp.visible = false;
  }
  applyPlatesAndLivery(
    vehicleGroup,
    mod.plateText ?? 'DL 01 VI 0001',
    mod.plateStyle ?? 'private',
    mod.livery ?? 'none',
  );
}

export class CarModGaragePack {
  private modsByKind = new Map<string, CarModConfig>();
  private activeGlowGroup = createUnderglowRig(0x22d3ee);
  private attachedTo: THREE.Object3D | null = null;

  constructor() {
    this.load();
  }

  private normalize(raw: Partial<CarModConfig> | undefined): CarModConfig {
    const tone: ExhaustToneId =
      raw?.exhaustTone === 'sport_v8' || raw?.exhaustTone === 'hyper' || raw?.exhaustTone === 'pataka'
        ? raw.exhaustTone
        : 'stock';
    const rim: CarModConfig['rimFinish'] =
      raw?.rimFinish === 'chrome' || raw?.rimFinish === 'gold' || raw?.rimFinish === 'matte_black'
        ? raw.rimFinish
        : 'stock';
    const plateStyle: PlateStyleId =
      raw?.plateStyle === 'taxi' ||
      raw?.plateStyle === 'ev' ||
      raw?.plateStyle === 'vip_gold' ||
      raw?.plateStyle === 'army'
        ? raw.plateStyle
        : 'private';
    const livery: LiveryId =
      raw?.livery === 'twin_stripes' ||
      raw?.livery === 'tricolor' ||
      raw?.livery === 'carbon_hood' ||
      raw?.livery === 'neon_side' ||
      raw?.livery === 'royal_tiger' ||
      raw?.livery === 'gold_bullion' ||
      raw?.livery === 'police_spec'
        ? raw.livery
        : 'none';
    return {
      paintHex: typeof raw?.paintHex === 'number' ? raw.paintHex & 0xffffff : null,
      underglowHex: typeof raw?.underglowHex === 'number' ? raw.underglowHex & 0xffffff : null,
      rimFinish: rim,
      exhaustFlameHex: typeof raw?.exhaustFlameHex === 'number' ? raw.exhaustFlameHex & 0xffffff : 0x38bdf8,
      exhaustTone: tone,
      rideHeightOffset:
        typeof raw?.rideHeightOffset === 'number' && Number.isFinite(raw.rideHeightOffset)
          ? Math.max(-0.22, Math.min(0.26, raw.rideHeightOffset))
          : 0,
      plateText: sanitizePlateText(raw?.plateText),
      plateStyle,
      livery,
    };
  }

  private load(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, Partial<CarModConfig>>;
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v === 'object') this.modsByKind.set(k, this.normalize(v));
      }
    } catch {
      // ignore corrupted storage
    }
  }

  private save(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, this.exportAllJson());
    } catch {
      // ignore quota error
    }
  }

  public exportAllJson(): string {
    const obj: Record<string, CarModConfig> = {};
    for (const [k, v] of this.modsByKind.entries()) obj[k] = v;
    const raw = JSON.stringify(obj);
    return raw.length <= 3900 ? raw : '{}';
  }

  public importAllJson(raw: string): void {
    try {
      const parsed = JSON.parse(raw) as Record<string, Partial<CarModConfig>>;
      if (!parsed || typeof parsed !== 'object') return;
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v === 'object') this.modsByKind.set(k, this.normalize(v));
      }
      this.save();
    } catch {
      // ignore bad JSON
    }
  }

  public getConfig(kind: string): CarModConfig {
    return this.modsByKind.get(kind) ?? { ...DEFAULT_MOD };
  }

  public getSyncedMod(kind: string): SyncedCarMod {
    const c = this.getConfig(kind);
    return {
      paintHex: c.paintHex,
      underglowHex: c.underglowHex,
      rimFinish: c.rimFinish,
      rideHeightOffset: Number(c.rideHeightOffset.toFixed(2)),
      plateText: c.plateText,
      plateStyle: c.plateStyle,
      livery: c.livery,
    };
  }

  public updateConfig(kind: string, patch: Partial<CarModConfig>): CarModConfig {
    const next = this.normalize({ ...this.getConfig(kind), ...patch });
    this.modsByKind.set(kind, next);
    this.save();
    return next;
  }

  public applyToVehicle(
    kind: string,
    vehicleGroup: THREE.Object3D,
    paintMat?: THREE.MeshStandardMaterial | null,
    wheels?: THREE.Object3D[],
  ): CarModConfig {
    const cfg = this.getConfig(kind);

    if (paintMat && cfg.paintHex !== null) {
      paintMat.color.setHex(cfg.paintHex);
      const phys = paintMat as THREE.MeshPhysicalMaterial;
      if ('clearcoat' in phys) {
        phys.clearcoat = 0.92;
        phys.clearcoatRoughness = 0.12;
      }
      paintMat.needsUpdate = true;
    }

    if (wheels && wheels.length > 0 && cfg.rimFinish !== 'stock') {
      const colorHex =
        cfg.rimFinish === 'gold' ? 0xfbbf24 : cfg.rimFinish === 'chrome' ? 0xe2e8f0 : 0x18181b;
      const metal = cfg.rimFinish === 'matte_black' ? 0.25 : 0.94;
      const rough = cfg.rimFinish === 'matte_black' ? 0.72 : 0.16;
      for (const w of wheels) {
        w.traverse((obj) => {
          if (
            obj instanceof THREE.Mesh &&
            obj.material instanceof THREE.MeshStandardMaterial &&
            obj.name.toLowerCase().includes('rim')
          ) {
            obj.material.color.setHex(colorHex);
            obj.material.metalness = metal;
            obj.material.roughness = rough;
          }
        });
      }
    }

    if (cfg.underglowHex !== null) {
      (this.activeGlowGroup.userData.tubeMat as THREE.MeshBasicMaterial | undefined)?.color.setHex(cfg.underglowHex);
      (this.activeGlowGroup.userData.floorMat as THREE.MeshBasicMaterial | undefined)?.color.setHex(cfg.underglowHex);
      this.activeGlowGroup.visible = true;
      if (this.attachedTo !== vehicleGroup) {
        this.activeGlowGroup.parent?.remove(this.activeGlowGroup);
        vehicleGroup.add(this.activeGlowGroup);
        this.attachedTo = vehicleGroup;
      }
    } else if (this.attachedTo === vehicleGroup) {
      this.activeGlowGroup.visible = false;
    }

    applyPlatesAndLivery(vehicleGroup, cfg.plateText, cfg.plateStyle, cfg.livery);
    return cfg;
  }

  public dispose(): void {
    this.activeGlowGroup.parent?.remove(this.activeGlowGroup);
    (this.activeGlowGroup.userData.tubeMat as THREE.MeshBasicMaterial | undefined)?.dispose();
    (this.activeGlowGroup.userData.floorMat as THREE.MeshBasicMaterial | undefined)?.dispose();
    this.activeGlowGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry?.dispose();
    });
  }
}
