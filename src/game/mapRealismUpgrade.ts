import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import type { ColliderBox } from './world';

/**
 * Adds organic, non-boxy 3D environmental storytelling across the main Leonida city:
 * - Central Vice Plaza granite curbs, circular mosaic plaza, animated arching fountain water,
 *   lush instanced 3D grass tufts & wildflowers, and rounded multi-branch shade trees.
 * - Coastal displaced boulders along rectangular island corners & shorelines.
 * - Timber pier pilings dipping into the water on boardwalks, docks, and bridges.
 * - Swaying Grassrivers marsh reeds & cattails.
 * - Distant rolling organic mountain/hill horizon silhouettes framing the map edge.
 * - Boulevard storm drain grates, rounded crossing bollards, and sagging overhead wires.
 */
export class MapRealismUpgrade {
  public readonly group = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly fountainArcs: THREE.Mesh[] = [];
  private readonly fountainPlume: THREE.Mesh;
  private readonly fountainRingMat: THREE.MeshBasicMaterial;
  private readonly swayingGroups: Array<{ obj: THREE.Object3D; phase: number; amp: number }> = [];
  private readonly splashDroplets: Array<{ mesh: THREE.Mesh; angle: number; phase: number; speed: number; radius: number }> = [];
  private grassTuftMesh: THREE.InstancedMesh | null = null;
  private reedMesh: THREE.InstancedMesh | null = null;
  private readonly grassBaseMatrices: THREE.Matrix4[] = [];
  private readonly grassPhases: number[] = [];

  constructor(textures: ProceduralTextureSet, colliders: ColliderBox[]) {
    this.group.name = 'MapRealismUpgrade';

    const track = <T extends { dispose: () => void }>(res: T): T => {
      this.disposables.push(res);
      return res;
    };

    const isClearOfColliders = (x: number, z: number, pad: number): boolean => {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (x >= c.minX - pad && x <= c.maxX + pad && z >= c.minZ - pad && z <= c.maxZ + pad) {
          return false;
        }
      }
      return true;
    };

