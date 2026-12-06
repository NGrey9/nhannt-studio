/**
 * SNOWGLOBE.LIVE — 4 Handcrafted Procedural 3D Miniature Holiday Worlds
 *
 * Worlds:
 * 1. `chalet`   — Alpine Chalet (timber lodge, glowing amber windows, stone chimney + rising smoke,
 *                 snow-capped firs, spinning golden star tree-topper, icy pond + arch footbridge)
 * 2. `express`  — Polar Express (circular brass railway track, chugging steam locomotive + 2 glowing
 *                 passenger carriages orbiting a Victorian lantern station & winter pines)
 * 3. `aurora`   — Crystal Aurora Spire (faceted obsidian & brushed-gold observatory tower,
 *                 floating counter-rotating crystal/brass rings, live GLSL Northern Lights shader)
 * 4. `carousel` — Golden Carousel (rotating gilded holiday carousel, 12-stripe crimson/ivory canopy,
 *                 helical brass poles, 6 bobbing golden horses/reindeer, perimeter fairy bulbs)
 */

import * as THREE from 'three';

export const WORLD_CATALOG = {
  chalet: {
    id: 'chalet',
    name: 'Alpine Chalet',
    tagline: 'Timber lodge, icy footbridge & starlit firs',
    badge: '01 · Hearth',
    defaultMood: 'hearth',
  },
  express: {
    id: 'express',
    name: 'Polar Express',
    tagline: 'Brass railway, steam engine & lantern station',
    badge: '02 · Railway',
    defaultMood: 'starlight',
  },
  aurora: {
    id: 'aurora',
    name: 'Crystal Aurora Spire',
    tagline: 'Obsidian observatory, floating rings & GLSL Borealis',
    badge: '03 · Borealis',
    defaultMood: 'aurora',
  },
  carousel: {
    id: 'carousel',
    name: 'Golden Carousel',
    tagline: 'Gilded canopy, brass poles & bobbing steeds',
    badge: '04 · Fairground',
    defaultMood: 'crimson',
  },
};

/* ---------- Shared Reusable Helpers ---------- */

function createSnowTerrain(radius = 2.02, hillFn = null) {
  const group = new THREE.Group();

  // Main snow floor disk with gently sculpted rolling drifts
  const geo = new THREE.CylinderGeometry(radius, radius * 0.94, 0.34, 48, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0.02) {
      const r = Math.hypot(x, z);
      const edgeTaper = Math.max(0, 1 - (r / radius) ** 2.4);
      const naturalWave =
        (Math.sin(x * 2.1 + 0.5) * 0.055 + Math.cos(z * 2.4 - 0.3) * 0.055) * edgeTaper;
      const customH = hillFn ? hillFn(x, z, r) : 0;
      pos.setY(i, y + naturalWave + customH);
    }
  }
  geo.computeVertexNormals();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xd9e5f5,
    roughness: 0.72,
    metalness: 0.02,
    emissive: 0x0d1b30,
    emissiveIntensity: 0.06,
  });

  const floor = new THREE.Mesh(geo, snowMat);
  floor.position.y = -0.17;
  floor.receiveShadow = true;
  group.add(floor);

  return { group, snowMat };
}

function createPineTree(scale = 1.0, { decorated = false, snowCap = true } = {}) {
  const tree = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x154734,
    roughness: 0.78,
    metalness: 0.04,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.55,
    metalness: 0.05,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.28, 8), trunkMat);
  trunk.position.y = 0.14;
  trunk.castShadow = true;
  tree.add(trunk);

  const tiers = decorated ? 5 : 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const r = (0.38 - t * 0.24) * (decorated ? 1.15 : 1.0);
    const h = (0.36 - t * 0.1) * (decorated ? 1.08 : 1.0);
    const y = 0.34 + i * (decorated ? 0.21 : 0.19);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), leafMat);
    cone.position.y = y;
    cone.rotation.y = i * 0.55;
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);

    if (snowCap) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.86, h * 0.42, 9), snowMat);
      cap.position.y = y + h * 0.3;
      cap.rotation.y = i * 0.55;
      tree.add(cap);
    }
  }

  let topper = null;
  if (decorated) {
    // 16 gleaming metallic holiday ornaments + fairy lights
    const ornamentPalette = [0xe63946, 0xffd166, 0x2ec4b6, 0xff9f1c, 0xf8f9fa];
    const orbGeo = new THREE.SphereGeometry(0.036, 10, 10);
    for (let j = 0; j < 18; j++) {
      const frac = j / 18;
      const angle = j * 2.15;
      const y = 0.28 + frac * 0.9;
      const radius = (1 - frac * 0.78) * 0.41;
      const color = ornamentPalette[j % ornamentPalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.75,
        roughness: 0.2,
        emissive: color,
        emissiveIntensity: j % 3 === 0 ? 0.65 : 0.18,
      });
      const orb = new THREE.Mesh(orbGeo, mat);
      orb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      tree.add(orb);
    }

    // Spinning faceted golden star topper
    const starGroup = new THREE.Group();
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffe07d,
      emissive: 0xffb703,
      emissiveIntensity: 1.45,
      metalness: 0.85,
      roughness: 0.15,
    });
    const oct1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), starMat);
    oct1.scale.set(1, 1.35, 0.45);
    const oct2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), starMat);
    oct2.scale.set(1, 1.35, 0.45);
    oct2.rotation.y = Math.PI / 2;
    starGroup.add(oct1, oct2);
    starGroup.position.y = 1.42;
    tree.add(starGroup);
    topper = starGroup;
  }

  tree.scale.setScalar(scale);
  return { tree, topper };
}

