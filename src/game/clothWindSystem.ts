import * as THREE from 'three';

export type ClothGarmentType =
  | 'torso'
  | 'pants'
  | 'hem'
  | 'lapel'
  | 'scarf'
  | 'kurta'
  | 'coat'
  | 'canopy';

export interface WindSample {
  wx: number;
  wz: number;
  speed: number;
  gust: number;
  coastalFactor: number;
}

export interface ClothWindUniforms {
  uWindTime: { value: number };
  uWindLocal: { value: THREE.Vector3 };
  uWindSpeed: { value: number };
  uWindGust: { value: number };
  uWeatherFactor: { value: number };
}

export interface ClothSpringRigState {
  hemPitch: number;
  hemPitchVel: number;
  hemRoll: number;
  hemRollVel: number;
  lapelFlare: number;
  lapelVel: number;
  scarfPitch: number;
  scarfPitchVel: number;
  scarfRoll: number;
  scarfRollVel: number;
  ponytailPitch: number;
  ponytailVel: number;
  ponytailRoll: number;
  ponytailRollVel: number;
  canopySwayX: number;
  canopySwayZ: number;
  flutterPhase: number;
  effectiveAirspeed: number;
}

const COASTAL_BIOMES = new Set([
  'goa',
  'kerala',
  'tamil_nadu',
  'andhra_pradesh',
  'puducherry',
  'daman_diu',
  'andaman',
  'lakshadweep',
  'maharashtra',
  'west_bengal',
  'gujarat',
  'odisha',
]);

// Global GPU uniforms shared by all NPCs, Police, Shopkeepers & ambient pedestrian clothes (zero per-NPC allocs)
export const globalNpcClothUniforms = {
  uGlobalWindTime: { value: 0 },
  uGlobalWindVec: { value: new THREE.Vector3(-4.2, 0.35, 1.4) }, // (worldWindX, coastalStrength, worldWindZ)
  uGlobalWindGust: { value: 0.45 },
  uGlobalWeatherFactor: { value: 0 },
};

export function createHeroClothUniforms(): ClothWindUniforms {
  return {
    uWindTime: { value: 0 },
    uWindLocal: { value: new THREE.Vector3(0, 0, -0.5) },
    uWindSpeed: { value: 1.5 },
    uWindGust: { value: 0.25 },
    uWeatherFactor: { value: 0 },
  };
}

export function createClothSpringState(): ClothSpringRigState {
  return {
    hemPitch: 0,
    hemPitchVel: 0,
    hemRoll: 0,
    hemRollVel: 0,
    lapelFlare: 0,
    lapelVel: 0,
    scarfPitch: 0,
    scarfPitchVel: 0,
    scarfRoll: 0,
    scarfRollVel: 0,
    ponytailPitch: 0.06,
    ponytailVel: 0,
    ponytailRoll: 0,
    ponytailRollVel: 0,
    canopySwayX: 0,
    canopySwayZ: 0,
    flutterPhase: Math.random() * Math.PI * 2,
    effectiveAirspeed: 0,
  };
}

/**
 * Computes realistic directional wind & gust intensity at (x, z) including
 * Marine Drive coastal sea breezes, tropical storm squalls, and mountain gusts.
 * Zero allocations: writes directly into `out`.
 */