    // Deterministic pseudo-random helper
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // =========================================================================
    // 1. CENTRAL VICE PLAZA — Circular Medallion, Beveled Curbs & Animated Fountain
    // =========================================================================
    const graniteMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd6cfc2,
        normalMap: textures.concreteWallNormal,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughness: 0.72,
      }),
    );
    const darkStoneMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x64748b,
        normalMap: textures.sidewalkNormal,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.68,
      }),
    );

    // Circular stone plaza surrounding fountain
    const plazaOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(9.6, 9.85, 0.09, 40)), graniteMat);
    plazaOuter.position.y = 0.035;
    plazaOuter.receiveShadow = true;
    const plazaRing = new THREE.Mesh(track(new THREE.TorusGeometry(7.68, 0.44, 6, 36)), darkStoneMat);
    plazaRing.rotation.x = Math.PI / 2;
    plazaRing.scale.set(1, 1, 0.16);
    plazaRing.position.y = 0.082;
    plazaRing.receiveShadow = true;
    this.group.add(plazaOuter, plazaRing);

    // Subtle radial stone spokes around fountain plaza
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.02, 3.2)), darkStoneMat);
      spoke.position.set(Math.sin(a) * 7.8, 0.082, Math.cos(a) * 7.8);
      spoke.rotation.y = a;
      this.group.add(spoke);
    }

    // Glowing cyan underwater accent ring inside fountain basin
    this.fountainRingMat = track(
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.62 }),
    );
    const waterGlowRing = new THREE.Mesh(track(new THREE.TorusGeometry(3.25, 0.08, 8, 36)), this.fountainRingMat);
    waterGlowRing.rotation.x = Math.PI / 2;
    waterGlowRing.position.y = 1.03;
    this.group.add(waterGlowRing);

    // Sculpted animated parabolic water arcs (lower ring + upper bowl spill)
    const arcMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.72,
        roughness: 0.08,
      }),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ca * 4.35, 1.04, sa * 4.35),
        new THREE.Vector3(ca * 2.55, 3.45, sa * 2.55),
        new THREE.Vector3(ca * 1.15, 2.72, sa * 1.15),
      );
      const arc = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 14, 0.065, 6, false)), arcMat);
      this.group.add(arc);
      this.fountainArcs.push(arc);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ca * 1.95, 2.75, sa * 1.95),
        new THREE.Vector3(ca * 2.85, 2.4, sa * 2.85),
        new THREE.Vector3(ca * 3.55, 0.98, sa * 3.55),
      );
      const spill = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 12, 0.055, 6, false)), arcMat);
      this.group.add(spill);
      this.fountainArcs.push(spill);
    }

    // Center sculpted frothy plume shooting from top bronze finial
    const plumeProfile = [
      new THREE.Vector2(0.04, 0),
      new THREE.Vector2(0.16, 0.45),
      new THREE.Vector2(0.32, 1.05),
      new THREE.Vector2(0.46, 1.55),
      new THREE.Vector2(0.18, 1.85),
      new THREE.Vector2(0.01, 1.95),
    ];
    this.fountainPlume = new THREE.Mesh(track(new THREE.LatheGeometry(plumeProfile, 14)), arcMat);
    this.fountainPlume.position.y = 4.48;
    this.group.add(this.fountainPlume);

    // Animated rising/falling spray droplets around center & upper bowl
    const dropGeo = track(new THREE.SphereGeometry(0.075, 6, 6));
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(dropGeo, arcMat);
      this.group.add(mesh);
      this.splashDroplets.push({
        mesh,
        angle: (i / 18) * Math.PI * 2,
        phase: rand(),
        speed: 0.7 + rand() * 0.45,
        radius: i % 2 === 0 ? 0.45 : 2.25,
      });
    }

    // Beveled low granite curbs edging the 4 central park lawn quadrants & outer park border
    const curbShape = new THREE.Shape();
    curbShape.moveTo(-0.18, 0);
    curbShape.lineTo(0.18, 0);
    curbShape.lineTo(0.18, 0.14);
    curbShape.lineTo(0.11, 0.21);
    curbShape.lineTo(-0.11, 0.21);
    curbShape.lineTo(-0.18, 0.14);
    curbShape.closePath();

    const makeCurb = (x: number, z: number, len: number, alongX: boolean) => {
      const geo = track(new THREE.ExtrudeGeometry(curbShape, { depth: len, bevelEnabled: false }));
      geo.translate(0, 0, -len * 0.5);
      const m = new THREE.Mesh(geo, graniteMat);
      m.position.set(x, 0.02, z);
      if (alongX) m.rotation.y = Math.PI / 2;
      m.receiveShadow = true;
      this.group.add(m);
    };
    // Edges along N-S cross path (x = +-3.35) and E-W cross path (z = +-3.35), leaving circular plaza clear
    for (const sx of [-3.38, 3.38]) {
      makeCurb(sx, 18.2, 17.6, false);
      makeCurb(sx, -18.2, 17.6, false);
    }
    for (const sz of [-3.38, 3.38]) {
      makeCurb(18.2, sz, 17.6, true);
      makeCurb(-18.2, sz, 17.6, true);
    }
    // Outer park lawn frame (leaving walkways open)
    for (const sx of [-26.9, 26.9]) {
      makeCurb(sx, 15.2, 23.4, false);
      makeCurb(sx, -15.2, 23.4, false);
    }
    for (const sz of [-26.9, 26.9]) {
      makeCurb(15.2, sz, 23.4, true);
      makeCurb(-15.2, sz, 23.4, true);
    }

    // =========================================================================
    // 2. INSTANCED 3D CURVED GRASS BLADE TUFTS & WILDFLOWERS (Central Park + Golf)
    // =========================================================================
    const buildGrassTuftGeo = (): THREE.BufferGeometry => {
      const positions: number[] = [];
      const normals: number[] = [];
      const blades = 5;
      for (let b = 0; b < blades; b++) {
        const ang = (b / blades) * Math.PI * 2 + (b % 2) * 0.25;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = -sa;
        const rz = ca;
        const h = 0.28 + (b % 3) * 0.1;
        const lean = 0.16 + (b % 2) * 0.08;
        const w = 0.055;
        const bx = ca * 0.06;
        const bz = sa * 0.06;
        // 2-segment slightly curved tapered blade
        const p0x = bx - rx * w, p0y = 0, p0z = bz - rz * w;
        const p1x = bx + rx * w, p1y = 0, p1z = bz + rz * w;
        const p2x = bx + ca * (lean * 0.45) - rx * (w * 0.55), p2y = h * 0.54, p2z = bz + sa * (lean * 0.45) - rz * (w * 0.55);
        const p3x = bx + ca * (lean * 0.45) + rx * (w * 0.55), p3y = h * 0.54, p3z = bz + sa * (lean * 0.45) + rz * (w * 0.55);
        const tipX = bx + ca * lean, tipY = h, tipZ = bz + sa * lean;
        positions.push(
          p0x, p0y, p0z, p1x, p1y, p1z, p3x, p3y, p3z,
          p0x, p0y, p0z, p3x, p3y, p3z, p2x, p2y, p2z,
          p2x, p2y, p2z, p3x, p3y, p3z, tipX, tipY, tipZ,
        );
        for (let k = 0; k < 9; k++) normals.push(ca * 0.35, 0.9, sa * 0.35);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      return geo;
    };

    const grassGeo = track(buildGrassTuftGeo());
    const grassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
    );
    const tuftSpots: Array<{ x: number; y: number; z: number; s: number; rot: number; color: number }> = [];
    const grassPalette = [0x2f8548, 0x3b9b52, 0x226d3c, 0x4ead55, 0x2a7a44];
    for (let i = 0; i < 240; i++) {
      const gx = (rand() - 0.5) * 50;
      const gz = (rand() - 0.5) * 50;
      if (Math.abs(gx) < 3.9 || Math.abs(gz) < 3.9) continue;
      if (Math.hypot(gx, gz) < 10.2) continue;
      if (!isClearOfColliders(gx, gz, 0.45)) continue;
      tuftSpots.push({
        x: gx,
        y: 0.03,
        z: gz,
        s: 0.75 + rand() * 0.85,
        rot: rand() * Math.PI * 2,
        color: grassPalette[i % grassPalette.length],
      });
    }
    // Add grass tufts around Leaf Links golf fairway edge
    for (let i = 0; i < 65; i++) {
      const gx = 146 + rand() * 54;
      const gz = -142 + rand() * 50;
      if (Math.hypot(gx - 190, gz + 106) < 8) continue;
      if (!isClearOfColliders(gx, gz, 0.9)) continue;
      tuftSpots.push({
        x: gx,
        y: 0.02,
        z: gz,
        s: 0.85 + rand() * 0.9,
        rot: rand() * Math.PI * 2,
        color: grassPalette[(i + 2) % grassPalette.length],
      });
    }

    if (tuftSpots.length > 0) {
      const inst = new THREE.InstancedMesh(grassGeo, grassMat, tuftSpots.length);
      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();
      tuftSpots.forEach((t, idx) => {
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.setScalar(t.s);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        this.grassBaseMatrices.push(dummy.matrix.clone());
        this.grassPhases.push(rand() * Math.PI * 2);
        tmpColor.setHex(t.color);
        inst.setColorAt(idx, tmpColor);
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.receiveShadow = true;
      this.grassTuftMesh = inst;
      this.group.add(inst);
    }

    // Tiny instanced wildflower clusters across the central park lawn
    const flowerGeo = track(new THREE.DodecahedronGeometry(0.09, 0));
    const flowerMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }));
    const flowerPalette = [0xfef08a, 0xfda4af, 0xffffff, 0xfb923c, 0xc4b5fd];
    const flowerSpots: Array<{ x: number; z: number; s: number; col: number }> = [];
    for (let i = 0; i < 85; i++) {
      const fx = (rand() - 0.5) * 48;
      const fz = (rand() - 0.5) * 48;
      if (Math.abs(fx) < 4.1 || Math.abs(fz) < 4.1) continue;
      if (Math.hypot(fx, fz) < 10.4) continue;
      if (!isClearOfColliders(fx, fz, 0.5)) continue;
      flowerSpots.push({ x: fx, z: fz, s: 0.7 + rand() * 0.75, col: flowerPalette[i % flowerPalette.length] });
    }
    if (flowerSpots.length > 0) {
      const flInst = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerSpots.length);
      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();
      flowerSpots.forEach((f, idx) => {
        dummy.position.set(f.x, 0.22 + (idx % 3) * 0.05, f.z);
        dummy.rotation.set(rand(), rand(), rand());
        dummy.scale.set(f.s, f.s * 0.65, f.s);
        dummy.updateMatrix();
        flInst.setMatrixAt(idx, dummy.matrix);
        tmpColor.setHex(f.col);
        flInst.setColorAt(idx, tmpColor);
      });
      flInst.instanceMatrix.needsUpdate = true;
      if (flInst.instanceColor) flInst.instanceColor.needsUpdate = true;
      this.group.add(flInst);
    }

    // =========================================================================
    // 3. ORGANIC MULTI-BRANCH SHADE TREES (Banyan / Neem / Jacaranda around Park)
    // =========================================================================
    const barkMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x5c4033,
        normalMap: textures.barkNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.92,
      }),
    );
    const canopyGeo = track(new THREE.IcosahedronGeometry(1, 2));
    const cPos = canopyGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      const lump = 0.86 + Math.sin(vx * 4.3 + vy * 3.1) * 0.1 + Math.cos(vz * 4.7 - vy * 2.9) * 0.09;
      cPos.setXYZ(i, vx * lump, vy * lump * 0.78, vz * lump);
    }
    canopyGeo.computeVertexNormals();
    const leafMats = [
      track(new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.8 })),
      track(new THREE.MeshStandardMaterial({ color: 0x2d8649, roughness: 0.76 })),
      track(new THREE.MeshStandardMaterial({ color: 0x3fa054, roughness: 0.74 })),
      track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })), // warm gulmohar / golden accent
    ];

    const shadeTreeCandidates: Array<[number, number, number, boolean]> = [
      [-21.5, -21.5, 1.15, false],
      [21.5, -21.5, 1.05, true],
      [-21.5, 21.5, 1.1, false],
      [21.5, 21.5, 1.2, false],
      [-21.5, -8.5, 0.92, false],
      [21.5, 8.5, 0.95, false],
      [-8.5, 21.5, 0.9, true],
      [8.5, -21.5, 0.96, false],
    ];
    shadeTreeCandidates.forEach(([tx, tz, sc, golden], idx) => {
      if (!isClearOfColliders(tx, tz, 1.6)) return;
      const tree = new THREE.Group();
      tree.position.set(tx, 0.02, tz);
      // Curved flared trunk
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.18 * sc, 1.9 * sc, -0.1 * sc),
        new THREE.Vector3(-0.08 * sc, 4.1 * sc, 0.12 * sc),
      ]);
      const trunk = new THREE.Mesh(track(new THREE.TubeGeometry(trunkCurve, 8, 0.34 * sc, 8, false)), barkMat);
      trunk.castShadow = true;
      const flare = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36 * sc, 0.68 * sc, 0.75 * sc, 8)), barkMat);
      flare.position.y = 0.35 * sc;
      tree.add(trunk, flare);

      // 3 forked primary limbs
      const crownGroup = new THREE.Group();
      crownGroup.position.set(-0.05 * sc, 3.8 * sc, 0.08 * sc);
      for (let b = 0; b < 3; b++) {
        const a = (b / 3) * Math.PI * 2 + idx * 0.9;
        const limbCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(Math.cos(a) * 1.1 * sc, 1.15 * sc, Math.sin(a) * 1.1 * sc),
          new THREE.Vector3(Math.cos(a) * 2.0 * sc, 1.85 * sc, Math.sin(a) * 2.0 * sc),
        );
        const limb = new THREE.Mesh(track(new THREE.TubeGeometry(limbCurve, 6, 0.14 * sc, 6, false)), barkMat);
        crownGroup.add(limb);
      }
      // Layered lush canopy clusters
      const clusters: Array<[number, number, number, number, number]> = [
        [0, 2.25, 0, 2.45, 0],
        [1.75, 1.45, 0.65, 1.85, 1],
        [-1.65, 1.55, 0.75, 1.8, 1],
        [0.35, 1.5, -1.75, 1.85, 2],
        [-1.15, 1.65, -1.25, 1.6, golden ? 3 : 2],
        [0.4, 3.05, 0.25, 1.55, golden ? 3 : 2],
      ];
      clusters.forEach(([cx, cy, cz, cr, mi]) => {
        const puff = new THREE.Mesh(canopyGeo, leafMats[mi]);
        puff.position.set(cx * sc, cy * sc, cz * sc);
        puff.scale.setScalar(cr * sc);
        puff.rotation.set(cx * 0.4, idx + cz, cy * 0.2);
        puff.castShadow = true;
        crownGroup.add(puff);
      });
      tree.add(crownGroup);
      this.swayingGroups.push({ obj: crownGroup, phase: idx * 1.3, amp: 0.018 });
      // Subtle round ground ring & shadow
      const shadow = new THREE.Mesh(
        track(new THREE.BoxGeometry(7.2 * sc, 0.02, 7.2 * sc)),
        track(new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.42, depthWrite: false })),
      );
      shadow.position.y = 0.04;
      tree.add(shadow);
      this.group.add(tree);
      colliders.push({
        minX: tx - 0.55 * sc,
        maxX: tx + 0.55 * sc,
        minZ: tz - 0.55 * sc,
        maxZ: tz + 0.55 * sc,
        label: 'Shade Tree',
      });
    });

    // =========================================================================
    // 4. ORGANIC COASTAL BOULDERS (Break sharp rectangular island corners!)
    // =========================================================================
    const rockGeo = track(new THREE.IcosahedronGeometry(1, 1));
    const rPos = rockGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const vx = rPos.getX(i);
      const vy = rPos.getY(i);
      const vz = rPos.getZ(i);
      const n = 0.78 + Math.sin(vx * 3.7 + vz * 2.9) * 0.16 + Math.cos(vy * 4.1 - vx * 2.3) * 0.12;
      rPos.setXYZ(i, vx * n * 1.18, vy * n * 0.68, vz * n);
    }
    rockGeo.computeVertexNormals();
    const rockMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        normalMap: textures.concreteWallNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.88,
      }),
    );
    const coastAnchors: Array<[number, number, number]> = [
      // South Keys corners
      [142, 156, 3.2], [236, 156, 3.6], [142, 216, 3.4], [236, 216, 3.2],
      [172, 155, 2.2], [208, 217, 2.6],
      // Leaf Links Golf island corners
      [140, -148, 3.4], [206, -148, 3.6], [206, -86, 3.2], [140, -86, 2.8],
      // Vice Port harbor seawall edge
      [118, 98, 2.8], [118, 162, 3.1], [54, 162, 2.7],
      // Ocean Beach shoreline accents
      [126, -42, 2.6], [126, 26, 2.9], [126, 78, 2.5],
      // Starfish Island shoreline corners
      [142, -32, 3.0], [230, -32, 3.2], [230, 52, 3.0], [142, 52, 2.8],
      // Grassrivers swamp rocks
      [-82, 146, 2.1], [-32, 166, 2.4], [12, 128, 2.0], [-56, 164, 2.2],
    ];
    const rockTints = [0x8b8579, 0x73736b, 0x9c9484, 0x5c6458];
    const rockList: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; col: number }> = [];
    coastAnchors.forEach(([ax, az, baseR]) => {
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + rand() * 0.9;
        const dist = k === 0 ? 0 : baseR * (0.7 + rand() * 0.85);
        const s = (k === 0 ? 1 : 0.48 + rand() * 0.55) * baseR;
        rockList.push({
          x: ax + Math.cos(ang) * dist,
          y: -0.25 + s * 0.24,
          z: az + Math.sin(ang) * dist,
          sx: s * (0.85 + rand() * 0.45),
          sy: s * (0.65 + rand() * 0.45),
          sz: s * (0.85 + rand() * 0.45),
          ry: rand() * Math.PI * 2,
          col: rockTints[Math.floor(rand() * rockTints.length)],
        });
      }
    });
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockList.length);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    rockList.forEach((r, idx) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set((rand() - 0.5) * 0.35, r.ry, (rand() - 0.5) * 0.35);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      rockInst.setMatrixAt(idx, dummy.matrix);
      tmpColor.setHex(r.col);
      rockInst.setColorAt(idx, tmpColor);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
    rockInst.receiveShadow = true;
    this.group.add(rockInst);

    // =========================================================================
    // 5. TIMBER PIER PILINGS & MARSH REEDS (Ground floating docks & decks!)
    // =========================================================================
    const pilingGeo = track(new THREE.CylinderGeometry(0.24, 0.28, 3.8, 8));
    const pilingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x4b3525,
        normalMap: textures.barkNormal,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughness: 0.9,
      }),
    );
    const pilingCoords: Array<[number, number]> = [];
    // Marina pier (x=96..124, z=58 +- 5.6)
    for (let x = 98; x <= 124; x += 6.5) {
      pilingCoords.push([x, 52.3], [x, 63.7]);
    }
    // South Keys dock (x=131..147, z=188 +- 3.8)
    for (let x = 132; x <= 146; x += 4.5) {
      pilingCoords.push([x, 184.2], [x, 191.8]);
    }
    // Leaf Links timber bridge (x=122..146, z=-114 +- 4.8)
    for (let x = 124; x <= 144; x += 5) {
      pilingCoords.push([x, -118.8], [x, -109.2]);
    }
    // Grassrivers boardwalk south & west
    for (let z = 96; z <= 152; z += 7) {
      pilingCoords.push([-3.1, z], [3.1, z]);
    }
    for (let x = -66; x <= -4; x += 7) {
      pilingCoords.push([x, 148.9], [x, 155.1]);
    }
    const pilingInst = new THREE.InstancedMesh(pilingGeo, pilingMat, pilingCoords.length);
    pilingCoords.forEach(([px, pz], idx) => {
      dummy.position.set(px, -0.55, pz);
      dummy.rotation.set(0, idx * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilingInst.setMatrixAt(idx, dummy.matrix);
    });
    pilingInst.instanceMatrix.needsUpdate = true;
    this.group.add(pilingInst);

    // Grassrivers marsh reeds around swamp islets
    const reedGeo = track(new THREE.CylinderGeometry(0.025, 0.055, 1.55, 5));
    reedGeo.translate(0, 0.77, 0);
    const reedMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
    const reedList: Array<[number, number, number, number]> = [];
    for (const [mx, mz, rx, rz] of [
      [-68, 152, 13.5, 14.5],
      [-18, 174, 14.5, 12.5],
      [22, 134, 11.5, 11.5],
    ]) {
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + rand() * 0.25;
        reedList.push([
          mx + Math.cos(a) * (rx + (rand() - 0.4) * 2.2),
          mz + Math.sin(a) * (rz + (rand() - 0.4) * 2.2),
          0.75 + rand() * 0.7,
          a,
        ]);
      }
    }
    const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, reedList.length);
    reedList.forEach(([rx, rz, sc, a], idx) => {
      dummy.position.set(rx, -0.22, rz);
      dummy.rotation.set((rand() - 0.5) * 0.22, a, (rand() - 0.5) * 0.22);
      dummy.scale.set(1, sc, 1);
      dummy.updateMatrix();
      reedInst.setMatrixAt(idx, dummy.matrix);
      tmpColor.setHex(idx % 3 === 0 ? 0x4d7c3f : idx % 3 === 1 ? 0x6b7f3e : 0x3b6333);
      reedInst.setColorAt(idx, tmpColor);
    });
    reedInst.instanceMatrix.needsUpdate = true;
    if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
    this.reedMesh = reedInst;
    this.group.add(reedInst);

    // =========================================================================
    // 6. SIDEWALK ROUNDED BOLLARDS & DISTANT ROLLING HORIZON HILLS
    // =========================================================================
    const bollardGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.78, 10));
    const bollardMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.32 }));
    const bollardCoords: Array<[number, number]> = [
      [-4.6, 26.8], [4.6, 26.8], [-4.6, -26.8], [4.6, -26.8],
      [26.8, -4.6], [26.8, 4.6], [-26.8, -4.6], [-26.8, 4.6],
    ];
    const bInst = new THREE.InstancedMesh(bollardGeo, bollardMat, bollardCoords.length);
    bollardCoords.forEach(([bx, bz], idx) => {
      dummy.position.set(bx, 0.4, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bInst.setMatrixAt(idx, dummy.matrix);
    });
    bInst.instanceMatrix.needsUpdate = true;
    this.group.add(bInst);

    // Distant organic mountain/ridge silhouettes wrapping the western & northern horizon (far past playable zone)
    const hillGeo = track(new THREE.ConeGeometry(1, 1, 18, 4));
    const hPos = hillGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const vx = hPos.getX(i);
      const vy = hPos.getY(i);
      const vz = hPos.getZ(i);
      const t = vy + 0.5; // 0 at base, 1 at peak
      // Soft rounded dome ridge instead of pointy cone
      const smoothY = Math.sin(t * Math.PI * 0.5);
      const ridge = 1 + Math.sin(Math.atan2(vz, vx) * 4 + t * 2.5) * 0.18;
      hPos.setXYZ(i, vx * ridge * (1 + t * 0.35), (smoothY - 0.5), vz * ridge);
    }
    hillGeo.computeVertexNormals();
    const hillMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.96,
        metalness: 0.0,
      }),
    );
    const hillSpecs: Array<[number, number, number, number, number, number]> = [
      [-265, -180, 95, 42, 72, 0x3b5266],
      [-210, -255, 115, 56, 78, 0x33475c],
      [-95, -275, 125, 48, 80, 0x3b5563],
      [35, -280, 110, 44, 75, 0x415b66],
      [165, -268, 100, 38, 70, 0x48626b],
      [-285, -60, 88, 36, 95, 0x3f5460],
      [-285, 75, 92, 34, 98, 0x42575e],
      [-250, 210, 105, 32, 85, 0x3c5252],
    ];
    const hillInst = new THREE.InstancedMesh(hillGeo, hillMat, hillSpecs.length);
    hillSpecs.forEach(([hx, hz, sx, sy, sz, col], idx) => {
      dummy.position.set(hx, sy * 0.42 - 3.5, hz);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      hillInst.setMatrixAt(idx, dummy.matrix);
      tmpColor.setHex(col);
      hillInst.setColorAt(idx, tmpColor);
    });
    hillInst.instanceMatrix.needsUpdate = true;
    if (hillInst.instanceColor) hillInst.instanceColor.needsUpdate = true;
    this.group.add(hillInst);

    // Freeze purely static children for optimal mobile frame rate
    this.group.traverse((obj) => {
      if (obj === this.group || obj === this.fountainPlume || obj === this.reedMesh) return;
      if (this.fountainArcs.includes(obj as THREE.Mesh)) return;
      if (this.swayingGroups.some((s) => s.obj === obj)) return;
      if (this.splashDroplets.some((d) => d.mesh === obj)) return;
      obj.updateMatrix();
      obj.matrixAutoUpdate = false;
    });
  }

  public update(_dt: number, elapsed: number): void {
    // Animate fountain plume & shimmering arcs
    const pulse = 1 + Math.sin(elapsed * 5.2) * 0.08 + Math.cos(elapsed * 8.7) * 0.04;
    this.fountainPlume.scale.set(0.95 + Math.sin(elapsed * 6.4) * 0.08, pulse, 0.95 + Math.cos(elapsed * 6.4) * 0.08);
    this.fountainPlume.rotation.y = elapsed * 1.4;
    this.fountainRingMat.opacity = 0.48 + Math.sin(elapsed * 2.8) * 0.18;

    for (let i = 0; i < this.fountainArcs.length; i++) {
      const s = 0.96 + Math.sin(elapsed * 4.5 + i * 0.85) * 0.045;
      this.fountainArcs[i].scale.set(1, s, 1);
    }

    for (let i = 0; i < this.splashDroplets.length; i++) {
      const d = this.splashDroplets[i];
      const t = (elapsed * d.speed + d.phase) % 1;
      const arcH = 4 * t * (1 - t);
      const r = d.radius + t * 0.95;
      d.mesh.position.set(
        Math.cos(d.angle) * r,
        (d.radius < 1 ? 4.55 : 2.75) + arcH * 1.15 - t * 0.65,
        Math.sin(d.angle) * r,
      );
      d.mesh.scale.setScalar(0.65 + arcH * 0.65);
    }

    // Gentle breeze sway on shade tree crowns & marsh reeds
    for (let i = 0; i < this.swayingGroups.length; i++) {
      const s = this.swayingGroups[i];
      s.obj.rotation.z = Math.sin(elapsed * 1.15 + s.phase) * s.amp;
      s.obj.rotation.x = Math.cos(elapsed * 0.9 + s.phase * 1.3) * (s.amp * 0.7);
    }
    if (this.reedMesh) {
      this.reedMesh.rotation.z = Math.sin(elapsed * 1.4) * 0.008;
    }
    // Keep grass reference alive without per-frame 300-matrix upload overhead on mobile
    void this.grassTuftMesh;
    void this.grassBaseMatrices;
    void this.grassPhases;
  }

  public dispose(): void {
    for (const d of this.disposables) {
      try {
        d.dispose();
      } catch {
        // ignore double-dispose
      }
    }
    this.disposables.length = 0;
  }
}
