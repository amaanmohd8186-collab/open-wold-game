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
  { id: 'sun', title: 'Surya (Sun)', fact: 'Solar System ka powerhouse — 15M°C core temp, sabhi planets iske chakkar lagate hain.', radius: 9.2, orbitDist: 0, orbitSpeed: 0, rotSpeed: 0.08 },
  { id: 'mercury', title: 'Budh (Mercury)', fact: 'Sabse chhota aur tez planet — din mein 430°C aur raat mein -180°C.', radius: 1.4, orbitDist: 17, orbitSpeed: 0.65, rotSpeed: 0.16 },
  { id: 'venus', title: 'Shukra (Venus)', fact: 'Sabse garam planet — sone ke badal aur ulta rotation.', radius: 2.1, orbitDist: 25, orbitSpeed: 0.45, rotSpeed: -0.1 },
  { id: 'earth', title: 'Prithvi (Earth)', fact: 'Hamara Bharat aur neela grah — jeevan wala eklauta planet!', radius: 2.35, orbitDist: 34, orbitSpeed: 0.34, rotSpeed: 0.48 },
  { id: 'moon', title: 'Chaand (Moon)', fact: 'Land karne ke liye neeche "Land on Moon" dabao! Gravity sirf 0.16g hai.', radius: 0.72, orbitDist: 4.5, orbitSpeed: 1.35, rotSpeed: 0.12 },
  { id: 'mars', title: 'Mangal (Mars)', fact: 'Lal grah — ISRO Mangalyaan yahan pehle hi pahunch chuka hai!', radius: 1.75, orbitDist: 45, orbitSpeed: 0.25, rotSpeed: 0.44 },
  { id: 'jupiter', title: 'Brihaspati (Jupiter)', fact: 'Sabse bada gas giant — Great Red Spot toofan 300 saal se chal raha hai.', radius: 4.6, orbitDist: 62, orbitSpeed: 0.14, rotSpeed: 0.78 },
  { id: 'saturn', title: 'Shani (Saturn)', fact: 'Barf aur chattanon ke khoobsurat 3D rings wala rajkumar planet.', radius: 3.9, orbitDist: 82, orbitSpeed: 0.1, rotSpeed: 0.72, hasRing: true, ringInner: 5.0, ringOuter: 8.8, ringColor: '#d6c3a5', tilt: 0.46 },
  { id: 'uranus', title: 'Arun (Uranus)', fact: 'Sideways ghoomne wala icy cyan grah aur halke vertical rings.', radius: 2.8, orbitDist: 100, orbitSpeed: 0.072, rotSpeed: -0.5, hasRing: true, ringInner: 3.6, ringOuter: 4.6, ringColor: '#99f6e4', tilt: 1.48 },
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
      // Stylised continents including triangular India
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
      for (let i = 0; i < 65; i++) {
        const cx = (i * 89) % 512;
        const cy = (i * 57) % 256;
        const r = 6 + (i % 20);
        ctx.fillStyle = 'rgba(51,65,85,0.38)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248,250,252,0.26)';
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

const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpMat = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();

/**
 * Full 3D Space Rocket Launch -> Interactive Solar System -> Playable Low-Gravity Moon Surface.
 * Completely self-contained Three.js scene so city fog, shadows & NPCs never interfere.
 */
export class SpaceMoonSystem {
  private readonly solarScene = new THREE.Scene();
  private readonly moonScene = new THREE.Scene();
  private readonly launchScene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.2, 2200);

  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTexs: THREE.Texture[] = [];

  private mode: SpaceMode = 'none';
  private elapsed = 0;

  // Launch cinematic
  private readonly rocketGroup = new THREE.Group();
  private readonly rocketPlume: THREE.Mesh;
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

  // Playable Moon surface
  private readonly astroGroup = new THREE.Group();
  private readonly astroLeftLeg: THREE.Mesh;
  private readonly astroRightLeg: THREE.Mesh;
  private readonly astroFlame: THREE.Mesh;
  private readonly roverGroup = new THREE.Group();
  private readonly flagGroup = new THREE.Group();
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
    // Shared space starfields
    this.solarScene.background = new THREE.Color(0x020617);
    this.solarScene.add(this.buildStarfield(1400, 420));

    this.moonScene.background = new THREE.Color(0x030712);
    this.moonScene.add(this.buildStarfield(1000, 320));

    this.launchScene.background = new THREE.Color(0x0f172a);
    this.launchScene.add(this.buildStarfield(900, 280));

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

    const whiteMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.28 }));
    const saffronMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }));
    const greenMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 }));
    const darkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 }));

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
      this.trackGeo(new THREE.ConeGeometry(2.1, 14, 12)),
      this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.88 })),
    );
    this.rocketPlume.rotation.x = Math.PI;
    this.rocketPlume.position.y = -7.0;
    this.rocketGroup.add(core, bandS, bandG, fairing, this.rocketPlume);
    this.launchScene.add(this.rocketGroup);

    // ---- SOLAR SYSTEM SCENE ----
    const sunLight = new THREE.PointLight(0xfff7ed, 3.6, 520, 0.45);
    sunLight.position.set(0, 0, 0);
    const spaceAmbient = new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.72);
    this.solarScene.add(sunLight, spaceAmbient);

    for (let i = 0; i < SOLAR_BODIES.length; i++) {
      const info = SOLAR_BODIES[i];
      const tex = makePlanetTexture(info.id, this.ownedTexs);
      const mat =
        info.id === 'sun'
          ? this.trackMat(new THREE.MeshBasicMaterial({ map: tex }))
          : this.trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.08 }));
      const mesh = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(info.radius, 28, 22)), mat);
      const pivot = new THREE.Group();
      if (info.tilt) mesh.rotation.z = info.tilt;
      pivot.add(mesh);

      if (info.id === 'sun') {
        const corona = new THREE.Mesh(
          this.trackGeo(new THREE.SphereGeometry(info.radius * 1.24, 24, 18)),
          this.trackMat(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.24, depthWrite: false })),
        );
        pivot.add(corona);
      }

      if (info.id === 'earth') {
        const atmo = new THREE.Mesh(
          this.trackGeo(new THREE.SphereGeometry(info.radius * 1.1, 20, 16)),
          this.trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, depthWrite: false })),
        );
        pivot.add(atmo);
      }

      if (info.hasRing && info.ringInner && info.ringOuter) {
        const rGeo = this.trackGeo(new THREE.RingGeometry(info.ringInner, info.ringOuter, 48));
        rGeo.rotateX(Math.PI / 2);
        const rMat = this.trackMat(
          new THREE.MeshBasicMaterial({
            color: info.ringColor || '#d6c3a5',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.76,
          }),
        );
        const ring = new THREE.Mesh(rGeo, rMat);
        if (info.tilt) ring.rotation.z = info.tilt;
        pivot.add(ring);
      }

      if (info.id !== 'sun' && info.id !== 'moon') {
        const orbitGeo = this.trackGeo(new THREE.TorusGeometry(info.orbitDist, 0.09, 6, 96));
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

    // 180-rock InstancedMesh Asteroid Belt between Mars & Jupiter
    const astGeo = this.trackGeo(new THREE.IcosahedronGeometry(0.45, 0));
    const astMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 }));
    this.asteroidMesh = new THREE.InstancedMesh(astGeo, astMat, 180);
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2 + (i % 7) * 0.09;
      const dist = 51 + (i % 9) * 0.85;
      _tmpPos.set(Math.cos(a) * dist, ((i % 5) - 2) * 0.85, Math.sin(a) * dist);
      _tmpEuler.set(i * 0.5, i * 0.7, i * 0.3);
      _tmpQuat.setFromEuler(_tmpEuler);
      const s = 0.5 + (i % 6) * 0.22;
      _tmpScale.set(s, s * 0.78, s * 1.12);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      this.asteroidMesh.setMatrixAt(i, _tmpMat);
    }
    this.asteroidMesh.instanceMatrix.needsUpdate = true;
    this.solarScene.add(this.asteroidMesh);

    // ---- PLAYABLE 3D MOON SURFACE (CHAAND) ----
    const moonSun = new THREE.DirectionalLight(0xf8fafc, 2.35);
    moonSun.position.set(55, 68, -45);
    const moonFill = new THREE.HemisphereLight(0x64748b, 0x0f172a, 0.58);
    this.moonScene.add(moonSun, moonFill);

    const moonTex = makePlanetTexture('moon', this.ownedTexs);
    moonTex.wrapS = THREE.RepeatWrapping;
    moonTex.wrapT = THREE.RepeatWrapping;
    moonTex.repeat.set(6, 6);
    const terrainGeo = this.trackGeo(new THREE.PlaneGeometry(180, 180, 64, 64));
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, this.getMoonHeight(pos.getX(i), pos.getZ(i)));
    }
    terrainGeo.computeVertexNormals();
    const moonGround = new THREE.Mesh(
      terrainGeo,
      this.trackMat(new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.96, metalness: 0.04 })),
    );
    this.moonScene.add(moonGround);

    // Instanced lunar rocks / boulders
    const rockGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.65, 0));
    const rockMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.94 }));
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 70);
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996;
      const d = 12 + (i % 14) * 4.4;
      const rx = Math.cos(a) * d;
      const rz = Math.sin(a) * d;
      _tmpPos.set(rx, this.getMoonHeight(rx, rz) + 0.25, rz);
      _tmpEuler.set(i * 0.4, i * 1.1, i * 0.6);
      _tmpQuat.setFromEuler(_tmpEuler);
      const s = 0.45 + (i % 5) * 0.36;
      _tmpScale.set(s * 1.15, s * 0.72, s);
      _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
      rocks.setMatrixAt(i, _tmpMat);
    }
    rocks.instanceMatrix.needsUpdate = true;
    this.moonScene.add(rocks);

    // Glowing Blue Earth hanging majestically on the Moon horizon
    const earthTex = makePlanetTexture('earth', this.ownedTexs);
    const horizonEarth = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(14, 30, 22)),
      this.trackMat(new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.6, emissive: 0x0c4a6e, emissiveIntensity: 0.32 })),
    );
    horizonEarth.position.set(-28, 38, -110);
    this.moonScene.add(horizonEarth);

    // Landed 3D Vikram Lunar Lander (gold foil octagon + 4 legs + dish antenna)
    const lander = new THREE.Group();
    const foilMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.26 }));
    const lBody = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.65, 1.9, 2.2, 8)), foilMat);
    lBody.position.y = 2.6;
    const lTop = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.1, 1.45, 0.9, 8)), whiteMat);
    lTop.position.y = 4.1;
    const dish = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(0.75, 0.3, 12)), whiteMat);
    dish.position.set(0.8, 4.9, 0.3);
    dish.rotation.x = 0.6;
    const legGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 3.0, 6));
    const padGeo = this.trackGeo(new THREE.CylinderGeometry(0.5, 0.55, 0.14, 10));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(legGeo, darkMat);
      leg.position.set(Math.cos(a) * 2.1, 1.35, Math.sin(a) * 2.1);
      leg.rotation.z = -Math.cos(a) * 0.45;
      leg.rotation.x = Math.sin(a) * 0.45;
      const foot = new THREE.Mesh(padGeo, foilMat);
      foot.position.set(Math.cos(a) * 2.85, 0.08, Math.sin(a) * 2.85);
      lander.add(leg, foot);
    }
    lander.add(lBody, lTop, dish);
    lander.position.set(0, this.getMoonHeight(0, 0), 0);
    this.moonScene.add(lander);

    // Pragyan 6-Wheel Rover slowly cruising near lander
    const rDeck = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.5, 0.45, 1.0)), foilMat);
    rDeck.position.y = 0.62;
    const rPanel = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.4, 0.06, 0.95)), this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.7, roughness: 0.2 })));
    rPanel.position.set(0, 0.95, 0);
    rPanel.rotation.x = 0.22;
    const wheelGeo = this.trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10));
    wheelGeo.rotateX(Math.PI / 2);
    for (const wx of [-0.58, 0, 0.58]) {
      for (const wz of [-0.56, 0.56]) {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.position.set(wx, 0.25, wz);
        this.roverGroup.add(w);
      }
    }
    this.roverGroup.add(rDeck, rPanel);
    this.moonScene.add(this.roverGroup);

    // Indian Tricolor Flag (revealed on Plant Flag!)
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
      const r = radius + (i % 5) * 18;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * (radius === 320 ? 0.9 : 1) * (i % 2 === 0 ? 1 : -1);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = this.trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = this.trackMat(new THREE.PointsMaterial({ color: 0xf8fafc, size: 1.45, sizeAttenuation: true }));
    return new THREE.Points(geo, mat);
  }

  private getMoonHeight(x: number, z: number): number {
    const wave = Math.sin(x * 0.055) * Math.cos(z * 0.052) * 1.15;
    const crater1 = Math.max(0, 1 - Math.hypot(x - 16, z + 14) / 12);
    const crater2 = Math.max(0, 1 - Math.hypot(x + 22, z - 12) / 15);
    const flatCenter = Math.min(1, Math.hypot(x, z) / 10);
    return (wave - crater1 * 2.2 - crater2 * 2.6 + Math.pow(crater1, 0.4) * 0.5) * flatCenter;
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
      bodyTitle: this.mode === 'launch' ? 'Vikram-VI Liftoff!' : this.mode === 'moon' ? 'Chaand (Moon Surface)' : info.title,
      bodyFact: this.mode === 'launch' ? 'Antariksh ki taraf badh rahe hain...' : this.mode === 'moon' ? 'Low Gravity 0.16g · WASD chalne ke liye, Space jump!' : info.fact,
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
    this.flagGroup.position.set(this.moonX + Math.sin(this.moonYaw) * 1.4, this.getMoonHeight(this.moonX, this.moonZ), this.moonZ + Math.cos(this.moonYaw) * 1.4);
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
    this.orbitDist = Math.max(6, Math.min(175, this.orbitDist + deltaY * 0.06));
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
      const flicker = 0.85 + Math.sin(this.elapsed * 32) * 0.22;
      this.rocketPlume.scale.set(flicker, 0.9 + this.launchProgress * 0.7, flicker);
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

      // Subtle keyboard orbit controls
      this.orbitYaw -= input.right * dt * 1.45;
      this.orbitDist = Math.max(6, Math.min(180, this.orbitDist - input.fwd * dt * 28));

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

    // Playable Low-Gravity 3D Moon Surface
    const moveSpeed = 6.2;
    this.moonYaw -= input.right * dt * 2.2;
    const vx = Math.sin(this.moonYaw) * input.fwd * moveSpeed;
    const vz = Math.cos(this.moonYaw) * input.fwd * moveSpeed;
    this.moonX = Math.max(-72, Math.min(72, this.moonX + vx * dt));
    this.moonZ = Math.max(-72, Math.min(72, this.moonZ + vz * dt));
    const groundY = this.getMoonHeight(this.moonX, this.moonZ);
    const grounded = this.moonY <= groundY + 0.05;
    if (grounded && input.jump) {
      this.moonVy = 6.2; // floaty 0.16g moon hop!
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
      this.moonWalkPhase += dt * 7.5;
      this.moonStepAccum += dt;
      if (this.moonStepAccum > 0.48) {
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

    if (this.flagGroup.visible) {
      this.flagGroup.rotation.y = Math.sin(this.elapsed * 2.2) * 0.04;
    }

    const camBack = 7.8;
    const desiredCamX = this.moonX - Math.sin(this.moonYaw) * camBack;
    const desiredCamZ = this.moonZ - Math.cos(this.moonYaw) * camBack;
    const desiredCamY = this.moonY + 3.6 + Math.sin(this.orbitPitch) * 1.4;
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
