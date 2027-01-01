import * as THREE from 'three';

export type ColorGradeId =
  | 'standard'
  | 'teal_orange'
  | 'golden_mumbai'
  | 'neon_noir'
  | 'monsoon_moody'
  | 'vintage_grain';

export const COLOR_GRADE_OPTIONS: Array<{ id: ColorGradeId; label: string; shaderIdx: number }> = [
  { id: 'standard', label: 'Natural', shaderIdx: 0 },
  { id: 'teal_orange', label: 'Teal & Orange', shaderIdx: 1 },
  { id: 'golden_mumbai', label: 'Golden Hour', shaderIdx: 2 },
  { id: 'neon_noir', label: 'Neon Noir', shaderIdx: 3 },
  { id: 'monsoon_moody', label: 'Monsoon', shaderIdx: 4 },
  { id: 'vintage_grain', label: 'Film 35mm', shaderIdx: 5 },
];

export interface ReplayFrame {
  x: number;
  y: number;
  z: number;
  heading: number;
  speedKmh: number;
}

export interface CinematicHudState {
  directorMode: boolean;
  directorAngleLabel: string;
  directorSlowMo: boolean;
  hideHudInDirector: boolean;
  colorGrade: ColorGradeId;
  replayActive: boolean;
  replayProgressPct: number;
  replayAvailableSec: number;
}

const DIRECTOR_ANGLES = [
  'Low Wheel Hero',
  'Drone Orbit',
  'Side Tracking Dolly',
  'Bumper Rush',
  'Dramatic Pullback',
] as const;

function makeBokehTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,244,214,0.42)');
    g.addColorStop(0.75, 'rgba(255,244,214,0.12)');
    g.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BharatCinematicPack {
  public readonly group = new THREE.Group();

  // Director Mode
  private directorMode = false;
  private directorSlowMo = false;
  private hideHudInDirector = false;
  private directorAngleIdx = 0;
  private directorCutTimer = 4.2;

  // Color Grade LUT Preset
  private colorGrade: ColorGradeId = 'teal_orange';

  // Micro-hitstop timer (real-time ms punch on heavy collisions)
  private hitstopTimer = 0;

  // Smooth Dutch-angle roll (radians)
  private dutchRoll = 0;

  // 3D Jagged Thunderstorm Lightning Bolt
  private readonly boltLines: THREE.Line[] = [];
  private readonly boltMat: THREE.LineBasicMaterial;
  private boltTimer = 0;
  private lastFlash = 0;

  // Foreground Camera-Attached Bokeh & Dust/Embers
  private readonly bokehPoints: THREE.Points;
  private readonly bokehGeo: THREE.BufferGeometry;
  private readonly bokehMat: THREE.PointsMaterial;
  private readonly bokehTex: THREE.CanvasTexture;
  private readonly bokehOffsets: Float32Array;
  private readonly bokehCount = 56;

  // 8-Second Circular Stunt Action Replay Buffer (~20Hz -> 160 frames)
  private readonly maxFrames = 160;
  private readonly ringBuffer: ReplayFrame[] = [];
  private ringHead = 0;
  private recordAccum = 0;
  private bokehAccum = 0;
  private readonly _camTargetVec = new THREE.Vector3();
  private replayActive = false;
  private replayCursor = 0;
  private replaySnapshot: ReplayFrame[] = [];

  constructor(scene: THREE.Scene) {
    this.group.name = 'BharatCinematicPack';

    // 1. 3D Sky Lightning Bolt Rig (main trunk + 2 fork branches)
    this.boltMat = new THREE.LineBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3));
      const line = new THREE.Line(geo, this.boltMat);
      line.visible = false;
      line.frustumCulled = false;
      this.group.add(line);
      this.boltLines.push(line);
    }

    // 2. Foreground Bokeh / Floating Depth Embers attached around camera
    this.bokehOffsets = new Float32Array(this.bokehCount * 3);
    const positions = new Float32Array(this.bokehCount * 3);
    for (let i = 0; i < this.bokehCount; i++) {
      const ox = (Math.random() - 0.5) * 26;
      const oy = (Math.random() - 0.5) * 12;
      const oz = (Math.random() - 0.5) * 22;
      this.bokehOffsets[i * 3] = ox;
      this.bokehOffsets[i * 3 + 1] = oy;
      this.bokehOffsets[i * 3 + 2] = oz;
      positions[i * 3] = ox;
      positions[i * 3 + 1] = oy;
      positions[i * 3 + 2] = oz;
    }
    this.bokehGeo = new THREE.BufferGeometry();
    this.bokehGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.bokehTex = makeBokehTexture();
    this.bokehMat = new THREE.PointsMaterial({
      map: this.bokehTex,
      color: 0xfde68a,
      size: 0.9,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bokehPoints = new THREE.Points(this.bokehGeo, this.bokehMat);
    this.bokehPoints.frustumCulled = false;
    this.group.add(this.bokehPoints);

    scene.add(this.group);
  }

  public toggleDirectorMode(force?: boolean): boolean {
    this.directorMode = force ?? !this.directorMode;
    this.directorCutTimer = 4.2;
    if (!this.directorMode) {
      this.directorSlowMo = false;
      this.hideHudInDirector = false;
    }
    return this.directorMode;
  }

  public toggleDirectorSlowMo(): boolean {
    this.directorSlowMo = !this.directorSlowMo;
    return this.directorSlowMo;
  }

  public toggleDirectorHideHud(): boolean {
    this.hideHudInDirector = !this.hideHudInDirector;
    return this.hideHudInDirector;
  }

  public nextDirectorAngle(): void {
    this.directorAngleIdx = (this.directorAngleIdx + 1) % DIRECTOR_ANGLES.length;
    this.directorCutTimer = 4.5;
  }

  public setColorGrade(id: ColorGradeId): void {
    this.colorGrade = id;
  }

  public cycleColorGrade(): ColorGradeId {
    const idx = COLOR_GRADE_OPTIONS.findIndex((o) => o.id === this.colorGrade);
    const next = COLOR_GRADE_OPTIONS[(idx + 1) % COLOR_GRADE_OPTIONS.length];
    this.colorGrade = next.id;
    return this.colorGrade;
  }

  public getColorGradeShaderIndex(): number {
    return COLOR_GRADE_OPTIONS.find((o) => o.id === this.colorGrade)?.shaderIdx ?? 0;
  }

  public triggerHitstop(durationSec = 0.048): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, durationSec);
  }

  public startReplay(): boolean {
    if (this.ringBuffer.length < 16) return false;
    if (this.ringBuffer.length < this.maxFrames) {
      this.replaySnapshot = this.ringBuffer.slice();
    } else {
      this.replaySnapshot = [
        ...this.ringBuffer.slice(this.ringHead),
        ...this.ringBuffer.slice(0, this.ringHead),
      ];
    }
    this.replayCursor = 0;
    this.replayActive = true;
    return true;
  }

  public stopReplay(): void {
    this.replayActive = false;
    this.replaySnapshot = [];
    this.replayCursor = 0;
  }

  public getTimeScale(rawDt: number): number {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      return 0.04;
    }
    if (this.replayActive) return 0.5;
    if (this.directorMode && this.directorSlowMo) return 0.48;
    return 1.0;
  }

  public getHudState(): CinematicHudState {
    const total = this.replaySnapshot.length;
    return {
      directorMode: this.directorMode,
      directorAngleLabel: DIRECTOR_ANGLES[this.directorAngleIdx],
      directorSlowMo: this.directorSlowMo,
      hideHudInDirector: this.hideHudInDirector,
      colorGrade: this.colorGrade,
      replayActive: this.replayActive,
      replayProgressPct: total > 0 ? Math.min(100, Math.round((this.replayCursor / total) * 100)) : 0,
      replayAvailableSec: Number((this.ringBuffer.length / 20).toFixed(1)),
    };
  }

  public getDutchRoll(): number {
    return this.dutchRoll;
  }

  private spawnLightningBolt(originX: number, originZ: number): void {
    const ang = Math.random() * Math.PI * 2;
    const dist = 65 + Math.random() * 85;
    const bx = originX + Math.cos(ang) * dist;
    const bz = originZ + Math.sin(ang) * dist;

    // Main jagged trunk from sky down to horizon
    const mainPos = this.boltLines[0].geometry.getAttribute('position') as THREE.BufferAttribute;
    let cx = bx;
    let cz = bz;
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const y = 135 * (1 - t);
      if (i > 0) {
        cx += (Math.random() - 0.5) * 14;
        cz += (Math.random() - 0.5) * 14;
      }
      mainPos.setXYZ(i, cx, y, cz);
    }
    mainPos.needsUpdate = true;
    this.boltLines[0].visible = true;

    // 2 jagged fork branches splitting mid-sky
    for (let b = 1; b <= 2; b++) {
      const forkPos = this.boltLines[b].geometry.getAttribute('position') as THREE.BufferAttribute;
      const startIdx = 3 + b * 2;
      let fx = mainPos.getX(startIdx);
      let fy = mainPos.getY(startIdx);
      let fz = mainPos.getZ(startIdx);
      for (let i = 0; i < 12; i++) {
        if (i > 0) {
          fx += (b === 1 ? 1 : -1) * (2.5 + Math.random() * 5.2);
          fy -= 7.5 + Math.random() * 3.5;
          fz += (Math.random() - 0.5) * 6;
        }
        forkPos.setXYZ(i, fx, Math.max(0, fy), fz);
      }
      forkPos.needsUpdate = true;
      this.boltLines[b].visible = true;
    }
    this.boltTimer = 0.24;
    this.boltMat.opacity = 1.0;
  }

  public update(params: {
    rawDt: number;
    elapsed: number;
    camera: THREE.PerspectiveCamera;
    playerX: number;
    playerY: number;
    playerZ: number;
    playerHeading: number;
    speedKmh: number;
    isDrifting: boolean;
    steerInput: number;
    lightningFlash: number;
    isNightOrDusk: boolean;
    isRaining: boolean;
  }): { replayFrame: ReplayFrame | null } {
    const { rawDt, elapsed, camera } = params;

    // 1. Trigger 3D jagged lightning bolt whenever engine fires lightningFlash spike
    if (params.lightningFlash > 0.72 && this.lastFlash <= 0.72) {
      this.spawnLightningBolt(params.playerX, params.playerZ);
    }
    this.lastFlash = params.lightningFlash;

    if (this.boltTimer > 0) {
      this.boltTimer = Math.max(0, this.boltTimer - rawDt);
      this.boltMat.opacity = this.boltTimer / 0.24;
      if (this.boltTimer <= 0) {
        for (const l of this.boltLines) l.visible = false;
      }
    }

    // 2. Foreground bokeh & embers drift gently around camera
    this.bokehPoints.position.copy(camera.position);
    if (params.isRaining) {
      this.bokehMat.color.setHex(0xbae6fd);
      this.bokehMat.opacity = 0.28;
      this.bokehMat.size = 0.68;
    } else if (params.isNightOrDusk) {
      this.bokehMat.color.setHex(0xfde68a);
      this.bokehMat.opacity = 0.42;
      this.bokehMat.size = 1.05;
    } else {
      this.bokehMat.color.setHex(0xfef3c7);
      this.bokehMat.opacity = 0.22;
      this.bokehMat.size = 0.72;
    }
    this.bokehAccum += rawDt;
    if (this.bokehAccum >= 0.042) {
      this.bokehAccum = 0;
      const pos = this.bokehGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < this.bokehCount; i++) {
        const ox = this.bokehOffsets[i * 3];
        const oy = this.bokehOffsets[i * 3 + 1];
        const oz = this.bokehOffsets[i * 3 + 2];
        const driftX = ox + Math.sin(elapsed * 0.45 + i * 1.7) * 1.4;
        const driftY = oy + Math.cos(elapsed * 0.38 + i * 2.1) * 0.8 + (params.isRaining ? -((elapsed * 6 + i) % 8) + 4 : 0);
        const driftZ = oz + Math.sin(elapsed * 0.32 + i * 0.9) * 1.4;
        pos.setXYZ(i, driftX, driftY, driftZ);
      }
      pos.needsUpdate = true;
    }

    // 3. Smooth Dutch-angle roll on sharp drift or high-speed turn
    const targetDutch =
      !this.replayActive && (params.isDrifting || params.speedKmh > 65)
        ? THREE.MathUtils.clamp(-params.steerInput * (params.isDrifting ? 0.055 : 0.025), -0.065, 0.065)
        : 0;
    this.dutchRoll = THREE.MathUtils.lerp(this.dutchRoll, targetDutch, 1 - Math.exp(-7 * rawDt));

    // 4. Director mode auto-cuts
    if (this.directorMode && !this.replayActive) {
      this.directorCutTimer -= rawDt;
      if (this.directorCutTimer <= 0) {
        this.directorAngleIdx = (this.directorAngleIdx + 1) % DIRECTOR_ANGLES.length;
        this.directorCutTimer = 4.6;
      }
    }

    // 5. Record 8s circular replay buffer OR step playback
    let activeReplayFrame: ReplayFrame | null = null;
    if (this.replayActive && this.replaySnapshot.length > 0) {
      this.replayCursor += rawDt * 14; // cinematic slow playback
      const idx = Math.floor(this.replayCursor);
      if (idx >= this.replaySnapshot.length) {
        this.stopReplay();
      } else {
        activeReplayFrame = this.replaySnapshot[idx];
      }
    } else {
      this.recordAccum += rawDt;
      if (this.recordAccum >= 0.05) {
        this.recordAccum = 0;
        const sample: ReplayFrame = {
          x: params.playerX,
          y: params.playerY,
          z: params.playerZ,
          heading: params.playerHeading,
          speedKmh: params.speedKmh,
        };
        if (this.ringBuffer.length < this.maxFrames) {
          this.ringBuffer.push(sample);
        } else {
          this.ringBuffer[this.ringHead] = sample;
          this.ringHead = (this.ringHead + 1) % this.maxFrames;
        }
      }
    }

    return { replayFrame: activeReplayFrame };
  }

  public applyCinematicCamera(params: {
    camera: THREE.PerspectiveCamera;
    elapsed: number;
    targetX: number;
    targetY: number;
    targetZ: number;
    heading: number;
    isReplay: boolean;
  }): boolean {
    if (!this.directorMode && !params.isReplay) return false;
    const { camera, elapsed, targetX, targetY, targetZ, heading } = params;
    const sinH = Math.sin(heading);
    const cosH = Math.cos(heading);
    const sideX = Math.cos(heading);
    const sideZ = -Math.sin(heading);

    const mode = params.isReplay ? 1 : this.directorAngleIdx;
    let cx = targetX;
    let cy = targetY + 2.4;
    let cz = targetZ;

    if (mode === 0) {
      // Low Wheel Hero
      cx = targetX - sinH * 5.2 + sideX * 2.1;
      cy = targetY + 0.85;
      cz = targetZ - cosH * 5.2 + sideZ * 2.1;
    } else if (mode === 1) {
      // Sweeping Drone Orbit (used for Replay & Director cut)
      const orb = elapsed * (params.isReplay ? 0.65 : 0.45);
      cx = targetX + Math.sin(orb) * 11.5;
      cy = targetY + (params.isReplay ? 3.8 : 6.2) + Math.sin(elapsed * 0.7) * 0.9;
      cz = targetZ + Math.cos(orb) * 11.5;
    } else if (mode === 2) {
      // Side Tracking Dolly
      cx = targetX + sideX * 8.4 + sinH * 1.2;
      cy = targetY + 1.65;
      cz = targetZ + sideZ * 8.4 + cosH * 1.2;
    } else if (mode === 3) {
      // Dramatic Bumper Rush
      cx = targetX + sinH * 4.6;
      cy = targetY + 1.15;
      cz = targetZ + cosH * 4.6;
    } else {
      // Dramatic Pullback
      cx = targetX - sinH * 14.5 + sideX * 3.0;
      cy = targetY + 5.0;
      cz = targetZ - cosH * 14.5 + sideZ * 3.0;
    }

    this._camTargetVec.set(cx, cy, cz);
    camera.position.lerp(this._camTargetVec, 0.14);
    camera.lookAt(targetX, targetY + 1.2, targetZ);
    return true;
  }

  public dispose(): void {
    this.bokehTex.dispose();
    this.bokehGeo.dispose();
    this.bokehMat.dispose();
    this.boltMat.dispose();
    for (const l of this.boltLines) l.geometry.dispose();
    this.group.parent?.remove(this.group);
  }
}
