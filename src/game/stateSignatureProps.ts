import * as THREE from 'three';
import { IndiaStateInfo, StateBiomeId } from './types';

export interface StateSignatureHandle {
  update: (dt: number, elapsed: number) => void;
}

interface StallSpec {
  title: string;
  item: string;
  awningHex: number;
  boardBg: string;
  boardFg: string;
}

const _tmpMat = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler();
const _tmpScale = new THREE.Vector3();

function makeSignTexture(
  line1: string,
  line2: string,
  bg: string,
  fg: string,
  border: string,
  ownedTextures: THREE.Texture[],
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 42px system-ui, -apple-system, sans-serif';
    ctx.fillText(line1, c.width / 2, 58, c.width - 42);
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(line2, c.width / 2, 114, c.width - 42);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(tex);
  return tex;
}

function getStallForState(stateInfo: IndiaStateInfo, biome: Exclude<StateBiomeId, 'main'>): StallSpec {
  switch (stateInfo.id) {
    case 'delhi':
      return { title: 'OLD DELHI CHAAT', item: 'Chole Bhature · Jalebi', awningHex: 0xe11d48, boardBg: '#4c0519', boardFg: '#fde68a' };
    case 'up':
      return { title: 'AGRA & BANARAS', item: 'Taj Petha · Banarasi Paan', awningHex: 0xf59e0b, boardBg: '#451a03', boardFg: '#fef3c7' };
    case 'gujarat':
      return { title: 'AHMEDABAD KHAPRI', item: 'Dhokla · Fafda · Jalebi', awningHex: 0xf97316, boardBg: '#431407', boardFg: '#ffedd5' };
    case 'tamil_nadu':
      return { title: 'CHENNAI DARSHINI', item: 'Filter Coffee · Crispy Dosa', awningHex: 0xd97706, boardBg: '#1e1b4b', boardFg: '#fde047' };
    case 'karnataka':
      return { title: 'BENGALURU KAAPI', item: 'Benne Dosa · Idli Vada', awningHex: 0x0ea5e9, boardBg: '#0c4a6e', boardFg: '#fef08a' };
    default:
      break;
  }
  switch (biome) {
    case 'mumbai':
      return { title: 'MUMBAI VADA PAV', item: 'Cutting Chai · Pav Bhaji', awningHex: 0xef4444, boardBg: '#450a0a', boardFg: '#fef08a' };
    case 'rajasthan':
      return { title: 'JAIPUR RASOI', item: 'Dal Baati Churma · Ghewar', awningHex: 0xec4899, boardBg: '#500724', boardFg: '#fce7f3' };
    case 'kashmir':
      return { title: 'DAL LAKE KAHWA', item: 'Saffron Kahwa · Wazwan', awningHex: 0x0284c7, boardBg: '#082f49', boardFg: '#bae6fd' };
    case 'ladakh':
      return { title: 'LEH MOUNTAIN CAFE', item: 'Hot Thukpa · Butter Tea', awningHex: 0xb91c1c, boardBg: '#1c1917', boardFg: '#fde68a' };
    case 'punjab':
      return { title: 'AMRITSARI DHABA', item: 'Kulcha · Talli Lassi', awningHex: 0xf59e0b, boardBg: '#422006', boardFg: '#fef08a' };
    case 'kolkata':
      return { title: 'KOLKATA PHUCHKA', item: 'Kathi Roll · Mishti Doi', awningHex: 0xfacc15, boardBg: '#1e293b', boardFg: '#fde047' };
    case 'hyderabad':
      return { title: 'CHARMINAR BIRYANI', item: 'Dum Biryani · Irani Chai', awningHex: 0x9333ea, boardBg: '#2e1065', boardFg: '#f5d0fe' };
    case 'kerala':
      return { title: 'KOCHI SPICE STALL', item: 'Appam Stew · Coconut', awningHex: 0x10b981, boardBg: '#052e16', boardFg: '#bbf7d0' };
    case 'goa':
      return { title: 'ANJUNA BEACH SHACK', item: 'Seafood Grill · Kokum', awningHex: 0x06b6d4, boardBg: '#083344', boardFg: '#fef08a' };
    case 'varanasi':
      return { title: 'DASHASHWAMEDH', item: 'Kachori Sabzi · Malaiyo', awningHex: 0xea580c, boardBg: '#431407', boardFg: '#fde68a' };
    case 'northeast':
    default:
      return { title: stateInfo.shortName + ' HILLS CAFE', item: 'Assam Chai · Steamed Momos', awningHex: 0x22c55e, boardBg: '#14532d', boardFg: '#dcfce7' };
  }
}

