import * as THREE from 'three';
import { CharacterRig, createNpcCharacter } from './models';
import { BIOME_LABELS, getStateInfo, getStateTravelMeta } from './stateWorlds';
import { ProceduralTextureSet } from './textures';
import { TransitJourneyHudState, TransitJourneyPhase, TransitMode } from './types';
import type { ColliderBox } from './world';

// Unified real-time Bharat Volvo AC Sleeper Bus (ISBT Stand) and Sagarika Luxury Cruise Ship
// (Sea Port Jetty) travel system mirroring railwaySystem.ts.
// Phases: going_to_hub -> ticket_queue -> boarding -> departing -> cruising -> arriving -> deboarding.

export const MAIN_BUS_ANCHOR = { x: -58, z: 18, heading: 0 };
export const MAIN_CRUISE_ANCHOR = { x: 108, z: 122, heading: 0 };
export const BIOME_BUS_ANCHOR = { x: -96, z: 36, heading: 0 };
export const BIOME_CRUISE_ANCHOR = { x: -96, z: 58, heading: 0 };

export const COASTAL_STATE_IDS = new Set<string>([
  'delhi',
  'maharashtra',
  'goa',
  'kerala',
  'gujarat',
  'tamil_nadu',
  'andhra_pradesh',
  'odisha',
  'west_bengal',
  'karnataka',
  'puducherry',
  'dnh_dd',
  'lakshadweep',
  'andaman',
]);

export function isCoastalState(stateId: string): boolean {
  return COASTAL_STATE_IDS.has(stateId);
}

const CRUISE_Y_BUS = 272;
const CRUISE_Y_CRUISE = 304;
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function animateWalker(rig: CharacterRig, phase: number, moving: boolean): void {
  const amp = moving ? 0.56 : 0;
  const s = Math.sin(phase);
  rig.leftThigh.rotation.x = s * amp;
  rig.rightThigh.rotation.x = -s * amp;
  rig.leftShin.rotation.x = moving ? Math.max(0, -Math.cos(phase)) * 0.42 : 0;
  rig.rightShin.rotation.x = moving ? Math.max(0, Math.cos(phase)) * 0.42 : 0;
  rig.leftShoulder.rotation.x = -s * amp * 0.68;
  rig.rightShoulder.rotation.x = s * amp * 0.68;
}

function makeSign(title: string, sub: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 66);
    ctx.fillStyle = accent;
    ctx.font = '600 22px sans-serif';
    ctx.fillText(sub, 256, 102);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function createVolvoBusRig(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.9, 12.6),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.3 })
  );
  body.position.y = 1.95;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 0.55, 12.66),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 })
  );
  stripe.position.y = 1.25;
  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(2.88, 0.18, 12.68),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  accent.position.y = 1.62;
  const winBand = new THREE.Mesh(
    new THREE.BoxGeometry(2.84, 1.05, 11.2),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.75 })
  );
  winBand.position.y = 2.45;
  const acUnit = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.34, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 })
  );
  acUnit.position.y = 3.55;
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
  headL.position.set(-0.9, 1.0, 6.32);
  const headR = headL.clone();
  headR.position.x = 0.9;
  g.add(body, stripe, accent, winBand, acUnit, headL, headR);

  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.38, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wz of [-4.0, -2.5, 4.1]) {
    for (const wx of [-1.42, 1.42]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.55, wz);
      g.add(w);
    }
  }
  return g;
}

