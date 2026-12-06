import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';
import { createGaugeFaceTexture } from './materials.js';

export function tagShadow(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

export function markXRayShell(mesh, mats, thresholdAngle = 24) {
  mesh.userData.xrayShell = true;
  mesh.userData.originalMaterial = mesh.material;

  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const edgesLine = new THREE.LineSegments(edgesGeo, mats.xrayEdgeLine);
  edgesLine.visible = false;
  edgesLine.userData.xrayEdges = true;
  mesh.add(edgesLine);
  return mesh;
}

export function createBoltedFlange({
  outerRadius = 0.22,
  innerRadius = 0.0,
  thickness = 0.036,
  boltCount = 8,
  boltRadius = 0.014,
  boltCircleRatio = 0.82,
  matFlange,
  matBolt,
  matGasket = null,
}) {
  const group = new THREE.Group();

  if (innerRadius > 0.001) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 36,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -thickness / 2, 0);
    const ring = new THREE.Mesh(geo, matFlange);
    group.add(ring);
  } else {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(outerRadius, outerRadius, thickness, 36),
      matFlange
    );
    group.add(disc);
  }

  if (matGasket) {
    const gasket = new THREE.Mesh(
      new THREE.TorusGeometry(outerRadius * 0.94, thickness * 0.16, 10, 32),
      matGasket
    );
    gasket.rotation.x = Math.PI / 2;
    gasket.position.y = -thickness * 0.48;
    group.add(gasket);
  }

  const bcr = outerRadius * boltCircleRatio;
  const headGeo = new THREE.CylinderGeometry(boltRadius, boltRadius, thickness * 0.45, 6);
  const washerGeo = new THREE.CylinderGeometry(boltRadius * 1.35, boltRadius * 1.35, thickness * 0.14, 12);

  for (let i = 0; i < boltCount; i++) {
    const a = (i / boltCount) * Math.PI * 2;
    const x = Math.cos(a) * bcr;
    const z = Math.sin(a) * bcr;

    const head = new THREE.Mesh(headGeo, matBolt);
    head.position.set(x, thickness * 0.65, z);
    group.add(head);

    const washer = new THREE.Mesh(washerGeo, matFlange);
    washer.position.set(x, thickness * 0.51, z);
    group.add(washer);
  }

  return tagShadow(group);
}

export function createTriClamp(radius, mats) {
  const g = new THREE.Group();
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.32, radius * 1.32, 0.042, 24),
    mats.steelMirror
  );
  const gasket = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.38, radius * 1.38, 0.012, 24),
    mats.rubberEPDM
  );
  const clampWing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, radius * 0.8, 10),
    mats.brassMachined
  );
  clampWing.rotation.z = Math.PI / 2;
  clampWing.position.set(radius * 1.48, 0, 0);
  g.add(ferrule, gasket, clampWing);
  return tagShadow(g);
}

export function createSanitaryPipe(points, radius, mats, addClamps = true) {
  const group = new THREE.Group();
  const vecs = points.map((p) => (p instanceof THREE.Vector3 ? p : new THREE.Vector3(...p)));
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.16);
  const tubularSegs = Math.max(24, vecs.length * 16);
  const tubeGeo = new THREE.TubeGeometry(curve, tubularSegs, radius, 18, false);
  const pipe = new THREE.Mesh(tubeGeo, mats.steelMirror);
  group.add(pipe);

  if (addClamps) {
    const tStops = [0.02, 0.98];
    if (vecs.length > 3) tStops.push(0.5);
    const up = new THREE.Vector3(0, 1, 0);
    tStops.forEach((t) => {
      const pos = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const clamp = createTriClamp(radius, mats);
      clamp.position.copy(pos);
      clamp.quaternion.setFromUnitVectors(up, tan);
      group.add(clamp);
    });
  }

  return tagShadow(group);
}

