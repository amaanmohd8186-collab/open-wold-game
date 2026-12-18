import * as THREE from 'three';
import type { ChapterMissionDef, HudSnapshot } from './types';

export type CutsceneHud = NonNullable<HudSnapshot['activeCutscene']>;

export interface CutsceneBeat {
  speaker: string;
  role?: string;
  line: string;
  voiceText?: string;
  preferHindi?: boolean;
  duration: number;
  focusX: number;
  focusY: number;
  focusZ: number;
  orbitDist: number;
  heightOffset: number;
  startYaw: number;
  endYaw: number;
}

export interface CutsceneScript {
  id: string;
  title: string;
  beats: CutsceneBeat[];
}

export interface CutsceneCallbacks {
  onSpeak?: (text: string, preferHindi: boolean) => void;
  onStopSpeak?: () => void;
  onChange?: () => void;
  onFinish?: (scriptId: string) => void;
}

const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export class CutsceneController {
  private script: CutsceneScript | null = null;
  private beatIndex = 0;
  private beatElapsed = 0;
  private readonly cb: CutsceneCallbacks;

  constructor(callbacks: CutsceneCallbacks = {}) {
    this.cb = callbacks;
  }

  public isActive(): boolean {
    return this.script !== null;
  }

  public start(script: CutsceneScript): void {
    if (!script.beats.length) return;
    this.script = script;
    this.beatIndex = 0;
    this.beatElapsed = 0;
    this.speakCurrentBeat();
    this.cb.onChange?.();
  }

  public advanceOrSkip(): boolean {
    if (!this.script) return false;
    // Brief accidental-tap guard on first 0.25s of a beat
    if (this.beatElapsed < 0.22) return true;
    this.cb.onStopSpeak?.();
    if (this.beatIndex + 1 < this.script.beats.length) {
      this.beatIndex += 1;
      this.beatElapsed = 0;
      this.speakCurrentBeat();
      this.cb.onChange?.();
    } else {
      this.finish();
    }
    return true;
  }

  public skipAll(): void {
    if (!this.script) return;
    this.cb.onStopSpeak?.();
    this.finish();
  }

  public update(dt: number): boolean {
    if (!this.script) return false;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) {
      this.finish();
      return false;
    }
    this.beatElapsed += Math.min(0.08, Math.max(0, dt));
    if (this.beatElapsed >= beat.duration) {
      if (this.beatIndex + 1 < this.script.beats.length) {
        this.beatIndex += 1;
        this.beatElapsed = 0;
        this.speakCurrentBeat();
        this.cb.onChange?.();
      } else {
        this.finish();
        return false;
      }
    }
    return true;
  }

  public applyCamera(
    camera: THREE.PerspectiveCamera,
    dt: number,
    getSurfaceHeight: (x: number, z: number) => number,
  ): boolean {
    if (!this.script) return false;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) return false;

    const u = smoothstep01(this.beatElapsed / Math.max(0.5, beat.duration));
    const yaw = THREE.MathUtils.lerp(beat.startYaw, beat.endYaw, u);
    const dist = THREE.MathUtils.lerp(beat.orbitDist, beat.orbitDist * 0.9, u);
    const cx = beat.focusX - Math.sin(yaw) * dist;
    const cz = beat.focusZ - Math.cos(yaw) * dist;
    const floor = getSurfaceHeight(cx, cz);
    const cy = Math.max(floor + 1.4, beat.focusY + beat.heightOffset);

    _camPos.set(cx, cy, cz);
    _camLook.set(beat.focusX, beat.focusY + 1.25, beat.focusZ);
    const blend = this.beatElapsed < 0.08 ? 0.45 : 1 - Math.exp(-5.2 * Math.max(dt, 0.016));
    camera.position.lerp(_camPos, blend);
    if (Math.abs(camera.fov - 46) > 0.2) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, 46, 1 - Math.exp(-4.5 * Math.max(dt, 0.016)));
      camera.updateProjectionMatrix();
    }
    camera.lookAt(_camLook);
    return true;
  }

  public getHudState(): CutsceneHud | null {
    if (!this.script) return null;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) return null;
    return {
      title: this.script.title,
      speaker: beat.speaker,
      role: beat.role,
      line: beat.line,
      beatIndex: this.beatIndex + 1,
      totalBeats: this.script.beats.length,
      canSkip: true,
    };
  }

  private speakCurrentBeat(): void {
    if (!this.script) return;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) return;
    this.cb.onSpeak?.(beat.voiceText ?? beat.line, beat.preferHindi ?? true);
  }

  private finish(): void {
    const id = this.script?.id ?? '';
    this.script = null;
    this.beatIndex = 0;
    this.beatElapsed = 0;
    this.cb.onChange?.();
    if (id) this.cb.onFinish?.(id);
  }
}

