import * as THREE from 'three';
import { TurnSignalMode, VehicleKind } from './types';

export type CockpitArchetype = 'car' | 'bike' | 'cycle' | 'rickshaw' | 'aircraft';

export interface CockpitUpdateInput {
  dt: number;
  elapsed: number;
  visible: boolean;
  camera: THREE.PerspectiveCamera;
  vehicleHeading: number;
  kind: VehicleKind;
  paintHex: number;
  steerAngle: number;
  speedKmh: number;
  rpm: number; // 0..1
  gear: string;
  fuelPct: number; // 0..100
  nitroPct: number; // 0..100
  nitroActive: boolean;
  turnSignal: TurnSignalMode;
  headlightsOn: boolean;
  isRaining: boolean;
  isStorm: boolean;
  timeStr: string;
  radioLabel: string;
  districtLabel: string;
  altitudeM: number;
  accelG: number; // forward/back pitch feel
  isNightOrDusk: boolean;
  skinHex?: number;
  sleeveHex?: number;
  bumpOffsetY?: number;
}

const BIKE_KINDS = new Set<VehicleKind>(['bike', 'superbike', 'bullet_350', 'pizza_boy', 'quad_bike', 'jetski']);
const AIR_KINDS = new Set<VehicleKind>(['helicopter', 'seaplane', 'fighter_jet', 'submarine']);

function pickArchetype(kind: VehicleKind): CockpitArchetype {
  if (kind === 'bmx') return 'cycle';
  if (kind === 'rickshaw') return 'rickshaw';
  if (BIKE_KINDS.has(kind)) return 'bike';
  if (AIR_KINDS.has(kind)) return 'aircraft';
  return 'car';
}

/**
 * Tailored 3D first-person vehicle cockpit interior rendered smoothly in front of the
 * driving camera when `cameraMode === 'cockpit'`:
 * - 4 distinct archetypes: Car/SUV/Supercar, Motorbike/Scooter, Auto-Rickshaw, Aircraft.
 * - Live procedural CanvasTexture digital/analog instrument cluster (km/h, RPM arc, gear,
 *   fuel, nitro, turn blinkers, headlights, clock).
 * - Center infotainment display showing live radio station & district.
 * - Rotating 3D sculpted steering wheel / turning handlebars.
 * - Sweeping 3D windshield wipers in rain/storm.
 * - Color-matched 3D sculpted front hood synced to the player's actual vehicle paint.
 */
export class VehicleCockpitRig {
  public readonly root = new THREE.Group();
  private readonly shakePivot = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private readonly carGroup = new THREE.Group();
  private readonly bikeGroup = new THREE.Group();
  private readonly cycleGroup = new THREE.Group();
  private readonly rickshawGroup = new THREE.Group();
  private readonly aircraftGroup = new THREE.Group();

  private readonly carWheelPivot = new THREE.Group();
  private readonly bikeBarPivot = new THREE.Group();
  private readonly cycleBarPivot = new THREE.Group();
  private readonly rickBarPivot = new THREE.Group();
  private readonly charmPivot = new THREE.Group();
  private readonly leftWiperPivot = new THREE.Group();
  private readonly rightWiperPivot = new THREE.Group();
  private readonly rickWiperPivot = new THREE.Group();
  private readonly shifterPivot = new THREE.Group();

  // Animated 3D driver hands & forearms (car + handlebar vehicles)
  private readonly skinMat: THREE.MeshStandardMaterial;
  private readonly sleeveMat: THREE.MeshStandardMaterial;
  private readonly carHandL: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly carHandR: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly bikeHandL: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly bikeHandR: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly cycleHandL: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly cycleHandR: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly rickHandL: { wrist: THREE.Group; forearm: THREE.Mesh };
  private readonly rickHandR: { wrist: THREE.Group; forearm: THREE.Mesh };
  private lastGear = '';
  private shiftAnimTimer = 0;
  private smoothShifterX = 0;
  private smoothShifterZ = 0;

  // Live rearview mirror render target (throttled, active only in FP car)
  private mirrorRT: THREE.WebGLRenderTarget | null = null;
  private readonly mirrorCam: THREE.PerspectiveCamera;
  private readonly liveMirrorMat: THREE.MeshBasicMaterial;
  private mirrorFrame = 0;

  // Dynamic windshield raindrop streaks & wiper-cleared mask
  private readonly rainCanvas: HTMLCanvasElement;
  private readonly rainCtx: CanvasRenderingContext2D | null;
  private readonly rainTex: THREE.CanvasTexture;
  private readonly carRainPane: THREE.Mesh;
  private readonly rickRainPane: THREE.Mesh;
  private readonly rainDrops: Array<{ x: number; y: number; r: number; vy: number; trail: number; active: boolean }> = [];
  private lastRainAt = -1;
  private prevCarWiperSweep = 0.08;
  private prevRickWiperSweep = 0;
  private rainWetness = 0;

  private readonly _armMid = new THREE.Vector3();
  private readonly _armDir = new THREE.Vector3();
  private readonly _upAxis = new THREE.Vector3(0, 1, 0);
  private readonly _handGoal = new THREE.Vector3();
  private readonly _shifterWorldLocal = new THREE.Vector3();

  private readonly paintMat: THREE.MeshStandardMaterial;
  private readonly ambientStripMat: THREE.MeshBasicMaterial;
  private readonly glassMat: THREE.MeshBasicMaterial;

  private readonly clusterCanvas: HTMLCanvasElement;
  private readonly clusterCtx: CanvasRenderingContext2D | null;
  private readonly clusterTex: THREE.CanvasTexture;
  private readonly infoCanvas: HTMLCanvasElement;
  private readonly infoCtx: CanvasRenderingContext2D | null;
  private readonly infoTex: THREE.CanvasTexture;

  private lastClusterAt = -1;
  private lastInfoKey = '';
  private wiperPhase = 0;
  private smoothSteer = 0;
  private smoothPitch = 0;
  private smoothRoll = 0;
  private smoothCharm = 0;
  private activeArchetype: CockpitArchetype = 'car';

