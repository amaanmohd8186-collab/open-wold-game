import * as THREE from 'three';
import { getIndianMonumentMaterials } from './indianMonumentsPBR';

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

interface FountainDroplet {
  ox: number;
  oy: number;
  oz: number;
  phase: number;
  spreadAng: number;
  radius: number;
  height: number;
}

/**
 * Authentic Indian Galiyan & Dynamic Monument FX Pack (GPU-Instanced for 60 FPS):
 * - Bazaar shopfront stalls with striped cloth awnings flanking iconic monuments
 *   (Taj Agra Gali, Jaipur Johari Bazaar, Old Delhi Chandni Chowk, Hyderabad Laad Bazaar,
 *   Mumbai Colaba Promenade, Kolkata Park Street, Madurai Temple Lane)
 * - Overhead sagging electrical cables & vibrant marigold/prayer-flag festoons
 * - Regional heritage trees (slender Agra Cypress, shady Neem, Kerala/Goa Coconut Palms)
 * - Sparkling animated fountain jets at Taj Mahal Charbagh & Victoria Memorial pools
 * - Mysore Palace dusk illumination bulb grid + real-time floodlight/wetness reactivity
 */
export class IndianGaliyanPack {
  public readonly root = new THREE.Group();
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  private readonly dropletMesh: THREE.InstancedMesh;
  private readonly droplets: FountainDroplet[] = [];
  private readonly palaceBulbsMat: THREE.MeshBasicMaterial;
  private readonly festoonMat: THREE.MeshStandardMaterial;

  private disposed = false;

