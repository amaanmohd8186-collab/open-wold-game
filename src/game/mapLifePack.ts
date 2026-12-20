import * as THREE from 'three';

interface BreakableLamp {
  x: number;
  z: number;
  pivot: THREE.Group;
  broken: boolean;
  fallAngle: number;
  fallDirX: number;
  fallDirZ: number;
  respawnTimer: number;
}

interface TreasureChest {
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
  respawnTimer: number;
}

export interface MapLifeUpdateInput {
  dt: number;
  elapsed: number;
  isMainOutdoor: boolean;
  isIndoors: boolean;
  isNight: boolean;
  playerX: number;
  playerY: number;
  playerZ: number;
  vehicleSpeed: number;
  inVehicle: boolean;
  getSurfaceHeight: (x: number, z: number) => number;
  onSpark?: (x: number, y: number, z: number) => void;
  onCarWash?: () => void;
  onTreasure?: (amount: number, label: string) => void;
  onAtmWithdraw?: (amount: number) => void;
  onDeliveryBonus?: (amount: number) => void;
  onSpeedCameraFlash?: (x: number, y: number, z: number, speed: number) => void;
}

function makeBillboardTex(title: string, sub: string, bg: string, fg: string, border: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = border;
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 48px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, c.width / 2, 72, c.width - 42);
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(sub, c.width / 2, 134, c.width - 42);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dense Living Map Pack:
 * - Elevated City Flyover & Lit Underpass Tunnel Arch
 * - Breakable roadside streetlamps (spark, bend & knock over on vehicle hit)
 * - Playable Animated Car Wash Tunnel (spinning foam brushes)
 * - Glowing Desi Hoardings & Neon Cinema/Dhaba Billboards
 * - Auto Stand, Bus Shelter & Drinking Water Pyau
 * - Secret Stunt Jump Ramps & Collectible Treasure Chests
 */
export class MapLifePack {
  private readonly root: THREE.Group;
  private readonly textures: THREE.Texture[] = [];
  private lamps: BreakableLamp[] = [];
  private lampBulbMats: THREE.MeshBasicMaterial[] = [];
  private washBrushes: THREE.Object3D[] = [];
  private washCenter = { x: -46, z: -26 };
  private washCooldown = 0;
  private chests: TreasureChest[] = [];
  private speedCams: Array<{ x: number; z: number; lensMat: THREE.MeshBasicMaterial; cooldown: number; flash: number }> = [];
  private atms: Array<{ x: number; z: number; cooldown: number }> = [];
  private deliveries: Array<{ x: number; y: number; z: number; mesh: THREE.Group; active: boolean; timer: number }> = [];
  private disposed = false;

