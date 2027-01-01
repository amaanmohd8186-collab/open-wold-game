import * as THREE from 'three';

export interface TreasureChest {
  id: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  rewardCash: number;
  lidPivot: THREE.Group;
  glowMat: THREE.MeshBasicMaterial;
}

interface FishItem {
  cx: number;
  cz: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  scale: number;
  color: number;
}

interface BubbleItem {
  x: number;
  y: number;
  z: number;
  speed: number;
  driftPhase: number;
  size: number;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/**
 * Rich Underwater Coral Reef, Treasure Diving & Fish School System:
 * - Sculpted vibrant coral reef clusters off the eastern Vice Beach coast
 * - Sunken hull wreck silhouette for exploration landmark
 * - Collectible golden treasure chests awarding cash + respect on swim proximity
 * - Orbiting animated 3D tropical fish schools & rising oxygen bubble streams
 */
export class UnderwaterReefSystem {
  public readonly root = new THREE.Group();
  public readonly chests: TreasureChest[] = [];
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  private readonly fishMesh: THREE.InstancedMesh;
  private readonly fish: FishItem[] = [];
  private readonly bubbleMesh: THREE.InstancedMesh;
  private readonly bubbles: BubbleItem[] = [];

  private disposed = false;

  constructor(isTouchDevice: boolean) {
    this.root.name = 'UnderwaterReefSystem';

    // --------------------------------------------------------------
    // 1. Vibrant Sculpted Coral Clusters (eastern ocean seabed)
    // --------------------------------------------------------------
    const coralCount = isTouchDevice ? 26 : 48;
    const coralGeo = new THREE.DodecahedronGeometry(0.85, 1);
    const coralMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.05,
      emissive: 0x0f766e,
      emissiveIntensity: 0.14,
    });
    this.geos.push(coralGeo);
    this.mats.push(coralMat);
    const coralInst = new THREE.InstancedMesh(coralGeo, coralMat, coralCount);
    const coralPalette = [0xf43f5e, 0xf97316, 0x06b6d4, 0xa855f7, 0x10b981, 0xfacc15];
    for (let i = 0; i < coralCount; i++) {
      const a = i * 2.39996;
      const dist = 12 + (i % 7) * 7.5;
      const cx = 138 + Math.cos(a) * dist * 0.9;
      const cz = Math.sin(a) * dist * 1.4;
      const sy = 0.65 + (i % 4) * 0.42;
      _p.set(cx, -5.2 + sy * 0.55, cz);
      _e.set(0, a, 0);
      _q.setFromEuler(_e);
      _s.set(0.8 + (i % 3) * 0.45, sy, 0.8 + ((i + 1) % 3) * 0.42);
      _m.compose(_p, _q, _s);
      coralInst.setMatrixAt(i, _m);
      _c.setHex(coralPalette[i % coralPalette.length]);
      coralInst.setColorAt(i, _c);
    }
    coralInst.instanceMatrix.needsUpdate = true;
    if (coralInst.instanceColor) coralInst.instanceColor.needsUpdate = true;
    this.root.add(coralInst);

