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
  meterFareRs?: number;
  meterTripKm?: number;
  meterHired?: boolean;
  gpsDistM?: number;
  gpsEtaMin?: number;
  gpsDestName?: string;
  gpsTargetDx?: number;
  gpsTargetDz?: number;
  empScrambled?: boolean;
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
  private readonly rpmNeedlePivot = new THREE.Group();
  private readonly speedNeedlePivot = new THREE.Group();
  private smoothRpmNeedle = 0.1;
  private smoothSpeedNeedle = 0;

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

  // Authentic Mumbai Auto-Rickshaw ("METER DOWN") cockpit instruments
  private readonly zelvoCanvas: HTMLCanvasElement;
  private readonly zelvoCtx: CanvasRenderingContext2D | null;
  private readonly zelvoTex: THREE.CanvasTexture;
  private readonly gpsCanvas: HTMLCanvasElement;
  private readonly gpsCtx: CanvasRenderingContext2D | null;
  private readonly gpsTex: THREE.CanvasTexture;
  private readonly rickDialCanvas: HTMLCanvasElement;
  private readonly rickDialCtx: CanvasRenderingContext2D | null;
  private readonly rickDialTex: THREE.CanvasTexture;
  private readonly garlandPivot = new THREE.Group();
  private readonly nimbuMirchiPivot = new THREE.Group();
  private lastZelvoAt = -1;

  // Live 3D Car Dashboard GPS Radar Pod
  private readonly carGpsCanvas: HTMLCanvasElement;
  private readonly carGpsCtx: CanvasRenderingContext2D | null;
  private readonly carGpsTex: THREE.CanvasTexture;
  private lastCarGpsAt = -1;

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

    // ZELVO Digital Fare Meter Canvas (256×160)
    this.zelvoCanvas = document.createElement('canvas');
    this.zelvoCanvas.width = 256;
    this.zelvoCanvas.height = 160;
    this.zelvoCtx = this.zelvoCanvas.getContext('2d');
    this.zelvoTex = track(new THREE.CanvasTexture(this.zelvoCanvas));
    this.zelvoTex.colorSpace = THREE.SRGBColorSpace;

    // SawaariGo Phone GPS Canvas (192×320)
    this.gpsCanvas = document.createElement('canvas');
    this.gpsCanvas.width = 192;
    this.gpsCanvas.height = 320;
    this.gpsCtx = this.gpsCanvas.getContext('2d');
    this.gpsTex = track(new THREE.CanvasTexture(this.gpsCanvas));
    this.gpsTex.colorSpace = THREE.SRGBColorSpace;

    // Classic Bajaj Analog Speedometer Canvas (256×256)
    this.rickDialCanvas = document.createElement('canvas');
    this.rickDialCanvas.width = 256;
    this.rickDialCanvas.height = 256;
    this.rickDialCtx = this.rickDialCanvas.getContext('2d');
    this.rickDialTex = track(new THREE.CanvasTexture(this.rickDialCanvas));
    this.rickDialTex.colorSpace = THREE.SRGBColorSpace;
    const clusterMat = track(new THREE.MeshBasicMaterial({ map: this.clusterTex }));

    // Center infotainment CanvasTexture (256×128)
    this.infoCanvas = document.createElement('canvas');
    this.infoCanvas.width = 256;
    this.infoCanvas.height = 128;
    this.infoCtx = this.infoCanvas.getContext('2d');
    this.infoTex = track(new THREE.CanvasTexture(this.infoCanvas));
    this.infoTex.colorSpace = THREE.SRGBColorSpace;
    const infoMat = track(new THREE.MeshBasicMaterial({ map: this.infoTex }));

    // Live 3D Car Dashboard GPS Minimap CanvasTexture (256×160)
    this.carGpsCanvas = document.createElement('canvas');
    this.carGpsCanvas.width = 256;
    this.carGpsCanvas.height = 160;
    this.carGpsCtx = this.carGpsCanvas.getContext('2d');
    this.carGpsTex = track(new THREE.CanvasTexture(this.carGpsCanvas));
    this.carGpsTex.colorSpace = THREE.SRGBColorSpace;
    const carGpsMat = track(new THREE.MeshBasicMaterial({ map: this.carGpsTex }));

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

    const clusterScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.39, 0.14, 0.014)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, clusterMat, darkTrimMat],
    );
    clusterScreen.position.set(0, -0.24, -0.568);
    clusterScreen.rotation.x = -0.2;
    this.carGroup.add(clusterScreen);

    // Physical 3D recessed aluminum gauge bezels & sweeping indicator needles
    const bezelMat = track(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 }),
    );
    const capMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.28 }),
    );
    const rpmNeedleMat = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    const spdNeedleMat = track(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));

    const dialPositions: Array<[number, THREE.Group, THREE.Material]> = [
      [-0.1127, this.rpmNeedlePivot, rpmNeedleMat],
      [0.1127, this.speedNeedlePivot, spdNeedleMat],
    ];
    for (const [dx, needlePivot, nMat] of dialPositions) {
      const bezel = new THREE.Mesh(track(new THREE.TorusGeometry(0.052, 0.0036, 10, 28)), bezelMat);
      bezel.position.set(dx, -0.00875, 0.009);
      clusterScreen.add(bezel);

      needlePivot.position.set(dx, -0.00875, 0.011);
      const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.0028, 0.041, 0.0022)), nMat);
      blade.position.y = 0.0175;
      needlePivot.add(blade);

      const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 12)), capMat);
      cap.rotation.x = Math.PI / 2;
      needlePivot.add(cap);

      clusterScreen.add(needlePivot);
    }

    // Side center-console infotainment screen (right side)
    const infoBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.13, 0.02)), darkTrimMat);
    infoBezel.position.set(0.38, -0.25, -0.62);
    infoBezel.rotation.set(-0.14, -0.32, 0);
    this.carGroup.add(infoBezel);

    const infoScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.215, 0.105, 0.014)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, infoMat, darkTrimMat],
    );
    infoScreen.position.set(0.376, -0.25, -0.608);
    infoScreen.rotation.set(-0.14, -0.32, 0);
    this.carGroup.add(infoScreen);

    // Sleek Dash-Top 3D Live GPS Radar Display mounted directly above infotainment
    const carGpsBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.23, 0.132, 0.018)), darkTrimMat);
    carGpsBezel.position.set(0.34, -0.105, -0.62);
    carGpsBezel.rotation.set(-0.1, -0.3, 0);
    const carGpsScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.21, 0.114, 0.012)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, carGpsMat, darkTrimMat],
    );
    carGpsScreen.position.set(0.337, -0.105, -0.61);
    carGpsScreen.rotation.set(-0.1, -0.3, 0);
    this.carGroup.add(carGpsBezel, carGpsScreen);

    // Sculpted chrome-rimmed air vents flanking dash
    for (const vx of [-0.56, -0.36, 0.56]) {
      const vent = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.008, 8, 16)), chromeMat);
      vent.position.set(vx, -0.33, -0.51);
      const hole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12)), darkTrimMat);
      hole.rotation.x = Math.PI / 2;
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

    const sunStrip = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.085, 0.01)), visorTintMat);
    sunStrip.position.set(0, 0.34, -0.68);
    sunStrip.rotation.x = 0.42;
    this.carGroup.add(sunStrip);

    // Live Rearview mirror (horizontally mirrored UV) + gently swaying gold charm
    const mirrorStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6)), darkTrimMat);
    mirrorStem.position.set(0, 0.37, -0.64);
    const mirrorHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.072, 0.028)), darkTrimMat);
    mirrorHousing.position.set(0, 0.32, -0.63);
    const mirrorPlaneGeo = track(new THREE.BoxGeometry(0.26, 0.058, 0.01));
    const mUv = mirrorPlaneGeo.attributes.uv;
    for (let i = 0; i < mUv.count; i++) mUv.setX(i, 1 - mUv.getX(i));
    mUv.needsUpdate = true;
    const mirrorGlass = new THREE.Mesh(
      mirrorPlaneGeo,
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, this.liveMirrorMat, darkTrimMat],
    );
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
    const windshield = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.72, 0.012)), this.glassMat);
    windshield.position.set(0, 0.05, -0.82);
    windshield.rotation.x = 0.46;
    windshield.renderOrder = 4;
    this.carGroup.add(windshield);

    this.carRainPane = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.68, 0.008)), rainMat);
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
      const wmGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.075, 0.008)), mirrorMat);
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
      const sideGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.76, 0.62, 0.01)), this.glassMat);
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
    const rearGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.64, 0.01)), this.glassMat);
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
      const mRef = new THREE.Mesh(track(new THREE.CylinderGeometry(0.046, 0.046, 0.012, 14)), mirrorMat);
      mRef.rotation.x = Math.PI / 2;
      mRef.position.set(side * 0.34, 0.18, -0.018);
      this.bikeBarPivot.add(mStem, mPod, mRef);
    }
    // Live TFT bike gauge pod
    const bikePod = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.11, 0.03)), darkTrimMat);
    bikePod.position.set(0, 0.06, -0.08);
    bikePod.rotation.x = -0.45;
    const bikeScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.255, 0.092, 0.014)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, clusterMat, darkTrimMat],
    );
    bikeScreen.position.set(0, 0.068, -0.063);
    bikeScreen.rotation.x = -0.45;
    this.bikeBarPivot.add(bikePod, bikeScreen);
    this.bikeGroup.add(this.bikeBarPivot);

    // Sporty painted front fairing & low tinted windscreen + fuel tank hump
    const fairing = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.22, 0.42)), this.paintMat);
    fairing.position.set(0, -0.32, -0.88);
    fairing.rotation.x = -0.18;
    const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.28, 0.01)), this.glassMat);
    screen.position.set(0, -0.1, -0.86);
    screen.rotation.x = 0.65;
    const tank = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 16, 12)), this.paintMat);
    tank.scale.set(0.9, 0.55, 1.35);
    tank.position.set(0, -0.44, -0.42);
    this.bikeGroup.add(fairing, screen, tank);
    this.bikeHandL = makeHand(-1, this.bikeGroup);
    this.bikeHandR = makeHand(1, this.bikeGroup);

    // =========================================================================
    // 3. INDIAN AUTO-RICKSHAW COCKPIT ("METER DOWN: MUMBAI HEAVY DRIVER")
    // =========================================================================
    const rickYellowMat = track(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.32 }),
    );
    const rickTealDashMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b6e78, roughness: 0.56, metalness: 0.22 }),
    );
    const marigoldMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 }));
    const marigoldYelMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }));
    const steelMugMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.16 }));
    const zelvoMat = track(new THREE.MeshBasicMaterial({ map: this.zelvoTex }));
    const gpsMat = track(new THREE.MeshBasicMaterial({ map: this.gpsTex }));
    const rickDialMat = track(new THREE.MeshBasicMaterial({ map: this.rickDialTex }));

    // Teal-mint painted Bajaj cowl & front ledge
    const rickDash = new THREE.Mesh(track(new THREE.BoxGeometry(1.24, 0.26, 0.38)), rickTealDashMat);
    rickDash.position.set(0, -0.36, -0.78);
    const rickTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.26, 0.045, 0.4)), rickYellowMat);
    rickTrim.position.set(0, -0.22, -0.78);
    this.rickshawGroup.add(rickDash, rickTrim);

    // Center Round Analog Speedometer Pod + Red Needle Dial
    const dialBezel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.125, 0.04, 20)), darkTrimMat);
    dialBezel.rotation.x = Math.PI / 2 - 0.32;
    dialBezel.position.set(0, -0.21, -0.56);
    const dialFace = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.102, 0.102, 0.012, 20)),
      [darkTrimMat, rickDialMat, darkTrimMat],
    );
    dialFace.position.set(0, -0.203, -0.538);
    dialFace.rotation.x = Math.PI / 2 - 0.32;
    this.rickshawGroup.add(dialBezel, dialFace);

    // Left Side ZELVO Electronic Fare Meter (Red 7-segment LED Display)
    const zelvoHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.155, 0.055)), darkTrimMat);
    zelvoHousing.position.set(-0.34, -0.17, -0.62);
    zelvoHousing.rotation.set(-0.18, 0.18, 0);
    const zelvoScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.22, 0.138, 0.012)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, zelvoMat, darkTrimMat],
    );
    zelvoScreen.position.set(-0.335, -0.168, -0.591);
    zelvoScreen.rotation.set(-0.18, 0.18, 0);
    this.rickshawGroup.add(zelvoHousing, zelvoScreen);

    // Right Side SawaariGo Smartphone GPS Mount
    const phoneBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.21, 0.018)), darkTrimMat);
    phoneBody.position.set(0.28, -0.14, -0.6);
    phoneBody.rotation.set(-0.16, -0.18, 0);
    const phoneScreen = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.108, 0.185, 0.01)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, gpsMat, darkTrimMat],
    );
    phoneScreen.position.set(0.277, -0.14, -0.59);
    phoneScreen.rotation.set(-0.16, -0.18, 0);
    this.rickshawGroup.add(phoneBody, phoneScreen);

    // Brushed Steel Tea Tumbler / Thermos on far-right dashboard shelf
    const thermos = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.046, 0.14, 14)), steelMugMat);
    thermos.position.set(0.46, -0.16, -0.68);
    const thermosRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.05, 0.008, 6, 14)), darkTrimMat);
    thermosRim.rotation.x = Math.PI / 2;
    thermosRim.position.set(0.46, -0.09, -0.68);
    this.rickshawGroup.add(thermos, thermosRim);

    // Yellow-on-Black "MH 04 ZQ 4173" Permit Sticker & Hindi Decal Strip
    const permitCanvas = document.createElement('canvas');
    permitCanvas.width = 256;
    permitCanvas.height = 64;
    const pctx = permitCanvas.getContext('2d');
    if (pctx) {
      pctx.fillStyle = '#0f172a';
      pctx.fillRect(0, 0, 256, 64);
      pctx.strokeStyle = '#facc15';
      pctx.lineWidth = 4;
      pctx.strokeRect(3, 3, 250, 58);
      pctx.fillStyle = '#fde047';
      pctx.font = 'bold 26px monospace';
      pctx.textAlign = 'center';
      pctx.fillText('MH 04 ZQ 4173', 128, 30);
      pctx.fillStyle = '#f8fafc';
      pctx.font = 'bold 14px sans-serif';
      pctx.fillText('कृपया सही पैसे दें • धन्यवाद', 128, 52);
    }
    const permitTex = track(new THREE.CanvasTexture(permitCanvas));
    permitTex.colorSpace = THREE.SRGBColorSpace;
    const permitFaceMat = track(new THREE.MeshBasicMaterial({ map: permitTex }));
    const permitPlate = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.22, 0.06, 0.008)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, permitFaceMat, darkTrimMat],
    );
    permitPlate.position.set(-0.22, -0.29, -0.58);
    permitPlate.rotation.x = -0.28;
    this.rickshawGroup.add(permitPlate);

    // Chrome Handlebar with Rubber Grips
    this.rickBarPivot.position.set(0, -0.32, -0.46);
    const rBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.68, 10)), chromeMat);
    rBar.rotation.z = Math.PI / 2;
    this.rickBarPivot.add(rBar);
    for (const side of [-1, 1] as const) {
      const rg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.15, 10)), rubberMat);
      rg.rotation.z = Math.PI / 2;
      rg.position.x = side * 0.27;
      const bLev = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.012, 0.015)), chromeMat);
      bLev.position.set(side * 0.2, -0.01, -0.04);
      bLev.rotation.y = side * -0.18;
      this.rickBarPivot.add(rg, bLev);
    }
    this.rickshawGroup.add(this.rickBarPivot);

    // Dual Chrome Convex Side-View Mirrors & Canopy Pillars + Overhead Marigold Toran Garlands
    for (const side of [-1, 1] as const) {
      const rp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.032, 0.74, 8)), rickYellowMat);
      rp.position.set(side * 0.57, 0.1, -0.82);
      rp.rotation.x = 0.22;
      this.rickshawGroup.add(rp);

      // Exterior Stalk Mirror framing the street lane
      const mArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6)), chromeMat);
      mArm.rotation.z = side * 1.15;
      mArm.position.set(side * 0.63, 0.06, -0.78);
      const mBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.15, 0.025)), chromeMat);
      mBox.position.set(side * 0.7, 0.08, -0.76);
      mBox.rotation.y = side * -0.28;
      const mFaceGeo = track(new THREE.BoxGeometry(0.092, 0.132, 0.01));
      const mfUv = mFaceGeo.attributes.uv;
      for (let i = 0; i < mfUv.count; i++) mfUv.setX(i, 1 - mfUv.getX(i));
      mfUv.needsUpdate = true;
      const mFace = new THREE.Mesh(
        mFaceGeo,
        [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, this.liveMirrorMat, darkTrimMat],
      );
      mFace.position.set(side * 0.696, 0.08, -0.746);
      mFace.rotation.y = side * -0.28;
      this.rickshawGroup.add(mArm, mBox, mFace);
    }

    const rTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.24, 0.085, 0.2)), darkTrimMat);
    rTop.position.set(0, 0.43, -0.74);
    const rTopStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 0.04, 0.21)), rickYellowMat);
    rTopStripe.position.set(0, 0.39, -0.74);
    this.rickshawGroup.add(rTop, rTopStripe);

    // Chutta / Loose-Coin Tray on left-center dashboard shelf
    const coinTray = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.022, 0.085)), darkTrimMat);
    coinTray.position.set(-0.16, -0.205, -0.68);
    const coinMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.22 }));
    for (let c = 0; c < 4; c++) {
      const coin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 10)), coinMat);
      coin.position.set(-0.18 + (c % 2) * 0.032, -0.191, -0.695 + Math.floor(c / 2) * 0.028);
      this.rickshawGroup.add(coin);
    }
    this.rickshawGroup.add(coinTray);

    // Swaying Marigold Flower Garlands (Genda Phool) & Mango Leaves attached cleanly to top frame
    const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 }));
    this.garlandPivot.position.set(0, 0.365, -0.72);
    for (let i = -5; i <= 5; i++) {
      const fx = i * 0.095;
      const archY = -0.045 - Math.cos((i / 5.5) * (Math.PI / 2)) * 0.055;
      const puff = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.026, 8, 8)),
        Math.abs(i) % 2 === 0 ? marigoldMat : marigoldYelMat,
      );
      puff.position.set(fx, archY, 0);
      this.garlandPivot.add(puff);
      if (Math.abs(i) % 2 === 1) {
        const leaf = new THREE.Mesh(track(new THREE.ConeGeometry(0.018, 0.068, 4)), leafMat);
        leaf.rotation.x = Math.PI;
        leaf.position.set(fx, archY - 0.042, 0.004);
        this.garlandPivot.add(leaf);
      }
    }
    this.rickshawGroup.add(this.garlandPivot);

    // Swaying Nimbu-Mirchi (Lemon + 5 Green Chilies) hanging solidly from right canopy bar
    this.nimbuMirchiPivot.position.set(-0.42, 0.36, -0.71);
    const thread = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.14, 4)), darkTrimMat);
    thread.position.y = -0.07;
    const lemon = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.021, 8, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.55 })),
    );
    lemon.position.y = -0.135;
    this.nimbuMirchiPivot.add(thread, lemon);
    const chiliMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }));
    for (let ch = 0; ch < 5; ch++) {
      const chili = new THREE.Mesh(track(new THREE.ConeGeometry(0.006, 0.042, 5)), chiliMat);
      chili.position.set((ch % 2 === 0 ? -1 : 1) * 0.006, -0.032 - ch * 0.02, 0.005);
      chili.rotation.z = (ch % 2 === 0 ? 1 : -1) * 0.52;
      this.nimbuMirchiPivot.add(chili);
    }
    this.rickshawGroup.add(this.nimbuMirchiPivot);

    const rGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.62, 0.01)), this.glassMat);
    rGlass.position.set(0, 0.1, -0.84);
    rGlass.rotation.x = 0.22;
    this.rickshawGroup.add(rGlass);

    this.rickRainPane = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.58, 0.008)), rainMat);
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

    // Classic silver wristwatch on left wrist & silver kada bangle on right wrist
    const watchBand = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.008, 6, 14)), chromeMat);
    watchBand.position.set(0, -0.01, 0.042);
    const watchDial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 12)), chromeMat);
    watchDial.position.set(0, 0.035, 0.042);
    this.rickHandL.wrist.add(watchBand, watchDial);
    const kada = new THREE.Mesh(track(new THREE.TorusGeometry(0.037, 0.006, 6, 14)), chromeMat);
    kada.position.set(0, -0.01, 0.042);
    this.rickHandR.wrist.add(kada);

    // =========================================================================
    // 4. AIRCRAFT / HELICOPTER / SUBMARINE COCKPIT
    // =========================================================================
    const glare = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.2, 0.52)), darkTrimMat);
    glare.position.set(0, -0.35, -0.82);
    const avScr = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.56, 0.18, 0.016)),
      [darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, clusterMat, darkTrimMat],
    );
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
    ctx.fillText('BHARAT SYNC', 12, 18);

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

  private drawRickshawInstruments(input: CockpitUpdateInput): void {
    // 1. ZELVO Electronic Fare Meter (Red 7-Segment LEDs)
    const zctx = this.zelvoCtx;
    if (zctx) {
      zctx.fillStyle = '#090d16';
      zctx.fillRect(0, 0, 256, 160);
      zctx.fillStyle = '#e2e8f0';
      zctx.font = 'bold 15px sans-serif';
      zctx.textAlign = 'left';
      zctx.fillText('ZELVO', 14, 22);
      zctx.fillStyle = '#94a3b8';
      zctx.font = 'bold 11px sans-serif';
      zctx.fillText('ELECTRONIC FARE METER', 78, 22);

      // LED Window
      zctx.fillStyle = '#190608';
      zctx.fillRect(14, 34, 228, 62);
      zctx.fillStyle = '#ff2a3c';
      zctx.font = 'bold 46px monospace';
      zctx.textAlign = 'right';
      const fareStr = (input.meterFareRs ?? 63.4).toFixed(2);
      zctx.fillText(fareStr, 232, 80);

      zctx.fillStyle = '#f97316';
      zctx.font = 'bold 18px monospace';
      zctx.textAlign = 'left';
      zctx.fillText(`KM ${(input.meterTripKm ?? 3.7).toFixed(1)}`, 16, 120);
      zctx.fillText('WAIT 00', 132, 120);

      zctx.fillStyle = input.meterHired !== false ? '#ef4444' : '#334155';
      zctx.fillRect(14, 132, 68, 20);
      zctx.fillStyle = '#ffffff';
      zctx.font = 'bold 12px sans-serif';
      zctx.textAlign = 'center';
      zctx.fillText('HIRED', 48, 146);

      zctx.fillStyle = '#1e293b';
      zctx.fillRect(92, 132, 68, 20);
      zctx.fillStyle = '#cbd5e1';
      zctx.fillText('STOP', 126, 146);
      this.zelvoTex.needsUpdate = true;
    }

    // 2. SawaariGo Smartphone GPS Screen
    const gctx = this.gpsCtx;
    if (gctx) {
      gctx.fillStyle = '#f8fafc';
      gctx.fillRect(0, 0, 192, 320);
      gctx.fillStyle = '#0f172a';
      gctx.fillRect(0, 0, 192, 36);
      gctx.fillStyle = '#38bdf8';
      gctx.font = 'bold 15px sans-serif';
      gctx.textAlign = 'center';
      gctx.fillText('SawaariGo GPS', 96, 23);

      // Top dark blue turn banner
      gctx.fillStyle = '#0284c7';
      gctx.fillRect(10, 44, 172, 68);
      gctx.fillStyle = '#ffffff';
      gctx.font = 'bold 30px monospace';
      gctx.fillText(`${input.gpsDistM ?? 260} m`, 96, 80);
      gctx.font = 'bold 13px sans-serif';
      gctx.fillText('Seedha Chalo', 96, 102);

      // Map Canvas & Cyan Route Line
      gctx.fillStyle = '#e2e8f0';
      gctx.fillRect(10, 120, 172, 144);
      gctx.strokeStyle = '#cbd5e1';
      gctx.lineWidth = 10;
      gctx.beginPath();
      gctx.moveTo(40, 260);
      gctx.lineTo(150, 130);
      gctx.stroke();
      gctx.strokeStyle = '#2563eb';
      gctx.lineWidth = 12;
      gctx.beginPath();
      gctx.moveTo(96, 260);
      gctx.lineTo(96, 154);
      gctx.lineTo(126, 132);
      gctx.stroke();

      // Player triangle icon
      gctx.fillStyle = '#0f172a';
      gctx.beginPath();
      gctx.moveTo(96, 224);
      gctx.lineTo(84, 246);
      gctx.lineTo(108, 246);
      gctx.closePath();
      gctx.fill();

      // Bottom Destination & ETA Pill
      gctx.fillStyle = '#0f172a';
      gctx.fillRect(10, 272, 172, 40);
      gctx.fillStyle = input.empScrambled ? '#f43f5e' : '#22c55e';
      gctx.font = 'bold 15px sans-serif';
      gctx.textAlign = 'left';
      gctx.fillText(input.empScrambled ? 'EMP LOST' : `${input.gpsEtaMin ?? 4} min`, 18, 297);
      gctx.fillStyle = '#fde68a';
      gctx.font = 'bold 12px sans-serif';
      gctx.textAlign = 'right';
      gctx.fillText((input.gpsDestName ?? 'Thane Stn').slice(0, 14), 174, 297);
      this.gpsTex.needsUpdate = true;
    }

    // 3. Round Bajaj Analog Speedometer Dial
    const rctx = this.rickDialCtx;
    if (rctx) {
      rctx.fillStyle = '#0b101b';
      rctx.fillRect(0, 0, 256, 256);
      rctx.strokeStyle = '#64748b';
      rctx.lineWidth = 10;
      rctx.beginPath();
      rctx.arc(128, 128, 118, 0, Math.PI * 2);
      rctx.stroke();

      // Tick marks 0..80 km/h
      for (let s = 0; s <= 80; s += 10) {
        const a = Math.PI * 0.78 + (s / 80) * Math.PI * 1.44;
        rctx.strokeStyle = s >= 60 ? '#ef4444' : '#f8fafc';
        rctx.lineWidth = 3;
        rctx.beginPath();
        rctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
        rctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
        rctx.stroke();
        rctx.fillStyle = '#e2e8f0';
        rctx.font = 'bold 16px sans-serif';
        rctx.textAlign = 'center';
        rctx.textBaseline = 'middle';
        rctx.fillText(String(s), 128 + Math.cos(a) * 68, 128 + Math.sin(a) * 68);
      }

      // Odometer box
      rctx.fillStyle = '#1e293b';
      rctx.fillRect(88, 152, 80, 24);
      rctx.fillStyle = '#f8fafc';
      rctx.font = 'bold 14px monospace';
      rctx.fillText('48213', 128, 165);

      // Sweeping Red Speed Needle
      const frac = Math.min(1, Math.abs(input.speedKmh) / 80);
      const na = Math.PI * 0.78 + frac * Math.PI * 1.44;
      rctx.strokeStyle = '#ef4444';
      rctx.lineWidth = 5;
      rctx.beginPath();
      rctx.moveTo(128, 128);
      rctx.lineTo(128 + Math.cos(na) * 92, 128 + Math.sin(na) * 92);
      rctx.stroke();
      rctx.fillStyle = '#94a3b8';
      rctx.beginPath();
      rctx.arc(128, 128, 12, 0, Math.PI * 2);
      rctx.fill();
      this.rickDialTex.needsUpdate = true;
    }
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
    if (isSoftwareGl || !this.root.visible || (this.activeArchetype !== 'car' && this.activeArchetype !== 'rickshaw')) return;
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
    const rickVib = this.activeArchetype === 'rickshaw' ? Math.sin(input.elapsed * 42) * 0.0018 * (0.4 + input.rpm * 0.9) : 0;
    const roadBob = Math.sin(input.elapsed * (11 + speedNorm * 14)) * 0.0038 * speedNorm + rickVib + (input.bumpOffsetY ?? 0);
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
      this.placeArm(this.rickHandL, -0.27 * c, -0.31, -0.46 + 0.27 * s, -0.22, -0.54, -0.1, 0.14, -0.42);
      this.placeArm(this.rickHandR, 0.27 * c, -0.31, -0.46 - 0.27 * s, 0.22, -0.54, -0.1, -0.14, -0.42 + throttleTwist);
    }

    // Gentle rearview charm, marigold toran garland & nimbu-mirchi sway
    this.smoothCharm += (this.smoothSteer * 0.55 - this.smoothCharm) * (1 - Math.exp(-5 * dt));
    this.charmPivot.rotation.z = this.smoothCharm + Math.sin(input.elapsed * 2.4) * 0.04;
    this.garlandPivot.rotation.z = this.smoothCharm * 0.45 + Math.sin(input.elapsed * 3.1) * 0.03;
    this.nimbuMirchiPivot.rotation.z = this.smoothCharm * 0.72 + Math.sin(input.elapsed * 3.6 + 0.8) * 0.065;
    this.nimbuMirchiPivot.rotation.x = THREE.MathUtils.clamp(-input.accelG * 0.08, -0.25, 0.25);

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

    // Smooth physical 3D gauge needles sweeping 240 deg arc (clockwise from +2.1 to -2.1 rad)
    const needleDamp = 1 - Math.exp(-14 * Math.min(0.05, dt));
    const targetRpm = Math.max(0.04, Math.min(1, input.rpm));
    const targetSpd = Math.min(1, Math.abs(input.speedKmh) / 280);
    this.smoothRpmNeedle += (targetRpm - this.smoothRpmNeedle) * needleDamp;
    this.smoothSpeedNeedle += (targetSpd - this.smoothSpeedNeedle) * needleDamp;
    this.rpmNeedlePivot.rotation.z = THREE.MathUtils.lerp(2.15, -2.15, this.smoothRpmNeedle);
    this.speedNeedlePivot.rotation.z = THREE.MathUtils.lerp(2.15, -2.15, this.smoothSpeedNeedle);

    // Throttle live gauge canvas redraws (~16 Hz -> crisp & ultra-fast on mobile)
    if (input.elapsed - this.lastClusterAt >= 0.06 || this.lastClusterAt < 0) {
      this.lastClusterAt = input.elapsed;
      this.drawCluster(input);
    }
    if (this.activeArchetype === 'car' && (input.elapsed - this.lastCarGpsAt >= 0.07 || this.lastCarGpsAt < 0)) {
      this.lastCarGpsAt = input.elapsed;
      this.drawCarGps(input);
    }
    if (this.activeArchetype === 'rickshaw' && (input.elapsed - this.lastZelvoAt >= 0.08 || this.lastZelvoAt < 0)) {
      this.lastZelvoAt = input.elapsed;
      this.drawRickshawInstruments(input);
    }
    const infoKey = `${input.radioLabel}|${input.districtLabel}`;
    if (infoKey !== this.lastInfoKey) {
      this.lastInfoKey = infoKey;
      this.drawInfotainment(input.radioLabel, input.districtLabel);
    }
  }

  private drawCarGps(input: CockpitUpdateInput): void {
    const ctx = this.carGpsCtx;
    if (!ctx) return;
    const W = 256;
    const H = 160;
    ctx.fillStyle = '#040a14';
    ctx.fillRect(0, 0, W, H);

    if (input.empScrambled) {
      for (let y = 0; y < H; y += 8) {
        ctx.fillStyle = (y + Math.floor(input.elapsed * 45)) % 16 === 0 ? 'rgba(244,63,94,0.34)' : 'rgba(34,211,238,0.14)';
        ctx.fillRect(0, y, W, 3);
      }
      ctx.fillStyle = '#fb7185';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EMP JAMMED', W / 2, H / 2 - 4);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '12px monospace';
      ctx.fillText('NAV SIGNAL OFFLINE', W / 2, H / 2 + 18);
      this.carGpsTex.needsUpdate = true;
      return;
    }

    // Subtle city block radar grid rotated by vehicle heading
    const cx = 80;
    const cy = 84;
    ctx.save();
    ctx.beginPath();
    ctx.rect(8, 28, 144, 122);
    ctx.clip();
    ctx.strokeStyle = 'rgba(34,211,238,0.14)';
    ctx.lineWidth = 1;
    for (let x = 16; x < 150; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.lineTo(x, 150);
      ctx.stroke();
    }
    for (let y = 34; y < 150; y += 22) {
      ctx.beginPath();
      ctx.moveTo(8, y);
      ctx.lineTo(152, y);
      ctx.stroke();
    }

    // Relative target vector transformed into local car frame
    const dx = input.gpsTargetDx ?? 0;
    const dz = input.gpsTargetDz ?? -120;
    const cosH = Math.cos(input.vehicleHeading);
    const sinH = Math.sin(input.vehicleHeading);
    const localFwd = dx * sinH + dz * cosH;
    const localRight = dx * cosH - dz * sinH;
    const rawDist = Math.hypot(localFwd, localRight);
    const mapScale = rawDist > 1 ? Math.min(54, Math.max(18, rawDist * 0.28)) / rawDist : 0;
    const tx = cx + localRight * mapScale;
    const ty = cy - localFwd * mapScale;

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Player triangle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx - 6, cy + 6);
    ctx.lineTo(cx + 6, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Header bar + right telemetry panel
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BHARAT NAV 3D', 10, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(input.districtLabel.slice(0, 11).toUpperCase(), W - 10, 16);

    const distVal = input.gpsDistM ?? Math.round(rawDist);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${distVal}m`, 162, 64);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`ETA ${input.gpsEtaMin ?? Math.max(1, Math.round(distVal / 260))}m`, 162, 88);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText((input.gpsDestName ?? 'ROUTE LOCK').slice(0, 12), 162, 112);

    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.fillText(`${Math.round(input.speedKmh)} KM/H`, 162, 138);

    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);
    this.carGpsTex.needsUpdate = true;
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
