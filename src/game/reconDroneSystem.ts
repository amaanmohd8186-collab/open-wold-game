import * as THREE from 'three';

export type DroneVisionMode = 'normal' | 'thermal' | 'nv';

export interface DroneTaggedTarget {
  id: string;
  kind: 'npc' | 'vehicle';
  x: number;
  y: number;
  z: number;
  ttl: number;
}

export interface ReconDroneUpdateInput {
  dt: number;
  elapsed: number;
  fwd: number;
  right: number;
  up: number;
  yawDelta: number;
  pitchDelta: number;
  npcs: Array<{ id: number; x: number; z: number; hp: number }>;
  vehicles: Array<{ id: number; x: number; y: number; z: number }>;
  getSurfaceHeight: (x: number, z: number) => number;
}

/**
 * Flyable 3D Tactical Quadcopter Recon Drone:
 * - Sculpted carbon-fiber body, 4 spinning rotor blades, nav LEDs & gimbal lens
 * - Smooth inertial flight, battery drain/recharge & Normal / Thermal / NV optics
 * - Auto-tags nearby enemies and vehicles so they persist briefly after exiting drone mode
 */
export class ReconDroneSystem {
  public readonly root = new THREE.Group();
  public readonly rotors: THREE.Group[] = [];
  public active = false;
  public x = 0;
  public y = 8;
  public z = 0;
  public vx = 0;
  public vy = 0;
  public vz = 0;
  public yaw = 0;
  public pitch = -0.28;
  public battery = 100;
  public visionMode: DroneVisionMode = 'normal';
  public taggedTargets: DroneTaggedTarget[] = [];

  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  constructor() {
    this.root.name = 'ReconDroneMesh';
    this.root.visible = false;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.34, metalness: 0.78 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.85 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.9 });
    const ledRed = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const ledGreen = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    this.mats.push(bodyMat, accentMat, lensMat, ledRed, ledGreen);

    const chassisGeo = new THREE.BoxGeometry(0.32, 0.11, 0.42);
    const armGeo = new THREE.BoxGeometry(0.045, 0.032, 0.34);
    const motorGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.055, 10);
    const bladeGeo = new THREE.BoxGeometry(0.32, 0.008, 0.034);
    const gimbalGeo = new THREE.SphereGeometry(0.068, 12, 10);
    const ledGeo = new THREE.SphereGeometry(0.022, 6, 6);
    this.geos.push(chassisGeo, armGeo, motorGeo, bladeGeo, gimbalGeo, ledGeo);

    const chassis = new THREE.Mesh(chassisGeo, bodyMat);
    const gimbal = new THREE.Mesh(gimbalGeo, accentMat);
    gimbal.position.set(0, -0.075, 0.14);
    const lens = new THREE.Mesh(ledGeo, lensMat);
    lens.position.set(0, -0.078, 0.2);
    this.root.add(chassis, gimbal, lens);

    const armCorners: Array<[number, number, boolean]> = [
      [-0.24, 0.24, true],
      [0.24, 0.24, true],
      [-0.24, -0.24, false],
      [0.24, -0.24, false],
    ];
    for (const [cx, cz, isFront] of armCorners) {
      const arm = new THREE.Mesh(armGeo, accentMat);
      arm.position.set(cx * 0.55, 0.01, cz * 0.55);
      arm.rotation.y = Math.atan2(cx, cz);
      this.root.add(arm);

      const motor = new THREE.Mesh(motorGeo, bodyMat);
      motor.position.set(cx, 0.035, cz);
      this.root.add(motor);

      const rotor = new THREE.Group();
      rotor.position.set(cx, 0.072, cz);
      const b1 = new THREE.Mesh(bladeGeo, accentMat);
      const b2 = new THREE.Mesh(bladeGeo, accentMat);
      b2.rotation.y = Math.PI * 0.5;
      rotor.add(b1, b2);
      this.rotors.push(rotor);
      this.root.add(rotor);

      const led = new THREE.Mesh(ledGeo, isFront ? ledGreen : ledRed);
      led.position.set(cx, -0.01, cz);
      this.root.add(led);
    }
  }

  public launch(playerX: number, playerY: number, playerZ: number, heading: number): void {
    this.active = true;
    this.x = playerX + Math.sin(heading) * 1.4;
    this.y = playerY + 3.2;
    this.z = playerZ + Math.cos(heading) * 1.4;
    this.vx = 0;
    this.vy = 2.0;
    this.vz = 0;
    this.yaw = heading;
    this.pitch = -0.28;
    this.root.visible = true;
    this.root.position.set(this.x, this.y, this.z);
  }

  public recall(): void {
    this.active = false;
    this.root.visible = false;
  }

  public cycleVision(): void {
    this.visionMode =
      this.visionMode === 'normal' ? 'thermal' : this.visionMode === 'thermal' ? 'nv' : 'normal';
  }

  public update(input: ReconDroneUpdateInput): void {
    const { dt } = input;

    // Decay previously tagged targets cleanly even when drone is recalled
    for (let i = this.taggedTargets.length - 1; i >= 0; i--) {
      this.taggedTargets[i].ttl -= dt;
      if (this.taggedTargets[i].ttl <= 0) this.taggedTargets.splice(i, 1);
    }

    if (!this.active) {
      this.battery = Math.min(100, this.battery + dt * 9.5);
      return;
    }

    this.battery = Math.max(0, this.battery - dt * 1.6);
    if (this.battery <= 0.1) {
      this.recall();
      return;
    }

    this.yaw -= input.yawDelta;
    this.pitch = THREE.MathUtils.clamp(this.pitch - input.pitchDelta, -1.15, 0.45);

    const speed = 18.5;
    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const tx = (sinY * input.fwd - cosY * input.right) * speed;
    const tz = (cosY * input.fwd + sinY * input.right) * speed;
    const ty = input.up * 11.5;

    const damp = 1 - Math.exp(-6.5 * dt);
    this.vx += (tx - this.vx) * damp;
    this.vy += (ty - this.vy) * damp;
    this.vz += (tz - this.vz) * damp;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;

    const minY = input.getSurfaceHeight(this.x, this.z) + 1.5;
    this.y = THREE.MathUtils.clamp(this.y, minY, 92);

    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.set(
      THREE.MathUtils.clamp(input.fwd * -0.18, -0.25, 0.25),
      this.yaw,
      THREE.MathUtils.clamp(input.right * -0.22, -0.25, 0.25),
    );
    for (let i = 0; i < this.rotors.length; i++) {
      this.rotors[i].rotation.y += (i % 2 === 0 ? 1 : -1) * dt * 42;
    }

    // Auto-tag enemies and vehicles within recon lens cone (<= 65m)
    const addOrRefresh = (id: string, kind: 'npc' | 'vehicle', x: number, y: number, z: number) => {
      const existing = this.taggedTargets.find((t) => t.id === id);
      if (existing) {
        existing.x = x;
        existing.y = y;
        existing.z = z;
        existing.ttl = 10;
      } else if (this.taggedTargets.length < 18) {
        this.taggedTargets.push({ id, kind, x, y, z, ttl: 10 });
      }
    };

    for (let i = 0; i < input.npcs.length; i++) {
      const n = input.npcs[i];
      if (n.hp <= 0) continue;
      const dist = Math.hypot(n.x - this.x, n.z - this.z);
      if (dist < 62) {
        addOrRefresh(`n-${n.id}`, 'npc', n.x, input.getSurfaceHeight(n.x, n.z) + 1.4, n.z);
      }
    }
    for (let i = 0; i < input.vehicles.length; i++) {
      const v = input.vehicles[i];
      const dist = Math.hypot(v.x - this.x, v.z - this.z);
      if (dist < 68) {
        addOrRefresh(`v-${v.id}`, 'vehicle', v.x, v.y + 1.1, v.z);
      }
    }
  }

  public dispose(): void {
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