export function createSightGlass(radius, length, mats, wineMat) {
  const g = new THREE.Group();

  // Top & bottom stainless Tri-Clamp end collars
  const collarGeo = new THREE.CylinderGeometry(radius * 1.32, radius * 1.32, 0.04, 24);
  const topC = new THREE.Mesh(collarGeo, mats.steelMirror);
  topC.position.y = length / 2;
  const botC = new THREE.Mesh(collarGeo, mats.steelMirror);
  botC.position.y = -length / 2;
  g.add(topC, botC);

  // 4 stainless protection tie-rods around borosilicate tube
  const rodGeo = new THREE.CylinderGeometry(0.007, 0.007, length + 0.02, 8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rod = new THREE.Mesh(rodGeo, mats.steelBrushed);
    rod.position.set(Math.cos(a) * radius * 1.18, 0, Math.sin(a) * radius * 1.18);
    g.add(rod);
  }

  // Inner glowing wine column
  const fluid = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, length - 0.02, 20),
    wineMat || mats.wineFluid
  );
  fluid.userData.isFluid = true;
  g.add(fluid);

  // Outer borosilicate glass cylinder
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, length - 0.01, 24),
    mats.borosilicateGlass
  );
  g.add(glass);

  return tagShadow(g);
}

export function createButterflyValve({
  radius = 0.068,
  mats,
  actuated = false,
  ledMat = null,
}) {
  const g = new THREE.Group();

  // Machined wafer body + twin bolt flanges
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.48, radius * 1.48, radius * 0.9, 24),
    mats.steelMirror
  );
  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.54, radius * 1.54, radius * 0.25, 24),
    mats.rubberEPDM
  );
  g.add(body, seal);

  // Valve stem boss
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.34, radius * 0.38, radius * 1.2, 14),
    mats.steelBrushed
  );
  stem.rotation.z = -Math.PI / 2;
  stem.position.x = radius * 1.6;
  g.add(stem);

  if (actuated) {
    // Pneumatic stainless actuator cylinder + glowing status LED ring
    const act = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, radius * 2.4, 20),
      mats.steelBrushed
    );
    act.rotation.z = -Math.PI / 2;
    act.position.x = radius * 3.1;
    g.add(act);

    const endCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, radius * 0.28, 20),
      mats.anodizedDark
    );
    endCap.rotation.z = -Math.PI / 2;
    endCap.position.x = radius * 4.35;
    g.add(endCap);

    const ledRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.88, radius * 0.22, 12, 24),
      ledMat || mats.ledGreen
    );
    ledRing.rotation.y = Math.PI / 2;
    ledRing.position.x = radius * 4.52;
    ledRing.userData.valveLed = true;
    g.add(ledRing);
  } else {
    // Ergonomic HTS burgundy-tipped pull lever
    const lever = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, radius * 2.7, 12),
      mats.steelMirror
    );
    lever.position.set(radius * 2.15, radius * 1.15, 0);
    g.add(lever);

    const grip = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.25, radius * 0.95, 8, 12),
      mats.htsBurgundy
    );
    grip.position.set(radius * 2.15, radius * 2.4, 0);
    g.add(grip);
  }

  return tagShadow(g);
}

export function createPressureGauge({
  scale = 1,
  label = 'PRESS',
  unit = 'BAR',
  maxVal = 2.5,
  needleRatio = 0.62,
  mats,
}) {
  const g = new THREE.Group();
  const r = 0.082 * scale;

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015 * scale, 0.018 * scale, 0.095 * scale, 12),
    mats.brassMachined
  );
  stem.position.y = -r - 0.04 * scale;

  const hexNut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026 * scale, 0.026 * scale, 0.028 * scale, 6),
    mats.brassMachined
  );
  hexNut.position.y = -r - 0.018 * scale;

  const casing = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r * 0.97, 0.048 * scale, 28),
    mats.steelMirror
  );
  casing.rotation.x = Math.PI / 2;

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(r * 0.98, 0.01 * scale, 10, 28),
    mats.steelMirror
  );
  bezel.position.z = 0.023 * scale;

  const dialTex = createGaugeFaceTexture(label, unit, maxVal, needleRatio);
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(r * 0.93, 28),
    new THREE.MeshBasicMaterial({ map: dialTex })
  );
  dial.position.z = 0.0255 * scale;

  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(r * 0.95, 28),
    mats.borosilicateGlass
  );
  glass.position.z = 0.03 * scale;

  g.add(stem, hexNut, casing, bezel, dial, glass);
  return tagShadow(g);
}

