import * as THREE from 'three';
import type { WorldNpc, WorldVehicle } from './world';

export type NeonColorKey = 'off' | 'cyan' | 'magenta' | 'emerald' | 'amber' | 'crimson';
export type SpoilerTier = 'stock' | 'lip' | 'gt_wing' | 'track_carbon';
export type RimStyleKey = 'stock' | 'gold_mesh' | 'matte_black' | 'neon_chrome';
export type SuspensionStance = 'stock' | 'lowered' | 'lifted';

export const NEON_HEX_MAP: Record<Exclude<NeonColorKey, 'off'>, number> = {
  cyan: 0x22d3ee,
  magenta: 0xec4899,
  emerald: 0x10b981,
  amber: 0xf59e0b,
  crimson: 0xef4444,
};

export interface GarageModState {
  neonColor: NeonColorKey;
  spoiler: SpoilerTier;
  rimStyle: RimStyleKey;
  engineLevel: 1 | 2 | 3;
  turboLevel: 0 | 1 | 2;
  handlingLevel: 1 | 2 | 3;
  stance: SuspensionStance;
  paintIndex: number;
  honksTriggered: number;
  laneMerges: number;
  pedsDodged: number;
}

const GARAGE_PAINT_HEX = [
  0xef4444, // Crimson Red
  0x0ea5e9, // Electric Blue
  0x10b981, // Emerald Green
  0xf59e0b, // Sunset Gold
  0xa855f7, // Royal Purple
  0x111827, // Stealth Black
  0xf8fafc, // Pearl White
  0xf97316, // Bharat Saffron
];

interface SmartTrafficCar {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  turnLMat: THREE.MeshBasicMaterial;
  turnRMat: THREE.MeshBasicMaterial;
  honkRing: THREE.Mesh;
  honkRingMat: THREE.MeshBasicMaterial;
  honkRingLife: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  baseSpeed: number;
  dirAxis: 'x' | 'z';
  dirSign: 1 | -1;
  laneBase: number;
  laneOffset: number; // current lateral shift
  targetLaneOffset: number; // -2.4 or +2.4
  mergeTimer: number;
  honkCooldown: number;
  turnBlinkSide: -1 | 0 | 1;
}

interface PedReactState {
  cooldown: number;
  panicTimer: number;
  vx: number;
  vz: number;
  wobblePhase: number;
}

export class GarageAndAiTrafficPack {
  private readonly root = new THREE.Group();
  private readonly scene: THREE.Scene;
  private readonly getSurfaceHeight: (x: number, z: number) => number;
  private elapsed = 0;

  // Full Garage Mod State
  private state: GarageModState = {
    neonColor: 'off',
    spoiler: 'stock',
    rimStyle: 'stock',
    engineLevel: 1,
    turboLevel: 0,
    handlingLevel: 1,
    stance: 'stock',
    paintIndex: 0,
    honksTriggered: 0,
    laneMerges: 0,
    pedsDodged: 0,
  };

  // Advanced AI Lane-Merging & Honking Traffic Cars
  private readonly traffic: SmartTrafficCar[] = [];
  private audioCtx: AudioContext | null = null;

  // Erratic Pedestrian Reaction Cache (weakly keyed by array index)
  private readonly pedStates = new Map<string, PedReactState>();

  private readonly onBanner: (title: string, sub: string, tone: 'alert' | 'neon' | 'sunset') => void;

  constructor(
    scene: THREE.Scene,
    getSurfaceHeight: (x: number, z: number) => number,
    onBanner: (title: string, sub: string, tone: 'alert' | 'neon' | 'sunset') => void,
  ) {
    this.scene = scene;
    this.getSurfaceHeight = getSurfaceHeight;
    this.onBanner = onBanner;

    this.buildSmartAiTraffic();
    this.scene.add(this.root);
  }

