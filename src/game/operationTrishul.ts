import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import type { ProceduralTextureSet } from './textures';
import type { HudSnapshot, OutfitId, StateBiomeId } from './types';
import { MONUMENT_ANCHORS } from './indiaGeographyRegistry';

export interface TrishulCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label: string;
}

export interface ProtectedZoneDef {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  kind: 'monument' | 'base';
  scope: 'main' | StateBiomeId;
}

export interface TrishulUpdateInput {
  dt: number;
  elapsed: number;
  isMainCity: boolean;
  isIndoors: boolean;
  activeBiome: StateBiomeId;
  playerX: number;
  playerY: number;
  playerZ: number;
  activeOutfit: OutfitId;
  wantedStars: number;
  isOutcomeActive: boolean;
  getSurfaceHeight: (x: number, z: number) => number;
  onTriggerRedAlert: (zoneName: string, reason: 'shot' | 'trespass') => void;
  onCountdownWarn: (zoneName: string, secondsLeft: number) => void;
  onDamagePlayer: (amount: number, sourceX: number, sourceZ: number) => void;
  onSirenPulse: () => void;
}

interface EmberParticle {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
  baseX: number;
  baseZ: number;
}

interface DustPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
}

interface ShockwaveFx {
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  ball: THREE.Mesh;
  ballMat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  life: number;
  maxScale: number;
}

interface BulletTracer {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  life: number;
}

interface NsgCommando {
  rig: CharacterRig;
  rope: THREE.Mesh;
  active: boolean;
  phase: 'rappel' | 'combat';
  x: number;
  y: number;
  z: number;
  targetY: number;
  dropX: number;
  dropZ: number;
  heading: number;
  fireCooldown: number;
  strafeSign: number;
  flankAngle: number;
  rappelSpeed: number;
}

interface HonourGuard {
  rig: CharacterRig;
  baseYaw: number;
  phase: number;
}

export const AMAR_JAWAN_POS = { x: MONUMENT_ANCHORS.indiaGate.x, z: MONUMENT_ANCHORS.indiaGate.z + 5.5 };
export const ARMY_CANTT_POS = { x: -86, z: -74 };

const PROTECTED_ZONES: ProtectedZoneDef[] = [
  { id: 'india_gate', name: 'India Gate · Amar Jawan Jyoti', x: MONUMENT_ANCHORS.indiaGate.x, z: MONUMENT_ANCHORS.indiaGate.z + 2, radius: 19, kind: 'monument', scope: 'main' },
  { id: 'taj_mahal', name: 'Taj Mahal Heritage Zone', x: MONUMENT_ANCHORS.tajMahal.x, z: MONUMENT_ANCHORS.tajMahal.z, radius: 26, kind: 'monument', scope: 'main' },
  { id: 'gateway_india', name: 'Gateway of India', x: MONUMENT_ANCHORS.gatewayOfIndia.x, z: MONUMENT_ANCHORS.gatewayOfIndia.z, radius: 19, kind: 'monument', scope: 'main' },
  { id: 'golden_temple', name: 'Golden Temple Sanctum', x: MONUMENT_ANCHORS.goldenTemple.x, z: MONUMENT_ANCHORS.goldenTemple.z, radius: 22, kind: 'monument', scope: 'main' },
  { id: 'kedarnath', name: 'Kedarnath Temple Sanctum', x: MONUMENT_ANCHORS.kedarnath.x, z: MONUMENT_ANCHORS.kedarnath.z, radius: 18, kind: 'monument', scope: 'main' },
  { id: 'army_cantt', name: 'Trishul Army Cantt', x: ARMY_CANTT_POS.x, z: ARMY_CANTT_POS.z, radius: 21, kind: 'base', scope: 'main' },
  { id: 'area_69', name: 'Restricted Defence Sector 69', x: -222, z: 20, radius: 44, kind: 'base', scope: 'main' },
  { id: 'ladakh_base', name: 'Ladakh Indian Army Base', x: 196, z: -22, radius: 24, kind: 'base', scope: 'ladakh' },
];

export function getHonourTitle(honour: number): string {
  if (honour >= 65) return 'Param Veer';
  if (honour >= 20) return 'Desh Rakhwala';
  if (honour > -20) return 'Grey Operative';
  if (honour > -65) return 'Rogue Outlaw';
  return 'Shadow Don';
}

function makeSignTexture(
  line1: string,
  line2: string,
  bgHex: string,
  borderHex: string,
  textHex: string,
  subHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = textHex;
    ctx.font = 'bold 38px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line1, canvas.width / 2, 58);
    ctx.fillStyle = subHex;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(line2, canvas.width / 2, 112);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeTirangaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 168;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FF9933';
    ctx.fillRect(0, 0, 256, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 56, 256, 56);
    ctx.fillStyle = '#138808';
    ctx.fillRect(0, 112, 256, 56);
    // Ashoka Chakra (24 spokes)
    const cx = 128;
    const cy = 84;
    const r = 21;
    ctx.strokeStyle = '#000080';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = '#000080';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const _tmpStart = new THREE.Vector3();
const _tmpEnd = new THREE.Vector3();
const _tmpMid = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);

export class OperationTrishulSystem {
  private readonly mainRoot = new THREE.Group();
  private readonly fxRoot = new THREE.Group();
  private readonly colliders: TrishulCollider[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];

  // Amar Jawan Jyoti
  private readonly jyotiFlameOuter: THREE.Mesh;
  private readonly jyotiFlameInner: THREE.Mesh;
  private readonly saluteRing: THREE.Mesh;
  private readonly saluteRingMat: THREE.MeshBasicMaterial;
  private readonly embers: EmberParticle[] = [];
  private readonly guards: HonourGuard[] = [];
  private guardSaluteTimer = 0;
  private flameFlareTimer = 0;
  private saluteCooldown = 0;

  // Army Cantt animated parts
  private readonly radarDish: THREE.Group;
  private readonly canttFlagGeo: THREE.BoxGeometry;
  private readonly canttFlagBaseZ: Float32Array;
  private readonly canttBeaconRedMat: THREE.MeshBasicMaterial;
  private readonly canttBeaconAmberMat: THREE.MeshBasicMaterial;

  // Viral RED ALERT state & response units
  private redAlertActive = false;
  private redAlertZone = '';
  private redAlertReason: 'shot' | 'trespass' = 'shot';
  private trespassZone: ProtectedZoneDef | null = null;
  private trespassTimer = 0;
  private lastWarnedSecond = 0;
  private sirenTimer = 0;
  private redAlertGraceTimer = 0;

  // 3D Gunship Chopper silhouette
  private readonly gunshipGroup = new THREE.Group();
  private readonly gunshipMainRotor = new THREE.Group();
  private readonly gunshipTailRotor = new THREE.Group();
  private readonly gunshipBeaconMat: THREE.MeshBasicMaterial;
  private gunshipAngle = 0;
  private gunshipX = 0;
  private gunshipY = 24;
  private gunshipZ = 0;

  // 3 NSG Black Cat commandos
  private readonly commandos: NsgCommando[] = [];