export function sampleWorldWind(
  x: number,
  z: number,
  elapsed: number,
  weather: 'clear' | 'rain' | 'storm',
  biomeId: string | undefined,
  isColdBiome: boolean,
  out: WindSample,
): WindSample {
  // East coastline sits near x=76..102 (Marine Drive Promenade + Beach + Atlantic/Arabian Sea)
  const viceCoastFactor = THREE.MathUtils.clamp((x - 42) / 52, 0, 1);
  const biomeCoast = biomeId && COASTAL_BIOMES.has(biomeId) ? 0.78 : 0;
  const coastalFactor = Math.max(viceCoastFactor, biomeCoast);

  const weatherMult = weather === 'storm' ? 2.25 : weather === 'rain' ? 1.52 : 1.0;
  const mountainBoost = isColdBiome ? 3.8 : 0;

  // Rolling ocean breeze swells + crisp gust bursts (~every 5-8s)
  const swellWave = 0.5 + 0.5 * Math.sin(x * 0.036 + z * 0.024 - elapsed * 1.15);
  const sharpGust = Math.pow(Math.max(0, Math.sin(elapsed * 0.58 + x * 0.016 - z * 0.013)), 3.2);
  const squallBurst =
    weather === 'storm'
      ? Math.pow(Math.max(0, Math.sin(elapsed * 1.25 - z * 0.025)), 2.0) * 0.65
      : 0;

  const gust = THREE.MathUtils.clamp(
    0.18 + swellWave * (0.35 + coastalFactor * 0.45) + sharpGust * (0.55 + coastalFactor * 0.55) + squallBurst,
    0.12,
    1.85,
  );

  // Base onshore breeze flows inland (-X) with subtle shifting north-south swirl
  const dirAngle = Math.PI + 0.28 + Math.sin(elapsed * 0.21 + z * 0.008) * (0.32 + (weather !== 'clear' ? 0.24 : 0));
  const baseSpeed = (1.65 + coastalFactor * 5.6 + mountainBoost) * weatherMult;
  const totalSpeed = baseSpeed * (0.68 + gust * 0.62);

  out.wx = Math.sin(dirAngle) * totalSpeed;
  out.wz = Math.cos(dirAngle) * totalSpeed;
  out.speed = totalSpeed;
  out.gust = gust;
  out.coastalFactor = coastalFactor;
  return out;
}

export function updateGlobalNpcClothWind(
  elapsed: number,
  wx: number,
  wz: number,
  gust: number,
  coastalFactor: number,
  weather: 'clear' | 'rain' | 'storm',
): void {
  globalNpcClothUniforms.uGlobalWindTime.value = elapsed;
  globalNpcClothUniforms.uGlobalWindVec.value.set(wx, coastalFactor, wz);
  globalNpcClothUniforms.uGlobalWindGust.value = gust;
  globalNpcClothUniforms.uGlobalWeatherFactor.value =
    weather === 'storm' ? 1.0 : weather === 'rain' ? 0.52 : 0.0;
}

export interface ClothShaderOptions {
  scope: 'hero' | 'npc';
  heroUniforms?: ClothWindUniforms;
  garmentType: ClothGarmentType;
  flexAmp?: number;
}

/**
 * Extends MeshStandardMaterial / MeshPhysicalMaterial via onBeforeCompile with
 * real-time traveling cloth ripple displacement + normal fold shading, preserving
 * 4K weave normals, shadows, and studio environment reflections.
 */
