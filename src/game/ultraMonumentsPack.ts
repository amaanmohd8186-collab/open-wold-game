import * as THREE from 'three';

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function makeMarbleInlayTex(): THREE.CanvasTexture {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f6f3ee';
    ctx.fillRect(0, 0, w, h);
    // Subtle Makrana marble veining
    ctx.strokeStyle = 'rgba(180,174,162,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      const y0 = (i * 19) % h;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(w * 0.3, y0 + 18, w * 0.7, y0 - 16, w, y0 + 6);
      ctx.stroke();
    }
    // Fine ashlar marble block seams
    ctx.strokeStyle = 'rgba(148,142,130,0.26)';
    ctx.lineWidth = 1.4;
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      const offset = ((y / 32) % 2) * 32;
      for (let x = offset; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }
    // Subtle pietra dura floral border frame near bottom/top
    ctx.fillStyle = 'rgba(194,142,74,0.34)';
    ctx.fillRect(0, 10, w, 4);
    ctx.fillRect(0, h - 14, w, 4);
  }, 2, 2);
}

function makeSandstoneTex(base: string, dark: string, seam: string, rx = 2, ry = 2): THREE.CanvasTexture {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    // Warm tonal stone blocks
    for (let y = 0; y < h; y += 32) {
      const off = ((y / 32) % 2) * 32;
      for (let x = -32; x < w + 32; x += 64) {
        const shade = ((x * 7 + y * 13) & 15) / 15;
        ctx.fillStyle = shade > 0.55 ? dark : base;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(x + off, y, 62, 30);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = seam;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + off, y, 64, 32);
      }
    }
  }, rx, ry);
}

function makeHawaJharokhaTex(): THREE.CanvasTexture {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cf5a67';
    ctx.fillRect(0, 0, w, h);
    // Horizontal white lime trim bands
    ctx.fillStyle = '#f8ece6';
    for (let y = 0; y < h; y += 64) {
      ctx.fillRect(0, y, w, 5);
      ctx.fillRect(0, y + 58, w, 3);
    }
    // Repeating Jaipur honeycomb jharokha arched lattice windows
    for (let row = 0; row < 4; row++) {
      const y = row * 64 + 12;
      for (let col = 0; col < 6; col++) {
        const x = col * 42 + 6;
        // White arched border
        ctx.fillStyle = '#fff3ed';
        ctx.beginPath();
        ctx.moveTo(x, y + 40);
        ctx.lineTo(x, y + 14);
        ctx.quadraticCurveTo(x + 15, y - 4, x + 30, y + 14);
        ctx.lineTo(x + 30, y + 40);
        ctx.closePath();
        ctx.fill();
        // Dark interior recessed jali window
        ctx.fillStyle = '#471a22';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + 37);
        ctx.lineTo(x + 4, y + 16);
        ctx.quadraticCurveTo(x + 15, y + 2, x + 26, y + 16);
        ctx.lineTo(x + 26, y + 37);
        ctx.closePath();
        ctx.fill();
        // Golden/terracotta lattice mullion cross
        ctx.strokeStyle = '#e7b9a4';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 15, y + 9);
        ctx.lineTo(x + 15, y + 37);
        ctx.moveTo(x + 5, y + 24);
        ctx.lineTo(x + 25, y + 24);
        ctx.stroke();
      }
    }
  }, 2, 1);
}

function makeGatewayBasaltTex(): THREE.CanvasTexture {
  return makeSandstoneTex('#c9a45f', '#a67f3d', 'rgba(84,58,20,0.38)', 2, 2);
}

function makeArchWallShape(width: number, height: number, archW: number, archH: number): THREE.Shape {
  const hw = width * 0.5;
  const ahw = archW * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-ahw, 0);
  s.lineTo(-ahw, archH * 0.56);
  // Pointed Indo-Saracenic arch vault
  s.quadraticCurveTo(-ahw, archH * 0.92, 0, archH);
  s.quadraticCurveTo(ahw, archH * 0.92, ahw, archH * 0.56);
  s.lineTo(ahw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, height);
  s.lineTo(-hw, height);
  s.closePath();
  return s;
}

function makeOnionDomeGeo(radius: number, height: number, segs = 22): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(radius * 0.88, 0),
    new THREE.Vector2(radius * 0.96, height * 0.14),
    new THREE.Vector2(radius * 1.08, height * 0.34),
    new THREE.Vector2(radius * 1.02, height * 0.54),
    new THREE.Vector2(radius * 0.78, height * 0.74),
    new THREE.Vector2(radius * 0.44, height * 0.88),
    new THREE.Vector2(radius * 0.16, height * 0.96),
    new THREE.Vector2(0.01, height),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