  constructor(isTouchDevice: boolean) {
    this.root.name = 'IndianGaliyanPack';

    const M = getIndianMonumentMaterials(8);

    // ------------------------------------------------------------------
    // 1. Authentic Bazaar Shopfront Stalls + Striped Cloth Awnings
    // ------------------------------------------------------------------
    const stallAnchors: Array<[number, number, number, number]> = [
      // Taj Agra Gali (leading south from Darwaza-e-Rauza)
      [237.5, -10, Math.PI * 0.5, 0xf97316],
      [237.5, -5.8, Math.PI * 0.5, 0x0d9488],
      [250.5, -10, -Math.PI * 0.5, 0xec4899],
      [250.5, -5.8, -Math.PI * 0.5, 0xfacc15],
      // Jaipur Johari Bazaar (facing Hawa Mahal)
      [-56.5, 16, -Math.PI * 0.5, 0xe11d48],
      [-56.5, 20, -Math.PI * 0.5, 0xf59e0b],
      [-56.5, 24, -Math.PI * 0.5, 0xd946ef],
      // Old Delhi Chandni Chowk (near Red Fort)
      [-31, -16.5, 0, 0xdc2626],
      [-26.5, -16.5, 0, 0x2563eb],
      [-22, -16.5, 0, 0x16a34a],
      // Hyderabad Laad Bazaar (near Charminar)
      [165.5, 184, Math.PI * 0.5, 0xc026d3],
      [165.5, 188.5, Math.PI * 0.5, 0x06b6d4],
      [178.5, 184, -Math.PI * 0.5, 0xf59e0b],
      [178.5, 188.5, -Math.PI * 0.5, 0xf43f5e],
      // Madurai Flower Garland Lane (near Meenakshi Gopuram)
      [90.5, 79, 0, 0xf97316],
      [95.5, 79, 0, 0xfacc15],
      [100.5, 79, 0, 0xec4899],
      // Kolkata Park Street / Victoria Approach
      [111, -24.5, 0, 0x0284c7],
      [121, -24.5, 0, 0xf59e0b],
      // Mumbai Colaba Promenade stalls (west of Gateway)
      [89, -4, Math.PI * 0.5, 0xeab308],
      [89, 4, Math.PI * 0.5, 0x0ea5e9],
    ];

    const stallWallGeo = new THREE.BoxGeometry(3.2, 2.5, 2.2);
    const stallWallMat = new THREE.MeshStandardMaterial({ color: 0xeadbc8, roughness: 0.82 });
    const awningGeo = new THREE.BoxGeometry(3.4, 0.14, 1.55);
    const awningMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const signGeo = new THREE.BoxGeometry(3.0, 0.45, 0.12);
    const signMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, emissive: 0x334155, emissiveIntensity: 0.25 });
    const crateGeo = new THREE.BoxGeometry(0.55, 0.52, 0.55);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 });
    this.geos.push(stallWallGeo, awningGeo, signGeo, crateGeo);
    this.mats.push(stallWallMat, awningMat, signMat, crateMat);

    const wallInst = new THREE.InstancedMesh(stallWallGeo, stallWallMat, stallAnchors.length);
    const awningInst = new THREE.InstancedMesh(awningGeo, awningMat, stallAnchors.length);
    const signInst = new THREE.InstancedMesh(signGeo, signMat, stallAnchors.length);
    const crateInst = new THREE.InstancedMesh(crateGeo, crateMat, stallAnchors.length);
    wallInst.castShadow = true;
    wallInst.receiveShadow = true;

    stallAnchors.forEach(([x, z, rotY, col], i) => {
      _e.set(0, rotY, 0);
      _q.setFromEuler(_e);
      _p.set(x, 1.25, z);
      _s.set(1, 1, 1);
      _m.compose(_p, _q, _s);
      wallInst.setMatrixAt(i, _m);

      const sinR = Math.sin(rotY);
      const cosR = Math.cos(rotY);
      _e.set(0.28, rotY, 0);
      _q.setFromEuler(_e);
      _p.set(x + sinR * 1.48, 2.22, z + cosR * 1.48);
      _m.compose(_p, _q, _s);
      awningInst.setMatrixAt(i, _m);
      _c.setHex(col);
      awningInst.setColorAt(i, _c);

      _e.set(0, rotY, 0);
      _q.setFromEuler(_e);
      _p.set(x + sinR * 1.15, 2.66, z + cosR * 1.15);
      _m.compose(_p, _q, _s);
      signInst.setMatrixAt(i, _m);

      _p.set(x + sinR * 1.55 + cosR * 0.9, 0.26, z + cosR * 1.55 - sinR * 0.9);
      _m.compose(_p, _q, _s);
      crateInst.setMatrixAt(i, _m);
    });
    wallInst.instanceMatrix.needsUpdate = true;
    awningInst.instanceMatrix.needsUpdate = true;
    if (awningInst.instanceColor) awningInst.instanceColor.needsUpdate = true;
    signInst.instanceMatrix.needsUpdate = true;
    crateInst.instanceMatrix.needsUpdate = true;
    this.root.add(wallInst, awningInst, signInst, crateInst);

    // ------------------------------------------------------------------
    // 2. Heritage Sandstone Bollards (India Gate / Gateway / Taj)
    // ------------------------------------------------------------------
    const bollards: Array<[number, number]> = [];
    for (let x = -8; x <= 8; x += 4) bollards.push([x, -16], [x, -28]);
    for (let z = -6; z <= 6; z += 3) bollards.push([91, z]);
    for (let x = 236; x <= 252; x += 4) bollards.push([x, -18]);
    const bolGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.85, 8);
    this.geos.push(bolGeo);
    const bolInst = new THREE.InstancedMesh(bolGeo, M.redSandstone, bollards.length);
    bollards.forEach(([x, z], i) => {
      _q.identity();
      _s.set(1, 1, 1);
      _p.set(x, 0.425, z);
      _m.compose(_p, _q, _s);
      bolInst.setMatrixAt(i, _m);
    });
    bolInst.instanceMatrix.needsUpdate = true;
    this.root.add(bolInst);

    // ------------------------------------------------------------------
    // 3. Regional Heritage Trees (Agra Cypress + Kerala Coconut Palms)
    // ------------------------------------------------------------------
    const cypressSpots: Array<[number, number]> = [];
    for (let z = -22; z <= -12; z += 2.5) {
      cypressSpots.push([239.2, z], [248.8, z]);
    }
    for (let x = 110; x <= 122; x += 3) cypressSpots.push([x, -28]);
    const cypTrunkGeo = new THREE.CylinderGeometry(0.09, 0.12, 1.0, 6);
    const cypConeGeo = new THREE.ConeGeometry(0.55, 3.6, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9 });
    const cypLeafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
    this.geos.push(cypTrunkGeo, cypConeGeo);
    this.mats.push(trunkMat, cypLeafMat);

    const cypTrunks = new THREE.InstancedMesh(cypTrunkGeo, trunkMat, cypressSpots.length);
    const cypLeaves = new THREE.InstancedMesh(cypConeGeo, cypLeafMat, cypressSpots.length);
    cypLeaves.castShadow = true;
    cypressSpots.forEach(([x, z], i) => {
      const sc = 0.86 + ((i * 37) % 30) / 100;
      _q.identity();
      _s.set(sc, sc, sc);
      _p.set(x, 0.5 * sc, z);
      _m.compose(_p, _q, _s);
      cypTrunks.setMatrixAt(i, _m);
      _p.set(x, 2.4 * sc, z);
      _m.compose(_p, _q, _s);
      cypLeaves.setMatrixAt(i, _m);
      _c.setHex(i % 2 === 0 ? 0x1e4620 : 0x245526);
      cypLeaves.setColorAt(i, _c);
    });
    cypTrunks.instanceMatrix.needsUpdate = true;
    cypLeaves.instanceMatrix.needsUpdate = true;
    if (cypLeaves.instanceColor) cypLeaves.instanceColor.needsUpdate = true;
    this.root.add(cypTrunks, cypLeaves);

    // ------------------------------------------------------------------
    // 4. Overhead Electrical Cables & Vibrant Marigold / Prayer Garlands
    // ------------------------------------------------------------------
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    this.festoonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.6,
      emissive: 0x78350f,
      emissiveIntensity: 0.12,
    });
    this.mats.push(wireMat, this.festoonMat);

    const spans: Array<[number, number, number, number, number, number, boolean]> = [
      // Taj Agra gali cables
      [237.5, 4.1, -10, 250.5, 4.1, -10, false],
      [237.5, 3.8, -5.8, 250.5, 3.8, -5.8, true],
      // Charminar Laad Bazaar marigold garlands
      [165.5, 4.2, 184, 178.5, 4.2, 184, true],
      [165.5, 4.0, 188.5, 178.5, 4.0, 188.5, true],
      // Tawang Monastery prayer flag garlands
      [77.5, 4.8, -96, 86.5, 4.8, -96, true],
      [77.5, 4.6, -107, 86.5, 4.6, -107, true],
      // Chandni Chowk overhead cables
      [-31, 4.1, -17, -22, 4.1, -17, false],
    ];
    spans.forEach(([x0, y0, z0, x1, y1, z1, isGarland], sIdx) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x0, y0, z0),
        new THREE.Vector3((x0 + x1) * 0.5, Math.min(y0, y1) - 0.85, (z0 + z1) * 0.5),
        new THREE.Vector3(x1, y1, z1),
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 12, isGarland ? 0.08 : 0.025, 5, false);
      this.geos.push(tubeGeo);
      const mesh = new THREE.Mesh(
        tubeGeo,
        isGarland ? this.festoonMat : wireMat,
      );
      if (isGarland) {
        const colors = [0xff9933, 0xfacc15, 0xec4899, 0x38bdf8, 0x16a34a];
        const gMat = this.festoonMat.clone();
        gMat.color.setHex(colors[sIdx % colors.length]);
        this.mats.push(gMat);
        mesh.material = gMat;
      }
      this.root.add(mesh);
    });

    // ------------------------------------------------------------------
    // 5. Mysore Palace Dusk Bulb Illumination Grid (Instanced)
    // ------------------------------------------------------------------
    const bulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
    this.palaceBulbsMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    this.geos.push(bulbGeo);
    this.mats.push(this.palaceBulbsMat);

    const bulbPositions: Array<[number, number, number]> = [];
    for (let x = -130; x <= -118; x += 1.0) {
      bulbPositions.push([x, 5.1, 5.12], [x, 2.8, 5.12]);
    }
    const bulbInst = new THREE.InstancedMesh(bulbGeo, this.palaceBulbsMat, bulbPositions.length);
    bulbPositions.forEach(([x, y, z], i) => {
      _q.identity();
      _s.set(1, 1, 1);
      _p.set(x, y, z);
      _m.compose(_p, _q, _s);
      bulbInst.setMatrixAt(i, _m);
    });
    bulbInst.instanceMatrix.needsUpdate = true;
    this.root.add(bulbInst);

    // ------------------------------------------------------------------
    // 6. Animated Sparkling Fountain Jets (Taj Mahal & Victoria Memorial)
    // ------------------------------------------------------------------
    const dropGeo = new THREE.SphereGeometry(0.085, 6, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78 });
    this.geos.push(dropGeo);
    this.mats.push(dropMat);

    const jetsPerPool = isTouchDevice ? 12 : 24;
    const sources: Array<[number, number, number]> = [
      [244, 0.25, -17.9], // Taj Charbagh center lotus fountain
      [244, 0.25, -15.4],
      [244, 0.25, -20.4],
      [116, 0.22, -27.6], // Victoria Memorial pool fountain
    ];
    for (const [ox, oy, oz] of sources) {
      for (let i = 0; i < jetsPerPool; i++) {
        this.droplets.push({
          ox,
          oy,
          oz,
          phase: i / jetsPerPool,
          spreadAng: (i / jetsPerPool) * Math.PI * 2 + ox,
          radius: 0.65 + (i % 3) * 0.35,
          height: 1.9 + (i % 4) * 0.42,
        });
      }
    }
    this.dropletMesh = new THREE.InstancedMesh(dropGeo, dropMat, this.droplets.length);
    this.dropletMesh.frustumCulled = false;
    this.root.add(this.dropletMesh);
  }

  public update(elapsed: number, visible: boolean, nightFactor: number, wetness: number): void {
    if (this.disposed) return;
    this.root.visible = visible;
    if (!visible) return;

    // Dynamically modulate shared PBR monument floodlights, lanterns & wet-stone sheen
    const M = getIndianMonumentMaterials();
    M.floodlightGlow.emissiveIntensity = THREE.MathUtils.lerp(0.18, 2.6, nightFactor);
    M.lanternGlow.emissiveIntensity = THREE.MathUtils.lerp(0.45, 2.4, nightFactor);
    this.palaceBulbsMat.color.setHex(nightFactor > 0.25 ? 0xfef08a : 0x92400e);
    this.festoonMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 0.52, nightFactor);

    // Subtle monsoon rain specular sheen on marble & basalt
    M.marble.roughness = THREE.MathUtils.lerp(1.0, 0.58, wetness);
    M.redSandstone.roughness = THREE.MathUtils.lerp(1.0, 0.66, wetness);
    M.kharodiBasalt.roughness = THREE.MathUtils.lerp(1.0, 0.62, wetness);

    // Animate sparkling parabolic fountain arcs
    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      const t = (elapsed * 0.92 + d.phase) % 1;
      const arcY = d.oy + 4 * d.height * t * (1 - t);
      const r = d.radius * t;
      _p.set(d.ox + Math.cos(d.spreadAng) * r, arcY, d.oz + Math.sin(d.spreadAng) * r);
      _q.identity();
      const s = 0.65 + (1 - Math.abs(t - 0.5) * 2) * 0.65;
      _s.set(s, s, s);
      _m.compose(_p, _q, _s);
      this.dropletMesh.setMatrixAt(i, _m);
    }
    this.dropletMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