function createCruiseShipRig(): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 3.2, 24.0),
    new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.3, metalness: 0.45 })
  );
  hull.position.y = 1.2;
  const bow = new THREE.Mesh(
    new THREE.ConeGeometry(4.8, 6.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.3, metalness: 0.45 })
  );
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.0, 1.0, 0.48);
  bow.position.set(0, 1.25, 15.0);
  const redLine = new THREE.Mesh(
    new THREE.BoxGeometry(6.92, 0.42, 24.1),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 })
  );
  redLine.position.y = 0.25;
  const deck1 = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 2.2, 19.5),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 })
  );
  deck1.position.set(0, 3.85, -0.5);
  const deck2 = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.9, 14.5),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22 })
  );
  deck2.position.set(0, 5.85, -1.0);
  const deck3 = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 1.5, 9.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 })
  );
  deck3.position.set(0, 7.5, -1.2);
  const winBand = new THREE.Mesh(
    new THREE.BoxGeometry(6.28, 0.65, 17.6),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  winBand.position.set(0, 3.9, -0.5);
  const winBand2 = new THREE.Mesh(
    new THREE.BoxGeometry(5.28, 0.55, 13.0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  winBand2.position.set(0, 5.9, -1.0);
  const funnel = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.45, 3.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
  );
  funnel.position.set(0, 9.4, -2.5);
  const funnelTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.12, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
  );
  funnelTop.position.set(0, 11.0, -2.5);
  g.add(hull, bow, redLine, deck1, deck2, deck3, winBand, winBand2, funnel, funnelTop);
  return g;
}

export interface TransitCallbacks {
  onSwapWorld: (destStateId: string) => void;
  onArriveComplete: (destStateId: string, spawnX: number, spawnZ: number, heading: number) => void;
  onAnnouncement: (speaker: string, title: string, subtitle: string) => void;
  onVoice: (mode: TransitMode, destLabel: string, phase: 'ticket' | 'boarding' | 'departing' | 'arrived') => void;
  onTicketBeep: () => void;
  onHorn: (mode: TransitMode) => void;
  onPlayerWalk?: (moving: boolean, dt: number) => void;
}

interface TransitTicket {
  mode: TransitMode;
  serviceCode: string;
  serviceName: string;
  fromStateId: string;
  toStateId: string;
  bayLabel: string;
  seatLabel: string;
}

export class TransitTravelSystem {
  private root = new THREE.Group();
  private hubGroup = new THREE.Group();
  private corridorGroup = new THREE.Group();
  private busShelter: THREE.Group;
  private cruiseJetty: THREE.Group;
  private busRig: THREE.Group;
  private cruiseRig: THREE.Group;
  private busCorridor: THREE.Group;
  private oceanCorridor: THREE.Group;
  private passengers: CharacterRig[] = [];

