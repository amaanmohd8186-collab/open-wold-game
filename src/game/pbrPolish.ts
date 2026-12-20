import * as THREE from 'three';
import type { CharacterRig, VehicleRig } from './models';

/**
 * Lightweight procedural PBR polish system.
 * Applies tileable canvas bump/roughness maps to protagonist clothes and
 * subtle metallic clearcoat/flake sheen boosts to active vehicle materials.
 * Guarded by a WeakSet so each material is upgraded exactly once.
 */
export class PBRPolishSystem {
  private readonly fabricBumpTex: THREE.CanvasTexture;
  private readonly microRoughTex: THREE.CanvasTexture;
  private readonly flakeBumpTex: THREE.CanvasTexture;
  private readonly patched = new WeakSet<THREE.Material>();

  constructor() {
    this.fabricBumpTex = this.createFabricWeaveTexture(128, 6);
    this.microRoughTex = this.createMicroGrainTexture(128, 4, 180, 232);
    this.flakeBumpTex = this.createMicroGrainTexture(128, 8, 118, 146);
  }

  private createFabricWeaveTexture(size: number, repeat: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, size, size);
      const step = 4;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const checker = ((x / step) + (y / step)) % 2 === 0;
          const jitter = Math.sin(x * 0.73 + y * 1.19) * 8;
          const v = Math.max(40, Math.min(220, Math.round((checker ? 156 : 104) + jitter)));
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, step - 1, step - 1);
          if (checker) {
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(x, y, step, 1);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.09)';
            ctx.fillRect(x, y, 1, step);
          }
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.needsUpdate = true;
    return tex;
  }

  private createMicroGrainTexture(
    size: number,
    repeat: number,
    minVal: number,
    maxVal: number,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(size, size);
      const data = img.data;
      const span = maxVal - minVal;
      let seed = 133791 + minVal * 17;
      for (let i = 0; i < size * size; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const r = seed / 4294967296;
        const v = Math.round(minVal + r * span);
        const o = i * 4;
        data[o] = v;
        data[o + 1] = v;
        data[o + 2] = v;
        data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.needsUpdate = true;
    return tex;
  }

  public applyToCharacter(rig: CharacterRig | null | undefined): void {
    if (!rig) return;
    if (rig.topMat && !this.patched.has(rig.topMat)) {
      this.patched.add(rig.topMat);
      rig.topMat.bumpMap = this.fabricBumpTex;
      rig.topMat.bumpScale = 0.015;
      rig.topMat.roughnessMap = this.microRoughTex;
      rig.topMat.roughness = Math.min(0.92, Math.max(0.72, rig.topMat.roughness));
      rig.topMat.needsUpdate = true;
    }
    if (rig.pantsMat && !this.patched.has(rig.pantsMat)) {
      this.patched.add(rig.pantsMat);
      rig.pantsMat.bumpMap = this.fabricBumpTex;
      rig.pantsMat.bumpScale = 0.018;
      rig.pantsMat.roughnessMap = this.microRoughTex;
      rig.pantsMat.roughness = Math.min(0.94, Math.max(0.76, rig.pantsMat.roughness));
      rig.pantsMat.needsUpdate = true;
    }
    if (rig.shoeUpperMat && !this.patched.has(rig.shoeUpperMat)) {
      this.patched.add(rig.shoeUpperMat);
      rig.shoeUpperMat.bumpMap = this.microRoughTex;
      rig.shoeUpperMat.bumpScale = 0.008;
      rig.shoeUpperMat.roughness = Math.min(0.54, rig.shoeUpperMat.roughness);
      rig.shoeUpperMat.envMapIntensity = Math.max(rig.shoeUpperMat.envMapIntensity ?? 1, 1.15);
      rig.shoeUpperMat.needsUpdate = true;
    }
  }

  public applyToVehicle(rig: VehicleRig | null | undefined): void {
    if (!rig) return;
    if (rig.paintMat && !this.patched.has(rig.paintMat)) {
      this.patched.add(rig.paintMat);
      if (!rig.paintMat.bumpMap) {
        rig.paintMat.bumpMap = this.flakeBumpTex;
        rig.paintMat.bumpScale = 0.0025;
      }
      rig.paintMat.metalness = Math.max(rig.paintMat.metalness, 0.58);
      rig.paintMat.roughness = Math.min(rig.paintMat.roughness, 0.24);
      rig.paintMat.envMapIntensity = Math.max(rig.paintMat.envMapIntensity ?? 1, 1.42);
      rig.paintMat.needsUpdate = true;
    }
    if (rig.rimMat && !this.patched.has(rig.rimMat)) {
      this.patched.add(rig.rimMat);
      rig.rimMat.metalness = Math.max(rig.rimMat.metalness, 0.88);
      rig.rimMat.roughness = Math.min(rig.rimMat.roughness, 0.22);
      rig.rimMat.envMapIntensity = Math.max(rig.rimMat.envMapIntensity ?? 1, 1.38);
      rig.rimMat.needsUpdate = true;
    }
    if (rig.glassMat && !this.patched.has(rig.glassMat)) {
      this.patched.add(rig.glassMat);
      rig.glassMat.roughness = Math.min(rig.glassMat.roughness, 0.08);
      rig.glassMat.envMapIntensity = Math.max(rig.glassMat.envMapIntensity ?? 1, 1.65);
      rig.glassMat.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.fabricBumpTex.dispose();
    this.microRoughTex.dispose();
    this.flakeBumpTex.dispose();
  }
}