export function createElectricMotor({ radius = 0.19, length = 0.44, mats, accentShroud = false }) {
  const g = new THREE.Group();

  // Main stator core (axis along X)
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, length, 24),
    mats.anodizedDark
  );
  core.rotation.z = Math.PI / 2;
  g.add(core);

  // 16 radial cooling fins
  const finGeo = new THREE.BoxGeometry(length * 0.78, 0.011, radius * 0.34);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, mats.anodizedDark);
    fin.position.set(0, Math.sin(a) * radius * 0.95, Math.cos(a) * radius * 0.95);
    fin.rotation.x = -a;
    g.add(fin);
  }

  // Rear fan cowl
  const cowl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.02, radius * 0.92, length * 0.28, 24),
    accentShroud ? mats.htsBurgundy : mats.castIron
  );
  cowl.rotation.z = Math.PI / 2;
  cowl.position.x = -length * 0.56;
  g.add(cowl);

  // Front drive flange & shaft
  const flange = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.08, radius * 1.08, 0.04, 24),
    mats.steelBrushed
  );
  flange.rotation.z = Math.PI / 2;
  flange.position.x = length * 0.52;
  g.add(flange);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, 0.16, 16),
    mats.steelMirror
  );
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = length * 0.62;
  shaft.userData.spinAxis = 'x';
  g.add(shaft);

  // Top electrical junction box
  const jbox = new THREE.Mesh(
    new RoundedBoxGeometry(length * 0.32, radius * 0.44, radius * 0.56, 3, 0.015),
    mats.castIron
  );
  jbox.position.set(length * 0.06, radius * 1.06, 0);
  g.add(jbox);

  // Brass cable gland
  const gland = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.06, 10),
    mats.brassMachined
  );
  gland.rotation.x = Math.PI / 2;
  gland.position.set(length * 0.06, radius * 1.06, radius * 0.34);
  g.add(gland);

  // Mounting feet
  const footGeo = new THREE.BoxGeometry(length * 0.68, 0.036, radius * 0.42);
  [-1, 1].forEach((s) => {
    const f = new THREE.Mesh(footGeo, mats.castIron);
    f.position.set(0, -radius * 1.02, s * radius * 0.62);
    g.add(f);
  });

  return tagShadow(g);
}

export function createHandwheel(radius = 0.11, mats) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.12, 12, 28),
    mats.htsBurgundy
  );
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.28, radius * 0.38, 16),
    mats.steelMirror
  );
  hub.rotation.x = Math.PI / 2;
  g.add(rim, hub);

  const spokeGeo = new THREE.CylinderGeometry(radius * 0.075, radius * 0.075, radius * 1.9, 10);
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(spokeGeo, mats.steelMirror);
    s.rotation.z = (i * Math.PI) / 3;
    g.add(s);
  }
  return tagShadow(g);
}