  private phase: TransitJourneyPhase | null = null;
  private ticket: TransitTicket | null = null;
  private phaseTimer = 0;
  private worldSwapped = false;
  private fadeAlpha = 0;
  private boardedCount = 0;
  private announcement = '';
  private hubAnchor = { ...MAIN_BUS_ANCHOR };
  private isMainCity = true;
  private distToHub = 0;
  private cb: TransitCallbacks;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, callbacks: TransitCallbacks) {
    this.cb = callbacks;
    this.root.name = 'gta6_transit_root';

    // Bus shelter hub prop (visible in main city at ISBT)
    this.busShelter = new THREE.Group();
    const bRoof = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 0.35, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 })
    );
    bRoof.position.y = 3.3;
    const signFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.65 });
    const makeTransitLightbox = (w: number, h: number, depth: number, tex: THREE.CanvasTexture, accent: number) => {
      const lg = new THREE.Group();
      lg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, depth), signFrameMat));
      const aMat = new THREE.MeshBasicMaterial({ color: accent });
      for (const sy of [h * 0.5 + 0.1, -h * 0.5 - 0.1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.065, depth + 0.06), aMat);
        rail.position.y = sy;
        lg.add(rail);
      }
      const fMat = new THREE.MeshBasicMaterial({ map: tex });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fMat);
      front.position.z = depth * 0.5 + 0.015;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fMat);
      back.rotation.y = Math.PI;
      back.position.z = -depth * 0.5 - 0.015;
      lg.add(front, back);
      return lg;
    };
    const bSignTex = makeSign('ISBT VOLVO STAND', 'AC SLEEPER · ALL INDIA', '#064e3b', '#34d399');
    const bSignBox = makeTransitLightbox(7.2, 1.4, 0.28, bSignTex, 0x34d399);
    bSignBox.position.set(0, 4.18, 1.92);
    const bSignBack = makeTransitLightbox(7.2, 1.4, 0.28, bSignTex, 0x34d399);
    bSignBack.position.set(0, 4.18, -1.92);
    for (const px of [-4.0, 0, 4.0]) {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 3.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3 })
      );
      p.position.set(px, 1.65, -1.4);
      this.busShelter.add(p);
    }
    this.busShelter.add(bRoof, bSignBox, bSignBack);
    this.busShelter.position.set(MAIN_BUS_ANCHOR.x - 4.2, 0, MAIN_BUS_ANCHOR.z);
    this.busShelter.rotation.y = Math.PI / 2;
    this.hubGroup.add(this.busShelter);

    // Cruise jetty hub prop (visible in main city at Vice Port Docks)
    this.cruiseJetty = new THREE.Group();
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.6, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 })
    );
    dock.position.y = 0.3;
    const archTex = makeSign('BHARAT SEA PORT', 'SAGARIKA LUXURY CRUISE', '#0c4a6e', '#38bdf8');
    const arch = makeTransitLightbox(7.4, 1.5, 0.32, archTex, 0x38bdf8);
    arch.position.set(0, 3.85, 0);
    for (const px of [-3.4, 3.4]) {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 3.4, 8),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      p.position.set(px, 1.7, 0);
      this.cruiseJetty.add(p);
    }
    this.cruiseJetty.add(dock, arch);
    this.cruiseJetty.position.set(MAIN_CRUISE_ANCHOR.x, 0, MAIN_CRUISE_ANCHOR.z);
    this.hubGroup.add(this.cruiseJetty);

    // Active vehicles (shown docked in main city and animated during journey)
    this.busRig = createVolvoBusRig();
    this.busRig.position.set(MAIN_BUS_ANCHOR.x, 0, MAIN_BUS_ANCHOR.z);
    this.cruiseRig = createCruiseShipRig();
    this.cruiseRig.position.set(MAIN_CRUISE_ANCHOR.x + 8.5, -0.35, MAIN_CRUISE_ANCHOR.z + 10);
    this.root.add(this.hubGroup, this.busRig, this.cruiseRig);

    // Highway corridor at CRUISE_Y_BUS
    this.busCorridor = new THREE.Group();
    this.busCorridor.position.y = CRUISE_Y_BUS;
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 280),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    road.rotation.x = -Math.PI / 2;
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 280),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.95 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.15;
    this.busCorridor.add(road, grass);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    for (let z = -120; z <= 120; z += 14) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 5.5), dashMat);
      dash.position.set(0, 0.04, z);
      this.busCorridor.add(dash);
      for (const sx of [-15, 15]) {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.2, 7), treeMat);
        crown.position.set(sx, 3.8, z + (sx > 0 ? 4 : 0));
        this.busCorridor.add(crown);
      }
    }
    this.busCorridor.visible = false;

    // Ocean corridor at CRUISE_Y_CRUISE
    this.oceanCorridor = new THREE.Group();
    this.oceanCorridor.position.y = CRUISE_Y_CRUISE;
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.18, metalness: 0.55 })
    );
    sea.rotation.x = -Math.PI / 2;
    this.oceanCorridor.add(sea);
    this.oceanCorridor.visible = false;

    this.corridorGroup.add(this.busCorridor, this.oceanCorridor);
    this.root.add(this.corridorGroup);

    // 4 pooled boarding NPC passengers
    const shirts = [0x0ea5e9, 0xf97316, 0xec4899, 0x10b981];
    for (let i = 0; i < 4; i++) {
      const rig = createNpcCharacter(shirts[i], 0x1e293b, i % 2 === 0 ? 0xc68642 : 0x8d5524, i % 2 === 1, textures);
      rig.group.visible = false;
      this.root.add(rig.group);
      this.passengers.push(rig);
    }

    scene.add(this.root);
  }

  public isActive(): boolean {
    return this.phase !== null;
  }

  public isCinematicActive(): boolean {
    return this.phase !== null && this.phase !== 'going_to_hub';
  }

  public isCruising(): boolean {
    return this.phase === 'cruising';
  }

  public getPhase(): TransitJourneyPhase | null {
    return this.phase;
  }

  public setWorldContext(isMainCity: boolean, isIndoors: boolean): void {
    this.isMainCity = isMainCity;
    if (!this.isCinematicActive()) {
      const showMainHubs = isMainCity && !isIndoors;
      this.hubGroup.visible = showMainHubs;
      this.busRig.visible = showMainHubs;
      this.cruiseRig.visible = showMainHubs;
      if (showMainHubs) {
        this.busRig.position.set(MAIN_BUS_ANCHOR.x, 0, MAIN_BUS_ANCHOR.z);
        this.busRig.rotation.set(0, MAIN_BUS_ANCHOR.heading, 0);
        this.cruiseRig.position.set(MAIN_CRUISE_ANCHOR.x + 8.5, -0.35, MAIN_CRUISE_ANCHOR.z + 10);
        this.cruiseRig.rotation.set(0, 0, 0);
      }
    }
  }

  public getParkedColliders(): ColliderBox[] {
    if (!this.isMainCity || this.isCinematicActive()) return [];
    return [
      {
        minX: MAIN_BUS_ANCHOR.x - 1.5,
        maxX: MAIN_BUS_ANCHOR.x + 1.5,
        minZ: MAIN_BUS_ANCHOR.z - 6.4,
        maxZ: MAIN_BUS_ANCHOR.z + 6.4,
        minY: 0,
        maxY: 3.6,
        label: 'volvo_bus',
      },
    ];
  }

  public startJourney(
    mode: TransitMode,
    fromStateId: string,
    toStateId: string,
    isMainCity: boolean,
    startAtHub: boolean
  ): void {
    this.isMainCity = isMainCity;
    const toMeta = getStateTravelMeta(toStateId);
    const num = 100 + Math.floor(Math.random() * 890);
    this.ticket = {
      mode,
      serviceCode: mode === 'bus' ? `VB-${num}` : `SG-${num}`,
      serviceName: mode === 'bus' ? 'Bharat Volvo AC Sleeper' : 'Sagarika Luxury Cruise',
      fromStateId,
      toStateId,
      bayLabel: mode === 'bus' ? 'Bay 02' : 'Jetty 01',
      seatLabel: mode === 'bus' ? `L-${1 + (num % 24)}` : `Deck 4 · C${1 + (num % 18)}`,
    };
    this.worldSwapped = false;
    this.fadeAlpha = 0;
    this.boardedCount = 0;
    this.hubAnchor =
      mode === 'bus'
        ? isMainCity
          ? { ...MAIN_BUS_ANCHOR }
          : { ...BIOME_BUS_ANCHOR }
        : isMainCity
          ? { ...MAIN_CRUISE_ANCHOR }
          : { ...BIOME_CRUISE_ANCHOR };

    if (startAtHub) {
      this.enterPhase('ticket_queue');
    } else {
      this.phase = 'going_to_hub';
      this.phaseTimer = 0;
      this.announcement =
        mode === 'bus'
          ? `Head to ISBT Volvo Stand for ${toMeta.cityLabel}`
          : `Head to Bharat Sea Port for ${toMeta.cityLabel}`;
      this.cb.onAnnouncement(
        mode === 'bus' ? 'ISBT Desk' : 'Port Authority',
        `${this.ticket.serviceName} Booked`,
        this.announcement
      );
      this.cb.onVoice(mode, toMeta.cityLabel, 'ticket');
    }
    this.cb.onTicketBeep();
  }

  private enterPhase(next: TransitJourneyPhase): void {
    this.phase = next;
    this.phaseTimer = 0;
    if (!this.ticket) return;
    const toMeta = getStateTravelMeta(this.ticket.toStateId);
    const isBus = this.ticket.mode === 'bus';

    if (next === 'ticket_queue') {
      this.announcement = `Checking ticket for ${toMeta.cityLabel} (${this.ticket.serviceCode})...`;
      this.cb.onTicketBeep();
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'ticket');
    } else if (next === 'boarding') {
      this.announcement = `Boarding at ${this.ticket.bayLabel} · Seat ${this.ticket.seatLabel}`;
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'boarding');
    } else if (next === 'departing') {
      this.announcement = isBus ? `Departing ISBT onto NH-44...` : `Casting off towards open sea...`;
      this.cb.onHorn(this.ticket.mode);
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'departing');
    } else if (next === 'cruising') {
      this.announcement = isBus
        ? `Cruising NH Expressway · 110 km/h · AC 22°C`
        : `Sailing to ${toMeta.cityLabel} · Calm Arabian/Bay Waters`;
    } else if (next === 'arriving') {
      this.announcement = isBus ? `Pulling into ${toMeta.cityLabel} ISBT...` : `Docking at ${toMeta.cityLabel} Harbour...`;
      this.cb.onHorn(this.ticket.mode);
    } else if (next === 'deboarding') {
      this.announcement = `Welcome to ${toMeta.cityLabel}!`;
      this.cb.onVoice(this.ticket.mode, toMeta.cityLabel, 'arrived');
    }
  }

  public autoToHub(): void {
    if (this.phase === 'going_to_hub') {
      this.enterPhase('ticket_queue');
    }
  }

  public skipToArrival(): void {
    if (!this.ticket || !this.phase) return;
    if (!this.worldSwapped) {
      this.worldSwapped = true;
      this.cb.onSwapWorld(this.ticket.toStateId);
      const destMain = this.ticket.toStateId === 'delhi' || getStateTravelMeta(this.ticket.toStateId).biome === 'main';
      this.hubAnchor =
        this.ticket.mode === 'bus'
          ? destMain
            ? { ...MAIN_BUS_ANCHOR }
            : { ...BIOME_BUS_ANCHOR }
          : destMain
            ? { ...MAIN_CRUISE_ANCHOR }
            : { ...BIOME_CRUISE_ANCHOR };
    }
    this.finishArrival();
  }

  public cancel(): void {
    this.phase = null;
    this.ticket = null;
    this.fadeAlpha = 0;
    this.busCorridor.visible = false;
    this.oceanCorridor.visible = false;
    for (const p of this.passengers) p.group.visible = false;
  }

  private finishArrival(): void {
    if (!this.ticket) return;
    const destId = this.ticket.toStateId;
    const spawnX = this.hubAnchor.x - 3.6;
    const spawnZ = this.hubAnchor.z + 2.5;
    this.cancel();
    this.cb.onArriveComplete(destId, spawnX, spawnZ, Math.PI / 2);
  }

  public update(
    dt: number,
    playerX: number,
    playerZ: number,
    playerRig: CharacterRig | null,
    playerPosOut: THREE.Vector3
  ): boolean {
    if (!this.phase || !this.ticket) return false;
    const step = Math.min(dt, 0.08);
    this.phaseTimer += step;
    const isBus = this.ticket.mode === 'bus';
    const veh = isBus ? this.busRig : this.cruiseRig;
    const other = isBus ? this.cruiseRig : this.busRig;

    if (this.phase === 'going_to_hub') {
      this.distToHub = Math.hypot(playerX - this.hubAnchor.x, playerZ - this.hubAnchor.z);
      if (this.distToHub < 8.0) {
        this.enterPhase('ticket_queue');
      }
      return false;
    }

    this.hubGroup.visible = this.phase !== 'cruising' && this.isMainCity;
    veh.visible = true;
    other.visible = false;
    this.busCorridor.visible = this.phase === 'cruising' && isBus;
    this.oceanCorridor.visible = this.phase === 'cruising' && !isBus;

    const ax = this.hubAnchor.x;
    const az = this.hubAnchor.z;

    if (this.phase === 'ticket_queue') {
      const t = clamp(this.phaseTimer / 2.2, 0, 1);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
      veh.rotation.set(0, 0, 0);
      for (let i = 0; i < this.passengers.length; i++) {
        const p = this.passengers[i];
        p.group.visible = true;
        p.group.position.set(ax - 3.2, 0, az - 4.0 + i * 1.45 + t * 0.8);
        p.group.rotation.y = 0;
        animateWalker(p, this.phaseTimer * 6 + i, true);
      }
      const px = ax - 3.2;
      const pz = az - 4.0 + 4 * 1.45 + t * 0.8;
      playerPosOut.set(px, 0, pz);
      if (playerRig) {
        playerRig.group.visible = true;
        playerRig.group.rotation.y = Math.PI / 2;
      }
      this.cb.onPlayerWalk?.(true, step);
      if (t >= 1) this.enterPhase('boarding');
      return true;
    }

    if (this.phase === 'boarding') {
      const t = clamp(this.phaseTimer / 2.8, 0, 1);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
      let boarded = 0;
      for (let i = 0; i < this.passengers.length; i++) {
        const pt = clamp((t - i * 0.14) / 0.4, 0, 1);
        const p = this.passengers[i];
        if (pt >= 1) {
          p.group.visible = false;
          boarded++;
        } else {
          p.group.visible = true;
          p.group.position.set(lerp(ax - 3.2, ax + (isBus ? -1.1 : 4.2), pt), 0, az - 1 + i * 0.6);
          p.group.rotation.y = Math.PI / 2;
          animateWalker(p, this.phaseTimer * 7 + i, pt > 0);
        }
      }
      this.boardedCount = boarded + (t > 0.86 ? 1 : 0);
      const myT = clamp((t - 0.45) / 0.45, 0, 1);
      playerPosOut.set(lerp(ax - 3.2, ax + (isBus ? -1.1 : 4.2), myT), 0, az + 1.6);
      if (playerRig) {
        playerRig.group.visible = myT < 0.96;
        playerRig.group.rotation.y = Math.PI / 2;
      }
      this.cb.onPlayerWalk?.(myT > 0 && myT < 0.96, step);
      if (t >= 1) this.enterPhase('departing');
      return true;
    }

    if (this.phase === 'departing') {
      const t = clamp(this.phaseTimer / 2.6, 0, 1);
      for (const p of this.passengers) p.group.visible = false;
      if (playerRig) playerRig.group.visible = false;
      const move = easeInOut(t) * (isBus ? 28 : 22);
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35 + Math.sin(this.phaseTimer * 2.5) * 0.14, az + move);
      playerPosOut.copy(veh.position);
      this.fadeAlpha = t > 0.68 ? clamp((t - 0.68) / 0.32, 0, 1) : 0;
      if (t >= 1) this.enterPhase('cruising');
      return true;
    }

    if (this.phase === 'cruising') {
      const t = clamp(this.phaseTimer / 5.2, 0, 1);
      if (playerRig) playerRig.group.visible = false;
      const cy = isBus ? CRUISE_Y_BUS : CRUISE_Y_CRUISE;
      const zTravel = lerp(-48, 48, t);
      veh.position.set(0, cy + (isBus ? 0 : -0.2 + Math.sin(this.phaseTimer * 2.1) * 0.22), zTravel);
      veh.rotation.set(0, 0, isBus ? 0 : Math.sin(this.phaseTimer * 1.4) * 0.025);
      playerPosOut.copy(veh.position);

      if (t < 0.18) {
        this.fadeAlpha = 1 - t / 0.18;
      } else if (t > 0.78) {
        this.fadeAlpha = (t - 0.78) / 0.22;
      } else {
        this.fadeAlpha = 0;
      }

      if (t >= 0.5 && !this.worldSwapped) {
        this.worldSwapped = true;
        this.cb.onSwapWorld(this.ticket.toStateId);
        const destMain =
          this.ticket.toStateId === 'delhi' || getStateTravelMeta(this.ticket.toStateId).biome === 'main';
        this.hubAnchor = isBus
          ? destMain
            ? { ...MAIN_BUS_ANCHOR }
            : { ...BIOME_BUS_ANCHOR }
          : destMain
            ? { ...MAIN_CRUISE_ANCHOR }
            : { ...BIOME_CRUISE_ANCHOR };
      }

      if (t >= 1) this.enterPhase('arriving');
      return true;
    }

    if (this.phase === 'arriving') {
      const t = clamp(this.phaseTimer / 2.2, 0, 1);
      this.fadeAlpha = t < 0.3 ? 1 - t / 0.3 : 0;
      if (playerRig) playerRig.group.visible = false;
      const offset = lerp(isBus ? -24 : -18, 0, easeInOut(t));
      veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az + offset);
      veh.rotation.set(0, 0, 0);
      playerPosOut.copy(veh.position);
      if (t >= 1) this.enterPhase('deboarding');
      return true;
    }

    // deboarding
    const t = clamp(this.phaseTimer / 1.8, 0, 1);
    veh.position.set(ax + (isBus ? 0 : 7.5), isBus ? 0 : -0.35, az);
    playerPosOut.set(lerp(ax + (isBus ? -1.1 : 4.2), ax - 3.6, t), 0, az + 2.0);
    if (playerRig) {
      playerRig.group.visible = true;
      playerRig.group.rotation.y = -Math.PI / 2;
    }
    this.cb.onPlayerWalk?.(true, step);
    if (t >= 1) {
      this.finishArrival();
    }
    return true;
  }

  public updateCamera(camera: THREE.PerspectiveCamera, dt: number): boolean {
    if (!this.isCinematicActive() || !this.ticket) return false;
    const isBus = this.ticket.mode === 'bus';
    const veh = isBus ? this.busRig : this.cruiseRig;
    const vx = veh.position.x;
    const vy = veh.position.y;
    const vz = veh.position.z;

    if (this.phase === 'ticket_queue' || this.phase === 'boarding' || this.phase === 'deboarding') {
      _camGoal.set(vx - (isBus ? 11 : 19), vy + (isBus ? 5.2 : 8.5), vz + 8.5);
      _lookGoal.set(vx - (isBus ? 1 : 4), vy + 2.0, vz);
    } else if (this.phase === 'cruising') {
      _camGoal.set(vx + (isBus ? 10.5 : 22), vy + (isBus ? 4.8 : 10.5), vz + (isBus ? 9.5 : 16));
      _lookGoal.set(vx, vy + (isBus ? 2.2 : 4.5), vz + 2);
    } else {
      _camGoal.set(vx - (isBus ? 13 : 24), vy + (isBus ? 5.5 : 11), vz + 12);
      _lookGoal.set(vx, vy + 2.5, vz);
    }
    camera.position.lerp(_camGoal, Math.min(1, dt * 3.8));
    camera.lookAt(_lookGoal);
    return true;
  }

  public getHudState(): TransitJourneyHudState | null {
    if (!this.phase || !this.ticket) return null;
    const fromMeta = getStateTravelMeta(this.ticket.fromStateId);
    const toMeta = getStateTravelMeta(this.ticket.toStateId);
    const toInfo = getStateInfo(this.ticket.toStateId);
    const phaseMap: Record<TransitJourneyPhase, { label: string; pct: number }> = {
      going_to_hub: { label: 'Go to Stand', pct: 8 },
      ticket_queue: { label: 'Ticket Check', pct: 22 },
      boarding: { label: 'Boarding', pct: 38 },
      departing: { label: 'Departing', pct: 52 },
      cruising: { label: this.ticket.mode === 'bus' ? 'On Highway' : 'At Sea', pct: 74 },
      arriving: { label: 'Arriving', pct: 90 },
      deboarding: { label: 'Deboarding', pct: 98 },
    };
    const meta = phaseMap[this.phase];
    return {
      mode: this.ticket.mode,
      serviceCode: this.ticket.serviceCode,
      serviceName: this.ticket.serviceName,
      hubLabel: this.ticket.mode === 'bus' ? 'ISBT Bus Stand' : 'Bharat Sea Port',
      fromStateId: this.ticket.fromStateId,
      fromCode: fromMeta.iata,
      fromCity: fromMeta.cityLabel,
      toStateId: this.ticket.toStateId,
      toCode: toMeta.iata,
      toCity: toMeta.cityLabel,
      toLandmark: toInfo.landmark,
      toBiomeLabel: BIOME_LABELS[toMeta.biome] ?? 'Bharat',
      bayLabel: this.ticket.bayLabel,
      seatLabel: this.ticket.seatLabel,
      phase: this.phase,
      statusText: meta.label,
      announcement: this.announcement,
      distanceToHubM: Math.round(this.distToHub),
      boardedCount: this.boardedCount,
      totalPassengers: 5,
      progressPct: meta.pct,
      canSkip: this.phase !== 'going_to_hub',
      canAutoToHub: this.phase === 'going_to_hub',
      canCancel: this.phase === 'going_to_hub' || this.phase === 'ticket_queue',
      fadeAlpha: this.fadeAlpha,
    };
  }

  public dispose(): void {
    this.cancel();
    this.root.removeFromParent();
  }
}