function createLampPost(scale = 1.0) {
  const lamp = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1d232a, metalness: 0.78, roughness: 0.35 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffb703,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.12, 8), ironMat);
  base.position.y = 0.06;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.62, 8), ironMat);
  pole.position.y = 0.38;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.11, 6), glowMat);
  lantern.position.y = 0.72;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.065, 6), ironMat);
  cap.position.y = 0.8;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), ironMat);
  finial.position.y = 0.845;

  lamp.add(base, pole, lantern, cap, finial);
  lamp.scale.setScalar(scale);
  return lamp;
}

function createGiftParcel(w, h, d, boxColor, ribbonColor = 0xffd166) {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.45, metalness: 0.15 });
  const ribMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    metalness: 0.75,
    roughness: 0.24,
    emissive: ribbonColor,
    emissiveIntensity: 0.12,
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  box.position.y = h / 2;
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, h + 0.008, d * 0.2), ribMat);
  rib1.position.y = h / 2;
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, h + 0.008, d + 0.008), ribMat);
  rib2.position.y = h / 2;
  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(Math.min(w, d) * 0.18, 0.01, 24, 6, 2, 3), ribMat);
  bow.position.y = h + 0.02;
  bow.scale.set(1, 0.55, 1);
  g.add(box, rib1, rib2, bow);
  return g;
}

/* ============================================================================
 * WORLD 1: ALPINE CHALET
 * ========================================================================== */