function makeShikharaGeo(baseR: number, height: number, segs = 8): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(baseR, 0),
    new THREE.Vector2(baseR * 0.96, height * 0.22),
    new THREE.Vector2(baseR * 0.84, height * 0.48),
    new THREE.Vector2(baseR * 0.62, height * 0.72),
    new THREE.Vector2(baseR * 0.34, height * 0.9),
    new THREE.Vector2(baseR * 0.12, height),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

function buildChhatri(
  radius: number,
  colH: number,
  stoneMat: THREE.Material,
  domeMat: THREE.Material,
  goldMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.06, radius * 1.12, 0.22, 8), stoneMat);
  base.position.y = 0.11;
  g.add(base);
  // 4 or 6 slender columns supporting the cupola
  const count = 6;
  const colGeo = new THREE.CylinderGeometry(radius * 0.08, radius * 0.1, colH, 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, stoneMat);
    col.position.set(Math.cos(a) * radius * 0.76, 0.22 + colH * 0.5, Math.sin(a) * radius * 0.76);
    g.add(col);
  }
  const eave = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.98, radius * 1.24, 0.24, 8), stoneMat);
  eave.position.y = 0.22 + colH + 0.1;
  const dome = new THREE.Mesh(makeOnionDomeGeo(radius * 0.84, radius * 1.25, 14), domeMat);
  dome.position.y = 0.22 + colH + 0.18;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.11, radius * 0.65, 8), goldMat);
  finial.position.y = 0.22 + colH + 0.18 + radius * 1.25 + radius * 0.28;
  g.add(eave, dome, finial);
  return g;
}

function addLanternPost(parent: THREE.Group, x: number, y: number, z: number, darkMat: THREE.Material, glowMat: THREE.Material): void {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.45, 8), darkMat);
  base.position.set(x, y + 0.22, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), glowMat);
  bulb.position.set(x, y + 0.54, z);
  parent.add(base, bulb);
}

export interface UltraMonumentsResult {
  indiaGateFlame: THREE.Mesh;
}

/**
 * Replaces the basic placeholder main-map monuments with multi-part, textured,
 * architecturally authentic Ultra 3D Indian monuments at the exact same coordinates
 * and collision bounds.
 */
