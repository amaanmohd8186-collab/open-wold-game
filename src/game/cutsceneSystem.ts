import * as THREE from 'three';
import type { ChapterMissionDef, HudSnapshot } from './types';

export type CutsceneHud = NonNullable<HudSnapshot['activeCutscene']>;

export type CutsceneCameraStyle =
  | 'drone_sweep'
  | 'dolly_closeup'
  | 'hero_low_angle'
  | 'target_reveal'
  | 'title_montage'
  | 'shoulder_dive';

export type CutsceneActingState = 'talk' | 'look_target' | 'step_forward' | 'weapon_check';

export type CutsceneScoreCue = 'swell' | 'boom' | 'whoosh';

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
  cameraStyle?: CutsceneCameraStyle;
  fov?: number;
  titleCard?: string;
  titleSub?: string;
  acting?: CutsceneActingState;
  handheld?: number;
  scoreCue?: CutsceneScoreCue;
}

export interface CutsceneScript {
  id: string;
  title: string;
  isTrailer?: boolean;
  beats: CutsceneBeat[];
}

export interface CutsceneCallbacks {
  onSpeak?: (text: string, preferHindi: boolean) => void;
  onStopSpeak?: () => void;
  onScoreCue?: (cue: CutsceneScoreCue, durationSec: number, isTrailer: boolean) => void;
  onStopScore?: () => void;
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
  private totalTime = 0;
  private readonly cb: CutsceneCallbacks;

  constructor(callbacks: CutsceneCallbacks = {}) {
    this.cb = callbacks;
  }

  public isActive(): boolean {
    return this.script !== null;
  }

  public getActiveActing(): CutsceneActingState | null {
    if (!this.script) return null;
    return this.script.beats[this.beatIndex]?.acting ?? null;
  }

  public start(script: CutsceneScript): void {
    if (!script.beats.length) return;
    this.script = script;
    this.beatIndex = 0;
    this.beatElapsed = 0;
    this.totalTime = 0;
    this.triggerBeatAudio();
    this.cb.onChange?.();
  }

  public advanceOrSkip(): boolean {
    if (!this.script) return false;
    if (this.beatElapsed < 0.22) return true;
    this.cb.onStopSpeak?.();
    if (this.beatIndex + 1 < this.script.beats.length) {
      this.beatIndex += 1;
      this.beatElapsed = 0;
      this.triggerBeatAudio();
      this.cb.onChange?.();
    } else {
      this.finish();
    }
    return true;
  }

  public skipAll(): void {
    if (!this.script) return;
    this.cb.onStopSpeak?.();
    this.cb.onStopScore?.();
    this.finish();
  }

