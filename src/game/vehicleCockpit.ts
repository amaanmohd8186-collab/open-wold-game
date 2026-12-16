import * as THREE from 'three';
import { TurnSignalMode, VehicleKind } from './types';

export type CockpitArchetype = 'car' | 'bike' | 'rickshaw' | 'aircraft';

export interface CockpitUpdateInput {
  dt: number;
  elapsed: number;
  visible: boolean;
  camera: THREE.PerspectiveCamera;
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
}

const BIKE_KINDS = new Set<VehicleKind>(['bike', 'superbike', 'bullet_350', 'pizza_boy', 'bmx', 'quad_bike', 'jetski']);
const AIR_KINDS = new Set<VehicleKind>(['helicopter', 'seaplane', 'fighter_jet', 'submarine']);

function pickArchetype(kind: VehicleKind): CockpitArchetype {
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
  private readonly rickshawGroup = new THREE.Group();
  private readonly aircraftGroup = new THREE.Group();

  private readonly carWheelPivot = new THREE.Group();
  private readonly bikeBarPivot = new THREE.Group();
  private readonly rickBarPivot = new THREE.Group();
  private readonly charmPivot = new THREE.Group();
  private readonly leftWiperPivot = new THREE.Group();
  private readonly rightWiperPivot = new THREE.Group();
  private readonly rickWiperPivot = new THREE.Group();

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

    // Rearview mirror + gently swaying gold charm
    const mirrorStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6)), darkTrimMat);
    mirrorStem.position.set(0, 0.37, -0.64);
    const mirrorHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.062, 0.028)), darkTrimMat);
    mirrorHousing.position.set(0, 0.32, -0.63);
    const mirrorGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(0.22, 0.048)), mirrorMat);
    mirrorGlass.position.set(0, 0.32, -0.614);
    this.carGroup.add(mirrorStem, mirrorHousing, mirrorGlass);

    this.charmPivot.position.set(0, 0.29, -0.63);
    const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.06, 4)), chromeMat);
    cord.position.y = -0.03;
    const charm = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.018, 0)), goldMat);
    charm.position.y = -0.065;
    this.charmPivot.add(cord, charm);
    this.carGroup.add(this.charmPivot);

    // Subtle tinted curved windshield glass pane
    const windshield = new THREE.Mesh(track(new THREE.PlaneGeometry(1.6, 0.72)), this.glassMat);
    windshield.position.set(0, 0.05, -0.82);
    windshield.rotation.x = 0.46;
    windshield.renderOrder = 4;
    this.carGroup.add(windshield);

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

    this.rickWiperPivot.position.set(0, -0.2, -0.89);
    const rwBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.36, 0.014)), rubberMat);
    rwBlade.position.y = 0.18;
    this.rickWiperPivot.add(rwBlade);
    this.rickshawGroup.add(this.rickWiperPivot);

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

    this.shakePivot.add(this.carGroup, this.bikeGroup, this.rickshawGroup, this.aircraftGroup);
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

  public update(input: CockpitUpdateInput): void {
    this.root.visible = input.visible;
    if (!input.visible) return;

    const dt = Math.min(0.05, Math.max(0.001, input.dt));
    this.activeArchetype = pickArchetype(input.kind);
    this.carGroup.visible = this.activeArchetype === 'car';
    this.bikeGroup.visible = this.activeArchetype === 'bike';
    this.rickshawGroup.visible = this.activeArchetype === 'rickshaw';
    this.aircraftGroup.visible = this.activeArchetype === 'aircraft';

    // Sync hood & fairing color to actual vehicle paint
    this.paintMat.color.setHex(input.paintHex);
    this.ambientStripMat.opacity = input.isNightOrDusk ? 0.92 : 0.28;
    this.glassMat.opacity = input.isRaining ? 0.095 : 0.045;

    // Anchor cleanly to active camera position & orientation
    this.root.position.copy(input.camera.position);
    this.root.quaternion.copy(input.camera.quaternion);

    // Smooth steering wheel / handlebar rotation & bike banking feel
    const steerBlend = 1 - Math.exp(-14 * dt);
    this.smoothSteer += (input.steerAngle - this.smoothSteer) * steerBlend;
    this.carWheelPivot.rotation.z = this.smoothSteer * 2.85;
    this.bikeBarPivot.rotation.y = this.smoothSteer * 0.72;
    this.rickBarPivot.rotation.y = this.smoothSteer * 0.78;

    // Subtle suspension road vibration, accel pitch & turning lean
    const speedNorm = Math.min(1, Math.abs(input.speedKmh) / 140);
    const roadBob = Math.sin(input.elapsed * (11 + speedNorm * 14)) * 0.0038 * speedNorm;
    const targetPitch = THREE.MathUtils.clamp(-input.accelG * 0.022, -0.032, 0.032);
    const targetRoll =
      this.activeArchetype === 'bike'
        ? -this.smoothSteer * 0.16 * speedNorm
        : -this.smoothSteer * 0.028 * speedNorm;
    const feelBlend = 1 - Math.exp(-8 * dt);
    this.smoothPitch += (targetPitch - this.smoothPitch) * feelBlend;
    this.smoothRoll += (targetRoll - this.smoothRoll) * feelBlend;
    this.shakePivot.position.set(0, roadBob, 0);
    this.shakePivot.rotation.set(this.smoothPitch, 0, this.smoothRoll);

    // Gentle rearview charm sway
    this.smoothCharm += (this.smoothSteer * 0.55 - this.smoothCharm) * (1 - Math.exp(-5 * dt));
    this.charmPivot.rotation.z = this.smoothCharm + Math.sin(input.elapsed * 2.4) * 0.04;

    // Sweeping windshield wipers in rain/storm
    if (input.isRaining) {
      this.wiperPhase += dt * (input.isStorm ? 6.2 : 3.8);
      const sweep = 0.08 + (Math.sin(this.wiperPhase) * 0.5 + 0.5) * 1.48;
      this.leftWiperPivot.rotation.z = sweep;
      this.rightWiperPivot.rotation.z = sweep;
      this.rickWiperPivot.rotation.z = Math.sin(this.wiperPhase) * 0.95;
    } else {
      const parkBlend = 1 - Math.exp(-7 * dt);
      this.leftWiperPivot.rotation.z += (0.08 - this.leftWiperPivot.rotation.z) * parkBlend;
      this.rightWiperPivot.rotation.z += (0.08 - this.rightWiperPivot.rotation.z) * parkBlend;
      this.rickWiperPivot.rotation.z *= 1 - parkBlend;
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
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.root.removeFromParent();
  }
}