function buildMonumentForState(
  root: THREE.Group,
  stateId: string,
  biome: Exclude<StateBiomeId, 'main'>,
  x: number,
  y: number,
  z: number,
  flames: Array<{ obj: THREE.Object3D; baseScale: number; phase: number }>,
  rotators: THREE.Object3D[],
  bobbers: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  // ── Delhi NCR: India Gate Triumphal Arch + Amar Jawan Flame ──
  if (stateId === 'delhi') {
    const stone = new THREE.MeshStandardMaterial({ color: 0xd6b07a, roughness: 0.78 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
    for (const sx of [-4.2, 4.2]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12.2, 3.6), stone);
      pier.position.set(sx, 6.1, 0);
      pier.castShadow = true;
      g.add(pier);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.1, 3.9), stone);
    lintel.position.y = 13.4;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.9, 4.3), trim);
    crown.position.y = 15.2;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.2), trim);
    plinth.position.y = 0.45;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.35, 8),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    flame.position.y = 1.6;
    flames.push({ obj: flame, baseScale: 1, phase: 0.4 });
    g.add(lintel, crown, plinth, flame);
  }
  // ── UP / Agra: White Marble Taj Mahal Dome + 4 Minarets + Reflecting Pool ──
  else if (stateId === 'up') {
    const marble = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.2 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 16), marble);
    base.position.y = 0.6;
    const body = new THREE.Mesh(new THREE.BoxGeometry(9.6, 6.4, 9.6), marble);
    body.position.y = 4.4;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.5, 20, 14), marble);
    dome.position.y = 9.2;
    dome.scale.set(1, 1.18, 1);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 2.6, 8), gold);
    spire.position.y = 13.8;
    const archDark = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 4.2, 9.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }),
    );
    archDark.position.y = 3.3;
    for (const [mx, mz] of [[-6.8, -6.8], [6.8, -6.8], [-6.8, 6.8], [6.8, 6.8]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 11.2, 12), marble);
      m.position.set(mx, 6.8, mz);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), marble);
      cap.position.set(mx, 12.6, mz);
      g.add(m, cap);
    }
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.3, 14.6), marble);
    poolRim.position.set(0, 0.15, 15);
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.24, 13.8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.65 }),
    );
    pool.position.set(0, 0.21, 15);
    g.add(base, body, dome, spire, archDark, poolRim, pool);
  }
  // ── Gujarat: White Rann Salt Pavilion & Colourful Kutchi Canopy ──
  else if (stateId === 'gujarat') {
    const salt = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(11, 12, 0.35, 24), salt);
    slab.position.y = 0.18;
    const cols = [0xf43f5e, 0xf59e0b, 0x06b6d4, 0xa855f7];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const hut = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 2.8, 14), salt);
      hut.position.set(Math.cos(ang) * 6.2, 1.5, Math.sin(ang) * 6.2);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(2.8, 2.2, 14),
        new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.6 }),
      );
      roof.position.set(hut.position.x, 4.0, hut.position.z);
      g.add(hut, roof);
    }
    const obelisk = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 13.5, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.45, roughness: 0.42 }),
    );
    obelisk.position.y = 6.9;
    g.add(slab, obelisk);
  }
  // ── Tamil Nadu: Vibrant Meenakshi-style Dravidian Gopuram Tower ──
  else if (stateId === 'tamil_nadu') {
    const palette = [0xf43f5e, 0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899, 0xfacc15];
    for (let tier = 0; tier < 6; tier++) {
      const w = 11.5 - tier * 1.45;
      const d = 6.8 - tier * 0.85;
      const h = 2.05;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: palette[tier], roughness: 0.55 }),
      );
      m.position.y = 1.05 + tier * 2.05;
      m.castShadow = true;
      g.add(m);
    }
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 3.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.22 }),
    );
    crown.rotation.z = Math.PI / 2;
    crown.position.y = 13.6;
    g.add(crown);
  }
  // ── Punjab: Golden Temple Pavilion over Turquoise Sarovar ──
  else if (biome === 'punjab') {
    const sarovarRim = new THREE.Mesh(
      new THREE.BoxGeometry(20.8, 0.32, 20.8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 }),
    );
    sarovarRim.position.y = 0.16;
    const sarovar = new THREE.Mesh(
      new THREE.BoxGeometry(19.6, 0.26, 19.6),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.6 }),
    );
    sarovar.position.y = 0.22;
    g.add(sarovarRim);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.16 });
    const causeway = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.35, 10.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
    );
    causeway.position.set(0, 0.22, 6.5);
    const shrine = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 7.2), goldMat);
    shrine.position.y = 2.8;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.5, 18, 12), goldMat);
    dome.position.y = 6.6;
    dome.scale.set(1, 0.85, 1);
    g.add(sarovar, causeway, shrine, dome);
  }
  // ── Hyderabad: Iconic Charminar 4-Minaret Arch Monument ──
  else if (biome === 'hyderabad') {
    const lime = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 7.4, 9.6), lime);
    base.position.y = 3.7;
    const openX = new THREE.Mesh(new THREE.BoxGeometry(10.0, 4.4, 4.0), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    openX.position.y = 2.2;
    const openZ = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.4, 10.0), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    openZ.position.y = 2.2;
    for (const [mx, mz] of [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.05, 13.8, 12), lime);
      m.position.set(mx, 6.9, mz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), lime);
      bulb.position.set(mx, 14.3, mz);
      g.add(m, bulb);
    }
    g.add(base, openX, openZ);
  }
  // ── Kolkata: Steel Howrah Bridge Twin-Truss Span ──
  else if (biome === 'kolkata') {
    const steel = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.78, roughness: 0.36 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 0.7, 7.2), steel);
    deck.position.y = 1.6;
    for (const sx of [-9.5, 9.5]) {
      for (const sz of [-3.2, 3.2]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12.6, 1.4), steel);
        tower.position.set(sx, 6.3, sz);
        g.add(tower);
      }
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 7.8), steel);
      cross.position.set(sx, 11.8, 0);
      g.add(cross);
    }
    const mainSpan = new THREE.Mesh(new THREE.BoxGeometry(19, 1.1, 0.6), steel);
    mainSpan.position.set(0, 8.8, -3.2);
    const mainSpan2 = mainSpan.clone();
    mainSpan2.position.z = 3.2;
    g.add(deck, mainSpan, mainSpan2);
  }
  // ── Rajasthan: Pink City Hawa Mahal Jharokha Facade ──
  else if (biome === 'rajasthan') {
    const pink = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.66 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(15, 11.5, 2.2), pink);
    wall.position.y = 5.75;
    g.add(wall);
    for (let row = 0; row < 3; row++) {
      for (let col = -2; col <= 2; col++) {
        const bay = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.0, 8), cream);
        bay.position.set(col * 2.6, 2.6 + row * 3.1, 1.45);
        g.add(bay);
      }
    }
  }
  // ── Goa: Lighthouse Tower with Live Rotating Beacon ──
  else if (biome === 'goa') {
    const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const red = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(1.7 - i * 0.16, 1.9 - i * 0.16, 3.0, 14), i % 2 === 0 ? white : red);
      seg.position.y = 1.5 + i * 3.0;
      g.add(seg);
    }
    const beacon = new THREE.Group();
    beacon.position.y = 12.8;
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.8, 16, 12, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 8;
    beacon.add(beam);
    rotators.push(beacon);
    g.add(beacon);
  }
  // ── Mumbai: Gateway of India Arch ──
  else if (biome === 'mumbai') {
    const basalt = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.68 });
    for (const sx of [-4.6, 4.6]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10.5, 4.2), basalt);
      pier.position.set(sx, 5.25, 0);
      g.add(pier);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.2, 4.4), basalt);
    top.position.y = 11.2;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), basalt);
    dome.position.y = 13.4;
    g.add(top, dome);
  }
  // ── Kashmir / Kerala: Bobbing Shikara / Kettuvallam Heritage Boat Display ──
  else if (biome === 'kashmir' || biome === 'kerala') {
    const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: biome === 'kashmir' ? 0xbe123c : 0xd97706, roughness: 0.62 });
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 8.6), wood);
    hull.position.y = 0.5;
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 4.2, 10, 1, false, 0, Math.PI), canopyMat);
    canopy.rotation.x = Math.PI / 2;
    canopy.rotation.z = Math.PI / 2;
    canopy.position.y = 1.05;
    boat.add(hull, canopy);
    bobbers.push({ obj: boat, baseY: 0, phase: 0.5 });
    g.add(boat);
  }
  // ── Ladakh: White Shanti Stupa ──
  else if (biome === 'ladakh') {
    const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.8, 9.2), white);
    plinth.position.y = 1.4;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.8, 18, 14), white);
    dome.position.y = 4.2;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 4.4, 10), gold);
    spire.position.y = 9.4;
    g.add(plinth, dome, spire);
  }
  // ── Varanasi: Stepped Ghat Mandap + Glowing Diya Flame ──
  else if (biome === 'varanasi') {
    const sand = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.0, 8.5), sand);
    plinth.position.y = 1.0;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.8, 9.2, 8), sand);
    spire.position.y = 6.6;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 8), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    flame.position.set(0, 1.9, 5.2);
    flames.push({ obj: flame, baseScale: 1, phase: 1.2 });
    g.add(plinth, spire, flame);
  }
  // ── Northeast: Living Root / Bamboo Heritage Gate ──
  else {
    const bamboo = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.76 });
    for (const sx of [-4.2, 4.2]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 8.5, 8), bamboo);
      p.position.set(sx, 4.25, 0);
      g.add(p);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 8, 18, Math.PI), bamboo);
    arch.position.y = 5.4;
    g.add(arch);
  }

  root.add(g);
}