function buildAlpineChalet() {
  const root = new THREE.Group();

  // Undulating snow landscape with depression for front icy pond
  const { group: terrain } = createSnowTerrain(2.02, (x, z) => {
    const pondDist = Math.hypot(x - 0.15, z - 0.92);
    if (pondDist < 0.72) {
      return -0.095 * (1 - pondDist / 0.72);
    }
    // Gentle hill behind the chalet
    const hillDist = Math.hypot(x + 0.35, z + 0.75);
    return Math.max(0, (1.2 - hillDist) * 0.12);
  });
  root.add(terrain);

  // Frozen glacial pond
  const pondMat = new THREE.MeshPhysicalMaterial({
    color: 0x7fd4ff,
    emissive: 0x164a6e,
    emissiveIntensity: 0.4,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(0.66, 32), pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(0.15, -0.025, 0.92);
  pond.scale.set(1.18, 0.78, 1);
  root.add(pond);

  // Small snow-frosted pond stones
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c6878, roughness: 0.85 });
  const stoneSpots = [
    [-0.55, 0.85, 0.09], [-0.42, 1.25, 0.07], [0.85, 0.95, 0.085],
    [0.65, 1.32, 0.065], [-0.15, 1.38, 0.07], [0.78, 0.62, 0.075],
  ];
  for (const [sx, sz, sr] of stoneSpots) {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), stoneMat);
    st.position.set(sx, 0.01, sz);
    st.scale.set(1.2, 0.6, 1.0);
    root.add(st);
  }

  // Miniature arched timber footbridge spanning the icy pond
  const bridge = new THREE.Group();
  const bridgeWood = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.8 });
  const bridgeSnow = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.55 });
  const plankCount = 9;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1) - 0.5; // -0.5..0.5
    const archY = Math.cos(t * Math.PI) * 0.14 + 0.03;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.024, 0.34), bridgeWood);
    plank.position.set(t * 0.96, archY, 0);
    plank.rotation.z = -Math.sin(t * Math.PI) * 0.25;
    plank.castShadow = true;
    bridge.add(plank);
  }
  // Curved bridge handrails & posts
  for (const side of [-0.15, 0.15]) {
    const curvePts = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8 - 0.5;
      curvePts.push(new THREE.Vector3(t * 0.98, Math.cos(t * Math.PI) * 0.14 + 0.21, side));
    }
    const railCurve = new THREE.CatmullRomCurve3(curvePts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 16, 0.016, 6, false), bridgeWood);
    bridge.add(rail);
    const railSnow = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 16, 0.012, 6, false), bridgeSnow);
    railSnow.position.y = 0.012;
    bridge.add(railSnow);

    for (const px of [-0.46, 0, 0.46]) {
      const t = px / 0.96;
      const py = Math.cos(t * Math.PI) * 0.14 + 0.12;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.032), bridgeWood);
      post.position.set(px, py, side);
      bridge.add(post);
    }
  }
  bridge.position.set(0.15, -0.01, 0.92);
  bridge.rotation.y = -0.22;
  root.add(bridge);

  // Handcrafted Swiss Alpine Chalet
  const chalet = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x5d331d, roughness: 0.78 });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x3a1e10, roughness: 0.85 });
  const foundationMat = new THREE.MeshStandardMaterial({ color: 0x676f7d, roughness: 0.9 });
  const snowRoofMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbff,
    roughness: 0.52,
    metalness: 0.04,
  });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xff9e2c,
    emissiveIntensity: 2.35,
    roughness: 0.15,
  });

  // Stone foundation
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 0.94), foundationMat);
  plinth.position.y = 0.09;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  chalet.add(plinth);

  // Main timber walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.66, 0.86), timberMat);
  walls.position.y = 0.5;
  walls.castShadow = true;
  walls.receiveShadow = true;
  chalet.add(walls);

  // Horizontal corner log trim strips for architectural depth
  for (let row = 0; row < 5; row++) {
    const ly = 0.24 + row * 0.13;
    const beamFront = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.045, 0.05), darkTimberMat);
    beamFront.position.set(0, ly, 0.43);
    const beamBack = beamFront.clone();
    beamBack.position.z = -0.43;
    chalet.add(beamFront, beamBack);
  }

  // Gable prism (attic walls) using ExtrudeGeometry
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.54, 0);
  gableShape.lineTo(0.54, 0);
  gableShape.lineTo(0, 0.54);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.86, bevelEnabled: false });
  gableGeo.translate(0, 0, -0.43);
  const gable = new THREE.Mesh(gableGeo, timberMat);
  gable.position.y = 0.83;
  gable.castShadow = true;
  chalet.add(gable);

  // Steep overhanging chalet roof slabs + thick snow blanket
  for (const side of [-1, 1]) {
    const roofTimber = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 1.18), darkTimberMat);
    roofTimber.position.set(side * 0.34, 1.07, 0);
    roofTimber.rotation.z = -side * Math.PI / 4;
    roofTimber.castShadow = true;
    chalet.add(roofTimber);

    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.085, 1.22), snowRoofMat);
    roofSnow.position.set(side * 0.35, 1.135, 0);
    roofSnow.rotation.z = -side * Math.PI / 4;
    chalet.add(roofSnow);
  }
  // Ridge snow crest
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.22, 10), snowRoofMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 1.44, 0);
  chalet.add(ridge);

  // Glowing mullioned windows (front, sides, attic)
  const addWindow = (x, y, z, w, h, rotY = 0) => {
    const wg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.055, h + 0.055, 0.03), darkTimberMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), warmWindowMat);
    pane.position.z = 0.018;
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.016, h, 0.025), darkTimberMat);
    mullionV.position.z = 0.02;
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.025), darkTimberMat);
    mullionH.position.z = 0.02;
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.035, 0.065), snowRoofMat);
    sill.position.set(0, -h / 2 - 0.02, 0.025);
    wg.add(frame, pane, mullionV, mullionH, sill);
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    chalet.add(wg);
  };

  addWindow(-0.3, 0.56, 0.435, 0.21, 0.22, 0);
  addWindow(0.3, 0.56, 0.435, 0.21, 0.22, 0);
  addWindow(0, 1.05, 0.435, 0.22, 0.2, 0); // Attic window
  addWindow(0.545, 0.56, 0.14, 0.2, 0.21, Math.PI / 2);
  addWindow(0.545, 0.56, -0.18, 0.2, 0.21, Math.PI / 2);
  addWindow(-0.545, 0.56, 0.14, 0.2, 0.21, -Math.PI / 2);
  addWindow(-0.545, 0.56, -0.18, 0.2, 0.21, -Math.PI / 2);

  // Carved front door + festive wreath
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.04), darkTimberMat);
  door.position.set(0, 0.37, 0.435);
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.018, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x1d6b41, roughness: 0.7 })
  );
  wreath.position.set(0, 0.44, 0.465);
  const wreathBow = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xd92b3a, roughness: 0.35 })
  );
  wreathBow.position.set(0, 0.385, 0.475);
  chalet.add(door, wreath, wreathBow);

  // Balcony under attic window
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.18), darkTimberMat);
  balcony.position.set(0, 0.85, 0.51);
  const balRail = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.025), darkTimberMat);
  balRail.position.set(0, 0.96, 0.59);
  chalet.add(balcony, balRail);

  // Stone chimney + animated smoke wisps
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.2), foundationMat);
  chimney.position.set(-0.34, 1.38, -0.18);
  chimney.castShadow = true;
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.055, 0.25), snowRoofMat);
  chimneyCap.position.set(-0.34, 1.71, -0.18);
  chalet.add(chimney, chimneyCap);

  // Warm hearth spill light outside chalet front
  const chaletGlow = new THREE.PointLight(0xffa947, 2.4, 3.2, 1.8);
  chaletGlow.position.set(0, 0.58, 0.78);
  chalet.add(chaletGlow);

  chalet.position.set(-0.22, 0.03, -0.34);
  chalet.rotation.y = 0.28;
  root.add(chalet);

  // Rising animated chimney smoke wisps (world space relative to chalet)
  const smokeOrigin = new THREE.Vector3(-0.22, 1.76, -0.34);
  // Rotate chimney offset by chalet.rotation.y
  const chOffset = new THREE.Vector3(-0.34, 0, -0.18).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.28);
  smokeOrigin.add(chOffset);

  const smokePuffs = [];
  const smokeGeo = new THREE.SphereGeometry(0.068, 12, 12);
  for (let s = 0; s < 8; s++) {
    const sMat = new THREE.MeshStandardMaterial({
      color: 0xeaf2ff,
      transparent: true,
      opacity: 0.45,
      roughness: 1.0,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(smokeGeo, sMat);
    root.add(puff);
    smokePuffs.push({ mesh: puff, phase: s / 8 });
  }

  // Hero Decorated Christmas Tree with spinning golden star topper
  const heroTree = createPineTree(1.06, { decorated: true, snowCap: true });
  heroTree.tree.position.set(0.92, 0.02, -0.15);
  root.add(heroTree.tree);

  // Surrounding snow-draped alpine firs
  const pinePlacements = [
    [-1.24, 0.01, -0.58, 0.86],
    [-1.42, 0.0, 0.16, 0.72],
    [-0.95, 0.05, -1.18, 0.94],
    [0.25, 0.04, -1.28, 0.82],
    [1.36, 0.0, -0.68, 0.74],
    [1.38, 0.0, 0.42, 0.68],
    [-1.02, 0.0, 0.96, 0.62],
  ];
  for (const [px, py, pz, sc] of pinePlacements) {
    const { tree } = createPineTree(sc, { decorated: false, snowCap: true });
    tree.position.set(px, py, pz);
    root.add(tree);
  }

  // Vintage streetlamp near the bridge & chalet path
  const lamp = createLampPost(0.95);
  lamp.position.set(-0.62, 0.01, 0.46);
  root.add(lamp);

  // Miniature gift parcels under the hero Christmas tree
  const g1 = createGiftParcel(0.16, 0.12, 0.14, 0xc92a3e, 0xffd166);
  g1.position.set(0.76, 0.02, 0.24);
  g1.rotation.y = 0.4;
  const g2 = createGiftParcel(0.13, 0.14, 0.13, 0x1b6ca8, 0xfff3c4);
  g2.position.set(1.06, 0.02, 0.28);
  g2.rotation.y = -0.35;
  root.add(g1, g2);

  return {
    root,
    update(t) {
      // Spin golden star topper gently
      if (heroTree.topper) {
        heroTree.topper.rotation.y = t * 1.15;
        heroTree.topper.position.y = 1.42 + Math.sin(t * 2.4) * 0.025;
      }
      // Subtle firelight flicker in chalet windows
      chaletGlow.intensity = 2.25 + Math.sin(t * 5.2) * 0.2 + Math.sin(t * 11.7) * 0.08;
      // Rising chimney smoke wisps
      for (const p of smokePuffs) {
        const cycle = (t * 0.24 + p.phase) % 1.0;
        const driftX = Math.sin(cycle * 4.2 + p.phase * 6.0) * 0.12 + cycle * 0.22;
        const driftZ = Math.cos(cycle * 3.1 + p.phase * 4.0) * 0.08;
        p.mesh.position.set(
          smokeOrigin.x + driftX,
          smokeOrigin.y + cycle * 0.92,
          smokeOrigin.z + driftZ
        );
        const sc = 0.48 + cycle * 1.35;
        p.mesh.scale.setScalar(sc);
        p.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.46;
      }
    },
  };
}

/* ============================================================================
 * WORLD 2: POLAR EXPRESS
 * ========================================================================== */
function buildPolarExpress() {
  const root = new THREE.Group();
  const trackRadius = 1.28;

  // Flat snowy plaza with subtle raised central island
  const { group: terrain } = createSnowTerrain(2.02, (x, z, r) => {
    return r < 0.85 ? 0.06 * (1 - r / 0.85) : 0;
  });
  root.add(terrain);

  // Circular raised stone ballast bed
  const ballast = new THREE.Mesh(
    new THREE.TorusGeometry(trackRadius, 0.11, 8, 64),
    new THREE.MeshStandardMaterial({ color: 0x5c6674, roughness: 0.92 })
  );
  ballast.rotation.x = Math.PI / 2;
  ballast.scale.set(1, 1, 0.34);
  ballast.position.y = 0.015;
  root.add(ballast);

  // 40 wooden railway sleepers
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x4e2d1a, roughness: 0.86 });
  const tieGeo = new THREE.BoxGeometry(0.24, 0.022, 0.055);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const tie = new THREE.Mesh(tieGeo, tieMat);
    tie.position.set(Math.cos(a) * trackRadius, 0.042, Math.sin(a) * trackRadius);
    tie.rotation.y = -a;
    root.add(tie);
  }

  // Twin gleaming brushed-brass rails
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6b85c,
    metalness: 0.92,
    roughness: 0.2,
  });
  for (const dr of [-0.072, 0.072]) {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(trackRadius + dr, 0.014, 8, 72), brassMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 0.062;
    root.add(rail);
  }

  // Centerpiece Victorian Winter Lantern Station
  const station = new THREE.Group();
  const stationWallMat = new THREE.MeshStandardMaterial({ color: 0x2b3e52, roughness: 0.65 });
  const trimGoldMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, metalness: 0.82, roughness: 0.28 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8b1e2d, roughness: 0.55 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.5 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    emissive: 0xffa62b,
    emissiveIntensity: 2.3,
    roughness: 0.2,
  });

  // Raised octagonal platform
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a25, roughness: 0.85 }));
  platform.position.y = 0.07;
  station.add(platform);

  // Station pavilion body
  const pavBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.56, 8), stationWallMat);
  pavBody.position.y = 0.4;
  pavBody.castShadow = true;
  station.add(pavBody);

  // 8 glowing arched station windows around octagon
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.03), warmGlowMat);
    pane.position.set(Math.sin(a) * 0.415, 0.42, Math.cos(a) * 0.415);
    pane.rotation.y = a;
    station.add(pane);
  }

  // Pagoda cupola roof + snow cap + golden clock spire
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 8), roofMat);
  roof.position.y = 0.88;
  roof.castShadow = true;
  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.22, 8), snowMat);
  roofSnow.position.y = 0.99;
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 8), trimGoldMat);
  cupola.position.y = 1.18;
  const cupolaGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 8), warmGlowMat);
  cupolaGlow.position.y = 1.18;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), trimGoldMat);
  spire.position.y = 1.46;
  station.add(roof, roofSnow, cupola, cupolaGlow, spire);

  // Warm central station light
  const stationLight = new THREE.PointLight(0xffb552, 2.5, 3.8, 1.7);
  stationLight.position.set(0, 0.95, 0);
  station.add(stationLight);

  // Station gifts & tiny luggage on platform
  const sg1 = createGiftParcel(0.13, 0.1, 0.11, 0xd62839, 0xffd166);
  sg1.position.set(0.45, 0.12, 0.22);
  const sg2 = createGiftParcel(0.11, 0.12, 0.11, 0x1e8449, 0xfff3c4);
  sg2.position.set(-0.46, 0.12, 0.18);
  station.add(sg1, sg2);

  root.add(station);

  // 4 Victorian platform lanterns + snow-capped winter pines inside & outside track
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lamp = createLampPost(0.84);
    lamp.position.set(Math.cos(a) * 0.82, 0.04, Math.sin(a) * 0.82);
    root.add(lamp);
  }

  const expressPines = [
    [0.0, 0.05, -0.78, 0.72],
    [1.68, 0.0, -0.45, 0.78],
    [-1.65, 0.0, -0.58, 0.82],
    [1.56, 0.0, 0.76, 0.64],
    [-1.58, 0.0, 0.72, 0.68],
    [0.12, 0.0, -1.72, 0.75],
  ];
  for (const [px, py, pz, sc] of expressPines) {
    const { tree } = createPineTree(sc, { decorated: px === 0, snowCap: true });
    tree.position.set(px, py, pz);
    root.add(tree);
  }

  /* ---- Articulated Steam Locomotive + 2 Glowing Carriages ---- */
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x171c26, metalness: 0.65, roughness: 0.28 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xa61c2e, metalness: 0.35, roughness: 0.36 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x165b45, metalness: 0.35, roughness: 0.38 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0xc92a3e, metalness: 0.55, roughness: 0.35 });

  function buildLocomotive() {
    const loco = new THREE.Group();
    // Chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.62), obsidianMat);
    chassis.position.y = 0.085;
    loco.add(chassis);
    // Boiler
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.42, 16), obsidianMat);
    boiler.rotation.x = Math.PI / 2;
    boiler.position.set(0, 0.2, 0.08);
    loco.add(boiler);
    // Brass boiler rings + steam dome
    for (const bz of [-0.04, 0.1, 0.23]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.009, 8, 18), brassMat);
      band.position.set(0, 0.2, bz);
      loco.add(band);
    }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), brassMat);
    dome.position.set(0, 0.31, 0.04);
    loco.add(dome);
    // Flared smokestack
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.032, 0.16, 12), obsidianMat);
    stack.position.set(0, 0.35, 0.2);
    const stackRim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 8, 14), brassMat);
    stackRim.rotation.x = Math.PI / 2;
    stackRim.position.set(0, 0.43, 0.2);
    loco.add(stack, stackRim);
    // Crimson cowcatcher
    const cow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 4), crimsonMat);
    cow.rotation.x = Math.PI / 2;
    cow.rotation.y = Math.PI / 4;
    cow.position.set(0, 0.075, 0.35);
    loco.add(cow);
    // Glowing brass headlamp
    const lampRing = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), brassMat);
    lampRing.rotation.x = Math.PI / 2;
    lampRing.position.set(0, 0.23, 0.305);
    const lampBulb = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), warmGlowMat);
    lampBulb.position.set(0, 0.23, 0.328);
    loco.add(lampRing, lampBulb);
    // Engineer cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.22), crimsonMat);
    cab.position.set(0, 0.24, -0.19);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.035, 0.26), brassMat);
    cabRoof.position.set(0, 0.39, -0.19);
    const cabWinL = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), warmGlowMat);
    cabWinL.position.set(0.128, 0.27, -0.19);
    cabWinL.rotation.y = Math.PI / 2;
    const cabWinR = cabWinL.clone();
    cabWinR.position.x = -0.128;
    cabWinR.rotation.y = -Math.PI / 2;
    loco.add(cab, cabRoof, cabWinL, cabWinR);
    // 6 Wheels
    for (const wz of [-0.2, 0.0, 0.19]) {
      for (const wx of [-0.125, 0.125]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 12), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.06, wz);
        loco.add(w);
      }
    }
    return loco;
  }

  function buildCarriage(bodyMat, hasRearLantern = false) {
    const car = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.055, 0.56), obsidianMat);
    base.position.y = 0.08;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.23, 0.52), bodyMat);
    body.position.y = 0.21;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.56, 12, 1, false, 0, Math.PI), obsidianMat);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.y = Math.PI / 2;
    roof.scale.set(1, 1, 0.55);
    roof.position.y = 0.325;
    const snowCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.5), snowMat);
    snowCap.position.y = 0.388;
    car.add(base, body, roof, snowCap);

    // 3 glowing passenger windows per side
    for (const wz of [-0.16, 0, 0.16]) {
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.11), warmGlowMat);
      wL.position.set(0.122, 0.23, wz);
      wL.rotation.y = Math.PI / 2;
      const wR = wL.clone();
      wR.position.x = -0.122;
      wR.rotation.y = -Math.PI / 2;
      car.add(wL, wR);
    }
    // Gold stripe trim
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.246, 0.02, 0.524), brassMat);
    stripe.position.y = 0.14;
    car.add(stripe);

    // 4 wheels
    for (const wz of [-0.18, 0.18]) {
      for (const wx of [-0.12, 0.12]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.024, 10), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.048, wz);
        car.add(w);
      }
    }
    if (hasRearLantern) {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshStandardMaterial({
        color: 0xff4d6d, emissive: 0xff2a55, emissiveIntensity: 2.2,
      }));
      tail.position.set(0, 0.2, -0.28);
      car.add(tail);
    }
    return car;
  }

  const loco = buildLocomotive();
  const car1 = buildCarriage(crimsonMat, false);
  const car2 = buildCarriage(emeraldMat, true);
  root.add(loco, car1, car2);

  // Animated locomotive steam puffs trailing from smokestack
  const steamPuffs = [];
  const steamGeo = new THREE.SphereGeometry(0.055, 10, 10);
  for (let i = 0; i < 9; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf0f6ff,
      transparent: true,
      opacity: 0.48,
      roughness: 1.0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(steamGeo, mat);
    root.add(m);
    steamPuffs.push({ mesh: m, idx: i });
  }

  const placeOnTrack = (obj, angle) => {
    obj.position.set(Math.cos(angle) * trackRadius, 0.068, Math.sin(angle) * trackRadius);
    // Face tangent direction of motion (increasing angle -> clockwise/ccw)
    obj.rotation.y = -angle;
  };

  return {
    root,
    update(t) {
      const speed = 0.56;
      const headAngle = t * speed;
      placeOnTrack(loco, headAngle);
      placeOnTrack(car1, headAngle - 0.54);
      placeOnTrack(car2, headAngle - 1.06);

      // Subtle chug bounce
      loco.position.y = 0.068 + Math.abs(Math.sin(t * 11.0)) * 0.008;

      // Trailing locomotive steam puffs
      for (const p of steamPuffs) {
        const life = (t * 0.9 + p.idx / steamPuffs.length) % 1.0;
        const puffAngle = headAngle + 0.14 - life * 0.55;
        p.mesh.position.set(
          Math.cos(puffAngle) * (trackRadius + Math.sin(life * 5) * 0.03),
          0.52 + life * 0.62,
          Math.sin(puffAngle) * (trackRadius + Math.cos(life * 5) * 0.03)
        );
        p.mesh.scale.setScalar(0.45 + life * 1.35);
        p.mesh.material.opacity = Math.sin(life * Math.PI) * 0.45;
      }
    },
  };
}

