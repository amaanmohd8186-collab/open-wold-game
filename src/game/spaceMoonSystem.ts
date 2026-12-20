import * as THREE from 'three';

export type SpaceMode = 'none' | 'launch' | 'solar_system' | 'moon';

export interface SpaceBodyInfo {
  id: string;
  title: string;
  fact: string;
  radius: number;
  orbitDist: number;
  orbitSpeed: number;
  rotSpeed: number;
  hasRing?: boolean;
  ringInner?: number;
  ringOuter?: number;
  ringColor?: string;
  tilt?: number;
}

export interface SpaceHudState {
  mode: SpaceMode;
  focusBody: string;
  bodyTitle: string;
  bodyFact: string;
  flagPlanted: boolean;
  launchProgress: number;
}

export const SOLAR_BODIES: SpaceBodyInfo[] = [
  { id: 'sun', title: 'Surya (Sun)', fact: 'Solar System ka powerhouse — 15M°C core temp, 3D plasma flares aur sabhi planets iske chakkar lagate hain.', radius: 9.2, orbitDist: 0, orbitSpeed: 0, rotSpeed: 0.08 },
  { id: 'mercury', title: 'Budh (Mercury)', fact: 'Sabse chhota aur tez planet — din mein 430°C aur raat mein -180°C.', radius: 1.4, orbitDist: 17, orbitSpeed: 0.65, rotSpeed: 0.16 },
  { id: 'venus', title: 'Shukra (Venus)', fact: 'Sabse garam planet — sone ke badal aur ulta rotation.', radius: 2.1, orbitDist: 25, orbitSpeed: 0.45, rotSpeed: -0.1 },
  { id: 'earth', title: 'Prithvi (Earth)', fact: 'Hamara Bharat aur neela grah — 3D clouds aur jeevan wala eklauta planet!', radius: 2.35, orbitDist: 34, orbitSpeed: 0.34, rotSpeed: 0.48 },
  { id: 'moon', title: 'Chaand (Moon)', fact: 'Chandrayaan-3 Shiv Shakti region — land karne ke liye neeche "Land on Moon" dabao!', radius: 0.72, orbitDist: 4.5, orbitSpeed: 1.35, rotSpeed: 0.12 },
  { id: 'mars', title: 'Mangal (Mars)', fact: 'Lal grah — ISRO Mangalyaan yahan pehle hi pahunch chuka hai!', radius: 1.75, orbitDist: 45, orbitSpeed: 0.25, rotSpeed: 0.44 },
  { id: 'jupiter', title: 'Brihaspati (Jupiter)', fact: 'Sabse bada gas giant — Great Red Spot toofan 300 saal se chal raha hai.', radius: 4.6, orbitDist: 62, orbitSpeed: 0.14, rotSpeed: 0.78 },
  { id: 'saturn', title: 'Shani (Saturn)', fact: 'Barf aur chattanon ke multi-band 3D torus rings aur orbiting moonlets wala rajkumar planet.', radius: 3.9, orbitDist: 82, orbitSpeed: 0.1, rotSpeed: 0.72, hasRing: true, ringInner: 5.0, ringOuter: 8.8, ringColor: '#d6c3a5', tilt: 0.46 },
  { id: 'uranus', title: 'Arun (Uranus)', fact: 'Sideways ghoomne wala icy cyan grah aur solid 3D vertical ring belts.', radius: 2.8, orbitDist: 100, orbitSpeed: 0.072, rotSpeed: -0.5, hasRing: true, ringInner: 3.6, ringOuter: 4.6, ringColor: '#99f6e4', tilt: 1.48 },
  { id: 'neptune', title: 'Varun (Neptune)', fact: 'Sabse door ka toofani neela grah — 2,100 KM/H ki tez hawayein!', radius: 2.7, orbitDist: 116, orbitSpeed: 0.055, rotSpeed: 0.55 },
];