export function applyClothWindShader(
  mat: THREE.MeshStandardMaterial | undefined,
  options: ClothShaderOptions,
): void {
  if (!mat) return;
  const { scope, heroUniforms, garmentType, flexAmp = 1.0 } = options;

  const isTorso = garmentType === 'torso' || garmentType === 'kurta' || garmentType === 'coat';
  const isKurta = garmentType === 'kurta';
  const isPants = garmentType === 'pants';
  const isHem = garmentType === 'hem';
  const isLapel = garmentType === 'lapel';
  const isScarf = garmentType === 'scarf';
  const isCanopy = garmentType === 'canopy';

  const baseAmp =
    (isCanopy
      ? 0.075
      : isScarf
        ? 0.042
        : isHem
          ? 0.036
          : isKurta
            ? 0.038
            : isLapel
              ? 0.024
              : isPants
                ? 0.017
                : isTorso
                  ? 0.014
                  : 0.016) * flexAmp;

  const prevKeyFn = mat.customProgramCacheKey?.bind(mat);
  const shaderKey = `cloth-wind-${scope}-${garmentType}-${Math.round(baseAmp * 1000)}`;
  mat.customProgramCacheKey = () => (prevKeyFn ? `${prevKeyFn()}|${shaderKey}` : shaderKey);

  const prevCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) prevCompile(shader, renderer);

    if (scope === 'hero' && heroUniforms) {
      shader.uniforms.uWindTime = heroUniforms.uWindTime;
      shader.uniforms.uWindLocal = heroUniforms.uWindLocal;
      shader.uniforms.uWindSpeed = heroUniforms.uWindSpeed;
      shader.uniforms.uWindGust = heroUniforms.uWindGust;
      shader.uniforms.uWeatherFactor = heroUniforms.uWeatherFactor;
    } else {
      shader.uniforms.uGlobalWindTime = globalNpcClothUniforms.uGlobalWindTime;
      shader.uniforms.uGlobalWindVec = globalNpcClothUniforms.uGlobalWindVec;
      shader.uniforms.uGlobalWindGust = globalNpcClothUniforms.uGlobalWindGust;
      shader.uniforms.uGlobalWeatherFactor = globalNpcClothUniforms.uGlobalWeatherFactor;
    }

    const uniformDecl =
      scope === 'hero'
        ? `
        uniform float uWindTime;
        uniform vec3 uWindLocal;
        uniform float uWindSpeed;
        uniform float uWindGust;
        uniform float uWeatherFactor;
        `
        : `
        uniform float uGlobalWindTime;
        uniform vec3 uGlobalWindVec;
        uniform float uGlobalWindGust;
        uniform float uGlobalWeatherFactor;
        `;

    // Weight profile matching exact local garment coordinates in models.ts / characterSculptedGeo.ts
    const pinExpr = isHem
      ? `clamp(-position.y / 0.14, 0.0, 1.0)` // 0 at waist ring (y=0), 1 at hanging hem bottom (-0.12..-0.22)
      : isScarf
        ? `clamp(-position.y / 0.24, 0.0, 1.0)` // 0 at neck knot, 1 at trailing tip
        : isLapel
          ? `clamp((0.14 - position.y) / 0.22, 0.0, 1.0) * smoothstep(0.0, 0.045, abs(position.x))`
          : isCanopy
            ? `smoothstep(0.0, 0.45, length(position.xz) * 0.48)`
            : isPants
              ? `smoothstep(-0.04, -0.36, position.y) * 0.9`
              : isKurta
                ? `clamp((0.28 - position.y) / 0.50, 0.08, 1.0)`
                : `clamp((0.46 - position.y) / 0.42, 0.0, 1.0) * smoothstep(-0.01, 0.12, position.y)`;

    const windSetupGlsl =
      scope === 'hero'
        ? `
        float cwTime = uWindTime;
        vec3 cwDir = uWindLocal;
        float cwSpeed = uWindSpeed;
        float cwGust = uWindGust + uWeatherFactor * 0.45;
        `
        : `
        float cwTime = uGlobalWindTime;
        vec3 cwWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        float cwSpatial = 0.65 + 0.55 * sin(cwWorldPos.x * 0.085 + cwWorldPos.z * 0.072 - cwTime * 1.65);
        float cwInvScale = 1.0 / max(0.01, length(modelMatrix[0].xyz));
        vec3 cwWorldWind = vec3(uGlobalWindVec.x, 0.0, uGlobalWindVec.z);
        vec3 cwDir = (vec4(cwWorldWind, 0.0) * modelMatrix).xyz * cwInvScale;
        float cwCoast = uGlobalWindVec.y;
        float cwSpeed = length(cwDir) * (0.65 + cwCoast * 0.55) * cwSpatial;
        float cwGust = uGlobalWindGust * cwSpatial + uGlobalWeatherFactor * 0.4;
        `;

    const clothCalcGlsl = `
      ${windSetupGlsl}
      float cwPin = ${pinExpr};
      float cwVelNorm = clamp(cwSpeed / 14.0, 0.0, 1.65);
      float cwFreq = 5.4 + cwVelNorm * 11.5 + cwGust * 2.4;
      float cwAmp = ${baseAmp.toFixed(4)} * cwPin * (0.28 + cwVelNorm * 1.25 + cwGust * 0.58);
      float cwPhaseA = position.x * 18.0 + position.y * 14.0 + position.z * 11.0 - cwTime * cwFreq;
      float cwPhaseB = position.z * 23.0 - position.y * 19.0 - cwTime * (cwFreq * 1.43);
      float cwRipple = sin(cwPhaseA) * 0.65 + cos(cwPhaseB) * 0.35;
      float cwBillow = cwAmp * (0.55 + 0.45 * cwRipple);
      vec3 cwWindNorm = length(cwDir) > 0.05 ? normalize(cwDir) : vec3(0.0, 0.0, -1.0);
    `;

    shader.vertexShader = uniformDecl + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      `
      #include <beginnormal_vertex>
      {
        ${clothCalcGlsl}
        float cwSlope = cos(cwPhaseA) * cwPin * cwVelNorm * 0.32;
        objectNormal = normalize(objectNormal + vec3(cwSlope * 0.55, 0.0, cwSlope * 0.45));
      }
      `,
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      {
        ${clothCalcGlsl}
        // Subtle normal ripple + directional aerodynamic push in wind vector
        transformed += normal * (cwRipple * cwAmp * 0.72);
        transformed += cwWindNorm * (cwBillow * ${isHem || isKurta || isScarf ? '1.35' : '0.45'});
        ${isHem || isKurta ? 'transformed.y += abs(cwBillow) * 0.38;' : ''}
      }
      `,
    );
  };
  mat.needsUpdate = true;
}

export interface ClothActorInput {
  heading: number;
  vx: number;
  vz: number;
  vy: number;
  steerG?: number;
  elapsed: number;
  dt: number;
  windX: number;
  windZ: number;
  gust: number;
  weather: 'clear' | 'rain' | 'storm';
  inEnclosedCabin: boolean;
  isParachuting: boolean;
}

/**
 * Steps 2nd-order cloth springs (hem, coat lapels, scarf, ponytail, parachute canopy)
 * and updates the Hero/Partner GPU vertex cloth uniforms in character-local space.
 */
export function stepHeroClothPhysics(
  state: ClothSpringRigState,
  uniforms: ClothWindUniforms | undefined,
  input: ClothActorInput,
): {
  hemPitch: number;
  hemRoll: number;
  lapelFlare: number;
  scarfPitch: number;
  scarfRoll: number;
  ponytailPitch: number;
  ponytailRoll: number;
  ponytailTipPitch: number;
  canopySwayX: number;
  canopySwayZ: number;
} {
  const {
    heading,
    vx,
    vz,
    vy,
    steerG = 0,
    elapsed,
    dt,
    windX,
    windZ,
    gust,
    weather,
    inEnclosedCabin,
    isParachuting,
  } = input;

  const cabinDamp = inEnclosedCabin ? 0.08 : 1.0;

  // Relative airflow vector = worldWind - actorVelocity
  const relWx = (windX - vx) * cabinDamp;
  const relWz = (windZ - vz) * cabinDamp;
  const sinH = Math.sin(heading);
  const cosH = Math.cos(heading);

  // Project into character-local coords: +X = right, +Z = facing forward
  const localFwdAir = relWx * sinH + relWz * cosH; // negative when running/riding forward!
  const localRightAir = relWx * cosH - relWz * sinH; // positive when wind blows toward character's +X right side
  const airspeed = Math.hypot(localFwdAir, localRightAir) + Math.abs(vy) * 0.25 * cabinDamp;
  state.effectiveAirspeed = airspeed;

  const speedNorm = THREE.MathUtils.clamp(airspeed / 24, 0, 1.35);
  const windBackPush = THREE.MathUtils.clamp(-localFwdAir / 22, -0.35, 1.25);
  const windSidePush = THREE.MathUtils.clamp(localRightAir / 20 - steerG * 0.35, -1.1, 1.1);
  const flutterAmp = (0.018 + speedNorm * 0.095) * (0.65 + gust * 0.55) * cabinDamp;
  state.flutterPhase += dt * (6.2 + speedNorm * 14.5 + gust * 3.0);

  const flutterA = Math.sin(state.flutterPhase);
  const flutterB = Math.cos(state.flutterPhase * 1.47 + 0.8);

  // 1. Cloth Hem (coat/jacket/skirt wrap: +rotation.x lifts -Y hem backward toward -Z!)
  const hemPitchTarget =
    THREE.MathUtils.clamp(windBackPush * 0.56 + Math.max(0, -vy * 0.045) * cabinDamp, -0.22, 0.78) +
    flutterA * flutterAmp;
  const hemRollTarget = THREE.MathUtils.clamp(windSidePush * 0.38, -0.46, 0.46) + flutterB * flutterAmp * 0.7;

  const hemPitchAcc = (hemPitchTarget - state.hemPitch) * 62 - state.hemPitchVel * 8.6;
  state.hemPitchVel += hemPitchAcc * dt;
  state.hemPitch = THREE.MathUtils.clamp(state.hemPitch + state.hemPitchVel * dt, -0.26, 0.85);

  const hemRollAcc = (hemRollTarget - state.hemRoll) * 56 - state.hemRollVel * 8.2;
  state.hemRollVel += hemRollAcc * dt;
  state.hemRoll = THREE.MathUtils.clamp(state.hemRoll + state.hemRollVel * dt, -0.52, 0.52);

  // 2. Jacket Lapels (flare outward & quiver in high speed or coastal gusts)
  const lapelTarget =
    THREE.MathUtils.clamp(speedNorm * 0.28 + gust * 0.12 * cabinDamp, 0, 0.38) +
    Math.abs(flutterB) * flutterAmp * 0.85;
  const lapelAcc = (lapelTarget - state.lapelFlare) * 78 - state.lapelVel * 9.5;
  state.lapelVel += lapelAcc * dt;
  state.lapelFlare = THREE.MathUtils.clamp(state.lapelFlare + state.lapelVel * dt, -0.04, 0.45);

  // 3. Scarf / Sash Tail (streams outward & laterally in breeze without torso clipping)
  const scarfPitchTarget =
    THREE.MathUtils.clamp(Math.max(0, windBackPush) * 0.62 + gust * 0.14 * cabinDamp, -0.08, 0.92) +
    flutterB * flutterAmp * 1.15;
  const scarfRollTarget = THREE.MathUtils.clamp(windSidePush * 0.52, -0.68, 0.68) + flutterA * flutterAmp;

  const scarfPAcc = (scarfPitchTarget - state.scarfPitch) * 64 - state.scarfPitchVel * 8.0;
  state.scarfPitchVel += scarfPAcc * dt;
  state.scarfPitch = THREE.MathUtils.clamp(state.scarfPitch + state.scarfPitchVel * dt, -0.14, 1.05);

  const scarfRAcc = (scarfRollTarget - state.scarfRoll) * 58 - state.scarfRollVel * 7.8;
  state.scarfRollVel += scarfRAcc * dt;
  state.scarfRoll = THREE.MathUtils.clamp(state.scarfRoll + state.scarfRollVel * dt, -0.75, 0.75);

  // 4. Ponytail Hair Physics (+rotation.x lifts rear hair UP & BACK toward -Z!)
  const vertLift = THREE.MathUtils.clamp(-vy * 0.055 * cabinDamp, -0.35, 0.55);
  const hairTargetPitch =
    THREE.MathUtils.clamp(0.06 + Math.max(0, windBackPush) * 0.78 + gust * 0.15 * cabinDamp + vertLift, -0.22, 1.18) +
    flutterA * flutterAmp * 0.9;
  const hairTargetRoll = THREE.MathUtils.clamp(windSidePush * 0.48, -0.58, 0.58) + flutterB * flutterAmp * 0.8;

  const hairPAcc = (hairTargetPitch - state.ponytailPitch) * 70 - state.ponytailVel * 8.4;
  state.ponytailVel += hairPAcc * dt;
  state.ponytailPitch = THREE.MathUtils.clamp(state.ponytailPitch + state.ponytailVel * dt, -0.25, 1.28);

  const hairRAcc = (hairTargetRoll - state.ponytailRoll) * 60 - state.ponytailRollVel * 7.8;
  state.ponytailRollVel += hairRAcc * dt;
  state.ponytailRoll = THREE.MathUtils.clamp(state.ponytailRoll + state.ponytailRollVel * dt, -0.64, 0.64);

  // 5. Parachute canopy crosswind sway
  if (isParachuting) {
    state.canopySwayX = THREE.MathUtils.damp(state.canopySwayX, -windSidePush * 0.14 + flutterB * 0.03, 5, dt);
    state.canopySwayZ = THREE.MathUtils.damp(state.canopySwayZ, windBackPush * 0.11 + flutterA * 0.025, 5, dt);
  } else {
    state.canopySwayX = 0;
    state.canopySwayZ = 0;
  }

  // Sync GPU Cloth Shader Uniforms
  if (uniforms) {
    uniforms.uWindTime.value = elapsed;
    uniforms.uWindLocal.value.set(localRightAir, -vy * 0.35 * cabinDamp, localFwdAir);
    uniforms.uWindSpeed.value = airspeed;
    uniforms.uWindGust.value = gust * cabinDamp;
    uniforms.uWeatherFactor.value =
      (weather === 'storm' ? 1.0 : weather === 'rain' ? 0.52 : 0.0) * cabinDamp;
  }

  return {
    hemPitch: state.hemPitch,
    hemRoll: state.hemRoll,
    lapelFlare: state.lapelFlare,
    scarfPitch: state.scarfPitch,
    scarfRoll: state.scarfRoll,
    ponytailPitch: state.ponytailPitch,
    ponytailRoll: state.ponytailRoll,
    ponytailTipPitch: state.ponytailPitch * 0.52 - state.ponytailVel * 0.035 + flutterB * flutterAmp * 0.8,
    canopySwayX: state.canopySwayX,
    canopySwayZ: state.canopySwayZ,
  };
}

/**
 * Lightweight O(1) damped cloth & hair pivot animation for visible NPCs & Police Officers
 * reacting to coastal breeze gusts, running/fleeing speed, and nearby passing vehicles/rotors!
 */
export function stepNpcClothPivots(
  rig: {
    clothHemPivot?: THREE.Group;
    scarfTailPivot?: THREE.Group;
    ponytail?: THREE.Group;
    clothSpring?: ClothSpringRigState;
  },
  heading: number,
  vx: number,
  vz: number,
  windX: number,
  windZ: number,
  gust: number,
  elapsed: number,
  dt: number,
  phaseSeed = 0,
): void {
  if (!rig.clothHemPivot && !rig.scarfTailPivot && !rig.ponytail) return;

  const relWx = windX - vx;
  const relWz = windZ - vz;
  const sinH = Math.sin(heading);
  const cosH = Math.cos(heading);
  const localFwd = relWx * sinH + relWz * cosH;
  const localRight = relWx * cosH - relWz * sinH;

  const airSpd = Math.hypot(localFwd, localRight);
  const spdNorm = THREE.MathUtils.clamp(airSpd / 14, 0, 1.2);
  const flutter = Math.sin(elapsed * (6.4 + spdNorm * 11.0) + phaseSeed);
  const backTilt = THREE.MathUtils.clamp(-localFwd / 15, -0.22, 0.72);
  const sideTilt = THREE.MathUtils.clamp(localRight / 14, -0.45, 0.45);
  const damp = 1 - Math.exp(-10 * dt);

  if (rig.clothHemPivot) {
    const targetX = Math.max(-0.18, backTilt * 0.62) + flutter * (0.025 + spdNorm * 0.08 + gust * 0.03);
    const targetZ = sideTilt * 0.55 + Math.cos(elapsed * 5.8 + phaseSeed) * (0.015 + spdNorm * 0.05);
    rig.clothHemPivot.rotation.x += (targetX - rig.clothHemPivot.rotation.x) * damp;
    rig.clothHemPivot.rotation.z += (targetZ - rig.clothHemPivot.rotation.z) * damp;
  }

  if (rig.scarfTailPivot) {
    // Police tie / front scarf flutters outward safely without clipping into chest (+Z front)
    const targetX = -Math.max(0.02, Math.abs(backTilt) * 0.42 + gust * 0.08) + flutter * (0.02 + spdNorm * 0.07);
    const targetZ = sideTilt * 0.52 + flutter * (0.03 + spdNorm * 0.09);
    rig.scarfTailPivot.rotation.x += (targetX - rig.scarfTailPivot.rotation.x) * damp;
    rig.scarfTailPivot.rotation.z += (targetZ - rig.scarfTailPivot.rotation.z) * damp;
  }

  if (rig.ponytail) {
    const targetX = 0.08 + Math.max(0, backTilt) * 0.75 + flutter * (0.03 + spdNorm * 0.09);
    const targetZ = sideTilt * 0.58 + Math.cos(elapsed * 6.5 + phaseSeed) * (0.02 + spdNorm * 0.06);
    rig.ponytail.rotation.x += (targetX - rig.ponytail.rotation.x) * damp;
    rig.ponytail.rotation.z += (targetZ - rig.ponytail.rotation.z) * damp;
  }
}
