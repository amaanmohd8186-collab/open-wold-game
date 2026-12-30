import * as THREE from 'three';
import type { VehicleKind } from './types';

function makeArenaSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 1008, 240);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 62px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 512, 118);
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(subtitle, 512, 185);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface StuntChampionshipHudState {
  active: boolean;
  insideArena: boolean;
  mode: 'rickshaw' | 'thar_4x4' | 'free';
  ringsCleared: number;
  totalRings: number;
  bestJumpDistM: number;
  currentJumpDistM: number;
  bestTimeSec: number;
  runTimeSec: number;
  flipsTotal: number;
  lastBadge: string;
}

export interface StuntChampionshipCallbacks {
  onRingCleared: (index: number, total: number, rewardCash: number) => void;
  onMegaJumpLanded: (distM: number, isNewBest: boolean, bonusCash: number) => void;
  onChampionshipComplete: (timeSec: number, rewardCash: number) => void;
  onBoostPad: () => void;
}

interface StuntRingUnit {
  group: THREE.Group;
  torusMat: THREE.MeshStandardMaterial;
  haloMat: THREE.MeshBasicMaterial;
  x: number;
  y: number;
  z: number;
  radius: number;
  cleared: boolean;
}

const ARENA_MIN_X = 126;
const ARENA_MAX_X = 178;
const ARENA_MIN_Z = 66;
const ARENA_MAX_Z = 140;
const DECK_Y = 0.35;

export class BharatStuntChampionshipPack {
  public readonly group = new THREE.Group();

  private ownedGeometries: THREE.BufferGeometry[] = [];
  private ownedMaterials: THREE.Material[] = [];
  private ownedTextures: THREE.Texture[] = [];

  private rings: StuntRingUnit[] = [];
  private boostPads: Array<{ x: number; z: number; halfW: number; halfL: number; mat: THREE.MeshBasicMaterial }> = [];

  private active = false;
  private mode: 'rickshaw' | 'thar_4x4' | 'free' = 'free';
  private insideArena = false;
  private bestJumpDistM = 0;
  private currentJumpDistM = 0;
  private bestTimeSec = 0;
  private runTimeSec = 0;
  private flipsTotal = 0;
  private lastBadge = 'DRIVE TO STUNT PARK';

  // Jump tracking
  private wasAirborne = false;
  private takeoffX = 0;
  private takeoffZ = 0;
  private peakHeight = 0;
  private boostCooldown = 0;

  private readonly cb: StuntChampionshipCallbacks;

  constructor(cb: StuntChampionshipCallbacks) {
    this.cb = cb;
    this.buildArena();
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeometries.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMaterials.push(m);
    return m;
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.ownedTextures.push(t);
    return t;
  }