  public update(dt: number): boolean {
    if (!this.script) return false;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) {
      this.finish();
      return false;
    }
    const clamped = Math.min(0.08, Math.max(0, dt));
    this.beatElapsed += clamped;
    this.totalTime += clamped;
    if (this.beatElapsed >= beat.duration) {
      if (this.beatIndex + 1 < this.script.beats.length) {
        this.beatIndex += 1;
        this.beatElapsed = 0;
        this.triggerBeatAudio();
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
    const style = beat.cameraStyle ?? 'drone_sweep';

    // Style-specific cinema lens choreography
    let distScale = THREE.MathUtils.lerp(1.0, 0.88, u);
    let heightDelta = 0;
    let lookYOff = 1.25;
    let targetFov = beat.fov ?? 46;
    let handheld = beat.handheld ?? 0.04;

    if (style === 'dolly_closeup') {
      distScale = THREE.MathUtils.lerp(1.12, 0.72, u);
      lookYOff = 1.48;
      targetFov = beat.fov ?? 39;
      handheld = beat.handheld ?? 0.065;
    } else if (style === 'hero_low_angle') {
      distScale = THREE.MathUtils.lerp(1.05, 0.84, u);
      heightDelta = THREE.MathUtils.lerp(-0.55, 0.45, u);
      lookYOff = 1.55;
      targetFov = beat.fov ?? 42;
    } else if (style === 'target_reveal') {
      distScale = THREE.MathUtils.lerp(1.32, 0.92, u);
      heightDelta = THREE.MathUtils.lerp(4.2, 0.6, u);
      lookYOff = 1.0;
      targetFov = beat.fov ?? 52;
    } else if (style === 'title_montage') {
      distScale = THREE.MathUtils.lerp(1.22, 0.94, u);
      heightDelta = THREE.MathUtils.lerp(3.2, -0.8, u);
      lookYOff = 4.2;
      targetFov = beat.fov ?? 54;
      handheld = 0.025;
    } else if (style === 'shoulder_dive') {
      distScale = THREE.MathUtils.lerp(2.6, 0.95, u);
      heightDelta = THREE.MathUtils.lerp(11.5, 0.25, u);
      lookYOff = THREE.MathUtils.lerp(0.8, 1.4, u);
      targetFov = THREE.MathUtils.lerp(56, 50, u);
      handheld = 0.01;
    }

    const dist = beat.orbitDist * distScale;
    const cx = beat.focusX - Math.sin(yaw) * dist;
    const cz = beat.focusZ - Math.cos(yaw) * dist;
    const floor = getSurfaceHeight(cx, cz);
    const swayX = Math.sin(this.totalTime * 1.9) * handheld;
    const swayY = Math.cos(this.totalTime * 1.4) * handheld * 0.7;
    const cy = Math.max(floor + 1.15, beat.focusY + beat.heightOffset + heightDelta + swayY);

    _camPos.set(cx + swayX, cy, cz);
    _camLook.set(beat.focusX, beat.focusY + lookYOff, beat.focusZ);

    // Smooth snap on opening frame of a montage cut, silky exponential damping during glide
    const isHardCut = this.beatElapsed < 0.06 && style !== 'shoulder_dive';
    const blend = isHardCut ? 0.85 : 1 - Math.exp(-5.8 * Math.max(dt, 0.016));
    camera.position.lerp(_camPos, blend);
    if (Math.abs(camera.fov - targetFov) > 0.15) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5.0 * Math.max(dt, 0.016)));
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
      isTrailer: this.script.isTrailer ?? false,
      progress: Math.max(0, Math.min(1, this.beatElapsed / Math.max(0.5, beat.duration))),
      titleCard: beat.titleCard,
      titleSub: beat.titleSub,
    };
  }

  private triggerBeatAudio(): void {
    if (!this.script) return;
    const beat = this.script.beats[this.beatIndex];
    if (!beat) return;
    if (beat.scoreCue) {
      this.cb.onScoreCue?.(beat.scoreCue, beat.duration + 0.6, Boolean(this.script.isTrailer));
    } else if (this.beatIndex > 0) {
      this.cb.onScoreCue?.('whoosh', 0.25, Boolean(this.script.isTrailer));
    }
    const text = beat.voiceText ?? beat.line;
    if (text.trim().length > 0) {
      this.cb.onSpeak?.(text, beat.preferHindi ?? true);
    }
  }

  private finish(): void {
    const id = this.script?.id ?? '';
    this.script = null;
    this.beatIndex = 0;
    this.beatElapsed = 0;
    this.cb.onStopScore?.();
    this.cb.onChange?.();
    if (id) this.cb.onFinish?.(id);
  }
}

/**
 * GTA 6-style Neon Indian Landmark Opening Trailer Montage (~11s total)
 * Sweeps across Taj Mahal → India Gate & Red Fort → Hawa Mahal & Charminar →
 * Gateway of India & Mysore Palace → Glowing Movie Title Card → Seamless Dive to Player.
 */
