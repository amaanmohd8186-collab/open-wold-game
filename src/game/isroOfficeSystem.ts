import * as THREE from 'three';

export const ISRO_OFFICE_ANCHOR = { x: -44, z: -26, yaw: 0 };

interface ArticulatedAstronaut {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  head: THREE.Group;
  beaconMat: THREE.MeshBasicMaterial;
  basePos: THREE.Vector3;
  mode: 'turntable' | 'zerog' | 'greeter';
}

export interface ISROOfficeUiState {
  astronautSuitActive: boolean;
  zeroGRotationPaused: boolean;
  activeControlMode: 'orbit' | 'moon' | 'telemetry';
}

export class ISROOfficeSystem {
  private readonly root = new THREE.Group();
  private readonly officeGroup = new THREE.Group();
  private readonly worldGroup: THREE.Group;
  private readonly getSurfaceHeight: (x: number, z: number) => number;

  private elapsed = 0;
  private disposed = false;

  // Live animated displays & holograms
  private screenCanvas!: HTMLCanvasElement;
  private screenCtx: CanvasRenderingContext2D | null = null;
  private screenTex!: THREE.CanvasTexture;
  private screenDrawAccum = 0;
  private holoEarth!: THREE.Mesh;
  private holoOrbitRing!: THREE.Mesh;
  private holoMoonPivot!: THREE.Group;
  private turntable!: THREE.Group;
  private dishPivot!: THREE.Group;

  // 3D Astronaut characters
  private readonly astronauts: ArticulatedAstronaut[] = [];

  // Toggleable wearable 3D Astronaut Suit attached to the player rig
  private playerSuitGroup: THREE.Group | null = null;
  private attachedRigRoot: THREE.Group | null = null;
  private astronautSuitActive = false;
  private zeroGRotationPaused = false;
  private activeControlMode: 'orbit' | 'moon' | 'telemetry' = 'orbit';

  // Reusable textures for disposal
  private readonly ownedTextures: THREE.Texture[] = [];

  constructor(
    worldGroup: THREE.Group,
    getSurfaceHeight: (x: number, z: number) => number,
  ) {
    this.worldGroup = worldGroup;
    this.getSurfaceHeight = getSurfaceHeight;
    this.root.name = 'isro_office_system';
    this.root.add(this.officeGroup);
    this.worldGroup.add(this.root);

    this.buildISROOfficeComplex();
    this.redrawTelemetryScreen();
  }