function makePlanetTexture(id: string, owned: THREE.Texture[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    if (id === 'sun') {
      grad.addColorStop(0, '#fbbf24');
      grad.addColorStop(0.5, '#f97316');
      grad.addColorStop(1, '#ea580c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(254,240,138,0.45)' : 'rgba(194,65,12,0.35)';
        ctx.beginPath();
        ctx.arc((i * 73) % 512, (i * 41) % 256, 8 + (i % 18), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (id === 'earth') {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#15803d';
      const blobs = [[110, 95, 58, 42], [170, 145, 36, 48], [265, 92, 54, 40], [320, 128, 22, 34], [385, 95, 64, 46], [420, 178, 34, 24]];
      for (const [bx, by, rx, ry] of blobs) {
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 18);
      ctx.fillRect(0, 238, 512, 18);
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse((i * 97) % 512, 35 + ((i * 53) % 185), 32, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (id === 'moon' || id === 'mercury') {
      ctx.fillStyle = id === 'moon' ? '#cbd5e1' : '#94a3b8';
      ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 95; i++) {
        const cx = (i * 89) % 512;
        const cy = (i * 57) % 256;
        const r = 5 + (i % 18);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(30,41,59,0.34)' : 'rgba(51,65,85,0.38)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248,250,252,0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (id === 'venus') {
      grad.addColorStop(0, '#eab308');
      grad.addColorStop(0.5, '#f59e0b');
      grad.addColorStop(1, '#d97706');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      for (let y = 0; y < 256; y += 18) {
        ctx.fillStyle = y % 36 === 0 ? 'rgba(254,243,199,0.28)' : 'rgba(180,83,9,0.22)';
        ctx.fillRect(0, y, 512, 10);
      }
    } else if (id === 'mars') {
      grad.addColorStop(0, '#b91c1c');
      grad.addColorStop(0.5, '#c2410c');
      grad.addColorStop(1, '#9a3412');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 38; i++) {
        ctx.fillStyle = 'rgba(69,10,10,0.28)';
        ctx.beginPath();
        ctx.ellipse((i * 83) % 512, (i * 49) % 256, 26, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 512, 14);
      ctx.fillRect(0, 244, 512, 12);
    } else if (id === 'jupiter') {
      const bands = ['#d6b892', '#b45309', '#fde68a', '#92400e', '#e5c199', '#a16207', '#fef3c7', '#78350f'];
      bands.forEach((b, idx) => {
        ctx.fillStyle = b;
        ctx.fillRect(0, idx * 32, 512, 34);
      });
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(310, 162, 42, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'saturn') {
      const bands = ['#fef3c7', '#d6c3a5', '#eab308', '#d4b483', '#fde68a', '#b69564', '#fef3c7'];
      bands.forEach((b, idx) => {
        ctx.fillStyle = b;
        ctx.fillRect(0, idx * 38, 512, 40);
      });
    } else if (id === 'uranus') {
      grad.addColorStop(0, '#a5f3fc');
      grad.addColorStop(0.5, '#22d3ee');
      grad.addColorStop(1, '#67e8f9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
    } else {
      grad.addColorStop(0, '#1d4ed8');
      grad.addColorStop(0.5, '#2563eb');
      grad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = 'rgba(147,197,253,0.32)';
      ctx.fillRect(0, 96, 512, 18);
      ctx.fillRect(0, 166, 512, 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  owned.push(tex);
  return tex;
}

function makeMoonRegolithBump(owned: THREE.Texture[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 59) % 256;
      const y = (i * 97) % 256;
      const r = 2 + (i % 9);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(40,40,40,0.42)' : 'rgba(215,215,215,0.34)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  owned.push(tex);
  return tex;
}

const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpMat = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();

/**
 * 100% Solid 3D Space Rocket Launch -> Interactive Solar System (3D Torus Rings & Moonlets)
 * -> Full Multi-Kilometer Chandrayaan-3 3D Moon Region (Shiv Shakti Base, South Pole Ice Basin,
 *    Lunar Lava Tube Arch, ISRO Deep-Space Relay & Solar Array).
 */
export class SpaceMoonSystem {
  private readonly solarScene = new THREE.Scene();
  private readonly moonScene = new THREE.Scene();
  private readonly launchScene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.2, 2400);

  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTexs: THREE.Texture[] = [];

  private mode: SpaceMode = 'none';
  private elapsed = 0;

  // Launch cinematic
  private readonly rocketGroup = new THREE.Group();
  private readonly rocketPlume: THREE.Mesh;
  private readonly rocketCorePlume: THREE.Mesh;
  private readonly launchSmokeMesh: THREE.InstancedMesh;
  private readonly launchSmokes: Array<{ x: number; y: number; z: number; vx: number; vy: number; vz: number; baseS: number; phase: number }> = [];
  private launchProgress = 0;

  // Solar system
  private readonly bodyMeshes = new Map<string, { pivot: THREE.Group; mesh: THREE.Mesh; info: SpaceBodyInfo; angle: number }>();
  private readonly asteroidMesh: THREE.InstancedMesh;
  private focusBody = 'earth';
  private orbitYaw = 0.65;
  private orbitPitch = 0.42;
  private orbitDist = 30;
  private camCurPos = new THREE.Vector3(24, 18, 52);
  private camCurLook = new THREE.Vector3(0, 0, 0);

  // Playable Kilometre-Scale 3D Moon Region
  private readonly astroGroup = new THREE.Group();
  private readonly astroLeftLeg: THREE.Mesh;
  private readonly astroRightLeg: THREE.Mesh;
  private readonly astroFlame: THREE.Mesh;
  private readonly roverGroup = new THREE.Group();
  private readonly flagGroup = new THREE.Group();
  private readonly moonRelayDish: THREE.Group;
  private readonly moonDustMesh: THREE.InstancedMesh;
  private readonly moonDusts: Array<{ x: number; y: number; z: number; phase: number }> = [];
  private flagPlanted = false;
  private moonX = 0;
  private moonY = 0;
  private moonZ = 10;
  private moonVy = 0;
  private moonYaw = Math.PI;
  private moonWalkPhase = 0;
  private moonStepAccum = 0;

  private readonly trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    this.ownedGeos.push(g);
    return g;
  };
  private readonly trackMat = <T extends THREE.Material>(m: T): T => {
    this.ownedMats.push(m);
    return m;
  };

  constructor() {
    this.solarScene.background = new THREE.Color(0x020617);
    this.solarScene.add(this.buildStarfield(1600, 460));

    this.moonScene.background = new THREE.Color(0x030712);
    this.moonScene.fog = new THREE.FogExp2(0x030712, 0.0022);
    this.moonScene.add(this.buildStarfield(1400, 420));

    this.launchScene.background = new THREE.Color(0x0f172a);
    this.launchScene.add(this.buildStarfield(950, 300));

    // ---- LAUNCH CINEMATIC SCENE ----
    const lSun = new THREE.DirectionalLight(0xfffbeb, 2.2);
    lSun.position.set(40, 60, 30);
    const lHemi = new THREE.HemisphereLight(0x7dd3fc, 0x1e293b, 0.9);
    this.launchScene.add(lSun, lHemi);

    const earthDisk = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(220, 28, 18)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.72 })),
    );
    earthDisk.position.set(0, -225, 0);
    this.launchScene.add(earthDisk);

    const padSlab = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(36, 1.4, 24)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.25 })),
    );
    padSlab.position.set(0, -1.2, 0);
    this.launchScene.add(padSlab);

    // Twin Steel Launch Gantry Towers + Floodlight Beacons
    const towerMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.42 }));
    const floodMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    for (const side of [-1, 1]) {
      const gantry = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.4, 24, 2.4)), towerMat);
      gantry.position.set(side * 8.8, 11.5, -2.5);
      const arm = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(4.6, 0.8, 1.0)), towerMat);
      arm.position.set(side * 5.6, 13.5, -2.5);
      const lightHead = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.6, 0.7, 0.7)), floodMat);
      lightHead.position.set(side * 13.5, 16.5, 6);
      const pole = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 17, 6)), towerMat);
      pole.position.set(side * 13.5, 8.2, 6);
      this.launchScene.add(gantry, arm, lightHead, pole);
    }
    const exhaustGlowLight = new THREE.PointLight(0xfb923c, 16, 75, 1.2);
    exhaustGlowLight.position.set(0, 2.5, 4);
    this.launchScene.add(exhaustGlowLight);

    const whiteMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.42, roughness: 0.24 }));
    const saffronMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38 }));
    const greenMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.38 }));
    const darkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.32 }));

    const core = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.3, 1.5, 14, 14)), whiteMat);
    core.position.y = 7;
    const bandS = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.36, 1.38, 1.3, 14)), saffronMat);
    bandS.position.y = 10.6;
    const bandG = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.42, 1.44, 1.3, 14)), greenMat);
    bandG.position.y = 8.2;
    const fairing = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(1.3, 4.4, 14)), whiteMat);
    fairing.position.y = 16.2;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const b = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.46, 0.55, 7.2, 10)), whiteMat);
      b.position.set(Math.cos(ang) * 1.75, 4.2, Math.sin(ang) * 1.75);
      const noz = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.55, 1.1, 8)), darkMat);
      noz.position.set(Math.cos(ang) * 1.75, 0.35, Math.sin(ang) * 1.75);
      this.rocketGroup.add(b, noz);
    }
    this.rocketPlume = new THREE.Mesh(
      this.trackGeo(new THREE.ConeGeometry(2.7, 17, 14)),
      this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.85 })),
    );
    this.rocketPlume.rotation.x = Math.PI;
    this.rocketPlume.position.y = -8.2;
    this.rocketCorePlume = new THREE.Mesh(
      this.trackGeo(new THREE.ConeGeometry(1.4, 12.5, 12)),
      this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.96 })),
    );
    this.rocketCorePlume.rotation.x = Math.PI;
    this.rocketCorePlume.position.y = -5.8;
    this.rocketGroup.add(core, bandS, bandG, fairing, this.rocketPlume, this.rocketCorePlume);
    this.launchScene.add(this.rocketGroup);

    // 72 Volumetric Lit Exhaust Smoke Clouds billowing left & right across pad
    const launchSmokeGeo = this.trackGeo(new THREE.IcosahedronGeometry(1.45, 1));
    const launchSmokeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xd97706,
        emissiveIntensity: 0.38,
        roughness: 0.9,
        transparent: true,
        opacity: 0.82,
      }),
    );
    this.launchSmokeMesh = new THREE.InstancedMesh(launchSmokeGeo, launchSmokeMat, 72);
    this.launchSmokeMesh.frustumCulled = false;
    for (let i = 0; i < 72; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 2 + (i % 12) * 1.45;
      const zSpread = ((i % 7) - 3) * 1.5;
      this.launchSmokes.push({
        x: side * (1.2 + (i % 5) * 0.6),
        y: 0.6 + (i % 4) * 0.7,
        z: zSpread,
        vx: side * (4.5 + spread * 0.65),
        vy: 1.6 + (i % 5) * 0.85,
        vz: ((i % 5) - 2) * 1.35,
        baseS: 1.2 + (i % 6) * 0.48,
        phase: (i / 72) * Math.PI * 2,
      });
    }
    this.launchScene.add(this.launchSmokeMesh);

    // ---- 100% 3D SOLAR SYSTEM SCENE ----
    const sunLight = new THREE.PointLight(0xfff7ed, 3.8, 560, 0.42);
    sunLight.position.set(0, 0, 0);
    const spaceAmbient = new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.78);
    this.solarScene.add(sunLight, spaceAmbient);

    for (let i = 0; i < SOLAR_BODIES.length; i++) {
      const info = SOLAR_BODIES[i];
      const tex = makePlanetTexture(info.id, this.ownedTexs);
      const mat =
        info.id === 'sun'
          ? this.trackMat(new THREE.MeshBasicMaterial({ map: tex }))
          : this.trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.08 }));
      const mesh = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(info.radius, 30, 22)), mat);
      const pivot = new THREE.Group();
      if (info.tilt) mesh.rotation.z = info.tilt;
      pivot.add(mesh);

      if (info.id === 'sun') {
        const corona = new THREE.Mesh(
          this.trackGeo(new THREE.SphereGeometry(info.radius * 1.24, 24, 18)),
          this.trackMat(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.24, depthWrite: false })),
        );
        pivot.add(corona);
        // 3D Solar Prominence Plasma Loops
        const loopMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.62 }));
        for (let f = 0; f < 3; f++) {
          const loop = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(2.4, 0.24, 6, 18, Math.PI)), loopMat);
          const ang = (f * Math.PI * 2) / 3;
          loop.position.set(Math.cos(ang) * info.radius, (f - 1) * 2.2, Math.sin(ang) * info.radius);
          loop.rotation.y = -ang;
          pivot.add(loop);
        }
      }

      if (info.id === 'earth') {
        const atmo = new THREE.Mesh(
          this.trackGeo(new THREE.SphereGeometry(info.radius * 1.1, 22, 16)),
          this.trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, depthWrite: false })),
        );
        pivot.add(atmo);
      }

      // Solid 3D Multi-Band Torus Rings + 3D Ice Moonlets (zero flat RingGeometry!)
      if (info.hasRing && info.ringInner && info.ringOuter) {
        const ringGroup = new THREE.Group();
        const span = info.ringOuter - info.ringInner;
        const bands = 4;
        for (let b = 0; b < bands; b++) {
          const rMid = info.ringInner + ((b + 0.5) / bands) * span;
          const tubeR = (span / bands) * 0.38;
          const bandGeo = this.trackGeo(new THREE.TorusGeometry(rMid, tubeR, 8, 56));
          bandGeo.rotateX(Math.PI / 2);
          const bandMat = this.trackMat(
            new THREE.MeshStandardMaterial({
              color: info.ringColor || '#d6c3a5',
              roughness: b % 2 === 0 ? 0.65 : 0.42,
              metalness: 0.12,
              transparent: true,
              opacity: b % 2 === 0 ? 0.85 : 0.55,
            }),
          );
          const ringMesh = new THREE.Mesh(bandGeo, bandMat);
          ringMesh.scale.set(1, 0.28, 1); // sculpted thick 3D pancake ring band
          ringGroup.add(ringMesh);
        }
        // 32 orbiting 3D icy rock moonlets embedded inside the ring
        const chunkGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.16, 0));
        const chunkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }));
        const chunks = new THREE.InstancedMesh(chunkGeo, chunkMat, 32);
        for (let c = 0; c < 32; c++) {
          const a = (c / 32) * Math.PI * 2 + (c % 3) * 0.14;
          const r = info.ringInner + ((c * 17) % 100) / 100 * span;
          _tmpPos.set(Math.cos(a) * r, ((c % 3) - 1) * 0.12, Math.sin(a) * r);
          _tmpEuler.set(c * 0.4, c * 0.8, 0);
          _tmpQuat.setFromEuler(_tmpEuler);
          const s = 0.65 + (c % 4) * 0.3;
          _tmpScale.set(s, s * 0.8, s);
          _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
          chunks.setMatrixAt(c, _tmpMat);
        }
        chunks.instanceMatrix.needsUpdate = true;
        ringGroup.add(chunks);
        if (info.tilt) ringGroup.rotation.z = info.tilt;
        pivot.add(ringGroup);
      }

      if (info.id !== 'sun' && info.id !== 'moon') {
        const orbitGeo = this.trackGeo(new THREE.TorusGeometry(info.orbitDist, 0.1, 6, 96));
        orbitGeo.rotateX(Math.PI / 2);
        const orbitMat = this.trackMat(
          new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.36 }),
        );
        this.solarScene.add(new THREE.Mesh(orbitGeo, orbitMat));
      }

      const startAngle = i * 1.18 + 0.4;
      if (info.id === 'moon') {
        const earthEntry = this.bodyMeshes.get('earth');
        if (earthEntry) earthEntry.pivot.add(pivot);
      } else {
        this.solarScene.add(pivot);
      }
      this.bodyMeshes.set(info.id, { pivot, mesh, info, angle: startAngle });
    }

    // 220-rock InstancedMesh Asteroid Belt
    const astGeo = this.trackGeo(new THREE.IcosahedronGeometry(0.45, 0));
    const astMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 }));
    this.asteroidMesh = new THREE.InstancedMesh(astGeo, astMat, 220);
    for (let i = 0; i < 220; i++) {
      const a = (i / 220) * Math.PI * 2 + (i % 7) * 0.09;
      const dist = 51 + (i % 9) * 0.85;
      _tmpPos.set(Math.cos(a) * dist, ((i % 5) - 2) * 0.9, Math.sin(a) * dist);
      _tmpEuler.set(i * 0.5, i * 0.7, i * 0.3);
      _tmpQuat.setFromEuler(_tmpEuler);
      const s = 0.5 + (i % 6) * 0.24;
      _tmpScale.set(s, s * 0.78, s * 1.12);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      this.asteroidMesh.setMatrixAt(i, _tmpMat);
    }
    this.asteroidMesh.instanceMatrix.needsUpdate = true;
    this.solarScene.add(this.asteroidMesh);

    // ---- KILOMETRE-SCALE CHANDRAYAAN-3 3D MOON REGION (600x600) ----
    const moonSun = new THREE.DirectionalLight(0xf8fafc, 2.45);
    moonSun.position.set(110, 95, -85);
    const moonFill = new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.58);
    this.moonScene.add(moonSun, moonFill);

    const moonTex = makePlanetTexture('moon', this.ownedTexs);
    moonTex.wrapS = THREE.RepeatWrapping;
    moonTex.wrapT = THREE.RepeatWrapping;
    moonTex.repeat.set(14, 14);
    const moonBump = makeMoonRegolithBump(this.ownedTexs);
    const terrainGeo = this.trackGeo(new THREE.PlaneGeometry(600, 600, 110, 110));
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, this.getMoonHeight(pos.getX(i), pos.getZ(i)));
    }
    terrainGeo.computeVertexNormals();
    const moonGround = new THREE.Mesh(
      terrainGeo,
      this.trackMat(
        new THREE.MeshStandardMaterial({
          map: moonTex,
          bumpMap: moonBump,
          bumpScale: 0.42,
          roughness: 0.95,
          metalness: 0.05,
        }),
      ),
    );
    this.moonScene.add(moonGround);

    // 180 Instanced 3D Lunar Boulders & Crater Rim Rocks across the km-scale region
    const rockGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.75, 0));
    const rockMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.94 }));
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 180);
    for (let i = 0; i < 180; i++) {
      const a = i * 2.39996;
      const d = 14 + (i % 38) * 6.4;
      const rx = Math.cos(a) * d;
      const rz = Math.sin(a) * d;
      _tmpPos.set(rx, this.getMoonHeight(rx, rz) + 0.3, rz);
      _tmpEuler.set(i * 0.4, i * 1.1, i * 0.6);
      _tmpQuat.setFromEuler(_tmpEuler);
      const s = 0.55 + (i % 7) * 0.42;
      _tmpScale.set(s * 1.25, s * 0.72, s);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      rocks.setMatrixAt(i, _tmpMat);
    }
    rocks.instanceMatrix.needsUpdate = true;
    this.moonScene.add(rocks);

    // 3D Raised Pragyan Rover Wheel Tracks across regolith
    const trackGeo = this.trackGeo(new THREE.BoxGeometry(0.28, 0.08, 1.35));
    const trackMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.96 }));
    const tracks = new THREE.InstancedMesh(trackGeo, trackMat, 72);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      for (const side of [-1, 1]) {
        const idx = i * 2 + (side > 0 ? 1 : 0);
        const r = 8.5 + side * 0.55;
        const tx = Math.cos(a) * r;
        const tz = Math.sin(a) * r;
        _tmpPos.set(tx, this.getMoonHeight(tx, tz) + 0.03, tz);
        _tmpEuler.set(0, -a, 0);
        _tmpQuat.setFromEuler(_tmpEuler);
        _tmpScale.set(1, 1, 1);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        tracks.setMatrixAt(idx, _tmpMat);
      }
    }
    tracks.instanceMatrix.needsUpdate = true;
    this.moonScene.add(tracks);

    // Glowing Blue 3D Earth hanging high in lunar sky
    const earthTex = makePlanetTexture('earth', this.ownedTexs);
    const horizonEarth = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(22, 32, 24)),
      this.trackMat(new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.58, emissive: 0x0c4a6e, emissiveIntensity: 0.34 })),
    );
    horizonEarth.position.set(-55, 72, -230);
    this.moonScene.add(horizonEarth);

    // 1. Shiv Shakti Point — High-Detail 3D Chandrayaan-3 Vikram Lander (0, 0)
    const lander = new THREE.Group();
    const foilMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.92,
        roughness: 0.16,
        emissive: 0x713f12,
        emissiveIntensity: 0.14,
      }),
    );
    const lBody = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.75, 2.05, 2.35, 8)), foilMat);
    lBody.position.y = 2.7;
    const lTop = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.2, 1.55, 1.0, 8)), whiteMat);
    lTop.position.y = 4.35;
    const solarPanel = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(2.2, 1.6, 0.08)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.72, roughness: 0.2 })),
    );
    solarPanel.position.set(0, 3.0, 2.05);
    const dish = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.82, 0.32, 14)), whiteMat);
    dish.position.set(0.85, 5.15, 0.32);
    dish.rotation.x = 0.6;
    const ramp = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.25, 0.1, 3.8)), foilMat);
    ramp.position.set(0, 0.92, 2.95);
    ramp.rotation.x = 0.44;
    const legGeo = this.trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 3.1, 7));
    const padGeo = this.trackGeo(new THREE.CylinderGeometry(0.55, 0.6, 0.16, 10));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(legGeo, darkMat);
      leg.position.set(Math.cos(a) * 2.15, 1.4, Math.sin(a) * 2.15);
      leg.rotation.z = -Math.cos(a) * 0.45;
      leg.rotation.x = Math.sin(a) * 0.45;
      const foot = new THREE.Mesh(padGeo, foilMat);
      foot.position.set(Math.cos(a) * 2.95, 0.08, Math.sin(a) * 2.95);
      lander.add(leg, foot);
    }
    lander.add(lBody, lTop, solarPanel, dish, ramp);
    lander.position.set(0, this.getMoonHeight(0, 0), 0);
    this.moonScene.add(lander);

    // Pragyan 6-Wheel Rover
    const rDeck = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.6, 0.48, 1.05)), foilMat);
    rDeck.position.y = 0.64;
    const rPanel = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.48, 0.08, 1.0)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.72, roughness: 0.2 })),
    );
    rPanel.position.set(0, 0.98, 0);
    rPanel.rotation.x = 0.22;
    const mast = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6)), whiteMat);
    mast.position.set(0.42, 1.25, 0.22);
    const camHead = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.2)), darkMat);
    camHead.position.set(0.42, 1.62, 0.24);
    const wheelGeo = this.trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 12));
    wheelGeo.rotateX(Math.PI / 2);
    for (const wx of [-0.6, 0, 0.6]) {
      for (const wz of [-0.58, 0.58]) {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.position.set(wx, 0.25, wz);
        this.roverGroup.add(w);
      }
    }
    this.roverGroup.add(rDeck, rPanel, mast, camHead);
    this.moonScene.add(this.roverGroup);

    // 2. South Pole Water-Ice Crystal Crater & Probe (68, -54)
    const iceSite = new THREE.Group();
    const ix = 68;
    const iz = -54;
    iceSite.position.set(ix, this.getMoonHeight(ix, iz), iz);
    const iceMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.45,
        roughness: 0.14,
        metalness: 0.35,
      }),
    );
    for (let c = 0; c < 14; c++) {
      const a = (c / 14) * Math.PI * 2;
      const d = 1.5 + (c % 4) * 1.4;
      const crys = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.45 + (c % 3) * 0.25, 1.6 + (c % 4) * 0.6, 5)), iceMat);
      crys.position.set(Math.cos(a) * d, 0.7, Math.sin(a) * d);
      crys.rotation.set(((c % 3) - 1) * 0.24, a, ((c % 2) - 0.5) * 0.28);
      iceSite.add(crys);
    }
    const probeBeacon = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.42, 10, 8)), this.trackMat(new THREE.MeshBasicMaterial({ color: 0x22d3ee })));
    probeBeacon.position.y = 4.2;
    const probeMast = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.12, 0.22, 4.1, 8)), foilMat);
    probeMast.position.y = 2.05;
    iceSite.add(probeMast, probeBeacon);
    this.moonScene.add(iceSite);

    // 3. Lunar Basalt Lava Tube Arch Landmark (-82, 58)
    const archSite = new THREE.Group();
    const ax = -82;
    const az = 58;
    archSite.position.set(ax, this.getMoonHeight(ax, az), az);
    const basaltMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.94 }));
    const archRing = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(9.5, 2.2, 8, 18, Math.PI)), basaltMat);
    archRing.position.y = 0.2;
    archRing.rotation.y = 0.48;
    archSite.add(archRing);
    this.moonScene.add(archSite);

    // 4. ISRO Deep-Space Telemetry Relay Tower & Solar Array (-62, -78)
    const relaySite = new THREE.Group();
    const rx = -62;
    const rz = -78;
    relaySite.position.set(rx, this.getMoonHeight(rx, rz), rz);
    const towerShaft = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.5, 1.1, 10.5, 8)), whiteMat);
    towerShaft.position.y = 5.25;
    this.moonRelayDish = new THREE.Group();
    this.moonRelayDish.position.set(0, 10.8, 0);
    const bigDish = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(3.2, 1.2, 16)), whiteMat);
    bigDish.rotation.x = Math.PI * 0.65;
    const feed = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 6)), saffronMat);
    feed.rotation.x = -Math.PI * 0.35;
    feed.position.set(0, 0.6, 0.9);
    this.moonRelayDish.add(bigDish, feed);
    const solarBlue = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.72, roughness: 0.22 }));
    for (const sx of [-4.5, 4.5]) {
      const wing = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(3.6, 0.14, 5.2)), solarBlue);
      wing.position.set(sx, 2.2, 0);
      wing.rotation.x = 0.42;
      const st = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 6)), darkMat);
      st.position.set(sx, 1.1, 0);
      relaySite.add(wing, st);
    }
    relaySite.add(towerShaft, this.moonRelayDish);
    this.moonScene.add(relaySite);

    // Floating Low-Gravity 3D Regolith Dust Motes
    const dustGeo = this.trackGeo(new THREE.IcosahedronGeometry(0.14, 0));
    const dustMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.42 }));
    this.moonDustMesh = new THREE.InstancedMesh(dustGeo, dustMat, 48);
    this.moonDustMesh.frustumCulled = false;
    for (let i = 0; i < 48; i++) {
      this.moonDusts.push({
        x: ((i * 53) % 120) - 60,
        y: 1.5 + (i % 7) * 0.9,
        z: ((i * 79) % 120) - 60,
        phase: i * 0.6,
      });
    }
    this.moonScene.add(this.moonDustMesh);

    // Indian Tricolor Flag
    const fPole = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8)), whiteMat);
    fPole.position.y = 2.1;
    const fSaf = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.9, 0.38, 0.06)), saffronMat);
    fSaf.position.set(0.98, 3.82, 0);
    const fWht = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.9, 0.38, 0.06)), whiteMat);
    fWht.position.set(0.98, 3.44, 0);
    const fGrn = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.9, 0.38, 0.06)), greenMat);
    fGrn.position.set(0.98, 3.06, 0);
    const chakra = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(0.12, 0.025, 6, 14)), this.trackMat(new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })));
    chakra.position.set(0.98, 3.44, 0.045);
    this.flagGroup.add(fPole, fSaf, fWht, fGrn, chakra);
    this.flagGroup.position.set(4.5, this.getMoonHeight(4.5, 4.5), 4.5);
    this.flagGroup.visible = false;
    this.moonScene.add(this.flagGroup);

    // Full 3D Spacesuit Astronaut Avatar
    const suitTorso = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.68, 0.88, 0.44)), whiteMat);
    suitTorso.position.y = 1.25;
    const pack = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.32)), darkMat);
    pack.position.set(0, 1.32, -0.34);
    const helmet = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.32, 16, 14)), whiteMat);
    helmet.position.y = 1.98;
    const visor = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), foilMat);
    visor.position.set(0, 1.98, 0.14);
    const legG = this.trackGeo(new THREE.BoxGeometry(0.24, 0.74, 0.28));
    this.astroLeftLeg = new THREE.Mesh(legG, whiteMat);
    this.astroLeftLeg.position.set(-0.18, 0.42, 0);
    this.astroRightLeg = new THREE.Mesh(legG, whiteMat);
    this.astroRightLeg.position.set(0.18, 0.42, 0);
    this.astroFlame = new THREE.Mesh(
      this.trackGeo(new THREE.ConeGeometry(0.24, 0.9, 8)),
      this.trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })),
    );
    this.astroFlame.rotation.x = Math.PI;
    this.astroFlame.position.set(0, 0.48, -0.34);
    this.astroFlame.visible = false;
    this.astroGroup.add(suitTorso, pack, helmet, visor, this.astroLeftLeg, this.astroRightLeg, this.astroFlame);
    this.moonScene.add(this.astroGroup);
  }

  private buildStarfield(count: number, radius: number): THREE.Points {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = ((i * 731.7) % 1000) / 1000;
      const v = ((i * 291.3) % 1000) / 1000;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = radius + (i % 5) * 24;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * (radius === 420 ? 0.9 : 1) * (i % 2 === 0 ? 1 : -1);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = this.trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = this.trackMat(new THREE.PointsMaterial({ color: 0xf8fafc, size: 1.55, sizeAttenuation: true }));
    return new THREE.Points(geo, mat);
  }

  private getMoonHeight(x: number, z: number): number {
    const wave = Math.sin(x * 0.032) * Math.cos(z * 0.03) * 2.1 + Math.sin(x * 0.09 + z * 0.07) * 0.55;
    const crater1 = Math.max(0, 1 - Math.hypot(x - 24, z + 20) / 18);
    const crater2 = Math.max(0, 1 - Math.hypot(x + 32, z - 18) / 22);
    const southIceBasin = Math.max(0, 1 - Math.hypot(x - 68, z + 54) / 26);
    const rimMountain = Math.max(0, (Math.hypot(x, z) - 210) * 0.18);
    const flatCenter = Math.min(1, Math.hypot(x, z) / 12);
    return (
      (wave - crater1 * 3.1 - crater2 * 3.6 - southIceBasin * 4.4 + Math.pow(southIceBasin, 0.35) * 1.4 + rimMountain) *
      flatCenter
    );
  }

  public isActive(): boolean {
    return this.mode !== 'none';
  }

  public getMode(): SpaceMode {
    return this.mode;
  }

  public getHudState(): SpaceHudState | null {
    if (this.mode === 'none') return null;
    const info = SOLAR_BODIES.find((b) => b.id === this.focusBody) ?? SOLAR_BODIES[3];
    return {
      mode: this.mode,
      focusBody: this.focusBody,
      bodyTitle: this.mode === 'launch' ? 'Vikram-VI Liftoff!' : this.mode === 'moon' ? 'Chaand · Shiv Shakti Region' : info.title,
      bodyFact:
        this.mode === 'launch'
          ? 'Antariksh ki taraf badh rahe hain...'
          : this.mode === 'moon'
            ? 'Km-scale Lunar Region (0.16g) · Explore South Pole Ice, Lava Arch & ISRO Relay!'
            : info.fact,
      flagPlanted: this.flagPlanted,
      launchProgress: this.launchProgress,
    };
  }

  public startLaunch(): void {
    this.mode = 'launch';
    this.launchProgress = 0;
    this.rocketGroup.position.set(0, 0, 0);
  }

  public enterSolarSystem(): void {
    this.mode = 'solar_system';
    this.focusBody = 'earth';
    this.orbitDist = 28;
  }

  public landOnMoon(): void {
    this.mode = 'moon';
    this.moonX = 0;
    this.moonZ = 10;
    this.moonY = this.getMoonHeight(this.moonX, this.moonZ);
    this.moonVy = 0;
    this.moonYaw = Math.PI;
  }

  public focusBodyById(id: string): void {
    if (!SOLAR_BODIES.some((b) => b.id === id)) return;
    this.focusBody = id;
    const info = SOLAR_BODIES.find((b) => b.id === id)!;
    this.orbitDist = id === 'sun' ? 42 : Math.max(8.5, info.radius * 5.2);
  }

  public plantFlag(): boolean {
    if (this.mode !== 'moon') return false;
    this.flagGroup.position.set(
      this.moonX + Math.sin(this.moonYaw) * 1.4,
      this.getMoonHeight(this.moonX, this.moonZ),
      this.moonZ + Math.cos(this.moonYaw) * 1.4,
    );
    this.flagGroup.visible = true;
    this.flagPlanted = true;
    return true;
  }

  public exitToEarth(): void {
    this.mode = 'none';
    this.launchProgress = 0;
  }

  public dragOrbit(dx: number, dy: number): void {
    if (this.mode !== 'solar_system' && this.mode !== 'moon') return;
    this.orbitYaw -= dx * 0.0065;
    this.orbitPitch = Math.max(-0.9, Math.min(1.15, this.orbitPitch + dy * 0.0055));
  }

  public zoomOrbit(deltaY: number): void {
    if (this.mode !== 'solar_system') return;
    this.orbitDist = Math.max(6, Math.min(185, this.orbitDist + deltaY * 0.06));
  }

  public update(
    dt: number,
    input: { fwd: number; right: number; jump: boolean },
    onLaunchComplete: () => void,
    onMoonStep: () => void,
  ): void {
    if (this.mode === 'none') return;
    this.elapsed += dt;

    if (this.mode === 'launch') {
      this.launchProgress = Math.min(1, this.launchProgress + dt / 5.2);
      const liftY = Math.pow(this.launchProgress, 2.15) * 165;
      this.rocketGroup.position.y = liftY;
      this.rocketGroup.rotation.z = Math.sin(this.elapsed * 9) * 0.014;
      const flicker = 0.88 + Math.sin(this.elapsed * 34) * 0.24;
      this.rocketPlume.scale.set(flicker, 0.95 + this.launchProgress * 0.78, flicker);
      this.rocketCorePlume.scale.set(flicker * 0.94, 0.95 + this.launchProgress * 0.72, flicker * 0.94);

      for (let i = 0; i < this.launchSmokes.length; i++) {
        const ls = this.launchSmokes[i];
        const age = (this.elapsed * 0.85 + ls.phase) % 1.4;
        const padBound = i < 46;
        const px = padBound
          ? ls.x + ls.vx * age
          : (Math.sin(i * 1.9) * 2.2) + Math.sin(this.elapsed * 8 + ls.phase) * 0.9;
        const py = padBound
          ? ls.y + ls.vy * age * 0.8
          : Math.max(0.5, liftY - 6 - age * 14);
        const pz = padBound ? ls.z + ls.vz * age : Math.cos(i * 2.1) * 1.8;
        const scale = padBound ? ls.baseS * (0.7 + age * 1.35) : ls.baseS * (0.55 + age * 0.95);
        _tmpPos.set(px, py, pz);
        _tmpEuler.set(age * 0.8, ls.phase + age, 0);
        _tmpQuat.setFromEuler(_tmpEuler);
        _tmpScale.set(scale, scale * 0.88, scale);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        this.launchSmokeMesh.setMatrixAt(i, _tmpMat);
      }
      this.launchSmokeMesh.instanceMatrix.needsUpdate = true;

      const shake = (1 - this.launchProgress * 0.5) * 0.35;
      this.camera.position.set(
        22 + Math.sin(this.elapsed * 28) * shake,
        Math.max(8, liftY * 0.86 + 6),
        34 + Math.cos(this.elapsed * 22) * shake,
      );
      this.camera.lookAt(0, liftY + 9, 0);
      if (this.launchProgress >= 1) {
        this.enterSolarSystem();
        onLaunchComplete();
      }
      return;
    }

    if (this.mode === 'solar_system') {
      this.bodyMeshes.forEach((entry) => {
        entry.angle += entry.info.orbitSpeed * dt * 0.42;
        if (entry.info.id !== 'sun') {
          entry.pivot.position.set(
            Math.cos(entry.angle) * entry.info.orbitDist,
            0,
            Math.sin(entry.angle) * entry.info.orbitDist,
          );
        }
        entry.mesh.rotation.y += entry.info.rotSpeed * dt;
      });
      this.asteroidMesh.rotation.y += dt * 0.035;

      this.orbitYaw -= input.right * dt * 1.45;
      this.orbitDist = Math.max(6, Math.min(185, this.orbitDist - input.fwd * dt * 28));

      const focusEntry = this.bodyMeshes.get(this.focusBody) ?? this.bodyMeshes.get('sun')!;
      focusEntry.mesh.getWorldPosition(_tmpTarget);
      _tmpVec.set(
        _tmpTarget.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist,
        _tmpTarget.y + Math.sin(this.orbitPitch) * this.orbitDist,
        _tmpTarget.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist,
      );
      this.camCurPos.x = THREE.MathUtils.damp(this.camCurPos.x, _tmpVec.x, 4.5, dt);
      this.camCurPos.y = THREE.MathUtils.damp(this.camCurPos.y, _tmpVec.y, 4.5, dt);
      this.camCurPos.z = THREE.MathUtils.damp(this.camCurPos.z, _tmpVec.z, 4.5, dt);
      this.camCurLook.x = THREE.MathUtils.damp(this.camCurLook.x, _tmpTarget.x, 6.0, dt);
      this.camCurLook.y = THREE.MathUtils.damp(this.camCurLook.y, _tmpTarget.y, 6.0, dt);
      this.camCurLook.z = THREE.MathUtils.damp(this.camCurLook.z, _tmpTarget.z, 6.0, dt);
      this.camera.position.copy(this.camCurPos);
      this.camera.lookAt(this.camCurLook);
      return;
    }

    // Playable Kilometre-Scale Low-Gravity 3D Moon Region (±265 bounds)
    const moveSpeed = 11.5;
    this.moonYaw -= input.right * dt * 2.2;
    const vx = Math.sin(this.moonYaw) * input.fwd * moveSpeed;
    const vz = Math.cos(this.moonYaw) * input.fwd * moveSpeed;
    this.moonX = Math.max(-265, Math.min(265, this.moonX + vx * dt));
    this.moonZ = Math.max(-265, Math.min(265, this.moonZ + vz * dt));
    const groundY = this.getMoonHeight(this.moonX, this.moonZ);
    const grounded = this.moonY <= groundY + 0.05;
    if (grounded && input.jump) {
      this.moonVy = 7.4; // floaty 0.16g moon leap
      onMoonStep();
    }
    this.moonVy -= 3.8 * dt;
    this.moonY += this.moonVy * dt;
    if (this.moonY < groundY) {
      if (this.moonVy < -2.0) onMoonStep();
      this.moonY = groundY;
      this.moonVy = 0;
    }
    const moving = Math.abs(input.fwd) > 0.1;
    if (moving && grounded) {
      this.moonWalkPhase += dt * 7.8;
      this.moonStepAccum += dt;
      if (this.moonStepAccum > 0.46) {
        this.moonStepAccum = 0;
        onMoonStep();
      }
    }
    this.astroLeftLeg.rotation.x = moving && grounded ? Math.sin(this.moonWalkPhase) * 0.48 : 0.08;
    this.astroRightLeg.rotation.x = moving && grounded ? -Math.sin(this.moonWalkPhase) * 0.48 : -0.08;
    this.astroFlame.visible = !grounded;
    this.astroGroup.position.set(this.moonX, this.moonY, this.moonZ);
    this.astroGroup.rotation.y = this.moonYaw;

    // Pragyan rover slowly cruising in a loop near the lander
    const rAng = this.elapsed * 0.22;
    const rx = Math.cos(rAng) * 8.5;
    const rz = Math.sin(rAng) * 8.5;
    this.roverGroup.position.set(rx, this.getMoonHeight(rx, rz), rz);
    this.roverGroup.rotation.y = -rAng;
    this.moonRelayDish.rotation.y += dt * 0.45;

    for (let i = 0; i < this.moonDusts.length; i++) {
      const d = this.moonDusts[i];
      _tmpPos.set(
        this.moonX + d.x + Math.sin(this.elapsed * 0.5 + d.phase) * 2.5,
        this.moonY + d.y + Math.cos(this.elapsed * 0.7 + d.phase) * 0.6,
        this.moonZ + d.z + Math.cos(this.elapsed * 0.4 + d.phase) * 2.5,
      );
      _tmpEuler.set(0, this.elapsed + d.phase, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      _tmpScale.set(1, 1, 1);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      this.moonDustMesh.setMatrixAt(i, _tmpMat);
    }
    this.moonDustMesh.instanceMatrix.needsUpdate = true;

    if (this.flagGroup.visible) {
      this.flagGroup.rotation.y = Math.sin(this.elapsed * 2.2) * 0.04;
    }

    const camBack = 8.4;
    const desiredCamX = this.moonX - Math.sin(this.moonYaw) * camBack;
    const desiredCamZ = this.moonZ - Math.cos(this.moonYaw) * camBack;
    const desiredCamY = this.moonY + 3.8 + Math.sin(this.orbitPitch) * 1.4;
    this.camera.position.set(
      THREE.MathUtils.damp(this.camera.position.x, desiredCamX, 5.2, dt),
      THREE.MathUtils.damp(this.camera.position.y, desiredCamY, 5.2, dt),
      THREE.MathUtils.damp(this.camera.position.z, desiredCamZ, 5.2, dt),
    );
    this.camera.lookAt(this.moonX, this.moonY + 1.5, this.moonZ);
  }

  public render(renderer: THREE.WebGLRenderer): void {
    if (this.mode === 'none') return;
    const size = new THREE.Vector2();
    renderer.getSize(size);
    if (size.y > 0) {
      this.camera.aspect = size.x / size.y;
      this.camera.updateProjectionMatrix();
    }
    const targetScene =
      this.mode === 'launch' ? this.launchScene : this.mode === 'moon' ? this.moonScene : this.solarScene;
    renderer.render(targetScene, this.camera);
  }

  public dispose(): void {
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    for (const t of this.ownedTexs) t.dispose();
  }
}