/* ============================================================================
 * WORLD 3: CRYSTAL AURORA SPIRE (with live Custom GLSL Borealis Ribbon!)
 * ========================================================================== */
function buildCrystalAuroraSpire() {
  const root = new THREE.Group();

  // Glacial snow & crystalline base
  const { group: terrain } = createSnowTerrain(2.02, (x, z, r) => {
    return r > 1.0 ? Math.sin(Math.atan2(z, x) * 5) * 0.045 : 0.04;
  });
  root.add(terrain);

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x101828,
    metalness: 0.78,
    roughness: 0.18,
  });
  const brushedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe6be68,
    metalness: 0.92,
    roughness: 0.22,
  });
  const crystalCyanMat = new THREE.MeshStandardMaterial({
    color: 0x72efdd,
    emissive: 0x1ad6b4,
    emissiveIntensity: 1.5,
    metalness: 0.4,
    roughness: 0.12,
  });
  const crystalVioletMat = new THREE.MeshStandardMaterial({
    color: 0xc77dff,
    emissive: 0x7b2cbf,
    emissiveIntensity: 1.35,
    metalness: 0.4,
    roughness: 0.15,
  });
  const warmGoldGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    emissive: 0xffb703,
    emissiveIntensity: 2.0,
    roughness: 0.18,
  });

  // Stepped astronomical compass dais
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.16, 0.1, 12), obsidianMat);
  dais1.position.y = 0.05;
  const daisRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.018, 8, 48), brushedGoldMat);
  daisRing1.rotation.x = Math.PI / 2;
  daisRing1.position.y = 0.105;
  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.12, 8), obsidianMat);
  dais2.position.y = 0.16;
  const daisRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.016, 8, 32), brushedGoldMat);
  daisRing2.rotation.x = Math.PI / 2;
  daisRing2.position.y = 0.225;
  root.add(dais1, daisRing1, dais2, daisRing2);

  // Faceted Obsidian & Gold Astronomical Observatory Tower
  const tower = new THREE.Group();
  const baseShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.85, 8), obsidianMat);
  baseShaft.position.y = 0.62;
  baseShaft.castShadow = true;
  tower.add(baseShaft);

  // 8 Vertical brushed-gold fluted buttress ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.9, 0.08), brushedGoldMat);
    rib.position.set(Math.sin(a) * 0.37, 0.62, Math.cos(a) * 0.37);
    rib.rotation.y = a;
    rib.rotation.x = -0.14;
    tower.add(rib);

    // Tall arched warm golden observatory windows
    if (i % 2 === 0) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.38, 0.03), warmGoldGlow);
      slit.position.set(Math.sin(a + Math.PI / 8) * 0.365, 0.64, Math.cos(a + Math.PI / 8) * 0.365);
      slit.rotation.y = a + Math.PI / 8;
      tower.add(slit);
    }
  }

  // Cantilevered Observatory Gallery + Crystal Prism Crown
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.12, 8), brushedGoldMat);
  gallery.position.y = 1.08;
  const upperChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.34, 8), obsidianMat);
  upperChamber.position.y = 1.3;
  const prismCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalCyanMat);
  prismCore.position.y = 1.68;
  prismCore.scale.set(0.85, 1.45, 0.85);
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.32, 6), brushedGoldMat);
  spireTip.position.y = 2.08;
  tower.add(gallery, upperChamber, prismCore, spireTip);

  const spireLight = new THREE.PointLight(0x48f5d2, 2.8, 4.2, 1.6);
  spireLight.position.set(0, 1.65, 0);
  tower.add(spireLight);
  root.add(tower);

  // Floating Concentric Rotating Armillary & Crystal Rings
  const ringPivot = new THREE.Group();
  ringPivot.position.set(0, 1.62, 0);

  const ring1 = new THREE.Group();
  const r1Mesh = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 10, 56), brushedGoldMat);
  ring1.add(r1Mesh);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), k % 2 === 0 ? crystalCyanMat : crystalVioletMat);
    gem.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
    ring1.add(gem);
  }
  ring1.rotation.x = 1.12;

  const ring2 = new THREE.Group();
  const r2Mesh = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.014, 10, 64), brushedGoldMat);
  ring2.add(r2Mesh);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), warmGoldGlow);
    orb.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
    ring2.add(orb);
  }
  ring2.rotation.x = -0.82;
  ring2.rotation.y = 0.45;

  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.015, 8, 48), crystalCyanMat);
  ring3.rotation.x = Math.PI / 2;

  ringPivot.add(ring1, ring2, ring3);
  root.add(ringPivot);

  // Surrounding Glowing Glacial Crystal Clusters
  const clusterAngles = [0.25, 1.35, 2.45, 3.65, 4.75, 5.65];
  clusterAngles.forEach((a, idx) => {
    const cluster = new THREE.Group();
    const r = 1.38 + (idx % 2) * 0.16;
    const mat = idx % 2 === 0 ? crystalCyanMat : crystalVioletMat;
    for (let s = 0; s < 3; s++) {
      const h = 0.28 + s * 0.16;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.075 - s * 0.012, h, 5), mat);
      shard.position.set((s - 1) * 0.08, h * 0.45, (s % 2) * 0.05);
      shard.rotation.z = (s - 1) * 0.22;
      cluster.add(shard);
    }
    cluster.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
    cluster.rotation.y = -a;
    root.add(cluster);
  });

  // Live Custom GLSL Northern Lights Aurora Ribbon Shader Overhead!
  const auroraUniforms = {
    uTime: { value: 0 },
  };
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: auroraUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(uv.x * 12.566 + uTime * 1.25) * 0.14 + cos(uv.x * 6.283 - uTime * 0.85) * 0.09;
        p.y += wave * (0.35 + uv.y * 0.65);
        p.z += sin(uv.x * 9.424 + uTime * 0.95) * 0.08;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float edgeFade = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
        float curtain = 0.45 + 0.55 * sin(vUv.x * 32.0 - uTime * 1.9 + sin(vUv.x * 11.0 + uTime));
        float fineStripes = 0.58 + 0.42 * sin(vUv.x * 84.0 + uTime * 2.4);

        vec3 emerald = vec3(0.04, 1.0, 0.68);
        vec3 cyan = vec3(0.1, 0.85, 1.0);
        vec3 violet = vec3(0.76, 0.28, 1.0);

        vec3 col = mix(emerald, cyan, smoothstep(0.18, 0.58, vUv.y));
        col = mix(col, violet, smoothstep(0.55, 0.94, vUv.y));

        float alpha = verticalFade * edgeFade * curtain * fineStripes * 0.92;
        gl_FragColor = vec4(col * 1.65, alpha);
      }
    `,
  });

  // Two sweeping curved ribbons arching inside the upper hemisphere of the snowglobe
  const makeRibbonGeo = (radius, height, arcStart, arcLen) => {
    const geo = new THREE.CylinderGeometry(radius * 0.92, radius, height, 64, 8, true, arcStart, arcLen);
    return geo;
  };
  const ribbon1 = new THREE.Mesh(makeRibbonGeo(1.52, 0.82, -Math.PI * 0.75, Math.PI * 1.45), auroraMat);
  ribbon1.position.y = 2.02;
  const ribbon2 = new THREE.Mesh(makeRibbonGeo(1.18, 0.68, Math.PI * 0.15, Math.PI * 1.3), auroraMat);
  ribbon2.position.y = 2.22;
  ribbon2.rotation.y = 1.2;
  root.add(ribbon1, ribbon2);

  return {
    root,
    update(t) {
      auroraUniforms.uTime.value = t;
      prismCore.rotation.y = t * 0.85;
      prismCore.position.y = 1.68 + Math.sin(t * 2.1) * 0.045;
      ring1.rotation.z = t * 0.65;
      ring1.rotation.y = Math.sin(t * 0.4) * 0.3;
      ring2.rotation.z = -t * 0.48;
      ring2.rotation.x = -0.82 + Math.cos(t * 0.5) * 0.18;
      ring3.rotation.z = t * 1.1;
      spireLight.intensity = 2.5 + Math.sin(t * 2.8) * 0.4;
    },
  };
}

/* ============================================================================
 * WORLD 4: GOLDEN CAROUSEL
 * ========================================================================== */
function buildGoldenCarousel() {
  const root = new THREE.Group();

  // Elegant snowy festive courtyard
  const { group: terrain } = createSnowTerrain(2.02);
  root.add(terrain);

  const mahoganyMat = new THREE.MeshStandardMaterial({ color: 0x4b1d1c, roughness: 0.42, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xebd075, metalness: 0.92, roughness: 0.18 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xa41623, roughness: 0.42, metalness: 0.18 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfbf5e6, roughness: 0.48, metalness: 0.06 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5cc,
    emissive: 0xffc145,
    emissiveIntensity: 2.3,
    roughness: 0.15,
  });

  // Stationary stepped mahogany & gold carousel base
  const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.44, 0.11, 24), mahoganyMat);
  baseStep1.position.y = 0.055;
  const baseTrim1 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.022, 8, 48), goldMat);
  baseTrim1.rotation.x = Math.PI / 2;
  baseTrim1.position.y = 0.11;
  root.add(baseStep1, baseTrim1);

  // Rotating Carousel Assembly
  const spinner = new THREE.Group();
  root.add(spinner);

  // Rotating wooden deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.26, 0.09, 24), ivoryMat);
  deck.position.y = 0.155;
  const deckGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.022, 8, 48), goldMat);
  deckGoldRim.rotation.x = Math.PI / 2;
  deckGoldRim.position.y = 0.2;
  spinner.add(deck, deckGoldRim);

  // Ornate center column with crimson/gold paneling
  const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.28, 8), crimsonMat);
  centerCol.position.y = 0.84;
  const colRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 8, 24), goldMat);
  colRingBot.rotation.x = Math.PI / 2;
  colRingBot.position.y = 0.24;
  const colRingMid = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.024, 8, 24), goldMat);
  colRingMid.rotation.x = Math.PI / 2;
  colRingMid.position.y = 0.84;
  const colRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.028, 8, 24), goldMat);
  colRingTop.rotation.x = Math.PI / 2;
  colRingTop.position.y = 1.44;
  spinner.add(centerCol, colRingBot, colRingMid, colRingTop);

  // Striped 12-panel Crimson & Ivory Conical Canopy via CanvasTexture
  const canopyCanvas = document.createElement('canvas');
  canopyCanvas.width = 512;
  canopyCanvas.height = 128;
  const cctx = canopyCanvas.getContext('2d');
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    cctx.fillStyle = i % 2 === 0 ? '#a41623' : '#fbf4e2';
    cctx.fillRect((i * 512) / stripes, 0, 512 / stripes + 1, 128);
    // Thin gold piping between stripes
    cctx.fillStyle = '#e6bd5c';
    cctx.fillRect((i * 512) / stripes, 0, 3, 128);
  }
  cctx.fillStyle = '#e6bd5c';
  cctx.fillRect(0, 112, 512, 16);
  const canopyTex = new THREE.CanvasTexture(canopyCanvas);
  canopyTex.colorSpace = THREE.SRGBColorSpace;
  canopyTex.wrapS = THREE.RepeatWrapping;

  const canopyMat = new THREE.MeshStandardMaterial({
    map: canopyTex,
    roughness: 0.42,
    metalness: 0.14,
  });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.64, 24), canopyMat);
  canopy.position.y = 1.84;
  canopy.castShadow = true;
  spinner.add(canopy);

  // Scalloped fascia drum + 16 glowing warm fairground bulbs
  const fascia = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.34, 0.14, 24), crimsonMat);
  fascia.position.y = 1.47;
  const fasciaGoldTop = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.022, 8, 48), goldMat);
  fasciaGoldTop.rotation.x = Math.PI / 2;
  fasciaGoldTop.position.y = 1.54;
  const fasciaGoldBot = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.02, 8, 48), goldMat);
  fasciaGoldBot.rotation.x = Math.PI / 2;
  fasciaGoldBot.position.y = 1.4;
  spinner.add(fascia, fasciaGoldTop, fasciaGoldBot);

  const bulbGeo = new THREE.SphereGeometry(0.032, 8, 8);
  for (let b = 0; b < 16; b++) {
    const a = (b / 16) * Math.PI * 2;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(Math.cos(a) * 1.36, 1.47, Math.sin(a) * 1.36);
    spinner.add(bulb);
  }

  // Tall golden spire finial on canopy peak
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), goldMat);
  finialOrb.position.y = 2.18;
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 10), goldMat);
  finialTip.position.y = 2.34;
  spinner.add(finialOrb, finialTip);

  // Warm interior chandelier light under canopy
  const canopyLight = new THREE.PointLight(0xffcb69, 2.8, 4.0, 1.6);
  canopyLight.position.set(0, 1.24, 0);
  spinner.add(canopyLight);

  // 6 Helical Brass Poles + 6 Sculpted Bobbing Golden Steeds / Reindeer
  const saddleColors = [0xa41623, 0x165b45, 0x1d4e89];
  const steeds = [];

  function buildGoldenSteed(saddleHex) {
    const steed = new THREE.Group();
    const saddleMat = new THREE.MeshStandardMaterial({ color: saddleHex, roughness: 0.45, metalness: 0.2 });

    // Sculpted torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.2, 6, 12), goldMat);
    torso.rotation.z = Math.PI / 2;
    steed.add(torso);
    // Saddle blanket
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.19), saddleMat);
    saddle.position.y = 0.035;
    steed.add(saddle);
    // Arched neck & head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.068, 0.19, 8), goldMat);
    neck.position.set(0.14, 0.11, 0);
    neck.rotation.z = -0.45;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.068), goldMat);
    head.position.set(0.21, 0.2, 0);
    head.rotation.z = -0.25;
    // Festive golden antlers / plume
    const antlerL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.1, 6), goldMat);
    antlerL.position.set(0.19, 0.27, 0.032);
    antlerL.rotation.x = 0.35;
    const antlerR = antlerL.clone();
    antlerR.position.z = -0.032;
    antlerR.rotation.x = -0.35;
    steed.add(neck, head, antlerL, antlerR);
    // Flowing tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.18, 6), ivoryMat);
    tail.position.set(-0.2, -0.02, 0);
    tail.rotation.z = 0.55;
    steed.add(tail);
    // 4 prancing legs
    const legGeo = new THREE.CylinderGeometry(0.02, 0.014, 0.22, 6);
    const legSpecs = [
      [0.11, -0.11, 0.045, 0.42],
      [0.11, -0.12, -0.045, -0.18],
      [-0.12, -0.12, 0.045, -0.35],
      [-0.12, -0.11, -0.045, 0.25],
    ];
    for (const [lx, ly, lz, rotZ] of legSpecs) {
      const leg = new THREE.Mesh(legGeo, goldMat);
      leg.position.set(lx, ly, lz);
      leg.rotation.z = rotZ;
      steed.add(leg);
    }
    return steed;
  }

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const r = 0.88;
    const px = Math.cos(angle) * r;
    const pz = Math.sin(angle) * r;

    // Brass pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.28, 8), goldMat);
    pole.position.set(px, 0.84, pz);
    spinner.add(pole);

    const steed = buildGoldenSteed(saddleColors[i % saddleColors.length]);
    steed.position.set(px, 0.68, pz);
    // Face tangent direction around the carousel
    steed.rotation.y = -angle + Math.PI / 2;
    spinner.add(steed);
    steeds.push({ mesh: steed, phase: (i / 6) * Math.PI * 2 });
  }

  // Surrounding festive courtyard lamps & miniature frosted pines
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.35;
    const lamp = createLampPost(0.86);
    lamp.position.set(Math.cos(a) * 1.66, 0.0, Math.sin(a) * 1.66);
    root.add(lamp);

    const { tree } = createPineTree(0.56, { decorated: false, snowCap: true });
    const ta = a + Math.PI / 4;
    tree.position.set(Math.cos(ta) * 1.68, 0.0, Math.sin(ta) * 1.68);
    root.add(tree);
  }

  // Wrapped holiday gifts near the base steps
  const cg1 = createGiftParcel(0.15, 0.12, 0.13, 0xa41623, 0xffd166);
  cg1.position.set(0.82, 0.01, 1.38);
  cg1.rotation.y = 0.5;
  const cg2 = createGiftParcel(0.13, 0.14, 0.13, 0x165b45, 0xfff3c4);
  cg2.position.set(-0.92, 0.01, 1.34);
  cg2.rotation.y = -0.3;
  root.add(cg1, cg2);

  return {
    root,
    update(t) {
      spinner.rotation.y = t * 0.46;
      for (const s of steeds) {
        const bob = Math.sin(t * 2.4 + s.phase);
        s.mesh.position.y = 0.68 + bob * 0.14;
        s.mesh.rotation.z = Math.cos(t * 2.4 + s.phase) * 0.055;
      }
      canopyLight.intensity = 2.65 + Math.sin(t * 3.4) * 0.22;
    },
  };
}

/**
 * Factory creating a complete miniature world with `{ root, update(t) }`.
 */
export function createHolidayWorld(worldId) {
  switch (worldId) {
    case 'express':
      return buildPolarExpress();
    case 'aurora':
      return buildCrystalAuroraSpire();
    case 'carousel':
      return buildGoldenCarousel();
    case 'chalet':
    default:
      return buildAlpineChalet();
  }
}
