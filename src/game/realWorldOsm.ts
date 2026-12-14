import * as THREE from 'three';
import { RealWorldRoadSegment } from './types';
import { ColliderBox } from './world';

export const REAL_WORLD_ORIGIN_X = 900;
export const REAL_WORLD_ORIGIN_Z = 900;
export const REAL_WORLD_HALF_EXTENT = 345;

export interface RealWorldVehicleSpawn {
  kind: 'thar_4x4' | 'bullet_350' | 'tractor' | 'rickshaw';
  x: number;
  z: number;
  heading: number;
}

export interface BuiltRealWorldSector {
  group: THREE.Group;
  colliders: ColliderBox[];
  roads: RealWorldRoadSegment[];
  spawnPoint: { x: number; z: number; heading: number };
  vehicleSpawns: RealWorldVehicleSpawn[];
  stats: {
    roadCount: number;
    buildingCount: number;
    treeCount: number;
    fromOsm: boolean;
  };
  dispose: () => void;
}

interface OsmNodeElement {
  type: 'node';
  id: number;
  lat: number;
  lon: number;
  tags?: Record<string, string>;
}

interface OsmWayElement {
  type: 'way';
  id: number;
  nodes: number[];
  tags?: Record<string, string>;
}

type OsmElement = OsmNodeElement | OsmWayElement;

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function createSeededRandom(seedInput: number): () => number {
  let state = (Math.floor(Math.abs(seedInput)) % 2147483647) || 1337;
  return () => {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function latLngToWorld(
  lat: number,
  lng: number,
  centerLat: number,
  centerLng: number,
): { x: number; z: number } {
  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.max(0.2, Math.cos((centerLat * Math.PI) / 180));
  const x = REAL_WORLD_ORIGIN_X + (lng - centerLng) * metersPerDegLng;
  const z = REAL_WORLD_ORIGIN_Z - (lat - centerLat) * metersPerDegLat;
  return { x, z };
}

async function fetchOsmElements(lat: number, lng: number): Promise<OsmElement[] | null> {
  const query = `[out:json][timeout:9];
(
  way["highway"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
  way["building"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
  way["natural"="water"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
  way["waterway"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
  way["landuse"~"farmland|orchard|meadow|grass|forest|residential|commercial"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
  node["amenity"~"place_of_worship|fuel|school|hospital|marketplace"](around:330,${lat.toFixed(5)},${lng.toFixed(5)});
);
out body;
>;
out skel qt;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8500);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) continue;
      const json = (await res.json()) as { elements?: OsmElement[] };
      if (Array.isArray(json.elements) && json.elements.length > 0) {
        return json.elements;
      }
    } catch {
      window.clearTimeout(timer);
    }
  }
  return null;
}

function createSignCanvasTexture(placeName: string, lat: number, lng: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 22);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    const label = placeName.length > 30 ? `${placeName.slice(0, 29)}...` : placeName;
    ctx.fillText(label.toUpperCase(), 256, 62);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`LIVE GPS: ${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`, 256, 98);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function pointToSegmentDistSq(
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const l2 = dx * dx + dz * dz;
  if (l2 < 0.001) return (px - x1) * (px - x1) + (pz - z1) * (pz - z1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2));
  const cx = x1 + t * dx;
  const cz = z1 + t * dz;
  return (px - cx) * (px - cx) + (pz - cz) * (pz - cz);
}

export async function buildRealWorldSector(
  placeName: string,
  lat: number,
  lng: number,
  isVillageHint: boolean,
): Promise<BuiltRealWorldSector> {
  const elements = await fetchOsmElements(lat, lng);
  const rand = createSeededRandom((lat + 90) * 10000 + (lng + 180) * 7919);

  const group = new THREE.Group();
  group.name = 'real_world_gps_sector';
  const colliders: ColliderBox[] = [];
  const roads: RealWorldRoadSegment[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Shared 60-FPS PBR Palette
  const baseGroundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isVillageHint ? 0x5c7a38 : 0x4b5c42,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );
  const outerHorizonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isVillageHint ? 0x4b632e : 0x3b4836,
      roughness: 0.96,
      metalness: 0.0,
    }),
  );
  const asphaltRoadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262d38,
      roughness: 0.86,
      metalness: 0.06,
    }),
  );
  const dirtRoadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b6b43,
      roughness: 0.96,
      metalness: 0.01,
    }),
  );
  const laneStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.7,
    }),
  );
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.14,
      metalness: 0.48,
    }),
  );
  const cropGreenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92 }),
  );
  const cropMustardMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.9 }),
  );
  const roofTerracottaMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.84 }),
  );
  const roofConcreteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }),
  );
  const tankBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.15 }),
  );
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.94 }),
  );
  const foliageMatA = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2e6f2d, roughness: 0.88 }),
  );
  const foliageMatB = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3f8236, roughness: 0.88 }),
  );
  const saffronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52, metalness: 0.12 }),
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 }),
  );
  const glassFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.2, metalness: 0.65 }),
  );

  const facadeColors = [0xfef3c7, 0xfde68a, 0xe2e8f0, 0xfed7aa, 0xbae6fd, 0xd6b08c, 0xfecdd3];
  const facadeMats = facadeColors.map((hex) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.82,
        metalness: 0.04,
      }),
    ),
  );

  // Base terrain + outer horizon skirt
  const outerGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1400, 1400)), outerHorizonMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(REAL_WORLD_ORIGIN_X, -0.04, REAL_WORLD_ORIGIN_Z);
  outerGround.receiveShadow = true;
  group.add(outerGround);

  const mainGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(720, 720)), baseGroundMat);
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.position.set(REAL_WORLD_ORIGIN_X, -0.015, REAL_WORLD_ORIGIN_Z);
  mainGround.receiveShadow = true;
  group.add(mainGround);

  // Shared tree/prop geometries
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 3.1, 6));
  const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(2.15, 0));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 1.05, 8));
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 6));
  const roadMarkGeo = trackGeo(new THREE.PlaneGeometry(0.24, 2.2));
  const roadSegGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const buildingUnitGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const pitchedRoofGeo = trackGeo(new THREE.ConeGeometry(0.72, 0.45, 4));

  const nodeMap = new Map<number, { x: number; z: number }>();
  const ways: OsmWayElement[] = [];
  const amenityNodes: Array<{ x: number; z: number; amenity: string }> = [];

  if (elements) {
    for (const el of elements) {
      if (el.type === 'node') {
        const pt = latLngToWorld(el.lat, el.lon, lat, lng);
        nodeMap.set(el.id, pt);
        if (el.tags?.amenity) {
          amenityNodes.push({ x: pt.x, z: pt.z, amenity: el.tags.amenity });
        }
      } else if (el.type === 'way') {
        ways.push(el);
      }
    }
  }

  let fromOsm = false;
  let buildingCount = 0;
  let treeCount = 0;

  // 1. Landuse (Farmland / Parks / Meadow)
  let landuseCount = 0;
  for (const w of ways) {
    const lu = w.tags?.landuse;
    if (!lu || landuseCount >= 65) continue;
    const pts = w.nodes
      .map((id) => nodeMap.get(id))
      .filter((p): p is { x: number; z: number } => Boolean(p));
    if (pts.length < 3) continue;

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    if (
      Math.abs(cx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT + 20 ||
      Math.abs(cz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT + 20
    ) {
      continue;
    }
    const bw = Math.max(4, Math.min(180, maxX - minX));
    const bd = Math.max(4, Math.min(180, maxZ - minZ));
    const patchMat =
      lu === 'farmland'
        ? rand() < 0.38
          ? cropMustardMat
          : cropGreenMat
        : cropGreenMat;
    const patch = new THREE.Mesh(roadSegGeo, patchMat);
    patch.rotation.x = -Math.PI / 2;
    patch.scale.set(bw, bd, 1);
    patch.position.set(cx, 0.004, cz);
    patch.receiveShadow = true;
    group.add(patch);
    landuseCount++;
  }

  // 2. Water Bodies (Rivers / Ponds / Canals)
  let waterCount = 0;
  for (const w of ways) {
    const isWater = w.tags?.natural === 'water' || Boolean(w.tags?.waterway);
    if (!isWater || waterCount >= 35) continue;
    const pts = w.nodes
      .map((id) => nodeMap.get(id))
      .filter((p): p is { x: number; z: number } => Boolean(p));
    if (pts.length < 2) continue;

    if (w.tags?.waterway && pts.length >= 2) {
      for (let i = 0; i < pts.length - 1 && waterCount < 35; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const len = Math.hypot(b.x - a.x, b.z - a.z);
        if (len < 1.5) continue;
        const mx = (a.x + b.x) * 0.5;
        const mz = (a.z + b.z) * 0.5;
        if (
          Math.abs(mx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT + 15 ||
          Math.abs(mz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT + 15
        ) {
          continue;
        }
        const yaw = Math.atan2(b.x - a.x, b.z - a.z);
        const strip = new THREE.Mesh(roadSegGeo, waterMat);
        strip.rotation.order = 'YXZ';
        strip.rotation.y = yaw;
        strip.rotation.x = -Math.PI / 2;
        strip.scale.set(w.tags.waterway === 'river' ? 14 : 6, len + 2, 1);
        strip.position.set(mx, 0.012, mz);
        group.add(strip);
        waterCount++;
      }
    } else {
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.z < minZ) minZ = p.z;
        if (p.z > maxZ) maxZ = p.z;
      }
      const cx = (minX + maxX) * 0.5;
      const cz = (minZ + maxZ) * 0.5;
      if (
        Math.abs(cx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT + 15 ||
        Math.abs(cz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT + 15
      ) {
        continue;
      }
      const pond = new THREE.Mesh(roadSegGeo, waterMat);
      pond.rotation.x = -Math.PI / 2;
      pond.scale.set(Math.max(8, Math.min(120, maxX - minX)), Math.max(8, Math.min(120, maxZ - minZ)), 1);
      pond.position.set(cx, 0.012, cz);
      group.add(pond);
      waterCount++;
    }
  }

  // 3. Real GPS Roads (way["highway"])
  const addRoadSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    width: number,
    isDirt: boolean,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1.2) return;
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    if (
      Math.abs(mx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT + 30 ||
      Math.abs(mz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT + 30
    ) {
      return;
    }

    const yaw = Math.atan2(dx, dz);
    const mesh = new THREE.Mesh(roadSegGeo, isDirt ? dirtRoadMat : asphaltRoadMat);
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = yaw;
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(width, len + width * 0.42, 1);
    mesh.position.set(mx, isDirt ? 0.018 : 0.024, mz);
    mesh.receiveShadow = true;
    group.add(mesh);

    if (!isDirt && width >= 6.8 && len >= 7 && roads.length % 2 === 0) {
      const stripe = new THREE.Mesh(roadMarkGeo, laneStripeMat);
      stripe.rotation.order = 'YXZ';
      stripe.rotation.y = yaw;
      stripe.rotation.x = -Math.PI / 2;
      stripe.scale.set(1, Math.min(1.6, len * 0.35), 1);
      stripe.position.set(mx, 0.036, mz);
      group.add(stripe);
    }

    roads.push({ x1, z1, x2, z2, width, isDirt });
  };

  for (const w of ways) {
    const hw = w.tags?.highway;
    if (!hw || roads.length >= 260) continue;
    const pts = w.nodes
      .map((id) => nodeMap.get(id))
      .filter((p): p is { x: number; z: number } => Boolean(p));
    if (pts.length < 2) continue;

    fromOsm = true;
    const surface = w.tags?.surface?.toLowerCase() ?? '';
    const isDirt =
      hw === 'track' ||
      hw === 'path' ||
      hw === 'footway' ||
      hw === 'bridleway' ||
      surface.includes('unpaved') ||
      surface.includes('dirt') ||
      surface.includes('mud') ||
      surface.includes('gravel') ||
      (isVillageHint && (hw === 'service' || hw === 'unclassified'));
    const width =
      hw === 'motorway' || hw === 'trunk' || hw === 'primary'
        ? 9.6
        : hw === 'secondary' || hw === 'tertiary'
          ? 7.8
          : isDirt
            ? 4.8
            : 6.2;

    for (let i = 0; i < pts.length - 1 && roads.length < 260; i++) {
      addRoadSegment(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, width, isDirt);
    }
  }

  // Fallback synthetic Indian road cross-network if OSM returned zero roads
  if (roads.length === 0) {
    const mainHeadingAngle = (rand() - 0.5) * 0.45;
    const cosA = Math.cos(mainHeadingAngle);
    const sinA = Math.sin(mainHeadingAngle);
    const rotPt = (lx: number, lz: number) => ({
      x: REAL_WORLD_ORIGIN_X + lx * cosA - lz * sinA,
      z: REAL_WORLD_ORIGIN_Z + lx * sinA + lz * cosA,
    });

    const p1 = rotPt(-280, 0);
    const p2 = rotPt(280, 0);
    addRoadSegment(p1.x, p1.z, p2.x, p2.z, isVillageHint ? 6.4 : 8.8, isVillageHint);

    const s1 = rotPt(0, -240);
    const s2 = rotPt(0, 240);
    addRoadSegment(s1.x, s1.z, s2.x, s2.z, isVillageHint ? 5.2 : 7.4, isVillageHint);

    const b1 = rotPt(-140, -140);
    const b2 = rotPt(140, -140);
    addRoadSegment(b1.x, b1.z, b2.x, b2.z, 5.4, true);

    const b3 = rotPt(-120, 125);
    const b4 = rotPt(130, 125);
    addRoadSegment(b3.x, b3.z, b4.x, b4.z, 5.4, true);
  }

  // Helper to ensure placed procedural buildings/trees never block real GPS roads
  const isNearAnyRoad = (px: number, pz: number, clearance: number): boolean => {
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      const maxD = r.width * 0.5 + clearance;
      if (pointToSegmentDistSq(px, pz, r.x1, r.z1, r.x2, r.z2) < maxD * maxD) {
        return true;
      }
    }
    return false;
  };

  // Pick spawn point right on the road closest to (900, 900)
  let bestRoad = roads[0];
  let bestDistSq = Infinity;
  for (const r of roads) {
    const mx = (r.x1 + r.x2) * 0.5;
    const mz = (r.z1 + r.z2) * 0.5;
    const d2 = (mx - REAL_WORLD_ORIGIN_X) ** 2 + (mz - REAL_WORLD_ORIGIN_Z) ** 2;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestRoad = r;
    }
  }
  const spawnX = (bestRoad.x1 + bestRoad.x2) * 0.5;
  const spawnZ = (bestRoad.z1 + bestRoad.z2) * 0.5;
  const spawnHeading = Math.atan2(bestRoad.x2 - bestRoad.x1, bestRoad.z2 - bestRoad.z1);

  const isNearSpawn = (px: number, pz: number, r = 11) =>
    (px - spawnX) * (px - spawnX) + (pz - spawnZ) * (pz - spawnZ) < r * r;

  // 4. Real OSM Buildings (way["building"])
  const addBuildingBox = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    yaw: number,
    styleIdx: number,
    addCollider: boolean,
  ) => {
    const mat = h > 13 && !isVillageHint && styleIdx % 3 === 0 ? glassFacadeMat : facadeMats[styleIdx % facadeMats.length];
    const body = new THREE.Mesh(buildingUnitGeo, mat);
    body.scale.set(w, h, d);
    body.position.set(cx, h * 0.5, cz);
    body.rotation.y = yaw;
    body.castShadow = buildingCount < 90;
    body.receiveShadow = true;
    group.add(body);

    if (isVillageHint && h < 5.6 && styleIdx % 2 === 0) {
      const roof = new THREE.Mesh(pitchedRoofGeo, roofTerracottaMat);
      roof.scale.set(Math.max(w, d) * 0.96, 1.45, Math.max(w, d) * 0.96);
      roof.position.set(cx, h + 0.3, cz);
      roof.rotation.y = yaw + Math.PI / 4;
      group.add(roof);
    } else {
      const roofCap = new THREE.Mesh(buildingUnitGeo, roofConcreteMat);
      roofCap.scale.set(w * 0.94, 0.28, d * 0.94);
      roofCap.position.set(cx, h + 0.14, cz);
      roofCap.rotation.y = yaw;
      group.add(roofCap);
      if (styleIdx % 3 !== 0) {
        const tank = new THREE.Mesh(tankGeo, tankBlueMat);
        tank.position.set(cx + w * 0.16, h + 0.72, cz + d * 0.16);
        group.add(tank);
      }
    }

    if (addCollider) {
      const cosY = Math.abs(Math.cos(yaw));
      const sinY = Math.abs(Math.sin(yaw));
      const halfX = (w * cosY + d * sinY) * 0.48;
      const halfZ = (w * sinY + d * cosY) * 0.48;
      colliders.push({
        minX: cx - halfX,
        maxX: cx + halfX,
        minZ: cz - halfZ,
        maxZ: cz + halfZ,
      });
    }
    buildingCount++;
  };

  for (const w of ways) {
    if (!w.tags?.building || buildingCount >= 220) continue;
    const pts = w.nodes
      .map((id) => nodeMap.get(id))
      .filter((p): p is { x: number; z: number } => Boolean(p));
    if (pts.length < 3) continue;

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    if (
      Math.abs(cx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT ||
      Math.abs(cz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT
    ) {
      continue;
    }
    if (isNearSpawn(cx, cz, 7.5)) continue;

    const spanW = Math.max(3.6, Math.min(34, maxX - minX));
    const spanD = Math.max(3.6, Math.min(34, maxZ - minZ));
    const edgeAngle = Math.atan2(pts[1].x - pts[0].x, pts[1].z - pts[0].z);
    const levels = Number(w.tags['building:levels'] ?? 0);
    const h =
      levels > 0
        ? Math.min(32, levels * 3.2)
        : isVillageHint
          ? 3.4 + rand() * 3.4
          : 4.5 + rand() * 11.5;

    addBuildingBox(cx, cz, spanW, spanD, h, edgeAngle, buildingCount, true);
  }

  // 5. Smart Desi Roadside Settlement Auto-Populator (when OSM village buildings aren't mapped)
  if (buildingCount < 16) {
    for (let i = 0; i < roads.length && buildingCount < 85; i += 1) {
      const r = roads[i];
      const len = Math.hypot(r.x2 - r.x1, r.z2 - r.z1);
      if (len < 12) continue;
      const yaw = Math.atan2(r.x2 - r.x1, r.z2 - r.z1);
      const nx = Math.cos(yaw);
      const nz = -Math.sin(yaw);
      const steps = Math.min(4, Math.floor(len / 14));
      for (let s = 1; s <= steps && buildingCount < 85; s++) {
        const t = s / (steps + 1);
        const rx = r.x1 + (r.x2 - r.x1) * t;
        const rz = r.z1 + (r.z2 - r.z1) * t;
        const side = (i + s) % 2 === 0 ? 1 : -1;
        const offset = r.width * 0.5 + 6.8 + rand() * 3.4;
        const bx = rx + nx * side * offset;
        const bz = rz + nz * side * offset;
        if (
          Math.abs(bx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT - 15 ||
          Math.abs(bz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT - 15
        ) {
          continue;
        }
        if (isNearSpawn(bx, bz, 12) || isNearAnyRoad(bx, bz, 4.4)) continue;

        const bw = isVillageHint ? 5.2 + rand() * 3.6 : 6.4 + rand() * 5.2;
        const bd = isVillageHint ? 4.8 + rand() * 3.4 : 6.0 + rand() * 4.8;
        const bh = isVillageHint ? 3.3 + rand() * 3.2 : 4.6 + rand() * 9.5;
        addBuildingBox(bx, bz, bw, bd, bh, yaw, buildingCount, true);
      }
    }
  }

  // Add open farmland fields around the village outer ring when village mode
  if (isVillageHint && landuseCount < 6) {
    const fieldOffsets = [
      [-125, -110, 68, 54],
      [115, -118, 72, 56],
      [-132, 108, 64, 58],
      [118, 114, 70, 52],
    ];
    for (let i = 0; i < fieldOffsets.length; i++) {
      const [ox, oz, fw, fd] = fieldOffsets[i];
      const fx = REAL_WORLD_ORIGIN_X + ox;
      const fz = REAL_WORLD_ORIGIN_Z + oz;
      if (!isNearAnyRoad(fx, fz, 18)) {
        const field = new THREE.Mesh(roadSegGeo, i % 2 === 0 ? cropMustardMat : cropGreenMat);
        field.rotation.x = -Math.PI / 2;
        field.scale.set(fw, fd, 1);
        field.position.set(fx, 0.004, fz);
        field.receiveShadow = true;
        group.add(field);
      }
    }
  }

  // 6. Real OSM Indian Amenities (Temples, Fuel Pumps, Schools/Clinics)
  for (const node of amenityNodes.slice(0, 14)) {
    if (isNearSpawn(node.x, node.z, 11) || isNearAnyRoad(node.x, node.z, 2.2)) continue;
    const am = node.amenity;
    if (am === 'place_of_worship') {
      const base = new THREE.Mesh(buildingUnitGeo, facadeMats[0]);
      base.scale.set(6, 4, 6);
      base.position.set(node.x, 2, node.z);
      group.add(base);
      const shikhar = new THREE.Mesh(pitchedRoofGeo, saffronMat);
      shikhar.scale.set(4.8, 5.5, 4.8);
      shikhar.position.set(node.x, 5.2, node.z);
      group.add(shikhar);
      colliders.push({ minX: node.x - 3, maxX: node.x + 3, minZ: node.z - 3, maxZ: node.z + 3 });
    } else if (am === 'fuel') {
      const canopy = new THREE.Mesh(buildingUnitGeo, saffronMat);
      canopy.scale.set(8, 0.7, 5);
      canopy.position.set(node.x, 4.2, node.z);
      group.add(canopy);
      const pillarA = new THREE.Mesh(poleGeo, steelMat);
      pillarA.position.set(node.x - 3.2, 2.1, node.z);
      const pillarB = new THREE.Mesh(poleGeo, steelMat);
      pillarB.position.set(node.x + 3.2, 2.1, node.z);
      group.add(pillarA, pillarB);
    }
  }

  // 7. Desi Neem / Peepal Trees & Roadside Utility Poles
  for (let i = 0; i < roads.length && treeCount < 115; i += 2) {
    const r = roads[i];
    const yaw = Math.atan2(r.x2 - r.x1, r.z2 - r.z1);
    const nx = Math.cos(yaw);
    const nz = -Math.sin(yaw);
    const side = i % 4 === 0 ? 1 : -1;
    const mx = (r.x1 + r.x2) * 0.5 + nx * side * (r.width * 0.5 + 3.4);
    const mz = (r.z1 + r.z2) * 0.5 + nz * side * (r.width * 0.5 + 3.4);
    if (
      Math.abs(mx - REAL_WORLD_ORIGIN_X) > REAL_WORLD_HALF_EXTENT - 10 ||
      Math.abs(mz - REAL_WORLD_ORIGIN_Z) > REAL_WORLD_HALF_EXTENT - 10
    ) {
      continue;
    }
    if (isNearSpawn(mx, mz, 9) || isNearAnyRoad(mx, mz, 2.2)) continue;

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.set(mx, 1.55, mz);
    const crown = new THREE.Mesh(canopyGeo, treeCount % 2 === 0 ? foliageMatA : foliageMatB);
    crown.position.set(mx, 3.85, mz);
    group.add(trunk, crown);
    colliders.push({ minX: mx - 0.55, maxX: mx + 0.55, minZ: mz - 0.55, maxZ: mz + 0.55 });
    treeCount++;
  }

  // 8. Live GPS Highway Welcome Gantry slightly ahead of player spawn
  const gantryX = spawnX + Math.sin(spawnHeading) * 18;
  const gantryZ = spawnZ + Math.cos(spawnHeading) * 18;
  const signTex = createSignCanvasTexture(placeName, lat, lng);
  textures.push(signTex);
  const signMat = trackMat(new THREE.MeshBasicMaterial({ map: signTex }));
  const gantry = new THREE.Group();
  gantry.position.set(gantryX, 0, gantryZ);
  gantry.rotation.y = spawnHeading;
  const postL = new THREE.Mesh(poleGeo, steelMat);
  postL.position.set(-5.2, 2.6, 0);
  const postR = new THREE.Mesh(poleGeo, steelMat);
  postR.position.set(5.2, 2.6, 0);
  const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 2.3, 0.35)), steelMat);
  board.position.set(0, 5.4, 0);
  const faceF = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(10.4, 2.0)), signMat);
  faceF.position.set(0, 5.4, 0.2);
  const faceB = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(10.4, 2.0)), signMat);
  faceB.position.set(0, 5.4, -0.2);
  faceB.rotation.y = Math.PI;
  gantry.add(postL, postR, board, faceF, faceB);
  group.add(gantry);

  // 9. Park 4 Iconic Desi Vehicles neatly along the real road around spawnPoint
  const fwdX = Math.sin(spawnHeading);
  const fwdZ = Math.cos(spawnHeading);
  const rightX = Math.cos(spawnHeading);
  const rightZ = -Math.sin(spawnHeading);

  const vehicleSpawns: RealWorldVehicleSpawn[] = [
    {
      kind: 'thar_4x4',
      x: spawnX + fwdX * 5.2 + rightX * 1.9,
      z: spawnZ + fwdZ * 5.2 + rightZ * 1.9,
      heading: spawnHeading,
    },
    {
      kind: 'bullet_350',
      x: spawnX + fwdX * 1.6 - rightX * 2.1,
      z: spawnZ + fwdZ * 1.6 - rightZ * 2.1,
      heading: spawnHeading,
    },
    {
      kind: 'tractor',
      x: spawnX - fwdX * 6.0 + rightX * 2.0,
      z: spawnZ - fwdZ * 6.0 + rightZ * 2.0,
      heading: spawnHeading,
    },
    {
      kind: 'rickshaw',
      x: spawnX + fwdX * 10.2 - rightX * 2.0,
      z: spawnZ + fwdZ * 10.2 - rightZ * 2.0,
      heading: spawnHeading,
    },
  ];

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    group,
    colliders,
    roads,
    spawnPoint: { x: spawnX, z: spawnZ, heading: spawnHeading },
    vehicleSpawns,
    stats: {
      roadCount: roads.length,
      buildingCount,
      treeCount,
      fromOsm,
    },
    dispose,
  };
}