    // Sunken wooden boat wreck silhouette
    const wreckMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.92, metalness: 0.08 });
    const hullGeo = new THREE.BoxGeometry(3.4, 1.5, 9.2);
    const cabinGeo = new THREE.BoxGeometry(2.2, 1.3, 2.8);
    this.geos.push(hullGeo, cabinGeo);
    this.mats.push(wreckMat);
    const wreck = new THREE.Group();
    wreck.position.set(148, -4.75, 14);
    wreck.rotation.set(0.14, 0.62, -0.22);
    const hull = new THREE.Mesh(hullGeo, wreckMat);
    const cab = new THREE.Mesh(cabinGeo, wreckMat);
    cab.position.set(0, 1.15, -1.5);
    wreck.add(hull, cab);
    this.root.add(wreck);

    // --------------------------------------------------------------
    // 2. Collectible Glowing Sunken Treasure Chests
    // --------------------------------------------------------------
    const chestWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72, metalness: 0.15 });
    const chestGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.92 });
    const bodyGeo = new THREE.BoxGeometry(0.95, 0.52, 0.64);
    const lidGeo = new THREE.BoxGeometry(0.98, 0.26, 0.66);
    const gemGeo = new THREE.OctahedronGeometry(0.18, 0);
    this.geos.push(bodyGeo, lidGeo, gemGeo);
    this.mats.push(chestWood, chestGold);

    const chestSpots: Array<[number, number, number]> = [
      [148.5, 14.2, 5000],
      [126, -18, 3500],
      [162, -8, 4500],
      [134, 34, 4000],
      [158, 32, 5500],
    ];
    chestSpots.forEach(([cx, cz, rewardCash], id) => {
      const g = new THREE.Group();
      g.position.set(cx, -5.0, cz);
      const body = new THREE.Mesh(bodyGeo, chestWood);
      body.position.y = 0.26;
      const trim = new THREE.Mesh(bodyGeo, chestGold);
      trim.scale.set(1.03, 0.22, 1.03);
      trim.position.y = 0.34;
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.52, -0.32);
      const lid = new THREE.Mesh(lidGeo, chestWood);
      lid.position.set(0, 0.13, 0.32);
      lidPivot.add(lid);

      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.82,
      });
      this.mats.push(glowMat);
      const beacon = new THREE.Mesh(gemGeo, glowMat);
      beacon.position.y = 1.08;
      g.add(body, trim, lidPivot, beacon);
      this.root.add(g);

      this.chests.push({
        id,
        x: cx,
        y: -5.0,
        z: cz,
        collected: false,
        rewardCash,
        lidPivot,
        glowMat,
      });
    });

    // --------------------------------------------------------------
    // 3. Orbiting 3D Tropical Fish Schools
    // --------------------------------------------------------------
    const fishCount = isTouchDevice ? 28 : 56;
    const fishGeo = new THREE.ConeGeometry(0.16, 0.52, 6);
    fishGeo.rotateX(Math.PI * 0.5);
    const fishMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25 });
    this.geos.push(fishGeo);
    this.mats.push(fishMat);
    this.fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
    const fishColors = [0x38bdf8, 0xfacc15, 0xf97316, 0x2dd4bf, 0xf472b6];
    for (let i = 0; i < fishCount; i++) {
      this.fish.push({
        cx: 132 + (i % 4) * 12,
        cz: -22 + Math.floor(i / 14) * 18,
        y: -1.8 - (i % 6) * 0.45,
        radius: 3.5 + (i % 5) * 1.4,
        speed: 0.5 + (i % 3) * 0.22,
        phase: i * 0.65,
        scale: 0.72 + (i % 4) * 0.2,
        color: fishColors[i % fishColors.length],
      });
    }
    this.root.add(this.fishMesh);

    // --------------------------------------------------------------
    // 4. Rising Oxygen Bubble Streams
    // --------------------------------------------------------------
    const bubbleCount = isTouchDevice ? 24 : 48;
    const bubbleGeo = new THREE.SphereGeometry(0.08, 6, 6);
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
    });
    this.geos.push(bubbleGeo);
    this.mats.push(bubbleMat);
    this.bubbleMesh = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
    for (let i = 0; i < bubbleCount; i++) {
      const ch = this.chests[i % this.chests.length];
      this.bubbles.push({
        x: ch.x + ((i % 7) - 3) * 0.25,
        y: -5 + (i % 10) * 0.45,
        z: ch.z + (((i * 3) % 7) - 3) * 0.25,
        speed: 0.9 + (i % 5) * 0.25,
        driftPhase: i * 0.9,
        size: 0.55 + (i % 4) * 0.3,
      });
    }
    this.root.add(this.bubbleMesh);
  }

  public tryCollectChest(x: number, y: number, z: number): TreasureChest | null {
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      if (c.collected) continue;
      if (Math.hypot(x - c.x, z - c.z) < 3.4 && Math.abs(y - c.y) < 3.2) {
        c.collected = true;
        c.glowMat.opacity = 0;
        return c;
      }
    }
    return null;
  }

  public getCollectedCount(): number {
    let n = 0;
    for (const c of this.chests) if (c.collected) n++;
    return n;
  }

  public update(dt: number, elapsed: number, visible: boolean): void {
    if (this.disposed) return;
    this.root.visible = visible;
    if (!visible) return;

    // Animate treasure lids + beacon pulse
    for (let i = 0; i < this.chests.length; i++) {
      const c = this.chests[i];
      if (c.collected) {
        c.lidPivot.rotation.x += (-1.35 - c.lidPivot.rotation.x) * Math.min(1, dt * 6);
      } else {
        c.glowMat.opacity = 0.55 + Math.sin(elapsed * 3.5 + i) * 0.3;
      }
    }

    // Orbiting tropical fish with swim wobble
    for (let i = 0; i < this.fish.length; i++) {
      const f = this.fish[i];
      const ang = elapsed * f.speed + f.phase;
      const fx = f.cx + Math.cos(ang) * f.radius;
      const fz = f.cz + Math.sin(ang) * f.radius;
      const heading = Math.atan2(-Math.sin(ang), Math.cos(ang)) + Math.sin(elapsed * 8 + i) * 0.14;
      _p.set(fx, f.y + Math.sin(elapsed * 1.4 + i) * 0.18, fz);
      _e.set(0, heading, 0);
      _q.setFromEuler(_e);
      _s.set(f.scale * 0.55, f.scale * 0.9, f.scale * 1.35);
      _m.compose(_p, _q, _s);
      this.fishMesh.setMatrixAt(i, _m);
      _c.setHex(f.color);
      this.fishMesh.setColorAt(i, _c);
    }
    this.fishMesh.instanceMatrix.needsUpdate = true;
    if (this.fishMesh.instanceColor) this.fishMesh.instanceColor.needsUpdate = true;

    // Rising bubble trails
    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      b.y += b.speed * dt;
      if (b.y > -0.35) b.y = -4.95;
      _p.set(b.x + Math.sin(elapsed * 2 + b.driftPhase) * 0.18, b.y, b.z + Math.cos(elapsed * 1.7 + b.driftPhase) * 0.18);
      _q.identity();
      _s.set(b.size, b.size, b.size);
      _m.compose(_p, _q, _s);
      this.bubbleMesh.setMatrixAt(i, _m);
    }
    this.bubbleMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.disposed = true;
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.root.removeFromParent();
  }
}