  constructor(opts: {
    worldGroup: THREE.Group;
    getSurfaceHeight: (x: number, z: number) => number;
  }) {
    this.root = new THREE.Group();
    this.root.name = 'map_life_pack';
    opts.worldGroup.add(this.root);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.42 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.52 });
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });

    // 1. Elevated City Flyover & Lit Underpass Tunnel Span
    const flyX = 36;
    const flyZ = -34;
    const flyY = opts.getSurfaceHeight(flyX, flyZ);
    const flyGrp = new THREE.Group();
    flyGrp.position.set(flyX, flyY, flyZ);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(46, 0.85, 8.6), asphaltMat);
    deck.position.y = 6.2;
    for (const sx of [-18, -6, 6, 18]) {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 6.2, 10), concreteMat);
      pier.position.set(sx, 3.1, 0);
      pier.castShadow = true;
      flyGrp.add(pier);
    }
    // Sloped access ramps on both ends of flyover
    for (const dir of [-1, 1]) {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(16, 0.65, 8.4), asphaltMat);
      ramp.position.set(dir * 30.2, 3.1, 0);
      ramp.rotation.z = dir * -0.39;
      flyGrp.add(ramp);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(46, 0.9, 0.35), concreteMat);
      rail.position.set(0, 6.95, dir * 4.15);
      flyGrp.add(rail);
    }
    // Lit Underpass Tunnel Arch directly beside the flyover span
    const tunArch = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.6, 18, 16, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88, side: THREE.DoubleSide }),
    );
    tunArch.rotation.z = Math.PI / 2;
    tunArch.rotation.y = Math.PI / 2;
    tunArch.position.set(0, 0, 14);
    for (const lz of [-6, 0, 6]) {
      const tLight = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.16, 0.45),
        new THREE.MeshBasicMaterial({ color: 0xfde68a }),
      );
      tLight.position.set(0, 5.2, 14 + lz);
      flyGrp.add(tLight);
    }
    flyGrp.add(deck, tunArch);
    this.root.add(flyGrp);

    // 2. Breakable Roadside Streetlamps (12)
    const lampCoords: Array<[number, number]> = [
      [-10, 14], [10, 14], [-10, -14], [10, -14],
      [-28, 10], [28, 10], [-28, -10], [28, -10],
      [52, 10], [52, -10], [-52, 10], [-52, -10],
    ];
    for (const [lx, lz] of lampCoords) {
      const ly = opts.getSurfaceHeight(lx, lz);
      const pivot = new THREE.Group();
      pivot.position.set(lx, ly, lz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.6, 8), darkMetalMat);
      pole.position.y = 2.8;
      pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.09, 0.09), darkMetalMat);
      arm.position.set(0.55, 5.5, 0);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
      this.lampBulbMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), bulbMat);
      bulb.position.set(1.12, 5.38, 0);
      pivot.add(pole, arm, bulb);
      this.root.add(pivot);
      this.lamps.push({
        x: lx, z: lz, pivot, broken: false, fallAngle: 0, fallDirX: 0, fallDirZ: 1, respawnTimer: 0,
      });
    }

    // 3. Playable Animated Car Wash Tunnel (spinning foam brushes)
    const wy = opts.getSurfaceHeight(this.washCenter.x, this.washCenter.z);
    const washGrp = new THREE.Group();
    washGrp.position.set(this.washCenter.x, wy, this.washCenter.z);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.65, 11.4), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
    roof.position.y = 4.6;
    for (const [px, pz] of [[-3.4, -5.2], [3.4, -5.2], [-3.4, 5.2], [3.4, 5.2]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
      col.position.set(px, 2.3, pz);
      washGrp.add(col);
    }
    const brushMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.72 });
    for (const bx of [-1.75, 1.75]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 3.2, 12), brushMat);
      b.position.set(bx, 1.9, 0);
      washGrp.add(b);
      this.washBrushes.push(b);
    }
    const topRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.6, 12), brushMat);
    topRoller.rotation.z = Math.PI / 2;
    topRoller.position.set(0, 3.3, -2.2);
    washGrp.add(topRoller);
    this.washBrushes.push(topRoller);
    const washTex = makeBillboardTex('SPARKLE CAR WASH', 'DRIVE THROUGH FOR SHINE & +HP', '#0c4a6e', '#fef08a', '#38bdf8');
    this.textures.push(washTex);
    const wSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.4, 0.28),
      [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, new THREE.MeshBasicMaterial({ map: washTex }), new THREE.MeshBasicMaterial({ map: washTex })],
    );
    wSign.position.set(0, 5.55, 5.6);
    washGrp.add(roof, wSign);
    this.root.add(washGrp);

    // 4. Glowing Desi Roadside Hoardings & Neon Billboards (4)
    const boards: Array<[number, number, number, string, string, string, string]> = [
      [-14, -36, 0.35, 'BHARAT CINEMAS', 'MEGA BLOCKBUSTER · TONIGHT', '#4c0519', '#fde047'],
      [18, 34, -0.45, 'SHER-E-PUNJAB DHABA', '24x7 TANDOOR · PAY VIA UPI', '#451a03', '#fef3c7'],
      [-64, 24, 1.15, 'MUMBAI EXPRESS', 'FAST AUTO & CAB STAND', '#0f172a', '#38bdf8'],
      [74, -22, -1.1, 'CHAI CHASKA 24H', 'MASALA CHAI · VADA PAV', '#14532d', '#fde68a'],
    ];
    for (const [bx, bz, rot, t1, t2, bg, fg] of boards) {
      const by = opts.getSurfaceHeight(bx, bz);
      const tex = makeBillboardTex(t1, t2, bg, fg, '#f59e0b');
      this.textures.push(tex);
      const g = new THREE.Group();
      g.position.set(bx, by, bz);
      g.rotation.y = rot;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 8), darkMetalMat);
      post.position.y = 3.1;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 0.28), new THREE.MeshBasicMaterial({ map: tex }));
      panel.position.y = 6.6;
      g.add(post, panel);
      this.root.add(g);
    }

    // 5. Auto Stand, Bus Shelter & Drinking Water Pyau Hub
    const pyauX = 16;
    const pyauZ = -10;
    const pyauY = opts.getSurfaceHeight(pyauX, pyauZ);
    const hub = new THREE.Group();
    hub.position.set(pyauX, pyauY, pyauZ);
    const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 2.8), yellowMat);
    shelterRoof.position.y = 2.85;
    for (const px of [-2.5, 2.5]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.85, 6), darkMetalMat);
      p.position.set(px, 1.42, -1.0);
      hub.add(p);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.72), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    bench.position.set(0, 0.42, -0.4);
    const pyauTex = makeBillboardTex('SHEETAL PYAU & BUS STOP', 'FREE WATER · AUTO STAND', '#083344', '#e0f2fe', '#22d3ee');
    this.textures.push(pyauTex);
    const pSign = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.1, 0.24),
      [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, new THREE.MeshBasicMaterial({ map: pyauTex }), new THREE.MeshBasicMaterial({ map: pyauTex })],
    );
    pSign.position.set(0, 3.45, 0.1);
    // Terracotta matkas on side stand
    const matkaMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    for (const mx of [1.85, 2.35]) {
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), matkaMat);
      pot.position.set(mx, 0.72, 0.55);
      hub.add(pot);
    }
    hub.add(shelterRoof, bench, pSign);
    this.root.add(hub);

    // 6. Secret Stunt Jump Ramps (4)
    const ramps: Array<[number, number, number]> = [
      [0, 56, 0],
      [-58, -42, Math.PI / 2],
      [68, 28, -Math.PI * 0.35],
      [22, -62, Math.PI],
    ];
    for (const [rx, rz, rot] of ramps) {
      const ry = opts.getSurfaceHeight(rx, rz);
      const rg = new THREE.Group();
      rg.position.set(rx, ry, rz);
      rg.rotation.y = rot;
      const deckR = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.36, 9.2), yellowMat);
      deckR.position.set(0, 1.15, 0);
      deckR.rotation.x = -0.26;
      const side = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.4, 2.2), darkMetalMat);
      side.position.set(0, 0.7, 3.4);
      rg.add(deckR, side);
      this.root.add(rg);
    }

    // 7. Collectible Glowing Treasure Chests (5)
    const chestSpots: Array<[number, number]> = [
      [42, 46], [-48, 42], [74, -46], [-72, -32], [8, -72],
    ];
    const chestBodyMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
    const chestGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.18, emissive: 0xb45309, emissiveIntensity: 0.35 });
    for (const [cx, cz] of chestSpots) {
      const cy = opts.getSurfaceHeight(cx, cz);
      const cg = new THREE.Group();
      cg.position.set(cx, cy + 0.42, cz);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.68), chestBodyMat);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.72), chestGoldMat);
      trim.position.y = 0.18;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 6, 18), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.25;
      cg.add(box, trim, halo);
      this.root.add(cg);
      this.chests.push({ x: cx, y: cy, z: cz, mesh: cg, collected: false, respawnTimer: 0 });
    }

    // 8. 3D Overhead Speed Camera Gantries (3)
    const camCoords: Array<[number, number, number]> = [
      [0, -24, 0],
      [44, 0, Math.PI / 2],
      [-40, 0, Math.PI / 2],
    ];
    for (const [cx, cz, rot] of camCoords) {
      const cy = opts.getSurfaceHeight(cx, cz);
      const grp = new THREE.Group();
      grp.position.set(cx, cy, cz);
      grp.rotation.y = rot;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8), darkMetalMat);
      pole.position.set(4.8, 3.1, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 0.24), darkMetalMat);
      arm.position.set(1.6, 6.1, 0);
      const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.68), yellowMat);
      camBox.position.set(0, 5.75, 0);
      const lensMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 10), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 5.72, 0.36);
      grp.add(pole, arm, camBox, lens);
      this.root.add(grp);
      this.speedCams.push({ x: cx, z: cz, lensMat, cooldown: 0, flash: 0 });
    }

    // 9. Working Glowing 3D ATM Booths (2)
    const atmBodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.3 });
    const atmScreenMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    const atmSpots: Array<[number, number]> = [
      [-14, 18], [26, -4],
    ];
    for (const [ax, az] of atmSpots) {
      const ay = opts.getSurfaceHeight(ax, az);
      const booth = new THREE.Group();
      booth.position.set(ax, ay, az);
      const shell = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.7, 1.4), atmBodyMat);
      shell.position.y = 1.35;
      shell.castShadow = true;
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.32, 1.9), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      canopy.position.y = 2.85;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.08), atmScreenMat);
      screen.position.set(0, 1.55, 0.71);
      const atmTex = makeBillboardTex('24x7 ATM', 'INSTANT CASH · ₹500', '#0c4a6e', '#fef08a', '#38bdf8');
      this.textures.push(atmTex);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.52, 0.12), new THREE.MeshBasicMaterial({ map: atmTex }));
      sign.position.set(0, 2.48, 0.72);
      booth.add(shell, canopy, screen, sign);
      this.root.add(booth);
      this.atms.push({ x: ax, z: az, cooldown: 0 });
    }

    // 10. Rapid Delivery 3D Rotating Parcel Crates (3)
    const delMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48, emissive: 0x9a3412, emissiveIntensity: 0.25 });
    const delSpots: Array<[number, number]> = [
      [12, 26], [-24, -18], [56, 16],
    ];
    for (const [dx, dz] of delSpots) {
      const dy = opts.getSurfaceHeight(dx, dz);
      const dg = new THREE.Group();
      dg.position.set(dx, dy + 0.75, dz);
      const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.65, 0.78), delMat);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.82), yellowMat);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 6, 20), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.52;
      dg.add(parcel, ribbon, ring);
      this.root.add(dg);
      this.deliveries.push({ x: dx, y: dy, z: dz, mesh: dg, active: true, timer: 0 });
    }
  }

  public update(input: MapLifeUpdateInput): void {
    if (this.disposed) return;
    const { dt, elapsed, isMainOutdoor, isIndoors, isNight, playerX, playerZ, inVehicle, vehicleSpeed } = input;
    this.root.visible = isMainOutdoor && !isIndoors;
    if (!this.root.visible) return;

    // Warm streetlights at night
    for (let i = 0; i < this.lampBulbMats.length; i++) {
      this.lampBulbMats[i].color.setHex(isNight ? 0xfef08a : 0x64748b);
    }

    // Breakable streetlamps collision & fall physics
    for (let i = 0; i < this.lamps.length; i++) {
      const lp = this.lamps[i];
      if (!lp.broken) {
        if (inVehicle && Math.abs(vehicleSpeed) > 3.5 && Math.hypot(playerX - lp.x, playerZ - lp.z) < 2.2) {
          lp.broken = true;
          lp.respawnTimer = 45;
          const dx = lp.x - playerX;
          const dz = lp.z - playerZ;
          const len = Math.hypot(dx, dz) || 1;
          lp.fallDirX = dx / len;
          lp.fallDirZ = dz / len;
          input.onSpark?.(lp.x, input.getSurfaceHeight(lp.x, lp.z) + 1.8, lp.z);
        }
      } else {
        if (lp.fallAngle < Math.PI * 0.48) {
          lp.fallAngle = Math.min(Math.PI * 0.48, lp.fallAngle + dt * 3.8);
          lp.pivot.rotation.set(lp.fallDirZ * lp.fallAngle, 0, -lp.fallDirX * lp.fallAngle);
        }
        lp.respawnTimer -= dt;
        if (lp.respawnTimer <= 0) {
          lp.broken = false;
          lp.fallAngle = 0;
          lp.pivot.rotation.set(0, 0, 0);
        }
      }
    }

    // Spinning Car Wash brushes & drive-through detection
    for (let i = 0; i < this.washBrushes.length; i++) {
      this.washBrushes[i].rotation.y += dt * (i < 2 ? 4.2 : 0);
      if (i === 2) this.washBrushes[i].rotation.x += dt * 3.6;
    }
    if (this.washCooldown > 0) this.washCooldown = Math.max(0, this.washCooldown - dt);
    if (inVehicle && this.washCooldown <= 0 && Math.hypot(playerX - this.washCenter.x, playerZ - this.washCenter.z) < 4.5) {
      this.washCooldown = 14;
      input.onCarWash?.();
    }

    // Collectible Treasure Chests rotation & pickup
    for (let i = 0; i < this.chests.length; i++) {
      const ch = this.chests[i];
      if (!ch.collected) {
        ch.mesh.rotation.y += dt * 1.4;
        ch.mesh.position.y = ch.y + 0.46 + Math.sin(elapsed * 2.8 + i) * 0.1;
        if (Math.hypot(playerX - ch.x, playerZ - ch.z) < 2.9) {
          ch.collected = true;
          ch.respawnTimer = 60;
          ch.mesh.visible = false;
          input.onTreasure?.(500 + (i % 3) * 250, 'Secret Heritage Chest Found!');
        }
      } else {
        ch.respawnTimer -= dt;
        if (ch.respawnTimer <= 0) {
          ch.collected = false;
          ch.mesh.visible = true;
        }
      }
    }

    // Speed Camera Gantry Flash Trigger
    for (let i = 0; i < this.speedCams.length; i++) {
      const sc = this.speedCams[i];
      if (sc.cooldown > 0) sc.cooldown = Math.max(0, sc.cooldown - dt);
      if (sc.flash > 0) {
        sc.flash = Math.max(0, sc.flash - dt * 4.5);
        sc.lensMat.color.setHex(sc.flash > 0.2 ? 0xffffff : 0xef4444);
      }
      if (inVehicle && Math.abs(vehicleSpeed) > 16.5 && sc.cooldown <= 0 && Math.hypot(playerX - sc.x, playerZ - sc.z) < 7.5) {
        sc.cooldown = 18;
        sc.flash = 1;
        input.onSpeedCameraFlash?.(sc.x, input.getSurfaceHeight(sc.x, sc.z) + 5.7, sc.z, Math.abs(vehicleSpeed));
      }
    }

    // ATM Instant Withdrawal
    for (let i = 0; i < this.atms.length; i++) {
      const atm = this.atms[i];
      if (atm.cooldown > 0) atm.cooldown = Math.max(0, atm.cooldown - dt);
      if (!inVehicle && atm.cooldown <= 0 && Math.hypot(playerX - atm.x, playerZ - atm.z) < 2.8) {
        atm.cooldown = 28;
        input.onAtmWithdraw?.(500);
      }
    }

    // Rapid Delivery Crate Pickup
    for (let i = 0; i < this.deliveries.length; i++) {
      const dl = this.deliveries[i];
      if (dl.active) {
        dl.mesh.rotation.y += dt * 1.9;
        dl.mesh.position.y = dl.y + 0.78 + Math.sin(elapsed * 3.1 + i) * 0.14;
        if (Math.hypot(playerX - dl.x, playerZ - dl.z) < 3.2) {
          dl.active = false;
          dl.timer = 40;
          dl.mesh.visible = false;
          input.onDeliveryBonus?.(250 + i * 75);
        }
      } else {
        dl.timer -= dt;
        if (dl.timer <= 0) {
          dl.active = true;
          dl.mesh.visible = true;
        }
      }
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.textures.forEach((t) => t.dispose());
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material?.dispose();
      }
    });
    this.root.parent?.remove(this.root);
  }
}