/**
 * Adds unmistakable real-life iconic landmarks, famous local street-food stalls
 * with rising steam, state signage, and live animated accents to every Indian state world.
 */
export function buildStateSignatureProps(input: {
  group: THREE.Group;
  biome: Exclude<StateBiomeId, 'main'>;
  stateInfo: IndiaStateInfo;
  getHeight: (x: number, z: number) => number;
  ownedTextures: THREE.Texture[];
}): StateSignatureHandle {
  const { group, biome, stateInfo, getHeight, ownedTextures } = input;
  const sigGroup = new THREE.Group();
  sigGroup.name = `state_sig_${stateInfo.id}`;
  group.add(sigGroup);

  const flames: Array<{ obj: THREE.Object3D; baseScale: number; phase: number }> = [];
  const rotators: THREE.Object3D[] = [];
  const bobbers: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];

  // 1. Place State Iconic Monument near visible plaza vista
  const monX = 24;
  const monZ = 22;
  const monY = Math.max(0.15, getHeight(monX, monZ));
  buildMonumentForState(sigGroup, stateInfo.id, biome, monX, monY, monZ, flames, rotators, bobbers);

  // 2. Build Famous Local Street-Food Stall + crisp painted signboard
  const stallSpec = getStallForState(stateInfo, biome);
  const stX = -18;
  const stZ = 28;
  const stY = Math.max(0.15, getHeight(stX, stZ));
  const stallGroup = new THREE.Group();
  stallGroup.position.set(stX, stY, stZ);

  const counterMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
  const awningMat = new THREE.MeshStandardMaterial({ color: stallSpec.awningHex, roughness: 0.58 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.45 });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 1.8), counterMat);
  counter.position.y = 0.58;
  counter.castShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 2.8), awningMat);
  roof.position.set(0, 3.05, 0);
  roof.rotation.x = 0.14;
  for (const [px, pz] of [[-2.0, -0.8], [2.0, -0.8], [-2.0, 0.8], [2.0, 0.8]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 6), poleMat);
    p.position.set(px, 1.5, pz);
    stallGroup.add(p);
  }
  const signTex = makeSignTexture(
    stallSpec.title,
    stallSpec.item,
    stallSpec.boardBg,
    stallSpec.boardFg,
    '#fbbf24',
    ownedTextures,
  );
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.2, 0.22),
    [poleMat, poleMat, poleMat, poleMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  signBoard.position.set(0, 3.85, 0.45);
  stallGroup.add(counter, roof, signBoard);
  sigGroup.add(stallGroup);

  // 3. Welcome Heritage Arch displaying the exact State Name & Famous Landmark
  const archX = -2;
  const archZ = 42;
  const archY = Math.max(0.15, getHeight(archX, archZ));
  const welcomeTex = makeSignTexture(
    stateInfo.name.split('(')[0].trim().toUpperCase(),
    stateInfo.landmark,
    '#0f172a',
    '#f8fafc',
    stateInfo.accentColor,
    ownedTextures,
  );
  const archGroup = new THREE.Group();
  archGroup.position.set(archX, archY, archZ);
  for (const sx of [-4.6, 4.6]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 5.4, 0.85), poleMat);
    pillar.position.set(sx, 2.7, 0);
    archGroup.add(pillar);
  }
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 1.7, 0.42),
    new THREE.MeshBasicMaterial({ map: welcomeTex }),
  );
  archSign.position.set(0, 5.2, 0);
  archGroup.add(archSign);
  sigGroup.add(archGroup);

  // 3b. State-Specific Approach Boulevard, Raised Curbs, Dashes & Heritage Lamp Avenue
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.08 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const accentHex = new THREE.Color(stateInfo.accentColor || '#f59e0b').getHex();
  const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.42 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const lampRingMat = new THREE.MeshBasicMaterial({ color: accentHex });

  const addRoadSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    width: number,
    withLamps: boolean,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const midX = (x1 + x2) * 0.5;
    const midZ = (z1 + z2) * 0.5;
    const yMid = Math.max(0.14, (getHeight(x1, z1) + getHeight(midX, midZ) + getHeight(x2, z2)) / 3);
    const yaw = Math.atan2(dx, dz);

    const seg = new THREE.Group();
    seg.position.set(midX, yMid, midZ);
    seg.rotation.y = yaw;

    // Asphalt deck (thick box so slight slopes never expose thin edges)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, len + 0.4), roadMat);
    deck.position.y = 0.02;
    deck.receiveShadow = true;
    seg.add(deck);

    // Raised concrete side curbs
    const curbGeo = new THREE.BoxGeometry(0.45, 0.28, len + 0.4);
    for (const sx of [-(width * 0.5 + 0.22), width * 0.5 + 0.22]) {
      const curb = new THREE.Mesh(curbGeo, curbMat);
      curb.position.set(sx, 0.08, 0);
      curb.receiveShadow = true;
      seg.add(curb);
    }

    // Painted center dash marks
    const dashCount = Math.max(2, Math.floor(len / 3.8));
    for (let i = 0; i < dashCount; i++) {
      const zOff = -len * 0.5 + (i + 0.5) * (len / dashCount);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 1.55), dashMat);
      dash.position.set(0, 0.11, zOff);
      seg.add(dash);
    }

    // State-accented heritage lamp avenue
    if (withLamps) {
      const pairs = Math.max(2, Math.min(3, Math.floor(len / 9)));
      for (let i = 0; i < pairs; i++) {
        const zOff = -len * 0.4 + (pairs === 1 ? 0 : (i / (pairs - 1)) * (len * 0.8));
        for (const side of [-1, 1]) {
          const lx = side * (width * 0.5 + 0.95);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 4.4, 7), lampPostMat);
          pole.position.set(lx, 2.2, zOff);
          pole.castShadow = true;
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 8), lampRingMat);
          collar.position.set(lx, 4.25, zOff);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.1), lampPostMat);
          arm.position.set(lx - side * 0.34, 4.4, zOff);
          const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), lampGlowMat);
          globe.position.set(lx - side * 0.65, 4.35, zOff);
          seg.add(pole, collar, arm, globe);
        }
      }
    }

    sigGroup.add(seg);
  };

  // Main entrance avenue from Welcome Arch -> Central Plaza
  addRoadSegment(archX, archZ + 5, 2, 26, 6.2, true);
  // Plaza spur -> Iconic Monument
  addRoadSegment(2, 26, monX - 4, monZ + 3, 5.2, true);
  // Plaza spur -> Famous Local Street-Food Stall
  addRoadSegment(2, 26, stX + 3, stZ + 2, 4.4, false);

  // Small central cobblestone/asphalt turnaround pad
  const plazaY = Math.max(0.15, getHeight(2, 26));
  const plazaPad = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.16, 16), roadMat);
  plazaPad.position.set(2, plazaY + 0.02, 26);
  plazaPad.receiveShadow = true;
  const plazaTrim = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.2, 6, 20), curbMat);
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.set(2, plazaY + 0.1, 26);
  sigGroup.add(plazaPad, plazaTrim);

  // 4. Volumetric 3D Rising Steam Puffs above the Local Food Stall (8 spheres)
  const steamGeo = new THREE.IcosahedronGeometry(0.36, 0);
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const steamMesh = new THREE.InstancedMesh(steamGeo, steamMat, 8);
  steamMesh.frustumCulled = false;
  sigGroup.add(steamMesh);

  return {
    update: (dt: number, elapsed: number) => {
      for (let i = 0; i < flames.length; i++) {
        const f = flames[i];
        const s = f.baseScale * (0.88 + Math.sin(elapsed * 14 + f.phase) * 0.16);
        f.obj.scale.set(s, s * (1 + Math.sin(elapsed * 19 + f.phase) * 0.18), s);
      }
      for (let i = 0; i < rotators.length; i++) {
        rotators[i].rotation.y += dt * 0.85;
      }
      for (let i = 0; i < bobbers.length; i++) {
        const b = bobbers[i];
        b.obj.position.y = b.baseY + Math.sin(elapsed * 1.9 + b.phase) * 0.18;
        b.obj.rotation.z = Math.sin(elapsed * 1.4 + b.phase) * 0.04;
      }
      for (let i = 0; i < 8; i++) {
        const t = (elapsed * 0.48 + i * 0.125) % 1;
        const sx = stX + Math.sin(elapsed * 2 + i) * 0.45 + (i % 3 - 1) * 0.55;
        const sy = stY + 1.35 + t * 2.2;
        const sz = stZ + Math.cos(elapsed * 1.7 + i) * 0.25;
        const sc = 0.45 + t * 1.05;
        _tmpPos.set(sx, sy, sz);
        _tmpEuler.set(0, elapsed * 0.3 + i, 0);
        _tmpQuat.setFromEuler(_tmpEuler);
        _tmpScale.set(sc, sc, 1);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        steamMesh.setMatrixAt(i, _tmpMat);
      }
      steamMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