export function buildOpeningTrailerCutscene(
  px: number,
  py: number,
  pz: number,
  heading: number,
  heroName: string,
): CutsceneScript {
  return {
    id: 'opening_trailer',
    title: 'GRAND BHARAT · VICE EDITION',
    isTrailer: true,
    beats: [
      {
        speaker: 'Agra · Uttar Pradesh',
        role: 'Taj Mahal Sunrise',
        line: '"Har gali me kahani hai... aur har khwab ki ek keemat."',
        voiceText: 'Har gali me kahani hai... aur har khwab ki ek keemat.',
        preferHindi: true,
        duration: 2.3,
        focusX: 244,
        focusY: 4.2,
        focusZ: -30,
        orbitDist: 22,
        heightOffset: 7.5,
        startYaw: -0.52,
        endYaw: 0.48,
        cameraStyle: 'title_montage',
        fov: 54,
        scoreCue: 'swell',
      },
      {
        speaker: 'New Delhi',
        role: 'India Gate & Lal Qila',
        line: '"Dilli ki sadkon se lekar Mumbai ke samundar tak..."',
        voiceText: 'Dilli ki sadkon se lekar Mumbai ke samundar tak.',
        preferHindi: true,
        duration: 2.0,
        focusX: 0,
        focusY: 3.5,
        focusZ: -22,
        orbitDist: 17.5,
        heightOffset: 6.2,
        startYaw: 0.65,
        endYaw: -0.35,
        cameraStyle: 'drone_sweep',
        fov: 52,
      },
      {
        speaker: 'Jaipur & Hyderabad',
        role: 'Hawa Mahal · Pink City',
        line: '"Ek naya daur shuru ho chuka hai."',
        voiceText: 'Ek naya daur shuru ho chuka hai.',
        preferHindi: true,
        duration: 1.9,
        focusX: -63,
        focusY: 5.5,
        focusZ: 20,
        orbitDist: 16,
        heightOffset: 5.8,
        startYaw: 1.15,
        endYaw: 2.15,
        cameraStyle: 'hero_low_angle',
        fov: 48,
        scoreCue: 'whoosh',
      },
      {
        speaker: 'Mumbai · Maharashtra',
        role: 'Gateway of India',
        line: '',
        voiceText: '',
        duration: 2.1,
        focusX: 96,
        focusY: 3.8,
        focusZ: 0,
        orbitDist: 18,
        heightOffset: 7.2,
        startYaw: -1.85,
        endYaw: -0.95,
        cameraStyle: 'title_montage',
        fov: 54,
        titleCard: 'GRAND BHARAT',
        titleSub: 'VICE EDITION · OPERATION TRISHUL',
        scoreCue: 'boom',
      },
      {
        speaker: heroName,
        role: 'Now Entering City',
        line: '"Chalo, shahar apna banate hain."',
        voiceText: 'Chalo, shahar apna banate hain.',
        preferHindi: true,
        duration: 2.6,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 5.8,
        heightOffset: 2.2,
        startYaw: heading + Math.PI - 0.35,
        endYaw: heading + Math.PI,
        cameraStyle: 'shoulder_dive',
        acting: 'step_forward',
        scoreCue: 'whoosh',
      },
    ],
  };
}

