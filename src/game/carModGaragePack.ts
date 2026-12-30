import * as THREE from 'three';

export interface CarModConfig {
  paintHex: number | null;
  underglowHex: number | null;
  rimFinish: 'stock' | 'chrome' | 'gold' | 'matte_black';
  exhaustFlameHex: number;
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

const STORAGE_KEY = 'bharat_vi_car_mods_v1';

export class CarModGaragePack {
  private modsByKind = new Map<string, CarModConfig>();
  private activeGlowGroup = new THREE.Group();
  private glowMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  private glowFloorMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  private attachedTo: THREE.Object3D | null = null;

  constructor() {
    this.activeGlowGroup.name = 'CarModUnderglow';
    // Side neon tubes + soft ground bounce plane
    const sideGeo = new THREE.BoxGeometry(0.08, 0.06, 3.2);
    const tubeL = new THREE.Mesh(sideGeo, this.glowMat);
    tubeL.position.set(-0.88, 0.24, 0);
    const tubeR = new THREE.Mesh(sideGeo, this.glowMat);
    tubeR.position.set(0.88, 0.24, 0);
    const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), this.glowFloorMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = 0.05;
    this.activeGlowGroup.add(tubeL, tubeR, floorGlow);
    this.load();
  }

  private load(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, CarModConfig>;
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v === 'object') this.modsByKind.set(k, v);
      }
    } catch {
      // ignore corrupted storage
    }
  }

  private save(): void {
    try {
      const obj: Record<string, CarModConfig> = {};
      for (const [k, v] of this.modsByKind.entries()) obj[k] = v;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch {
      // ignore quota error
    }
  }

  public getConfig(kind: string): CarModConfig {
    return (
      this.modsByKind.get(kind) ?? {
        paintHex: null,
        underglowHex: null,
        rimFinish: 'stock',
        exhaustFlameHex: 0x38bdf8,
      }
    );
  }

  public updateConfig(kind: string, patch: Partial<CarModConfig>): CarModConfig {
    const next: CarModConfig = { ...this.getConfig(kind), ...patch };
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
      this.glowMat.color.setHex(cfg.underglowHex);
      this.glowFloorMat.color.setHex(cfg.underglowHex);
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
    this.glowMat.dispose();
    this.glowFloorMat.dispose();
    this.activeGlowGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry?.dispose();
    });
  }
}