  constructor(scene: THREE.Scene) {
    this.root.name = 'VehicleCockpitRig';
    this.root.visible = false;
    this.root.add(this.shakePivot);

    const track = <T extends { dispose: () => void }>(res: T): T => {
      this.disposables.push(res);
      return res;
    };

    // Shared materials
    const leatherMat = track(
      new THREE.MeshStandardMaterial({ color: 0x131722, roughness: 0.72, metalness: 0.14 }),
    );
    const darkTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0b0f18, roughness: 0.48, metalness: 0.35 }),
    );
    const carbonMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e2534, roughness: 0.36, metalness: 0.55 }),
    );
    const chromeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.22, metalness: 0.88 }),
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 }),
    );
    const accentRedMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.38, metalness: 0.2 }),
    );
    const rubberMat = track(
      new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.9, metalness: 0.04 }),
    );
    this.paintMat = track(
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.18, metalness: 0.78 }),
    );
    this.ambientStripMat = track(
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8 }),
    );
    this.glassMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const visorTintMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x020617,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    const mirrorMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.08, metalness: 0.95 }),
    );
    this.skinMat = track(new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.62, metalness: 0.04 }));
    this.sleeveMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.08 }));
    this.liveMirrorMat = track(new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
    this.mirrorCam = new THREE.PerspectiveCamera(48, 4.0, 0.35, 160);

    // Dynamic windshield raindrop canvas (256×128)
    this.rainCanvas = document.createElement('canvas');
    this.rainCanvas.width = 256;
    this.rainCanvas.height = 128;
    this.rainCtx = this.rainCanvas.getContext('2d');
    this.rainTex = track(new THREE.CanvasTexture(this.rainCanvas));
    this.rainTex.colorSpace = THREE.SRGBColorSpace;
    const rainMat = track(
      new THREE.MeshBasicMaterial({
        map: this.rainTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    for (let i = 0; i < 110; i++) {
      this.rainDrops.push({ x: 0, y: 0, r: 1.5, vy: 28, trail: 5, active: false });
    }

    const palmGeo = track(new THREE.BoxGeometry(0.056, 0.068, 0.036));
    const fingerGeo = track(new THREE.BoxGeometry(0.052, 0.042, 0.032));
    const thumbGeo = track(new THREE.BoxGeometry(0.022, 0.042, 0.024));
    const cuffGeo = track(new THREE.CylinderGeometry(0.034, 0.038, 0.045, 10));
    const forearmGeo = track(new THREE.CylinderGeometry(0.032, 0.044, 1.0, 10));
    const makeHand = (side: -1 | 1, parent: THREE.Group) => {
      const wrist = new THREE.Group();
      const palm = new THREE.Mesh(palmGeo, this.skinMat);
      const fingers = new THREE.Mesh(fingerGeo, this.skinMat);
      fingers.position.set(0, 0.012, -0.024);
      fingers.rotation.x = 0.72;
      const thumb = new THREE.Mesh(thumbGeo, this.skinMat);
      thumb.position.set(-side * 0.028, 0.022, 0.008);
      thumb.rotation.z = side * 0.45;
      const cuff = new THREE.Mesh(cuffGeo, this.skinMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.01, 0.028);
      wrist.add(palm, fingers, thumb, cuff);
      const forearm = new THREE.Mesh(forearmGeo, this.sleeveMat);
      parent.add(wrist, forearm);
      return { wrist, forearm };
    };

    // Live gauge cluster CanvasTexture (512×192)
    this.clusterCanvas = document.createElement('canvas');
    this.clusterCanvas.width = 512;
    this.clusterCanvas.height = 192;
    this.clusterCtx = this.clusterCanvas.getContext('2d');
    this.clusterTex = track(new THREE.CanvasTexture(this.clusterCanvas));
    this.clusterTex.colorSpace = THREE.SRGBColorSpace;
    const clusterMat = track(new THREE.MeshBasicMaterial({ map: this.clusterTex }));

    // Center infotainment CanvasTexture (256×128)
    this.infoCanvas = document.createElement('canvas');
    this.infoCanvas.width = 256;
    this.infoCanvas.height = 128;
    this.infoCtx = this.infoCanvas.getContext('2d');
    this.infoTex = track(new THREE.CanvasTexture(this.infoCanvas));
    this.infoTex.colorSpace = THREE.SRGBColorSpace;
    const infoMat = track(new THREE.MeshBasicMaterial({ map: this.infoTex }));

    // Note: Camera looks down local -Z, +X is right, +Y is up.
    // =========================================================================
    // 1. CAR / SUPERCAR / SUV / TRUCK COCKPIT
    // =========================================================================
    // Sculpted upper & lower stitched dashboard cowl (curved wide across lower viewport)
    const dashMain = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.24, 0.56)), leatherMat);
    dashMain.position.set(0, -0.39, -0.78);
    dashMain.rotation.x = 0.08;
    this.carGroup.add(dashMain);

    const dashPad = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.06, 0.42)), carbonMat);
    dashPad.position.set(0, -0.27, -0.84);
    dashPad.rotation.x = 0.05;
    this.carGroup.add(dashPad);

    // Ambient LED interior runner strip
    const ledStrip = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.011, 0.012)), this.ambientStripMat);
    ledStrip.position.set(0, -0.31, -0.51);
    this.carGroup.add(ledStrip);

    // Sculpted arched instrument binnacle hood dead-center for clear readability
    const binnacle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.27, 0.34, 18, 1, false, 0, Math.PI)),
      leatherMat,
    );
    binnacle.rotation.z = Math.PI / 2;
    binnacle.rotation.y = Math.PI / 2;
    binnacle.scale.set(0.55, 1.0, 1.38);
    binnacle.position.set(0, -0.27, -0.66);
    this.carGroup.add(binnacle);

    // Live gauge cluster screen angled gently toward driver eyes
    const clusterFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.16, 0.02)), darkTrimMat);
    clusterFrame.position.set(0, -0.24, -0.58);
    clusterFrame.rotation.x = -0.2;
    this.carGroup.add(clusterFrame);

    const clusterScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.39, 0.14)), clusterMat);
    clusterScreen.position.set(0, -0.24, -0.568);
    clusterScreen.rotation.x = -0.2;
    this.carGroup.add(clusterScreen);

    // Side center-console infotainment screen (right side)
    const infoBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.13, 0.02)), darkTrimMat);
    infoBezel.position.set(0.38, -0.25, -0.62);
    infoBezel.rotation.set(-0.14, -0.32, 0);
    this.carGroup.add(infoBezel);

    const infoScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.215, 0.105)), infoMat);
    infoScreen.position.set(0.376, -0.25, -0.608);
    infoScreen.rotation.set(-0.14, -0.32, 0);
    this.carGroup.add(infoScreen);

    // Sculpted chrome-rimmed air vents flanking dash
    for (const vx of [-0.56, -0.36, 0.56]) {
      const vent = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.008, 8, 16)), chromeMat);
      vent.position.set(vx, -0.33, -0.51);
      const hole = new THREE.Mesh(track(new THREE.CircleGeometry(0.032, 12)), darkTrimMat);
      hole.position.set(vx, -0.33, -0.514);
      this.carGroup.add(vent, hole);
    }

    // Center lower gear-shifter console
    const consoleBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.22, 0.52)), darkTrimMat);
    consoleBox.position.set(0.36, -0.49, -0.54);
    this.carGroup.add(consoleBox);

    // Rotating 3D 3-spoke leather & brushed-metal steering wheel
    this.carWheelPivot.position.set(0, -0.33, -0.46);
    this.carWheelPivot.rotation.x = 0.24;
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.165, 0.017, 12, 32)), rubberMat);
    this.carWheelPivot.add(rim);
    // Crimson 12-o'clock motorsport centering stripe
    const topStripe = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.165, 0.0185, 8, 8, 0.16)),
      accentRedMat,
    );
    topStripe.rotation.z = Math.PI / 2 - 0.08;
    this.carWheelPivot.add(topStripe);
    // 3 sculpted brushed spokes
    const spokeAngles = [Math.PI * 0.08, Math.PI - Math.PI * 0.08, -Math.PI / 2];
    const spokeGeo = track(new THREE.BoxGeometry(0.135, 0.028, 0.018));
    for (const a of spokeAngles) {
      const sp = new THREE.Mesh(spokeGeo, chromeMat);
      sp.position.set(Math.cos(a) * 0.085, Math.sin(a) * 0.085, -0.004);
      sp.rotation.z = a;
      this.carWheelPivot.add(sp);
    }
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.056, 0.062, 0.032, 18)), leatherMat);
    hub.rotation.x = Math.PI / 2;
    this.carWheelPivot.add(hub);
    const badge = new THREE.Mesh(track(new THREE.TorusGeometry(0.018, 0.004, 6, 14)), goldMat);
    badge.position.z = 0.018;
    this.carWheelPivot.add(badge);
    this.carGroup.add(this.carWheelPivot);

    // Steering column stalk behind wheel
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.044, 0.22, 12)), darkTrimMat);
    col.rotation.x = Math.PI / 2 - 0.24;
    col.position.set(0, -0.35, -0.58);
    this.carGroup.add(col);

    // Slim slanted A-pillars (wide peripheral view preserved for mobile landscape!)
    for (const side of [-1, 1] as const) {
      const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.062, 0.78, 0.075)), darkTrimMat);
      pillar.position.set(side * 0.78, 0.07, -0.78);
      pillar.rotation.set(0.46, 0, side * 0.16);
      this.carGroup.add(pillar);
    }

    // Subtle top roof header & tinted sun-visor strip
    const roofHeader = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.09, 0.28)), darkTrimMat);
    roofHeader.position.set(0, 0.43, -0.58);
    this.carGroup.add(roofHeader);

    const sunStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(1.52, 0.085)), visorTintMat);
    sunStrip.position.set(0, 0.34, -0.68);
    sunStrip.rotation.x = 0.42;
    this.carGroup.add(sunStrip);

    // Live Rearview mirror (horizontally mirrored UV) + gently swaying gold charm
    const mirrorStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6)), darkTrimMat);
    mirrorStem.position.set(0, 0.37, -0.64);
    const mirrorHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.072, 0.028)), darkTrimMat);
    mirrorHousing.position.set(0, 0.32, -0.63);
    const mirrorPlaneGeo = track(new THREE.PlaneGeometry(0.26, 0.058));
    const mUv = mirrorPlaneGeo.attributes.uv;
    for (let i = 0; i < mUv.count; i++) mUv.setX(i, 1 - mUv.getX(i));
    mUv.needsUpdate = true;
    const mirrorGlass = new THREE.Mesh(mirrorPlaneGeo, this.liveMirrorMat);
    mirrorGlass.position.set(0, 0.32, -0.614);
    this.carGroup.add(mirrorStem, mirrorHousing, mirrorGlass);

    this.charmPivot.position.set(0, 0.285, -0.63);
    const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.06, 4)), chromeMat);
    cord.position.y = -0.03;
    const charm = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.018, 0)), goldMat);
    charm.position.y = -0.065;
    this.charmPivot.add(cord, charm);
    this.carGroup.add(this.charmPivot);

    // Subtle tinted curved windshield glass pane + dynamic raindrop streak pane
    const windshield = new THREE.Mesh(track(new THREE.PlaneGeometry(1.6, 0.72)), this.glassMat);
    windshield.position.set(0, 0.05, -0.82);
    windshield.rotation.x = 0.46;
    windshield.renderOrder = 4;
    this.carGroup.add(windshield);

    this.carRainPane = new THREE.Mesh(track(new THREE.PlaneGeometry(1.56, 0.68)), rainMat);
    this.carRainPane.position.set(0, 0.052, -0.812);
    this.carRainPane.rotation.x = 0.46;
    this.carRainPane.renderOrder = 5;
    this.carRainPane.visible = false;
    this.carGroup.add(this.carRainPane);

    // Twin animated 3D windshield wipers
    const wiperGeo = track(new THREE.BoxGeometry(0.46, 0.012, 0.014));
    wiperGeo.translate(0.23, 0, 0);
    this.leftWiperPivot.position.set(-0.46, -0.25, -0.96);
    this.leftWiperPivot.rotation.z = 0.08;
    this.leftWiperPivot.add(new THREE.Mesh(wiperGeo, rubberMat));
    this.rightWiperPivot.position.set(0.08, -0.25, -0.96);
    this.rightWiperPivot.rotation.z = 0.08;
    this.rightWiperPivot.add(new THREE.Mesh(wiperGeo, rubberMat));
    this.carGroup.add(this.leftWiperPivot, this.rightWiperPivot);

    // Color-matched 3D sculpted front hood extending out past windshield + side wing mirrors
    const hood = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.14, 1.38)), this.paintMat);
    hood.position.set(0, -0.35, -1.68);
    hood.rotation.x = -0.06;
    this.carGroup.add(hood);

    for (const side of [-1, 1] as const) {
      const crease = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.032, 1.24)), this.paintMat);
      crease.position.set(side * 0.44, -0.275, -1.65);
      crease.rotation.set(-0.06, side * 0.05, 0);
      this.carGroup.add(crease);

      // Exterior side wing mirror housing
      const wm = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.095, 0.1)), this.paintMat);
      wm.position.set(side * 0.94, -0.18, -0.88);
      const wmGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(0.14, 0.075)), mirrorMat);
      wmGlass.position.set(side * 0.94, -0.18, -0.826);
      this.carGroup.add(wm, wmGlass);
    }

    // Full 360° Car Cabin Enclosure so dragging head-look left/right/back shows doors, seats & outside windows!
    const tanSeatMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.72, metalness: 0.08 }),
    );
    const headlinerMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.88 }),
    );
    // Side door cards, armrests, slim window sills, B-pillars, C-pillars & transparent side glass
    for (const side of [-1, 1] as const) {
      const dx = side * 0.80;
      const doorCard = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.44, 1.92)), leatherMat);
      doorCard.position.set(dx, -0.44, 0.24);
      const sill = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.05, 1.94)), carbonMat);
      sill.position.set(dx, -0.21, 0.24);
      const armRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.06, 0.68)), tanSeatMat);
      armRest.position.set(dx - side * 0.04, -0.34, -0.08);
      const doorLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.012, 1.65)), this.ambientStripMat);
      doorLed.position.set(dx - side * 0.048, -0.25, 0.22);
      const bPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.72, 0.09)), darkTrimMat);
      bPillar.position.set(dx, 0.10, 0.34);
      bPillar.rotation.z = side * 0.11;
      const cPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.72, 0.14)), darkTrimMat);
      cPillar.position.set(dx, 0.10, 1.12);
      cPillar.rotation.set(-0.28, 0, side * 0.12);
      const roofRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.07, 1.88)), darkTrimMat);
      roofRail.position.set(side * 0.73, 0.44, 0.28);
      const sideGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.76, 0.62)), this.glassMat);
      sideGlass.position.set(dx - side * 0.02, 0.10, 0.20);
      sideGlass.rotation.y = -side * (Math.PI / 2);
      sideGlass.renderOrder = 4;
      this.carGroup.add(doorCard, sill, armRest, doorLed, bPillar, cPillar, roofRail, sideGlass);
    }
    // Roof headliner & rear header + wide clear rear window
    const roofPanel = new THREE.Mesh(track(new THREE.BoxGeometry(1.54, 0.06, 1.72)), headlinerMat);
    roofPanel.position.set(0, 0.46, 0.36);
    const rearHeader = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.10, 0.18)), darkTrimMat);
    rearHeader.position.set(0, 0.42, 1.18);
    const rearDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.12, 0.48)), leatherMat);
    rearDeck.position.set(0, -0.18, 1.12);
    const rearGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.44, 0.64)), this.glassMat);
    rearGlass.position.set(0, 0.12, 1.24);
    rearGlass.rotation.x = -0.34;
    rearGlass.renderOrder = 4;
    this.carGroup.add(roofPanel, rearHeader, rearDeck, rearGlass);
    // Front passenger seat (to the right of driver) + driver seat cushion/lower back
    const passCush = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.14, 0.48)), tanSeatMat);
    passCush.position.set(0.48, -0.48, -0.02);
    const passBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.56, 0.11)), tanSeatMat);
    passBack.position.set(0.48, -0.18, 0.22);
    passBack.rotation.x = -0.16;
    const passHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.18, 0.11)), leatherMat);
    passHead.position.set(0.48, 0.17, 0.26);
    // Articulated gear-shifter lever + leather boot (animated on gear changes)
    const boot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.055, 0.06, 10)), leatherMat);
    boot.position.set(0.30, -0.39, -0.46);
    this.carGroup.add(boot);
    this.shifterPivot.position.set(0.30, -0.40, -0.46);
    const shifter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.013, 0.011, 0.16, 8)), chromeMat);
    shifter.position.set(0, 0.08, 0);
    const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 10, 10)), accentRedMat);
    knob.position.set(0, 0.165, 0);
    this.shifterPivot.add(shifter, knob);
    this.carGroup.add(this.shifterPivot);
    // Rear bench seat & twin headrests
    const rearCush = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.16, 0.48)), tanSeatMat);
    rearCush.position.set(0, -0.46, 0.78);
    const rearBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.48, 0.12)), tanSeatMat);
    rearBack.position.set(0, -0.20, 1.02);
    rearBack.rotation.x = -0.18;
    for (const rx of [-0.42, 0.42]) {
      const rh = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.16, 0.11)), leatherMat);
      rh.position.set(rx, 0.08, 1.06);
      this.carGroup.add(rh);
    }
    this.carGroup.add(passCush, passBack, passHead, rearCush, rearBack);
    this.carHandL = makeHand(-1, this.carGroup);
    this.carHandR = makeHand(1, this.carGroup);

    // =========================================================================
    // 2. MOTORBIKE / SUPERBIKE / SCOOTER COCKPIT
    // =========================================================================
    this.bikeBarPivot.position.set(0, -0.28, -0.58);
    const barTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 10)), chromeMat);
    barTube.rotation.z = Math.PI / 2;
    this.bikeBarPivot.add(barTube);
    for (const side of [-1, 1] as const) {
      const grip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10)), rubberMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.x = side * 0.32;
      this.bikeBarPivot.add(grip);

      const lever = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.012, 0.016)), chromeMat);
      lever.position.set(side * 0.25, -0.008, -0.045);
      lever.rotation.y = side * -0.18;
      this.bikeBarPivot.add(lever);

      // Side stalk mirrors
      const mStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6)), darkTrimMat);
      mStem.position.set(side * 0.28, 0.09, -0.03);
      mStem.rotation.z = side * -0.35;
      const mPod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 16)), darkTrimMat);
      mPod.rotation.x = Math.PI / 2;
      mPod.position.set(side * 0.34, 0.18, -0.03);
      const mRef = new THREE.Mesh(track(new THREE.CircleGeometry(0.046, 14)), mirrorMat);
      mRef.position.set(side * 0.34, 0.18, -0.018);
      this.bikeBarPivot.add(mStem, mPod, mRef);
    }
    // Live TFT bike gauge pod
    const bikePod = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.11, 0.03)), darkTrimMat);
    bikePod.position.set(0, 0.06, -0.08);
    bikePod.rotation.x = -0.45;
    const bikeScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.255, 0.092)), clusterMat);
    bikeScreen.position.set(0, 0.068, -0.063);
    bikeScreen.rotation.x = -0.45;
    this.bikeBarPivot.add(bikePod, bikeScreen);
    this.bikeGroup.add(this.bikeBarPivot);

    // Sporty painted front fairing & low tinted windscreen + fuel tank hump
    const fairing = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.22, 0.42)), this.paintMat);
    fairing.position.set(0, -0.32, -0.88);
    fairing.rotation.x = -0.18;
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.42, 0.28)), this.glassMat);
    screen.position.set(0, -0.1, -0.86);
    screen.rotation.x = 0.65;
    const tank = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 16, 12)), this.paintMat);
    tank.scale.set(0.9, 0.55, 1.35);
    tank.position.set(0, -0.44, -0.42);
    this.bikeGroup.add(fairing, screen, tank);
    this.bikeHandL = makeHand(-1, this.bikeGroup);
    this.bikeHandR = makeHand(1, this.bikeGroup);

    // =========================================================================
    // 3. INDIAN AUTO-RICKSHAW COCKPIT
    // =========================================================================
    const rickYellowMat = track(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.32 }),
    );
    const rickGreenMat = track(
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.36, metalness: 0.35 }),
    );
    const rickDash = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.22, 0.36)), rickGreenMat);
    rickDash.position.set(0, -0.36, -0.78);
    const rickTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.05, 0.38)), rickYellowMat);
    rickTrim.position.set(0, -0.24, -0.78);
    this.rickshawGroup.add(rickDash, rickTrim);

    const rickPod = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.12, 0.025)), darkTrimMat);
    rickPod.position.set(0, -0.22, -0.58);
    rickPod.rotation.x = -0.25;
    const rickScr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.29, 0.1)), clusterMat);
    rickScr.position.set(0, -0.22, -0.565);
    rickScr.rotation.x = -0.25;
    this.rickshawGroup.add(rickPod, rickScr);

    this.rickBarPivot.position.set(0, -0.32, -0.48);
    const rBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.64, 10)), chromeMat);
    rBar.rotation.z = Math.PI / 2;
    this.rickBarPivot.add(rBar);
    for (const side of [-1, 1] as const) {
      const rg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8)), rubberMat);
      rg.rotation.z = Math.PI / 2;
      rg.position.x = side * 0.26;
      this.rickBarPivot.add(rg);
    }
    this.rickshawGroup.add(this.rickBarPivot);

    // Classic yellow canopy pillars & top bar + single rain wiper
    for (const side of [-1, 1] as const) {
      const rp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.032, 0.72, 8)), rickYellowMat);
      rp.position.set(side * 0.56, 0.1, -0.82);
      rp.rotation.x = 0.22;
      this.rickshawGroup.add(rp);
    }
    const rTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.075, 0.18)), rickYellowMat);
    rTop.position.set(0, 0.42, -0.74);
    this.rickshawGroup.add(rTop);

    const rGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.08, 0.62)), this.glassMat);
    rGlass.position.set(0, 0.1, -0.84);
    rGlass.rotation.x = 0.22;
    this.rickshawGroup.add(rGlass);

    this.rickRainPane = new THREE.Mesh(track(new THREE.PlaneGeometry(1.04, 0.58)), rainMat);
    this.rickRainPane.position.set(0, 0.102, -0.832);
    this.rickRainPane.rotation.x = 0.22;
    this.rickRainPane.renderOrder = 5;
    this.rickRainPane.visible = false;
    this.rickshawGroup.add(this.rickRainPane);

    this.rickWiperPivot.position.set(0, -0.2, -0.89);
    const rwBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.36, 0.014)), rubberMat);
    rwBlade.position.y = 0.18;
    this.rickWiperPivot.add(rwBlade);
    this.rickshawGroup.add(this.rickWiperPivot);
    this.rickHandL = makeHand(-1, this.rickshawGroup);
    this.rickHandR = makeHand(1, this.rickshawGroup);

    // =========================================================================
    // 4. AIRCRAFT / HELICOPTER / SUBMARINE COCKPIT
    // =========================================================================
    const glare = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.2, 0.52)), darkTrimMat);
    glare.position.set(0, -0.35, -0.82);
    const avScr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.56, 0.18)), clusterMat);
    avScr.position.set(0, -0.29, -0.56);
    avScr.rotation.x = -0.22;
    for (const side of [-1, 1] as const) {
      const strut = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.88, 0.05)), carbonMat);
      strut.position.set(side * 0.68, 0.1, -0.8);
      strut.rotation.set(0.38, 0, side * 0.18);
      this.aircraftGroup.add(strut);
    }
    this.aircraftGroup.add(glare, avScr);

    // =========================================================================
    // 5. INDIAN HERO MTB GEAR CYCLE HANDLEBAR (no fairing, no fuel tank!)
    // =========================================================================
    this.cycleBarPivot.position.set(0, -0.34, -0.52);
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 10)), darkTrimMat);
    stem.position.set(0, -0.09, -0.02);
    stem.rotation.x = 0.22;
    this.cycleBarPivot.add(stem);
    const cBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.013, 0.013, 0.72, 10)), chromeMat);
    cBar.rotation.z = Math.PI / 2;
    this.cycleBarPivot.add(cBar);
    for (const side of [-1, 1] as const) {
      const grip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.020, 0.020, 0.14, 10)), rubberMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.x = side * 0.30;
      const bLever = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.012, 0.014)), darkTrimMat);
      bLever.position.set(side * 0.22, -0.012, -0.04);
      bLever.rotation.y = side * -0.22;
      this.cycleBarPivot.add(grip, bLever);
    }
    // Classic shiny brass cycle bell on right side
    const bellBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 10)), darkTrimMat);
    bellBase.position.set(0.12, 0.018, 0);
    const bellDome = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), goldMat);
    bellDome.position.set(0.12, 0.024, 0);
    this.cycleBarPivot.add(bellBase, bellDome);
    // Tiny sleek LED headlamp & painted top-tube tip visible looking down
    const cLamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.024, 0.055, 10)), darkTrimMat);
    cLamp.rotation.x = Math.PI / 2;
    cLamp.position.set(0, -0.03, -0.075);
    const frontTireTop = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.024, 8, 18, Math.PI * 0.6)), rubberMat);
    frontTireTop.rotation.y = Math.PI / 2;
    frontTireTop.rotation.z = Math.PI * 0.2;
    frontTireTop.position.set(0, -0.68, -0.26);
    const fender = new THREE.Mesh(track(new THREE.TorusGeometry(0.35, 0.016, 6, 14, Math.PI * 0.5)), this.paintMat);
    fender.rotation.y = Math.PI / 2;
    fender.rotation.z = Math.PI * 0.25;
    fender.position.set(0, -0.68, -0.26);
    this.cycleBarPivot.add(cLamp, frontTireTop, fender);
    this.cycleGroup.add(this.cycleBarPivot);
    this.cycleHandL = makeHand(-1, this.cycleGroup);
    this.cycleHandR = makeHand(1, this.cycleGroup);

    this.shakePivot.add(this.carGroup, this.bikeGroup, this.cycleGroup, this.rickshawGroup, this.aircraftGroup);
    scene.add(this.root);
  }

  private drawCluster(input: CockpitUpdateInput): void {
    const ctx = this.clusterCtx;
    if (!ctx) return;
    const w = 512;
    const h = 192;
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, w, h);

    // Crisp subtle top/bottom accent border
    ctx.fillStyle = input.nitroActive ? '#f43f5e' : '#0e7490';
    ctx.fillRect(0, 0, w, 4);
    ctx.fillRect(0, h - 4, w, 4);

    // Left Gauge: RPM Tachometer Arc
    const drawArcGauge = (
      cx: number,
      cy: number,
      r: number,
      frac: number,
      color: string,
      redline: boolean,
    ) => {
      const start = Math.PI * 0.78;
      const span = Math.PI * 1.44;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + span);
      ctx.stroke();

      if (redline) {
        ctx.strokeStyle = 'rgba(244,63,94,0.38)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, start + span * 0.8, start + span);
        ctx.stroke();
      }

      const clamped = Math.max(0.02, Math.min(1, frac));
      ctx.strokeStyle = redline && clamped > 0.8 ? '#f43f5e' : color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + span * clamped);
      ctx.stroke();
    };

    const rpmFrac = Math.max(0.08, Math.min(1, input.rpm));
    drawArcGauge(108, 108, 66, rpmFrac, '#22d3ee', true);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RPM', 108, 92);
    ctx.fillStyle = rpmFrac > 0.82 ? '#fb7185' : '#f8fafc';
    ctx.font = 'bold 28px monospace';
    ctx.fillText((rpmFrac * 8.5).toFixed(1), 108, 126);

    // Right Gauge: Speedometer Arc (or Altitude for aircraft)
    const speedFrac = Math.min(1, Math.abs(input.speedKmh) / 280);
    drawArcGauge(404, 108, 66, speedFrac, input.nitroActive ? '#f43f5e' : '#fbbf24', false);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(this.activeArchetype === 'aircraft' ? 'ALT M' : 'KM/H', 404, 88);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(
      this.activeArchetype === 'aircraft'
        ? `${Math.round(input.altitudeM)}`
        : `${Math.round(Math.abs(input.speedKmh))}`,
      404,
      128,
    );

    // Center Digital Readout: Gear + Speed + Turn Signals + Bars + Clock
    const blink = Math.floor(input.elapsed * 3.2) % 2 === 0;
    const leftOn = blink && (input.turnSignal === 'left' || input.turnSignal === 'hazard');
    const rightOn = blink && (input.turnSignal === 'right' || input.turnSignal === 'hazard');
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = leftOn ? '#10b981' : 'rgba(148,163,184,0.18)';
    ctx.fillText('◀', 202, 42);
    ctx.fillStyle = rightOn ? '#10b981' : 'rgba(148,163,184,0.18)';
    ctx.fillText('▶', 310, 42);

    ctx.fillStyle = input.headlightsOn ? '#38bdf8' : 'rgba(148,163,184,0.2)';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(input.timeStr, 256, 39);

    // Bold Gear badge
    ctx.fillStyle = input.gear === 'R' ? '#fb7185' : '#22d3ee';
    ctx.font = '900 46px monospace';
    ctx.fillText(input.gear, 256, 104);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(
      this.activeArchetype === 'aircraft'
        ? `${Math.round(Math.abs(input.speedKmh))} KM/H`
        : 'GEAR',
      256,
      124,
    );

    // Fuel & Nitro mini bars
    const drawMiniBar = (x: number, y: number, bw: number, label: string, pct: number, col: string) => {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x, y - 4);
      ctx.fillStyle = 'rgba(148,163,184,0.2)';
      ctx.fillRect(x, y, bw, 8);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, bw * Math.max(0, Math.min(1, pct / 100)), 8);
    };
    drawMiniBar(188, 152, 60, 'FUEL', input.fuelPct, input.fuelPct < 20 ? '#f43f5e' : '#10b981');
    drawMiniBar(264, 152, 60, 'NOS', input.nitroPct, input.nitroActive ? '#f43f5e' : '#fbbf24');

    this.clusterTex.needsUpdate = true;
  }

  private drawInfotainment(radio: string, district: string): void {
    const ctx = this.infoCtx;
    if (!ctx) return;
    ctx.fillStyle = '#08101c';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(0, 0, 256, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LEONIDA SYNC', 12, 18);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(radio.slice(0, 18), 12, 60);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px sans-serif';
    ctx.fillText(district.slice(0, 22), 12, 86);

    // Subtle decorative static audio bar ticks
    for (let i = 0; i < 14; i++) {
      const bh = 6 + ((i * 7) % 14);
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#38bdf8';
      ctx.fillRect(12 + i * 16, 118 - bh, 8, bh);
    }
    this.infoTex.needsUpdate = true;
  }

  private placeArm(
    hand: { wrist: THREE.Group; forearm: THREE.Mesh },
    wx: number,
    wy: number,
    wz: number,
    sx: number,
    sy: number,
    sz: number,
    rollZ = 0,
    pitchX = 0,
  ): void {
    hand.wrist.position.set(wx, wy, wz);
    hand.wrist.rotation.set(pitchX, 0, rollZ);
    this._armMid.set((wx + sx) * 0.5, (wy + sy) * 0.5, (wz + sz) * 0.5);
    this._armDir.set(wx - sx, wy - sy, wz - sz);
    const len = Math.max(0.05, this._armDir.length());
    hand.forearm.position.copy(this._armMid);
    hand.forearm.scale.set(1, len, 1);
    this._armDir.divideScalar(len);
    hand.forearm.quaternion.setFromUnitVectors(this._upAxis, this._armDir);
  }

  private updateRainCanvas(
    dt: number,
    isRaining: boolean,
    isStorm: boolean,
    speedKmh: number,
    isRickshaw: boolean,
    curSweep: number,
  ): void {
    const ctx = this.rainCtx;
    if (!ctx) return;
    const w = 256;
    const h = 128;
    const spawnCount = isRaining ? (isStorm ? 10 : 5) : 0;
    let spawned = 0;
    const speedBoost = 1 + Math.min(2.2, Math.abs(speedKmh) / 65);
    const prevSweep = isRickshaw ? this.prevRickWiperSweep : this.prevCarWiperSweep;
    const minA = Math.min(prevSweep, curSweep) - 0.14;
    const maxA = Math.max(prevSweep, curSweep) + 0.14;

    ctx.clearRect(0, 0, w, h);

    // Subtle misty condensation outside wiper zone during rain
    if (this.rainWetness > 0.05) {
      ctx.fillStyle = `rgba(186, 230, 253, ${(0.075 * this.rainWetness).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    for (let i = 0; i < this.rainDrops.length; i++) {
      const d = this.rainDrops[i];
      if (!d.active) {
        if (spawned < spawnCount) {
          d.active = true;
          d.x = Math.random() * w;
          d.y = Math.random() * h * 0.85;
          d.r = 1.1 + Math.random() * 2.1;
          d.vy = (18 + Math.random() * 34) * (isStorm ? 1.35 : 1);
          d.trail = 3 + d.r * 3.5;
          spawned++;
        }
        continue;
      }

      d.y += d.vy * speedBoost * dt;
      d.x += (Math.random() - 0.5) * 4 * dt;

      // Erase drops crossed by active wiper blade(s)
      if (isRaining && Math.abs(curSweep - prevSweep) > 0.01) {
        let wiped = false;
        if (isRickshaw) {
          const px = 128;
          const py = 126;
          const dx = d.x - px;
          const dy = py - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 88) {
            const ang = Math.atan2(-dx, dy);
            if (ang >= minA && ang <= maxA) wiped = true;
          }
        } else {
          for (const px of [58, 144]) {
            const py = 124;
            const dx = d.x - px;
            const dy = py - d.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 86) {
              const ang = Math.atan2(dy, dx);
              if (ang >= minA && ang <= maxA) {
                wiped = true;
                break;
              }
            }
          }
        }
        if (wiped) {
          d.active = false;
          continue;
        }
      }

      if (d.y > h + 8) {
        d.active = false;
        continue;
      }

      // Vertical water streak + specular droplet bead
      const alpha = Math.min(0.88, (0.38 + d.r * 0.14) * this.rainWetness);
      ctx.strokeStyle = `rgba(224, 242, 254, ${(alpha * 0.45).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, d.r * 0.55);
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x, d.y - d.trail * speedBoost);
      ctx.stroke();

      ctx.fillStyle = `rgba(240, 249, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isRickshaw) this.prevRickWiperSweep = curSweep;
    else this.prevCarWiperSweep = curSweep;
    this.rainTex.needsUpdate = true;
  }

  /**
   * Renders a throttled live backward reflection into the car's center rearview mirror.
   * Safe no-op outside first-person car cockpit or on software GL.
   */
  public renderRearviewMirror(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    vehicleHeading: number,
    vx: number,
    vy: number,
    vz: number,
    hideObj: THREE.Object3D | null,
    isSoftwareGl = false,
  ): void {
    if (isSoftwareGl || !this.root.visible || this.activeArchetype !== 'car') return;
    this.mirrorFrame++;
    if ((this.mirrorFrame & 1) !== 0 && this.mirrorRT) return;

    if (!this.mirrorRT) {
      this.mirrorRT = new THREE.WebGLRenderTarget(256, 64, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: true,
        stencilBuffer: false,
      });
      this.mirrorRT.texture.colorSpace = THREE.SRGBColorSpace;
      this.liveMirrorMat.map = this.mirrorRT.texture;
      this.liveMirrorMat.color.setHex(0xffffff);
      this.liveMirrorMat.needsUpdate = true;
    }

    const fwdX = Math.sin(vehicleHeading);
    const fwdZ = Math.cos(vehicleHeading);
    this.mirrorCam.position.set(vx - fwdX * 0.55, vy + 1.56, vz - fwdZ * 0.55);
    this.mirrorCam.lookAt(vx - fwdX * 28, vy + 1.15, vz - fwdZ * 28);

    const prevTarget = renderer.getRenderTarget();
    const prevAutoShadow = renderer.shadowMap.autoUpdate;
    const prevHideVis = hideObj ? hideObj.visible : false;
    renderer.shadowMap.autoUpdate = false;
    this.root.visible = false;
    if (hideObj) hideObj.visible = false;

    renderer.setRenderTarget(this.mirrorRT);
    renderer.clear();
    renderer.render(scene, this.mirrorCam);

    renderer.setRenderTarget(prevTarget);
    renderer.shadowMap.autoUpdate = prevAutoShadow;
    this.root.visible = true;
    if (hideObj) hideObj.visible = prevHideVis;
  }

  public update(input: CockpitUpdateInput): void {
    this.root.visible = input.visible;
    if (!input.visible) return;

    const dt = Math.min(0.05, Math.max(0.001, input.dt));
    this.activeArchetype = pickArchetype(input.kind);
    this.carGroup.visible = this.activeArchetype === 'car';
    this.bikeGroup.visible = this.activeArchetype === 'bike';
    this.cycleGroup.visible = this.activeArchetype === 'cycle';
    this.rickshawGroup.visible = this.activeArchetype === 'rickshaw';
    this.aircraftGroup.visible = this.activeArchetype === 'aircraft';

    // Sync hood/fairing paint & driver skin/sleeve colors
    this.paintMat.color.setHex(input.paintHex);
    if (input.skinHex !== undefined) this.skinMat.color.setHex(input.skinHex);
    if (input.sleeveHex !== undefined) this.sleeveMat.color.setHex(input.sleeveHex);
    this.ambientStripMat.opacity = input.isNightOrDusk ? 0.92 : 0.28;
    this.glassMat.opacity = input.isRaining ? 0.095 : 0.045;

    // Anchor cleanly to active camera position, aligned to vehicle heading so player can look around inside & out windows!
    this.root.position.copy(input.camera.position);
    this.root.rotation.set(0, input.vehicleHeading + Math.PI, 0);

    // Smooth steering wheel / handlebar rotation & bike banking feel
    const steerBlend = 1 - Math.exp(-14 * dt);
    this.smoothSteer += (input.steerAngle - this.smoothSteer) * steerBlend;
    const wheelZ = this.smoothSteer * 2.85;
    this.carWheelPivot.rotation.z = wheelZ;
    this.bikeBarPivot.rotation.y = this.smoothSteer * 0.72;
    this.cycleBarPivot.rotation.y = this.smoothSteer * 0.78;
    this.rickBarPivot.rotation.y = this.smoothSteer * 0.78;

    // Subtle suspension road vibration, accel pitch, speed-breaker bump & turning lean
    const speedNorm = Math.min(1, Math.abs(input.speedKmh) / 140);
    const roadBob = Math.sin(input.elapsed * (11 + speedNorm * 14)) * 0.0038 * speedNorm + (input.bumpOffsetY ?? 0);
    const targetPitch = THREE.MathUtils.clamp(-input.accelG * 0.022, -0.032, 0.032);
    const targetRoll =
      this.activeArchetype === 'bike' || this.activeArchetype === 'cycle'
        ? -this.smoothSteer * 0.16 * speedNorm
        : -this.smoothSteer * 0.028 * speedNorm;
    const feelBlend = 1 - Math.exp(-8 * dt);
    this.smoothPitch += (targetPitch - this.smoothPitch) * feelBlend;
    this.smoothRoll += (targetRoll - this.smoothRoll) * feelBlend;
    this.shakePivot.position.set(0, roadBob, 0);
    this.shakePivot.rotation.set(this.smoothPitch, 0, this.smoothRoll);

    // Detect gear shifts for car shifter & right-hand animation
    if (this.lastGear !== '' && input.gear !== this.lastGear && this.activeArchetype === 'car') {
      this.shiftAnimTimer = 0.44;
    }
    this.lastGear = input.gear;
    if (this.shiftAnimTimer > 0) this.shiftAnimTimer = Math.max(0, this.shiftAnimTimer - dt);

    // Animate 3D driver hands & forearms for active archetype
    if (this.activeArchetype === 'car') {
      // H-pattern gear shifter lean
      const g = input.gear;
      const gx = g === 'R' ? 0.24 : g === '1' || g === '2' ? -0.18 : g === '5' || g === '6' ? 0.18 : 0;
      const gz = g === '1' || g === '3' || g === '5' ? -0.22 : g === '2' || g === '4' || g === '6' || g === 'R' ? 0.22 : 0;
      this.smoothShifterX += (gz - this.smoothShifterX) * (1 - Math.exp(-16 * dt));
      this.smoothShifterZ += (-gx - this.smoothShifterZ) * (1 - Math.exp(-16 * dt));
      this.shifterPivot.rotation.set(this.smoothShifterX, 0, this.smoothShifterZ);

      // Left & right hands gripping 9-and-3 positions on tilted steering wheel
      const clampedTwist = THREE.MathUtils.clamp(wheelZ, -1.15, 1.15);
      const tilt = 0.24;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const rimR = 0.162;
      const rimToCar = (ang: number, out: THREE.Vector3) => {
        const lx = Math.cos(ang) * rimR;
        const ly = Math.sin(ang) * rimR;
        const lz = 0.018;
        out.set(lx, -0.33 + ly * cosT - lz * sinT, -0.46 + ly * sinT + lz * cosT);
        return out;
      };
      const lPos = rimToCar(Math.PI - 0.14 + clampedTwist, this._handGoal);
      this.placeArm(this.carHandL, lPos.x, lPos.y, lPos.z, -0.26, -0.58, -0.12, clampedTwist * 0.55 - 0.18, 0.2);

      const rPos = rimToCar(0.14 + clampedTwist, this._handGoal);
      let rx = rPos.x;
      let ry = rPos.y;
      let rz = rPos.z;
      let rRoll = clampedTwist * 0.55 + 0.18;
      let rPitch = 0.2;
      if (this.shiftAnimTimer > 0) {
        const u = 1 - this.shiftAnimTimer / 0.44;
        const reach = Math.sin(u * Math.PI);
        const smoothReach = reach * reach * (3 - 2 * reach);
        this._shifterWorldLocal.set(
          0.30 - Math.sin(this.smoothShifterZ) * 0.165,
          -0.40 + Math.cos(this.smoothShifterX) * 0.168,
          -0.46 + Math.sin(this.smoothShifterX) * 0.165,
        );
        rx = THREE.MathUtils.lerp(rx, this._shifterWorldLocal.x, smoothReach);
        ry = THREE.MathUtils.lerp(ry, this._shifterWorldLocal.y, smoothReach);
        rz = THREE.MathUtils.lerp(rz, this._shifterWorldLocal.z, smoothReach);
        rRoll = THREE.MathUtils.lerp(rRoll, -0.45, smoothReach);
        rPitch = THREE.MathUtils.lerp(rPitch, -0.55, smoothReach);
      }
      this.placeArm(this.carHandR, rx, ry, rz, 0.26, -0.58, -0.12, rRoll, rPitch);
    } else if (this.activeArchetype === 'bike') {
      const by = this.bikeBarPivot.rotation.y;
      const c = Math.cos(by);
      const s = Math.sin(by);
      const throttleTwist = -input.rpm * 0.32;
      this.placeArm(this.bikeHandL, -0.32 * c, -0.27, -0.58 + 0.32 * s, -0.24, -0.52, -0.16, 0.15, -0.45);
      this.placeArm(this.bikeHandR, 0.32 * c, -0.27, -0.58 - 0.32 * s, 0.24, -0.52, -0.16, -0.15, -0.45 + throttleTwist);
    } else if (this.activeArchetype === 'cycle') {
      const by = this.cycleBarPivot.rotation.y;
      const c = Math.cos(by);
      const s = Math.sin(by);
      this.placeArm(this.cycleHandL, -0.30 * c, -0.33, -0.52 + 0.30 * s, -0.22, -0.56, -0.14, 0.12, -0.48);
      this.placeArm(this.cycleHandR, 0.30 * c, -0.33, -0.52 - 0.30 * s, 0.22, -0.56, -0.14, -0.12, -0.48);
    } else if (this.activeArchetype === 'rickshaw') {
      const by = this.rickBarPivot.rotation.y;
      const c = Math.cos(by);
      const s = Math.sin(by);
      const throttleTwist = -input.rpm * 0.28;
      this.placeArm(this.rickHandL, -0.26 * c, -0.31, -0.48 + 0.26 * s, -0.22, -0.54, -0.12, 0.14, -0.42);
      this.placeArm(this.rickHandR, 0.26 * c, -0.31, -0.48 - 0.26 * s, 0.22, -0.54, -0.12, -0.14, -0.42 + throttleTwist);
    }

    // Gentle rearview charm sway
    this.smoothCharm += (this.smoothSteer * 0.55 - this.smoothCharm) * (1 - Math.exp(-5 * dt));
    this.charmPivot.rotation.z = this.smoothCharm + Math.sin(input.elapsed * 2.4) * 0.04;

    // Sweeping windshield wipers in rain/storm
    let carSweep = this.leftWiperPivot.rotation.z;
    let rickSweep = this.rickWiperPivot.rotation.z;
    if (input.isRaining) {
      this.wiperPhase += dt * (input.isStorm ? 6.2 : 3.8);
      carSweep = 0.08 + (Math.sin(this.wiperPhase) * 0.5 + 0.5) * 1.48;
      rickSweep = Math.sin(this.wiperPhase) * 0.95;
      this.leftWiperPivot.rotation.z = carSweep;
      this.rightWiperPivot.rotation.z = carSweep;
      this.rickWiperPivot.rotation.z = rickSweep;
    } else {
      const parkBlend = 1 - Math.exp(-7 * dt);
      this.leftWiperPivot.rotation.z += (0.08 - this.leftWiperPivot.rotation.z) * parkBlend;
      this.rightWiperPivot.rotation.z += (0.08 - this.rightWiperPivot.rotation.z) * parkBlend;
      this.rickWiperPivot.rotation.z *= 1 - parkBlend;
      carSweep = this.leftWiperPivot.rotation.z;
      rickSweep = this.rickWiperPivot.rotation.z;
    }

    // Dynamic windshield raindrop streaks (~18 Hz during rain/drying)
    this.rainWetness = THREE.MathUtils.clamp(this.rainWetness + (input.isRaining ? dt * 1.4 : -dt * 0.35), 0, 1);
    const showRain = this.rainWetness > 0.02 && (this.activeArchetype === 'car' || this.activeArchetype === 'rickshaw');
    this.carRainPane.visible = showRain && this.activeArchetype === 'car';
    this.rickRainPane.visible = showRain && this.activeArchetype === 'rickshaw';
    if (showRain && (input.elapsed - this.lastRainAt >= 0.055 || this.lastRainAt < 0)) {
      const rainDt = this.lastRainAt < 0 ? 0.055 : Math.min(0.12, input.elapsed - this.lastRainAt);
      this.lastRainAt = input.elapsed;
      this.updateRainCanvas(
        rainDt,
        input.isRaining,
        input.isStorm,
        input.speedKmh,
        this.activeArchetype === 'rickshaw',
        this.activeArchetype === 'rickshaw' ? rickSweep : carSweep,
      );
    }

    // Throttle live gauge canvas redraws (~16 Hz -> crisp & ultra-fast on mobile)
    if (input.elapsed - this.lastClusterAt >= 0.06 || this.lastClusterAt < 0) {
      this.lastClusterAt = input.elapsed;
      this.drawCluster(input);
    }
    const infoKey = `${input.radioLabel}|${input.districtLabel}`;
    if (infoKey !== this.lastInfoKey) {
      this.lastInfoKey = infoKey;
      this.drawInfotainment(input.radioLabel, input.districtLabel);
    }
  }

  public dispose(): void {
    if (this.mirrorRT) {
      this.mirrorRT.dispose();
      this.mirrorRT = null;
    }
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.root.removeFromParent();
  }
}
