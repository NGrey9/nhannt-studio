import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/three/RoundedBoxGeometry.js';
import { createHmiScreenTexture, createNameplateTexture } from '../materials.js';
import {
  tagShadow,
  markXRayShell,
  createBoltedFlange,
  createSanitaryPipe,
  createSightGlass,
  createButterflyValve,
  createPressureGauge,
  createElectricMotor,
  createHmiCabinet,
  createAnchorFoot,
  registerExplodable,
} from '../parts.js';

export function buildCF40Filtration(mats) {
  const root = new THREE.Group();
  root.name = 'HTS-CF40';
  const explodables = [];
  const hotspots = [];

  // =========================================================================
  // 1. MODULAR AISI-316L TUBULAR SKID CHASSIS & STRUCTURAL GANTRY
  // =========================================================================
  const skidGroup = new THREE.Group();
  const skidW = 3.24;
  const skidD = 1.28;
  const deckY = 0.24;

  // Perimeter tubular stainless frame beams
  const frontBeam = new THREE.Mesh(new RoundedBoxGeometry(skidW, 0.11, 0.11, 2, 0.012), mats.steelBrushed);
  frontBeam.position.set(0, deckY, skidD / 2 - 0.06);
  const backBeam = frontBeam.clone();
  backBeam.position.z = -skidD / 2 + 0.06;
  skidGroup.add(frontBeam, backBeam);

  [-skidW / 2 + 0.06, -0.55, 0.55, skidW / 2 - 0.06].forEach((xPos) => {
    const cross = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.11, skidD, 2, 0.012), mats.steelBrushed);
    cross.position.set(xPos, deckY, 0);
    skidGroup.add(cross);
  });

  // Anti-slip satin stainless deck plate + recessed HTS Burgundy structural skirts
  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(skidW - 0.14, 0.036, skidD - 0.14, 2, 0.008),
    mats.steelSatin
  );
  deck.position.set(0, deckY + 0.045, 0);
  skidGroup.add(deck);

  // HTS Enology Burgundy corner structural gusset rails
  [-1, 1].forEach((sx) => {
    const skirt = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.13, 0.03, 2, 0.006),
      mats.htsBurgundy
    );
    skirt.position.set(sx * (skidW / 2 - 0.28), deckY, skidD / 2 + 0.006);
    skidGroup.add(skirt);
  });

  // 4 Vibration-damping stainless leveling feet
  [
    [-skidW / 2 + 0.14, -skidD / 2 + 0.14],
    [skidW / 2 - 0.14, -skidD / 2 + 0.14],
    [-skidW / 2 + 0.14, skidD / 2 - 0.14],
    [skidW / 2 - 0.14, skidD / 2 - 0.14],
  ].forEach(([fx, fz]) => {
    const foot = createAnchorFoot(0.105, mats);
    foot.position.set(fx, 0, fz);
    skidGroup.add(foot);
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.14, 14), mats.steelMirror);
    riser.position.set(fx, 0.13, fz);
    skidGroup.add(riser);
  });

  // Vertical rear manifold support frame (2 stainless upright columns + HTS burgundy header bar)
  [-1.08, 0.92].forEach((ux) => {
    const upright = new THREE.Mesh(
      new RoundedBoxGeometry(0.085, 2.26, 0.085, 2, 0.01),
      mats.steelBrushed
    );
    upright.position.set(ux, deckY + 1.15, -0.34);
    skidGroup.add(upright);
  });

  const topCross = new THREE.Mesh(
    new RoundedBoxGeometry(2.14, 0.10, 0.09, 2, 0.012),
    mats.htsBurgundy
  );
  topCross.position.set(-0.08, deckY + 2.25, -0.34);
  skidGroup.add(topCross);

  const midCross = new THREE.Mesh(
    new RoundedBoxGeometry(2.08, 0.065, 0.065, 2, 0.008),
    mats.steelBrushed
  );
  midCross.position.set(-0.08, deckY + 1.24, -0.34);
  skidGroup.add(midCross);

  // Laser-etched nameplate on center front beam
  const npTex = createNameplateTexture('HTS-CF40', '4-MODULE CERAMIC · 40 HL/H · 0.2 μm');
  const nameplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshBasicMaterial({ map: npTex })
  );
  nameplate.position.set(-0.04, deckY + 0.01, skidD / 2 + 0.002);
  skidGroup.add(nameplate);

  root.add(tagShadow(skidGroup));

  // =========================================================================
  // 2. FOUR VERTICAL FLANGED CERAMIC MEMBRANE FILTER COLUMNS + CARTRIDGES
  // =========================================================================
  const colXs = [-0.88, -0.35, 0.18, 0.71];
  const colZ = -0.04;
  const colBaseY = deckY + 0.34;
  const colH = 1.62;
  const colR = 0.145;

  const housingsGroup = new THREE.Group();
  const cartridgesGroup = new THREE.Group();
  const topCipGroup = new THREE.Group();

  colXs.forEach((cx, idx) => {
    // --- A. Stationary Outer AISI-316L Pressure Housing (X-Ray Shell!) ---
    const colG = new THREE.Group();
    colG.position.set(cx, colBaseY, colZ);

    // Lower support tripod collar to deck
    const standPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.058, 0.30, 16),
      mats.steelBrushed
    );
    standPipe.position.y = -0.15;
    colG.add(standPipe);

    // Lower bolted flange
    const botFlange = createBoltedFlange({
      outerRadius: colR * 1.38,
      innerRadius: 0.04,
      thickness: 0.042,
      boltCount: 8,
      boltRadius: 0.012,
      matFlange: mats.steelMirror,
      matBolt: mats.anodizedDark,
      matGasket: mats.rubberEPDM,
    });
    botFlange.position.y = 0.02;
    colG.add(botFlange);

    // Main outer vertical stainless pressure vessel sleeve
    const vesselMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(colR, colR, colH, 32, 1, true),
      mats.steelBrushed
    );
    vesselMesh.material.side = THREE.DoubleSide;
    vesselMesh.position.y = colH / 2 + 0.02;
    markXRayShell(vesselMesh, mats, 24);
    colG.add(vesselMesh);

    // Upper bolted collar ring (fixed to vessel top)
    const topFlange = createBoltedFlange({
      outerRadius: colR * 1.38,
      innerRadius: colR * 0.88,
      thickness: 0.042,
      boltCount: 8,
      boltRadius: 0.012,
      matFlange: mats.steelMirror,
      matBolt: mats.anodizedDark,
    });
    topFlange.position.y = colH + 0.02;
    colG.add(topFlange);

    // Rear mounting clamp saddle tying column to gantry crossbeam
    const bracket = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.07, 0.28, 2, 0.008),
      mats.anodizedDark
    );
    bracket.position.set(0, colH * 0.56, -0.18);
    colG.add(bracket);

    // Front side permeate sight-glass tap showing clarified crystal-ruby wine!
    const tapSight = createSightGlass(0.028, 0.22, mats, mats.wineClarified);
    tapSight.position.set(0, colH * 0.72, colR + 0.055);
    colG.add(tapSight);

    // Short tee stub connecting tap to column
    const stub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.07, 12),
      mats.steelMirror
    );
    stub.rotation.x = Math.PI / 2;
    stub.position.set(0, colH * 0.72, colR + 0.022);
    colG.add(stub);

    housingsGroup.add(tagShadow(colG));

    // --- B. Internal Precision Alumina Ceramic Micro-Filtration Cartridge (Explodes UP!) ---
    const cart = new THREE.Group();
    cart.position.set(cx, colBaseY + 0.08, colZ);

    // Fluted off-white multi-channel ceramic monolith
    const monolith = new THREE.Mesh(
      new THREE.CylinderGeometry(colR * 0.72, colR * 0.72, colH - 0.16, 28),
      mats.ceramicFilter
    );
    monolith.position.y = (colH - 0.16) / 2;
    cart.add(monolith);

    // Glowing inner clarified wine core protruding gently at ends
    const coreWine = new THREE.Mesh(
      new THREE.CylinderGeometry(colR * 0.28, colR * 0.28, colH - 0.06, 16),
      mats.wineClarified
    );
    coreWine.position.y = (colH - 0.16) / 2;
    cart.add(coreWine);

    // Black EPDM Viton sealing O-rings & stainless retention end-caps
    [0.04, 0.48, 0.96, colH - 0.20].forEach((oy) => {
      const oring = new THREE.Mesh(
        new THREE.TorusGeometry(colR * 0.74, 0.014, 10, 24),
        mats.rubberEPDM
      );
      oring.rotation.x = Math.PI / 2;
      oring.position.y = oy;
      cart.add(oring);
    });

    const endCap = new THREE.Mesh(
      new THREE.CylinderGeometry(colR * 0.78, colR * 0.78, 0.045, 24),
      mats.htsBurgundy
    );
    endCap.position.y = colH - 0.14;
    cart.add(endCap);

    // Lifting bail handle on top of each cartridge
    const bail = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.008, 8, 18, Math.PI),
      mats.steelMirror
    );
    bail.position.y = colH - 0.11;
    cart.add(bail);

    cartridgesGroup.add(tagShadow(cart));

    // --- C. Top CIP Blind Flange Cap & Backflush Elbow (Part of Top CIP Header) ---
    const capFlange = createBoltedFlange({
      outerRadius: colR * 1.32,
      innerRadius: 0.0,
      thickness: 0.038,
      boltCount: 8,
      boltRadius: 0.011,
      matFlange: mats.steelMirror,
      matBolt: mats.brassMachined,
    });
    capFlange.position.set(cx, colBaseY + colH + 0.062, colZ);
    topCipGroup.add(capFlange);

    const riser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.24, 16),
      mats.steelMirror
    );
    riser.position.set(cx, colBaseY + colH + 0.18, colZ);
    topCipGroup.add(riser);

    // Individual copper/brass micro-vent valve on top of column 1 & 4
    if (idx === 0 || idx === 3) {
      const vent = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.024, 0.09, 12),
        mats.brassMachined
      );
      vent.position.set(cx, colBaseY + colH + 0.34, colZ);
      topCipGroup.add(vent);
    }
  });

  // Top CIP horizontal stainless header connecting all 4 risers
  const cipHeader = createSanitaryPipe(
    [
      [colXs[0] - 0.12, colBaseY + colH + 0.29, colZ],
      [colXs[1], colBaseY + colH + 0.29, colZ],
      [colXs[2], colBaseY + colH + 0.29, colZ],
      [colXs[3] + 0.14, colBaseY + colH + 0.29, colZ],
    ],
    0.044,
    mats,
    true
  );
  topCipGroup.add(cipHeader);

  // Top CIP differential pressure gauge
  const topGauge = createPressureGauge({
    scale: 0.92,
    label: 'TMP ΔP',
    unit: 'BAR',
    maxVal: 2.0,
    needleRatio: 0.42,
    mats,
  });
  topGauge.position.set(-0.08, colBaseY + colH + 0.44, colZ + 0.03);
  topCipGroup.add(topGauge);

  root.add(housingsGroup, cartridgesGroup, tagShadow(topCipGroup));

  // Explode cartridges cleanly upward out of housings, and top CIP manifold even higher!
  registerExplodable(explodables, cartridgesGroup, [0, 0.66, 0], new THREE.Vector3(colXs[1], colBaseY + colH, colZ), true);
  registerExplodable(explodables, topCipGroup, [0, 1.06, 0], new THREE.Vector3(colXs[2], colBaseY + colH + 0.10, colZ), false);
  // Add precision vertical laser guide tracks for columns 1 and 4 as well
  [colXs[0], colXs[3]].forEach((cx, i) => {
    const dummyGuide = new THREE.Object3D();
    root.add(dummyGuide);
    registerExplodable(explodables, dummyGuide, [0, 1.06, 0], new THREE.Vector3(cx, colBaseY + colH + 0.05, colZ), i === 0);
  });

  // Hotspot #1 Anchor: 4x Ceramic Micro-Filtration Modules
  const hsCartridge = new THREE.Object3D();
  hsCartridge.position.set(-0.35, colBaseY + colH * 0.72, colZ + 0.16);
  cartridgesGroup.add(hsCartridge);

  // Hotspot #4 Anchor: Top CIP Backflush Header
  const hsCip = new THREE.Object3D();
  hsCip.position.set(0.18, colBaseY + colH + 0.36, colZ + 0.08);
  topCipGroup.add(hsCip);

  // =========================================================================
  // 3. SANITARY CENTRIFUGAL FEED PUMP + FINNED ELECTRIC MOTOR (FRONT LEFT)
  // =========================================================================
  const motorBase = new THREE.Group();
  motorBase.position.set(-1.12, deckY + 0.30, 0.32);

  // Stainless pump pedestal riser
  const pumpPed = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.12, 0.34, 2, 0.01),
    mats.steelBrushed
  );
  pumpPed.position.set(-0.06, -0.18, 0);
  motorBase.add(pumpPed);

  // Finned washdown electric drive motor
  const feedMotor = createElectricMotor({ radius: 0.16, length: 0.42, mats, accentShroud: true });
  feedMotor.position.set(-0.14, 0, 0);
  motorBase.add(feedMotor);

  // Exposed stainless 6-blade sanitary open impeller (spins continuously!)
  const impellerPivot = new THREE.Group();
  impellerPivot.position.set(0.20, 0, 0);

  const impHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.056, 0.07, 16),
    mats.steelMirror
  );
  impHub.rotation.z = Math.PI / 2;
  impellerPivot.add(impHub);

  const impBackplate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.016, 28),
    mats.steelMirror
  );
  impBackplate.rotation.z = Math.PI / 2;
  impBackplate.position.x = -0.02;
  impellerPivot.add(impBackplate);

  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const vane = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.115, 0.016),
      mats.steelMirror
    );
    vane.position.set(0.01, Math.sin(a) * 0.085, Math.cos(a) * 0.085);
    vane.rotation.x = -a + 0.38;
    impellerPivot.add(vane);
  }
  motorBase.add(impellerPivot);
  root.add(tagShadow(motorBase));

  // Separable Sanitary Stainless Spiral Volute Housing (Slides Forward/Right in Explode!)
  const voluteGroup = new THREE.Group();
  voluteGroup.position.set(-1.12 + 0.24, deckY + 0.30, 0.32);

  const voluteDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.20, 0.12, 32),
    mats.steelMirror
  );
  voluteDrum.rotation.z = Math.PI / 2;
  markXRayShell(voluteDrum, mats, 24);
  voluteGroup.add(voluteDrum);

  // Clamped front suction port + 6 wing-nut clamp bolts
  const voluteFlange = createBoltedFlange({
    outerRadius: 0.215,
    innerRadius: 0.055,
    thickness: 0.032,
    boltCount: 6,
    boltRadius: 0.014,
    matFlange: mats.steelMirror,
    matBolt: mats.brassMachined,
  });
  voluteFlange.rotation.z = -Math.PI / 2;
  voluteFlange.position.x = 0.068;
  voluteGroup.add(voluteFlange);

  const suctionNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.16, 20),
    mats.steelMirror
  );
  suctionNozzle.rotation.z = Math.PI / 2;
  suctionNozzle.position.x = 0.14;
  voluteGroup.add(suctionNozzle);

  // Top tangential discharge outlet stub
  const dischargeNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.046, 0.22, 18),
    mats.steelMirror
  );
  dischargeNozzle.position.set(0, 0.22, 0);
  voluteGroup.add(dischargeNozzle);

  root.add(tagShadow(voluteGroup));
  registerExplodable(explodables, voluteGroup, [0.0, 0.0, 0.62], new THREE.Vector3(-0.88, deckY + 0.30, 0.32), true);

  // Hotspot #2 Anchor: Sanitary Centrifugal Feed Pump
  const hsPump = new THREE.Object3D();
  hsPump.position.set(0.05, 0.22, 0.16);
  voluteGroup.add(hsPump);

  // =========================================================================
  // 4. INTERCONNECTED SANITARY PIPING NETWORK + 3 PNEUMATIC ACTUATED VALVES
  // =========================================================================
  const valveRackGroup = new THREE.Group();

  // Lower feed distribution header linking pump discharge to all 4 column inlets
  const lowerHeader = createSanitaryPipe(
    [
      [-0.88, deckY + 0.56, 0.32],
      [-0.88, deckY + 0.56, 0.22],
      [-0.35, deckY + 0.56, 0.22],
      [0.18, deckY + 0.56, 0.22],
      [0.71, deckY + 0.56, 0.22],
    ],
    0.044,
    mats,
    true
  );
  valveRackGroup.add(lowerHeader);

  // Mid permeate collector manifold with inline borosilicate crystal-wine sight glass!
  const midHeader = createSanitaryPipe(
    [
      [-0.88, colBaseY + colH * 0.72, 0.28],
      [-0.25, colBaseY + colH * 0.72, 0.28],
      [0.35, colBaseY + colH * 0.72, 0.28],
      [0.86, colBaseY + colH * 0.72, 0.28],
      [0.86, deckY + 0.72, 0.38],
    ],
    0.036,
    mats,
    true
  );
  valveRackGroup.add(midHeader);

  // Hero front borosilicate permeate sight glass showing crystal-clarified ruby wine
  const heroSight = createSightGlass(0.056, 0.38, mats, mats.wineClarified);
  heroSight.rotation.z = Math.PI / 2;
  heroSight.position.set(-0.08, colBaseY + colH * 0.72, 0.28);
  valveRackGroup.add(heroSight);

  // 3 Pneumatic Actuated Sanitary Butterfly Valves with glowing green/cyan status LEDs
  const valveLeds = [];
  const valvePositions = [
    [-0.58, deckY + 0.56, 0.26],
    [0.02, deckY + 0.56, 0.26],
    [0.54, deckY + 0.56, 0.26],
  ];
  valvePositions.forEach(([vx, vy, vz]) => {
    const v = createButterflyValve({ radius: 0.046, mats, actuated: true, ledMat: mats.ledGreen });
    v.position.set(vx, vy, vz);
    v.rotation.y = -Math.PI / 2;
    v.traverse((c) => {
      if (c.userData.valveLed) valveLeds.push(c);
    });
    valveRackGroup.add(v);
  });

  // Inlet calibrated pressure gauge
  const inletGauge = createPressureGauge({
    scale: 0.88,
    label: 'INLET',
    unit: 'BAR',
    maxVal: 4.0,
    needleRatio: 0.58,
    mats,
  });
  inletGauge.position.set(-0.88, deckY + 0.78, 0.34);
  valveRackGroup.add(inletGauge);

  // Copper pneumatic air-supply manifold tube feeding the 3 valve actuators
  const airTube = createSanitaryPipe(
    [
      [-0.64, deckY + 0.42, 0.44],
      [0.02, deckY + 0.42, 0.44],
      [0.64, deckY + 0.42, 0.44],
    ],
    0.012,
    { ...mats, steelMirror: mats.copperPolished },
    false
  );
  valveRackGroup.add(airTube);

  root.add(tagShadow(valveRackGroup));
  registerExplodable(explodables, valveRackGroup, [0, 0, 0.76], new THREE.Vector3(0, deckY + 0.72, 0.24), false);

  // Hotspot #3 Anchor: Pneumatic Valve Rack & Sight Glass
  const hsValves = new THREE.Object3D();
  hsValves.position.set(-0.08, colBaseY + colH * 0.72 + 0.08, 0.34);
  valveRackGroup.add(hsValves);

  // =========================================================================
  // 5. INTEGRATED STAINLESS HMI PLC CONTROL BOX (RIGHT SIDE OF SKID)
  // =========================================================================
  const hmiGroup = new THREE.Group();
  hmiGroup.position.set(1.30, deckY + 1.18, 0.14);
  hmiGroup.rotation.y = -0.18;

  // Vertical stainless mounting column bolted to skid deck
  const hmiStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.052, 0.92, 16),
    mats.steelBrushed
  );
  hmiStand.position.set(0, -0.74, -0.02);
  hmiGroup.add(hmiStand);

  const hmiTex = createHmiScreenTexture('CF40', 'Cross-Flow Ceramic Micro-Filtration', [
    { label: 'TMP DELTA', value: '1.14 BAR' },
    { label: 'PERMEATE', value: '3,940 L/H' },
    { label: 'TURBIDITY', value: '0.18 NTU' },
    { label: 'PUMP RPM', value: '2,480 RPM' },
  ]);
  const hmiCab = createHmiCabinet({
    width: 0.52,
    height: 0.66,
    depth: 0.24,
    mats,
    screenTex: hmiTex,
    withBeacon: true,
  });
  hmiGroup.add(hmiCab);

  root.add(tagShadow(hmiGroup));
  registerExplodable(explodables, hmiGroup, [0.68, 0.08, 0.26], new THREE.Vector3(1.30, deckY + 1.18, 0.14), true);

  // Hotspot #5 Anchor: PLC Differential-Pressure Controller
  const hsHmi = new THREE.Object3D();
  hsHmi.position.set(0, 0.36, 0.16);
  hmiGroup.add(hsHmi);

  // =========================================================================
  // 6. ANIMATED RUBY-TO-CRYSTAL UPWARD FLOW PARTICLES IN ALL 4 COLUMNS
  // =========================================================================
  const perCol = 26;
  const totalParticles = perCol * colXs.length;
  const pGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const pMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xa81340,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });
  const flowInst = new THREE.InstancedMesh(pGeo, pMat, totalParticles);
  const pData = [];
  const dummy = new THREE.Object3D();
  const cRuby = new THREE.Color(0x9a0b34);
  const cCrystal = new THREE.Color(0xff5c8d);
  const cTmp = new THREE.Color();

  colXs.forEach((cx, ci) => {
    for (let i = 0; i < perCol; i++) {
      pData.push({
        colIdx: ci,
        cx,
        angle: (i / perCol) * Math.PI * 2 + ci * 1.1,
        radius: 0.03 + Math.random() * 0.075,
        phase: Math.random(),
        speed: 0.38 + Math.random() * 0.22,
      });
    }
  });
  root.add(flowInst);

  // =========================================================================
  // 7. HOTSPOT DEFINITIONS
  // =========================================================================
  hotspots.push(
    {
      id: 1,
      anchor: hsCartridge,
      title: '4× Ceramic Micro-Filtration Modules',
      tag: '0.20 μm TANGENTIAL ALUMINA',
      material: 'Sintered α-Al₂O₃ Monolith in AISI-316L Housing',
      spec: 'Zero-consumable cross-flow ceramic membranes achieve bottling-ready clarity (< 0.2 NTU) in a single pass with zero diatomaceous earth.',
      throughput: '3,600 – 4,500 L/h Continuous Wine Clarification',
      camPos: [-0.8, 2.55, 3.3],
      camTarget: [-0.12, 1.58, -0.04],
    },
    {
      id: 2,
      anchor: hsPump,
      title: 'Sanitary Centrifugal Feed Pump',
      tag: 'LOW-SHEAR VFD RECIRCULATION',
      material: 'Investment-Cast AISI-316L Open Impeller · SiC Seal',
      spec: 'High-efficiency gentle tangential velocity loop prevents thermal rise (< 0.8 °C) and preserves delicate aromatic esters.',
      throughput: '4.5 kW Inverter Drive · Quick-Release Tri-Clamp Volute',
      camPos: [-2.6, 1.25, 2.3],
      camTarget: [-0.95, 0.62, 0.38],
    },
    {
      id: 3,
      anchor: hsValves,
      title: 'Pneumatic Valve Rack & Sight Glass',
      tag: 'AUTOMATED PROCESS ROUTING',
      material: 'AISI-316L Sanitary Butterfly + Borosilicate 3.3 Tube',
      spec: 'Three PLC-actuated pneumatic valves with optical status LED rings orchestrate filtration, wine recovery, and nitrogen push-out.',
      throughput: '99.4% Wine Recovery · Zero Oxygen Pickup (< 0.05 mg/L)',
      camPos: [0.4, 1.65, 2.75],
      camTarget: [-0.05, 1.25, 0.32],
    },
    {
      id: 4,
      anchor: hsCip,
      title: 'Automated Top CIP Backflush Header',
      tag: 'PULSE-REVERSAL REGENERATION',
      material: 'Electropolished AISI-316L Orbital-Welded Manifold',
      spec: 'Periodic reverse permeate pulses dislodge fouling cake automatically, enabling 24-hour unattended filtration runs with full caustic/acid CIP.',
      throughput: 'Auto Backpulse Every 12 Min · 85 °C Thermal Sanitization',
      camPos: [1.4, 3.15, 2.95],
      camTarget: [0.0, 2.25, -0.04],
    },
    {
      id: 5,
      anchor: hsHmi,
      title: 'PLC Differential-Pressure Controller',
      tag: 'UNATTENDED NIGHT-SHIFT AUTONOMY',
      material: 'IP66 Brushed Stainless Cabinet · OPC-UA Gateway',
      spec: 'Real-time transmembrane pressure (TMP) closed-loop regulation with automatic shutdown, cellar alarm telemetry, and turbidity logging.',
      throughput: '480V 3-Phase UL-508A Panel · California Winery Certified',
      camPos: [3.1, 1.85, 2.6],
      camTarget: [1.28, 1.45, 0.14],
    }
  );

  // =========================================================================
  // 8. LIVE OPERATION ANIMATION TICK
  // =========================================================================
  let simTime = 0;

  function update(dt, isRunning, explodeAmt) {
    if (isRunning) {
      simTime += dt;
      // Spin open stainless centrifugal impeller & motor shaft
      impellerPivot.rotation.x += dt * 14.5;
      feedMotor.traverse((c) => {
        if (c.userData.spinAxis === 'x') c.rotation.x += dt * 14.5;
      });
    }

    // Pulse pneumatic valve status LEDs
    const ledGlow = isRunning ? 1.35 + Math.sin(simTime * 5.0) * 0.55 : 0.25;
    mats.ledGreen.emissiveIntensity = ledGlow;

    // Update rising ruby-to-crystal wine filtration particles inside all 4 columns
    const cartLift = explodeAmt * 0.66;
    for (let i = 0; i < totalParticles; i++) {
      const p = pData[i];
      if (isRunning) {
        p.phase = (p.phase + dt * p.speed) % 1;
      }
      const a = p.angle + simTime * 1.4;
      const y = colBaseY + 0.10 + p.phase * (colH - 0.18) + cartLift * 0.35;
      const r = p.radius * (1 - p.phase * 0.25);
      const s = isRunning ? 0.65 + Math.sin(p.phase * Math.PI) * 0.55 : 0.0001;

      dummy.position.set(p.cx + Math.cos(a) * r, y, colZ + Math.sin(a) * r);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      flowInst.setMatrixAt(i, dummy.matrix);

      cTmp.copy(cRuby).lerp(cCrystal, p.phase);
      flowInst.setColorAt(i, cTmp);
    }
    flowInst.instanceMatrix.needsUpdate = true;
    if (flowInst.instanceColor) flowInst.instanceColor.needsUpdate = true;
  }

  return {
    root,
    explodables,
    hotspots,
    update,
    meta: {
      index: 1,
      code: 'HTS-CF40',
      shortName: 'CF40 Filtration',
      name: 'HTS-CF40 Cross-Flow Filtration Skid',
      category: 'CERAMIC TANGENTIAL MICRO-FILTRATION · 40 HL/H',
      cameraPos: [4.25, 2.60, 4.95],
      cameraTarget: [0.0, 1.48, 0.04],
      telemetry: {
        phaseActive: 'FILTRATION · AUTO BACKFLUSH ACTIVE',
        phaseIdle: 'STANDBY · CIP READY',
        channels: [
          { key: 'tmp', label: 'TMP ΔP', unit: 'BAR', base: 1.14, amp: 0.14, idle: 0.0, decimals: 2 },
          { key: 'flow', label: 'PERMEATE', unit: 'L/H', base: 3940, amp: 210, idle: 0, decimals: 0 },
          { key: 'temp', label: 'WINE TEMP', unit: '°C', base: 14.8, amp: 0.25, idle: 15.6, decimals: 1 },
          { key: 'rpm', label: 'FEED PUMP', unit: 'RPM', base: 2480, amp: 95, idle: 0, decimals: 0 },
        ],
      },
    },
  };
}