export function buildUltraIndianMonuments(
  scene: THREE.Object3D,
  colliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; label?: string }>,
): UltraMonumentsResult {
  const marbleTex = makeMarbleInlayTex();
  const buffStoneTex = makeSandstoneTex('#d7b17b', '#be955c', 'rgba(110,74,34,0.3)', 2, 2);
  const redStoneTex = makeSandstoneTex('#b1543d', '#8e3d2b', 'rgba(65,24,16,0.35)', 2, 2);
  const hawaTex = makeHawaJharokhaTex();
  const basaltTex = makeGatewayBasaltTex();
  const charminarTex = makeSandstoneTex('#dfd5be', '#c6b99c', 'rgba(92,80,60,0.3)', 2, 2);

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: marbleTex,
    roughness: 0.28,
    metalness: 0.08,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: buffStoneTex,
    roughness: 0.72,
    metalness: 0.05,
  });
  const redSandstoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: redStoneTex,
    roughness: 0.76,
    metalness: 0.04,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x6f4b2f,
    roughness: 0.68,
    metalness: 0.12,
  });
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: basaltTex,
    roughness: 0.66,
    metalness: 0.08,
  });
  const charminarMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: charminarTex,
    roughness: 0.62,
    metalness: 0.06,
  });
  const hawaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hawaTex,
    roughness: 0.62,
    metalness: 0.04,
  });
  const hawaTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfceee9,
    roughness: 0.55,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.18,
    metalness: 0.92,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9b643c,
    roughness: 0.34,
    metalness: 0.72,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.36,
    metalness: 0.82,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.78,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.1,
    metalness: 0.55,
  });
  const archVoidMat = new THREE.MeshStandardMaterial({
    color: 0x261d17,
    roughness: 0.92,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff9f1c,
    emissive: 0xff6b00,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62 });

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. INDIA GATE — Delhi NCR Central Plaza (0, 0, -22)
  // ═══════════════════════════════════════════════════════════════════════════
  const ig = new THREE.Group();
  const igPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 4.4), redSandstoneMat);
  igPlinth.position.y = 0.22;
  ig.add(igPlinth);

  // Real arched monument body extruded with depth
  const igShape = makeArchWallShape(9.0, 12.2, 4.2, 9.2);
  const igBodyGeo = new THREE.ExtrudeGeometry(igShape, {
    depth: 2.8,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  igBodyGeo.translate(0, 0.42, -1.4);
  const igBody = new THREE.Mesh(igBodyGeo, sandstoneMat);
  igBody.castShadow = true;
  igBody.receiveShadow = true;
  ig.add(igBody);

  // Side recessed arched niches & vertical pilaster trim
  for (const sx of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 11.4, 3.35), darkTrimMat);
    pil.position.set(sx * 4.35, 6.1, 0);
    const sideArch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 1.35), archVoidMat);
    sideArch.position.set(sx * 4.55, 3.4, 0);
    const sideCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 1.65), darkTrimMat);
    sideCap.position.set(sx * 4.55, 5.45, 0);
    ig.add(pil, sideArch, sideCap);
  }

  // Multi-tiered cornice, sculpted frieze band & inscribed red-sandstone attic
  const igBelt = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.55, 3.35), darkTrimMat);
  igBelt.position.y = 10.6;
  const igFrieze = new THREE.Mesh(new THREE.BoxGeometry(9.85, 0.85, 3.48), redSandstoneMat);
  igFrieze.position.y = 12.15;
  const igCrown = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.65, 3.75), sandstoneMat);
  igCrown.position.y = 13.0;
  const igAttic = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.82, 2.75), darkTrimMat);
  igAttic.position.y = 13.7;
  ig.add(igBelt, igFrieze, igCrown, igAttic);

  // Rooftop ceremonial oil vessel & eternal flame
  const igBowl = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.65, 0.12),
      new THREE.Vector2(1.05, 0.58),
      new THREE.Vector2(0.92, 0.78),
    ], 16),
    bronzeMat,
  );
  igBowl.position.y = 14.12;
  const igFlame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 10), flameMat);
  igFlame.position.y = 15.35;
  ig.add(igBowl, igFlame);

  // Amar Jawan Jyoti marble memorial pedestal beneath the arch
  const ajBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 2.2), marbleMat);
  ajBase.position.set(0, 0.6, 0);
  const ajBlock = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.15), darkSteelMat);
  ajBlock.position.set(0, 1.12, 0);
  const ajFlame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 8), flameMat);
  ajFlame.position.set(0, 1.72, 0);
  ig.add(ajBase, ajBlock, ajFlame);

  // Warm corner plinth uplights
  for (const [lx, lz] of [[-5.1, -1.7], [5.1, -1.7], [-5.1, 1.7], [5.1, 1.7]]) {
    addLanternPost(ig, lx, 0.45, lz, darkTrimMat, lanternGlowMat);
  }
  ig.position.set(0, 0, -22);
  scene.add(ig);
  colliders.push(
    { minX: -4.4, maxX: -2.0, minZ: -23.4, maxZ: -20.6, label: 'India Gate Pillar' },
    { minX: 2.0, maxX: 4.4, minZ: -23.4, maxZ: -20.6, label: 'India Gate Pillar' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. TAJ MAHAL — Agra / UP Sector (244, 0, -30)
  // ═══════════════════════════════════════════════════════════════════════════
  const taj = new THREE.Group();
  // Broad red sandstone terrace apron & reflecting pool ahead (+Z)
  const tajTerrace = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.45, 14.6), redSandstoneMat);
  tajTerrace.position.y = 0.22;
  const tajPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.35, 11.6), marbleMat);
  tajPlinth.position.y = 1.12;
  const tajPlinthTrim = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.24, 12.0), darkTrimMat);
  tajPlinthTrim.position.y = 1.82;
  taj.add(tajTerrace, tajPlinth, tajPlinthTrim);

  // Charbagh marble reflecting pool facing front entrance
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 6.2), marbleMat);
  poolRim.position.set(0, 0.08, 10.6);
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.12, 5.4), waterMat);
  poolWater.position.set(0, 0.15, 10.6);
  taj.add(poolRim, poolWater);

  // Main marble mausoleum cube with beveled corners (chamfered via 4 diagonal edge piers)
  const tajBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 7.2), marbleMat);
  tajBody.position.y = 4.45;
  tajBody.castShadow = true;
  tajBody.receiveShadow = true;
  taj.add(tajBody);

  // 4 grand recessed iwan arch facades + decorative parapet pishtaqs
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    const pishtaq = new THREE.Mesh(new THREE.BoxGeometry(3.8, 6.0, 0.52), marbleMat);
    pishtaq.position.set(0, 4.85, 3.68);
    const iwanVoid = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.75, 0.22), archVoidMat);
    iwanVoid.position.set(0, 3.9, 3.86);
    const iwanArch = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.17, 0.22, 16, 1, false, 0, Math.PI), archVoidMat);
    iwanArch.rotation.z = Math.PI / 2;
    iwanArch.rotation.y = Math.PI / 2;
    iwanArch.position.set(0, 5.75, 3.86);
    // Flanking stacked small niches
    for (const nx of [-2.45, 2.45]) {
      for (const ny of [3.2, 5.2]) {
        const niche = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.16), archVoidMat);
        niche.position.set(nx, ny, 3.6);
        face.add(niche);
      }
    }
    // Corner slender pinnacle guldastas
    for (const gx of [-1.92, 1.92]) {
      const gul = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7.4, 8), marbleMat);
      gul.position.set(gx, 5.6, 3.9);
      const gCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), goldMat);
      gCap.position.set(gx, 9.4, 3.9);
      face.add(gul, gCap);
    }
    face.add(pishtaq, iwanVoid, iwanArch);
    face.rotation.y = (i * Math.PI) / 2;
    taj.add(face);
  }

  // Tall drum & iconic Makrana bulbous double onion dome + lotus gold kalash
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.68, 1.9, 24), marbleMat);
  drum.position.y = 7.9;
  const drumCollar = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 24), darkTrimMat);
  drumCollar.rotation.x = Math.PI / 2;
  drumCollar.position.y = 8.85;
  const mainDome = new THREE.Mesh(makeOnionDomeGeo(2.68, 4.1, 24), marbleMat);
  mainDome.position.y = 8.75;
  const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.65, 12), marbleMat);
  lotus.rotation.x = Math.PI;
  lotus.position.y = 12.65;
  const kalash = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.0, 10), goldMat);
  kalash.position.y = 13.75;
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 12, Math.PI * 1.4), goldMat);
  crescent.position.y = 14.85;
  taj.add(drum, drumCollar, mainDome, lotus, kalash, crescent);

  // 4 corner rooftop chhatris framing the main dome
  for (const [cx, cz] of [[-2.35, -2.35], [2.35, -2.35], [-2.35, 2.35], [2.35, 2.35]]) {
    const ch = buildChhatri(0.92, 1.25, marbleMat, marbleMat, goldMat);
    ch.position.set(cx, 7.05, cz);
    taj.add(ch);
  }

  // 4 slender 3-tier tapering marble minarets with balconies
  for (const [mx, mz] of [[-5.0, -5.0], [5.0, -5.0], [-5.0, 5.0], [5.0, 5.0]]) {
    const minar = new THREE.Group();
    const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.65, 8), marbleMat);
    mBase.position.y = 0.32;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 8.6, 14), marbleMat);
    shaft.position.y = 4.65;
    minar.add(mBase, shaft);
    for (const [by, br] of [[3.2, 0.66], [5.9, 0.56], [8.5, 0.48]]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.85, 0.24, 12), marbleMat);
      balc.position.y = by;
      const band = new THREE.Mesh(new THREE.TorusGeometry(br * 0.94, 0.04, 6, 12), darkTrimMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = by + 0.14;
      minar.add(balc, band);
    }
    const mTop = buildChhatri(0.42, 0.85, marbleMat, marbleMat, goldMat);
    mTop.position.y = 8.65;
    minar.add(mTop);
    minar.position.set(mx, 1.8, mz);
    taj.add(minar);
  }

  taj.position.set(244, 0, -30);
  scene.add(taj);
  colliders.push({ minX: 238.2, maxX: 249.8, minZ: -35.8, maxZ: -24.2, label: 'Taj Mahal Plinth' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. HAWA MAHAL — Jaipur / Rajasthan (-63, 0, 20)
  // ═══════════════════════════════════════════════════════════════════════════
  const hawa = new THREE.Group();
  const hwBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 10.2), hawaTrimMat);
  hwBase.position.y = 0.25;
  hawa.add(hwBase);

  const tiers: Array<[number, number, number, number]> = [
    [0.5, 2.3, 3.0, 9.6],
    [3.5, 2.1, 2.8, 8.6],
    [6.3, 1.9, 2.6, 7.2],
    [8.9, 1.65, 2.3, 5.2],
    [11.2, 1.4, 2.0, 3.2],
  ];
  tiers.forEach(([y, w, h, d], idx) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hawaMat);
    body.position.y = y + h * 0.5;
    body.castShadow = true;
    const chhajja = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.16, d + 0.35), hawaTrimMat);
    chhajja.position.y = y + h;
    hawa.add(body, chhajja);

    // Projecting semi-octagonal jharokha bay windows with curved Bangla roofs
    const bays = Math.max(1, 5 - idx);
    for (let b = 0; b < bays; b++) {
      const bz = bays === 1 ? 0 : -d * 0.34 + (b / (bays - 1)) * d * 0.68;
      const bay = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, h * 0.72, 6), hawaMat);
      bay.position.set(w * 0.52, y + h * 0.45, bz);
      const bayRoof = new THREE.Mesh(new THREE.SphereGeometry(0.52, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), hawaTrimMat);
      bayRoof.scale.set(0.85, 0.62, 1.05);
      bayRoof.position.set(w * 0.52, y + h * 0.82, bz);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), goldMat);
      finial.position.set(w * 0.52, y + h * 0.82 + 0.42, bz);
      hawa.add(bay, bayRoof, finial);
    }
  });
  const hwCrown = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hawaTrimMat);
  hwCrown.scale.set(0.75, 0.9, 1.35);
  hwCrown.position.y = 13.2;
  const hwSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 8), goldMat);
  hwSpire.position.y = 14.3;
  hawa.add(hwCrown, hwSpire);

  hawa.position.set(-63, 0, 20);
  scene.add(hawa);
  colliders.push({ minX: -64.2, maxX: -61.8, minZ: 15.2, maxZ: 24.8, label: 'Hawa Mahal' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CHARMINAR — Hyderabad / Telangana (172, 0, 188)
  // ═══════════════════════════════════════════════════════════════════════════
  const cm = new THREE.Group();
  const cmPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 6.8), darkTrimMat);
  cmPlinth.position.y = 0.22;
  cm.add(cmPlinth);

  // Open 4-arch ground arcade + upper mosque/gallery deck
  const cmRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.65, 5.6), charminarMat);
  cmRoof.position.y = 5.45;
  const cmParapet = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.55, 5.95), marbleMat);
  cmParapet.position.y = 6.5;
  cm.add(cmRoof, cmParapet);

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    const archWall = new THREE.Mesh(
      new THREE.ExtrudeGeometry(makeArchWallShape(5.5, 4.4, 2.7, 3.6), { depth: 0.72, bevelEnabled: false }),
      charminarMat,
    );
    archWall.position.set(0, 0.45, 2.08);
    // Upper miniature gallery arches
    for (let a = -1; a <= 1; a++) {
      const miniArch = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.16), archVoidMat);
      miniArch.position.set(a * 1.45, 5.45, 2.82);
      face.add(miniArch);
    }
    // Clock medallions above grand arches
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), marbleMat);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 4.35, 2.82);
    face.add(archWall, clock);
    face.rotation.y = (i * Math.PI) / 2;
    cm.add(face);
  }

  // 4 iconic octagonal double-balcony minarets crowned by lotus domes
  for (const [cx, cz] of [[-2.55, -2.55], [2.55, -2.55], [-2.55, 2.55], [2.55, 2.55]]) {
    const minar = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 10.6, 8), charminarMat);
    shaft.position.y = 5.5;
    minar.add(shaft);
    for (const [by, br] of [[4.2, 0.74], [6.8, 0.68], [9.3, 0.64]]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.85, 0.34, 8), marbleMat);
      balc.position.y = by;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(br * 0.96, 0.06, 6, 8), darkTrimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = by + 0.18;
      minar.add(balc, ring);
    }
    const dome = new THREE.Mesh(makeOnionDomeGeo(0.58, 1.35, 12), marbleMat);
    dome.position.y = 10.75;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.65, 8), goldMat);
    tip.position.y = 12.3;
    minar.add(dome, tip);
    minar.position.set(cx, 0.45, cz);
    cm.add(minar);
  }
  cm.position.set(172, 0, 188);
  scene.add(cm);
  colliders.push({ minX: 169.1, maxX: 174.9, minZ: 185.1, maxZ: 190.9, label: 'Charminar Monument' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. STATUE OF UNITY — Gujarat Waterfront (82, 0, 152)
  // ═══════════════════════════════════════════════════════════════════════════
  const sou = new THREE.Group();
  const souStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 0.8, 16), redSandstoneMat);
  souStep1.position.y = 0.4;
  const souPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.6, 3.6, 12), darkSteelMat);
  souPedestal.position.y = 2.6;
  const souRim = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.14, 8, 16), lanternGlowMat);
  souRim.rotation.x = Math.PI / 2;
  souRim.position.y = 4.4;
  sou.add(souStep1, souPedestal, souRim);

  // Sculpted bronze figure silhouette (dhoti base, broad kurta torso, shawl, arms, head)
  const robe = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(1.85, 0),
      new THREE.Vector2(1.55, 2.2),
      new THREE.Vector2(1.25, 4.6),
      new THREE.Vector2(1.42, 6.2),
      new THREE.Vector2(1.52, 8.8),
      new THREE.Vector2(1.85, 10.6),
      new THREE.Vector2(1.48, 11.4),
      new THREE.Vector2(0.55, 11.8),
    ], 16),
    bronzeMat,
  );
  robe.position.y = 4.45;
  robe.castShadow = true;

  // Draped shoulder shawl fold
  const shawl = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.34, 10, 16), bronzeMat);
  shawl.rotation.set(0.62, 0.25, 0.3);
  shawl.position.set(0, 13.7, 0.15);

  // Grounded side arms
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 5.2, 10), bronzeMat);
    arm.position.set(sx * 1.72, 12.1, 0);
    arm.rotation.z = sx * 0.08;
    sou.add(arm);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.9, 10), bronzeMat);
  neck.position.y = 16.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 14), bronzeMat);
  head.scale.set(0.88, 1.12, 0.94);
  head.position.y = 17.75;
  sou.add(robe, shawl, neck, head);

  sou.position.set(82, 0, 152);
  scene.add(sou);
  colliders.push({ minX: 78.6, maxX: 85.4, minZ: 148.6, maxZ: 155.4, label: 'Statue of Unity' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. HIMALAYAN SNOW PEAKS (J&K / Ladakh / Himachal ridge)
  // ═══════════════════════════════════════════════════════════════════════════
  for (const [px, pz, rad, h] of [
    [-58, -135, 16, 26],
    [-18, -137, 19, 34],
    [28, -136, 21, 38],
    [70, -134, 15, 25],
  ]) {
    const peak = new THREE.Group();
    const baseRock = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), rockMat);
    baseRock.position.y = h * 0.5;
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.46, h * 0.48, 8), snowMat);
    snowCap.position.y = h * 0.77;
    peak.add(baseRock, snowCap);
    peak.position.set(px, 0, pz);
    scene.add(peak);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. GOLDEN TEMPLE (HARMANDIR SAHIB) — Amritsar / Punjab (112, 0, -138)
  // ═══════════════════════════════════════════════════════════════════════════
  const gt = new THREE.Group();
  const gtParikrama = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.36, 22.5), marbleMat);
  gtParikrama.position.y = 0.18;
  const gtSarovar = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.14, 16.6), waterMat);
  gtSarovar.position.y = 0.34;
  // Marble Guru's Bridge causeway + flanking golden railing lamps
  const gtBridge = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.32, 7.8), marbleMat);
  gtBridge.position.set(0, 0.46, 5.4);
  for (const lx of [-1.25, 1.25]) {
    for (const lz of [3.2, 5.6, 8.0]) {
      addLanternPost(gt, lx, 0.62, lz, goldMat, lanternGlowMat);
    }
  }
  // Darshani Deorhi entrance arch
  const deorhi = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeArchWallShape(5.2, 4.4, 2.5, 3.0), { depth: 1.4, bevelEnabled: false }),
    marbleMat,
  );
  deorhi.position.set(0, 0.36, 9.2);
  const deorhiDome = new THREE.Mesh(makeOnionDomeGeo(1.05, 1.65, 12), goldMat);
  deorhiDome.position.set(0, 4.75, 9.9);
  gt.add(gtParikrama, gtSarovar, gtBridge, deorhi, deorhiDome);

  // Sanctum plinth, marble lower floor & gleaming gold upper stories
  const gtPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.72, 6.6), marbleMat);
  gtPlinth.position.y = 0.68;
  const gtLower = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.85, 4.8), marbleMat);
  gtLower.position.y = 1.95;
  const gtUpper = new THREE.Mesh(new THREE.BoxGeometry(4.65, 2.0, 4.65), goldMat);
  gtUpper.position.y = 3.88;
  const gtEave = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.24, 5.35), goldMat);
  gtEave.position.y = 4.92;
  const gtDome = new THREE.Mesh(makeOnionDomeGeo(1.92, 2.95, 22), goldMat);
  gtDome.position.y = 5.02;
  const gtKalash = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.55, 10), goldMat);
  gtKalash.position.y = 8.45;
  gt.add(gtPlinth, gtLower, gtUpper, gtEave, gtDome, gtKalash);

  for (const [cx, cz] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) {
    const ch = buildChhatri(0.55, 0.75, goldMat, goldMat, goldMat);
    ch.position.set(cx, 5.0, cz);
    gt.add(ch);
  }
  gt.position.set(112, 0, -138);
  scene.add(gt);
  colliders.push({ minX: 108.8, maxX: 115.2, minZ: -141.2, maxZ: -134.8, label: 'Golden Temple Sanctum' });

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. GATEWAY OF INDIA — Mumbai Waterfront (96, 0, 0)
  // ═══════════════════════════════════════════════════════════════════════════
  const gw = new THREE.Group();
  const gwDeck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.36, 12.8), basaltMat);
  gwDeck.position.y = 0.18;
  gw.add(gwDeck);

  // Authentic Indo-Saracenic extruded triumphal arch rotated along Z span
  const gwArchGeo = new THREE.ExtrudeGeometry(makeArchWallShape(9.8, 10.2, 4.6, 7.6), {
    depth: 3.6,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  gwArchGeo.translate(0, 0.34, -1.8);
  const gwBody = new THREE.Mesh(gwArchGeo, basaltMat);
  gwBody.rotation.y = Math.PI / 2;
  gwBody.castShadow = true;
  gw.add(gwBody);

  // Carved horizontal cornice frieze & parapet crown
  const gwBand = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 10.6), darkTrimMat);
  gwBand.position.y = 8.4;
  const gwCornice = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 10.9), basaltMat);
  gwCornice.position.y = 10.3;
  const gwDome = new THREE.Mesh(makeOnionDomeGeo(1.85, 2.75, 18), basaltMat);
  gwDome.position.y = 10.6;
  const gwFinial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 8), goldMat);
  gwFinial.position.y = 13.75;
  gw.add(gwBand, gwCornice, gwDome, gwFinial);

  // 4 projecting corner octagonal turrets with domes
  for (const [tx, tz] of [[-1.75, -4.65], [1.75, -4.65], [-1.75, 4.65], [1.75, 4.65]]) {
    const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 11.4, 8), basaltMat);
    tShaft.position.set(tx, 6.0, tz);
    const tDome = new THREE.Mesh(makeOnionDomeGeo(0.56, 1.05, 10), darkTrimMat);
    tDome.position.set(tx, 11.65, tz);
    const tPin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 6), goldMat);
    tPin.position.set(tx, 12.9, tz);
    gw.add(tShaft, tDome, tPin);
  }
  gw.position.set(96, 0, 0);
  scene.add(gw);
  colliders.push(
    { minX: 94.1, maxX: 97.9, minZ: -4.9, maxZ: -2.3, label: 'Gateway of India Pier' },
    { minX: 94.1, maxX: 97.9, minZ: 2.3, maxZ: 4.9, label: 'Gateway of India Pier' },
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. HOWRAH BRIDGE — Kolkata / West Bengal (136, 0, -54)
  // ═══════════════════════════════════════════════════════════════════════════
  const hb = new THREE.Group();
  for (const tx of [-16, 16]) {
    for (const tz of [-6.4, 6.4]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 16.5, 1.15), steelMat);
      pylon.position.set(tx, 8.7, tz);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), darkSteelMat);
      foot.position.set(tx, 0.7, tz);
      hb.add(pylon, foot);
    }
    // Triple portal cross-girders + X bracing between twin pylons
    for (const cy of [11.2, 14.0, 16.4]) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 13.8), steelMat);
      cross.position.set(tx, cy, 0);
      hb.add(cross);
    }
    const xb1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), darkSteelMat);
    xb1.position.set(tx, 12.6, 0);
    xb1.rotation.x = 0.88;
    const xb2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 0.4), darkSteelMat);
    xb2.position.set(tx, 12.6, 0);
    xb2.rotation.x = -0.88;
    hb.add(xb1, xb2);
    // Warm tower aviation beacon
    addLanternPost(hb, tx, 16.95, 6.4, darkSteelMat, lanternGlowMat);
    addLanternPost(hb, tx, 16.95, -6.4, darkSteelMat, lanternGlowMat);
  }
  // Curved parabolic steel top trusses, Warren diagonals & vertical suspender cables
  for (const tz of [-6.4, 6.4]) {
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const x0 = -16 + (i / segs) * 32;
      const x1 = -16 + ((i + 1) / segs) * 32;
      const mx = (x0 + x1) * 0.5;
      const y0 = 16.2 - Math.abs(x0) * 0.16;
      const y1 = 16.2 - Math.abs(x1) * 0.16;
      const my = (y0 + y1) * 0.5;
      const len = Math.hypot(x1 - x0, y1 - y0);
      const chord = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.65, 0.62), steelMat);
      chord.position.set(mx, my, tz);
      chord.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      // Vertical steel hanger rod
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, my, 6), darkSteelMat);
      rod.position.set(mx, my * 0.5, tz);
      // Diagonal truss web member
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.28, my * 0.72, 0.28), steelMat);
      diag.position.set(mx, my * 0.64, tz);
      diag.rotation.z = i % 2 === 0 ? 0.42 : -0.42;
      hb.add(chord, rod, diag);
    }
  }
  hb.position.set(136, 0, -54);
  scene.add(hb);

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. VARANASI GANGA GHAT & KASHI VISHWANATH SHIKHARAS (181, 0, -22)
  // ═══════════════════════════════════════════════════════════════════════════
  const ghat = new THREE.Group();
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48 + s * 0.42, 18), sandstoneMat);
    step.position.set(-2.8 + s * 1.4, (0.48 + s * 0.42) * 0.5, 0);
    step.receiveShadow = true;
    ghat.add(step);
  }
  // Twin Nagara-style curved gold-plated Kashi Vishwanath temple shikharas
  for (const sz of [-5.2, 5.2]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.4, 3.3), redSandstoneMat);
    base.position.set(2.8, 2.75, sz);
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 3.6), goldMat);
    band.position.set(2.8, 4.45, sz);
    const shikhara = new THREE.Mesh(makeShikharaGeo(1.52, 5.2, 8), goldMat);
    shikhara.position.set(2.8, 4.55, sz);
    const amalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 10), goldMat);
    amalaka.position.set(2.8, 9.85, sz);
    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 8), goldMat);
    kalash.position.set(2.8, 10.4, sz);
    ghat.add(base, band, shikhara, amalaka, kalash);
  }
  // Colorful priest chhatri umbrellas & glowing aarti lamps
  const chhatriColors = [0xf97316, 0xec4899, 0xfacc15];
  [-6.8, 0, 6.8].forEach((cz, idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 6), darkTrimMat);
    pole.position.set(-0.2, 1.9, cz);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: chhatriColors[idx], roughness: 0.7 }),
    );
    canopy.position.set(-0.2, 3.35, cz);
    addLanternPost(ghat, -1.6, 0.55, cz + 1.0, goldMat, lanternGlowMat);
    ghat.add(pole, canopy);
  });
  ghat.position.set(181, 0, -22);
  scene.add(ghat);

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. MEGHALAYA WATERFALL & TEA TERRACES (194, 0, -138)
  // ═══════════════════════════════════════════════════════════════════════════
  const teaMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
  const cascadeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.18,
  });
  const megha = new THREE.Group();
  const cliff = new THREE.Mesh(new THREE.ConeGeometry(7.4, 14.0, 8), rockMat);
  cliff.position.y = 7.0;
  const cascade = new THREE.Mesh(new THREE.BoxGeometry(2.3, 12.0, 1.15), cascadeMat);
  cascade.position.set(0, 5.9, 3.2);
  cascade.rotation.x = 0.18;
  const splashPool = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.16, 18), waterMat);
  splashPool.position.set(0, 0.1, 4.6);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.1, 4.2), teaMat);
  t1.position.set(-7.5, 0.55, 1.5);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.8, 3.6), teaMat);
  t2.position.set(-7.5, 1.2, -1.8);
  megha.add(cliff, cascade, splashPool, t1, t2);
  megha.position.set(194, 0, -138);
  scene.add(megha);

  return { indiaGateFlame: igFlame };
}
