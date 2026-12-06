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
  createHandwheel,
  createAnchorFoot,
  registerExplodable,
} from '../parts.js';

export function buildTF120Tank(mats) {
  const root = new THREE.Group();
  root.name = 'HTS-TF120';
  const explodables = [];
  const hotspots = [];

  const tankR = 0.96;
  const botSumpY = 0.62;
  const cylBotY = 0.96;
  const cylTopY = 2.74;
  const domeTopY = 3.24;

  // =========================================================================
  // 1. FOUR HEAVY TUBULAR STAINLESS SUPPORT LEGS & ANCHOR PLATES
  // =========================================================================
  const legsGroup = new THREE.Group();
  const legR = 0.78;

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.cos(a) * legR;
    const lz = Math.sin(a) * legR;

    const foot = createAnchorFoot(0.13, mats);
    foot.position.set(lx, 0, lz);
    legsGroup.add(foot);

    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.072, 1.02, 20),
      mats.steelBrushed
    );
    leg.position.set(lx, 0.54, lz);
    legsGroup.add(leg);

    // HTS Burgundy structural gusset collar welding leg to conical bottom
    const gusset = new THREE.Mesh(
      new THREE.CylinderGeometry(0.108, 0.082, 0.16, 20),
      mats.htsBurgundy
    );
    gusset.position.set(lx, 0.96, lz);
    legsGroup.add(gusset);
  }

  // Structural tubular stainless cross-bracing ring linking the 4 legs
  const braceRing = new THREE.Mesh(
    new THREE.TorusGeometry(legR, 0.026, 12, 48),
    mats.steelBrushed
  );
  braceRing.rotation.x = Math.PI / 2;
  braceRing.position.y = 0.36;
  legsGroup.add(braceRing);

  root.add(tagShadow(legsGroup));

  // =========================================================================
  // 2. MAIN AISI-316L VINIFICATION VESSEL (CONICAL BOTTOM + CYLINDRICAL BODY)
  // =========================================================================
  const vesselGroup = new THREE.Group();

  // LatheGeometry profile for iconic conical-bottom & cylindrical Italian wine vessel
  const bodyPts = [
    new THREE.Vector2(0.09, botSumpY),
    new THREE.Vector2(0.16, botSumpY + 0.03),
    new THREE.Vector2(tankR, cylBotY),
    new THREE.Vector2(tankR, cylTopY),
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 48);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.steelBrushed);
  bodyMesh.material.side = THREE.DoubleSide;
  markXRayShell(bodyMesh, mats, 24);
  vesselGroup.add(bodyMesh);

  // Welded circumferential stiffening rings at transitions
  [cylBotY, 1.85, cylTopY].forEach((wy) => {
    const weldRing = new THREE.Mesh(
      new THREE.TorusGeometry(tankR + 0.012, 0.018, 10, 48),
      mats.steelMirror
    );
    weldRing.rotation.x = Math.PI / 2;
    weldRing.position.y = wy;
    markXRayShell(weldRing, mats, 30);
    vesselGroup.add(weldRing);
  });

  // HTS Enology Burgundy corporate identification band near top rim
  const idBand = new THREE.Mesh(
    new THREE.CylinderGeometry(tankR + 0.012, tankR + 0.012, 0.11, 48, 1, true),
    mats.htsBurgundy
  );
  idBand.position.y = cylTopY - 0.12;
  markXRayShell(idBand, mats, 30);
  vesselGroup.add(idBand);

  // Laser-etched nameplate mounted on lower front skirt
  const npTex = createNameplateTexture('HTS-TF120', 'CAP: 120 HL · DUAL GLYCOL · AISI-316L');
  const nameplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.155),
    new THREE.MeshBasicMaterial({ map: npTex })
  );
  nameplate.position.set(0.42, 1.15, tankR - 0.08);
  nameplate.rotation.y = 0.43;
  vesselGroup.add(nameplate);

  root.add(tagShadow(vesselGroup));

  // =========================================================================
  // 3. QUILTED DIMPLE GLYCOL COOLING JACKET BANDS (4 RADIAL PEELING QUADRANTS!)
  // =========================================================================
  const jacketGlowRings = [];
  const jacketQuadrants = [];

  for (let q = 0; q < 4; q++) {
    const startAngle = q * (Math.PI / 2) + Math.PI * 0.25;
    const midAngle = startAngle + Math.PI * 0.25;
    const qGroup = new THREE.Group();

    // Upper & Lower laser-welded pillow-plate quilted cooling jacket bands
    [1.46, 2.24].forEach((jy) => {
      const bandGeo = new THREE.CylinderGeometry(
        tankR + 0.032,
        tankR + 0.032,
        0.54,
        24,
        1,
        true,
        startAngle,
        Math.PI * 0.48
      );
      const bandMesh = new THREE.Mesh(bandGeo, mats.steelDimpled);
      bandMesh.material.side = THREE.DoubleSide;
      bandMesh.position.y = jy;
      markXRayShell(bandMesh, mats, 28);
      qGroup.add(bandMesh);

      // Cool-cyan thermal glycol indicator trim lines top & bottom of jacket
      [-0.275, 0.275].forEach((dy) => {
        const glowArc = new THREE.Mesh(
          new THREE.CylinderGeometry(
            tankR + 0.038,
            tankR + 0.038,
            0.022,
            24,
            1,
            true,
            startAngle,
            Math.PI * 0.48
          ),
          mats.glycolGlow
        );
        glowArc.material.side = THREE.DoubleSide;
        glowArc.position.y = jy + dy;
        jacketGlowRings.push(glowArc);
        qGroup.add(glowArc);
      });
    });

    root.add(tagShadow(qGroup));
    jacketQuadrants.push(qGroup);

    const outDir = new THREE.Vector3(Math.sin(midAngle), 0, Math.cos(midAngle)).multiplyScalar(0.68);
    registerExplodable(
      explodables,
      qGroup,
      outDir,
      new THREE.Vector3(Math.sin(midAngle) * tankR, 1.85, Math.cos(midAngle) * tankR),
      false
    );
  }

  // Hotspot #1 Anchor: Quilted Dimple Glycol Jackets (on front-right quadrant)
  const hsJacket = new THREE.Object3D();
  hsJacket.position.set(tankR * 0.88, 2.36, tankR * 0.56);
  jacketQuadrants[0].add(hsJacket);

  // =========================================================================
  // 4. CONICAL TOP DOME + SWING-BOLT MANWAY HATCH + P/V BREATHER VALVE
  // =========================================================================
  const topDomeGroup = new THREE.Group();

  // Iconic 35° Italian conical top roof
  const domePts = [
    new THREE.Vector2(tankR, cylTopY),
    new THREE.Vector2(0.32, domeTopY),
    new THREE.Vector2(0.30, domeTopY + 0.08),
  ];
  const domeGeo = new THREE.LatheGeometry(domePts, 48);
  const domeMesh = new THREE.Mesh(domeGeo, mats.steelBrushed);
  domeMesh.material.side = THREE.DoubleSide;
  markXRayShell(domeMesh, mats, 24);
  topDomeGroup.add(domeMesh);

  // Top manway stainless neck & bolted collar
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.31, 0.14, 32),
    mats.steelMirror
  );
  neck.position.y = domeTopY + 0.07;
  topDomeGroup.add(neck);

  // Hinged stainless manway dome lid
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.06, 32),
    mats.steelMirror
  );
  lid.position.y = domeTopY + 0.16;
  topDomeGroup.add(lid);

  // 4 Brass swing-bolt hand-tightening star knobs around manway
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.022, 0.085, 8),
      mats.brassMachined
    );
    knob.position.set(Math.cos(a) * 0.32, domeTopY + 0.16, Math.sin(a) * 0.32);
    topDomeGroup.add(knob);
  }

  // Polished copper & stainless Pressure/Vacuum safety breather valve offset on dome
  const pvPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.24, 16),
    mats.steelMirror
  );
  pvPipe.position.set(-0.46, domeTopY - 0.04, 0.26);
  const pvBell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.074, 0.13, 24),
    mats.copperPolished
  );
  pvBell.position.set(-0.46, domeTopY + 0.12, 0.26);
  topDomeGroup.add(pvPipe, pvBell);

  // Top perimeter stainless safety lifting lugs (2)
  [-0.78, 0.78].forEach((lx) => {
    const lug = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.016, 10, 18, Math.PI),
      mats.steelMirror
    );
    lug.position.set(lx, cylTopY + 0.08, 0);
    topDomeGroup.add(lug);
  });

  root.add(tagShadow(topDomeGroup));
  registerExplodable(explodables, topDomeGroup, [0, 0.96, 0], new THREE.Vector3(0, domeTopY, 0), true);

  // Hotspot #4 Anchor: Top Swing-Bolt Manway & P/V Valve
  const hsManway = new THREE.Object3D();
  hsManway.position.set(-0.22, domeTopY + 0.20, 0.24);
  topDomeGroup.add(hsManway);

  // =========================================================================
  // 5. INTERNAL HELICAL COOLING COIL + ROTATING 360° SPRAY-BALL IRRIGATOR + RUBY VORTEX
  // =========================================================================
  const internalGroup = new THREE.Group();

  // Multi-turn gleaming stainless helical heat-exchanger coil
  const helixPts = [];
  const turns = 7.5;
  const totalSteps = 160;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const a = t * turns * Math.PI * 2;
    const y = 1.18 + t * 1.42;
    const r = tankR * 0.72;
    helixPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixMesh = new THREE.Mesh(
    new THREE.TubeGeometry(helixCurve, 180, 0.026, 12, false),
    mats.steelMirror
  );
  internalGroup.add(helixMesh);

  // 3 Vertical stainless baffle bars stabilizing helical coil
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 1.54, 0.05),
      mats.steelBrushed
    );
    bar.position.set(Math.cos(a) * (tankR * 0.74), 1.88, Math.sin(a) * (tankR * 0.74));
    bar.rotation.y = -a;
    internalGroup.add(bar);
  }

  // Central pump-over riser pipe + rotating 360° slotted spray-ball irrigator head
  const riserPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.88, 16),
    mats.steelMirror
  );
  riserPipe.position.y = 2.66;
  internalGroup.add(riserPipe);

  const sprayBallPivot = new THREE.Group();
  sprayBallPivot.position.y = 2.22;

  const spraySphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.082, 24, 18),
    mats.copperPolished
  );
  sprayBallPivot.add(spraySphere);

  // Twin rotating jet spreader arms
  const jetBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.44, 12),
    mats.steelMirror
  );
  jetBar.rotation.z = Math.PI / 2;
  sprayBallPivot.add(jetBar);

  [-0.22, 0.22].forEach((jx) => {
    const nozzle = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.075, 12),
      mats.brassMachined
    );
    nozzle.position.set(jx, -0.02, 0);
    nozzle.rotation.z = jx > 0 ? 0.55 : -0.55;
    sprayBallPivot.add(nozzle);
  });

  internalGroup.add(sprayBallPivot);

  // Glowing translucent ruby wine body inside vessel (vividly visible in X-Ray mode!)
  const wineCore = new THREE.Mesh(
    new THREE.CylinderGeometry(tankR * 0.62, tankR * 0.58, 1.18, 32),
    mats.wineFluid
  );
  wineCore.position.y = 1.56;
  internalGroup.add(wineCore);

  // Swirling pomace cap ring floating atop fermentation must
  const capRing = new THREE.Mesh(
    new THREE.TorusGeometry(tankR * 0.46, 0.065, 12, 32),
    mats.htsBurgundyDark
  );
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 2.15;
  internalGroup.add(capRing);

  root.add(tagShadow(internalGroup));
  registerExplodable(explodables, internalGroup, [0, 0.46, 0], new THREE.Vector3(0, 2.0, 0), true);

  // Hotspot #2 Anchor: Internal Helical Coil & Spray-Ball
  const hsInternal = new THREE.Object3D();
  hsInternal.position.set(-0.22, 2.26, 0.24);
  internalGroup.add(hsInternal);

  // =========================================================================
  // 6. SIDE OVAL AUTOCLAVE POMACE DISCHARGE DOOR (FRONT)
  // =========================================================================
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0, 1.46, tankR + 0.02);

  // Elliptical stainless autoclave door frame & dished oval cover
  const doorFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.30, 0.09, 32),
    mats.steelBrushed
  );
  doorFrame.rotation.x = Math.PI / 2;
  doorFrame.scale.set(1.36, 1.0, 0.96);
  doorGroup.add(doorFrame);

  const doorCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.27, 0.05, 32),
    mats.steelMirror
  );
  doorCover.rotation.x = Math.PI / 2;
  doorCover.scale.set(1.32, 1.0, 0.92);
  doorCover.position.z = 0.045;
  doorGroup.add(doorCover);

  // Heavy cast swing hinge arm + vertical clamp bar + burgundy handwheel
  const hingeArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.055, 0.045, 2, 0.01),
    mats.steelBrushed
  );
  hingeArm.position.set(0.14, 0, 0.11);
  doorGroup.add(hingeArm);

  const wheel = createHandwheel(0.115, mats);
  wheel.position.set(0, 0, 0.16);
  doorGroup.add(wheel);

  root.add(tagShadow(doorGroup));
  registerExplodable(explodables, doorGroup, [0, 0, 0.84], new THREE.Vector3(0, 1.46, tankR), true);

  // Hotspot #3 Anchor: Oval Pomace Autoclave Door
  const hsDoor = new THREE.Object3D();
  hsDoor.position.set(0, 0.24, 0.22);
  doorGroup.add(hsDoor);

  // =========================================================================
  // 7. STAINLESS ACCESS LADDER (LEFT SIDE) + DUAL GLYCOL MANIFOLD & PLC BOX (RIGHT SIDE)
  // =========================================================================
  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(-tankR - 0.16, 0, 0.12);
  ladderGroup.rotation.y = -Math.PI / 2;

  [-0.17, 0.17].forEach((rx) => {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.95, 12),
      mats.steelMirror
    );
    rail.position.set(rx, 1.56, 0);
    ladderGroup.add(rail);

    // Stand-off brackets bolted to tank wall
    [0.95, 1.85, 2.65].forEach((by) => {
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.03, 0.18),
        mats.anodizedDark
      );
      stand.position.set(rx, by, -0.09);
      ladderGroup.add(stand);
    });
  });

  // 10 anti-slip stainless rungs
  for (let r = 0; r < 10; r++) {
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.34, 10),
      mats.steelBrushed
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.34 + r * 0.27, 0);
    ladderGroup.add(rung);
  }
  root.add(tagShadow(ladderGroup));

  // Right-side Dual Glycol Supply/Return Manifold + Digital Thermoregulation PLC Panel
  const glycolGroup = new THREE.Group();
  glycolGroup.position.set(tankR + 0.16, 0, 0.0);

  // Supply & Return vertical glycol risers
  const supplyPipe = createSanitaryPipe(
    [
      [0.08, 0.32, 0.12],
      [0.08, 1.46, 0.12],
      [0.08, 2.24, 0.12],
      [-0.14, 2.24, 0.12],
    ],
    0.028,
    mats,
    true
  );
  const returnPipe = createSanitaryPipe(
    [
      [0.08, 0.32, -0.12],
      [0.08, 1.46, -0.12],
      [-0.14, 1.46, -0.12],
    ],
    0.028,
    mats,
    true
  );
  glycolGroup.add(supplyPipe, returnPipe);

  // Compact wall-mounted Digital Thermoregulation PLC Display
  const thermoTex = createHmiScreenTexture('TF120', 'Dual-Zone Glycol Vinification Control', [
    { label: 'MUST TEMP', value: '14.5 °C' },
    { label: 'GLYCOL IN', value: '-4.2 °C' },
    { label: 'PUMP-OVER', value: '1,850 L/H' },
    { label: 'BRIX DROP', value: '14.2 °Bx' },
  ]);
  const thermoBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.42, 0.34, 3, 0.016),
    mats.steelBrushed
  );
  thermoBox.position.set(0.16, 1.62, 0.22);
  glycolGroup.add(thermoBox);

  const thermoScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.24),
    new THREE.MeshBasicMaterial({ map: thermoTex })
  );
  thermoScreen.rotation.y = Math.PI / 2;
  thermoScreen.position.set(0.235, 1.66, 0.22);
  glycolGroup.add(thermoScreen);

  // Analog bimetal temperature dial thermometer
  const tempGauge = createPressureGauge({
    scale: 0.92,
    label: 'MUST',
    unit: '°C',
    maxVal: 40,
    needleRatio: 0.38,
    mats,
  });
  tempGauge.position.set(0.06, 1.98, 0.28);
  tempGauge.rotation.y = 0.52;
  glycolGroup.add(tempGauge);

  root.add(tagShadow(glycolGroup));
  registerExplodable(explodables, glycolGroup, [0.58, 0, 0.18], new THREE.Vector3(tankR + 0.16, 1.62, 0), false);

  // =========================================================================
  // 8. BOTTOM TOTAL-DRAIN SUMP VALVE, RACKING OUTLET & BRASS TASTING COCK
  // =========================================================================
  const sumpGroup = new THREE.Group();
  sumpGroup.position.set(0, botSumpY, 0);

  const sumpFlange = createBoltedFlange({
    outerRadius: 0.16,
    innerRadius: 0.05,
    thickness: 0.036,
    boltCount: 6,
    matFlange: mats.steelMirror,
    matBolt: mats.anodizedDark,
  });
  sumpGroup.add(sumpFlange);

  // Total drain elbow coming forward cleanly under tank
  const drainPipe = createSanitaryPipe(
    [
      [0, 0, 0],
      [0, -0.26, 0],
      [0, -0.32, 0.22],
      [0, -0.32, 0.96],
    ],
    0.048,
    mats,
    true
  );
  sumpGroup.add(drainPipe);

  const drainValve = createButterflyValve({ radius: 0.052, mats, actuated: false });
  drainValve.position.set(0, -0.32, 0.84);
  drainValve.rotation.x = Math.PI / 2;
  sumpGroup.add(drainValve);

  // Inline sight glass on bottom racking line
  const sumpSight = createSightGlass(0.054, 0.24, mats, mats.wineFluid);
  sumpSight.rotation.x = Math.PI / 2;
  sumpSight.position.set(0, -0.32, 0.56);
  sumpGroup.add(sumpSight);

  // Polished brass/stainless wine tasting & sampling cock on front-left of conical skirt
  const sampleCock = new THREE.Group();
  sampleCock.position.set(-0.36, 0.42, 0.88);
  const cockStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12), mats.steelMirror);
  cockStem.rotation.x = Math.PI / 2;
  const cockSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.09, 10), mats.brassMachined);
  cockSpout.position.set(0, -0.04, 0.07);
  const cockTap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.016, 0.018), mats.htsBurgundy);
  cockTap.position.set(0, 0.036, 0.05);
  sampleCock.add(cockStem, cockSpout, cockTap);
  sumpGroup.add(sampleCock);

  root.add(tagShadow(sumpGroup));
  registerExplodable(explodables, sumpGroup, [0, -0.22, 0.56], new THREE.Vector3(0, botSumpY - 0.15, 0.2), false);

  // Hotspot #5 Anchor: Conical Sump & Racking Manifold
  const hsSump = new THREE.Object3D();
  hsSump.position.set(0.04, -0.26, 0.88);
  sumpGroup.add(hsSump);

  // =========================================================================
  // 9. ANIMATED SWIRLING RUBY FERMENTATION & SPRAY-BALL PUMP-OVER PARTICLES
  // =========================================================================
  const pCount = 88;
  const pGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const pInst = new THREE.InstancedMesh(pGeo, mats.wineClarified, pCount);
  const pData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < pCount; i++) {
    const isSpray = i < 36;
    pData.push({
      isSpray,
      angle: Math.random() * Math.PI * 2,
      phase: Math.random(),
      speed: isSpray ? 0.85 + Math.random() * 0.45 : 0.45 + Math.random() * 0.35,
      rBase: isSpray ? 0.08 : 0.18 + Math.random() * 0.42,
      yBase: 1.08 + Math.random() * 1.0,
    });
  }
  internalGroup.add(pInst);

  // =========================================================================
  // 10. HOTSPOT DEFINITIONS
  // =========================================================================
  hotspots.push(
    {
      id: 1,
      anchor: hsJacket,
      title: 'Quilted Dimple Glycol Jackets',
      tag: 'DUAL-ZONE LASER-WELDED PILLOW PLATE',
      material: 'AISI-316L Hydro-Formed Dimple Band (4.5 bar rated)',
      spec: 'Independent upper & lower glycol zones hold fermentation set-points within ±0.2 °C across warm Napa Valley harvest days.',
      throughput: '9.4 m² Heat-Exchange Surface · Automated Solenoid Modulation',
      camPos: [3.2, 2.45, 2.75],
      camTarget: [0.35, 2.05, 0.2],
    },
    {
      id: 2,
      anchor: hsInternal,
      title: 'Internal Helical Coil & Spray-Ball',
      tag: '360° AUTOMATED PUMP-OVER IRRIGATION',
      material: 'Electropolished AISI-316L Tube + Copper-Alloy Nozzle',
      spec: 'Rotating low-impact spray irrigator saturates the pomace cap evenly for gentle anthocyanin color extraction while internal coil stabilizes core heat.',
      throughput: '1,850 L/h Recirculation · Programmable Cap-Wetting Cycles',
      camPos: [2.45, 2.75, 2.9],
      camTarget: [0.0, 2.15, 0.0],
    },
    {
      id: 3,
      anchor: hsDoor,
      title: 'Oval Pomace Autoclave Door',
      tag: 'FLUSH SANITARY DISCHARGE HATCH',
      material: 'AISI-316L Cast Frame · EPDM Food-Grade Seal',
      spec: 'Inward/outward swing elliptical cellar door sits flush with inner vessel wall for clean pomace shoveling and rapid high-pressure washdown.',
      throughput: '420 × 530 mm Clear Aperture · Ergonomic Torque Handwheel',
      camPos: [1.55, 1.65, 3.1],
      camTarget: [0.0, 1.45, 0.85],
    },
    {
      id: 4,
      anchor: hsManway,
      title: 'Top Swing-Bolt Manway & P/V Valve',
      tag: 'CO₂ PRESSURE & VACUUM PROTECTION',
      material: 'AISI-316L Collar + Forged Brass Swing Knobs',
      spec: 'Conical 35° dome directs CO₂ cleanly to the calibrated copper/stainless pressure-vacuum breather while oversized Ø500 mm manway accelerates cellar access.',
      throughput: '±25 mbar Calibrated Relief · Inert Gas Sparging Port',
      camPos: [-2.15, 3.85, 2.85],
      camTarget: [-0.1, 3.1, 0.1],
    },
    {
      id: 5,
      anchor: hsSump,
      title: 'Conical Sump & Racking Manifold',
      tag: 'TOTAL-DRAIN SEDIMENT SEPARATION',
      material: 'AISI-316L DN65 Tri-Clamp + Brass Tasting Cock',
      spec: '22° sloped conical base concentrates lees cleanly below the racking port with inline borosilicate sight glass and sanitary tasting tap.',
      throughput: 'Zero Dead-Space CIP Drainage · Dual Racking / Total-Drain Valves',
      camPos: [1.85, 1.05, 2.95],
      camTarget: [0.0, 0.55, 0.5],
    }
  );

  // =========================================================================
  // 11. LIVE OPERATION ANIMATION TICK
  // =========================================================================
  let simTime = 0;

  function update(dt, isRunning) {
    if (isRunning) {
      simTime += dt;
      // Rotate internal 360° spray-ball irrigator smoothly
      sprayBallPivot.rotation.y += dt * 3.8;
      capRing.rotation.z += dt * 0.45;
    }

    // Pulse cool-cyan glycol jacket bands during active cooling
    mats.glycolGlow.emissiveIntensity = isRunning
      ? 0.72 + Math.sin(simTime * 2.8) * 0.36
      : 0.22;

    // Update spray-ball parabolic jets + swirling fermentation bubbles inside vessel
    for (let i = 0; i < pCount; i++) {
      const p = pData[i];
      if (isRunning) {
        p.phase = (p.phase + dt * p.speed) % 1;
      }
      if (p.isSpray) {
        const a = p.angle + simTime * 2.2;
        const r = 0.08 + p.phase * (tankR * 0.58);
        const y = 2.22 - p.phase * p.phase * 0.48;
        const s = isRunning ? 0.85 * Math.sin(p.phase * Math.PI) : 0.0001;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dummy.scale.setScalar(s);
      } else {
        const a = p.angle + simTime * 0.9;
        const y = 1.02 + ((p.yBase - 1.02 + p.phase * 1.12) % 1.14);
        const s = isRunning ? 0.55 + 0.35 * Math.sin(p.phase * Math.PI) : 0.0001;
        dummy.position.set(Math.cos(a) * p.rBase, y, Math.sin(a) * p.rBase);
        dummy.scale.setScalar(s);
      }
      dummy.updateMatrix();
      pInst.setMatrixAt(i, dummy.matrix);
    }
    pInst.instanceMatrix.needsUpdate = true;
  }

  return {
    root,
    explodables,
    hotspots,
    update,
    meta: {
      index: 2,
      code: 'HTS-TF120',
      shortName: 'TF120 Tank',
      name: 'HTS-TF120 Thermal Vinification Tank',
      category: 'THERMOREGULATED FERMENTATION · 120 HL',
      cameraPos: [4.75, 2.75, 5.55],
      cameraTarget: [0.0, 1.66, 0.0],
      telemetry: {
        phaseActive: 'FERMENTATION · GLYCOL COOLING',
        phaseIdle: 'THERMAL HOLD · CAP SETTLED',
        channels: [
          { key: 'glycol', label: 'GLYCOL LOOP', unit: 'BAR', base: 2.35, amp: 0.12, idle: 1.80, decimals: 2 },
          { key: 'flow', label: 'PUMP-OVER', unit: 'L/H', base: 1850, amp: 240, idle: 0, decimals: 0 },
          { key: 'temp', label: 'MUST CORE', unit: '°C', base: 14.5, amp: 0.22, idle: 14.5, decimals: 1 },
          { key: 'rpm', label: 'SPRAY-BALL', unit: 'RPM', base: 36.0, amp: 2.4, idle: 0.0, decimals: 1 },
        ],
      },
    },
  };
}