  // Armored olive-green Army Assault SUV
  private readonly suvGroup = new THREE.Group();
  private readonly suvWheels: THREE.Mesh[] = [];
  private readonly suvBeaconRedMat: THREE.MeshBasicMaterial;
  private readonly suvBeaconAmberMat: THREE.MeshBasicMaterial;
  private suvActive = false;
  private suvX = 0;
  private suvY = 0;
  private suvZ = 0;
  private suvHeading = 0;
  private suvFireCooldown = 1.6;

  // Pooled VFX
  private readonly shockwaves: ShockwaveFx[] = [];
  private readonly tracers: BulletTracer[] = [];
  private readonly dustPuffs: DustPuff[] = [];

  constructor(
    mainWorldGroup: THREE.Object3D,
    scene: THREE.Object3D,
    textures: ProceduralTextureSet,
  ) {
    this.mainRoot.name = 'operation_trishul_main';
    this.fxRoot.name = 'operation_trishul_fx';
    mainWorldGroup.add(this.mainRoot);
    scene.add(this.fxRoot);

    // 1. Amar Jawan Jyoti Memorial Enhancement at (0, 0, -16.5)
    const memorial = this.buildAmarJawanJyoti(textures);
    this.jyotiFlameOuter = memorial.flameOuter;
    this.jyotiFlameInner = memorial.flameInner;
    this.saluteRing = memorial.saluteRing;
    this.saluteRingMat = memorial.saluteRingMat;

    // 2. Main City Trishul Army Cantt at (-86, 0, -74)
    const cantt = this.buildArmyCantt(textures);
    this.radarDish = cantt.radarDish;
    this.canttFlagGeo = cantt.flagGeo;
    this.canttFlagBaseZ = cantt.flagBaseZ;
    this.canttBeaconRedMat = cantt.beaconRedMat;
    this.canttBeaconAmberMat = cantt.beaconAmberMat;

    // 3. Red Alert Gunship, NSG Commandos & Armored Army SUV (in global scene so they also work in Ladakh!)
    this.gunshipBeaconMat = this.buildGunship();
    this.buildNsgCommandos(textures);
    const suvMats = this.buildArmySuv();
    this.suvBeaconRedMat = suvMats.redMat;
    this.suvBeaconAmberMat = suvMats.amberMat;

    // 4. Pooled Shockwaves, Tracers & Landing Dust
    this.initPools();
  }