export function createHmiCabinet({
  width = 0.52,
  height = 0.64,
  depth = 0.24,
  mats,
  screenTex,
  withBeacon = true,
}) {
  const g = new THREE.Group();

  // Stainless NEMA-4X rounded enclosure
  const box = new THREE.Mesh(
    new RoundedBoxGeometry(width, height, depth, 4, 0.024),
    mats.steelBrushed
  );
  g.add(box);

  // Burgundy corporate trim strip across top
  const trim = new THREE.Mesh(
    new RoundedBoxGeometry(width - 0.04, 0.034, 0.02, 2, 0.005),
    mats.htsBurgundy
  );
  trim.position.set(0, height * 0.42, depth / 2 + 0.004);
  g.add(trim);

  // Dark anodized recessed touchscreen bezel
  const bezelW = width * 0.82;
  const bezelH = height * 0.50;
  const bezel = new THREE.Mesh(
    new RoundedBoxGeometry(bezelW, bezelH, 0.024, 3, 0.01),
    mats.anodizedDark
  );
  bezel.position.set(0, height * 0.09, depth / 2 + 0.004);
  g.add(bezel);

  // Glowing PLC SCADA display
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(bezelW * 0.91, bezelH * 0.87),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(0, height * 0.09, depth / 2 + 0.0175);
  g.add(screen);

  // Emergency Stop mushroom push-button on safety yellow collar
  const eStopBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.036, 0.018, 18),
    mats.safetyYellow
  );
  eStopBase.rotation.x = Math.PI / 2;
  eStopBase.position.set(width * 0.26, -height * 0.28, depth / 2 + 0.008);
  g.add(eStopBase);

  const eStopBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.019, 0.026, 18),
    mats.ledRed
  );
  eStopBtn.rotation.x = Math.PI / 2;
  eStopBtn.position.set(width * 0.26, -height * 0.28, depth / 2 + 0.026);
  g.add(eStopBtn);

  // Rotary main isolator switch & status pilot buttons
  const swBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.064, 0.014),
    mats.anodizedDark
  );
  swBase.position.set(-width * 0.25, -height * 0.28, depth / 2 + 0.006);
  const swHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.048, 0.022),
    mats.htsBurgundy
  );
  swHandle.position.set(-width * 0.25, -height * 0.28, depth / 2 + 0.02);
  swHandle.rotation.z = 0.45;
  g.add(swBase, swHandle);

  // Start / Stop illuminated pushbuttons
  const startBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16),
    mats.ledGreen
  );
  startBtn.rotation.x = Math.PI / 2;
  startBtn.position.set(-0.02, -height * 0.28, depth / 2 + 0.009);
  const pauseBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16),
    mats.ledAmber
  );
  pauseBtn.rotation.x = Math.PI / 2;
  pauseBtn.position.set(0.042, -height * 0.28, depth / 2 + 0.009);
  g.add(startBtn, pauseBtn);

  if (withBeacon) {
    // Top stainless stack-light beacon tower
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 0.16, 12),
      mats.steelMirror
    );
    pole.position.set(width * 0.30, height / 2 + 0.08, 0);
    g.add(pole);

    const segs = [mats.ledGreen, mats.ledAmber, mats.ledRed];
    segs.forEach((m, idx) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.046, 16), m);
      s.position.set(width * 0.30, height / 2 + 0.175 + idx * 0.048, 0);
      g.add(s);
    });

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.030, 0.018, 16),
      mats.anodizedDark
    );
    cap.position.set(width * 0.30, height / 2 + 0.32, 0);
    g.add(cap);
  }

  return tagShadow(g);
}

export function createAnchorFoot(radius = 0.11, mats) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.05, 0.024, 24),
    mats.steelBrushed
  );
  plate.position.y = 0.012;
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 0.98, 0.012, 24),
    mats.rubberEPDM
  );
  pad.position.y = 0.006;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.42, radius * 0.56, 0.055, 16),
    mats.anodizedDark
  );
  stem.position.y = 0.048;
  g.add(pad, plate, stem);

  const boltGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const b = new THREE.Mesh(boltGeo, mats.anodizedDark);
    b.position.set(Math.cos(a) * radius * 0.72, 0.032, Math.sin(a) * radius * 0.72);
    g.add(b);
  }
  return tagShadow(g);
}

export function createLaserGuidePair(anchorStart, anchorEnd, material) {
  const geo = new THREE.BufferGeometry().setFromPoints([
    anchorStart.clone(),
    anchorEnd.clone(),
  ]);
  const line = new THREE.Line(geo, material);
  line.computeLineDistances();
  return line;
}

export function registerExplodable(list, object, offsetVec, guideStartLocal = null, accent = false) {
  const basePos = object.position.clone();
  const baseRot = object.rotation.clone();
  const entry = {
    object,
    basePos,
    baseRot,
    offset: offsetVec instanceof THREE.Vector3 ? offsetVec.clone() : new THREE.Vector3(...offsetVec),
    guideStart: guideStartLocal ? guideStartLocal.clone() : basePos.clone(),
    accent,
    line: null,
  };
  list.push(entry);
  return entry;
}