  private buildArena(): void {
    const cx = (ARENA_MIN_X + ARENA_MAX_X) * 0.5; // 152
    const cz = (ARENA_MIN_Z + ARENA_MAX_Z) * 0.5; // 103
    const deckW = ARENA_MAX_X - ARENA_MIN_X; // 52
    const deckL = ARENA_MAX_Z - ARENA_MIN_Z; // 74

    const concreteMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 }));
    const asphaltMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }));
    const steelMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.75 }));
    const yellowMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12, emissiveIntensity: 0.45, roughness: 0.4 }),
    );
    const cyanNeonMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5, roughness: 0.25 }),
    );
    const orangeNeonMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.4, roughness: 0.25 }),
    );

    // 1. Main elevated steel-concrete Stunt Deck + Concrete Pilings into the ocean
    const deck = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(deckW, 1.4, deckL)), concreteMat);
    deck.position.set(cx, DECK_Y - 0.7, cz);
    deck.receiveShadow = true;
    this.group.add(deck);

    const trackSurface = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(deckW - 3.2, 0.08, deckL - 3.2)), asphaltMat);
    trackSurface.position.set(cx, DECK_Y + 0.04, cz);
    trackSurface.receiveShadow = true;
    this.group.add(trackSurface);

    const pilingGeo = this.trackGeo(new THREE.CylinderGeometry(0.65, 0.85, 5.5, 8));
    for (const px of [129, 152, 175]) {
      for (const pz of [70, 92, 114, 136]) {
        const p = new THREE.Mesh(pilingGeo, steelMat);
        p.position.set(px, -2.5, pz);
        this.group.add(p);
      }
    }

    // Perimeter glowing safety curbs (with gap at West causeway entrance z: 118..130)
    const curbN = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(deckW, 0.55, 0.8)), yellowMat);
    curbN.position.set(cx, DECK_Y + 0.27, ARENA_MIN_Z + 0.4);
    const curbS = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(deckW, 0.55, 0.8)), yellowMat);
    curbS.position.set(cx, DECK_Y + 0.27, ARENA_MAX_Z - 0.4);
    const curbE = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.8, 0.55, deckL)), yellowMat);
    curbE.position.set(ARENA_MAX_X - 0.4, DECK_Y + 0.27, cz);
    const curbW1 = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.8, 0.55, 50)), yellowMat);
    curbW1.position.set(ARENA_MIN_X + 0.4, DECK_Y + 0.27, 91);
    const curbW2 = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.8, 0.55, 8)), yellowMat);
    curbW2.position.set(ARENA_MIN_X + 0.4, DECK_Y + 0.27, 136);
    this.group.add(curbN, curbS, curbE, curbW1, curbW2);

    // 2. Connector Causeway Bridge from Vice Port East Quay (x: 116..126, z: 118..130)
    const bridge = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(12, 0.75, 12)), concreteMat);
    bridge.position.set(121, DECK_Y - 0.25, 124);
    bridge.receiveShadow = true;
    const bridgeStripe = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(11.6, 0.08, 0.6)), cyanNeonMat);
    bridgeStripe.position.set(121, DECK_Y + 0.14, 124);
    this.group.add(bridge, bridgeStripe);

    // 3. Championship Overhead Gantry Gate at Run-up Start (x: 152, z: 131)
    const gantry = new THREE.Group();
    gantry.position.set(cx, DECK_Y, 131);
    for (const px of [-13.5, 13.5]) {
      const leg = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.9, 8.2, 0.9)), steelMat);
      leg.position.set(px, 4.1, 0);
      gantry.add(leg);
    }
    const headerBar = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(28.5, 1.9, 1.1)), concreteMat);
    headerBar.position.set(0, 7.6, 0);
    const signTex = this.trackTex(
      makeArenaSignTexture('BHARAT STUNT CHAMPIONSHIP', 'AUTO-RICKSHAW & THAR MEGA-RAMP'),
    );
    const signFace = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(24.5, 1.55, 0.18)),
      this.trackMat(new THREE.MeshBasicMaterial({ map: signTex })),
    );
    signFace.position.set(0, 7.6, -0.6);
    const signBack = signFace.clone();
    signBack.position.set(0, 7.6, 0.6);
    gantry.add(headerBar, signFace, signBack);
    this.group.add(gantry);

    // 4. Sculpted Main Mega-Ramp (x: 138..149, z: 128 down to 100 -> peaks at y=9.8m heading -Z)
    this.buildSlopedRampMesh(143.5, 128, 100, 10.6, DECK_Y, 9.8, orangeNeonMat, steelMat, asphaltMat);

    // 5. Secondary Thar & Superbike Sky-Jump Ramp (x: 158..167, z: 126 down to 105 -> peaks at y=6.8m)
    this.buildSlopedRampMesh(162.5, 126, 105, 8.6, DECK_Y, 6.8, cyanNeonMat, steelMat, asphaltMat);

    // 6. Sloped Cushioned Landing Deck (x: 135..170, z: 88 down to 70 -> descends from y=3.6m at z=88 to y=0.35m at z=70)
    this.buildSlopedRampMesh(152.5, 70, 88, 34, DECK_Y, 3.6, yellowMat, steelMat, asphaltMat);

    // 7. Launch Boost Chevron Pads along run-ups
    const padCoords = [
      { x: 143.5, z: 125, hw: 4.2, hl: 3.4 },
      { x: 143.5, z: 112, hw: 4.2, hl: 3.2 },
      { x: 162.5, z: 123, hw: 3.5, hl: 3.2 },
    ];
    for (const pc of padCoords) {
      const mat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.9 }));
      const baseY = this.getHeightAt(pc.x, pc.z) ?? DECK_Y;
      const pad = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(pc.hw * 2, 0.14, pc.hl * 2)), mat);
      pad.position.set(pc.x, baseY + 0.08, pc.z);
      if (pc.z < 120) pad.rotation.x = 0.28;
      this.group.add(pad);
      this.boostPads.push({ x: pc.x, z: pc.z, halfW: pc.hw, halfL: pc.hl, mat });
    }

    // 8. 8 Floating Neon Stunt Rings (jump arcs + return circuit)
    const ringPoints: Array<[number, number, number, number]> = [
      [143.5, 11.4, 96, 4.4],
      [143.5, 13.6, 88, 4.6],
      [143.5, 10.2, 80, 4.6],
      [162.5, 9.2, 99, 4.2],
      [162.5, 10.6, 90, 4.4],
      [152.5, 3.6, 72, 4.8],
      [172.0, 2.8, 102, 4.4],
      [131.5, 2.8, 104, 4.4],
    ];
    const torusGeo = this.trackGeo(new THREE.TorusGeometry(1, 0.12, 10, 28));
    const haloGeo = this.trackGeo(new THREE.RingGeometry(0.68, 0.98, 24));
    for (let i = 0; i < ringPoints.length; i++) {
      const [rx, ry, rz, rad] = ringPoints[i];
      const rg = new THREE.Group();
      rg.position.set(rx, ry, rz);
      const torusMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: i < 5 ? 0xfacc15 : 0x22d3ee,
          emissive: i < 5 ? 0xf59e0b : 0x06b6d4,
          emissiveIntensity: 1.5,
          roughness: 0.25,
        }),
      );
      const haloMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: i < 5 ? 0xfde047 : 0x67e8f9,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const torus = new THREE.Mesh(torusGeo, torusMat);
      torus.scale.setScalar(rad);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.scale.setScalar(rad);
      rg.add(torus, halo);
      this.group.add(rg);
      this.rings.push({ group: rg, torusMat, haloMat, x: rx, y: ry, z: rz, radius: rad + 1.15, cleared: false });
    }
  }

  private buildSlopedRampMesh(
    cx: number,
    zLow: number,
    zHigh: number,
    width: number,
    yLow: number,
    yHigh: number,
    railMat: THREE.Material,
    steelMat: THREE.Material,
    deckMat: THREE.Material,
  ): void {
    const dz = zHigh - zLow;
    const dy = yHigh - yLow;
    const len = Math.hypot(dz, dy);
    const angle = Math.atan2(dy, dz);
    const midZ = (zLow + zHigh) * 0.5;
    const midY = (yLow + yHigh) * 0.5;

    const slope = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(width, 0.45, len)), deckMat);
    slope.position.set(cx, midY - 0.16, midZ);
    slope.rotation.x = angle;
    slope.castShadow = true;
    slope.receiveShadow = true;
    this.group.add(slope);

    for (const sideX of [cx - width * 0.5 + 0.18, cx + width * 0.5 - 0.18]) {
      const rail = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.35, 0.52, len)), railMat);
      rail.position.set(sideX, midY + 0.16, midZ);
      rail.rotation.x = angle;
      this.group.add(rail);
    }

    // Steel truss support struts under the elevated crest
    for (const frac of [0.55, 0.94]) {
      const sz = zLow + dz * frac;
      const sy = yLow + dy * frac;
      const h = Math.max(0.6, sy - DECK_Y);
      for (const sideX of [cx - width * 0.4, cx + width * 0.4]) {
        const strut = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.45, h, 0.45)), steelMat);
        strut.position.set(sideX, DECK_Y + h * 0.5, sz);
        this.group.add(strut);
      }
    }
  }

  public isOnDeck(x: number, z: number): boolean {
    if (x >= ARENA_MIN_X && x <= ARENA_MAX_X && z >= ARENA_MIN_Z && z <= ARENA_MAX_Z) return true;
    // West connector bridge
    if (x >= 115 && x <= 127 && z >= 117 && z <= 131) return true;
    return false;
  }

  public getHeightAt(x: number, z: number): number | null {
    // Connector causeway bridge
    if (x >= 115 && x <= 127 && z >= 117 && z <= 131) {
      return DECK_Y;
    }
    if (x < ARENA_MIN_X || x > ARENA_MAX_X || z < ARENA_MIN_Z || z > ARENA_MAX_Z) {
      return null;
    }
    let h = DECK_Y;
    // Main Mega-Ramp: x in [138.2..148.8], z in [100..128] rising toward z=100
    if (x >= 138.2 && x <= 148.8 && z >= 100 && z <= 128) {
      const t = (128 - z) / 28;
      h = Math.max(h, DECK_Y + t * (9.8 - DECK_Y));
    }
    // Secondary Thar/Bike Sky-Jump Ramp: x in [158.2..166.8], z in [105..126] rising toward z=105
    if (x >= 158.2 && x <= 166.8 && z >= 105 && z <= 126) {
      const t = (126 - z) / 21;
      h = Math.max(h, DECK_Y + t * (6.8 - DECK_Y));
    }
    // Sloped Cushioned Landing Deck: x in [135.5..169.5], z in [70..88] highest at z=88
    if (x >= 135.5 && x <= 169.5 && z >= 70 && z <= 88) {
      const t = (z - 70) / 18;
      h = Math.max(h, DECK_Y + t * (3.6 - DECK_Y));
    }
    return h;
  }

  public getArenaSpawnPoint(): { x: number; y: number; z: number; heading: number } {
    return { x: 143.5, y: DECK_Y + 0.1, z: 135, heading: Math.PI };
  }

  public startChallenge(mode: 'rickshaw' | 'thar_4x4' | 'free'): void {
    this.active = true;
    this.mode = mode;
    this.runTimeSec = 0;
    this.currentJumpDistM = 0;
    this.flipsTotal = 0;
    this.wasAirborne = false;
    this.lastBadge =
      mode === 'rickshaw'
        ? 'AUTO-RICKSHAW STUNT RUN!'
        : mode === 'thar_4x4'
          ? 'THAR 4X4 MEGA-RAMP RUN!'
          : 'STUNT CHAMPIONSHIP LIVE!';
    for (const r of this.rings) {
      r.cleared = false;
      r.group.visible = true;
      r.torusMat.emissiveIntensity = 1.5;
      r.haloMat.opacity = 0.28;
    }
  }

  public update(input: {
    dt: number;
    elapsed: number;
    isVisible: boolean;
    playerX: number;
    playerY: number;
    playerZ: number;
    isDriving: boolean;
    speedKmh: number;
    vehicleKind: VehicleKind | null;
    vy: number;
    isAirborne: boolean;
    flipRad: number;
  }): { boostSpeedDelta: number; boostVyDelta: number } {
    this.group.visible = input.isVisible;
    if (!input.isVisible) {
      return { boostSpeedDelta: 0, boostVyDelta: 0 };
    }

    this.insideArena = this.isOnDeck(input.playerX, input.playerZ);
    if (this.insideArena && !this.active && input.isDriving) {
      this.active = true;
      this.mode =
        input.vehicleKind === 'rickshaw'
          ? 'rickshaw'
          : input.vehicleKind === 'thar_4x4'
            ? 'thar_4x4'
            : 'free';
      this.runTimeSec = 0;
      this.lastBadge = 'STUNT PARK ACTIVE · HIT BOOST PADS!';
    }

    if (this.active && this.insideArena) {
      this.runTimeSec += input.dt;
    }

    // Pulse boost chevrons + detect boost trigger
    if (this.boostCooldown > 0) this.boostCooldown -= input.dt;
    let boostSpeedDelta = 0;
    let boostVyDelta = 0;
    for (let i = 0; i < this.boostPads.length; i++) {
      const bp = this.boostPads[i];
      bp.mat.opacity = 0.65 + 0.3 * Math.sin(input.elapsed * 7 + i);
      if (
        input.isDriving &&
        this.boostCooldown <= 0 &&
        Math.abs(input.playerX - bp.x) <= bp.halfW &&
        Math.abs(input.playerZ - bp.z) <= bp.halfL
      ) {
        this.boostCooldown = 0.7;
        boostSpeedDelta = 11.5;
        boostVyDelta = 2.6;
        this.lastBadge = 'NITRO BOOST PAD!';
        this.cb.onBoostPad();
      }
    }

    // Animate stunt rings + detect ring clear
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (!r.cleared) {
        r.group.rotation.z = input.elapsed * 1.4 + i * 0.5;
        r.haloMat.opacity = 0.22 + 0.14 * Math.sin(input.elapsed * 5 + i);
        const dist = Math.hypot(input.playerX - r.x, input.playerY + 0.9 - r.y, input.playerZ - r.z);
        if (input.isDriving && dist <= r.radius) {
          r.cleared = true;
          r.group.visible = false;
          const clearedCount = this.rings.filter((ring) => ring.cleared).length;
          this.lastBadge = `RING ${clearedCount}/${this.rings.length} CLEARED!`;
          this.cb.onRingCleared(clearedCount, this.rings.length, 450);
          if (clearedCount === this.rings.length) {
            const t = Math.round(this.runTimeSec * 10) / 10;
            if (this.bestTimeSec === 0 || t < this.bestTimeSec) this.bestTimeSec = t;
            this.lastBadge = `CHAMPIONSHIP CLEAR (${t}s)!`;
            this.cb.onChampionshipComplete(t, 3500);
          }
        }
      }
    }

    // Air jump distance & flip tracking when launching off arena ramps
    if (this.insideArena && input.isDriving) {
      if (input.isAirborne && !this.wasAirborne && input.speedKmh > 35) {
        this.wasAirborne = true;
        this.takeoffX = input.playerX;
        this.takeoffZ = input.playerZ;
        this.peakHeight = input.playerY;
        this.currentJumpDistM = 0;
        this.lastBadge = 'MEGA-RAMP LAUNCH!';
      } else if (this.wasAirborne) {
        this.currentJumpDistM = Math.round(Math.hypot(input.playerX - this.takeoffX, input.playerZ - this.takeoffZ));
        if (input.playerY > this.peakHeight) this.peakHeight = input.playerY;
        if (!input.isAirborne) {
          this.wasAirborne = false;
          const finalDist = Math.round(Math.hypot(input.playerX - this.takeoffX, input.playerZ - this.takeoffZ));
          if (finalDist >= 12) {
            const isNewBest = finalDist > this.bestJumpDistM;
            if (isNewBest) this.bestJumpDistM = finalDist;
            const flips = Math.max(0, Math.floor(Math.abs(input.flipRad) / (Math.PI * 1.4)));
            this.flipsTotal += flips;
            this.lastBadge = isNewBest ? `NEW RECORD ${finalDist}M!` : `LANDED ${finalDist}M!`;
            this.cb.onMegaJumpLanded(finalDist, isNewBest, finalDist * 22 + flips * 400);
          }
        }
      }
    } else if (!this.insideArena && this.wasAirborne && !input.isAirborne) {
      this.wasAirborne = false;
    }

    return { boostSpeedDelta, boostVyDelta };
  }

  public getHudState(): StuntChampionshipHudState {
    return {
      active: this.active,
      insideArena: this.insideArena,
      mode: this.mode,
      ringsCleared: this.rings.filter((r) => r.cleared).length,
      totalRings: this.rings.length,
      bestJumpDistM: this.bestJumpDistM,
      currentJumpDistM: this.currentJumpDistM,
      bestTimeSec: this.bestTimeSec,
      runTimeSec: Math.round(this.runTimeSec * 10) / 10,
      flipsTotal: this.flipsTotal,
      lastBadge: this.lastBadge,
    };
  }

  public syncRecords(bestJumpDistM: number, bestTimeSec: number): void {
    if (bestJumpDistM > this.bestJumpDistM) this.bestJumpDistM = bestJumpDistM;
    if (bestTimeSec > 0 && (this.bestTimeSec === 0 || bestTimeSec < this.bestTimeSec)) {
      this.bestTimeSec = bestTimeSec;
    }
  }

  public dispose(): void {
    for (const g of this.ownedGeometries) g.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    for (const t of this.ownedTextures) t.dispose();
    this.ownedGeometries = [];
    this.ownedMaterials = [];
    this.ownedTextures = [];
    this.rings = [];
    this.boostPads = [];
  }
}
