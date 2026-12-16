import * as THREE from 'three';
import type { CharacterRig } from './models';
import type { WorldNpc, WorldVehicle } from './world';

export interface CarDoorAnimState {
  phase: 'enter' | 'exit';
  vehicle: WorldVehicle;
  timer: number;
  duration: number;
  startX: number;
  startY: number;
  startZ: number;
  startHeading: number;
  doorX: number;
  doorZ: number;
  endX: number;
  endY: number;
  endZ: number;
}

export interface FullBodyOverlayInput {
  isInCover: boolean;
  coverNormalX: number;
  coverNormalZ: number;
  isAiming: boolean;
  isFiring: boolean;
  dodgeTimer: number;
  dodgeDuration: number;
  isVaultClimb: boolean;
  vaultProgress: number;
  meleeTimer: number;
  meleeComboStep: number;
  reloadTimer: number;
  reloadDuration: number;
  recoilKick: number;
  sipTimer: number;
  usingPhone: boolean;
  isRefueling: boolean;
  refuelTimer: number;
  isSitting: boolean;
  skidStopTimer: number;
  idleLifeTimer: number;
  isRaining: boolean;
  isCarryingNpc: boolean;
  carriedNpc: WorldNpc | null;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerHeading: number;
  fistBumpTimer: number;
  isMoving: boolean;
  isSwimming: boolean;
  isParachuting: boolean;
  hasRangedWeapon: boolean;
  simTime: number;
}

const MAX_FOOTPRINTS = 140;
const MAX_TIRE_TRACKS = 220;
const MAX_BREATH_PUFFS = 48;

