import * as THREE from 'three';
import { CharacterRig } from './models';
import { WeatherType } from './types';

export interface CharacterGTA4Input {
  dt: number;
  elapsed: number;
  rig: CharacterRig;
  heading: number;
  speed: number;
  maxRunSpeed: number;
  moving: boolean;
  grounded: boolean;
  swimming: boolean;
  sitting: boolean;
  crouching: boolean;
  aiming: boolean;
  holdingGun: boolean;
  ragdollActive: boolean;
  emoteActive: boolean;
  healthRatio: number;
  staminaRatio: number;
  weather: WeatherType;
  indoors: boolean;
  walkCycle: number;
}

function wrapAngle(a: number): number {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * GTA 4 style weighty character physics layer:
 * - Momentum turn banking & acceleration pitch
 * - Heavy stop weight-shift dip & balance arm swing
 * - Asymmetric low-health injured limp & rib brace
 * - Directional hit-flinch / stagger spring impulse
 * - Heavy breathing after sprint & rain-hunch idle
 */
export class CharacterGTA4Motion {
  private prevHeading = 0;
  private hasPrevHeading = false;
  private prevSpeed = 0;

  private leanRoll = 0;
  private leanRollVel = 0;
  private leanPitch = 0;
  private leanPitchVel = 0;
  private stopDip = 0;
  private stopDipVel = 0;
  private breathPhase = 0;

  private staggerPitch = 0;
  private staggerPitchVel = 0;
  private staggerRoll = 0;
  private staggerRollVel = 0;

  private idleWeightShift = 0;

  public triggerHitImpulse(
    playerHeading: number,
    sourceX: number | undefined,
    sourceZ: number | undefined,
    playerX: number,
    playerZ: number,
    power = 1,
  ): void {
    const p = THREE.MathUtils.clamp(power, 0.35, 2.2);
    if (sourceX !== undefined && sourceZ !== undefined) {
      const hitFromWorld = Math.atan2(sourceX - playerX, sourceZ - playerZ);
      const rel = wrapAngle(hitFromWorld - playerHeading);
      // Knock upper body away from impact direction
      this.staggerPitchVel -= Math.cos(rel) * 3.4 * p;
      this.staggerRollVel += Math.sin(rel) * 3.8 * p;
    } else {
      this.staggerPitchVel -= 2.8 * p;
      this.staggerRollVel += (Math.random() > 0.5 ? 1 : -1) * 1.9 * p;
    }
  }

  public reset(heading = 0): void {
    this.prevHeading = heading;
    this.hasPrevHeading = true;
    this.prevSpeed = 0;
    this.leanRoll = 0;
    this.leanRollVel = 0;
    this.leanPitch = 0;
    this.leanPitchVel = 0;
    this.stopDip = 0;
    this.stopDipVel = 0;
    this.staggerPitch = 0;
    this.staggerPitchVel = 0;
    this.staggerRoll = 0;
    this.staggerRollVel = 0;
  }

  public update(input: CharacterGTA4Input): void {
    const {
      dt,
      elapsed,
      rig,
      heading,
      speed,
      maxRunSpeed,
      moving,
      grounded,
      swimming,
      sitting,
      crouching,
      aiming,
      holdingGun,
      ragdollActive,
      emoteActive,
      healthRatio,
      staminaRatio,
      weather,
      indoors,
      walkCycle,
    } = input;

    if (ragdollActive || swimming || sitting) {
      this.prevHeading = heading;
      this.hasPrevHeading = true;
      this.prevSpeed = speed;
      return;
    }

    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    if (!this.hasPrevHeading) {
      this.prevHeading = heading;
      this.hasPrevHeading = true;
    }

    const turnRate = wrapAngle(heading - this.prevHeading) / safeDt;
    const accel = (speed - this.prevSpeed) / safeDt;
    this.prevHeading = heading;
    this.prevSpeed = speed;

    const speedFrac = THREE.MathUtils.clamp(speed / Math.max(1, maxRunSpeed), 0, 1.35);

    // 1. GTA 4 Momentum Banking & Acceleration Pitch (spring-damped)
    const targetRoll = THREE.MathUtils.clamp(
      -turnRate * (0.045 + speedFrac * 0.055),
      -0.22,
      0.22,
    );
    const targetPitch = crouching
      ? 0.14 + speedFrac * 0.06
      : moving
        ? THREE.MathUtils.clamp(speedFrac * 0.12 + accel * 0.011, -0.1, 0.24)
        : 0;

    // Trigger heavy weight-shift dip on abrupt deceleration from run
    if (accel < -7.5 && this.prevSpeed < 12 && grounded && speedFrac < 0.75) {
      this.stopDipVel += Math.min(1.6, -accel * 0.085);
    }

    // Spring integrations
    const rollStiff = 68;
    const rollDamp = 11;
    this.leanRollVel += ((targetRoll - this.leanRoll) * rollStiff - this.leanRollVel * rollDamp) * safeDt;
    this.leanRoll += this.leanRollVel * safeDt;

    const pitchStiff = 64;
    const pitchDamp = 10.5;
    this.leanPitchVel += ((targetPitch - this.leanPitch) * pitchStiff - this.leanPitchVel * pitchDamp) * safeDt;
    this.leanPitch += this.leanPitchVel * safeDt;

    this.stopDipVel += ((0 - this.stopDip) * 52 - this.stopDipVel * 9.5) * safeDt;
    this.stopDip = THREE.MathUtils.clamp(this.stopDip + this.stopDipVel * safeDt, -0.04, 0.11);

    // 2. Hit-flinch / stagger spring recovery
    this.staggerPitchVel += ((0 - this.staggerPitch) * 74 - this.staggerPitchVel * 8.5) * safeDt;
    this.staggerPitch = THREE.MathUtils.clamp(this.staggerPitch + this.staggerPitchVel * safeDt, -0.45, 0.35);

    this.staggerRollVel += ((0 - this.staggerRoll) * 70 - this.staggerRollVel * 8.5) * safeDt;
    this.staggerRoll = THREE.MathUtils.clamp(this.staggerRoll + this.staggerRollVel * safeDt, -0.42, 0.42);

    // 3. Heavy breathing frequency responds to stamina & health
    const fatigue = THREE.MathUtils.clamp((1 - staminaRatio) * 0.7 + (1 - healthRatio) * 0.55, 0, 1);
    const breathRate = 1.9 + fatigue * 2.9 + speedFrac * 1.4;
    this.breathPhase += safeDt * breathRate;
    const breath = Math.sin(this.breathPhase);

    // 4. Low-health injured limp (below 42% HP)
    const limpStrength = healthRatio < 0.42 ? THREE.MathUtils.clamp((0.42 - healthRatio) / 0.32, 0, 1) : 0;

    // 5. Idle weight shift + rain hunch
    const targetIdleShift = !moving && grounded && !aiming && !emoteActive ? Math.sin(elapsed * 0.75) * 0.045 : 0;
    this.idleWeightShift += (targetIdleShift - this.idleWeightShift) * (1 - Math.exp(-3.5 * safeDt));
    const rainHunch = !indoors && (weather === 'rain' || weather === 'storm') && !moving && !aiming && !holdingGun ? 1 : 0;

    // Apply cleanly to bodyPivot & hipGroup (additive, respecting base pose)
    const limpTilt = limpStrength * (moving ? 0.08 + Math.sin(walkCycle) * 0.065 : 0.055);
    const limpDip = limpStrength * (moving ? Math.max(0, Math.sin(walkCycle)) * 0.048 : 0.02);

    rig.bodyPivot.rotation.x = THREE.MathUtils.clamp(
      this.leanPitch + this.staggerPitch + rainHunch * 0.09 + breath * (0.008 + fatigue * 0.014),
      -0.48,
      0.42,
    );
    rig.bodyPivot.rotation.z = THREE.MathUtils.clamp(
      this.leanRoll + this.staggerRoll + limpTilt + this.idleWeightShift * 0.75,
      -0.42,
      0.42,
    );

    rig.hipGroup.position.y -= this.stopDip + limpDip;
    rig.hipGroup.position.y += breath * (0.004 + fatigue * 0.006);

    // Weight-shift hip counter tilt while idling
    if (!moving && grounded && !aiming && !emoteActive) {
      rig.hipGroup.rotation.z += this.idleWeightShift * 0.65;
    }

    // Injured leg drag + protective rib brace
    if (limpStrength > 0.08 && !aiming && !emoteActive) {
      if (moving) {
        const s = Math.sin(walkCycle);
        rig.rightThigh.rotation.x *= 1 - limpStrength * 0.34;
        rig.rightShin.rotation.x += limpStrength * Math.max(0, s) * 0.24;
      }
      if (!holdingGun) {
        rig.leftShoulder.rotation.x += (-0.52 - rig.leftShoulder.rotation.x) * (limpStrength * 0.55);
        rig.leftShoulder.rotation.z += (0.28 - rig.leftShoulder.rotation.z) * (limpStrength * 0.55);
        rig.leftForearm.rotation.x += (-1.05 - rig.leftForearm.rotation.x) * (limpStrength * 0.55);
      }
    }

    // Balance counter-arm during sharp stop dip
    if (this.stopDip > 0.02 && !aiming && !holdingGun && !emoteActive) {
      const bAmt = Math.min(1, this.stopDip * 8.5);
      rig.leftShoulder.rotation.z -= bAmt * 0.22;
      rig.rightShoulder.rotation.z += bAmt * 0.22;
    }

    // Subtle rain-shield hunch in storm/rain idle
    if (rainHunch > 0 && !emoteActive) {
      rig.leftShoulder.rotation.z += 0.14;
      rig.rightShoulder.rotation.z -= 0.14;
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.18, 6, safeDt);
    } else if (fatigue > 0.55 && !moving && !aiming && !emoteActive) {
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, 0.1 + breath * 0.05, 5, safeDt);
    } else if (!aiming) {
      rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, -this.leanPitch * 0.45, 7, safeDt);
    }

    // Add breathing lift to shoulders for unmistakable living feel
    rig.leftShoulder.rotation.z -= breath * (0.014 + fatigue * 0.026);
    rig.rightShoulder.rotation.z += breath * (0.014 + fatigue * 0.026);

    // Extra secondary whip on ponytail & cloth hem from lean/turn momentum
    if (rig.ponytail) {
      rig.ponytail.rotation.z += THREE.MathUtils.clamp(-this.leanRoll * 1.45, -0.35, 0.35);
      rig.ponytail.rotation.x += THREE.MathUtils.clamp(this.staggerPitch * 0.65, -0.25, 0.25);
    }
    if (rig.clothHemPivot) {
      rig.clothHemPivot.rotation.z = THREE.MathUtils.clamp(-this.leanRoll * 0.7, -0.18, 0.18);
    }
  }
}
