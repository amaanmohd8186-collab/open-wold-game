import * as THREE from 'three';

export type ExhaustToneId = 'stock' | 'sport_v8' | 'hyper' | 'pataka';

export interface CarModConfig {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: 'stock' | 'chrome' | 'gold' | 'matte_black';
  exhaustFlameHex: number;
  exhaustTone: ExhaustToneId;
  rideHeightOffset: number;
}

export interface SyncedCarMod {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: CarModConfig['rimFinish'];
  rideHeightOffset: number;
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

const STORAGE_KEY = 'bharat_vi_car_mods_v1';

const DEFAULT_MOD: CarModConfig = {
  paintHex: null,
  underglowHex: null,
  rimFinish: 'stock',
  exhaustFlameHex: 0x38bdf8,
  exhaustTone: 'stock',
  rideHeightOffset: 0,
};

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
    side: THREE.DoubleSide,
  });
  const sideGeo = new THREE.BoxGeometry(0.08, 0.06, 3.2);
  const tubeL = new THREE.Mesh(sideGeo, tubeMat);
  tubeL.position.set(-0.88, 0.24, 0);
  const tubeR = new THREE.Mesh(sideGeo, tubeMat);
  tubeR.position.set(0.88, 0.24, 0);
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), floorMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.05;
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