  private playHonkTone(pitch = 410): void {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state !== 'running') return;
      const now = this.audioCtx.currentTime;
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(pitch, now);
      osc2.frequency.setValueAtTime(pitch * 1.24, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.02);
      gain.gain.setValueAtTime(0.025, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.26);
      osc2.stop(now + 0.26);
    } catch {
      // ignore if audio locked
    }
  }

  private buildSmartAiTraffic(): void {
    const colors = [0x0ea5e9, 0xf97316, 0x10b981, 0xf8fafc, 0xec4899, 0xeab308];
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.14, metalness: 0.8 });

    const laneDefs: Array<{ axis: 'x' | 'z'; sign: 1 | -1; laneBase: number; startPos: number; offset: number }> = [
      { axis: 'x', sign: 1, laneBase: -14, startPos: -46, offset: 2.2 },
      { axis: 'x', sign: -1, laneBase: -14, startPos: 42, offset: -2.2 },
      { axis: 'x', sign: 1, laneBase: 36, startPos: -30, offset: 2.2 },
      { axis: 'z', sign: 1, laneBase: -16, startPos: -48, offset: -2.2 },
      { axis: 'z', sign: -1, laneBase: 26, startPos: 48, offset: 2.2 },
      { axis: 'z', sign: 1, laneBase: 26, startPos: -22, offset: -2.2 },
    ];

    laneDefs.forEach((def, idx) => {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colors[idx % colors.length],
        roughness: 0.24,
        metalness: 0.45,
      });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.1), bodyMat);
      chassis.position.y = 0.68;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 2.2), glassMat);
      cabin.position.set(0, 1.32, -0.15);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 1.95), bodyMat);
      roof.position.set(0, 1.66, -0.15);
      g.add(chassis, cabin, roof);

      // Headlights & Taillights
      const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
      const tlMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      for (const sx of [-0.62, 0.62]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.08), hlMat);
        hl.position.set(sx, 0.72, 2.05);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), tlMat);
        tl.position.set(sx, 0.74, -2.05);
        g.add(hl, tl);
      }

      // Blinking Amber Turn-Signal Indicators
      const turnLMat = new THREE.MeshBasicMaterial({ color: 0x3b2504 });
      const turnRMat = new THREE.MeshBasicMaterial({ color: 0x3b2504 });
      const indGeo = new THREE.BoxGeometry(0.18, 0.16, 0.12);
      const tlF = new THREE.Mesh(indGeo, turnLMat);
      tlF.position.set(-0.92, 0.7, 1.98);
      const trF = new THREE.Mesh(indGeo, turnRMat);
      trF.position.set(0.92, 0.7, 1.98);
      g.add(tlF, trF);

      // Expanding 3D Sonic Honk Ripple Ring above car roof
      const honkRingMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const honkRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.92, 20), honkRingMat);
      honkRing.rotation.x = -Math.PI / 2;
      honkRing.position.set(0, 2.15, 0);
      g.add(honkRing);

      // Wheels
      const wheels: THREE.Object3D[] = [];
      for (const sx of [-0.95, 0.95]) {
        for (const wz of [1.28, -1.28]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12), wheelMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(sx, 0.36, wz);
          g.add(wh);
          wheels.push(wh);
        }
      }

      const x = def.axis === 'x' ? def.startPos : def.laneBase + def.offset;
      const z = def.axis === 'z' ? def.startPos : def.laneBase + def.offset;
      const heading = def.axis === 'x' ? (def.sign > 0 ? Math.PI / 2 : -Math.PI / 2) : def.sign > 0 ? 0 : Math.PI;
      g.position.set(x, this.getSurfaceHeight(x, z), z);
      g.rotation.y = heading;
      this.root.add(g);

      this.traffic.push({
        group: g,
        wheels,
        turnLMat,
        turnRMat,
        honkRing,
        honkRingMat,
        honkRingLife: 0,
        x,
        z,
        heading,
        speed: 9.5 + (idx % 3) * 2.2,
        baseSpeed: 9.5 + (idx % 3) * 2.2,
        dirAxis: def.axis,
        dirSign: def.sign,
        laneBase: def.laneBase,
        laneOffset: def.offset,
        targetLaneOffset: def.offset,
        mergeTimer: 3.5 + idx * 1.4,
        honkCooldown: 1.5,
        turnBlinkSide: 0,
      });
    });
  }

  /**
   * Real physics multipliers read every frame inside engine.ts updateDriving().
   */
  public getPerformanceMultipliers(): { accelMul: number; maxSpdMul: number; gripMul: number; brakeMul: number } {
    const engAccel = this.state.engineLevel === 3 ? 1.42 : this.state.engineLevel === 2 ? 1.2 : 1.0;
    const engSpd = this.state.engineLevel === 3 ? 1.32 : this.state.engineLevel === 2 ? 1.16 : 1.0;
    const turboBoost = this.state.turboLevel === 2 ? 1.26 : this.state.turboLevel === 1 ? 1.13 : 1.0;
    const gripMul = this.state.handlingLevel === 3 ? 1.38 : this.state.handlingLevel === 2 ? 1.18 : 1.0;
    const brakeMul = this.state.handlingLevel === 3 ? 1.35 : this.state.handlingLevel === 2 ? 1.15 : 1.0;
    return {
      accelMul: engAccel * turboBoost,
      maxSpdMul: engSpd * (this.state.turboLevel === 2 ? 1.18 : this.state.turboLevel === 1 ? 1.09 : 1.0),
      gripMul,
      brakeMul,
    };
  }

  public applyAllModsToVehicle(veh: WorldVehicle | null): void {
    if (!veh) return;
    // 1. Sync vehicle core flags
    veh.suspensionMode = this.state.stance;
    veh.neon = this.state.neonColor !== 'off';
    veh.spoiler = this.state.spoiler !== 'stock';
    veh.turbo = this.state.turboLevel > 0;

    // 2. Neon Underglow Ground Light Pool
    let glow = veh.rig.group.userData._garageNeon as THREE.Mesh | undefined;
    if (this.state.neonColor === 'off') {
      if (glow) glow.visible = false;
    } else {
      const hex = NEON_HEX_MAP[this.state.neonColor];
      if (!glow) {
        glow = new THREE.Mesh(
          new THREE.PlaneGeometry(veh.spec.width * 1.52, veh.spec.length * 1.3),
          new THREE.MeshBasicMaterial({
            color: hex,
            transparent: true,
            opacity: 0.52,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        glow.rotation.x = -Math.PI / 2;
        glow.position.y = 0.085;
        veh.rig.group.add(glow);
        veh.rig.group.userData._garageNeon = glow;
      }
      (glow.material as THREE.MeshBasicMaterial).color.setHex(hex);
      glow.visible = true;
    }

    // 3. 3D Spoiler Stage Upgrades
    let spGroup = veh.rig.bodyTilt.userData._garageSpoiler as THREE.Group | undefined;
    if (spGroup) {
      veh.rig.bodyTilt.remove(spGroup);
      spGroup = undefined;
    }
    if (this.state.spoiler !== 'stock') {
      spGroup = new THREE.Group();
      const w = veh.spec.width;
      const rearZ = -veh.spec.length * 0.45;
      const carbonMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.22, metalness: 0.72 });
      const alumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.9 });

      if (this.state.spoiler === 'lip') {
        const lip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.08, 0.22), carbonMat);
        lip.position.set(0, 0.98, rearZ);
        lip.rotation.x = -0.25;
        spGroup.add(lip);
      } else if (this.state.spoiler === 'gt_wing') {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.08, 0.36), carbonMat);
        blade.position.set(0, 1.28, rearZ);
        for (const sx of [-0.34, 0.34]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.16), alumMat);
          leg.position.set(sx * w, 1.09, rearZ);
          spGroup.add(leg);
        }
        spGroup.add(blade);
      } else {
        // Track Carbon double-deck wing with endplates
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, 0.09, 0.42), carbonMat);
        b1.position.set(0, 1.38, rearZ - 0.04);
        b1.rotation.x = 0.14;
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 0.07, 0.24), alumMat);
        b2.position.set(0, 1.54, rearZ - 0.12);
        b2.rotation.x = 0.24;
        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.18), alumMat);
          leg.position.set(sx * w * 0.35, 1.14, rearZ);
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.56), carbonMat);
          plate.position.set(sx * w * 0.53, 1.44, rearZ - 0.08);
          spGroup.add(leg, plate);
        }
        spGroup.add(b1, b2);
      }
      veh.rig.bodyTilt.add(spGroup);
      veh.rig.bodyTilt.userData._garageSpoiler = spGroup;
    }

    // 4. Custom Wheel Rim Caps / Glowing Rings attached to vehicle wheels
    let rimCaps = veh.rig.group.userData._garageRimCaps as THREE.Group | undefined;
    if (rimCaps) {
      veh.rig.group.remove(rimCaps);
      rimCaps = undefined;
    }
    if (this.state.rimStyle !== 'stock') {
      rimCaps = new THREE.Group();
      const rimColor =
        this.state.rimStyle === 'gold_mesh'
          ? 0xf5b851
          : this.state.rimStyle === 'matte_black'
            ? 0x18181b
            : 0xe2e8f0;
      const rimMat = new THREE.MeshStandardMaterial({
        color: rimColor,
        roughness: this.state.rimStyle === 'matte_black' ? 0.65 : 0.14,
        metalness: this.state.rimStyle === 'matte_black' ? 0.35 : 0.94,
      });
      const glowRingMat =
        this.state.rimStyle === 'neon_chrome'
          ? new THREE.MeshBasicMaterial({ color: 0x22d3ee })
          : null;
      const wHalf = veh.spec.width * 0.52;
      const zOff = veh.spec.length * 0.31;
      for (const sx of [-1, 1]) {
        for (const wz of [zOff, -zOff]) {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), rimMat);
          cap.rotation.z = Math.PI / 2;
          cap.position.set(sx * wHalf, 0.38, wz);
          rimCaps.add(cap);
          if (glowRingMat) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.025, 6, 16), glowRingMat);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(sx * (wHalf + sx * 0.03), 0.38, wz);
            rimCaps.add(ring);
          }
        }
      }
      veh.rig.group.add(rimCaps);
      veh.rig.group.userData._garageRimCaps = rimCaps;
    }
  }

  public setNeonColor(color: NeonColorKey, veh: WorldVehicle | null): void {
    this.state.neonColor = color;
    this.applyAllModsToVehicle(veh);
    this.onBanner(
      color === 'off' ? 'Neon Underglow OFF' : `Neon: ${color.toUpperCase()}`,
      veh ? 'Applied live to your car!' : 'Will apply when you enter a car!',
      'neon',
    );
  }

  public setSpoiler(tier: SpoilerTier, veh: WorldVehicle | null): void {
    this.state.spoiler = tier;
    this.applyAllModsToVehicle(veh);
    this.onBanner(`Spoiler: ${tier.replace('_', ' ').toUpperCase()}`, 'Rear aero upgraded!', 'sunset');
  }

  public setRimStyle(style: RimStyleKey, veh: WorldVehicle | null): void {
    this.state.rimStyle = style;
    this.applyAllModsToVehicle(veh);
    this.onBanner(`Rims: ${style.replace('_', ' ').toUpperCase()}`, 'Custom wheel hubs mounted!', 'neon');
  }

  public cycleEngineLevel(veh: WorldVehicle | null): void {
    this.state.engineLevel = (this.state.engineLevel % 3 + 1) as 1 | 2 | 3;
    this.applyAllModsToVehicle(veh);
    this.onBanner(`Engine Stage ${this.state.engineLevel}`, `Top Speed +${(this.state.engineLevel - 1) * 16}%`, 'sunset');
  }

  public cycleTurboLevel(veh: WorldVehicle | null): void {
    this.state.turboLevel = ((this.state.turboLevel + 1) % 3) as 0 | 1 | 2;
    this.applyAllModsToVehicle(veh);
    this.onBanner(
      this.state.turboLevel === 0 ? 'Turbo: Stock' : `Turbo Tier ${this.state.turboLevel}`,
      'Boost & exhaust surge updated!',
      'neon',
    );
  }

  public cycleHandlingLevel(veh: WorldVehicle | null): void {
    this.state.handlingLevel = (this.state.handlingLevel % 3 + 1) as 1 | 2 | 3;
    this.applyAllModsToVehicle(veh);
    this.onBanner(`Brakes & Grip Lv.${this.state.handlingLevel}`, 'Cornering grip & braking boosted!', 'neon');
  }

  public cycleStance(veh: WorldVehicle | null): void {
    const order: SuspensionStance[] = ['stock', 'lowered', 'lifted'];
    this.state.stance = order[(order.indexOf(this.state.stance) + 1) % order.length];
    this.applyAllModsToVehicle(veh);
    this.onBanner(`Suspension: ${this.state.stance.toUpperCase()}`, 'Ride height updated!', 'sunset');
  }

  public cyclePaint(veh: WorldVehicle | null): void {
    if (!veh) return;
    this.state.paintIndex = (this.state.paintIndex + 1) % GARAGE_PAINT_HEX.length;
    const hex = GARAGE_PAINT_HEX[this.state.paintIndex];
    veh.rig.bodyTilt.traverse((ch) => {
      if (ch instanceof THREE.Mesh) {
        const m = ch.material;
        if (m instanceof THREE.MeshStandardMaterial && !m.transparent && m.roughness < 0.5 && m.metalness < 0.88) {
          m.color.setHex(hex);
        }
      }
    });
    this.onBanner('Metallic Paint Applied!', 'Glossy clearcoat showroom finish!', 'neon');
  }

  public getState(): GarageModState {
    return { ...this.state };
  }

  public update(opts: {
    dt: number;
    playerX: number;
    playerZ: number;
    activeVehicle: WorldVehicle | null;
    npcs: WorldNpc[];
    isMainOutdoor: boolean;
  }): void {
    const dt = Math.min(0.05, Math.max(0.001, opts.dt));
    this.elapsed += dt;
    this.root.visible = opts.isMainOutdoor;
    if (!opts.isMainOutdoor) return;

    // Subtle breathing glow on active vehicle neon underglow
    const v = opts.activeVehicle;
    if (v && this.state.neonColor !== 'off') {
      const glow = v.rig.group.userData._garageNeon as THREE.Mesh | undefined;
      if (glow && glow.visible) {
        (glow.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(this.elapsed * 4.5) * 0.14;
      }
    }

    // ── Advanced AI Traffic: Lane Merging, Turn Blinkers & Honking Cycles ──
    for (let i = 0; i < this.traffic.length; i++) {
      const c = this.traffic[i];
      c.honkCooldown = Math.max(0, c.honkCooldown - dt);
      c.mergeTimer -= dt;

      // Check obstacle (player or slower traffic ahead)
      let blockedAhead = false;
      const distPlayer = Math.hypot(opts.playerX - c.x, opts.playerZ - c.z);
      if (distPlayer < 9.5) {
        const fx = Math.sin(c.heading);
        const fz = Math.cos(c.heading);
        const dot = (opts.playerX - c.x) * fx + (opts.playerZ - c.z) * fz;
        if (dot > 1.2) blockedAhead = true;
      }

      // Autonomous lane change decision (when timer elapses or blocked ahead!)
      if (c.mergeTimer <= 0 || (blockedAhead && Math.abs(c.laneOffset - c.targetLaneOffset) < 0.15)) {
        c.mergeTimer = 4.2 + Math.random() * 5.0;
        c.targetLaneOffset = c.targetLaneOffset > 0 ? -2.2 : 2.2;
        c.turnBlinkSide = c.targetLaneOffset > c.laneOffset ? 1 : -1;
        this.state.laneMerges += 1;
      }

      // Smoothly interpolate lateral lane offset
      const laneDiff = c.targetLaneOffset - c.laneOffset;
      if (Math.abs(laneDiff) > 0.04) {
        c.laneOffset += laneDiff * Math.min(1, dt * 2.2);
      } else {
        c.turnBlinkSide = 0;
      }

      // Turn signal amber blink
      const blinkOn = Math.floor(this.elapsed * 4.5) % 2 === 0;
      c.turnLMat.color.setHex(c.turnBlinkSide === -1 && blinkOn ? 0xf59e0b : 0x3b2504);
      c.turnRMat.color.setHex(c.turnBlinkSide === 1 && blinkOn ? 0xf59e0b : 0x3b2504);

      // Honking cycle when blocked or tight pass
      if ((blockedAhead || (distPlayer < 7.5 && Math.abs(v?.speed ?? 0) > 6)) && c.honkCooldown <= 0) {
        c.honkCooldown = 2.6 + Math.random() * 2.2;
        c.honkRingLife = 0.65;
        this.state.honksTriggered += 1;
        this.playHonkTone(370 + (i % 4) * 35);
      }

      if (c.honkRingLife > 0) {
        c.honkRingLife = Math.max(0, c.honkRingLife - dt);
        const t = 1 - c.honkRingLife / 0.65;
        c.honkRing.scale.setScalar(1 + t * 3.6);
        c.honkRingMat.opacity = (1 - t) * 0.72;
      } else {
        c.honkRingMat.opacity = 0;
      }

      // Forward cruising & looping
      const targetSpd = blockedAhead ? 0.8 : c.baseSpeed;
      c.speed += (targetSpd - c.speed) * (1 - Math.exp(-3.5 * dt));

      if (c.dirAxis === 'x') {
        c.x += c.dirSign * c.speed * dt;
        c.z = c.laneBase + c.laneOffset;
        if (c.x > 64) c.x = -64;
        if (c.x < -64) c.x = 64;
        c.heading = (c.dirSign > 0 ? Math.PI / 2 : -Math.PI / 2) + THREE.MathUtils.clamp(laneDiff * 0.16, -0.3, 0.3);
      } else {
        c.z += c.dirSign * c.speed * dt;
        c.x = c.laneBase + c.laneOffset;
        if (c.z > 64) c.z = -64;
        if (c.z < -64) c.z = 64;
        c.heading = (c.dirSign > 0 ? 0 : Math.PI) - THREE.MathUtils.clamp(laneDiff * 0.16, -0.3, 0.3);
      }

      c.group.position.set(c.x, this.getSurfaceHeight(c.x, c.z), c.z);
      c.group.rotation.y = c.heading;
      for (const wh of c.wheels) wh.rotation.x += c.speed * dt * 2.4;
    }

    // ── Erratic Pedestrian Reactions to High-Speed Driving ──
    const carSpeed = v ? Math.abs(v.speed) : 0;
    for (let i = 0; i < opts.npcs.length; i++) {
      const npc = opts.npcs[i];
      const g = npc?.rig?.group;
      if (!g) continue;
      const key = `${i}`;
      let st = this.pedStates.get(key);
      if (!st) {
        st = { cooldown: 0, panicTimer: 0, vx: 0, vz: 0, wobblePhase: i * 0.9 };
        this.pedStates.set(key, st);
      }
      if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dt);

      if (v && carSpeed > 8.5 && st.cooldown <= 0) {
        const dx = npc.x - v.x;
        const dz = npc.z - v.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.6 && dist < 14.5) {
          // Erratic lateral dive perpendicular to car heading or startled stagger backward!
          const sideSign = Math.random() > 0.5 ? 1 : -1;
          const perpX = Math.cos(v.heading) * sideSign;
          const perpZ = -Math.sin(v.heading) * sideSign;
          const spd = 4.6 + Math.random() * 2.8;
          st.vx = perpX * spd + (dx / dist) * 1.8;
          st.vz = perpZ * spd + (dz / dist) * 1.8;
          st.panicTimer = 1.15 + Math.random() * 0.85;
          st.cooldown = 3.2;
          this.state.pedsDodged += 1;
        }
      }

      if (st.panicTimer > 0) {
        st.panicTimer = Math.max(0, st.panicTimer - dt);
        npc.x += st.vx * dt;
        npc.z += st.vz * dt;
        const gy = this.getSurfaceHeight(npc.x, npc.z);
        // Subtle startled hop & frantic wobble
        const hop = Math.abs(Math.sin(this.elapsed * 16 + st.wobblePhase)) * 0.24;
        g.position.set(npc.x, gy + hop, npc.z);
        g.rotation.y = Math.atan2(st.vx, st.vz);
        g.rotation.z = Math.sin(this.elapsed * 18 + st.wobblePhase) * 0.14;
      } else if (Math.abs(g.rotation.z) > 0.002) {
        g.rotation.z *= Math.exp(-10 * dt);
      }
    }
  }

  public dispose(): void {
    this.scene.remove(this.root);
    for (const c of this.traffic) {
      c.turnLMat.dispose();
      c.turnRMat.dispose();
      c.honkRingMat.dispose();
    }
    this.audioCtx?.close().catch(() => {});
  }
}