export function buildChapterCutscene(
  def: ChapterMissionDef,
  px: number,
  py: number,
  pz: number,
  heroName: string,
  heading: number,
  targetX: number,
  targetY: number,
  targetZ: number,
): CutsceneScript {
  const firstLabel = def.waypoints[0]?.label ?? def.district;
  const dirToTarget = Math.atan2(targetX - px, targetZ - pz);
  const displayHero = /kavya/i.test(heroName)
    ? 'Agent Kavya Nair'
    : /arjun/i.test(heroName)
      ? 'Major Arjun Rathore'
      : heroName;
  const heroRole = /kavya/i.test(displayHero) ? 'Special Ops Intel' : 'Para SF Squad Lead';
  const heroReply = /kavya/i.test(displayHero)
    ? `"Copy that! ${firstLabel} ka radar sweep lock hai — main cover doongi, aage badho!"`
    : `"Jai Hind! ${firstLabel} par Kaal Chakra ko abhi jawab milega — weapon load karo aur niklo!"`;
  const actTag = def.actLabel ? `${def.actLabel} · ` : '';

  return {
    id: `chapter_${def.id}`,
    title: `Operation Trishul · Ch.${def.chapterNum} ${def.chapterName}`,
    beats: [
      {
        speaker: def.speaker,
        role: `${actTag}${def.district}`,
        line: `"${def.briefing}"`,
        preferHindi: true,
        duration: 4.8,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 4.4,
        heightOffset: 1.85,
        startYaw: heading + Math.PI - 0.58,
        endYaw: heading + Math.PI + 0.35,
      },
      {
        speaker: displayHero,
        role: heroRole,
        line: heroReply,
        preferHindi: true,
        duration: 3.4,
        focusX: px,
        focusY: py + 0.15,
        focusZ: pz,
        orbitDist: 3.6,
        heightOffset: 1.65,
        startYaw: heading + Math.PI + 0.55,
        endYaw: heading + Math.PI - 0.18,
      },
      {
        speaker: 'Trishul Tactical GPS',
        role: `${def.title} · Target Locked`,
        line: `"Objective: ${firstLabel}. Reward $${def.rewardCash.toLocaleString()} · Time ${def.timeLimit}s."`,
        preferHindi: false,
        duration: 3.2,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.32),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.32),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.32),
        orbitDist: 16.5,
        heightOffset: 8.6,
        startYaw: dirToTarget - 0.38,
        endYaw: dirToTarget + 0.38,
      },
    ],
  };
}

export function buildStateArrivalCutscene(
  stateName: string,
  cityLabel: string,
  landmark: string,
  tempC: number,
  weatherLabel: string,
  isCold: boolean,
  px: number,
  py: number,
  pz: number,
  heading: number,
  modeLabel: string,
): CutsceneScript {
  const welcomeLine = isCold
    ? `"Waah! ${cityLabel} ki thandi hawa aur barf wale pahad — bahar bike aur SUV dono ready khadi hain."`
    : `"${cityLabel} pahunch gaye! ${landmark} se lekar outer highway tak poora map explore karne ke liye khula hai."`;
  return {
    id: `arrive_${stateName.toLowerCase().replace(/\s+/g, '_')}`,
    title: `Incredible India · ${stateName}`,
    beats: [
      {
        speaker: `${cityLabel} Arrival`,
        role: `${modeLabel} · ${tempC}°C ${weatherLabel}`,
        line: welcomeLine,
        preferHindi: true,
        duration: 4.4,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 16,
        heightOffset: 9.5,
        startYaw: heading + 0.7,
        endYaw: heading + 1.9,
      },
      {
        speaker: 'Local Guide',
        role: stateName,
        line: `"Station ke bahar signboards, golden landmarks aur state mission beacons dikhenge — border checkpost se andar hi rehna!"`,
        preferHindi: true,
        duration: 4.1,
        focusX: px + Math.sin(heading) * 10,
        focusY: py + 0.8,
        focusZ: pz + Math.cos(heading) * 10,
        orbitDist: 9.5,
        heightOffset: 3.8,
        startYaw: heading - 0.5,
        endYaw: heading + 0.45,
      },
    ],
  };
}

export function buildStateMissionCutscene(
  title: string,
  stateName: string,
  rewardCash: number,
  totalCheckpoints: number,
  px: number,
  py: number,
  pz: number,
  targetX: number,
  targetY: number,
  targetZ: number,
): CutsceneScript {
  const dir = Math.atan2(targetX - px, targetZ - pz);
  return {
    id: `state_mission_${title.toLowerCase().replace(/\s+/g, '_')}`,
    title: `${stateName} · Dispatch`,
    beats: [
      {
        speaker: `${stateName} Control`,
        role: title,
        line: `"Urgent job hai! ${totalCheckpoints} checkpoints time se pehle clear karo — inaam $${rewardCash.toLocaleString()} seedha account me."`,
        preferHindi: true,
        duration: 4.2,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 8.5,
        heightOffset: 4.2,
        startYaw: dir - 0.9,
        endYaw: dir - 0.15,
      },
      {
        speaker: 'GPS Dispatch',
        role: 'Route Locked',
        line: `"Pehla golden ring radar par set hai — fast bike ya SUV lo aur nikal pado!"`,
        preferHindi: true,
        duration: 3.1,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.35),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.35),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.35),
        orbitDist: 16,
        heightOffset: 8.0,
        startYaw: dir - 0.25,
        endYaw: dir + 0.3,
      },
    ],
  };
}