  private buildAmarJawanJyoti(textures: ProceduralTextureSet) {
    const g = new THREE.Group();
    g.position.set(AMAR_JAWAN_POS.x, 0, AMAR_JAWAN_POS.z);
    this.mainRoot.add(g);

    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd6a674, roughness: 0.78 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.34, metalness: 0.18 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.82 });
    const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.35, metalness: 0.75 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3f4f2f, roughness: 0.52, metalness: 0.25 });

    // 3-tier stepped sandstone & black marble plinth
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.26, 4.2), sandstoneMat);
    step1.position.y = 0.13;
    step1.receiveShadow = true;
    g.add(step1);

    const step2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 3.0), sandstoneMat);
    step2.position.y = 0.4;
    step2.receiveShadow = true;
    g.add(step2);

    const cenotaph = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.78, 1.45), marbleMat);
    cenotaph.position.y = 0.93;
    cenotaph.castShadow = true;
    cenotaph.receiveShadow = true;
    g.add(cenotaph);

    // Golden plaque on front & back
    const plaqueTex = makeSignTexture(
      'AMAR JAWAN',
      'JAI HIND · SALUTE [E]',
      '#141210',
      '#d4af37',
      '#facc15',
      '#fef3c7',
    );
    this.ownedTextures.push(plaqueTex);
    const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.42, metalness: 0.3 });
    const plaqueF = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 0.04), plaqueMat);
    plaqueF.position.set(0, 0.93, 0.735);
    g.add(plaqueF);

    // Brass corner urns + marigold garlands ring accents
    const urnGeo = new THREE.CylinderGeometry(0.18, 0.12, 0.46, 8);
    const bowlGeo = new THREE.CylinderGeometry(0.24, 0.14, 0.14, 8);
    const miniFlameMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });
    const miniFlameGeo = new THREE.ConeGeometry(0.085, 0.26, 6);
    const corners: Array<[number, number]> = [
      [-1.55, -1.15],
      [1.55, -1.15],
      [-1.55, 1.15],
      [1.55, 1.15],
    ];
    for (const [cx, cz] of corners) {
      const urn = new THREE.Mesh(urnGeo, brassMat);
      urn.position.set(cx, 0.77, cz);
      g.add(urn);
      const bowl = new THREE.Mesh(bowlGeo, brassMat);
      bowl.position.set(cx, 1.02, cz);
      g.add(bowl);
      const mf = new THREE.Mesh(miniFlameGeo, miniFlameMat);
      mf.position.set(cx, 1.2, cz);
      g.add(mf);
    }

    // Reversed ceremonial rifle & soldier helmet perched atop cenotaph
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.25, 8), gunmetalMat);
    barrel.position.set(0, 1.94, 0);
    g.add(barrel);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.22), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 }));
    stock.position.set(0, 2.48, 0);
    g.add(stock);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), helmetMat);
    helmet.position.set(0, 2.66, 0);
    g.add(helmet);

    // Central eternal flame brazier in front of rifle
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.22, 10), brassMat);
    brazier.position.set(0, 1.43, 0.44);
    g.add(brazier);

    const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
    const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.68, 8), flameOuterMat);
    flameOuter.position.set(0, 1.84, 0.44);
    g.add(flameOuter);
    const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 7), flameInnerMat);
    flameInner.position.set(0, 1.72, 0.44);
    g.add(flameInner);

    // Subtle golden glow disc under flame (no PointLight!)
    const glowDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.03, 16),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.24, depthWrite: false }),
    );
    glowDisc.position.set(0, 1.34, 0.44);
    g.add(glowDisc);

    // Golden ground salute ring in front of memorial (player stands here & presses E)
    const saluteRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const saluteRingGeo = new THREE.TorusGeometry(1.18, 0.14, 8, 28);
    saluteRingGeo.rotateX(Math.PI / 2);
    saluteRingGeo.scale(1, 0.22, 1);
    const saluteRing = new THREE.Mesh(saluteRingGeo, saluteRingMat);
    saluteRing.position.set(0, 0.05, 3.6);
    g.add(saluteRing);

    // Pooled rising golden embers (18)
    const emberGeo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(emberGeo, emberMat);
      g.add(m);
      this.embers.push({
        mesh: m,
        age: Math.random() * 2.2,
        life: 1.5 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.55 + Math.random() * 0.75,
        vz: (Math.random() - 0.5) * 0.22,
        baseX: (Math.random() - 0.5) * 0.34,
        baseZ: 0.44 + (Math.random() - 0.5) * 0.34,
      });
    }

    // 4 Ceremonial Army Honour Guards (strictly boolean 4th, textures 5th!)
    const guardSpecs: Array<{ x: number; z: number; yaw: number; shirt: number; pants: number }> = [
      { x: -3.25, z: 1.45, yaw: 0, shirt: 0x3f4f2f, pants: 0x2c3621 },
      { x: 3.25, z: 1.45, yaw: 0, shirt: 0x3f4f2f, pants: 0x2c3621 },
      { x: -3.25, z: -1.65, yaw: 0.15, shirt: 0x1e3a5f, pants: 0x0f233d }, // Air/Navy tri-service nod
      { x: 3.25, z: -1.65, yaw: -0.15, shirt: 0xf8fafc, pants: 0xe2e8f0 }, // Navy white dress
    ];
    guardSpecs.forEach((gs, idx) => {
      const rig = createNpcCharacter(
        gs.shirt,
        gs.pants,
        0xb97d56,
        false,
        textures,
        'rifle',
        'police',
        0xd4af37,
      );
      rig.group.position.set(gs.x, 0, gs.z);
      rig.group.rotation.y = gs.yaw;
      g.add(rig.group);
      this.guards.push({ rig, baseYaw: gs.yaw, phase: idx * 1.1 });
    });

    this.colliders.push({
      minX: AMAR_JAWAN_POS.x - 2.6,
      maxX: AMAR_JAWAN_POS.x + 2.6,
      minZ: AMAR_JAWAN_POS.z - 2.1,
      maxZ: AMAR_JAWAN_POS.z + 2.1,
      label: 'Amar Jawan Jyoti Plinth',
    });

    return { flameOuter, flameInner, saluteRing, saluteRingMat };
  }

  private buildArmyCantt(textures: ProceduralTextureSet) {
    const g = new THREE.Group();
    g.position.set(ARMY_CANTT_POS.x, 0, ARMY_CANTT_POS.z);
    this.mainRoot.add(g);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 });
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3b4d2b, roughness: 0.78 });
    const oliveDarkMat = new THREE.MeshStandardMaterial({ color: 0x26321b, roughness: 0.82 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xb8a378, roughness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const stripeRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
    const stripeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

    // Concrete compound apron (26m x 22m)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(26, 0.14, 22), concreteMat);
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    g.add(pad);

    // Perimeter red-and-white perimeter marker line
    const borderMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.45, depthWrite: false });
    const borderGeo = new THREE.TorusGeometry(20.1, 0.48, 8, 40);
    borderGeo.rotateX(Math.PI / 2);
    borderGeo.scale(1, 0.16, 1);
    const borderRing = new THREE.Mesh(borderGeo, borderMat);
    borderRing.position.y = 0.09;
    g.add(borderRing);

    // Perimeter wire-fence concrete posts (open gate on south z = +10.5)
    const wallLowGeoX = new THREE.BoxGeometry(9.2, 1.35, 0.55);
    const wallLowGeoZ = new THREE.BoxGeometry(0.55, 1.35, 21.0);
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(25.6, 1.55, 0.6), oliveDarkMat);
    northWall.position.set(0, 0.78, -10.5);
    g.add(northWall);
    const westWall = new THREE.Mesh(wallLowGeoZ, oliveDarkMat);
    westWall.position.set(-12.5, 0.7, 0);
    g.add(westWall);
    const eastWall = new THREE.Mesh(wallLowGeoZ, oliveDarkMat);
    eastWall.position.set(12.5, 0.7, 0);
    g.add(eastWall);
    const southLeft = new THREE.Mesh(wallLowGeoX, oliveDarkMat);
    southLeft.position.set(-8.1, 0.7, 10.5);
    g.add(southLeft);
    const southRight = new THREE.Mesh(wallLowGeoX, oliveDarkMat);
    southRight.position.set(8.1, 0.7, 10.5);
    g.add(southRight);

    // Gate pillars + overhead RESTRICTED ARMY CANTT arch sign
    const pillarGeo = new THREE.BoxGeometry(0.95, 4.4, 0.95);
    const pL = new THREE.Mesh(pillarGeo, concreteMat);
    pL.position.set(-3.3, 2.2, 10.5);
    g.add(pL);
    const pR = new THREE.Mesh(pillarGeo, concreteMat);
    pR.position.set(3.3, 2.2, 10.5);
    g.add(pR);

    const signTex = makeSignTexture(
      'RESTRICTED ARMY CANTT',
      'NO TRESPASSING · TRISHUL HQ',
      '#1a1e16',
      '#ef4444',
      '#facc15',
      '#fecaca',
    );
    this.ownedTextures.push(signTex);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 1.85, 0.35),
      [
        oliveDarkMat,
        oliveDarkMat,
        oliveDarkMat,
        oliveDarkMat,
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }),
      ],
    );
    signBoard.position.set(0, 4.65, 10.5);
    g.add(signBoard);

    // Striped barricade gate (slightly lifted so player can dare to drive in)
    const barGroup = new THREE.Group();
    barGroup.position.set(-2.9, 1.15, 10.5);
    barGroup.rotation.z = 0.28;
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.14), i % 2 === 0 ? stripeRedMat : stripeWhiteMat);
      seg.position.x = 0.44 + i * 0.88;
      barGroup.add(seg);
    }
    g.add(barGroup);

    // Flashing red & amber caution beacons atop gate pillars
    const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const beaconAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const bL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), beaconRedMat);
    bL.position.set(-3.3, 4.62, 10.5);
    g.add(bL);
    const bR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), beaconAmberMat);
    bR.position.set(3.3, 4.62, 10.5);
    g.add(bR);

    // Olive-green command bunker (back-left)
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.6, 6.2), oliveMat);
    bunker.position.set(-5.2, 1.88, -4.6);
    bunker.castShadow = true;
    bunker.receiveShadow = true;
    g.add(bunker);
    const bunkerRoof = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.45, 6.8), concreteMat);
    bunkerRoof.position.set(-5.2, 3.88, -4.6);
    g.add(bunkerRoof);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 0.2), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    slit.position.set(-5.2, 2.35, -1.45);
    g.add(slit);

    // Sandbag revetment wall along front of bunker
    const bagGeo = new THREE.BoxGeometry(0.95, 0.34, 0.48);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        const bag = new THREE.Mesh(bagGeo, sandMat);
        bag.position.set(-8.6 + col * 0.98 + (row % 2) * 0.4, 0.26 + row * 0.32, 0.6);
        g.add(bag);
      }
    }

    // Watchtower + rotating radar dish (back-right)
    const towerX = 7.4;
    const towerZ = -5.2;
    const legGeo = new THREE.BoxGeometry(0.32, 7.2, 0.32);
    for (const lx of [-1.45, 1.45]) {
      for (const lz of [-1.45, 1.45]) {
        const leg = new THREE.Mesh(legGeo, steelMat);
        leg.position.set(towerX + lx, 3.6, towerZ + lz);
        g.add(leg);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 4.2), concreteMat);
    deck.position.set(towerX, 7.2, towerZ);
    g.add(deck);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 3.2), oliveDarkMat);
    cabin.position.set(towerX, 8.4, towerZ);
    g.add(cabin);
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.32, 3.9), steelMat);
    tRoof.position.set(towerX, 9.6, towerZ);
    g.add(tRoof);

    const radarDish = new THREE.Group();
    radarDish.position.set(towerX, 10.7, towerZ);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.4, 8), steelMat);
    mast.position.y = -0.35;
    radarDish.add(mast);
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 0.3, 0.55, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.4, side: THREE.DoubleSide }),
    );
    dish.rotation.x = Math.PI * 0.38;
    radarDish.add(dish);
    const radarTip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), beaconRedMat);
    radarTip.position.y = 0.85;
    radarDish.add(radarTip);
    g.add(radarDish);

    // Parked armored troop truck silhouette (right yard)
    const truck = new THREE.Group();
    truck.position.set(6.2, 0.14, 4.0);
    truck.rotation.y = -Math.PI * 0.15;
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 6.4), oliveDarkMat);
    chassis.position.y = 0.82;
    truck.add(chassis);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.45, 2.0), oliveMat);
    cab.position.set(0, 1.72, 1.85);
    truck.add(cab);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.75, 3.85), new THREE.MeshStandardMaterial({ color: 0x4d5d3b, roughness: 0.9 }));
    canopy.position.set(0, 1.9, -1.15);
    truck.add(canopy);
    const wheelGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.38, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.92 });
    for (const wx of [-1.25, 1.25]) {
      for (const wz of [-2.0, -0.35, 1.95]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.56, wz);
        truck.add(w);
      }
    }
    g.add(truck);

    // Tall vertex-animated Tiranga flagpole (center-front courtyard)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 11.5, 8), stripeWhiteMat);
    pole.position.set(-1.5, 5.75, 4.8);
    g.add(pole);
    const tirangaTex = makeTirangaTexture();
    this.ownedTextures.push(tirangaTex);
    const flagGeo = new THREE.BoxGeometry(3.8, 2.4, 0.04, 14, 6, 1);
    flagGeo.translate(1.9, 0, 0);
    const posAttr = flagGeo.attributes.position as THREE.BufferAttribute;
    const flagBaseZ = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) flagBaseZ[i] = posAttr.getZ(i);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ map: tirangaTex, roughness: 0.65 }),
    );
    flagMesh.position.set(-1.42, 10.1, 4.8);
    g.add(flagMesh);

    // 2 Standing Cantt Sentries flanking gate
    for (const sx of [-4.6, 4.6]) {
      const sentry = createNpcCharacter(0x3f4f2f, 0x26321b, 0xa96f4a, false, textures, 'rifle', 'police', 0x15803d);
      sentry.group.position.set(sx, 0.14, 9.2);
      g.add(sentry.group);
    }

    // Solid colliders for bunker, tower base, truck, and compound walls (gate gap open!)
    const cx = ARMY_CANTT_POS.x;
    const cz = ARMY_CANTT_POS.z;
    this.colliders.push(
      { minX: cx - 10.6, maxX: cx + 0.2, minZ: cz - 7.9, maxZ: cz - 1.3, label: 'Army Cantt Bunker' },
      { minX: cx + 5.6, maxX: cx + 9.2, minZ: cz - 7.0, maxZ: cz - 3.4, label: 'Army Cantt Watchtower' },
      { minX: cx + 4.4, maxX: cx + 8.1, minZ: cz + 0.8, maxZ: cz + 7.2, label: 'Armored Troop Truck' },
      { minX: cx - 12.9, maxX: cx + 12.9, minZ: cz - 10.9, maxZ: cz - 10.1, label: 'Cantt North Wall' },
      { minX: cx - 12.9, maxX: cx - 12.1, minZ: cz - 10.5, maxZ: cz + 10.5, label: 'Cantt West Wall' },
      { minX: cx + 12.1, maxX: cx + 12.9, minZ: cz - 10.5, maxZ: cz + 10.5, label: 'Cantt East Wall' },
      { minX: cx - 12.7, maxX: cx - 3.1, minZ: cz + 10.1, maxZ: cz + 10.9, label: 'Cantt South Wall L' },
      { minX: cx + 3.1, maxX: cx + 12.7, minZ: cz + 10.1, maxZ: cz + 10.9, label: 'Cantt South Wall R' },
    );

    return { radarDish, flagGeo, flagBaseZ, beaconRedMat, beaconAmberMat };
  }

  private buildGunship(): THREE.MeshBasicMaterial {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e241b, roughness: 0.58, metalness: 0.42 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.18, metalness: 0.65 });
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.78 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 6.8), bodyMat);
    this.gunshipGroup.add(hull);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.4, 6), bodyMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, -0.1, 4.4);
    this.gunshipGroup.add(nose);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.85, 2.1), glassMat);
    canopy.position.set(0, 0.48, 2.45);
    this.gunshipGroup.add(canopy);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 5.4), bodyMat);
    tail.position.set(0, 0.35, -5.9);
    this.gunshipGroup.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 1.15), bodyMat);
    fin.position.set(0, 1.15, -8.2);
    this.gunshipGroup.add(fin);

    // Stub weapon wings
    const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.24, 1.1), bodyMat);
    wing.position.set(0, -0.25, 0.4);
    this.gunshipGroup.add(wing);

    // Main 4-blade rotor
    this.gunshipMainRotor.position.set(0, 1.48, 0.2);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 0.32), rotorMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 10.8), rotorMat);
    this.gunshipMainRotor.add(blade1, blade2);
    this.gunshipGroup.add(this.gunshipMainRotor);

    // Tail rotor
    this.gunshipTailRotor.position.set(0.38, 1.25, -8.25);
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.2), rotorMat);
    this.gunshipTailRotor.add(tb);
    this.gunshipGroup.add(this.gunshipTailRotor);

    // Flashing belly strobe + searchlight cone (MeshBasicMaterial, no SpotLight!)
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), beaconMat);
    strobe.position.set(0, -1.08, -2.5);
    this.gunshipGroup.add(strobe);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(4.6, 22, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false }),
    );
    cone.position.set(0, -11.5, 2.8);
    this.gunshipGroup.add(cone);

    this.gunshipGroup.visible = false;
    this.fxRoot.add(this.gunshipGroup);
    return beaconMat;
  }

  private buildNsgCommandos(textures: ProceduralTextureSet) {
    const ropeGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 6);
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });

    for (let i = 0; i < 3; i++) {
      // NSG Black Cat silhouette: matte black gear + tactical maroon/black hood
      const rig = createNpcCharacter(
        0x111318,
        0x0b0d11,
        0x9a6544,
        false,
        textures,
        'rifle',
        'police',
        0x111827,
      );
      rig.group.visible = false;
      this.fxRoot.add(rig.group);

      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.visible = false;
      this.fxRoot.add(rope);

      this.commandos.push({
        rig,
        rope,
        active: false,
        phase: 'rappel',
        x: 0,
        y: 22,
        z: 0,
        targetY: 0,
        dropX: 0,
        dropZ: 0,
        heading: 0,
        fireCooldown: 1.0 + i * 0.45,
        strafeSign: i === 1 ? -1 : 1,
        flankAngle: (i / 3) * Math.PI * 2,
        rappelSpeed: 7.4 + i * 0.8,
      });
    }
  }

  private buildArmySuv() {
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x334124, roughness: 0.65, metalness: 0.3 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1f2816, roughness: 0.55, metalness: 0.48 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.7 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.92, 4.9), oliveMat);
    body.position.y = 0.88;
    body.castShadow = true;
    this.suvGroup.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.88, 2.85), armorMat);
    cabin.position.set(0, 1.72, -0.35);
    this.suvGroup.add(cabin);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 0.12), glassMat);
    wind.position.set(0, 1.72, 1.08);
    wind.rotation.x = -0.22;
    this.suvGroup.add(wind);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.38, 0.32), armorMat);
    bumper.position.set(0, 0.68, 2.52);
    this.suvGroup.add(bumper);

    const redMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.28), redMat);
    barL.position.set(-0.42, 2.24, 0.15);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.28), amberMat);
    barR.position.set(0.42, 2.24, 0.15);
    this.suvGroup.add(barL, barR);

    const wGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.34, 12);
    wGeo.rotateZ(Math.PI / 2);
    for (const wx of [-1.14, 1.14]) {
      for (const wz of [-1.45, 1.45]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.position.set(wx, 0.48, wz);
        this.suvGroup.add(w);
        this.suvWheels.push(w);
      }
    }

    this.suvGroup.visible = false;
    this.fxRoot.add(this.suvGroup);
    return { redMat, amberMat };
  }

  private initPools() {
    const ringGeo = new THREE.TorusGeometry(0.86, 0.14, 8, 28);
    ringGeo.rotateX(Math.PI / 2);
    ringGeo.scale(1, 0.18, 1);
    const ballGeo = new THREE.SphereGeometry(0.85, 12, 10);
    for (let i = 0; i < 6; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const ballMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      const ball = new THREE.Mesh(ballGeo, ballMat);
      ring.visible = false;
      ball.visible = false;
      this.fxRoot.add(ring, ball);
      this.shockwaves.push({ ring, ringMat, ball, ballMat, active: false, age: 0, life: 0.55, maxScale: 10 });
    }

    const tracerGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 5);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, depthWrite: false });
      const mesh = new THREE.Mesh(tracerGeo, mat);
      mesh.visible = false;
      this.fxRoot.add(mesh);
      this.tracers.push({ mesh, mat, active: false, age: 0, life: 0.095 });
    }

    const dustGeo = new THREE.SphereGeometry(0.32, 7, 6);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xd6d3d1, transparent: true, opacity: 0.65, depthWrite: false });
      const mesh = new THREE.Mesh(dustGeo, mat);
      mesh.visible = false;
      this.fxRoot.add(mesh);
      this.dustPuffs.push({ mesh, mat, active: false, age: 0, life: 0.65, vx: 0, vy: 0, vz: 0 });
    }
  }

  public spawnShockwave(x: number, y: number, z: number, scale = 1.0): void {
    const fx = this.shockwaves.find((s) => !s.active) ?? this.shockwaves[0];
    fx.active = true;
    fx.age = 0;
    fx.life = 0.52 + Math.min(0.28, scale * 0.14);
    fx.maxScale = 7.5 * scale;
    fx.ring.position.set(x, y + 0.18, z);
    fx.ring.scale.setScalar(0.8);
    fx.ring.visible = true;
    fx.ringMat.opacity = 0.95;
    fx.ringMat.color.setHex(0xfef08a);

    fx.ball.position.set(x, y + 0.95, z);
    fx.ball.scale.setScalar(0.75 * scale);
    fx.ball.visible = true;
    fx.ballMat.opacity = 0.88;
    fx.ballMat.color.setHex(0xf97316);
  }

  public spawnTracer(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    colorHex = 0xfef08a,
  ): void {
    const tr = this.tracers.find((t) => !t.active) ?? this.tracers[0];
    _tmpStart.set(x1, y1, z1);
    _tmpEnd.set(x2, y2, z2);
    _tmpDir.subVectors(_tmpEnd, _tmpStart);
    const len = _tmpDir.length();
    if (len < 0.25) return;
    _tmpDir.divideScalar(len);
    _tmpMid.addVectors(_tmpStart, _tmpEnd).multiplyScalar(0.5);

    tr.active = true;
    tr.age = 0;
    tr.life = 0.085;
    tr.mesh.position.copy(_tmpMid);
    tr.mesh.quaternion.setFromUnitVectors(_upVec, _tmpDir);
    tr.mesh.scale.set(1, Math.min(len, 78), 1);
    tr.mat.color.setHex(colorHex);
    tr.mat.opacity = 0.95;
    tr.mesh.visible = true;
  }

  private spawnLandingDust(x: number, y: number, z: number): void {
    let spawned = 0;
    for (let i = 0; i < this.dustPuffs.length && spawned < 6; i++) {
      const p = this.dustPuffs[i];
      if (p.active) continue;
      const a = (spawned / 6) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 1.8;
      p.active = true;
      p.age = 0;
      p.life = 0.55 + Math.random() * 0.25;
      p.vx = Math.cos(a) * spd;
      p.vy = 0.65 + Math.random() * 0.65;
      p.vz = Math.sin(a) * spd;
      p.mesh.position.set(x, y + 0.25, z);
      p.mesh.scale.setScalar(0.75);
      p.mat.opacity = 0.68;
      p.mesh.visible = true;
      spawned += 1;
    }
  }

  public resolveColliderPush(
    x: number,
    z: number,
    radius: number,
    isMainCity: boolean,
  ): { x: number; z: number; hit: boolean } {
    if (!isMainCity) return { x, z, hit: false };
    let nx = x;
    let nz = z;
    let hit = false;
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        hit = true;
        if (distSq > 0.00001) {
          const d = Math.sqrt(distSq);
          const push = radius - d;
          nx += (dx / d) * push;
          nz += (dz / d) * push;
        } else {
          // Inside box — push out nearest edge
          const dL = Math.abs(nx - c.minX);
          const dR = Math.abs(c.maxX - nx);
          const dT = Math.abs(nz - c.minZ);
          const dB = Math.abs(c.maxZ - nz);
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) nx = c.minX - radius;
          else if (m === dR) nx = c.maxX + radius;
          else if (m === dT) nz = c.minZ - radius;
          else nz = c.maxZ + radius;
        }
      }
    }
    return { x: nx, z: nz, hit };
  }

  public isNearAmarJawanSalute(px: number, pz: number, isMainCity: boolean): boolean {
    if (!isMainCity) return false;
    return Math.hypot(px - AMAR_JAWAN_POS.x, pz - (AMAR_JAWAN_POS.z + 3.6)) < 3.6;
  }

  public triggerMemorialSalute(): boolean {
    if (this.saluteCooldown > 0) return false;
    this.saluteCooldown = 6.0;
    this.guardSaluteTimer = 3.2;
    this.flameFlareTimer = 2.8;
    return true;
  }

  private findProtectedZone(
    x: number,
    z: number,
    isMainCity: boolean,
    activeBiome: StateBiomeId,
  ): ProtectedZoneDef | null {
    for (let i = 0; i < PROTECTED_ZONES.length; i++) {
      const zDef = PROTECTED_ZONES[i];
      if (zDef.scope === 'main' && !isMainCity) continue;
      if (zDef.scope !== 'main' && (isMainCity || zDef.scope !== activeBiome)) continue;
      if (Math.hypot(x - zDef.x, z - zDef.z) <= zDef.radius) {
        return zDef;
      }
    }
    return null;
  }

  public notifyPlayerShot(
    x: number,
    z: number,
    isMainCity: boolean,
    activeBiome: StateBiomeId,
    getSurfaceHeight: (gx: number, gz: number) => number,
  ): { triggered: boolean; zoneName: string } {
    const zone = this.findProtectedZone(x, z, isMainCity, activeBiome);
    if (!zone) return { triggered: false, zoneName: '' };
    const wasActive = this.redAlertActive;
    this.activateRedAlert(zone.name, 'shot', x, z, getSurfaceHeight);
    return { triggered: !wasActive, zoneName: zone.name };
  }

  public activateRedAlert(
    zoneName: string,
    reason: 'shot' | 'trespass',
    px: number,
    pz: number,
    getSurfaceHeight: (gx: number, gz: number) => number,
  ): void {
    const fresh = !this.redAlertActive;
    this.redAlertActive = true;
    this.redAlertZone = zoneName;
    this.redAlertReason = reason;
    this.trespassZone = null;
    this.trespassTimer = 0;
    this.redAlertGraceTimer = 6.0;

    if (!fresh) return;
    this.sirenTimer = 2.8;

    // Position orbiting gunship overhead
    const baseY = getSurfaceHeight(px, pz);
    this.gunshipAngle = Math.random() * Math.PI * 2;
    this.gunshipX = px + Math.cos(this.gunshipAngle) * 18;
    this.gunshipZ = pz + Math.sin(this.gunshipAngle) * 18;
    this.gunshipY = baseY + 21;
    this.gunshipGroup.position.set(this.gunshipX, this.gunshipY, this.gunshipZ);
    this.gunshipGroup.visible = true;

    // Deploy 3 NSG Black Cat commandos on ropes around the player
    this.commandos.forEach((c, i) => {
      const a = this.gunshipAngle + ((i - 1) * Math.PI) / 1.85;
      const dist = 10.5 + i * 2.2;
      c.dropX = px + Math.cos(a) * dist;
      c.dropZ = pz + Math.sin(a) * dist;
      c.targetY = getSurfaceHeight(c.dropX, c.dropZ);
      c.x = c.dropX;
      c.z = c.dropZ;
      c.y = c.targetY + 19 + i * 2.4;
      c.phase = 'rappel';
      c.active = true;
      c.fireCooldown = 1.4 + i * 0.4;
      c.rig.group.position.set(c.x, c.y, c.z);
      c.rig.group.visible = true;
      c.rope.visible = true;
    });

    // Summon armored Army Assault SUV 34m away
    const suvAngle = this.gunshipAngle + Math.PI * 0.8;
    this.suvX = px + Math.cos(suvAngle) * 34;
    this.suvZ = pz + Math.sin(suvAngle) * 34;
    this.suvY = getSurfaceHeight(this.suvX, this.suvZ);
    this.suvHeading = Math.atan2(px - this.suvX, pz - this.suvZ);
    this.suvActive = true;
    this.suvFireCooldown = 1.8;
    this.suvGroup.position.set(this.suvX, this.suvY, this.suvZ);
    this.suvGroup.rotation.y = this.suvHeading;
    this.suvGroup.visible = true;
  }

  public clearRedAlert(): void {
    this.redAlertActive = false;
    this.redAlertZone = '';
    this.trespassZone = null;
    this.trespassTimer = 0;
    this.lastWarnedSecond = 0;
    this.gunshipGroup.visible = false;
    this.suvActive = false;
    this.suvGroup.visible = false;
    for (const c of this.commandos) {
      c.active = false;
      c.rig.group.visible = false;
      c.rope.visible = false;
    }
  }

  public isRedAlertActive(): boolean {
    return this.redAlertActive;
  }

  public getRedAlertHud(): HudSnapshot['redAlert'] {
    if (this.redAlertActive) {
      return {
        active: true,
        countdownSec: null,
        zoneName: this.redAlertZone,
        message:
          this.redAlertReason === 'shot'
            ? 'RED ALERT · Z-PLUS DEFENCE RESPONSE — NSG Black Cats & Gunship Deployed!'
            : 'RED ALERT · RESTRICTED BASE BREACH — Army Assault Squad Inbound!',
      };
    }
    if (this.trespassZone && this.trespassTimer > 0) {
      const sec = Math.max(1, Math.ceil(5.0 - this.trespassTimer));
      return {
        active: false,
        countdownSec: sec,
        zoneName: this.trespassZone.name,
        message: `RESTRICTED DEFENCE AREA! Exit in ${sec}s or face 5-Star Army Response!`,
      };
    }
    return null;
  }

  public update(input: TrishulUpdateInput): void {
    const dt = Math.min(0.08, Math.max(0, input.dt));
    const t = input.elapsed;

    if (this.saluteCooldown > 0) this.saluteCooldown = Math.max(0, this.saluteCooldown - dt);
    if (this.guardSaluteTimer > 0) this.guardSaluteTimer = Math.max(0, this.guardSaluteTimer - dt);
    if (this.flameFlareTimer > 0) this.flameFlareTimer = Math.max(0, this.flameFlareTimer - dt);

    // 1. Animate Main City Amar Jawan Jyoti & Army Cantt
    if (input.isMainCity && !input.isIndoors) {
      const flare = this.flameFlareTimer > 0 ? 1.55 : 1.0;
      const flick = 1 + Math.sin(t * 17.3) * 0.14 + Math.cos(t * 23.1) * 0.08;
      this.jyotiFlameOuter.scale.set(flick * 0.94 * flare, flick * 1.12 * flare, flick * 0.94 * flare);
      this.jyotiFlameInner.scale.set(flick * 0.9 * flare, flick * 1.2 * flare, flick * 0.9 * flare);
      this.jyotiFlameOuter.rotation.y = t * 3.2;

      const nearSalute = this.isNearAmarJawanSalute(input.playerX, input.playerZ, true);
      const ringPulse = 1 + Math.sin(t * 3.4) * 0.06;
      this.saluteRing.scale.setScalar(ringPulse);
      this.saluteRingMat.opacity = nearSalute ? 0.95 : 0.42;

      // Rising golden embers
      for (let i = 0; i < this.embers.length; i++) {
        const e = this.embers[i];
        e.age += dt * (this.flameFlareTimer > 0 ? 1.7 : 1.0);
        if (e.age >= e.life) {
          e.age = 0;
          e.baseX = (Math.random() - 0.5) * 0.32;
          e.baseZ = 0.44 + (Math.random() - 0.5) * 0.32;
        }
        const u = e.age / e.life;
        e.mesh.position.set(
          e.baseX + Math.sin(t * 4.5 + i) * 0.14 + e.vx * e.age,
          1.75 + e.vy * e.age * flare,
          e.baseZ + Math.cos(t * 3.8 + i) * 0.14 + e.vz * e.age,
        );
        e.mesh.scale.setScalar(Math.max(0.05, 1 - u));
      }

      // 4 Honour Guards: crisp breathing + synchronized return military salute
      const saluting = this.guardSaluteTimer > 0;
      for (let i = 0; i < this.guards.length; i++) {
        const gd = this.guards[i];
        const breath = Math.sin(t * 2.1 + gd.phase) * 0.015;
        gd.rig.hipGroup.position.y = 0.92 + breath;
        if (saluting) {
          gd.rig.rightShoulder.rotation.set(-2.22, -0.35, 0.52);
          gd.rig.rightForearm.rotation.set(-1.35, 0, -0.25);
          gd.rig.leftShoulder.rotation.set(0.05, 0, -0.08);
          gd.rig.leftForearm.rotation.set(-0.1, 0, 0);
        } else {
          gd.rig.rightShoulder.rotation.set(-0.18 + breath, 0, 0.08);
          gd.rig.rightForearm.rotation.set(-0.42, 0, 0);
          gd.rig.leftShoulder.rotation.set(-0.12, 0, -0.08);
          gd.rig.leftForearm.rotation.set(-0.28, 0, 0);
        }
      }

      // Army Cantt rotating radar, flashing beacons & vertex-animated Tiranga
      this.radarDish.rotation.y += dt * 1.35;
      const blink = Math.floor(t * 3.5) % 2 === 0;
      this.canttBeaconRedMat.color.setHex(blink ? 0xff1f1f : 0x450a0a);
      this.canttBeaconAmberMat.color.setHex(blink ? 0x451a03 : 0xfbbf24);

      const posAttr = this.canttFlagGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const fx = posAttr.getX(i);
        const factor = fx / 3.8;
        const wave = Math.sin(fx * 2.2 - t * 5.6) * 0.24 * factor + Math.cos(fx * 3.9 - t * 3.2) * 0.06 * factor;
        posAttr.setZ(i, this.canttFlagBaseZ[i] + wave);
      }
      posAttr.needsUpdate = true;
    }

    // 2. Trespass countdown inside Army Bases (unless wearing tactical outfit)
    if (!input.isOutcomeActive && !input.isIndoors && !this.redAlertActive) {
      const zone = this.findProtectedZone(input.playerX, input.playerZ, input.isMainCity, input.activeBiome);
      const hasClearance = input.activeOutfit === 'tactical';
      if (zone && zone.kind === 'base' && !hasClearance) {
        if (this.trespassZone?.id !== zone.id) {
          this.trespassZone = zone;
          this.trespassTimer = 0.01;
          this.lastWarnedSecond = 5;
          input.onCountdownWarn(zone.name, 5);
        } else {
          this.trespassTimer += dt;
          const left = Math.max(0, Math.ceil(5.0 - this.trespassTimer));
          if (left > 0 && left < this.lastWarnedSecond && (left === 3 || left === 1)) {
            this.lastWarnedSecond = left;
            input.onCountdownWarn(zone.name, left);
          }
          if (this.trespassTimer >= 5.0) {
            this.activateRedAlert(zone.name, 'trespass', input.playerX, input.playerZ, input.getSurfaceHeight);
            input.onTriggerRedAlert(zone.name, 'trespass');
          }
        }
      } else {
        this.trespassZone = null;
        this.trespassTimer = 0;
        this.lastWarnedSecond = 0;
      }
    }

    // 3. Active RED ALERT AI (Gunship + 3 NSG Commandos + Armored SUV)
    if (this.redAlertActive) {
      if (this.redAlertGraceTimer > 0) this.redAlertGraceTimer -= dt;
      if (input.isOutcomeActive || (input.wantedStars <= 0 && this.redAlertGraceTimer <= 0)) {
        this.clearRedAlert();
      } else {
        this.sirenTimer -= dt;
        if (this.sirenTimer <= 0) {
          this.sirenTimer = 5.4;
          input.onSirenPulse();
        }

        // Orbiting gunship
        this.gunshipAngle += dt * 0.62;
        const gFloor = input.getSurfaceHeight(input.playerX, input.playerZ);
        const wantGx = input.playerX + Math.cos(this.gunshipAngle) * 19;
        const wantGz = input.playerZ + Math.sin(this.gunshipAngle) * 19;
        const wantGy = gFloor + 20.5 + Math.sin(t * 1.9) * 1.1;
        const lerpA = 1 - Math.exp(-2.8 * dt);
        this.gunshipX += (wantGx - this.gunshipX) * lerpA;
        this.gunshipZ += (wantGz - this.gunshipZ) * lerpA;
        this.gunshipY += (wantGy - this.gunshipY) * lerpA;
        this.gunshipGroup.position.set(this.gunshipX, this.gunshipY, this.gunshipZ);
        this.gunshipGroup.rotation.y = Math.atan2(input.playerX - this.gunshipX, input.playerZ - this.gunshipZ);
        this.gunshipGroup.rotation.z = 0.14;
        this.gunshipMainRotor.rotation.y += dt * 26;
        this.gunshipTailRotor.rotation.x += dt * 34;
        this.gunshipBeaconMat.color.setHex(Math.floor(t * 6) % 2 === 0 ? 0xff1f1f : 0x3b0707);

        // 3 NSG Black Cat commandos
        for (let i = 0; i < this.commandos.length; i++) {
          const c = this.commandos[i];
          if (!c.active) continue;

          if (c.phase === 'rappel') {
            c.y -= c.rappelSpeed * dt;
            // Connect glowing tactical rope from gunship/high anchor to commando shoulder
            const topY = Math.max(c.y + 1.5, this.gunshipY - 0.8);
            const ropeLen = topY - (c.y + 1.0);
            c.rope.position.set(c.x, c.y + 1.0 + ropeLen * 0.5, c.z);
            c.rope.scale.set(1, Math.max(0.2, ropeLen), 1);
            c.rig.leftShoulder.rotation.set(-2.3, 0.2, -0.2);
            c.rig.rightShoulder.rotation.set(-2.1, -0.2, 0.2);
            c.rig.leftThigh.rotation.set(-0.55, 0, 0.15);
            c.rig.rightThigh.rotation.set(-0.55, 0, -0.15);
            if (c.y <= c.targetY) {
              c.y = c.targetY;
              c.phase = 'combat';
              c.rope.visible = false;
              this.spawnLandingDust(c.x, c.y, c.z);
            }
          } else {
            // Reposition / flank aggressively toward player
            const dx = input.playerX - c.x;
            const dz = input.playerZ - c.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 72) {
              // Re-drop closer if player sped far away
              const a = this.gunshipAngle + i * 2.1;
              c.dropX = input.playerX + Math.cos(a) * 14;
              c.dropZ = input.playerZ + Math.sin(a) * 14;
              c.x = c.dropX;
              c.z = c.dropZ;
              c.targetY = input.getSurfaceHeight(c.x, c.z);
              c.y = c.targetY + 18;
              c.phase = 'rappel';
              c.rope.visible = true;
              continue;
            }
            c.heading = Math.atan2(dx, dz);
            const desiredDist = 11.5;
            let moveX = 0;
            let moveZ = 0;
            if (dist > desiredDist + 2) {
              moveX = (dx / Math.max(0.1, dist)) * 6.4;
              moveZ = (dz / Math.max(0.1, dist)) * 6.4;
            } else if (dist < desiredDist - 3) {
              moveX = -(dx / Math.max(0.1, dist)) * 3.2;
              moveZ = -(dz / Math.max(0.1, dist)) * 3.2;
            }
            // Tactical lateral flank
            const perpX = -dz / Math.max(0.1, dist);
            const perpZ = dx / Math.max(0.1, dist);
            const strafe = Math.sin(t * 1.4 + c.flankAngle) * 2.4 * c.strafeSign;
            c.x += (moveX + perpX * strafe) * dt;
            c.z += (moveZ + perpZ * strafe) * dt;
            c.y = input.getSurfaceHeight(c.x, c.z);

            const moving = Math.hypot(moveX + perpX * strafe, moveZ + perpZ * strafe) > 0.8;
            const stride = moving ? Math.sin(t * 11 + i * 1.7) * 0.65 : 0;
            c.rig.leftThigh.rotation.set(stride, 0, 0);
            c.rig.rightThigh.rotation.set(-stride, 0, 0);
            // Aim rifle at player
            c.rig.rightShoulder.rotation.set(-1.38, 0.12, 0.08);
            c.rig.rightForearm.rotation.set(-0.35, 0, 0);
            c.rig.leftShoulder.rotation.set(-1.32, -0.25, -0.1);
            c.rig.leftForearm.rotation.set(-0.55, 0, 0);

            c.fireCooldown -= dt;
            if (c.fireCooldown <= 0 && dist < 44 && !input.isIndoors) {
              c.fireCooldown = 1.05 + Math.random() * 0.55;
              const hit = Math.random() < (dist < 20 ? 0.52 : 0.3);
              const aimX = input.playerX + (hit ? 0 : (Math.random() - 0.5) * 2.8);
              const aimZ = input.playerZ + (hit ? 0 : (Math.random() - 0.5) * 2.8);
              this.spawnTracer(c.x, c.y + 1.42, c.z, aimX, input.playerY + 1.15, aimZ, 0x38bdf8);
              if (hit) {
                input.onDamagePlayer(6, c.x, c.z);
              }
            }
          }

          c.rig.group.position.set(c.x, c.y, c.z);
          c.rig.group.rotation.y = c.heading;
        }

        // Armored olive-green Army Assault SUV chasing player
        if (this.suvActive) {
          const dx = input.playerX - this.suvX;
          const dz = input.playerZ - this.suvZ;
          const dist = Math.hypot(dx, dz);
          const wantH = Math.atan2(dx, dz);
          let diff = wantH - this.suvHeading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.suvHeading += diff * Math.min(1, dt * 3.6);
          const spd = dist > 16 ? Math.min(17.5, 9 + dist * 0.14) : dist > 10 ? 4.5 : 0;
          if (spd > 0.1) {
            this.suvX += Math.sin(this.suvHeading) * spd * dt;
            this.suvZ += Math.cos(this.suvHeading) * spd * dt;
            for (const w of this.suvWheels) w.rotation.x += spd * dt * 1.9;
          }
          if (dist > 95) {
            const a = this.gunshipAngle + Math.PI;
            this.suvX = input.playerX + Math.cos(a) * 38;
            this.suvZ = input.playerZ + Math.sin(a) * 38;
          }
          this.suvY = input.getSurfaceHeight(this.suvX, this.suvZ);
          this.suvGroup.position.set(this.suvX, this.suvY, this.suvZ);
          this.suvGroup.rotation.y = this.suvHeading;
          const suvBlink = Math.floor(t * 8) % 2 === 0;
          this.suvBeaconRedMat.color.setHex(suvBlink ? 0xff1f1f : 0x450a0a);
          this.suvBeaconAmberMat.color.setHex(suvBlink ? 0x451a03 : 0xfbbf24);

          this.suvFireCooldown -= dt;
          if (this.suvFireCooldown <= 0 && dist < 38 && !input.isIndoors) {
            this.suvFireCooldown = 1.65;
            const hit = Math.random() < 0.35;
            this.spawnTracer(
              this.suvX,
              this.suvY + 2.05,
              this.suvZ,
              input.playerX + (hit ? 0 : (Math.random() - 0.5) * 3.2),
              input.playerY + 1.1,
              input.playerZ + (hit ? 0 : (Math.random() - 0.5) * 3.2),
              0xf97316,
            );
            if (hit) input.onDamagePlayer(8, this.suvX, this.suvZ);
          }
        }
      }
    }

    // 4. Pooled Explosion Shockwaves
    for (let i = 0; i < this.shockwaves.length; i++) {
      const fx = this.shockwaves[i];
      if (!fx.active) continue;
      fx.age += dt;
      if (fx.age >= fx.life) {
        fx.active = false;
        fx.ring.visible = false;
        fx.ball.visible = false;
        continue;
      }
      const u = fx.age / fx.life;
      const ease = 1 - (1 - u) * (1 - u);
      fx.ring.scale.setScalar(0.8 + ease * fx.maxScale);
      fx.ringMat.opacity = Math.max(0, (1 - u) * 0.92);
      const ballU = Math.min(1, u * 1.45);
      fx.ball.scale.setScalar(0.75 + Math.sin(ballU * Math.PI * 0.6) * (fx.maxScale * 0.32));
      fx.ballMat.opacity = Math.max(0, (1 - ballU) * 0.85);
    }

    // 5. Pooled Bullet Tracers
    for (let i = 0; i < this.tracers.length; i++) {
      const tr = this.tracers[i];
      if (!tr.active) continue;
      tr.age += dt;
      if (tr.age >= tr.life) {
        tr.active = false;
        tr.mesh.visible = false;
        continue;
      }
      tr.mat.opacity = Math.max(0, 1 - tr.age / tr.life);
    }

    // 6. Pooled Landing Dust Puffs
    for (let i = 0; i < this.dustPuffs.length; i++) {
      const p = this.dustPuffs[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.age / p.life;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt * (1 - u * 0.6);
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(0.75 + u * 2.1);
      p.mat.opacity = Math.max(0, (1 - u) * 0.62);
    }
  }

  public dispose(): void {
    this.mainRoot.parent?.remove(this.mainRoot);
    this.fxRoot.parent?.remove(this.fxRoot);
    const seenGeo = new Set<THREE.BufferGeometry>();
    const seenMat = new Set<THREE.Material>();
    const cleanup = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry && !seenGeo.has(obj.geometry)) {
            seenGeo.add(obj.geometry);
            obj.geometry.dispose();
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !seenMat.has(m)) {
              seenMat.add(m);
              m.dispose();
            }
          }
        }
      });
    };
    cleanup(this.mainRoot);
    cleanup(this.fxRoot);
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.ownedTextures.length = 0;
  }
}