/** Universal 8–10s movie cutscene for Jobs, Heists & Street Races. */
export function buildActionMissionCutscene(
  id: string,
  title: string,
  roleLabel: string,
  briefing: string,
  rewardCash: number,
  px: number,
  py: number,
  pz: number,
  heading: number,
  targetX: number,
  targetY: number,
  targetZ: number,
  heroName: string,
): CutsceneScript {
  const dirToTarget = Math.atan2(targetX - px, targetZ - pz);
  return {
    id,
    title,
    beats: [
      {
        speaker: roleLabel,
        role: title,
        line: `"${briefing}"`,
        voiceText: briefing,
        preferHindi: true,
        duration: 3.4,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 7.2,
        heightOffset: 3.4,
        startYaw: heading + Math.PI - 0.72,
        endYaw: heading + Math.PI + 0.15,
        cameraStyle: 'drone_sweep',
        titleCard: title.toUpperCase(),
        titleSub: rewardCash > 0 ? `REWARD $${rewardCash.toLocaleString()}` : roleLabel.toUpperCase(),
        acting: 'look_target',
        scoreCue: 'swell',
      },
      {
        speaker: heroName,
        role: 'Mission Lock',
        line: `"Samajh gaya! ${rewardCash > 0 ? `$${rewardCash.toLocaleString()} ki deal hai — ` : ''}abhi nikalte hain."`,
        preferHindi: true,
        duration: 2.8,
        focusX: px,
        focusY: py + 0.1,
        focusZ: pz,
        orbitDist: 3.5,
        heightOffset: 1.55,
        startYaw: heading + Math.PI + 0.45,
        endYaw: heading + Math.PI - 0.15,
        cameraStyle: 'dolly_closeup',
        acting: 'talk',
      },
      {
        speaker: 'Tactical GPS',
        role: 'Objective Locked',
        line: '"Route radar par set hai — full speed jaao!"',
        voiceText: 'Route radar par set hai, full speed jaao!',
        preferHindi: true,
        duration: 2.6,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.35),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.35),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.35),
        orbitDist: 14.5,
        heightOffset: 6.8,
        startYaw: dirToTarget - 0.35,
        endYaw: dirToTarget + 0.3,
        cameraStyle: 'target_reveal',
        scoreCue: 'boom',
      },
    ],
  };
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
        voiceText: def.briefing,
        preferHindi: true,
        duration: 4.1,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 5.4,
        heightOffset: 2.35,
        startYaw: heading + Math.PI - 0.68,
        endYaw: heading + Math.PI + 0.25,
        cameraStyle: 'hero_low_angle',
        titleCard: `CHAPTER ${def.chapterNum}`,
        titleSub: def.chapterName.toUpperCase(),
        acting: 'look_target',
        scoreCue: 'swell',
      },
      {
        speaker: displayHero,
        role: heroRole,
        line: heroReply,
        preferHindi: true,
        duration: 3.3,
        focusX: px,
        focusY: py + 0.12,
        focusZ: pz,
        orbitDist: 3.4,
        heightOffset: 1.55,
        startYaw: heading + Math.PI + 0.52,
        endYaw: heading + Math.PI - 0.16,
        cameraStyle: 'dolly_closeup',
        acting: 'talk',
      },
      {
        speaker: 'Trishul Tactical GPS',
        role: `${def.title} · Target Locked`,
        line: `"Objective: ${firstLabel}. Reward $${def.rewardCash.toLocaleString()} · Time ${def.timeLimit}s."`,
        preferHindi: false,
        duration: 3.0,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.32),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.32),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.32),
        orbitDist: 16.5,
        heightOffset: 8.6,
        startYaw: dirToTarget - 0.38,
        endYaw: dirToTarget + 0.38,
        cameraStyle: 'target_reveal',
        acting: 'weapon_check',
        scoreCue: 'boom',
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
        duration: 4.1,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 15.5,
        heightOffset: 8.8,
        startYaw: heading + 0.7,
        endYaw: heading + 1.85,
        cameraStyle: 'drone_sweep',
        titleCard: stateName.toUpperCase(),
        titleSub: `${landmark} · ${tempC}°C`,
        scoreCue: 'swell',
      },
      {
        speaker: 'Local Guide',
        role: stateName,
        line: `"Station ke bahar signboards, golden landmarks aur state mission beacons dikhenge — enjoy karo!"`,
        preferHindi: true,
        duration: 3.6,
        focusX: px + Math.sin(heading) * 10,
        focusY: py + 0.8,
        focusZ: pz + Math.cos(heading) * 10,
        orbitDist: 9.2,
        heightOffset: 3.6,
        startYaw: heading - 0.5,
        endYaw: heading + 0.45,
        cameraStyle: 'shoulder_dive',
        acting: 'step_forward',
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
        duration: 3.8,
        focusX: px,
        focusY: py,
        focusZ: pz,
        orbitDist: 8.5,
        heightOffset: 4.2,
        startYaw: dir - 0.9,
        endYaw: dir - 0.15,
        cameraStyle: 'hero_low_angle',
        titleCard: title.toUpperCase(),
        titleSub: `${stateName.toUpperCase()} · $${rewardCash.toLocaleString()}`,
        acting: 'talk',
        scoreCue: 'swell',
      },
      {
        speaker: 'GPS Dispatch',
        role: 'Route Locked',
        line: `"Pehla golden ring radar par set hai — fast bike ya SUV lo aur nikal pado!"`,
        preferHindi: true,
        duration: 3.0,
        focusX: THREE.MathUtils.lerp(px, targetX, 0.35),
        focusY: THREE.MathUtils.lerp(py, targetY, 0.35),
        focusZ: THREE.MathUtils.lerp(pz, targetZ, 0.35),
        orbitDist: 16,
        heightOffset: 8.0,
        startYaw: dir - 0.25,
        endYaw: dir + 0.3,
        cameraStyle: 'target_reveal',
        acting: 'weapon_check',
        scoreCue: 'boom',
      },
    ],
  };
}
