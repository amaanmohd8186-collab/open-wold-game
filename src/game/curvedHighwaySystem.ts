import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import type { ColliderBox } from './world';

/**
 * Smooth Curved Elevated Highways, Flyover Interchange Ramps & Rounded Intersection Aprons:
 * - "Leonida Skyway": continuous smooth closed CatmullRomCurve3 orbital expressway sweeping
 *   gracefully around the city perimeter and over the East beachfront (soaring above both sea
 *   bridges with full vertical clearance) — zero boxy 90-degree corners.
 * - 4 smooth sweeping curved on/off ramps connecting directly from main avenues up to the skyway.
 * - Custom ribbon BufferGeometry decks with beveled concrete Jersey barriers, box-girder underside,
 *   flared V-piers grounded into the terrain/seabed, cobra-head LED streetlights, and subtle
 *   coral/cyan under-deck neon runners.
 * - Rounded quarter-circle asphalt corner fillets, curved granite curbs & white stop-bars at
 *   major city intersections.
 * - Fast spatial-bucket elevation query (`getHeightAt`) supporting smooth underpass driving
 *   (cars underneath stay at y=0; cars climbing ramps or already elevated follow the deck)
 *   plus smooth curved guardrail slide resolution (`resolveGuardrails`).
 */

interface RibbonSample {
  x: number;
  y: number;
  z: number;
  rx: number; // unit horizontal right normal
  rz: number;
  halfWidth: number;
  isRamp: boolean;
}

interface RibbonSegment {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  abx: number;
  abz: number;
  lenSq: number;
  halfWidth: number;
  isRamp: boolean;
}

const CELL_SIZE = 18;
const _tmpPt = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();

function createHighwayDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Weathered dark charcoal asphalt base
    ctx.fillStyle = '#252b34';
    ctx.fillRect(0, 0, w, h);

    // Subtle asphalt aggregate speckle
    let seed = 90210;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 6500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const s = 1 + rand() * 2.1;
      const v = rand();
      ctx.fillStyle =
        v > 0.65
          ? 'rgba(148,163,184,0.09)'
          : v > 0.3
            ? 'rgba(15,23,42,0.14)'
            : 'rgba(203,213,225,0.05)';
      ctx.fillRect(x, y, s, s);
    }

    // Subtle darker tire-wear tracks in each of the 4 wheel paths
    const tracks = [w * 0.2, w * 0.34, w * 0.66, w * 0.8];
    for (const tx of tracks) {
      const g = ctx.createLinearGradient(tx - 24, 0, tx + 24, 0);
      g.addColorStop(0, 'rgba(15,23,42,0)');
      g.addColorStop(0.5, 'rgba(10,14,22,0.22)');
      g.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = g;
      ctx.fillRect(tx - 24, 0, 48, h);
    }

    // Crisp outer solid white shoulder lines
    ctx.fillStyle = 'rgba(241, 245, 249, 0.86)';
    ctx.fillRect(28, 0, 9, h);
    ctx.fillRect(w - 37, 0, 9, h);

    // Subtle shoulder rumble strip dashes
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    for (let y = 0; y < h; y += 24) {
      ctx.fillRect(10, y, 12, 8);
      ctx.fillRect(w - 22, y, 12, 8);
    }

    // Twin solid amber/gold centerlines
    ctx.fillStyle = 'rgba(251, 191, 36, 0.92)';
    ctx.fillRect(w * 0.5 - 11, 0, 7, h);
    ctx.fillRect(w * 0.5 + 4, 0, 7, h);

    // Crisp dashed white lane guide ticks along each half
    ctx.fillStyle = 'rgba(226, 232, 240, 0.48)';
    for (let y = 24; y < h; y += 128) {
      ctx.fillRect(w * 0.27 - 3, y, 6, 54);
      ctx.fillRect(w * 0.73 - 3, y, 6, 54);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createRampDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#282f3a';
    ctx.fillRect(0, 0, w, h);

    let seed = 5150;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.15)';
      ctx.fillRect(rand() * w, rand() * h, 1.8, 1.8);
    }

    // Outer amber/white edge lines
    ctx.fillStyle = 'rgba(251, 191, 36, 0.88)';
    ctx.fillRect(16, 0, 8, h);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
    ctx.fillRect(w - 24, 0, 8, h);

    // Subtle directional chevrons showing ramp flow
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.34)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let y = 110; y < h; y += 256) {
      ctx.beginPath();
      ctx.moveTo(w * 0.3, y + 34);
      ctx.lineTo(w * 0.5, y - 24);
      ctx.lineTo(w * 0.7, y + 34);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function cellKey(cx: number, cz: number): number {
  return ((cx + 512) << 12) | (cz + 512);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export class CurvedHighwaySystem {
  public readonly group = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly segments: RibbonSegment[] = [];
  private readonly buckets = new Map<number, number[]>();
  private readonly coralNeonMat: THREE.MeshBasicMaterial;
  private readonly cyanNeonMat: THREE.MeshBasicMaterial;
  private readonly lampGlowMat: THREE.MeshBasicMaterial;
  private queryY = 0;

  constructor(textures: ProceduralTextureSet, colliders: ColliderBox[], maxAnisotropy: number) {
    this.group.name = 'CurvedHighwaySystem';

    const track = <T extends { dispose: () => void }>(res: T): T => {
      this.disposables.push(res);
      return res;
    };

    const highwayTex = track(createHighwayDeckTexture(maxAnisotropy));
    const rampTex = track(createRampDeckTexture(maxAnisotropy));

    const deckMat = track(
      new THREE.MeshStandardMaterial({
        map: highwayTex,
        normalMap: textures.asphaltNormal,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.78,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const rampMat = track(
      new THREE.MeshStandardMaterial({
        map: rampTex,
        normalMap: textures.asphaltNormal,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.78,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    const concreteMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xcbd2db,
        normalMap: textures.concreteWallNormal,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughness: 0.76,
        metalness: 0.06,
        side: THREE.DoubleSide,
      }),
    );
    const girderMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        normalMap: textures.concreteWallNormal,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughness: 0.82,
        metalness: 0.12,
        side: THREE.DoubleSide,
      }),
    );
    const poleMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.36,
        metalness: 0.78,
      }),
    );
    this.coralNeonMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.72 }),
    );
    this.cyanNeonMat = track(
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 }),
    );
    this.lampGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfff3d1 }),
    );

    const isRoadOrBridge = (x: number, z: number): boolean => {
      // Keep piers off main city roads (-76, -38, 38, 76) and existing bridges/flyover/lobby
      const roads = [-76, -38, 38, 76];
      for (const r of roads) {
        if (Math.abs(x - r) < 8.5 && Math.abs(z) < 92) return true;
        if (Math.abs(z - r) < 8.5 && Math.abs(x) < 92) return true;
      }
      if (Math.abs(z - 88) < 7.5 && Math.abs(x) < 60) return true; // southFlyover
      if (Math.abs(z + 54) < 8.5 && x > 92 && x < 176) return true; // northSeaBridge
      if (Math.abs(z - 36) < 8.5 && x > 92 && x < 176) return true; // southSeaBridge
      if (Math.hypot(x - 76.5, z + 10) < 16) return true; // lobby showcase
      return false;
    };

    const addRibbon = (opts: {
      points: THREE.Vector3[];
      closed: boolean;
      steps: number;
      width: number;
      isRamp: boolean;
      pierStep: number;
      lampStep: number;
      addNeon: boolean;
      openStart?: boolean;
      openEnd?: boolean;
    }) => {
      const curve = new THREE.CatmullRomCurve3(opts.points, opts.closed, 'catmullrom', 0.48);
      const samples: RibbonSample[] = [];
      const halfW = opts.width * 0.5;
      const count = opts.closed ? opts.steps : opts.steps;

      for (let i = 0; i <= count; i++) {
        const u = opts.closed ? (i % opts.steps) / opts.steps : i / opts.steps;
        curve.getPointAt(u, _tmpPt);
        curve.getTangentAt(u, _tmpTan);
        const hLen = Math.hypot(_tmpTan.x, _tmpTan.z) || 1;
        const tx = _tmpTan.x / hLen;
        const tz = _tmpTan.z / hLen;
        // Horizontal right vector (tangent × up)
        const rx = -tz;
        const rz = tx;
        samples.push({
          x: _tmpPt.x,
          y: _tmpPt.y,
          z: _tmpPt.z,
          rx,
          rz,
          halfWidth: halfW,
          isRamp: opts.isRamp,
        });
      }

      // Register collision/elevation segments in spatial bucket grid
      for (let i = 0; i < samples.length - 1; i++) {
        const a = samples[i];
        const b = samples[i + 1];
        const abx = b.x - a.x;
        const abz = b.z - a.z;
        const lenSq = abx * abx + abz * abz;
        if (lenSq < 0.0001) continue;
        const idx = this.segments.length;
        this.segments.push({
          ax: a.x,
          ay: a.y,
          az: a.z,
          bx: b.x,
          by: b.y,
          bz: b.z,
          abx,
          abz,
          lenSq,
          halfWidth: halfW,
          isRamp: opts.isRamp,
        });
        const pad = halfW + 1.5;
        const minCx = Math.floor((Math.min(a.x, b.x) - pad) / CELL_SIZE);
        const maxCx = Math.floor((Math.max(a.x, b.x) + pad) / CELL_SIZE);
        const minCz = Math.floor((Math.min(a.z, b.z) - pad) / CELL_SIZE);
        const maxCz = Math.floor((Math.max(a.z, b.z) + pad) / CELL_SIZE);
        for (let cx = minCx; cx <= maxCx; cx++) {
          for (let cz = minCz; cz <= maxCz; cz++) {
            const k = cellKey(cx, cz);
            let list = this.buckets.get(k);
            if (!list) {
              list = [];
              this.buckets.set(k, list);
            }
            list.push(idx);
          }
        }
      }

      // 1. Roadway top deck ribbon
      const deckPos: number[] = [];
      const deckUv: number[] = [];
      const deckIdx: number[] = [];
      let accumLen = 0;
      const uvTileLen = opts.isRamp ? 10 : 14;

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (i > 0) {
          const p = samples[i - 1];
          accumLen += Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z);
        }
        const v = accumLen / uvTileLen;
        deckPos.push(
          s.x - s.rx * halfW,
          s.y,
          s.z - s.rz * halfW,
          s.x + s.rx * halfW,
          s.y,
          s.z + s.rz * halfW,
        );
        deckUv.push(0, v, 1, v);
        if (i < samples.length - 1) {
          const base = i * 2;
          deckIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
      const deckGeo = track(new THREE.BufferGeometry());
      deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3));
      deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(deckUv, 2));
      deckGeo.setIndex(deckIdx);
      deckGeo.computeVertexNormals();
      const deckMesh = new THREE.Mesh(deckGeo, opts.isRamp ? rampMat : deckMat);
      deckMesh.receiveShadow = true;
      this.group.add(deckMesh);

      // Helper to build extruded cross-section strip along ribbon
      const buildProfileStrip = (
        profile: Array<[number, number]>, // [lateral offset, vertical offset]
        mat: THREE.Material,
        startIdx = 0,
        endIdx = samples.length - 1,
        taperEnds = false,
      ) => {
        const pos: number[] = [];
        const indices: number[] = [];
        const pCount = profile.length;
        const totalSpan = Math.max(1, endIdx - startIdx);
        for (let i = startIdx; i <= endIdx; i++) {
          const s = samples[i];
          let yScale = 1;
          if (taperEnds) {
            const localT = (i - startIdx) / totalSpan;
            yScale = Math.min(smoothstep(0, 0.08, localT), smoothstep(1, 0.92, localT));
          }
          for (let j = 0; j < pCount; j++) {
            const [lat, dy] = profile[j];
            pos.push(s.x + s.rx * lat, s.y + dy * yScale, s.z + s.rz * lat);
          }
          if (i < endIdx) {
            const row = (i - startIdx) * pCount;
            const next = row + pCount;
            for (let j = 0; j < pCount - 1; j++) {
              indices.push(row + j, row + j + 1, next + j, row + j + 1, next + j + 1, next + j);
            }
          }
        }
        const geo = track(new THREE.BufferGeometry());
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat);
        this.group.add(mesh);
      };

      // 2. Sculpted beveled Jersey barriers (left & right)
      const bStart = opts.openStart ? 2 : 0;
      const bEnd = opts.openEnd ? samples.length - 3 : samples.length - 1;
      for (const side of [-1, 1] as const) {
        const inner = side * (halfW - 0.14);
        const outer = side * (halfW + 0.32);
        const topIn = side * (halfW + 0.02);
        const topOut = side * (halfW + 0.24);
        const profile: Array<[number, number]> =
          side > 0
            ? [
                [inner, -0.02],
                [topIn, 0.88],
                [topOut, 0.92],
                [outer, 0.0],
                [outer, -0.36],
              ]
            : [
                [outer, -0.36],
                [outer, 0.0],
                [topOut, 0.92],
                [topIn, 0.88],
                [inner, -0.02],
              ];
        buildProfileStrip(profile, concreteMat, bStart, bEnd, opts.isRamp);
      }

      // 3. Tapered box-girder concrete belly underneath the deck
      const gTop = halfW + 0.28;
      const gBot = halfW - 0.85;
      const gDepth = opts.isRamp ? -0.62 : -0.92;
      buildProfileStrip(
        [
          [gTop, -0.32],
          [gBot, gDepth],
          [-gBot, gDepth],
          [-gTop, -0.32],
        ],
        girderMat,
        opts.isRamp ? 4 : 0,
        samples.length - 1,
        opts.isRamp,
      );

      // 4. Subtle under-deck neon runner strips (coral outer, cyan inner)
      if (opts.addNeon) {
        for (const side of [-1, 1] as const) {
          const pts: THREE.Vector3[] = [];
          const lat = side * (halfW + 0.34);
          const stride = 2;
          for (let i = 0; i < samples.length; i += stride) {
            const s = samples[i];
            pts.push(new THREE.Vector3(s.x + s.rx * lat, s.y - 0.28, s.z + s.rz * lat));
          }
          if (pts.length >= 3) {
            const nCurve = new THREE.CatmullRomCurve3(pts, opts.closed);
            const nGeo = track(new THREE.TubeGeometry(nCurve, Math.floor(pts.length * 1.4), 0.085, 6, opts.closed));
            this.group.add(new THREE.Mesh(nGeo, side > 0 ? this.coralNeonMat : this.cyanNeonMat));
          }
        }
      }

      // 5. Flared architectural V-piers grounded into terrain/seabed
      const capGeo = track(new THREE.BoxGeometry(opts.width * 0.78, 0.52, 1.35));
      for (let i = opts.isRamp ? 6 : 2; i < samples.length - 2; i += opts.pierStep) {
        const s = samples[i];
        if (s.y < 2.2) continue;
        if (isRoadOrBridge(s.x, s.z)) continue;
        const footY = -1.6;
        const pierH = s.y - 0.85 - footY;
        if (pierH < 1.5) continue;
        const yaw = Math.atan2(-s.rz, s.rx);

        const pierGroup = new THREE.Group();
        pierGroup.position.set(s.x, 0, s.z);
        pierGroup.rotation.y = yaw;

        // Crosshead hammer cap supporting box girder
        const cap = new THREE.Mesh(capGeo, concreteMat);
        cap.position.y = s.y - 0.92;
        pierGroup.add(cap);

        // Twin angled chamfered columns forming a sculpted V-pier (single tapered column on ramps)
        if (opts.isRamp) {
          const colGeo = track(new THREE.CylinderGeometry(0.46, 0.62, pierH, 10));
          const col = new THREE.Mesh(colGeo, concreteMat);
          col.position.y = footY + pierH * 0.5;
          pierGroup.add(col);
        } else {
          const colGeo = track(new THREE.CylinderGeometry(0.48, 0.58, pierH, 10));
          for (const side of [-1, 1] as const) {
            const col = new THREE.Mesh(colGeo, concreteMat);
            col.position.set(side * 1.35, footY + pierH * 0.5, 0);
            col.rotation.z = side * -0.14;
            pierGroup.add(col);
          }
          // Ground plinth footing
          const baseGeo = track(new THREE.BoxGeometry(3.4, 0.55, 1.8));
          const base = new THREE.Mesh(baseGeo, girderMat);
          base.position.y = 0.22;
          pierGroup.add(base);
        }

        this.group.add(pierGroup);
        colliders.push({
          minX: s.x - (opts.isRamp ? 0.7 : 1.5),
          maxX: s.x + (opts.isRamp ? 0.7 : 1.5),
          minZ: s.z - 0.95,
          maxZ: s.z + 0.95,
          maxY: s.y - 1.2,
          label: 'Skyway Support Pier',
        });
      }

      // 6. Sleek arched cobra-head LED streetlights along outer barrier
      if (opts.lampStep > 0) {
        const mastGeo = track(new THREE.CylinderGeometry(0.06, 0.1, 4.4, 8));
        const armGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6));
        const headGeo = track(new THREE.BoxGeometry(0.55, 0.12, 0.28));
        for (let i = 1; i < samples.length - 1; i += opts.lampStep) {
          const s = samples[i];
          if (opts.isRamp && s.y < 1.8) continue;
          const side = 1;
          const lx = s.x + s.rx * (side * (halfW + 0.18));
          const lz = s.z + s.rz * (side * (halfW + 0.18));
          const yaw = Math.atan2(-s.rz, s.rx);

          const lg = new THREE.Group();
          lg.position.set(lx, s.y + 0.88, lz);
          lg.rotation.y = yaw;

          const mast = new THREE.Mesh(mastGeo, poleMat);
          mast.position.y = 2.2;
          lg.add(mast);

          const arm = new THREE.Mesh(armGeo, poleMat);
          arm.rotation.z = Math.PI / 2 - 0.16;
          arm.position.set(-0.88, 4.45, 0);
          lg.add(arm);

          const head = new THREE.Mesh(headGeo, this.lampGlowMat);
          head.position.set(-1.72, 4.52, 0);
          lg.add(head);

          this.group.add(lg);
        }
      }
    };

    // =========================================================================
    // 1. "LEONIDA SKYWAY" — Closed Sweeping Curved Elevated Orbital Expressway
    //    Glides cleanly around city edges, soars at y = 8.4m above both East sea
    //    bridges (y = 3.2m), and stays well south of the existing southFlyover (z = 88).
    // =========================================================================
    addRibbon({
      points: [
        new THREE.Vector3(-48, 7.6, -90),
        new THREE.Vector3(0, 7.8, -92),
        new THREE.Vector3(52, 7.8, -90),
        new THREE.Vector3(92, 8.2, -82),
        new THREE.Vector3(108, 8.5, -54), // Soars above North Sea Bridge (y=3.2)
        new THREE.Vector3(111, 8.5, -10), // Scenic oceanfront bypass east of Ocean Drive lobby
        new THREE.Vector3(108, 8.5, 36),  // Soars above South Sea Bridge (y=3.2)
        new THREE.Vector3(96, 8.2, 76),
        new THREE.Vector3(64, 7.9, 98),
        new THREE.Vector3(0, 7.8, 102),   // Cleanly south of southFlyover (z=88)
        new THREE.Vector3(-64, 7.8, 96),
        new THREE.Vector3(-89, 7.7, 70),
        new THREE.Vector3(-92, 7.6, 24),
        new THREE.Vector3(-92, 7.6, -24),
        new THREE.Vector3(-88, 7.6, -70),
      ],
      closed: true,
      steps: 136,
      width: 9.2,
      isRamp: false,
      pierStep: 5,
      lampStep: 6,
      addNeon: true,
    });

    // =========================================================================
    // 2. FOUR SMOOTH CURVED INTERCHANGE ON/OFF RAMPS (street y=0.04 -> skyway)
    // =========================================================================
    // A. North Skyline Ramp: starts on North Pegassi Ave (x=-22, z=-76), climbs East onto skyway
    addRibbon({
      points: [
        new THREE.Vector3(-24, 0.05, -76),
        new THREE.Vector3(-8, 0.9, -78),
        new THREE.Vector3(10, 3.0, -82),
        new THREE.Vector3(28, 5.7, -87),
        new THREE.Vector3(46, 7.8, -90.4),
      ],
      closed: false,
      steps: 26,
      width: 6.4,
      isRamp: true,
      pierStep: 7,
      lampStep: 0,
      addNeon: false,
      openStart: true,
      openEnd: true,
    });

    // B. NE Oceanfront Sweeping Ramp: starts on Ocean Drive (x=76, z=-48), climbs North-East
    addRibbon({
      points: [
        new THREE.Vector3(76, 0.05, -48),
        new THREE.Vector3(79, 1.1, -60),
        new THREE.Vector3(88, 3.4, -70),
        new THREE.Vector3(99, 6.1, -72),
        new THREE.Vector3(106.5, 8.4, -56),
      ],
      closed: false,
      steps: 28,
      width: 6.4,
      isRamp: true,
      pierStep: 7,
      lampStep: 0,
      addNeon: false,
      openStart: true,
      openEnd: true,
    });

    // C. SE Ocean Drive / Causeway Sweeping Interchange Loop: climbs from (76, 48) up to (106.5, 48)
    addRibbon({
      points: [
        new THREE.Vector3(76, 0.05, 48),
        new THREE.Vector3(79, 1.1, 61),
        new THREE.Vector3(88, 3.4, 71),
        new THREE.Vector3(99, 6.1, 70),
        new THREE.Vector3(106.5, 8.4, 48),
      ],
      closed: false,
      steps: 26,
      width: 6.4,
      isRamp: true,
      pierStep: 7,
      lampStep: 0,
      addNeon: false,
      openStart: true,
      openEnd: true,
    });

    // D. West Boulevard Ramp: climbs South from (-76, -4) smoothly onto West skyway (-92, 50)
    addRibbon({
      points: [
        new THREE.Vector3(-76, 0.05, -4),
        new THREE.Vector3(-79, 1.0, 12),
        new THREE.Vector3(-84, 3.1, 28),
        new THREE.Vector3(-89, 5.7, 42),
        new THREE.Vector3(-91.2, 7.65, 56),
      ],
      closed: false,
      steps: 26,
      width: 6.4,
      isRamp: true,
      pierStep: 7,
      lampStep: 0,
      addNeon: false,
      openStart: true,
      openEnd: true,
    });

    // =========================================================================
    // 3. ROUNDED INTERSECTION CORNER APRONS, CURVED CURBS & WHITE STOP BARS
    //    Softens crisp 90-degree road grid corners into smooth curved junctions.
    // =========================================================================
    const cornerFilletShape = new THREE.Shape();
    const fr = 4.4;
    cornerFilletShape.moveTo(0, 0);
    cornerFilletShape.lineTo(fr, 0);
    cornerFilletShape.absarc(fr, fr, fr, -Math.PI / 2, Math.PI, true);
    cornerFilletShape.closePath();
    const filletGeo = track(
      new THREE.ExtrudeGeometry(cornerFilletShape, {
        depth: 0.04,
        bevelEnabled: false,
        curveSegments: 12,
      }),
    );
    filletGeo.rotateX(-Math.PI / 2);

    const filletMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2a303a,
        roughness: 0.86,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide,
      }),
    );
    const curbArcGeo = track(new THREE.TorusGeometry(fr, 0.16, 6, 12, Math.PI / 2));
    curbArcGeo.rotateX(Math.PI / 2);
    const curbMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd4dae2, roughness: 0.72 }),
    );
    const stopBarGeo = track(new THREE.BoxGeometry(5.2, 0.024, 0.48));
    const stopBarMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.86,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    );

    const junctions: Array<[number, number, number, number]> = [
      // [ix, iz, halfRoadX, halfRoadZ]
      [-38, -38, 6, 6],
      [38, -38, 6, 6],
      [-38, 38, 6, 6],
      [38, 38, 6, 6],
      [76, -38, 7, 6],
      [76, 38, 7, 6],
      [-76, -38, 7, 6],
      [-76, 38, 7, 6],
      [-38, -76, 6, 7],
      [38, -76, 6, 7],
      [-38, 76, 6, 7],
      [38, 76, 6, 7],
      [-76, -76, 7, 7],
      [76, -76, 7, 7],
      [-76, 76, 7, 7],
      [76, 76, 7, 7],
    ];

    const filletTransforms: THREE.Matrix4[] = [];
    const curbTransforms: THREE.Matrix4[] = [];
    const stopTransforms: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    for (const [ix, iz, hx, hz] of junctions) {
      const corners: Array<[number, number, number]> = [
        [ix + hx, iz + hz, -Math.PI / 2],
        [ix - hx, iz + hz, Math.PI],
        [ix - hx, iz - hz, Math.PI / 2],
        [ix + hx, iz - hz, 0],
      ];
      for (const [cx, cz, rotY] of corners) {
        // Keep fillets inside outer city slab
        if (Math.abs(cx) > 89 || Math.abs(cz) > 89) continue;
        dummy.position.set(cx, 0.052, cz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        filletTransforms.push(dummy.matrix.clone());

        // Curved bullnose curb rim along outer arc
        const dx = cx > ix ? fr : -fr;
        const dz = cz > iz ? fr : -fr;
        dummy.position.set(cx + dx, 0.08, cz + dz);
        const arcRot =
          cx > ix && cz > iz
            ? Math.PI
            : cx < ix && cz > iz
              ? Math.PI / 2
              : cx < ix && cz < iz
                ? 0
                : -Math.PI / 2;
        dummy.rotation.set(0, arcRot, 0);
        dummy.updateMatrix();
        curbTransforms.push(dummy.matrix.clone());
      }

      // Crisp white stop bars just behind each approach crosswalk
      const bars: Array<[number, number, number]> = [
        [ix + 3.0, iz - hz - 4.1, 0],
        [ix - 3.0, iz + hz + 4.1, 0],
        [ix - hx - 4.1, iz - 3.0, Math.PI / 2],
        [ix + hx + 4.1, iz + 3.0, Math.PI / 2],
      ];
      for (const [bx, bz, ry] of bars) {
        if (Math.abs(bx) > 88 || Math.abs(bz) > 88) continue;
        dummy.position.set(bx, 0.062, bz);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        stopTransforms.push(dummy.matrix.clone());
      }
    }

    const buildInst = (geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[]) => {
      if (mats.length === 0) return;
      const im = new THREE.InstancedMesh(geo, mat, mats.length);
      for (let i = 0; i < mats.length; i++) im.setMatrixAt(i, mats[i]);
      im.instanceMatrix.needsUpdate = true;
      im.receiveShadow = true;
      this.group.add(im);
    };
    buildInst(filletGeo, filletMat, filletTransforms);
    buildInst(curbArcGeo, curbMat, curbTransforms);
    buildInst(stopBarGeo, stopBarMat, stopTransforms);

    // Subtle glowing ramp entry chevron beacons so players easily spot the 4 skyway entrances
    const rampMouths: Array<[number, number, number]> = [
      [-24, -76, Math.PI / 2],
      [76, -48, Math.PI],
      [76, 48, 0],
      [-76, -4, 0],
    ];
    const signPostGeo = track(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8));
    const signBoardGeo = track(new THREE.BoxGeometry(2.6, 0.82, 0.12));
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 256;
    signCanvas.height = 80;
    const sctx = signCanvas.getContext('2d');
    if (sctx) {
      sctx.fillStyle = '#065f46';
      sctx.fillRect(0, 0, 256, 80);
      sctx.strokeStyle = '#ecfdf5';
      sctx.lineWidth = 4;
      sctx.strokeRect(5, 5, 246, 70);
      sctx.fillStyle = '#ffffff';
      sctx.font = 'bold 26px sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText('SKYWAY ↑', 128, 49);
    }
    const signTex = track(new THREE.CanvasTexture(signCanvas));
    signTex.colorSpace = THREE.SRGBColorSpace;
    const signMat = track(new THREE.MeshBasicMaterial({ map: signTex }));
    for (const [mx, mz, ry] of rampMouths) {
      const sideX = Math.cos(ry) * 4.0;
      const sideZ = -Math.sin(ry) * 4.0;
      const sg = new THREE.Group();
      sg.position.set(mx + sideX, 0, mz + sideZ);
      sg.rotation.y = ry;
      const post = new THREE.Mesh(signPostGeo, poleMat);
      post.position.y = 1.8;
      const board = new THREE.Mesh(signBoardGeo, signMat);
      board.position.y = 3.5;
      sg.add(post, board);
      this.group.add(sg);
    }
  }

  public setQueryY(y: number): void {
    this.queryY = y;
  }

  public getHeightAt(x: number, z: number, overrideHintY?: number): number | null {
    const cx = Math.floor(x / CELL_SIZE);
    const cz = Math.floor(z / CELL_SIZE);
    const list = this.buckets.get(cellKey(cx, cz));
    if (!list) return null;

    const hintY = overrideHintY !== undefined ? overrideHintY : this.queryY;
    let bestY: number | null = null;
    for (let i = 0; i < list.length; i++) {
      const seg = this.segments[list[i]];
      const t = THREE.MathUtils.clamp(
        ((x - seg.ax) * seg.abx + (z - seg.az) * seg.abz) / seg.lenSq,
        0,
        1,
      );
      const px = seg.ax + seg.abx * t;
      const pz = seg.az + seg.abz * t;
      const dx = x - px;
      const dz = z - pz;
      const maxLat = seg.halfWidth - 0.1;
      if (dx * dx + dz * dz > maxLat * maxLat) continue;
      const deckY = seg.ay + (seg.by - seg.ay) * t;
      // Allow climbing ramp mouths cleanly; require being near/above elevated deck so cars can drive under
      if (deckY > 1.75 && hintY < deckY - 2.05) continue;
      if (bestY === null || deckY > bestY) {
        bestY = deckY;
      }
    }
    return bestY !== null ? bestY + 0.04 : null;
  }

  public resolveGuardrails(
    x: number,
    z: number,
    y: number,
    radius: number,
  ): { x: number; z: number; hit: boolean } {
    if (y < 1.35) return { x, z, hit: false };
    const cx = Math.floor(x / CELL_SIZE);
    const cz = Math.floor(z / CELL_SIZE);
    const list = this.buckets.get(cellKey(cx, cz));
    if (!list) return { x, z, hit: false };

    let bestDistSq = Infinity;
    let bestPx = x;
    let bestPz = z;
    let bestSeg: RibbonSegment | null = null;
    let bestDeckY = 0;
    for (let i = 0; i < list.length; i++) {
      const seg = this.segments[list[i]];
      const t = THREE.MathUtils.clamp(
        ((x - seg.ax) * seg.abx + (z - seg.az) * seg.abz) / seg.lenSq,
        0,
        1,
      );
      const px = seg.ax + seg.abx * t;
      const pz = seg.az + seg.abz * t;
      const dSq = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestPx = px;
        bestPz = pz;
        bestSeg = seg;
        bestDeckY = seg.ay + (seg.by - seg.ay) * t;
      }
    }
    if (!bestSeg || bestDeckY < 1.4 || Math.abs(y - bestDeckY) > 1.65) {
      return { x, z, hit: false };
    }
    const maxAllowed = Math.max(0.5, bestSeg.halfWidth - 0.35 - radius);
    const outerCapture = bestSeg.halfWidth + 0.65;
    if (bestDistSq > maxAllowed * maxAllowed && bestDistSq < outerCapture * outerCapture) {
      const d = Math.sqrt(bestDistSq) || 1;
      return {
        x: bestPx + ((x - bestPx) / d) * maxAllowed,
        z: bestPz + ((z - bestPz) / d) * maxAllowed,
        hit: true,
      };
    }
    return { x, z, hit: false };
  }

  public update(gameTimeHours: number): void {
    const h = ((gameTimeHours % 24) + 24) % 24;
    const isNight = h >= 19.2 || h < 5.8;
    const isDusk = (h >= 16.5 && h < 19.2) || (h >= 5.8 && h < 7.8);
    const glow = isNight ? 0.88 : isDusk ? 0.56 : 0.14;
    this.coralNeonMat.opacity = glow;
    this.cyanNeonMat.opacity = glow;
    this.lampGlowMat.color.setHex(isNight || isDusk ? 0xfff3c4 : 0x94a3b8);
  }

  public dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.group.removeFromParent();
  }
}