  private createSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#091529';
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 0, 14, 128);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(498, 0, 14, 128);
      ctx.strokeStyle = 'rgba(56,189,248,0.65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 10, 476, 108);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 42px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);

      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(subtitle, 256, 92);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.ownedTextures.push(tex);
    return tex;
  }

  private createFlagBadgeTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 48;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 0, 64, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 16, 64, 16);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, 32, 64, 16);
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32, 24, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.ownedTextures.push(tex);
    return tex;
  }

  private createAstronautMesh(scale = 1): ArticulatedAstronaut & { group: THREE.Group } {
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const suitWhite = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.36,
      metalness: 0.14,
    });
    const suitJoint = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.62,
      metalness: 0.25,
    });
    const orangeAccent = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.42,
      metalness: 0.18,
    });
    const goldVisor = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.96,
    });
    const badgeMat = new THREE.MeshBasicMaterial({ map: this.createFlagBadgeTexture() });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

    // Torso & Chest Control Module (DCM)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.44), suitWhite);
    torso.position.y = 1.28;
    torso.castShadow = true;
    group.add(torso);

    const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.14), suitJoint);
    chestBox.position.set(0, 1.32, 0.26);
    group.add(chestBox);

    const chestLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), beaconMat);
    chestLight.position.set(0.08, 1.36, 0.34);
    group.add(chestLight);

    const flagPatch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.025), badgeMat);
    flagPatch.position.set(-0.19, 1.48, 0.23);
    group.add(flagPatch);

    // Belt ring with saffron stripe
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.46), orangeAccent);
    belt.position.y = 0.88;
    group.add(belt);

    // PLSS Life-Support Backpack
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.32), suitWhite);
    pack.position.set(0, 1.36, -0.34);
    pack.castShadow = true;
    group.add(pack);

    const packStripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.34), orangeAccent);
    packStripe.position.set(0, 1.56, -0.34);
    group.add(packStripe);

    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), suitJoint);
    antenna.position.set(0.22, 1.88, -0.36);
    group.add(antenna);

    // Articulated Head & Gold Reflective Visor Helmet
    const head = new THREE.Group();
    head.position.set(0, 1.72, 0);
    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 18), orangeAccent);
    neckRing.rotation.x = Math.PI / 2;
    head.add(neckRing);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), suitWhite);
    helmet.position.y = 0.28;
    helmet.castShadow = true;
    head.add(helmet);
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 14, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.22, Math.PI * 0.56),
      goldVisor,
    );
    visor.position.set(0, 0.28, 0.09);
    head.add(visor);
    const sideLamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), beaconMat);
    sideLamp.position.set(0.3, 0.34, 0.05);
    head.add(sideLamp);
    group.add(head);

    // Articulated Arms
    const buildArm = (side: -1 | 1): THREE.Group => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.44, 1.56, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), orangeAccent);
      armPivot.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.36, 10), suitWhite);
      upper.position.y = -0.22;
      armPivot.add(upper);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), suitJoint);
      elbow.position.y = -0.42;
      armPivot.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.34, 10), suitWhite);
      fore.position.y = -0.6;
      armPivot.add(fore);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), orangeAccent);
      glove.position.y = -0.8;
      armPivot.add(glove);
      return armPivot;
    };
    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    group.add(leftArm, rightArm);

    // Articulated Legs & Boots
    const buildLeg = (side: -1 | 1): THREE.Group => {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.2, 0.82, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.4, 10), suitWhite);
      thigh.position.y = -0.2;
      legPivot.add(thigh);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), suitJoint);
      knee.position.y = -0.42;
      legPivot.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.36, 10), suitWhite);
      shin.position.y = -0.62;
      legPivot.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), suitJoint);
      boot.position.set(0, -0.78, 0.05);
      legPivot.add(boot);
      return legPivot;
    };
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);
    group.add(leftLeg, rightLeg);

    return {
      group,
      root: group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      head,
      beaconMat,
      basePos: new THREE.Vector3(),
      mode: 'greeter',
    };
  }

  private buildISROOfficeComplex(): void {
    const gy = this.getSurfaceHeight(ISRO_OFFICE_ANCHOR.x, ISRO_OFFICE_ANCHOR.z);
    this.officeGroup.position.set(ISRO_OFFICE_ANCHOR.x, gy, ISRO_OFFICE_ANCHOR.z);
    this.officeGroup.name = 'isro_hq_office_campus';

    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.08 });
    const darkFloorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.25 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72, metalness: 0.05 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.88 });
    const accentOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38, metalness: 0.2 });
    const accentCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.25,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });

    // 1. Elevated Office Courtyard Plinth (28m x 22m)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 0.34, 22), marbleMat);
    plinth.position.y = 0.17;
    plinth.receiveShadow = true;
    this.officeGroup.add(plinth);

    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.38, 16.4), darkFloorMat);
    interiorFloor.position.set(0, 0.19, -1.6);
    interiorFloor.receiveShadow = true;
    this.officeGroup.add(interiorFloor);

    // Glowing cyan entrance walkway stripes
    for (const sx of [-2.4, 2.4]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 5.2), accentCyan);
      strip.position.set(sx, 0.18, 8.2);
      this.officeGroup.add(strip);
    }

    // 2. Office Building Structure — Open-Front Modern Glass Headquarters
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 7.6, 0.6), concreteMat);
    backWall.position.set(0, 3.9, -9.6);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.officeGroup.add(backWall);

    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.6, 16.8), concreteMat);
      sideWall.position.set(side * 11.7, 3.9, -1.5);
      sideWall.castShadow = true;
      this.officeGroup.add(sideWall);

      // Front glass curtain wing leaving wide central entrance open
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.2, 0.18), glassMat);
      frontGlass.position.set(side * 8.1, 3.9, 6.7);
      this.officeGroup.add(frontGlass);

      // Architectural orange vertical fins
      for (const fx of [4.8, 8.0, 11.2]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.6, 0.42), accentOrange);
        mullion.position.set(side * fx, 3.9, 6.72);
        this.officeGroup.add(mullion);
      }
    }

    // Flat overhanging cantilevered roof canopy
    const roof = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.72, 19.6), marbleMat);
    roof.position.set(0, 7.9, -0.8);
    roof.castShadow = true;
    this.officeGroup.add(roof);

    const roofFascia = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.24, 19.8), accentOrange);
    roofFascia.position.set(0, 7.6, -0.8);
    this.officeGroup.add(roofFascia);

    // Rooftop Deep-Space Dish Antenna (slow scanning rotation)
    const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 1.8, 10), steelMat);
    dishBase.position.set(-7.5, 9.1, -5.2);
    this.officeGroup.add(dishBase);

    this.dishPivot = new THREE.Group();
    this.dishPivot.position.set(-7.5, 10.1, -5.2);
    const dishBowl = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
      marbleMat,
    );
    dishBowl.rotation.x = Math.PI * 0.75;
    this.dishPivot.add(dishBowl);
    this.officeGroup.add(this.dishPivot);

    // Static Rooftop Indian Tricolor Flagpole
    const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 8), steelMat);
    fPole.position.set(9.2, 10.4, 5.2);
    this.officeGroup.add(fPole);
    const flagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.35, 0.08),
      new THREE.MeshBasicMaterial({ map: this.createFlagBadgeTexture() }),
    );
    flagMesh.position.set(10.35, 11.9, 5.2);
    this.officeGroup.add(flagMesh);

    // Illuminated ISRO HQ — Antariksh Bhavan Signboard
    const signTex = this.createSignTexture('ISRO HQ • ANTARIKSH BHAVAN', 'MISSION CONTROL & 3D ASTRONAUT LAB');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 2.0, 0.34),
      [
        steelMat,
        steelMat,
        steelMat,
        steelMat,
        new THREE.MeshBasicMaterial({ map: signTex }),
        new THREE.MeshBasicMaterial({ map: signTex }),
      ],
    );
    signBoard.position.set(0, 8.95, 8.85);
    this.officeGroup.add(signBoard);

    // Crisp Office Interior Lighting
    const officeLightA = new THREE.PointLight(0xe0f2fe, 2.4, 34, 1.2);
    officeLightA.position.set(-4, 6.4, -1.5);
    const officeLightB = new THREE.PointLight(0xfef3c7, 2.2, 34, 1.2);
    officeLightB.position.set(4.5, 6.4, 1.0);
    this.officeGroup.add(officeLightA, officeLightB);

    // 3. Giant Mission Control Wall Display (Live Canvas Telemetry!)
    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 512;
    this.screenCanvas.height = 224;
    this.screenCtx = this.screenCanvas.getContext('2d');
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.ownedTextures.push(this.screenTex);

    const wallScreenMat = new THREE.MeshBasicMaterial({ map: this.screenTex });
    const wallScreen = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 4.6, 0.14),
      [darkFloorMat, darkFloorMat, darkFloorMat, darkFloorMat, wallScreenMat, darkFloorMat],
    );
    wallScreen.position.set(0, 4.35, -9.22);
    this.officeGroup.add(wallScreen);

    // 4. Mission Control Scientist Desks & Dual Monitors (2 rows x 3 desks)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.35 });
    const monitorMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
    for (const rz of [-6.2, -3.5]) {
      for (const rx of [-6.2, 0, 6.2]) {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.84, 1.15), deskMat);
        desk.position.set(rx, 0.78, rz);
        this.officeGroup.add(desk);

        // Dual office monitors
        for (const mx of [-0.62, 0.62]) {
          const mon = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.08), monitorMat);
          mon.position.set(rx + mx, 1.54, rz - 0.25);
          this.officeGroup.add(mon);
        }
        // Ergonomic office chair
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.92, 0.65), accentOrange);
        chair.position.set(rx, 0.82, rz + 0.86);
        this.officeGroup.add(chair);
      }
    }

    // 5. Center Holographic Earth & Moon Orbit Globe
    const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.8, 0.62, 20), steelMat);
    holoBase.position.set(0, 0.66, 1.0);
    this.officeGroup.add(holoBase);

    this.holoEarth = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 22, 18),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.45,
        wireframe: true,
      }),
    );
    this.holoEarth.position.set(0, 2.55, 1.0);
    this.officeGroup.add(this.holoEarth);

    this.holoOrbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.035, 8, 42),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }),
    );
    this.holoOrbitRing.rotation.x = Math.PI * 0.42;
    this.holoOrbitRing.position.set(0, 2.55, 1.0);
    this.officeGroup.add(this.holoOrbitRing);

    this.holoMoonPivot = new THREE.Group();
    this.holoMoonPivot.position.set(0, 2.55, 1.0);
    const miniMoon = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }),
    );
    miniMoon.position.set(1.92, 0, 0);
    this.holoMoonPivot.add(miniMoon);
    this.officeGroup.add(this.holoMoonPivot);

    // 6. Left Wing Showcase: Hero 3D Astronaut on Rotating Turntable
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.05, 0.44, 24), steelMat);
    tBase.position.set(-7.6, 0.56, 2.2);
    this.officeGroup.add(tBase);

    const tGlow = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.06, 8, 32),
      accentCyan,
    );
    tGlow.rotation.x = Math.PI / 2;
    tGlow.position.set(-7.6, 0.79, 2.2);
    this.officeGroup.add(tGlow);

    this.turntable = new THREE.Group();
    this.turntable.position.set(-7.6, 0.78, 2.2);
    const astroDisplay = this.createAstronautMesh(1.32);
    astroDisplay.mode = 'turntable';
    astroDisplay.basePos.set(0, 0, 0);
    this.turntable.add(astroDisplay.group);
    this.officeGroup.add(this.turntable);
    this.astronauts.push(astroDisplay);

    // 7. Right Wing Showcase: Glass Zero-G Chamber with Floating 3D Astronaut
    const chamberGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 5.4, 24, 1, true), glassMat);
    chamberGlass.position.set(7.6, 3.1, 2.2);
    this.officeGroup.add(chamberGlass);
    const chamberTop = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.24, 24), steelMat);
    chamberTop.position.set(7.6, 5.8, 2.2);
    this.officeGroup.add(chamberTop);

    const astroZeroG = this.createAstronautMesh(1.22);
    astroZeroG.mode = 'zerog';
    astroZeroG.basePos.set(7.6, 2.0, 2.2);
    astroZeroG.group.position.copy(astroZeroG.basePos);
    this.officeGroup.add(astroZeroG.group);
    this.astronauts.push(astroZeroG);

    // 8. Outdoor Plaza Greeting 3D Astronaut waving at visitors
    const astroPlaza = this.createAstronautMesh(1.18);
    astroPlaza.mode = 'greeter';
    astroPlaza.basePos.set(4.2, 0.34, 8.6);
    astroPlaza.group.position.copy(astroPlaza.basePos);
    this.officeGroup.add(astroPlaza.group);
    this.astronauts.push(astroPlaza);
  }

  private redrawTelemetryScreen(): void {
    const ctx = this.screenCtx;
    if (!ctx) return;

    ctx.fillStyle = '#061121';
    ctx.fillRect(0, 0, 512, 224);

    // Subtle telemetry grid
    ctx.strokeStyle = 'rgba(56,189,248,0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 224);
      ctx.stroke();
    }
    for (let y = 0; y <= 224; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Header
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('ISRO LIVE TELEMETRY • GAGANYAAN CREW STATUS', 16, 26);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`MODE: ${this.activeControlMode.toUpperCase()}`, 370, 26);

    // Orbital sine track curve
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 20; x <= 320; x += 6) {
      const y = 122 + Math.sin(x * 0.032 + this.elapsed * 1.4) * 44;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Moving spacecraft dot
    const dotX = 20 + ((this.elapsed * 45) % 300);
    const dotY = 122 + Math.sin(dotX * 0.032 + this.elapsed * 1.4) * 44;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Right status readouts
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px monospace';
    const altKm = (402 + Math.sin(this.elapsed * 0.5) * 4).toFixed(1);
    const velKms = (7.66 + Math.cos(this.elapsed * 0.7) * 0.04).toFixed(2);
    ctx.fillText(`ALT : ${altKm} KM`, 350, 72);
    ctx.fillText(`VEL : ${velKms} KM/S`, 350, 102);
    ctx.fillText('O2  : 99.4% OK', 350, 132);
    ctx.fillText('SUIT: ACTIVE 3D', 350, 162);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('NO ROCKET LAUNCH', 350, 192);

    this.screenTex.needsUpdate = true;
  }

  public togglePlayerAstronautSuit(playerRigGroup: THREE.Group | null): boolean {
    if (!playerRigGroup) return this.astronautSuitActive;

    this.astronautSuitActive = !this.astronautSuitActive;
    if (this.astronautSuitActive) {
      if (!this.playerSuitGroup) {
        const suit = this.createAstronautMesh(1.0);
        this.playerSuitGroup = suit.group;
        this.playerSuitGroup.name = 'player_3d_astronaut_suit';
      }
      if (this.attachedRigRoot !== playerRigGroup) {
        this.attachedRigRoot?.remove(this.playerSuitGroup);
        playerRigGroup.add(this.playerSuitGroup);
        this.attachedRigRoot = playerRigGroup;
      }
      this.playerSuitGroup.visible = true;
    } else if (this.playerSuitGroup) {
      this.playerSuitGroup.visible = false;
    }
    return this.astronautSuitActive;
  }

  public toggleZeroGPause(): boolean {
    this.zeroGRotationPaused = !this.zeroGRotationPaused;
    return this.zeroGRotationPaused;
  }

  public cycleControlMode(): 'orbit' | 'moon' | 'telemetry' {
    this.activeControlMode =
      this.activeControlMode === 'orbit'
        ? 'moon'
        : this.activeControlMode === 'moon'
          ? 'telemetry'
          : 'orbit';
    this.redrawTelemetryScreen();
    return this.activeControlMode;
  }

  public getUiState(): ISROOfficeUiState {
    return {
      astronautSuitActive: this.astronautSuitActive,
      zeroGRotationPaused: this.zeroGRotationPaused,
      activeControlMode: this.activeControlMode,
    };
  }

  public update(params: { dt: number; isMainOutdoor: boolean }): void {
    if (this.disposed) return;
    const { dt, isMainOutdoor } = params;
    this.elapsed += dt;

    this.root.visible = isMainOutdoor;
    if (!isMainOutdoor) return;

    // Live Mission Control screen redraw (~10 Hz to stay super light on GPU)
    this.screenDrawAccum += dt;
    if (this.screenDrawAccum >= 0.1) {
      this.screenDrawAccum = 0;
      this.redrawTelemetryScreen();
    }

    // Holographic Earth & Moon Globe rotation
    this.holoEarth.rotation.y += dt * 0.45;
    this.holoOrbitRing.rotation.z += dt * 0.25;
    this.holoMoonPivot.rotation.y += dt * 0.9;
    this.dishPivot.rotation.y = Math.sin(this.elapsed * 0.35) * 0.6;

    // Rotating astronaut turntable
    if (!this.zeroGRotationPaused) {
      this.turntable.rotation.y += dt * 0.55;
    }

    // Articulated 3D Astronaut Animations
    for (const a of this.astronauts) {
      if (a.mode === 'turntable') {
        a.rightArm.rotation.z = -2.2 + Math.sin(this.elapsed * 2.2) * 0.14;
        a.leftArm.rotation.z = 0.22;
        a.head.rotation.y = Math.sin(this.elapsed * 1.1) * 0.25;
      } else if (a.mode === 'zerog') {
        if (!this.zeroGRotationPaused) {
          a.root.position.y = a.basePos.y + Math.sin(this.elapsed * 1.35) * 0.38;
          a.root.rotation.y = this.elapsed * 0.48;
          a.root.rotation.x = Math.sin(this.elapsed * 0.9) * 0.22;
          a.leftArm.rotation.z = 0.72 + Math.sin(this.elapsed * 1.7) * 0.35;
          a.rightArm.rotation.z = -0.72 - Math.cos(this.elapsed * 1.7) * 0.35;
          a.leftLeg.rotation.x = Math.sin(this.elapsed * 1.5) * 0.28;
          a.rightLeg.rotation.x = -Math.sin(this.elapsed * 1.5) * 0.28;
        }
      } else {
        // Greeter astronaut waving warmly at plaza entrance
        a.rightArm.rotation.z = -2.35 + Math.sin(this.elapsed * 4.5) * 0.38;
        a.head.rotation.y = Math.sin(this.elapsed * 1.6) * 0.22;
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    if (this.playerSuitGroup && this.attachedRigRoot) {
      this.attachedRigRoot.remove(this.playerSuitGroup);
    }
    this.ownedTextures.forEach((t) => t.dispose());
    this.worldGroup.remove(this.root);
    this.root.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
  }
}
