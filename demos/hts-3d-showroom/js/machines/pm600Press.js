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

export function buildPM600Press(mats) {
  const root = new THREE.Group();
  root.name = 'HTS-PM600';
  const explodables = [];
  const hotspots = [];

  const drumY = 1.62;
  const drumR = 0.78;
  const drumLen = 2.74;

  // =========================================================================
  // 1. STRUCTURAL HTS BURGUNDY A-FRAME PEDESTALS & BASE CHASSIS
  // =========================================================================
  const frameGroup = new THREE.Group();
  frameGroup.name = 'ChassisFrame';

  // CNC-cut A-frame side pedestal profile (ExtrudeGeometry)
  function makeAFramePedestal(xPos, hasBlowerBay = false) {
    const ped = new THREE.Group();
    ped.position.set(xPos, 0, 0);

    const shape = new THREE.Shape();
    shape.moveTo(-0.88, 0.08);
    shape.lineTo(0.88, 0.08);
    shape.lineTo(0.66, 1.38);
    shape.lineTo(0.36, 1.72);
    shape.lineTo(-0.36, 1.72);
    shape.lineTo(-0.66, 1.38);
    shape.closePath();

    // Central weight-reduction inspection cutout
    const hole = new THREE.Path();
    hole.moveTo(-0.42, 0.34);
    hole.lineTo(0.42, 0.34);
    hole.lineTo(0.30, 0.96);
    hole.lineTo(-0.30, 0.96);
    hole.closePath();
    shape.holes.push(hole);

    const extGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    extGeo.rotateY(Math.PI / 2);
    extGeo.translate(-0.09, 0, 0);

    const body = new THREE.Mesh(extGeo, mats.htsBurgundy);
    ped.add(body);

    // Machined bearing pillow-block housing at drum centerline
    const pillow = new THREE.Mesh(
      new RoundedBoxGeometry(0.26, 0.44, 0.48, 3, 0.02),
      mats.anodizedDark
    );
    pillow.position.set(0, drumY, 0);
    ped.add(pillow);

    const bearingCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.20, 0.30, 28),
      mats.steelMirror
    );
    bearingCollar.rotation.z = Math.PI / 2;
    bearingCollar.position.set(0, drumY, 0);
    ped.add(bearingCollar);

    // Stainless top cap rail on pedestal
    const capBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.045, 0.78, 2, 0.008),
      mats.steelBrushed
    );
    capBar.position.set(0, 1.74, 0);
    ped.add(capBar);

    // Base structural foot skids + 4 bolted anchor feet
    const footBeam = new THREE.Mesh(
      new RoundedBoxGeometry(0.28, 0.09, 1.88, 2, 0.012),
      mats.htsBurgundyDark
    );
    footBeam.position.set(0, 0.11, 0);
    ped.add(footBeam);

    [-0.78, 0.78].forEach((zOff) => {
      const foot = createAnchorFoot(0.11, mats);
      foot.position.set(0, 0, zOff);
      ped.add(foot);
    });

    // If rear bay, add rotary air compressor / vacuum blower unit nestled cleanly in frame
    if (hasBlowerBay) {
      const blower = new THREE.Group();
      blower.position.set(-0.22, 0.56, 0);

      const housing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.32, 24),
        mats.castIron
      );
      housing.rotation.x = Math.PI / 2;
      blower.add(housing);

      const silencer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.42, 20),
        mats.steelBrushed
      );
      silencer.position.set(0, 0.26, 0.16);
      blower.add(silencer);

      const gauge = createPressureGauge({
        scale: 0.78,
        label: 'AIR',
        unit: 'BAR',
        maxVal: 3.0,
        needleRatio: 0.55,
        mats,
      });
      gauge.position.set(0.08, 0.38, 0.32);
      blower.add(gauge);

      ped.add(blower);
    }

    return tagShadow(ped);
  }

  frameGroup.add(makeAFramePedestal(-1.62, true));
  frameGroup.add(makeAFramePedestal(1.62, false));

  // Heavy twin longitudinal stainless tie-beams connecting front & rear A-frames
  [-0.74, 0.74].forEach((zPos) => {
    const beam = new THREE.Mesh(
      new RoundedBoxGeometry(3.36, 0.11, 0.12, 2, 0.01),
      mats.steelBrushed
    );
    beam.position.set(0, 0.22, zPos);
    frameGroup.add(beam);

    // Upper stainless safety guardrails cleanly clear of rotating drum doors
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.020, 0.020, 3.16, 14),
      mats.steelMirror
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.84, zPos * 1.24);
    frameGroup.add(rail);

    // Rail support stanchions
    [-1.1, 0, 1.1].forEach((xS) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.62, 12),
        mats.steelBrushed
      );
      post.position.set(xS, 0.53, zPos * 1.24);
      frameGroup.add(post);
    });
  });

  // Laser-etched HTS AISI-316L nameplate on front-facing longitudinal tie-beam
  const npTex = createNameplateTexture('HTS-PM600', 'CAP: 60 HL · MAX 2.2 BAR · 400V');
  const nameplate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshBasicMaterial({ map: npTex })
  );
  nameplate.position.set(0, 0.22, 0.805);
  frameGroup.add(nameplate);

  root.add(tagShadow(frameGroup));

  // =========================================================================
  // 2. ROTATING DRUM CORE ASSEMBLY (CENTERLINE + INTERNAL PNEUMATIC MEMBRANE)
  // =========================================================================
  const drumCenterPivot = new THREE.Group();
  drumCenterPivot.position.set(0, drumY, 0);
  root.add(drumCenterPivot);

  // Internal axial stainless shaft & must diffuser manifold (always at drum core)
  const coreGroup = new THREE.Group();
  const centralPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, drumLen + 0.72, 24),
    mats.steelMirror
  );
  centralPipe.rotation.z = Math.PI / 2;
  coreGroup.add(centralPipe);

  // Internal Food-Grade Pneumatic Inflatable Membrane Bladder (undulates during cycle!)
  const membraneGroup = new THREE.Group();
  membraneGroup.name = 'PneumaticMembrane';

  // Sculpted bulbous ribbed food-grade membrane along half-drum interior
  const memProfile = [];
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = (t - 0.5) * (drumLen - 0.28);
    const edgeFade = Math.sin(t * Math.PI);
    const rib = 1 + 0.045 * Math.sin(t * Math.PI * 12);
    const r = Math.max(0.12, Math.pow(edgeFade, 0.42) * (drumR * 0.80) * rib);
    memProfile.push(new THREE.Vector2(r, x));
  }
  const memGeo = new THREE.LatheGeometry(memProfile, 36);
  memGeo.rotateZ(-Math.PI / 2);
  const membraneMesh = new THREE.Mesh(memGeo, mats.membraneWhite);
  membraneGroup.add(membraneMesh);

  // Stainless clamping ribs holding membrane along drum axis
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const chan = new THREE.Mesh(
      new RoundedBoxGeometry(drumLen - 0.36, 0.055, 0.075, 2, 0.01),
      mats.steelMirror
    );
    chan.position.set(0, Math.sin(a) * (drumR * 0.82), Math.cos(a) * (drumR * 0.82));
    chan.rotation.x = -a;
    membraneGroup.add(chan);
  }

  // Glowing ruby grape must pool clinging inside lower half of drum interior
  const innerMustGeo = new THREE.CylinderGeometry(
    drumR * 0.72,
    drumR * 0.72,
    drumLen - 0.38,
    28,
    1,
    false,
    Math.PI * 1.15,
    Math.PI * 0.7
  );
  innerMustGeo.rotateZ(Math.PI / 2);
  const innerMust = new THREE.Mesh(innerMustGeo, mats.wineFluid);
  innerMust.position.y = -0.02;
  membraneGroup.add(innerMust);

  coreGroup.add(tagShadow(membraneGroup));
  drumCenterPivot.add(coreGroup);

  // Hotspot #2 Anchor: Internal Pneumatic Membrane
  const hsMembrane = new THREE.Object3D();
  hsMembrane.position.set(-0.35, 0.24, 0.52);
  membraneGroup.add(hsMembrane);

  // =========================================================================
  // 3. SEPARABLE UPPER & LOWER PERFORATED AISI-316L DRUM SHELLS (EXPLODABLE + X-RAY)
  // =========================================================================
  function buildDrumHalfShell(isUpper) {
    const shellGroup = new THREE.Group();
    const phiStart = isUpper ? 0 : Math.PI;
    const shellGeo = new THREE.CylinderGeometry(
      drumR,
      drumR,
      drumLen,
      44,
      1,
      true,
      phiStart,
      Math.PI
    );
    shellGeo.rotateZ(Math.PI / 2);

    const outerSkin = new THREE.Mesh(shellGeo, mats.steelPerforated);
    outerSkin.material.side = THREE.DoubleSide;
    markXRayShell(outerSkin, mats, 26);
    shellGroup.add(outerSkin);

    // Circumferential heavy AISI-316L reinforcement hoop ribs (exact YZ-plane half arcs)
    const hoopGeo = new THREE.TorusGeometry(drumR + 0.018, 0.022, 10, 32, Math.PI);
    hoopGeo.rotateY(Math.PI / 2);
    [-1.15, -0.58, 0, 0.58, 1.15].forEach((rx) => {
      const hoop = new THREE.Mesh(hoopGeo, mats.steelMirror);
      if (!isUpper) hoop.rotation.x = Math.PI;
      hoop.position.x = rx;
      markXRayShell(hoop, mats, 30);
      shellGroup.add(hoop);
    });

    // Welded end-head dished flanges (half-caps aligned cleanly to upper/lower shells)
    const flangeGeo = new THREE.TorusGeometry(drumR + 0.01, 0.036, 12, 32, Math.PI);
    flangeGeo.rotateY(Math.PI / 2);

    [-drumLen / 2, drumLen / 2].forEach((ex) => {
      const sign = ex > 0 ? 1 : -1;
      const flangeRim = new THREE.Mesh(flangeGeo, mats.steelBrushed);
      if (!isUpper) flangeRim.rotation.x = Math.PI;
      flangeRim.position.x = ex;
      shellGroup.add(flangeRim);

      // Conical dished drum end head
      const dishPhiStart = sign > 0 ? (isUpper ? Math.PI : 0) : (isUpper ? 0 : Math.PI);
      const dishGeo = new THREE.CylinderGeometry(
        0.22,
        drumR,
        0.22,
        36,
        1,
        false,
        dishPhiStart,
        Math.PI
      );
      dishGeo.rotateZ(sign > 0 ? -Math.PI / 2 : Math.PI / 2);
      const dish = new THREE.Mesh(dishGeo, mats.steelBrushed);
      dish.position.x = ex + sign * 0.11;
      markXRayShell(dish, mats, 25);
      shellGroup.add(dish);
    });

    return tagShadow(shellGroup);
  }

  const upperDrumShell = buildDrumHalfShell(true);
  const lowerDrumShell = buildDrumHalfShell(false);
  drumCenterPivot.add(upperDrumShell, lowerDrumShell);

  // Register upper and lower drum shells for clean vertical explosion!
  registerExplodable(explodables, upperDrumShell, [0, 0.72, 0], new THREE.Vector3(0, drumY + 0.25, 0), false);
  registerExplodable(explodables, lowerDrumShell, [0, -0.28, -0.24], new THREE.Vector3(0, drumY - 0.25, 0), false);

  // Hotspot #1 Anchor: Slotted AISI-316L Press Drum
  const hsDrum = new THREE.Object3D();
  hsDrum.position.set(0.55, drumR + 0.06, 0.22);
  upperDrumShell.add(hsDrum);

  // =========================================================================
  // 4. TWIN SLIDING INSPECTION / POMACE DISCHARGE DOORS (FRONT OF DRUM)
  // =========================================================================
  const doorsGroup = new THREE.Group();
  doorsGroup.name = 'SlidingDoors';

  [-0.58, 0.58].forEach((dx) => {
    const door = new THREE.Group();
    door.position.set(dx, 0.12, drumR + 0.035);

    // Curved stainless inspection hatch panel
    const panel = new THREE.Mesh(
      new RoundedBoxGeometry(0.92, 0.44, 0.045, 3, 0.012),
      mats.steelMirror
    );
    door.add(panel);

    // EPDM perimeter gasket frame
    const gasket = new THREE.Mesh(
      new RoundedBoxGeometry(0.95, 0.47, 0.02, 2, 0.01),
      mats.rubberEPDM
    );
    gasket.position.z = -0.022;
    door.add(gasket);

    // HTS Burgundy anodized door grab rail + pneumatic slide actuators
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.42, 12),
      mats.htsBurgundy
    );
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0, 0.052);
    door.add(handle);

    [-0.18, 0.18].forEach((hx) => {
      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10),
        mats.steelMirror
      );
      stand.rotation.x = Math.PI / 2;
      stand.position.set(hx, 0, 0.03);
      door.add(stand);
    });

    // Locking cam latches
    [-0.36, 0.36].forEach((lx) => {
      const latch = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.09, 0.04),
        mats.anodizedDark
      );
      latch.position.set(lx, 0.21, 0.02);
      door.add(latch);
    });

    doorsGroup.add(door);
  });

  // Precision parallel slide guide rails
  [-0.14, 0.38].forEach((ry) => {
    const guideRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 2.24, 14),
      mats.anodizedDark
    );
    guideRail.rotation.z = Math.PI / 2;
    guideRail.position.set(0, ry, drumR + 0.048);
    doorsGroup.add(guideRail);
  });

  drumCenterPivot.add(tagShadow(doorsGroup));
  registerExplodable(explodables, doorsGroup, [0, 0.08, 0.70], new THREE.Vector3(0, drumY + 0.12, drumR), true);

  // =========================================================================
  // 5. LOWER SLOPED STAINLESS JUICE COLLECTION PAN + DRAIN VALVE
  // =========================================================================
  const juicePanGroup = new THREE.Group();
  juicePanGroup.position.set(0, 0.56, 0);

  // Trapezoidal sloped stainless trough
  const panGeo = new THREE.CylinderGeometry(1.12, 0.86, 0.24, 4, 1);
  panGeo.rotateY(Math.PI / 4);
  panGeo.scale(1.56, 1, 0.82);
  const panMesh = new THREE.Mesh(panGeo, mats.steelBrushed);
  juicePanGroup.add(panMesh);

  // Top perforated splash lip
  const panRim = new THREE.Mesh(
    new RoundedBoxGeometry(2.58, 0.045, 1.38, 2, 0.01),
    mats.steelMirror
  );
  panRim.position.y = 0.12;
  juicePanGroup.add(panRim);

  // Glowing ruby juice pool inside trough!
  const juicePool = new THREE.Mesh(
    new THREE.BoxGeometry(2.38, 0.03, 1.18),
    mats.wineFluid
  );
  juicePool.position.y = 0.085;
  juicePanGroup.add(juicePool);

  // Bottom sump drain pipe + sanitary butterfly valve + sight glass
  const drainPipe = createSanitaryPipe(
    [
      [0, -0.11, 0],
      [0, -0.26, 0.16],
      [0, -0.26, 0.72],
    ],
    0.052,
    mats,
    true
  );
  juicePanGroup.add(drainPipe);

  const drainValve = createButterflyValve({ radius: 0.054, mats, actuated: false });
  drainValve.position.set(0, -0.26, 0.58);
  drainValve.rotation.x = Math.PI / 2;
  juicePanGroup.add(drainValve);

  root.add(tagShadow(juicePanGroup));
  registerExplodable(explodables, juicePanGroup, [0, -0.24, 0.52], new THREE.Vector3(0, 0.56, 0), false);

  // =========================================================================
  // 6. FRONT AXIAL MUST FEED MANIFOLD + BOROSILICATE SIGHT GLASS + PRESSURE GAUGE
  // =========================================================================
  const feedGroup = new THREE.Group();
  feedGroup.position.set(1.76, drumY, 0);

  // Heavy bolted rotary union flange
  const rotaryFlange = createBoltedFlange({
    outerRadius: 0.25,
    innerRadius: 0.08,
    thickness: 0.05,
    boltCount: 10,
    matFlange: mats.steelMirror,
    matBolt: mats.anodizedDark,
    matGasket: mats.rubberEPDM,
  });
  rotaryFlange.rotation.z = -Math.PI / 2;
  feedGroup.add(rotaryFlange);

  // Brass rotary swivel seal housing
  const swivel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.18, 24),
    mats.brassMachined
  );
  swivel.rotation.z = Math.PI / 2;
  swivel.position.x = 0.12;
  feedGroup.add(swivel);

  // Axial sanitary feed pipe dropping down to winery must hose connection
  const axialPipe = createSanitaryPipe(
    [
      [0.18, 0, 0],
      [0.38, 0, 0],
      [0.44, -0.14, 0],
      [0.44, -0.96, 0],
      [0.44, -1.14, 0.22],
    ],
    0.058,
    mats,
    true
  );
  feedGroup.add(axialPipe);

  // Inline borosilicate sight glass showing glowing ruby must flow!
  const sight = createSightGlass(0.068, 0.34, mats, mats.wineFluid);
  sight.position.set(0.44, -0.52, 0);
  feedGroup.add(sight);

  // Sanitary butterfly valve with HTS burgundy grip
  const feedValve = createButterflyValve({ radius: 0.064, mats, actuated: false });
  feedValve.position.set(0.44, -0.84, 0);
  feedGroup.add(feedValve);

  // Precision dial pressure gauge mounted atop feed elbow
  const pressGauge = createPressureGauge({
    scale: 1.05,
    label: 'DRUM',
    unit: 'BAR',
    maxVal: 2.5,
    needleRatio: 0.68,
    mats,
  });
  pressGauge.position.set(0.38, 0.22, 0.02);
  feedGroup.add(pressGauge);

  // Swept copper pneumatic pilot line connecting rotary union back into front pedestal
  const airCopper = createSanitaryPipe(
    [
      [0.14, -0.09, -0.04],
      [0.14, -0.32, -0.04],
      [0.02, -0.38, -0.04],
      [-0.12, -0.38, -0.04],
    ],
    0.014,
    { ...mats, steelMirror: mats.copperPolished },
    false
  );
  feedGroup.add(airCopper);

  root.add(tagShadow(feedGroup));
  registerExplodable(explodables, feedGroup, [0.64, 0, 0], new THREE.Vector3(1.76, drumY, 0), true);

  // Hotspot #3 Anchor: Axial Must Feed & Sight Glass
  const hsFeed = new THREE.Object3D();
  hsFeed.position.set(0.44, -0.45, 0.12);
  feedGroup.add(hsFeed);

  // =========================================================================
  // 7. REAR HELICAL DRIVE GEARBOX & FINNED ELECTRIC MOTOR
  // =========================================================================
  const driveGroup = new THREE.Group();
  driveGroup.position.set(-1.76, drumY, 0);

  const rearFlange = createBoltedFlange({
    outerRadius: 0.27,
    innerRadius: 0.09,
    thickness: 0.052,
    boltCount: 12,
    matFlange: mats.anodizedDark,
    matBolt: mats.steelMirror,
  });
  rearFlange.rotation.z = Math.PI / 2;
  driveGroup.add(rearFlange);

  // Heavy industrial helical reduction gearbox casing
  const gearCasing = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.56, 0.44, 3, 0.03),
    mats.castIron
  );
  gearCasing.position.set(-0.20, -0.10, 0);
  driveGroup.add(gearCasing);

  // Brass oil-level sight plug & breather cap
  const breather = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.022, 0.06, 12),
    mats.brassMachined
  );
  breather.position.set(-0.20, 0.20, 0);
  driveGroup.add(breather);

  // Finned industrial brake motor coupled to lower gearbox stage
  const motor = createElectricMotor({ radius: 0.17, length: 0.44, mats, accentShroud: true });
  motor.position.set(-0.56, -0.24, 0);
  driveGroup.add(motor);

  // Stainless torque-reaction arm
  const torqueArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.34, 0.07, 2, 0.01),
    mats.steelBrushed
  );
  torqueArm.position.set(-0.18, -0.48, 0);
  driveGroup.add(torqueArm);

  root.add(tagShadow(driveGroup));
  registerExplodable(explodables, driveGroup, [-0.68, 0, 0], new THREE.Vector3(-1.76, drumY, 0), false);

  // Hotspot #4 Anchor: Helical Drive Gearbox
  const hsDrive = new THREE.Object3D();
  hsDrive.position.set(-0.34, 0.14, 0.24);
  driveGroup.add(hsDrive);

  // =========================================================================
  // 8. ARTICULATED STAINLESS PLC TOUCHSCREEN CABINET
  // =========================================================================
  const hmiGroup = new THREE.Group();
  hmiGroup.position.set(1.66, 1.38, 1.06);
  hmiGroup.rotation.y = -0.34;

  // Articulated stainless mounting boom arm
  const boomArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.42, 16),
    mats.steelMirror
  );
  boomArm.rotation.x = Math.PI / 2;
  boomArm.position.set(-0.18, -0.14, -0.28);
  hmiGroup.add(boomArm);

  const hmiTex = createHmiScreenTexture('PM600', 'Pneumatic Pressing Cycle · Napa Reserve', [
    { label: 'PRESSURE', value: '1.82 BAR' },
    { label: 'MUST FLOW', value: '4,280 L/H' },
    { label: 'DRUM SPEED', value: '4.2 RPM' },
    { label: 'MUST TEMP', value: '12.4 °C' },
  ]);
  const cabinet = createHmiCabinet({
    width: 0.50,
    height: 0.62,
    depth: 0.22,
    mats,
    screenTex: hmiTex,
    withBeacon: true,
  });
  hmiGroup.add(cabinet);

  root.add(tagShadow(hmiGroup));
  registerExplodable(explodables, hmiGroup, [0.48, 0.16, 0.62], new THREE.Vector3(1.66, 1.38, 0.86), true);

  // Hotspot #5 Anchor: PLC Touchscreen Cabinet
  const hsHmi = new THREE.Object3D();
  hsHmi.position.set(0, 0.34, 0.14);
  hmiGroup.add(hsHmi);

  // =========================================================================
  // 9. ANIMATED RUBY MUST EXTRACTION PARTICLES (DRUM -> JUICE PAN)
  // =========================================================================
  const dropletCount = 72;
  const dropGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const dropInst = new THREE.InstancedMesh(dropGeo, mats.wineFluid, dropletCount);
  const dropData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < dropletCount; i++) {
    dropData.push({
      x: (Math.random() - 0.5) * 2.15,
      z: (Math.random() - 0.5) * 0.72,
      phase: Math.random(),
      speed: 0.65 + Math.random() * 0.55,
      scale: 0.7 + Math.random() * 0.65,
    });
  }
  root.add(dropInst);

  // =========================================================================
  // 10. HOTSPOT DEFINITIONS
  // =========================================================================
  hotspots.push(
    {
      id: 1,
      anchor: hsDrum,
      title: 'Slotted AISI-316L Press Drum',
      tag: 'STRUCTURAL CAGE · 60 HL',
      material: 'Mirror-Polished AISI-316L Stainless (Ra ≤ 0.6 μm)',
      spec: 'Laser-milled self-cleaning drainage channels with 0.8 mm anti-oxidation slots & twin pneumatic sliding discharge doors.',
      throughput: '12–16 Tons/Cycle (Whole Cluster) · 18–22 Tons (Destemmed)',
      camPos: [2.8, 2.75, 3.1],
      camTarget: [0.3, 1.75, 0.1],
    },
    {
      id: 2,
      anchor: hsMembrane,
      title: 'Food-Grade Pneumatic Membrane',
      tag: 'LOW-PRESSURE EXTRACTION',
      material: 'FDA / EU 1935/2004 Certified Reinforced Elastomer',
      spec: 'Progressive 0.1–2.2 bar low-shear inflation prevents seed crushing and phenolic bitterness for Napa/Sonoma reserve cuvées.',
      throughput: 'Up to 74% Free-Run + Gentle Press Yield · Zero Tannin Shear',
      camPos: [2.85, 3.15, 4.65],
      camTarget: [-0.08, 1.56, 0.04],
    },
    {
      id: 3,
      anchor: hsFeed,
      title: 'Axial Must Feed & Sight Glass',
      tag: 'INERT AXIAL FILLING',
      material: 'AISI-316L DN100 Sanitary + Borosilicate 3.3 Glass',
      spec: 'Closed axial rotary union enables nitrogen-blanketed filling, inline optical turbidity inspection, and 2.5 bar calibrated gauge.',
      throughput: '4,200 – 6,500 L/h Gravity & Must-Pump Fill Rate',
      camPos: [3.85, 1.75, 2.25],
      camTarget: [2.05, 1.32, 0.05],
    },
    {
      id: 4,
      anchor: hsDrive,
      title: 'Helical Drive & Vacuum Blower',
      tag: 'INVERTER TORQUE DRIVE',
      material: 'Hardened Helical Steel Gearset · IP66 Washdown Motor',
      spec: 'Variable-frequency direct drum rotation (0.5–8 RPM) paired with integrated oil-free rotary vane blower for rapid deflation & cake crumbling.',
      throughput: '7.5 kW IE4 High-Efficiency · 480V 60Hz California Grid Ready',
      camPos: [-3.9, 2.0, 2.55],
      camTarget: [-2.0, 1.45, 0.0],
    },
    {
      id: 5,
      anchor: hsHmi,
      title: 'HTS Touch PLC & IoT Telemetry',
      tag: 'PHASE 2 SCADA / OPC-UA READY',
      material: 'NEMA-4X Stainless Cabinet · 12" Capacitive Glass',
      spec: '24 programmable pressing curves with automated drainage-rate feedback, remote iPad/cellar monitoring, and full harvest batch logging.',
      throughput: 'Modbus TCP / OPC-UA Telemetry · Offline & Cloud Sync',
      camPos: [3.2, 2.05, 3.35],
      camTarget: [1.65, 1.4, 0.95],
    }
  );

  // =========================================================================
  // 11. LIVE OPERATION ANIMATION TICK
  // =========================================================================
  let simTime = 0;

  function update(dt, isRunning, explodeAmt) {
    if (isRunning) {
      simTime += dt;
    }

    // Smooth drum rotation when assembled (dampen rotation gracefully as shell explodes for clean inspection!)
    const rotBlend = 1 - Math.min(1, explodeAmt * 1.6);
    if (isRunning) {
      drumCenterPivot.rotation.x += dt * 0.42 * rotBlend;
      // Gently breathe / inflate internal pneumatic membrane during pressing cycle
      const breath = 1 + Math.sin(simTime * 2.1) * 0.055;
      membraneMesh.scale.set(1, breath, breath);
      // Spin drive motor shaft
      driveGroup.traverse((c) => {
        if (c.userData.spinAxis === 'x') c.rotation.x += dt * 11;
      });
    } else {
      // Smoothly return pivot near upright when paused & exploded so top shell lifts cleanly
      if (explodeAmt > 0.05) {
        drumCenterPivot.rotation.x *= Math.max(0, 1 - dt * 5);
      }
    }

    if (explodeAmt > 0.12) {
      // Keep drum upright during exploded inspection so upper/lower shells split vertically
      drumCenterPivot.rotation.x = THREE.MathUtils.lerp(drumCenterPivot.rotation.x, 0, Math.min(1, dt * 6));
    }

    // Update falling ruby must droplets cascading from drum into lower stainless juice trough
    for (let i = 0; i < dropletCount; i++) {
      const d = dropData[i];
      if (isRunning) {
        d.phase = (d.phase + dt * d.speed) % 1;
      }
      const startY = drumY - drumR * 0.84;
      const endY = 0.65 - explodeAmt * 0.22;
      const y = THREE.MathUtils.lerp(startY, endY, d.phase * d.phase);
      const s = isRunning ? d.scale * Math.sin(d.phase * Math.PI) : 0.0001;
      dummy.position.set(d.x, y, d.z);
      dummy.scale.set(s * 0.75, s * 1.45, s * 0.75);
      dummy.updateMatrix();
      dropInst.setMatrixAt(i, dummy.matrix);
    }
    dropInst.instanceMatrix.needsUpdate = true;

    // Pulse juice & fluid emissive subtly when active
    mats.wineFluid.emissiveIntensity = isRunning
      ? 0.68 + Math.sin(simTime * 3.4) * 0.14
      : 0.42;
  }

  return {
    root,
    explodables,
    hotspots,
    update,
    meta: {
      index: 0,
      code: 'HTS-PM600',
      shortName: 'PM600 Press',
      name: 'HTS-PM600 Pneumatic Membrane Press',
      category: 'GENTLE EXTRACTION · 60 HL CLOSED/SLOTTED CAGE',
      cameraPos: [4.35, 2.55, 4.85],
      cameraTarget: [0.05, 1.32, 0.06],
      telemetry: {
        phaseActive: 'STAGE 03 · PROGRESSIVE PRESSING',
        phaseIdle: 'STANDBY · INTERLOCK SAFE',
        channels: [
          { key: 'press', label: 'MEMBRANE', unit: 'BAR', base: 1.82, amp: 0.24, idle: 0.02, decimals: 2 },
          { key: 'flow', label: 'MUST YIELD', unit: 'L/H', base: 4280, amp: 460, idle: 0, decimals: 0 },
          { key: 'temp', label: 'MUST TEMP', unit: '°C', base: 12.4, amp: 0.35, idle: 14.1, decimals: 1 },
          { key: 'rpm', label: 'DRUM ROT', unit: 'RPM', base: 4.2, amp: 0.6, idle: 0.0, decimals: 1 },
        ],
      },
    },
  };
}