const DUST_COLOR_HEX = 0x7c5f43;
const FROST_COLOR_HEX = 0xdbeafe;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export class RealismAnimationController {
  private readonly scene: THREE.Scene;
  private readonly dummy = new THREE.Object3D();
  private readonly tmpColorA = new THREE.Color();
  private readonly tmpColorB = new THREE.Color();

  // Footprints pool
  private readonly footprintsMesh: THREE.InstancedMesh;
  private readonly fpActive = new Uint8Array(MAX_FOOTPRINTS);
  private readonly fpAge = new Float32Array(MAX_FOOTPRINTS);
  private readonly fpLife = new Float32Array(MAX_FOOTPRINTS);
  private readonly fpX = new Float32Array(MAX_FOOTPRINTS);
  private readonly fpY = new Float32Array(MAX_FOOTPRINTS);
  private readonly fpZ = new Float32Array(MAX_FOOTPRINTS);
  private readonly fpRot = new Float32Array(MAX_FOOTPRINTS);
  private fpCursor = 0;
  private fpDirty = false;

  // Tire tracks pool
  private readonly tireTracksMesh: THREE.InstancedMesh;
  private readonly ttActive = new Uint8Array(MAX_TIRE_TRACKS);
  private readonly ttAge = new Float32Array(MAX_TIRE_TRACKS);
  private readonly ttLife = new Float32Array(MAX_TIRE_TRACKS);
  private readonly ttX = new Float32Array(MAX_TIRE_TRACKS);
  private readonly ttY = new Float32Array(MAX_TIRE_TRACKS);
  private readonly ttZ = new Float32Array(MAX_TIRE_TRACKS);
  private readonly ttRot = new Float32Array(MAX_TIRE_TRACKS);
  private ttCursor = 0;
  private ttDirty = false;

  // Cold breath vapor pool
  private readonly breathMesh: THREE.InstancedMesh;
  private readonly brActive = new Uint8Array(MAX_BREATH_PUFFS);
  private readonly brAge = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brLife = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brX = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brY = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brZ = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brVx = new Float32Array(MAX_BREATH_PUFFS);
  private readonly brVz = new Float32Array(MAX_BREATH_PUFFS);
  private brCursor = 0;
  private brDirty = false;

  public doorAnim: CarDoorAnimState | null = null;
  private peekBlend = 0;
  private coverCrouchBlend = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1. Footprints InstancedMesh
    const fpGeo = new THREE.CircleGeometry(0.115, 8);
    fpGeo.rotateX(-Math.PI / 2);
    fpGeo.scale(0.68, 1, 1.55);
    const fpMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.footprintsMesh = new THREE.InstancedMesh(fpGeo, fpMat, MAX_FOOTPRINTS);
    this.footprintsMesh.frustumCulled = false;
    this.footprintsMesh.renderOrder = 2;

    // 2. Tire tracks InstancedMesh
    const ttGeo = new THREE.PlaneGeometry(0.28, 0.96);
    ttGeo.rotateX(-Math.PI / 2);
    const ttMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.tireTracksMesh = new THREE.InstancedMesh(ttGeo, ttMat, MAX_TIRE_TRACKS);
    this.tireTracksMesh.frustumCulled = false;
    this.tireTracksMesh.renderOrder = 2;

    // 3. Cold breath vapor InstancedMesh
    const brGeo = new THREE.SphereGeometry(0.085, 7, 6);
    const brMat = new THREE.MeshBasicMaterial({
      color: 0xeef6ff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.breathMesh = new THREE.InstancedMesh(brGeo, brMat, MAX_BREATH_PUFFS);
    this.breathMesh.frustumCulled = false;
    this.breathMesh.renderOrder = 6;

    // Zero-scale all initial slots and pre-allocate instanceColor buffers
    this.dummy.position.set(0, -500, 0);
    this.dummy.rotation.set(0, 0, 0);
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    this.tmpColorA.setHex(0xffffff);

    for (let i = 0; i < MAX_FOOTPRINTS; i++) {
      this.footprintsMesh.setMatrixAt(i, this.dummy.matrix);
      this.footprintsMesh.setColorAt(i, this.tmpColorA);
    }
    for (let i = 0; i < MAX_TIRE_TRACKS; i++) {
      this.tireTracksMesh.setMatrixAt(i, this.dummy.matrix);
      this.tireTracksMesh.setColorAt(i, this.tmpColorA);
    }
    for (let i = 0; i < MAX_BREATH_PUFFS; i++) {
      this.breathMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.footprintsMesh.instanceMatrix.needsUpdate = true;
    if (this.footprintsMesh.instanceColor) this.footprintsMesh.instanceColor.needsUpdate = true;
    this.tireTracksMesh.instanceMatrix.needsUpdate = true;
    if (this.tireTracksMesh.instanceColor) this.tireTracksMesh.instanceColor.needsUpdate = true;
    this.breathMesh.instanceMatrix.needsUpdate = true;

    this.scene.add(this.footprintsMesh, this.tireTracksMesh, this.breathMesh);
  }

  public clearPools(): void {
    this.dummy.position.set(0, -500, 0);
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < MAX_FOOTPRINTS; i++) {
      this.fpActive[i] = 0;
      this.footprintsMesh.setMatrixAt(i, this.dummy.matrix);
    }
    for (let i = 0; i < MAX_TIRE_TRACKS; i++) {
      this.ttActive[i] = 0;
      this.tireTracksMesh.setMatrixAt(i, this.dummy.matrix);
    }
    for (let i = 0; i < MAX_BREATH_PUFFS; i++) {
      this.brActive[i] = 0;
      this.breathMesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.footprintsMesh.instanceMatrix.needsUpdate = true;
    this.tireTracksMesh.instanceMatrix.needsUpdate = true;
    this.breathMesh.instanceMatrix.needsUpdate = true;
    this.fpDirty = false;
    this.ttDirty = false;
    this.brDirty = false;
  }

  public spawnFootprint(
    x: number,
    y: number,
    z: number,
    heading: number,
    isLeft: boolean,
    tintHex: number,
  ): void {
    const idx = this.fpCursor;
    this.fpCursor = (this.fpCursor + 1) % MAX_FOOTPRINTS;
    const side = isLeft ? -0.14 : 0.14;
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    this.fpActive[idx] = 1;
    this.fpAge[idx] = 0;
    this.fpLife[idx] = 9.0;
    this.fpX[idx] = x + rx * side;
    this.fpY[idx] = y + 0.032;
    this.fpZ[idx] = z + rz * side;
    this.fpRot[idx] = heading + (isLeft ? 0.08 : -0.08);

    this.dummy.position.set(this.fpX[idx], this.fpY[idx], this.fpZ[idx]);
    this.dummy.rotation.set(0, this.fpRot[idx], 0);
    this.dummy.scale.set(1, 1, 1);
    this.dummy.updateMatrix();
    this.footprintsMesh.setMatrixAt(idx, this.dummy.matrix);
    this.tmpColorA.setHex(tintHex);
    this.footprintsMesh.setColorAt(idx, this.tmpColorA);
    this.footprintsMesh.instanceMatrix.needsUpdate = true;
    if (this.footprintsMesh.instanceColor) this.footprintsMesh.instanceColor.needsUpdate = true;
    this.fpDirty = true;
  }

  public spawnTireTrack(
    x: number,
    y: number,
    z: number,
    heading: number,
    trackHalfW: number,
    rearOffset: number,
    tintHex: number,
  ): void {
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    const baseX = x - fx * rearOffset;
    const baseZ = z - fz * rearOffset;
    this.tmpColorA.setHex(tintHex);

    const sides = trackHalfW > 0.08 ? 2 : 1;
    for (let s = 0; s < sides; s++) {
      const idx = this.ttCursor;
      this.ttCursor = (this.ttCursor + 1) % MAX_TIRE_TRACKS;
      const lat = sides === 1 ? 0 : s === 0 ? -trackHalfW : trackHalfW;
      this.ttActive[idx] = 1;
      this.ttAge[idx] = 0;
      this.ttLife[idx] = 12.0;
      this.ttX[idx] = baseX + rx * lat;
      this.ttY[idx] = y + 0.03;
      this.ttZ[idx] = baseZ + rz * lat;
      this.ttRot[idx] = heading;

      this.dummy.position.set(this.ttX[idx], this.ttY[idx], this.ttZ[idx]);
      this.dummy.rotation.set(0, heading, 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.tireTracksMesh.setMatrixAt(idx, this.dummy.matrix);
      this.tireTracksMesh.setColorAt(idx, this.tmpColorA);
    }
    this.tireTracksMesh.instanceMatrix.needsUpdate = true;
    if (this.tireTracksMesh.instanceColor) this.tireTracksMesh.instanceColor.needsUpdate = true;
    this.ttDirty = true;
  }

  public spawnBreath(x: number, y: number, z: number, heading: number): void {
    const idx = this.brCursor;
    this.brCursor = (this.brCursor + 1) % MAX_BREATH_PUFFS;
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    this.brActive[idx] = 1;
    this.brAge[idx] = 0;
    this.brLife[idx] = 1.35;
    this.brX[idx] = x + fx * 0.2;
    this.brY[idx] = y + 1.54;
    this.brZ[idx] = z + fz * 0.2;
    this.brVx[idx] = fx * 0.34;
    this.brVz[idx] = fz * 0.34;
    this.brDirty = true;
  }

  public updatePools(dt: number): void {
    // Footprints
    if (this.fpDirty) {
      let any = false;
      for (let i = 0; i < MAX_FOOTPRINTS; i++) {
        if (!this.fpActive[i]) continue;
        any = true;
        this.fpAge[i] += dt;
        const life = this.fpLife[i];
        const rem = life - this.fpAge[i];
        if (rem <= 0) {
          this.fpActive[i] = 0;
          this.dummy.position.set(0, -500, 0);
          this.dummy.scale.set(0, 0, 0);
          this.dummy.updateMatrix();
          this.footprintsMesh.setMatrixAt(i, this.dummy.matrix);
        } else if (rem < 2.5) {
          const s = rem / 2.5;
          this.dummy.position.set(this.fpX[i], this.fpY[i], this.fpZ[i]);
          this.dummy.rotation.set(0, this.fpRot[i], 0);
          this.dummy.scale.set(s, 1, s);
          this.dummy.updateMatrix();
          this.footprintsMesh.setMatrixAt(i, this.dummy.matrix);
        }
      }
      this.footprintsMesh.instanceMatrix.needsUpdate = true;
      this.fpDirty = any;
    }

    // Tire tracks
    if (this.ttDirty) {
      let any = false;
      for (let i = 0; i < MAX_TIRE_TRACKS; i++) {
        if (!this.ttActive[i]) continue;
        any = true;
        this.ttAge[i] += dt;
        const rem = this.ttLife[i] - this.ttAge[i];
        if (rem <= 0) {
          this.ttActive[i] = 0;
          this.dummy.position.set(0, -500, 0);
          this.dummy.scale.set(0, 0, 0);
          this.dummy.updateMatrix();
          this.tireTracksMesh.setMatrixAt(i, this.dummy.matrix);
        } else if (rem < 3.0) {
          const s = rem / 3.0;
          this.dummy.position.set(this.ttX[i], this.ttY[i], this.ttZ[i]);
          this.dummy.rotation.set(0, this.ttRot[i], 0);
          this.dummy.scale.set(s, 1, s);
          this.dummy.updateMatrix();
          this.tireTracksMesh.setMatrixAt(i, this.dummy.matrix);
        }
      }
      this.tireTracksMesh.instanceMatrix.needsUpdate = true;
      this.ttDirty = any;
    }

    // Cold breath vapor
    if (this.brDirty) {
      let any = false;
      for (let i = 0; i < MAX_BREATH_PUFFS; i++) {
        if (!this.brActive[i]) continue;
        any = true;
        this.brAge[i] += dt;
        const t = this.brAge[i] / this.brLife[i];
        if (t >= 1) {
          this.brActive[i] = 0;
          this.dummy.position.set(0, -500, 0);
          this.dummy.scale.set(0, 0, 0);
          this.dummy.updateMatrix();
          this.breathMesh.setMatrixAt(i, this.dummy.matrix);
          continue;
        }
        this.brX[i] += this.brVx[i] * dt * (1 - t * 0.6);
        this.brY[i] += (0.28 + t * 0.16) * dt;
        this.brZ[i] += this.brVz[i] * dt * (1 - t * 0.6);
        const grow = t < 0.35 ? lerp(0.45, 1.85, t / 0.35) : lerp(1.85, 0.0, (t - 0.35) / 0.65);
        this.dummy.position.set(this.brX[i], this.brY[i], this.brZ[i]);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(grow, grow * 0.82, grow);
        this.dummy.updateMatrix();
        this.breathMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.breathMesh.instanceMatrix.needsUpdate = true;
      this.brDirty = any;
    }
  }

  public startDoorAnim(
    phase: 'enter' | 'exit',
    vehicle: WorldVehicle,
    startX: number,
    startY: number,
    startZ: number,
    startHeading: number,
    endX: number,
    endY: number,
    endZ: number,
  ): void {
    const h = vehicle.heading;
    const fx = Math.sin(h);
    const fz = Math.cos(h);
    const rx = Math.cos(h);
    const rz = -Math.sin(h);
    const halfW = (vehicle.spec.width || 2.1) * 0.5;
    const doorX = vehicle.x - rx * (halfW + 0.62) - fx * 0.06;
    const doorZ = vehicle.z - rz * (halfW + 0.62) - fz * 0.06;
    this.doorAnim = {
      phase,
      vehicle,
      timer: 0,
      duration: 0.72,
      startX,
      startY,
      startZ,
      startHeading,
      doorX,
      doorZ,
      endX,
      endY,
      endZ,
    };
  }

  public cancelDoorAnim(): void {
    if (this.doorAnim?.vehicle.rig.driverDoorPivot) {
      this.doorAnim.vehicle.rig.driverDoorPivot.rotation.y = 0;
    }
    this.doorAnim = null;
  }

  /**
   * Advances enter/exit door animation. Returns completed phase when finished, else null.
   */
  public updateDoorAnim(
    dt: number,
    rig: CharacterRig,
    outPos: { x: number; y: number; z: number; heading: number },
  ): 'enter' | 'exit' | null {
    const anim = this.doorAnim;
    if (!anim) return null;

    anim.timer += dt;
    const t = clamp01(anim.timer / anim.duration);
    const v = anim.vehicle;
    const h = v.heading;
    const fx = Math.sin(h);
    const fz = Math.cos(h);
    const rx = Math.cos(h);
    const rz = -Math.sin(h);
    const w = v.spec.width || 2.1;
    const isTruck =
      v.spec.kind === 'truck' ||
      v.spec.kind === 'desi_truck' ||
      v.spec.kind === 'mafia_suv' ||
      v.spec.kind === 'thar_4x4' ||
      v.spec.kind === 'scorpio_police' ||
      v.spec.kind === 'swat_van' ||
      v.spec.kind === 'ambulance' ||
      v.spec.kind === 'firetruck' ||
      v.spec.kind === 'monster_truck';
    const seatWorldX = v.x - rx * (w * 0.22) - fx * 0.16;
    const seatWorldZ = v.z - rz * (w * 0.22) - fz * 0.16;
    const seatWorldY = v.y + (isTruck ? 0.24 : 0.02);
    const doorPivot = v.rig.driverDoorPivot;

    if (rig.drinkCupMesh) rig.drinkCupMesh.visible = false;
    if (rig.phoneMesh) rig.phoneMesh.visible = false;
    if (rig.fuelNozzleMesh) rig.fuelNozzleMesh.visible = false;
    if (rig.magazineMesh) rig.magazineMesh.visible = false;
    rig.group.visible = true;

    const restHipY = this.getRestHipY(rig);

    if (anim.phase === 'enter') {
      if (t < 0.34) {
        // Step up to door and pull handle
        const p = smoothstep(t / 0.34);
        outPos.x = lerp(anim.startX, anim.doorX, p);
        outPos.z = lerp(anim.startZ, anim.doorZ, p);
        outPos.y = lerp(anim.startY, v.y, p);
        outPos.heading = lerpAngle(anim.startHeading, h + Math.PI * 0.5, p);
        if (doorPivot) doorPivot.rotation.y = lerp(0, 0.96, smoothstep((t - 0.12) / 0.24));
        const stride = Math.sin(p * Math.PI * 2) * 0.45;
        rig.leftThigh.rotation.x = stride;
        rig.rightThigh.rotation.x = -stride;
        rig.leftShin.rotation.x = Math.max(0, -stride * 0.7);
        rig.rightShin.rotation.x = Math.max(0, stride * 0.7);
        rig.rightShoulder.rotation.x = -1.05 * p;
        rig.rightForearm.rotation.x = -0.35 * p;
        rig.leftShoulder.rotation.x = -stride * 0.5;
        rig.hipGroup.position.y = restHipY;
        rig.bodyPivot.rotation.set(0.08 * p, 0, 0);
      } else if (t < 0.78) {
        // Duck head & slide onto seat
        const p = smoothstep((t - 0.34) / 0.44);
        outPos.x = lerp(anim.doorX, seatWorldX, p);
        outPos.z = lerp(anim.doorZ, seatWorldZ, p);
        outPos.y = lerp(v.y, seatWorldY, p);
        outPos.heading = lerpAngle(h + Math.PI * 0.5, h, p);
        if (doorPivot) doorPivot.rotation.y = 0.96;
        rig.hipGroup.position.y = lerp(restHipY, isTruck ? 0.72 : 0.48, p);
        rig.leftThigh.rotation.x = lerp(0, -1.35, p);
        rig.rightThigh.rotation.x = lerp(0, -1.35, p);
        rig.leftShin.rotation.x = lerp(0, 1.32, p);
        rig.rightShin.rotation.x = lerp(0, 1.32, p);
        rig.leftShoulder.rotation.x = lerp(-0.4, -0.95, p);
        rig.rightShoulder.rotation.x = lerp(-0.9, -1.02, p);
        rig.leftForearm.rotation.x = -0.45;
        rig.rightForearm.rotation.x = -0.42;
        rig.bodyPivot.rotation.set(Math.sin(p * Math.PI) * 0.34, 0, 0);
      } else {
        // Pull door shut while seated
        const p = smoothstep((t - 0.78) / 0.22);
        outPos.x = seatWorldX;
        outPos.z = seatWorldZ;
        outPos.y = seatWorldY;
        outPos.heading = h;
        if (doorPivot) doorPivot.rotation.y = lerp(0.96, 0, p);
        this.applySeatedDriverPose(rig, v, dt, false);
        rig.leftShoulder.rotation.x = lerp(-1.1, -0.95, p);
        rig.leftShoulder.rotation.z = lerp(-0.48, 0.08, p);
        rig.bodyPivot.rotation.x = 0.06;
      }
    } else {
      // EXIT
      if (t < 0.28) {
        const p = smoothstep(t / 0.28);
        outPos.x = seatWorldX;
        outPos.z = seatWorldZ;
        outPos.y = seatWorldY;
        outPos.heading = h;
        if (doorPivot) doorPivot.rotation.y = lerp(0, 0.96, p);
        this.applySeatedDriverPose(rig, v, dt, false);
        rig.leftShoulder.rotation.x = lerp(-0.95, -1.15, p);
        rig.leftShoulder.rotation.z = lerp(0.08, -0.52, p);
      } else if (t < 0.72) {
        const p = smoothstep((t - 0.28) / 0.44);
        outPos.x = lerp(seatWorldX, anim.endX, p);
        outPos.z = lerp(seatWorldZ, anim.endZ, p);
        outPos.y = lerp(seatWorldY, anim.endY, p);
        outPos.heading = lerpAngle(h, h - Math.PI * 0.5, p);
        if (doorPivot) doorPivot.rotation.y = 0.96;
        rig.hipGroup.position.y = lerp(isTruck ? 0.72 : 0.48, restHipY, p);
        rig.leftThigh.rotation.x = lerp(-1.35, 0, p);
        rig.rightThigh.rotation.x = lerp(-1.35, 0, p);
        rig.leftShin.rotation.x = lerp(1.32, 0, p);
        rig.rightShin.rotation.x = lerp(1.32, 0, p);
        rig.leftShoulder.rotation.x = lerp(-0.95, -0.2, p);
        rig.rightShoulder.rotation.x = lerp(-0.95, -0.2, p);
        rig.bodyPivot.rotation.set(Math.sin(p * Math.PI) * 0.3, 0, 0);
      } else {
        const p = smoothstep((t - 0.72) / 0.28);
        outPos.x = anim.endX;
        outPos.z = anim.endZ;
        outPos.y = anim.endY;
        outPos.heading = lerpAngle(h - Math.PI * 0.5, h, p);
        if (doorPivot) doorPivot.rotation.y = lerp(0.96, 0, p);
        rig.hipGroup.position.y = restHipY;
        rig.rightShoulder.rotation.x = lerp(-0.85, 0, p);
        rig.leftShoulder.rotation.x = 0;
        rig.leftShoulder.rotation.z = 0;
        rig.bodyPivot.rotation.set(0, 0, 0);
      }
    }

    rig.group.position.set(outPos.x, outPos.y, outPos.z);
    rig.group.rotation.set(0, outPos.heading, 0);

    if (t >= 1) {
      if (doorPivot) doorPivot.rotation.y = 0;
      rig.leftShoulder.rotation.z = 0;
      rig.rightShoulder.rotation.z = 0;
      rig.bodyPivot.rotation.set(0, 0, 0);
      const donePhase = anim.phase;
      this.doorAnim = null;
      return donePhase;
    }
    return null;
  }

  public applySeatedDriverPose(
    rig: CharacterRig,
    v: WorldVehicle,
    dt: number,
    isCockpit: boolean,
  ): void {
    const kind = v.spec.kind;
    if (kind === 'submarine' || kind === 'rhino' || kind === 'fighter_jet') {
      rig.group.visible = false;
      return;
    }
    rig.group.visible = !isCockpit;
    if (isCockpit) {
      if (v.rig.steeringWheel) {
        v.rig.steeringWheel.rotation.z = -v.steerAngle * 2.4;
      }
      return;
    }

    const h = v.heading;
    const fx = Math.sin(h);
    const fz = Math.cos(h);
    const rx = Math.cos(h);
    const rz = -Math.sin(h);
    const w = v.spec.width || 2.1;
    const isRickshaw = kind === 'rickshaw';
    const isTruck =
      kind === 'truck' ||
      kind === 'desi_truck' ||
      kind === 'mafia_suv' ||
      kind === 'thar_4x4' ||
      kind === 'scorpio_police' ||
      kind === 'swat_van' ||
      kind === 'ambulance' ||
      kind === 'firetruck' ||
      kind === 'monster_truck';

    const sideOff = isRickshaw ? 0 : -w * 0.22;
    const fwdOff = isRickshaw ? 0.14 : -0.18;
    const baseYOff = isRickshaw ? 0.22 : isTruck ? 0.24 : 0.0;

    rig.group.position.set(v.x + rx * sideOff + fx * fwdOff, v.y + baseYOff, v.z + rz * sideOff + fz * fwdOff);
    rig.group.rotation.set(0, h, 0);
    rig.hipGroup.position.set(0, isRickshaw ? 0.54 : isTruck ? 0.7 : 0.44, 0);
    rig.bodyPivot.rotation.set(0.08, 0, -v.steerAngle * 0.14);

    // Bent seated legs tucked neatly below dash
    rig.leftThigh.rotation.set(-1.38, 0, 0.06);
    rig.rightThigh.rotation.set(-1.38, 0, -0.06);
    rig.leftShin.rotation.set(1.36, 0, 0);
    rig.rightShin.rotation.set(1.36, 0, 0);

    // Hands gripping steering wheel & turning with steerAngle
    const steer = v.steerAngle * 1.1;
    const blend = Math.min(1, dt * 16);
    rig.leftShoulder.rotation.x = lerp(rig.leftShoulder.rotation.x, -1.04 - steer * 0.28, blend);
    rig.rightShoulder.rotation.x = lerp(rig.rightShoulder.rotation.x, -1.04 + steer * 0.28, blend);
    rig.leftShoulder.rotation.z = lerp(rig.leftShoulder.rotation.z, isRickshaw ? -0.14 : 0.16, blend);
    rig.rightShoulder.rotation.z = lerp(rig.rightShoulder.rotation.z, isRickshaw ? 0.14 : -0.16, blend);
    rig.leftForearm.rotation.x = -0.44;
    rig.rightForearm.rotation.x = -0.44;
    rig.headGroup.rotation.y = lerp(rig.headGroup.rotation.y, v.steerAngle * 0.55, blend);
    rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0.02, blend);

    // Rotate steering wheel mesh
    if (v.rig.steeringWheel) {
      v.rig.steeringWheel.rotation.z = -v.steerAngle * 2.6;
    }

    // Hide handheld on-foot props while driving
    if (rig.drinkCupMesh) rig.drinkCupMesh.visible = false;
    if (rig.phoneMesh) rig.phoneMesh.visible = false;
    if (rig.fuelNozzleMesh) rig.fuelNozzleMesh.visible = false;
    if (rig.magazineMesh) rig.magazineMesh.visible = false;
  }

  public applyFullBodyOverlay(rig: CharacterRig, inp: FullBodyOverlayInput, dt: number): void {
    // Always reset toggleable prop meshes first so no prop ever gets stuck visible
    if (rig.drinkCupMesh) rig.drinkCupMesh.visible = false;
    if (rig.phoneMesh) rig.phoneMesh.visible = false;
    if (rig.fuelNozzleMesh) rig.fuelNozzleMesh.visible = false;
    if (rig.magazineMesh) rig.magazineMesh.visible = false;

    const restHipY = this.getRestHipY(rig);
    const blend = Math.min(1, dt * 14);

    // 1. Tactical Cover blend (smooth crouch & lean-out peek)
    const targetCover = inp.isInCover && !inp.isSwimming && !inp.isParachuting ? 1 : 0;
    this.coverCrouchBlend = lerp(this.coverCrouchBlend, targetCover, blend);
    const targetPeek = inp.isInCover && (inp.isAiming || inp.isFiring) ? 1 : 0;
    this.peekBlend = lerp(this.peekBlend, targetPeek, blend);

    // 2. Dodge Roll Tuck Pose
    if (inp.dodgeTimer > 0 && inp.dodgeDuration > 0) {
      const p = 1 - clamp01(inp.dodgeTimer / inp.dodgeDuration);
      const tuck = Math.sin(p * Math.PI);
      rig.hipGroup.position.y = lerp(restHipY, 0.48, tuck);
      rig.bodyPivot.rotation.x = p * Math.PI * 2;
      rig.leftThigh.rotation.x = -1.65 * tuck;
      rig.rightThigh.rotation.x = -1.65 * tuck;
      rig.leftShin.rotation.x = 1.85 * tuck;
      rig.rightShin.rotation.x = 1.85 * tuck;
      rig.leftShoulder.rotation.x = -1.25 * tuck;
      rig.rightShoulder.rotation.x = -1.25 * tuck;
      rig.leftForearm.rotation.x = -1.45 * tuck;
      rig.rightForearm.rotation.x = -1.45 * tuck;
      return;
    }

    // 3. Ledge Climb Two-Hand Pull-Up
    if (inp.isVaultClimb) {
      const p = clamp01(inp.vaultProgress);
      const reach = p < 0.55 ? smoothstep(p / 0.55) : smoothstep((1 - p) / 0.45);
      rig.leftShoulder.rotation.x = -2.45 * reach;
      rig.rightShoulder.rotation.x = -2.45 * reach;
      rig.leftForearm.rotation.x = -0.65 * reach;
      rig.rightForearm.rotation.x = -0.65 * reach;
      rig.bodyPivot.rotation.x = 0.28 * Math.sin(p * Math.PI);
      rig.leftThigh.rotation.x = -0.95 * reach;
      rig.rightThigh.rotation.x = -0.55 * reach;
      rig.leftShin.rotation.x = 1.15 * reach;
      rig.rightShin.rotation.x = 0.85 * reach;
      return;
    }

    // 4. Sitting on Bench
    if (inp.isSitting) {
      rig.hipGroup.position.y = 0.52;
      rig.bodyPivot.rotation.set(-0.08, 0, 0);
      rig.leftThigh.rotation.set(-1.52, 0, 0.06);
      rig.rightThigh.rotation.set(-1.52, 0, -0.06);
      rig.leftShin.rotation.set(1.52, 0, 0);
      rig.rightShin.rotation.set(1.52, 0, 0);
      rig.leftShoulder.rotation.set(-0.36, 0, 0.14);
      rig.rightShoulder.rotation.set(-0.36, 0, -0.14);
      rig.leftForearm.rotation.set(-0.62, 0, 0);
      rig.rightForearm.rotation.set(-0.62, 0, 0);
      rig.headGroup.rotation.y = Math.sin(inp.simTime * 0.7) * 0.28;
      rig.headGroup.rotation.x = 0.04;
    }

    // 5. Cover Pose (back/side braced low against wall, pops up to peek on aim/fire)
    if (this.coverCrouchBlend > 0.02 && !inp.isSitting) {
      const c = this.coverCrouchBlend;
      const pk = this.peekBlend;
      const crouchY = lerp(0.58, restHipY - 0.06, pk);
      rig.hipGroup.position.y = lerp(rig.hipGroup.position.y, crouchY, c);
      rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, lerp(0.24, 0.08, pk), c);
      rig.bodyPivot.rotation.z = lerp(rig.bodyPivot.rotation.z, lerp(0.0, 0.22, pk), c);
      if (!inp.isMoving) {
        rig.leftThigh.rotation.x = lerp(rig.leftThigh.rotation.x, lerp(-0.98, -0.32, pk), c);
        rig.rightThigh.rotation.x = lerp(rig.rightThigh.rotation.x, lerp(-0.76, -0.28, pk), c);
        rig.leftShin.rotation.x = lerp(rig.leftShin.rotation.x, lerp(1.22, 0.45, pk), c);
        rig.rightShin.rotation.x = lerp(rig.rightShin.rotation.x, lerp(1.02, 0.42, pk), c);
      }
      if (!inp.isAiming && !inp.isFiring) {
        rig.rightShoulder.rotation.x = lerp(rig.rightShoulder.rotation.x, -0.68, c);
        rig.rightForearm.rotation.x = lerp(rig.rightForearm.rotation.x, -1.12, c);
        rig.leftShoulder.rotation.x = lerp(rig.leftShoulder.rotation.x, -0.52, c);
        rig.leftForearm.rotation.x = lerp(rig.leftForearm.rotation.x, -0.95, c);
      }
    }

    // 6. Skid-Stop Lean-Back Brace
    if (inp.skidStopTimer > 0 && !inp.isSitting && !inp.isInCover) {
      const s = clamp01(inp.skidStopTimer / 0.32);
      rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, -0.24, s);
      rig.hipGroup.position.y = lerp(rig.hipGroup.position.y, restHipY - 0.14, s);
      rig.rightThigh.rotation.x = lerp(rig.rightThigh.rotation.x, -0.68, s);
      rig.leftThigh.rotation.x = lerp(rig.leftThigh.rotation.x, 0.44, s);
      rig.leftShoulder.rotation.z = lerp(rig.leftShoulder.rotation.z, -0.35, s);
      rig.rightShoulder.rotation.z = lerp(rig.rightShoulder.rotation.z, 0.35, s);
    }

    // 7. 3-Hit Melee Combo (1: right hook, 2: spinning roundhouse kick, 3: heavy uppercut)
    if (inp.meleeTimer > 0) {
      const p = 1 - clamp01(inp.meleeTimer / 0.28);
      const snap = Math.sin(p * Math.PI);
      if (inp.meleeComboStep === 2) {
        // Spinning left roundhouse kick
        rig.bodyPivot.rotation.y = p * Math.PI * 2;
        rig.bodyPivot.rotation.z = 0.28 * snap;
        rig.leftThigh.rotation.x = -1.62 * snap;
        rig.leftThigh.rotation.z = -0.35 * snap;
        rig.leftShin.rotation.x = 0.18 * (1 - snap);
        rig.rightShoulder.rotation.x = -0.65 * snap;
        rig.leftShoulder.rotation.z = -0.75 * snap;
      } else if (inp.meleeComboStep === 3) {
        // Heavy right uppercut with rising torso twist
        rig.hipGroup.position.y = restHipY + 0.16 * snap;
        rig.bodyPivot.rotation.y = -0.65 * snap;
        rig.bodyPivot.rotation.x = -0.18 * snap;
        rig.rightShoulder.rotation.x = lerp(0.55, -2.55, smoothstep(p));
        rig.rightForearm.rotation.x = -1.15 * snap;
        rig.leftShoulder.rotation.x = -0.75 * snap;
        rig.leftForearm.rotation.x = -1.25 * snap;
      } else {
        // Crisp right jab / hook
        rig.bodyPivot.rotation.y = -0.52 * snap;
        rig.rightShoulder.rotation.x = -1.58 * snap;
        rig.rightShoulder.rotation.z = -0.25 * snap;
        rig.rightForearm.rotation.x = -0.22 * snap;
        rig.leftShoulder.rotation.x = -0.82 * snap;
        rig.leftForearm.rotation.x = -1.15 * snap;
      }
    }

    // 8. Real Gun Reload (drop to hip -> show mag -> insert -> rack slide)
    if (inp.reloadTimer > 0 && inp.reloadDuration > 0 && inp.hasRangedWeapon) {
      const p = 1 - clamp01(inp.reloadTimer / inp.reloadDuration);
      rig.rightShoulder.rotation.x = -1.08;
      rig.rightShoulder.rotation.z = -0.24;
      rig.rightForearm.rotation.x = -0.72;
      if (p < 0.35) {
        // Drop left hand to belt pouch
        const k = smoothstep(p / 0.35);
        rig.leftShoulder.rotation.x = lerp(-0.9, 0.22, k);
        rig.leftShoulder.rotation.z = lerp(0.18, -0.36, k);
        rig.leftForearm.rotation.x = lerp(-0.8, -0.45, k);
      } else if (p < 0.72) {
        // Bring fresh magazine up into receiver
        const k = smoothstep((p - 0.35) / 0.37);
        rig.leftShoulder.rotation.x = lerp(0.22, -1.16, k);
        rig.leftShoulder.rotation.z = lerp(-0.36, 0.34, k);
        rig.leftForearm.rotation.x = lerp(-0.45, -1.05, k);
        if (rig.magazineMesh) rig.magazineMesh.visible = true;
      } else {
        // Rack slide back sharply
        const k = Math.sin(((p - 0.72) / 0.28) * Math.PI);
        rig.leftShoulder.rotation.x = -1.28 + k * 0.36;
        rig.leftShoulder.rotation.z = 0.22;
        rig.leftForearm.rotation.x = -0.95 - k * 0.32;
        rig.rightShoulder.rotation.x = -1.08 + k * 0.14;
      }
      rig.headGroup.rotation.x = 0.22;
    }

    // 9. Recoil Kick on Gunshot
    if (inp.recoilKick > 0.01 && inp.hasRangedWeapon) {
      const r = inp.recoilKick;
      rig.rightShoulder.rotation.x -= r * 0.26;
      rig.bodyPivot.rotation.x -= r * 0.085;
      rig.headGroup.rotation.x -= r * 0.06;
    }

    // 10. Animated Petrol Pump Refueling
    if (inp.isRefueling) {
      if (rig.fuelNozzleMesh) rig.fuelNozzleMesh.visible = true;
      rig.rightShoulder.rotation.set(-1.12, 0, -0.18);
      rig.rightForearm.rotation.set(-0.42 + Math.sin(inp.refuelTimer * 6) * 0.04, 0, 0);
      rig.leftShoulder.rotation.set(-0.22, 0, -0.18);
      rig.leftForearm.rotation.set(-0.38, 0, 0);
      rig.headGroup.rotation.x = 0.16;
      rig.headGroup.rotation.y = 0.14;
      return;
    }

    // 11. Partner Fist-Bump
    if (inp.fistBumpTimer > 0) {
      const p = 1 - clamp01(inp.fistBumpTimer / 0.9);
      const extend = Math.sin(p * Math.PI);
      const bounce = p > 0.42 && p < 0.62 ? Math.sin(((p - 0.42) / 0.2) * Math.PI) * 0.22 : 0;
      rig.rightShoulder.rotation.x = -1.42 * extend + bounce;
      rig.rightShoulder.rotation.z = -0.12 * extend;
      rig.rightForearm.rotation.x = -0.18 * extend - bounce;
      rig.bodyPivot.rotation.y = -0.24 * extend;
      return;
    }

    // 12. Carry / Rescue Downed NPC across shoulders
    if (inp.isCarryingNpc && inp.carriedNpc) {
      rig.leftShoulder.rotation.set(-1.85, 0, -0.28);
      rig.rightShoulder.rotation.set(-1.85, 0, 0.28);
      rig.leftForearm.rotation.set(-0.95, 0, 0);
      rig.rightForearm.rotation.set(-0.95, 0, 0);
      rig.bodyPivot.rotation.x += 0.14;
      rig.headGroup.rotation.x = 0.12;

      const npc = inp.carriedNpc;
      const fx = Math.sin(inp.playerHeading);
      const fz = Math.cos(inp.playerHeading);
      const rx = Math.cos(inp.playerHeading);
      const rz = -Math.sin(inp.playerHeading);
      npc.x = inp.playerX - fx * 0.14;
      npc.z = inp.playerZ - fz * 0.14;
      npc.rig.group.position.set(
        inp.playerX - fx * 0.18 + rx * 0.0,
        inp.playerY + 1.48,
        inp.playerZ - fz * 0.18 + rz * 0.0,
      );
      npc.rig.group.rotation.set(0, inp.playerHeading, 0);
      npc.rig.bodyPivot.rotation.set(0, 0, Math.PI * 0.5);
      npc.rig.bodyPivot.position.set(0.68, 0, 0);
      npc.rig.hipGroup.position.y = 0.85;
      npc.rig.leftThigh.rotation.set(-0.55, 0, 0);
      npc.rig.rightThigh.rotation.set(-0.48, 0, 0);
      npc.rig.leftShin.rotation.set(0.85, 0, 0);
      npc.rig.rightShin.rotation.set(0.85, 0, 0);
      npc.rig.leftShoulder.rotation.set(-0.65, 0, 0.25);
      npc.rig.rightShoulder.rotation.set(-0.65, 0, -0.25);
      return;
    }

    // 13. Sip / Drink Chai/Lassi Cup
    if (inp.sipTimer > 0 && !inp.isAiming && !inp.isFiring) {
      if (rig.drinkCupMesh) rig.drinkCupMesh.visible = true;
      const p = 1 - clamp01(inp.sipTimer / 2.1);
      // Two relaxed sips
      const wave =
        Math.pow(Math.max(0, Math.sin(p * Math.PI * 2)), 0.75) *
        (p < 0.92 ? 1 : (1 - p) / 0.08);
      rig.rightShoulder.rotation.x = lerp(-0.52, -1.32, wave);
      rig.rightShoulder.rotation.z = -0.34;
      rig.rightForearm.rotation.x = lerp(-0.85, -1.52, wave);
      rig.headGroup.rotation.x = lerp(0.06, -0.22, wave);
      return;
    }

    // 14. Glowing Smartphone (Phone modal open)
    if (inp.usingPhone && !inp.isAiming && !inp.isFiring && !inp.isSwimming && !inp.isParachuting) {
      if (rig.phoneMesh) rig.phoneMesh.visible = true;
      rig.rightShoulder.rotation.x = -0.96;
      rig.rightShoulder.rotation.z = -0.32;
      rig.rightForearm.rotation.x = -1.08 + Math.sin(inp.simTime * 5.2) * 0.03;
      rig.headGroup.rotation.x = 0.28;
      rig.headGroup.rotation.y = 0.1;
      return;
    }

    // 15. Idle Life (after 3.5s standing still on foot)
    if (
      inp.idleLifeTimer > 3.5 &&
      !inp.isMoving &&
      !inp.isSitting &&
      !inp.isInCover &&
      !inp.isAiming &&
      !inp.isFiring &&
      !inp.isSwimming &&
      !inp.isParachuting &&
      inp.reloadTimer <= 0 &&
      inp.meleeTimer <= 0
    ) {
      if (inp.isRaining) {
        // Shield forehead with forearm in rain
        rig.rightShoulder.rotation.x = -2.05;
        rig.rightShoulder.rotation.z = -0.45;
        rig.rightForearm.rotation.x = -1.32;
        rig.headGroup.rotation.x = 0.14;
        return;
      }
      const cycle = (inp.idleLifeTimer - 3.5) % 15;
      if (cycle < 4.5) {
        // Look around casually
        const k = Math.sin((cycle / 4.5) * Math.PI);
        rig.headGroup.rotation.y = Math.sin(cycle * 1.45) * 0.42 * k;
      } else if (cycle < 8.5) {
        // Shoulder roll & subtle chest stretch
        const k = Math.sin(((cycle - 4.5) / 4.0) * Math.PI);
        rig.leftShoulder.rotation.z = -0.26 * k;
        rig.rightShoulder.rotation.z = 0.26 * k;
        rig.leftShoulder.rotation.x = -0.22 * k;
        rig.rightShoulder.rotation.x = -0.22 * k;
        rig.bodyPivot.rotation.x = -0.06 * k;
      } else if (cycle < 13.0) {
        // Glance at glowing smartphone
        const k = Math.sin(((cycle - 8.5) / 4.5) * Math.PI);
        const hold = clamp01(k * 2.2);
        if (rig.phoneMesh) rig.phoneMesh.visible = hold > 0.3;
        rig.rightShoulder.rotation.x = lerp(rig.rightShoulder.rotation.x, -0.92, hold);
        rig.rightShoulder.rotation.z = lerp(rig.rightShoulder.rotation.z, -0.32, hold);
        rig.rightForearm.rotation.x = lerp(rig.rightForearm.rotation.x, -1.04, hold);
        rig.headGroup.rotation.x = lerp(rig.headGroup.rotation.x, 0.26, hold);
      }
    }
  }

  public updateVehicleWearAndCrash(
    v: WorldVehicle,
    simTime: number,
    isCold: boolean,
  ): void {
    // Paint dust / frost tint + roughness rise (skip wrecked blackened shells)
    if (!v.wrecked && v.rig.paintMat) {
      const dirt = clamp01(v.dirtLevel ?? 0);
      if (dirt > 0.005) {
        this.tmpColorA.setHex(v.baseColor);
        this.tmpColorB.setHex(isCold ? FROST_COLOR_HEX : DUST_COLOR_HEX);
        v.rig.paintMat.color.copy(this.tmpColorA).lerp(this.tmpColorB, dirt * 0.48);
        v.rig.paintMat.roughness = lerp(0.28, 0.8, dirt);
      }
    }

    // Hinged hood pop & speed rattle on damaged vehicles
    const hood = v.rig.hoodPivot;
    if (hood) {
      const popped = clamp01(v.hoodPopped ?? 0);
      if (popped > 0.01) {
        const speedAbs = Math.abs(v.speed);
        const dmgLow = v.hp < v.maxHp * 0.55;
        const rattle = dmgLow ? Math.sin(simTime * (22 + speedAbs * 0.9)) * Math.min(0.08, speedAbs * 0.0035) : 0;
        const windLift = Math.min(0.14, speedAbs * 0.005) * popped;
        hood.rotation.x = -Math.min(0.56, popped * 0.36 + windLift + Math.abs(rattle));
      } else {
        hood.rotation.x = 0;
      }
    }
  }

  private getRestHipY(rig: CharacterRig): number {
    if (typeof rig.hipGroup.userData.restY !== 'number') {
      rig.hipGroup.userData.restY = rig.hipGroup.position.y > 0.1 ? rig.hipGroup.position.y : 0.9;
    }
    return rig.hipGroup.userData.restY as number;
  }

  public dispose(): void {
    this.scene.remove(this.footprintsMesh, this.tireTracksMesh, this.breathMesh);
    this.footprintsMesh.geometry.dispose();
    (this.footprintsMesh.material as THREE.Material).dispose();
    this.tireTracksMesh.geometry.dispose();
    (this.tireTracksMesh.material as THREE.Material).dispose();
    this.breathMesh.geometry.dispose();
    (this.breathMesh.material as THREE.Material).dispose();
  }
}
