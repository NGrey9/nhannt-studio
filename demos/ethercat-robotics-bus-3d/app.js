// ============================================================================
// EtherBus 3D — Modular Robotics EtherCAT Hardware Stack Configurator
// Self-contained ES Module (Three.js r170 PBR + Interactive Canvas 2D Fallback)
// NhanNT Studio
// ============================================================================

const MAX_STACK_NODES = 14;
const ETHERCAT_LINK_MBPS = 100;
const ECAT_WIRE_OVERHEAD_BYTES = 40; // 7B preamble + 1B SFD + 14B Eth hdr + 2B ECAT hdr + 4B FCS + 12B IFG
const ECAT_MAX_PAYLOAD_BYTES = 1498; // 1,500B Ethernet MTU - 2B EtherCAT header
const ECAT_MIN_WIRE_FRAME_BYTES = 84; // 40B wire overhead + 44B min ECAT payload (= 46B min Eth payload)
const ECAT_DC_SYNC_FRAME_BYTES = 84; // Distributed Clock ARMW sync frame
const ECAT_COE_MAILBOX_BYTES = 128; // Shared acyclic CoE mailbox slot per cycle
const LIFEPO4_PACK_WH = 480; // 48V * 10Ah
const LIFEPO4_USABLE_FACTOR = 0.85 * 0.92; // 85% DoD * 92% DC-DC efficiency = 375.36 Wh usable

// ============================================================================
// 1. DETERMINISTIC HARDWARE MODULE CATALOG
// ============================================================================

const MODULE_CATALOG = {
  compute: {
    type: 'compute',
    name: 'Edge Compute / EtherCAT Master Carrier',
    shortName: 'EtherCAT Master',
    badge: 'MASTER',
    sku: 'EB-MCU-100',
    category: 'Master / Compute',
    accentHex: '#3B82F6',
    accent3D: 0x3b82f6,
    body3D: 0xc2ccd8,
    massG: 110,
    contW: 15.0,
    peakW: 24.0,
    ratedOutputW: 0,
    batteryWh: 0,
    txPdoBytes: 32,
    rxPdoBytes: 32,
    size3D: { w: 1.04, h: 0.96, d: 0.94 },
    summary: '100 Mbps deterministic PDO ring · 110g · 15W',
    description:
      'Real-time MCU/FPGA EtherCAT Master Carrier with IEEE 1588 Distributed Clock grandmaster, dual-port 100BASE-TX hardware MAC, and deterministic 1–4 kHz PDO ring scheduler.',
    pinout: [
      { pin: 'J1 · ECAT OUT', signal: '100BASE-TX TX± / RX±', note: 'Downstream daisy-chain' },
      { pin: 'J2 · ECAT RET', signal: '100BASE-TX Ring Return', note: 'Redundant full-duplex RX' },
      { pin: 'J3 · 48V AUX', signal: '48V_IN / GND_ISO', note: 'Isolated buck 15W nom' },
      { pin: 'J4 · USB-C', signal: 'Host Telemetry / SWD', note: 'Live SDK bridge' },
      { pin: 'J5 · SYNC0', signal: 'LVDS DC Pulse Out', note: 'Sub-µs hardware trigger' },
    ],
    pdos: [
      { index: '0x1A00', dir: 'TxPDO', width: '16 B', field: 'masterCycleNs, wkcActual, linkMask' },
      { index: '0x1A01', dir: 'TxPDO', width: '16 B', field: 'dcJitterNs, cpuLoadPct, tempC' },
      { index: '0x1600', dir: 'RxPDO', width: '32 B', field: 'globalStateCmd, syncPeriodUs, estopLatch' },
    ],
  },

  pdu: {
    type: 'pdu',
    name: '48V Power Distribution Module',
    shortName: '48V Power Dist',
    badge: '48V PDU',
    sku: 'EB-PDU-480',
    category: 'Power Distribution',
    accentHex: '#F59E0B',
    accent3D: 0xf59e0b,
    body3D: 0xbec7d2,
    massG: 168,
    contW: 3.8,
    peakW: 5.0,
    ratedOutputW: 480,
    batteryWh: 0,
    txPdoBytes: 12,
    rxPdoBytes: 4,
    size3D: { w: 0.88, h: 0.96, d: 0.92 },
    variants: {
      '240W': {
        sku: 'EB-PDU-240',
        label: '240W Rail',
        ratedOutputW: 240,
        massG: 135,
        contW: 2.4,
        peakW: 3.2,
        width3D: 0.74,
      },
      '480W': {
        sku: 'EB-PDU-480',
        label: '480W Rail',
        ratedOutputW: 480,
        massG: 168,
        contW: 3.8,
        peakW: 5.0,
        width3D: 0.88,
      },
    },
    defaultVariant: '480W',
    summary: '240W / 480W 48V bus · Dual XT60 · eFuse',
    description:
      'Solid-state 48V high-current power distribution rail with programmable MOSFET eFuses, Safe Torque Off (STO) interlock, regulated 24V/5V logic rails, and real-time thermal sensing.',
    pinout: [
      { pin: 'P1 · XT60-A', signal: '48V_BATT_IN+ / GND', note: 'Primary 40A supply' },
      { pin: 'P2 · XT60-B', signal: '48V_AUX_IN+ / GND', note: 'Hot-swap redundant input' },
      { pin: 'P3 · BUS BAR', signal: '48V_BACKPLANE', note: 'Blind-mate high-current rail' },
      { pin: 'P4 · AUX REG', signal: '24V (3A) / 5V (4A)', note: 'Isolated sensor & logic rail' },
      { pin: 'J1/J2 · ECAT', signal: '100BASE-TX In / Out', note: 'Daisy-chain pass-through' },
      { pin: 'J3 · STO', signal: 'Dual-Ch Safety Loop', note: 'ISO 13849 PL-d hardware cut' },
    ],
    pdos: [
      { index: '0x1A10', dir: 'TxPDO', width: '8 B', field: 'busVoltageMv, railCurrentMa, fetTempC' },
      { index: '0x1A11', dir: 'TxPDO', width: '4 B', field: 'efuseStatusMask, stoTripped, headroomW' },
      { index: '0x1610', dir: 'RxPDO', width: '4 B', field: 'channelEnableMask, faultResetCmd' },
    ],
  },

  battery: {
    type: 'battery',
    name: 'Smart LiFePO4 Battery Pack',
    shortName: 'LiFePO4 48V 10Ah',
    badge: 'LiFePO4',
    sku: 'EB-BAT-4810',
    category: 'Energy Storage',
    accentHex: '#10B981',
    accent3D: 0x10b981,
    body3D: 0x9aa7b8,
    massG: 1850,
    contW: 1.5,
    peakW: 2.2,
    ratedOutputW: 0,
    batteryWh: LIFEPO4_PACK_WH,
    txPdoBytes: 20,
    rxPdoBytes: 4,
    size3D: { w: 1.18, h: 1.18, d: 1.04 },
    summary: '48V 10Ah (480 Wh) · Hot-swap BMS · 1,850g',
    description:
      '15S LiFePO4 ruggedized hot-swap battery cartridge with integrated active cell-balancing BMS, precharge MOSFET bank, blind-mate gold blades, and EtherCAT pack telemetry.',
    pinout: [
      { pin: 'B1 · BLADE+', signal: '48V_PACK+ (50A)', note: 'Gold blind-mate bus contact' },
      { pin: 'B2 · BLADE-', signal: 'PACK_GND (50A)', note: 'Precharge protected return' },
      { pin: 'B3 · INTERLOCK', signal: 'HOT_SWAP_DET', note: 'Break-before-make latch sense' },
      { pin: 'J1/J2 · ECAT', signal: '100BASE-TX In / Out', note: 'BMS telemetry on ring' },
    ],
    pdos: [
      { index: '0x1A20', dir: 'TxPDO', width: '12 B', field: 'socPct, packVoltageMv, packCurrentMa' },
      { index: '0x1A21', dir: 'TxPDO', width: '8 B', field: 'cellMinMv, cellMaxMv, bmsTempC, cycles' },
      { index: '0x1620', dir: 'RxPDO', width: '4 B', field: 'prechargeEnable, balanceMode' },
    ],
  },

  imu: {
    type: 'imu',
    name: '9-DOF Tactical IMU & Sensor Fusion Node',
    shortName: '9-DOF Tactical IMU',
    badge: '9-DOF IMU',
    sku: 'EB-IMU-900',
    category: 'Inertial Sensing',
    accentHex: '#38BDF8',
    accent3D: 0x38bdf8,
    body3D: 0xd0d9e4,
    massG: 18,
    contW: 1.2,
    peakW: 1.8,
    ratedOutputW: 0,
    batteryWh: 0,
    txPdoBytes: 36,
    rxPdoBytes: 4,
    size3D: { w: 0.56, h: 0.64, d: 0.72 },
    summary: '1 kHz quaternion stream · 18g · 1.2W',
    description:
      'Temperature-compensated tactical-grade 9-DOF MEMS gyro, accelerometer, and magnetometer with onboard Extended Kalman Filter delivering drift-free 1 kHz quaternion frames.',
    pinout: [
      { pin: 'J1 · M8-IN', signal: '100BASE-TX RX/TX', note: 'Upstream EtherCAT M8' },
      { pin: 'J2 · M8-OUT', signal: '100BASE-TX TX/RX', note: 'Downstream EtherCAT M8' },
      { pin: 'P1 · 5V/24V', signal: 'AUX_PWR_IN', note: '1.2W nominal from rail' },
      { pin: 'P2 · SYNC', signal: 'DC_SYNC0_IN', note: 'Hardware sample strobe' },
    ],
    pdos: [
      { index: '0x1A30', dir: 'TxPDO', width: '16 B', field: 'quatW, quatX, quatY, quatZ (float32)' },
      { index: '0x1A31', dir: 'TxPDO', width: '20 B', field: 'gyroXYZ, accelXYZ, sampleTickNs' },
      { index: '0x1630', dir: 'RxPDO', width: '4 B', field: 'tareCmd, ekfProfile, magEnable' },
    ],
  },

  servo: {
    type: 'servo',
    name: 'BLDC Servo Actuator Controller',
    shortName: 'BLDC Servo FOC',
    badge: 'FOC 40A',
    sku: 'EB-FOC-40A',
    category: 'Motion Control',
    accentHex: '#818CF8',
    accent3D: 0x6366f1,
    body3D: 0xb8c3d0,
    massG: 95,
    contW: 45.0,
    peakW: 180.0,
    ratedOutputW: 0,
    batteryWh: 0,
    txPdoBytes: 24,
    rxPdoBytes: 20,
    size3D: { w: 0.84, h: 0.90, d: 0.90 },
    summary: 'CAN/EtherCAT FOC · 40A peak · 95g · 45W/180W',
    description:
      'Field-Oriented Control (FOC) 3-phase BLDC/PMSM servo drive with 20 kHz current loop, 18-bit magnetic encoder interface, CAN/EtherCAT dual bus, and 40A peak phase current.',
    pinout: [
      { pin: 'M1 · U / V / W', signal: '3-Phase Motor Out', note: '40A peak / 15A cont' },
      { pin: 'P1 · 48V BUS', signal: '48V_DC / GND', note: 'Regenerative bus clamp' },
      { pin: 'J1/J2 · ECAT', signal: '100BASE-TX In / Out', note: 'CiA-402 cyclic sync' },
      { pin: 'J3 · CAN-FD', signal: 'CAN_H / CAN_L', note: 'Secondary actuator bus' },
      { pin: 'J4 · ENC', signal: 'SPI / SSI 18-bit', note: 'Absolute rotor feedback' },
    ],
    pdos: [
      { index: '0x1A40', dir: 'TxPDO', width: '16 B', field: 'posRad, velRadS, torqueNm, phaseTempC' },
      { index: '0x1A41', dir: 'TxPDO', width: '8 B', field: 'dcBusMv, statusWord, faultCode' },
      { index: '0x1640', dir: 'RxPDO', width: '20 B', field: 'targetPos, targetVel, targetTorque, kp, kd' },
    ],
  },
};

const CATALOG_ORDER = ['compute', 'pdu', 'battery', 'imu', 'servo'];

const PRESETS = {
  quadruped: {
    id: 'quadruped',
    name: 'Quadruped Leg Pod',
    cycleRateHz: 1000,
    modules: [
      { type: 'compute', label: 'Master Carrier' },
      { type: 'battery', label: 'Primary LiFePO4 Pack' },
      { type: 'pdu', variant: '480W', label: '48V PDU (480W)' },
      { type: 'imu', label: 'Chassis 9-DOF IMU' },
      { type: 'servo', label: 'Hip Abduction FOC' },
      { type: 'servo', label: 'Knee Pitch FOC' },
    ],
  },
  manipulator: {
    id: 'manipulator',
    name: '6-DOF Manipulator Arm',
    cycleRateHz: 4000,
    modules: [
      { type: 'compute', label: 'Arm EtherCAT Master' },
      { type: 'pdu', variant: '480W', label: 'Base Rail PDU #1' },
      { type: 'pdu', variant: '480W', label: 'Axis Rail PDU #2' },
      { type: 'imu', label: 'Wrist 9-DOF IMU' },
      { type: 'servo', label: 'J1 Base Yaw FOC' },
      { type: 'servo', label: 'J2 Shoulder Pitch FOC' },
      { type: 'servo', label: 'J3 Elbow Pitch FOC' },
      { type: 'servo', label: 'J4 Forearm Roll FOC' },
      { type: 'servo', label: 'J5 Wrist Pitch FOC' },
      { type: 'servo', label: 'J6 Tool Flange FOC' },
    ],
  },
  amr: {
    id: 'amr',
    name: 'AMR Autonomous Mobile Base',
    cycleRateHz: 1000,
    modules: [
      { type: 'compute', label: 'Navigation Master' },
      { type: 'battery', label: 'Hot-Swap Pack A' },
      { type: 'battery', label: 'Hot-Swap Pack B' },
      { type: 'pdu', variant: '480W', label: 'Chassis 48V PDU' },
      { type: 'imu', label: 'Odometry 9-DOF IMU' },
      { type: 'servo', label: 'Left Traction FOC' },
      { type: 'servo', label: 'Right Traction FOC' },
    ],
  },
};

// ============================================================================
// 2. APPLICATION STATE & DETERMINISTIC TELEMETRY ENGINE
// ============================================================================

let nextNodeUid = 1;

function createNodeInstance(type, options = {}) {
  const def = MODULE_CATALOG[type];
  const variant = def.variants ? (options.variant || def.defaultVariant) : null;
  return {
    uid: `node-${nextNodeUid++}`,
    type,
    variant,
    customLabel: options.label || null,
  };
}

function getNodeSpecs(node) {
  const def = MODULE_CATALOG[node.type];
  const v = def.variants && node.variant ? def.variants[node.variant] : null;
  const massG = v ? v.massG : def.massG;
  const contW = v ? v.contW : def.contW;
  const peakW = v ? v.peakW : def.peakW;
  const ratedOutputW = v ? v.ratedOutputW : def.ratedOutputW;
  const sku = v ? v.sku : def.sku;
  const width3D = v && v.width3D ? v.width3D : def.size3D.w;
  const displayName = node.customLabel || (v ? `${def.shortName} (${node.variant})` : def.shortName);
  const fullName = v ? `${def.name} — ${node.variant}` : def.name;
  return {
    ...def,
    sku,
    massG,
    contW,
    peakW,
    ratedOutputW,
    width3D,
    displayName,
    fullName,
    pdoTotalBytes: def.txPdoBytes + def.rxPdoBytes,
  };
}

const state = {
  presetId: 'quadruped',
  cycleRateHz: 1000,
  nodes: [],
  selectedUid: null,
  activeCodeTab: 'ts',
  exploded: false,
  packetsEnabled: true,
  cleanroom: false,
  cameraView: 'hero',
  rendererMode: '3d', // '3d' | '2d'
  webglAvailable: true,
  webglReason: null,
};

function computeBusMetrics(currentState) {
  const nodes = currentState.nodes;
  let totalMassG = 0;
  let totalContW = 0;
  let totalPeakW = 0;
  let totalPduRatingW = 0;
  let totalBatteryWh = 0;
  let totalTxBytes = 0;
  let totalRxBytes = 0;
  let masterCount = 0;
  let batteryCount = 0;
  let pduCount = 0;
  let servoCount = 0;
  let imuCount = 0;

  let runningPdoOffset = 0;
  const enrichedNodes = nodes.map((node, idx) => {
    const spec = getNodeSpecs(node);
    totalMassG += spec.massG;
    totalContW += spec.contW;
    totalPeakW += spec.peakW;
    totalPduRatingW += spec.ratedOutputW;
    totalBatteryWh += spec.batteryWh;
    totalTxBytes += spec.txPdoBytes;
    totalRxBytes += spec.rxPdoBytes;

    if (node.type === 'compute') masterCount += 1;
    if (node.type === 'battery') batteryCount += 1;
    if (node.type === 'pdu') pduCount += 1;
    if (node.type === 'servo') servoCount += 1;
    if (node.type === 'imu') imuCount += 1;

    const stationAddress = `0x${(0x1001 + idx).toString(16).toUpperCase()}`;
    const pdoOffsetBytes = runningPdoOffset;
    runningPdoOffset += spec.pdoTotalBytes;

    return {
      ...node,
      slotIndex: idx,
      stationAddress,
      pdoOffsetBytes,
      spec,
    };
  });

  const nodeCount = nodes.length;
  const totalPdoBytes = totalTxBytes + totalRxBytes;

  // Transparent IEC 61158-12 EtherCAT 100BASE-TX Wire Budget:
  // Split cyclic EtherCAT payload (12B datagram hdr/WKC per slave + PDOs) across 1,498B MTU frames,
  // adding 40B Ethernet wire overhead per frame (min 84B wire frame), plus 84B DC ARMW sync + 128B CoE slot.
  let cyclicFrameBytes = 0;
  let cyclicFrameCount = 0;
  if (nodeCount > 0) {
    const cyclicPayloadBytes = nodeCount * 12 + totalPdoBytes;
    cyclicFrameCount = Math.max(1, Math.ceil(cyclicPayloadBytes / ECAT_MAX_PAYLOAD_BYTES));
    let remainingPayload = cyclicPayloadBytes;
    for (let f = 0; f < cyclicFrameCount; f++) {
      const chunk = Math.min(ECAT_MAX_PAYLOAD_BYTES, remainingPayload);
      cyclicFrameBytes += Math.max(ECAT_MIN_WIRE_FRAME_BYTES, ECAT_WIRE_OVERHEAD_BYTES + chunk);
      remainingPayload -= chunk;
    }
  }
  const dcSyncFrameBytes = nodeCount > 0 ? ECAT_DC_SYNC_FRAME_BYTES : 0;
  const coeMailboxBytes = nodeCount > 0 ? ECAT_COE_MAILBOX_BYTES : 0;
  const wireBytesPerCycle = nodeCount > 0 ? cyclicFrameBytes + dcSyncFrameBytes + coeMailboxBytes : 0;
  // Exact IEEE-754 decimal reconciliation: wireBytesPerCycle * 8 * cycleRateHz / 1e6 === wireThroughputMbps
  const busMbps = Number(((wireBytesPerCycle * 8 * currentState.cycleRateHz) / 1_000_000).toFixed(6));
  // Never clamp busUtilPct at 100 so oversubscribed topologies are reported honestly
  const busUtilPct = Number(((busMbps / ETHERCAT_LINK_MBPS) * 100).toFixed(2));
  const busOversubscribed = busUtilPct > 100;
  const busSaturated = busUtilPct > 80;

  // Deterministic Distributed Clock Jitter (µs)
  const baseJitterUs = currentState.cycleRateHz === 4000 ? 0.68 : 0.45;
  const hopJitterUs = nodeCount * 0.14;
  const congestionJitterUs = busUtilPct > 65 ? (busUtilPct - 65) * 0.045 : 0;
  const cycleJitterUs = nodeCount > 0 ? +(baseJitterUs + hopJitterUs + congestionJitterUs).toFixed(2) : 0;

  // Battery Runtime Estimation (minutes)
  const usableBatteryWh = totalBatteryWh * LIFEPO4_USABLE_FACTOR;
  const batteryRuntimeMin =
    batteryCount > 0 && totalContW > 0 ? Math.round((usableBatteryWh / totalContW) * 60) : null;

  // Strictly separated Thermal / PDU Status vs Bus Topology Status + Multi-Fault Advisories
  const peakHeadroomW = +(totalPduRatingW - totalPeakW).toFixed(1);
  const contHeadroomW = +(totalPduRatingW - totalContW).toFixed(1);
  const peakLoadRatio = totalPduRatingW > 0 ? totalPeakW / totalPduRatingW : totalPeakW > 0 ? Infinity : 0;
  const has240Pdu = nodes.some((n) => n.type === 'pdu' && n.variant === '240W');

  let thermalStatus = 'nominal';
  if (nodeCount === 0) {
    thermalStatus = 'idle';
  } else if ((pduCount === 0 && totalPeakW > 0) || totalPeakW > totalPduRatingW) {
    thermalStatus = 'overload';
  } else if (peakLoadRatio > 0.85) {
    thermalStatus = 'caution';
  }

  let busStatus = 'nominal';
  if (nodeCount === 0) {
    busStatus = 'idle';
  } else if (masterCount === 0 || masterCount > 1 || busOversubscribed) {
    busStatus = 'fault';
  } else if (busSaturated) {
    busStatus = 'caution';
  }

  const advisories = [];
  if (nodeCount === 0) {
    advisories.push({
      severity: 'idle',
      code: 'RAIL_EMPTY',
      message: 'Rail empty — snap modular nodes from the catalog or load a robotics preset.',
    });
  } else {
    if (pduCount === 0 && totalPeakW > 0) {
      advisories.push({
        severity: 'overload',
        code: 'NO_PDU',
        message: `NO 48V POWER DISTRIBUTION MODULE · Peak load ${totalPeakW.toFixed(1)} W requires a 240W or 480W PDU rail.`,
      });
    } else if (totalPeakW > totalPduRatingW) {
      const deficit = (totalPeakW - totalPduRatingW).toFixed(1);
      const remedy = has240Pdu
        ? 'Upgrade 240W PDU to 480W or add another PDU.'
        : 'Add an additional 480W PDU rail or derate peak servo torque.';
      advisories.push({
        severity: 'overload',
        code: 'PDU_OVERLOAD',
        message: `THERMAL HEADROOM WARNING · Peak load ${totalPeakW.toFixed(1)} W exceeds ${totalPduRatingW} W PDU rating (+${deficit} W overload). ${remedy}`,
      });
    } else if (peakLoadRatio > 0.85) {
      advisories.push({
        severity: 'caution',
        code: 'PDU_MARGIN_TIGHT',
        message: `THERMAL MARGIN TIGHT · Peak load at ${Math.round(peakLoadRatio * 100)}% of ${totalPduRatingW} W PDU capacity (${peakHeadroomW.toFixed(1)} W headroom).`,
      });
    }

    if (masterCount === 0) {
      advisories.push({
        severity: 'fault',
        code: 'NO_MASTER',
        message: 'NO ETHERCAT MASTER CARRIER · Add an Edge Compute Master Carrier to clock the 100 Mbps PDO ring.',
      });
    } else if (masterCount > 1) {
      advisories.push({
        severity: 'fault',
        code: 'MULTI_MASTER',
        message: `MULTIPLE ETHERCAT MASTERS (${masterCount}) · EtherCAT 100BASE-TX requires a single grandmaster per ring.`,
      });
    }

    if (busOversubscribed) {
      advisories.push({
        severity: 'fault',
        code: 'BUS_OVERSUBSCRIBED',
        message: `ETHERCAT BUS OVERSUBSCRIBED · ${busUtilPct.toFixed(2)}% (${busMbps} Mbps) exceeds 100 Mbps link at ${currentState.cycleRateHz / 1000} kHz.`,
      });
    } else if (busSaturated) {
      advisories.push({
        severity: 'caution',
        code: 'BUS_SATURATED',
        message: `ETHERCAT BANDWIDTH WARNING · ${busUtilPct.toFixed(2)}% utilization at ${currentState.cycleRateHz / 1000} kHz. Drop to 1 kHz or split bus segment.`,
      });
    }
  }

  return {
    nodeCount,
    enrichedNodes,
    counts: { masterCount, pduCount, batteryCount, imuCount, servoCount },
    totalMassG,
    totalMassKg: +(totalMassG / 1000).toFixed(2),
    totalContW: +totalContW.toFixed(1),
    totalPeakW: +totalPeakW.toFixed(1),
    totalPduRatingW,
    peakHeadroomW,
    contHeadroomW,
    totalBatteryWh,
    usableBatteryWh: +usableBatteryWh.toFixed(1),
    batteryRuntimeMin,
    totalTxBytes,
    totalRxBytes,
    totalPdoBytes,
    cyclicFrameBytes,
    cyclicFrameCount,
    dcSyncFrameBytes,
    coeMailboxBytes,
    wireBytesPerCycle,
    busMbps,
    busUtilPct,
    busOversubscribed,
    busSaturated,
    cycleJitterUs,
    thermalStatus,
    busStatus,
    advisories,
  };
}

// ============================================================================
// 3. LIVE UNIFIED SDK & JSON TOPOLOGY GENERATOR
// ============================================================================

function generateTypeScriptSdk(currentState, metrics) {
  const rateHz = currentState.cycleRateHz;
  const presetLabel = PRESETS[currentState.presetId]?.name || 'Custom Stack';

  const nodeBindings = metrics.enrichedNodes
    .map((n) => {
      const variantField = n.variant ? `, rating: '${n.variant}'` : '';
      return `    { slot: ${n.slotIndex}, addr: '${n.stationAddress}', type: '${n.type}', sku: '${n.spec.sku}'${variantField} }, // ${n.spec.displayName}`;
    })
    .join('\n');

  const lines = [
    `// Auto-generated by EtherBus 3D — ${presetLabel}`,
    `// Stack: ${metrics.nodeCount} nodes | ${metrics.totalMassG.toLocaleString()} g | ${metrics.totalContW}W cont / ${metrics.totalPeakW}W peak`,
    `import { EtherBusMaster, CycleRate } from '@etherbus/sdk';`,
    ``,
    `const bus = new EtherBusMaster({`,
    `  interface: 'eth0',`,
    `  cycleRateHz: CycleRate.${rateHz === 4000 ? 'HZ_4000' : 'HZ_1000'},`,
    `  distributedClockSync: true,`,
    `  powerBudget: {`,
    `    pduRatedWatts: ${metrics.totalPduRatingW},`,
    `    peakLoadWatts: ${metrics.totalPeakW},`,
    `    thermalGuard: '${metrics.thermalStatus === 'overload' ? 'DERATE_TORQUE' : 'NOMINAL'}',`,
    `  },`,
    `  topology: [`,
    nodeBindings || `    // Add modular nodes to populate daisy-chain topology`,
    `  ],`,
    `});`,
    ``,
    `await bus.connect(); // Est. bus util ${metrics.busUtilPct}% (${metrics.busMbps} Mbps) | jitter ${metrics.cycleJitterUs} µs`,
  ];

  const firstImu = metrics.enrichedNodes.find((n) => n.type === 'imu');
  if (firstImu) {
    const imuComment =
      rateHz === 4000
        ? `  // 1 kHz EKF quaternion stream (4:1 decimated on 4 kHz bus; ${firstImu.spec.txPdoBytes}B TxPDO @ offset ${firstImu.pdoOffsetBytes}B)`
        : `  // 1 kHz EKF quaternion frame (${firstImu.spec.txPdoBytes}B TxPDO @ offset ${firstImu.pdoOffsetBytes}B)`;
    lines.push(
      ``,
      `bus.imu('${firstImu.stationAddress}').onQuaternion((q, gyro) => {`,
      imuComment,
      `  estimator.updateAttitude(q, gyro);`,
      `});`
    );
  }

  const servos = metrics.enrichedNodes.filter((n) => n.type === 'servo');
  if (servos.length > 0) {
    lines.push(
      ``,
      `bus.onCycle((tickNs) => {`,
      `  // Deterministic CiA-402 FOC command dispatch (${servos.length} actuator${servos.length > 1 ? 's' : ''})`,
      ...servos.slice(0, 3).map(
        (s, idx) =>
          `  bus.servo('${s.stationAddress}').setImpedance({ posRad: traj[${idx}], kp: 48, kd: 1.8, maxCurrentA: 40 });`
      ),
      ...(servos.length > 3 ? [`  // ... +${servos.length - 3} additional servo drives on ring`] : []),
      `});`
    );
  }

  const firstPdu = metrics.enrichedNodes.find((n) => n.type === 'pdu');
  if (firstPdu) {
    lines.push(
      ``,
      `bus.pdu('${firstPdu.stationAddress}').onThermalFault((rail) => {`,
      `  console.warn('[EtherBus STO]', rail.fetTempC, 'C — clamping servo peak current');`,
      `  bus.clampAllServoPeakCurrent(22.0);`,
      `});`
    );
  }

  return lines.join('\n');
}

function buildManifestObject(currentState, metrics) {
  const bomSummary = {};
  for (const n of metrics.enrichedNodes) {
    const key = n.spec.sku;
    if (!bomSummary[key]) {
      bomSummary[key] = {
        sku: key,
        name: n.spec.fullName,
        qty: 0,
        unitMassGrams: n.spec.massG,
        unitContWatts: n.spec.contW,
        unitPeakWatts: n.spec.peakW,
      };
    }
    bomSummary[key].qty += 1;
  }

  return {
    schemaVersion: '1.2.0',
    generator: 'EtherBus 3D (NhanNT Studio)',
    preset: PRESETS[currentState.presetId]?.name || 'Custom Topology',
    bus: {
      protocol: 'EtherCAT IEC 61158-12 (100BASE-TX)',
      cycleRateHz: currentState.cycleRateHz,
      distributedClocks: true,
      busStatus: metrics.busStatus,
      bandwidthUtilizationPct: metrics.busUtilPct,
      wireThroughputMbps: metrics.busMbps,
      wireBytesPerCycle: metrics.wireBytesPerCycle,
      cyclicFrameBytes: metrics.cyclicFrameBytes,
      cyclicFrameCount: metrics.cyclicFrameCount,
      dcSyncFrameBytes: metrics.dcSyncFrameBytes,
      coeMailboxBytes: metrics.coeMailboxBytes,
      totalPdoBytes: metrics.totalPdoBytes,
      estimatedJitterUs: metrics.cycleJitterUs,
    },
    engineeringSummary: {
      totalNodes: metrics.nodeCount,
      totalMassGrams: metrics.totalMassG,
      continuousPowerWatts: metrics.totalContW,
      peakPowerWatts: metrics.totalPeakW,
      pduRatedCapacityWatts: metrics.totalPduRatingW,
      peakThermalHeadroomWatts: metrics.peakHeadroomW,
      thermalStatus: metrics.thermalStatus,
      busStatus: metrics.busStatus,
      advisories: metrics.advisories,
      batteryCapacityWh: metrics.totalBatteryWh,
      estimatedRuntimeMinutes: metrics.batteryRuntimeMin,
    },
    bom: Object.values(bomSummary),
    daisyChainNodes: metrics.enrichedNodes.map((n) => ({
      slot: n.slotIndex,
      stationAddress: n.stationAddress,
      sku: n.spec.sku,
      type: n.type,
      label: n.spec.displayName,
      variant: n.variant || undefined,
      massGrams: n.spec.massG,
      contWatts: n.spec.contW,
      peakWatts: n.spec.peakW,
      txPdoBytes: n.spec.txPdoBytes,
      rxPdoBytes: n.spec.rxPdoBytes,
      pdoOffsetBytes: n.pdoOffsetBytes,
    })),
  };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function highlightCode(source, lang) {
  const raw = String(source);
  const pattern =
    lang === 'json'
      ? /("(?:\\.|[^"\\])*")\s*:|("(?:\\.|[^"\\])*")|\b(-?\d+(?:\.\d+)?)\b|\b(true|false|null)\b/g
      : /(\/\/[^\n]*)|('(?:\\.|[^'\\])*')|\b(import|from|const|await|new|true|false)\b|\b(\d+(?:\.\d+)?)\b/g;

  let out = '';
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(raw.slice(lastIndex, match.index));
    }
    if (lang === 'json') {
      const [, keyToken, strToken, numToken, kwToken] = match;
      if (keyToken !== undefined) {
        out += `<span class="tok-key">${escapeHtml(keyToken)}</span>:`;
      } else if (strToken !== undefined) {
        out += `<span class="tok-str">${escapeHtml(strToken)}</span>`;
      } else if (numToken !== undefined) {
        out += `<span class="tok-num">${escapeHtml(numToken)}</span>`;
      } else if (kwToken !== undefined) {
        out += `<span class="tok-kw">${escapeHtml(kwToken)}</span>`;
      }
    } else {
      const [, cmToken, strToken, kwToken, numToken] = match;
      if (cmToken !== undefined) {
        out += `<span class="tok-cm">${escapeHtml(cmToken)}</span>`;
      } else if (strToken !== undefined) {
        out += `<span class="tok-str">${escapeHtml(strToken)}</span>`;
      } else if (kwToken !== undefined) {
        out += `<span class="tok-kw">${escapeHtml(kwToken)}</span>`;
      } else if (numToken !== undefined) {
        out += `<span class="tok-num">${escapeHtml(numToken)}</span>`;
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < raw.length) {
    out += escapeHtml(raw.slice(lastIndex));
  }
  return out;
}

// ============================================================================
// 4. PROCEDURAL CNC TEXTURE HELPERS
// ============================================================================

function createBrushedAluminumCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#B8C2CE';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const grain = 172 + Math.floor(Math.sin(y * 1.7) * 11 + ((y * 37) % 16));
    ctx.fillStyle = `rgb(${grain},${grain + 3},${grain + 7})`;
    ctx.fillRect(0, y, 512, 1);
  }
  return c;
}

function createCarbonWeaveCanvas() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#151B24';
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = diag ? '#222B38' : '#10151D';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      ctx.fillStyle = diag ? 'rgba(255,255,255,0.06)' : 'rgba(56,189,248,0.04)';
      ctx.fillRect(x + 2, y + 2, step - 4, 3);
    }
  }
  return c;
}

function createOpticalBenchCanvas(cleanroom) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  ctx.fillStyle = cleanroom ? '#E2E7EE' : '#080D15';
  ctx.fillRect(0, 0, S, S);

  // Precision CAD grid
  ctx.strokeStyle = cleanroom ? 'rgba(15, 23, 42, 0.08)' : 'rgba(56, 189, 248, 0.085)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= S; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(S, i);
    ctx.stroke();
  }

  // Optical bench M6 tapped holes
  ctx.fillStyle = cleanroom ? 'rgba(15, 23, 42, 0.14)' : 'rgba(148, 163, 184, 0.14)';
  for (let y = 32; y < S; y += 64) {
    for (let x = 32; x < S; x += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Center metrology ring & crosshair
  ctx.strokeStyle = cleanroom ? 'rgba(3, 105, 161, 0.22)' : 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 340, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 445, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  return c;
}

function createModuleFasciaCanvas(enrichedNode) {
  const { spec, stationAddress, slotIndex } = enrichedNode;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Anodized dark brushed slate fascia plate
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1B2433');
  grad.addColorStop(0.5, '#131A26');
  grad.addColorStop(1, '#0E141E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal CNC micro-lines
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Top accent bar
  ctx.fillStyle = spec.accentHex;
  ctx.fillRect(28, 28, 456, 14);

  // Precision corner reticles
  ctx.strokeStyle = 'rgba(226, 236, 248, 0.35)';
  ctx.lineWidth = 3;
  const corners = [
    [28, 56, 1, 1],
    [484, 56, -1, 1],
    [28, 484, 1, -1],
    [484, 484, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 22);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * 22, cy);
    ctx.stroke();
  }

  // Slot & EtherCAT Station Address header
  ctx.fillStyle = '#9FB6D1';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText(`SLOT ${String(slotIndex).padStart(2, '0')}`, 44, 102);

  ctx.fillStyle = spec.accentHex;
  ctx.textAlign = 'right';
  ctx.fillText(stationAddress, 468, 102);
  ctx.textAlign = 'left';

  // Main module badge title
  ctx.fillStyle = '#F2F7FD';
  ctx.font = '700 54px "JetBrains Mono", monospace';
  ctx.fillText(spec.badge, 44, 186);

  // SKU line
  ctx.fillStyle = '#B8CBE0';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText(spec.sku, 44, 232);

  // Divider
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fillRect(44, 258, 424, 2);

  // Key engineering callout box
  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.fillRect(44, 282, 424, 96);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 282, 424, 96);

  let statLine1 = `${spec.massG}g · ${spec.contW}W / ${spec.peakW}W`;
  let statLine2 = `PDO ${spec.txPdoBytes}B TX / ${spec.rxPdoBytes}B RX`;
  if (enrichedNode.type === 'pdu') {
    statLine1 = `RATED ${spec.ratedOutputW}W · 48V BUS`;
    statLine2 = `DUAL XT60 · STO PL-d`;
  } else if (enrichedNode.type === 'battery') {
    statLine1 = `48V 10Ah · 480 Wh`;
    statLine2 = `HOT-SWAP SMART BMS`;
  } else if (enrichedNode.type === 'imu') {
    statLine1 = `1 kHz QUATERNION`;
    statLine2 = `9-DOF EKF · 18g · 1.2W`;
  } else if (enrichedNode.type === 'servo') {
    statLine1 = `FOC 40A PEAK · 48V`;
    statLine2 = `45W NOM / 180W PK`;
  } else if (enrichedNode.type === 'compute') {
    statLine1 = `100 Mbps ECAT RING`;
    statLine2 = `DC GRANDMASTER · 15W`;
  }

  ctx.fillStyle = '#F2F7FD';
  ctx.font = '700 27px "JetBrains Mono", monospace';
  ctx.fillText(statLine1, 62, 324);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '500 23px "JetBrains Mono", monospace';
  ctx.fillText(statLine2, 62, 360);

  // Bottom port markers
  ctx.fillStyle = '#8EA6C2';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('ECAT IN', 44, 444);
  ctx.textAlign = 'right';
  ctx.fillText('ECAT OUT', 468, 444);
  ctx.textAlign = 'left';

  return c;
}

// ============================================================================
// 5. 60FPS THREE.JS PBR HARDWARE STACK ENGINE
// ============================================================================

class ThreeBusViewport {
  constructor(canvas, onSelectNode, onContextLost) {
    this.canvas = canvas;
    this.onSelectNode = onSelectNode;
    this.onContextLost = onContextLost;
    this.THREE = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;
    this.composer = null;
    this.bloomPass = null;
    this.envRenderTarget = null;
    this.stackGroup = null;
    this.railGroup = null;
    this.forwardCableGroup = null;
    this.returnCableGroup = null;
    this.forwardPacketGroup = null;
    this.returnPacketGroup = null;
    this.selectionRing = null;
    this.floorMesh = null;
    this.floorMat = null;
    this.darkFloorTex = null;
    this.lightFloorTex = null;
    this.brushedTex = null;
    this.carbonTex = null;
    this.sharedMats = {};
    this.boundHandlers = null;
    this.disposed = false;
    this.dynamicDisposables = [];
    this.moduleEntries = []; // { uid, group, topCapGroup, baseX, baseY, width, height, depth, statusLedMat, type }
    this.cableCurves = []; // { curve, direction, isReturn }
    this.packetSprites = []; // { mesh, curveIdx, t, speed, isReturn }
    this.raycaster = null;
    this.pointer = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.camGoal = null;
    this.targetGoal = null;
    this.explodeProgress = 0;
    this.explodeTarget = 0;
    this.isOverload = false;
    this.cycleRateHz = 1000;
    this.packetsEnabled = true;
    this.selectedUid = null;
    this.active = false;
    this.rafId = null;
    this.clock = null;
    this.stackSpanX = 6;
  }

  async init() {
    // Quick WebGL capability probe before importing/initializing (release probe context immediately)
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { antialias: true }) ||
      testCanvas.getContext('webgl', { antialias: true });
    if (!gl) {
      throw new Error('WebGL context unavailable');
    }
    const loseCtx = gl.getExtension('WEBGL_lose_context');
    if (loseCtx) loseCtx.loseContext();

    // Staged ESM loading prevents HTTP/1.1 connection-pool saturation on local servers
    const THREE = await import('three');
    const [{ OrbitControls }, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
      import('three/addons/OrbitControls.js'),
      import('three/addons/RoomEnvironment.js'),
      import('three/addons/RoundedBoxGeometry.js'),
    ]);

    let postModules = null;
    try {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
        import('three/jsm/postprocessing/EffectComposer.js'),
        import('three/jsm/postprocessing/RenderPass.js'),
        import('three/jsm/postprocessing/UnrealBloomPass.js'),
        import('three/jsm/postprocessing/OutputPass.js'),
      ]);
      postModules = { EffectComposer, RenderPass, UnrealBloomPass, OutputPass };
    } catch {
      postModules = null;
    }

    this.THREE = THREE;
    this.RoundedBoxGeometry = RoundedBoxGeometry;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();

    const width = Math.max(this.canvas.clientWidth, 300);
    const height = Math.max(this.canvas.clientHeight, 260);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.onWebglContextLost = (e) => {
      e.preventDefault();
      this.stop();
      if (this.onContextLost) this.onContextLost('WebGL context lost');
    };
    this.canvas.addEventListener('webglcontextlost', this.onWebglContextLost);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070B11');
    this.scene.fog = new THREE.FogExp2('#070B11', 0.024);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(roomEnv, 0.035);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.9;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    this.camera.position.set(0.5, 3.3, 8.6);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 20.0;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.target.set(0, 0.72, 0);
    this.controls.addEventListener('start', () => {
      this.camGoal = null;
      this.targetGoal = null;
    });

    // Post-processing bloom for optical EtherCAT packet pulses & status LEDs
    if (postModules) {
      this.composer = new postModules.EffectComposer(this.renderer);
      this.composer.addPass(new postModules.RenderPass(this.scene, this.camera));
      this.bloomPass = new postModules.UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.45, 0.85);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new postModules.OutputPass());
    }

    // Studio Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x0b1018, 0.68);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff7ec, 2.3);
    this.keyLight.position.set(5.5, 9.5, 6.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 28;
    this.keyLight.shadow.camera.left = -9;
    this.keyLight.shadow.camera.right = 9;
    this.keyLight.shadow.camera.top = 7;
    this.keyLight.shadow.camera.bottom = -7;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x4cc9ff, 1.45);
    this.rimLight.position.set(-6.5, 4.8, -5.5);
    this.scene.add(this.rimLight);

    // Optical metrology bench floor
    this.darkFloorTex = new THREE.CanvasTexture(createOpticalBenchCanvas(false));
    this.darkFloorTex.colorSpace = THREE.SRGBColorSpace;
    this.darkFloorTex.anisotropy = 8;

    this.lightFloorTex = new THREE.CanvasTexture(createOpticalBenchCanvas(true));
    this.lightFloorTex.colorSpace = THREE.SRGBColorSpace;
    this.lightFloorTex.anisotropy = 8;

    this.floorMat = new THREE.MeshStandardMaterial({
      map: this.darkFloorTex,
      roughness: 0.42,
      metalness: 0.24,
    });
    this.floorMesh = new THREE.Mesh(new THREE.CircleGeometry(38, 72), this.floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // Shared PBR Industrial Materials
    this.brushedTex = new THREE.CanvasTexture(createBrushedAluminumCanvas());
    this.brushedTex.wrapS = THREE.RepeatWrapping;
    this.brushedTex.wrapT = THREE.RepeatWrapping;
    this.brushedTex.repeat.set(2, 2);
    const brushedTex = this.brushedTex;

    this.carbonTex = new THREE.CanvasTexture(createCarbonWeaveCanvas());
    this.carbonTex.wrapS = THREE.RepeatWrapping;
    this.carbonTex.wrapT = THREE.RepeatWrapping;
    this.carbonTex.repeat.set(14, 2);
    this.carbonTex.colorSpace = THREE.SRGBColorSpace;
    const carbonTex = this.carbonTex;

    this.sharedMats = {
      cncAlum: new THREE.MeshPhysicalMaterial({
        color: 0xcbd5e1,
        map: brushedTex,
        metalness: 0.82,
        roughness: 0.26,
        clearcoat: 0.28,
        clearcoatRoughness: 0.22,
      }),
      darkAnodized: new THREE.MeshStandardMaterial({
        color: 0x1b2330,
        metalness: 0.84,
        roughness: 0.34,
      }),
      slateAnodized: new THREE.MeshPhysicalMaterial({
        color: 0x3b4758,
        map: brushedTex,
        metalness: 0.72,
        roughness: 0.32,
        clearcoat: 0.2,
      }),
      carbonRail: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: carbonTex,
        metalness: 0.35,
        roughness: 0.42,
      }),
      steel: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.94,
        roughness: 0.16,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xe5b84b,
        metalness: 0.95,
        roughness: 0.18,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: 0xd07a45,
        metalness: 0.93,
        roughness: 0.22,
      }),
      xt60Yellow: new THREE.MeshStandardMaterial({
        color: 0xeab308,
        metalness: 0.15,
        roughness: 0.45,
      }),
      cobaltTrim: new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        metalness: 0.78,
        roughness: 0.24,
        clearcoat: 0.4,
      }),
      amberTrim: new THREE.MeshPhysicalMaterial({
        color: 0xd97706,
        metalness: 0.82,
        roughness: 0.25,
        clearcoat: 0.35,
      }),
      emeraldTrim: new THREE.MeshPhysicalMaterial({
        color: 0x059669,
        metalness: 0.75,
        roughness: 0.28,
      }),
      cableJacket: new THREE.MeshStandardMaterial({
        color: 0x101826,
        metalness: 0.25,
        roughness: 0.62,
      }),
      cableSheathGlow: new THREE.MeshStandardMaterial({
        color: 0x164e63,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.4,
      }),
      returnBusGlow: new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        emissive: 0x10b981,
        emissiveIntensity: 0.38,
        roughness: 0.4,
      }),
      ledCyan: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
      ledEmerald: new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x34d399,
        emissiveIntensity: 2.0,
        roughness: 0.2,
      }),
      ledAmber: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
      packetForward: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.85, 2.65) }),
      packetReturn: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 2.1, 1.45) }),
      packetOverload: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.55, 0.72) }),
      axisX: new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.8 }),
      axisY: new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.8 }),
      axisZ: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.8 }),
    };

    this.railGroup = new THREE.Group();
    this.stackGroup = new THREE.Group();
    this.forwardCableGroup = new THREE.Group();
    this.returnCableGroup = new THREE.Group();
    this.forwardPacketGroup = new THREE.Group();
    this.returnPacketGroup = new THREE.Group();
    this.scene.add(
      this.railGroup,
      this.stackGroup,
      this.forwardCableGroup,
      this.returnCableGroup,
      this.forwardPacketGroup,
      this.returnPacketGroup
    );

    // Selection glowing floor/rail bracket
    const selGeo = new THREE.RingGeometry(0.45, 0.52, 4);
    const selMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    this.selectionRing = new THREE.Mesh(selGeo, selMat);
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.rotation.z = Math.PI / 4;
    this.selectionRing.position.y = 0.02;
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);

    this.bindPointerEvents();
    this.active = true;
    this.animate();
  }

  bindPointerEvents() {
    this.boundHandlers = {
      pointerdown: (e) => {
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
      },
      pointermove: (e) => {
        if (!this.active || e.buttons !== 0) return;
        const hitUid = this.pickModuleUid(e);
        this.canvas.style.cursor = hitUid ? 'pointer' : 'grab';
      },
      pointerup: (e) => {
        if (!this.active) return;
        const dx = e.clientX - this.pointerDownPos.x;
        const dy = e.clientY - this.pointerDownPos.y;
        if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drag
        const hitUid = this.pickModuleUid(e);
        if (hitUid && this.onSelectNode) {
          this.onSelectNode(hitUid);
        }
      },
    };
    this.canvas.addEventListener('pointerdown', this.boundHandlers.pointerdown);
    this.canvas.addEventListener('pointermove', this.boundHandlers.pointermove);
    this.canvas.addEventListener('pointerup', this.boundHandlers.pointerup);
  }

  pickModuleUid(event) {
    if (!this.raycaster || this.moduleEntries.length === 0) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.stackGroup.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj) {
        if (obj.userData && obj.userData.nodeUid) {
          return obj.userData.nodeUid;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  clearDynamicObjects() {
    const groups = [
      this.railGroup,
      this.stackGroup,
      this.forwardCableGroup,
      this.returnCableGroup,
      this.forwardPacketGroup,
      this.returnPacketGroup,
    ];
    for (const grp of groups) {
      if (!grp) continue;
      while (grp.children.length > 0) {
        grp.remove(grp.children[0]);
      }
    }
    for (const item of this.dynamicDisposables) {
      if (item && typeof item.dispose === 'function') {
        item.dispose();
      }
    }
    this.dynamicDisposables = [];
    this.moduleEntries = [];
    this.cableCurves = [];
    this.packetSprites = [];
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();

    if (this.boundHandlers) {
      this.canvas.removeEventListener('pointerdown', this.boundHandlers.pointerdown);
      this.canvas.removeEventListener('pointermove', this.boundHandlers.pointermove);
      this.canvas.removeEventListener('pointerup', this.boundHandlers.pointerup);
      this.boundHandlers = null;
    }
    if (this.onWebglContextLost) {
      this.canvas.removeEventListener('webglcontextlost', this.onWebglContextLost);
      this.onWebglContextLost = null;
    }

    this.clearDynamicObjects();

    if (this.selectionRing) {
      this.selectionRing.geometry?.dispose();
      this.selectionRing.material?.dispose();
      this.selectionRing = null;
    }
    if (this.floorMesh) {
      this.floorMesh.geometry?.dispose();
      this.floorMesh = null;
    }
    this.floorMat?.dispose();
    this.darkFloorTex?.dispose();
    this.lightFloorTex?.dispose();
    this.brushedTex?.dispose();
    this.carbonTex?.dispose();

    for (const mat of Object.values(this.sharedMats)) {
      mat?.dispose();
    }
    this.sharedMats = {};

    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    if (this.scene) {
      this.scene.environment = null;
    }
    if (this.composer) {
      for (const pass of this.composer.passes || []) {
        if (typeof pass.dispose === 'function') pass.dispose();
      }
      if (typeof this.composer.dispose === 'function') this.composer.dispose();
      this.composer = null;
      this.bloomPass = null;
    }
    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }

  trackDisposable(resource) {
    this.dynamicDisposables.push(resource);
    return resource;
  }

  rebuildStack(metrics, currentState) {
    if (!this.THREE) return;
    const THREE = this.THREE;
    this.clearDynamicObjects();

    this.isOverload = metrics.thermalStatus === 'overload';
    this.cycleRateHz = currentState.cycleRateHz;
    this.packetsEnabled = currentState.packetsEnabled;
    this.selectedUid = currentState.selectedUid;
    this.explodeTarget = currentState.exploded ? 1 : 0;

    const nodes = metrics.enrichedNodes;
    const gap = 0.22;
    const totalWidths = nodes.reduce((acc, n) => acc + n.spec.width3D, 0);
    const totalSpan = nodes.length > 0 ? totalWidths + Math.max(0, nodes.length - 1) * gap : 4.2;
    this.stackSpanX = Math.max(4.4, totalSpan + 1.4);

    // 1. Build Precision DIN / Carbon Composite Rail Assembly
    this.buildDinCarbonRail(this.stackSpanX);

    // 2. Build Individual Machined Aluminum Modules
    let cursorX = -totalSpan / 2;
    for (const n of nodes) {
      const w = n.spec.width3D;
      const h = n.spec.size3D.h;
      const d = n.spec.size3D.d;
      const centerX = cursorX + w / 2;
      const baseY = 0.34 + h / 2;

      const { group, topCapGroup, statusLedMat, portInLocal, portOutLocal, rearPortLocal } =
        this.buildModuleMesh(n, w, h, d);

      group.position.set(centerX, baseY, 0);
      group.userData.nodeUid = n.uid;
      this.stackGroup.add(group);

      this.moduleEntries.push({
        uid: n.uid,
        type: n.type,
        group,
        topCapGroup,
        baseX: centerX,
        baseY,
        w,
        h,
        d,
        statusLedMat,
        portInLocal,
        portOutLocal,
        rearPortLocal,
      });

      cursorX += w + gap;
    }

    // 3. Build Curved Glowing EtherCAT Daisy-Chain Cables & Animated Packets
    this.buildEtherCatCablesAndPackets();
    this.updateSelectionVisual();
  }

  buildDinCarbonRail(railLength) {
    const THREE = this.THREE;
    const m = this.sharedMats;

    // Carbon-fiber central stiffening spar
    const sparGeo = this.trackDisposable(new this.RoundedBoxGeometry(railLength, 0.14, 0.72, 2, 0.025));
    const spar = new THREE.Mesh(sparGeo, m.carbonRail);
    spar.position.set(0, 0.25, 0);
    spar.castShadow = true;
    spar.receiveShadow = true;
    this.railGroup.add(spar);

    // Twin machined DIN 35mm metallic flanges (front & rear)
    const railBarGeo = this.trackDisposable(new THREE.BoxGeometry(railLength + 0.16, 0.06, 0.08));
    for (const zOff of [-0.36, 0.36]) {
      const flange = new THREE.Mesh(railBarGeo, m.steel);
      flange.position.set(0, 0.29, zOff);
      flange.castShadow = true;
      this.railGroup.add(flange);
    }

    // Rear 48V High-Current Copper Busbar (visible on backplane view!)
    const busbarGeo = this.trackDisposable(new THREE.BoxGeometry(railLength - 0.3, 0.055, 0.04));
    const busbarPos = new THREE.Mesh(busbarGeo, m.copper);
    busbarPos.position.set(0, 0.36, -0.42);
    this.railGroup.add(busbarPos);
    const busbarGnd = new THREE.Mesh(busbarGeo, m.gold);
    busbarGnd.position.set(0, 0.24, -0.42);
    this.railGroup.add(busbarGnd);

    // Machined anodized end-stops & optical bench mounting stanchions
    const endStopGeo = this.trackDisposable(new this.RoundedBoxGeometry(0.24, 0.42, 0.94, 2, 0.03));
    const boltGeo = this.trackDisposable(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 6));
    const footCount = Math.max(2, Math.ceil(railLength / 3.4));
    const footGeo = this.trackDisposable(new this.RoundedBoxGeometry(0.32, 0.22, 0.96, 2, 0.03));

    for (const sx of [-1, 1]) {
      const stop = new THREE.Mesh(endStopGeo, m.darkAnodized);
      stop.position.set(sx * (railLength / 2 + 0.12), 0.21, 0);
      stop.castShadow = true;
      stop.receiveShadow = true;
      this.railGroup.add(stop);

      for (const sz of [-0.32, 0.32]) {
        const bolt = new THREE.Mesh(boltGeo, m.steel);
        bolt.position.set(sx * (railLength / 2 + 0.12), 0.43, sz);
        this.railGroup.add(bolt);
      }
    }

    for (let i = 0; i < footCount; i++) {
      const t = footCount === 1 ? 0.5 : i / (footCount - 1);
      const fx = -railLength / 2 + 0.45 + t * (railLength - 0.9);
      const foot = new THREE.Mesh(footGeo, m.darkAnodized);
      foot.position.set(fx, 0.11, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      this.railGroup.add(foot);
    }
  }

  buildModuleMesh(enrichedNode, w, h, d) {
    const THREE = this.THREE;
    const m = this.sharedMats;
    const group = new THREE.Group();
    const topCapGroup = new THREE.Group();
    group.add(topCapGroup);

    const type = enrichedNode.type;

    // 1. Main Machined Chamfered Anodized Aluminum Housing
    const bodyGeo = this.trackDisposable(new this.RoundedBoxGeometry(w, h, d, 3, 0.055));
    const bodyMat = type === 'battery' ? m.slateAnodized : m.cncAlum;
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // 2. DIN Snap-Clamp Base Skirt
    const clampGeo = this.trackDisposable(new THREE.BoxGeometry(w * 0.84, 0.08, d * 0.88));
    const clamp = new THREE.Mesh(clampGeo, m.darkAnodized);
    clamp.position.y = -h / 2 - 0.02;
    group.add(clamp);

    // 3. Laser-Etched Front Fascia Panel (Unique CanvasTexture per node)
    const fasciaCanvas = createModuleFasciaCanvas(enrichedNode);
    const fasciaTex = this.trackDisposable(new THREE.CanvasTexture(fasciaCanvas));
    fasciaTex.colorSpace = THREE.SRGBColorSpace;
    fasciaTex.anisotropy = 4;
    const fasciaMat = this.trackDisposable(
      new THREE.MeshStandardMaterial({
        map: fasciaTex,
        roughness: 0.36,
        metalness: 0.32,
      })
    );
    const fasciaGeo = this.trackDisposable(new THREE.PlaneGeometry(w * 0.84, h * 0.78));
    const fascia = new THREE.Mesh(fasciaGeo, fasciaMat);
    fascia.position.set(0, 0.02, d / 2 + 0.006);
    group.add(fascia);

    // 4. Dual Shielded Metallic EtherCAT IN / OUT Connector Collars on Front Lower Bezel
    const portCollarGeo = this.trackDisposable(new THREE.CylinderGeometry(0.058, 0.064, 0.09, 16));
    const portCoreGeo = this.trackDisposable(new THREE.CylinderGeometry(0.036, 0.036, 0.1, 12));
    const portY = -h / 2 + 0.13;
    const portX = Math.max(0.15, w * 0.32);

    const portInLocal = new THREE.Vector3(-portX, portY, d / 2 + 0.05);
    const portOutLocal = new THREE.Vector3(portX, portY, d / 2 + 0.05);
    const rearPortLocal = new THREE.Vector3(0, -h / 2 + 0.14, -d / 2 - 0.05);

    for (const px of [-portX, portX]) {
      const collar = new THREE.Mesh(portCollarGeo, m.steel);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(px, portY, d / 2 + 0.035);
      group.add(collar);

      const core = new THREE.Mesh(portCoreGeo, m.gold);
      core.rotation.x = Math.PI / 2;
      core.position.set(px, portY, d / 2 + 0.038);
      group.add(core);
    }

    // Rear blind-mate power/bus contact block (visible from Rear Backplane view)
    const rearBlockGeo = this.trackDisposable(new THREE.BoxGeometry(w * 0.56, 0.22, 0.06));
    const rearBlock = new THREE.Mesh(rearBlockGeo, m.darkAnodized);
    rearBlock.position.set(0, -h / 2 + 0.2, -d / 2 - 0.02);
    group.add(rearBlock);

    const rearPinGeo = this.trackDisposable(new THREE.BoxGeometry(0.05, 0.12, 0.08));
    for (const px of [-0.1, 0.1]) {
      const pin = new THREE.Mesh(rearPinGeo, m.gold);
      pin.position.set(px, -h / 2 + 0.2, -d / 2 - 0.03);
      group.add(pin);
    }

    // 5. Glowing Front Status LED Strip (per-node material so overload/selection can pulse!)
    const statusLedMat = this.trackDisposable(
      new THREE.MeshStandardMaterial({
        color: enrichedNode.spec.accent3D,
        emissive: enrichedNode.spec.accent3D,
        emissiveIntensity: 2.1,
        roughness: 0.2,
      })
    );
    const ledGeo = this.trackDisposable(new THREE.BoxGeometry(w * 0.64, 0.032, 0.03));
    const ledBar = new THREE.Mesh(ledGeo, statusLedMat);
    ledBar.position.set(0, h / 2 - 0.06, d / 2 + 0.01);
    group.add(ledBar);

    // 6. Module-Specific Hardware Detailing (Heatsinks, Handles, Terminals, MEMS Triad)
    if (type === 'compute') {
      // Cobalt anodized top carrier plate + 6 precision heatsink fins
      const lidGeo = this.trackDisposable(new this.RoundedBoxGeometry(w * 0.94, 0.08, d * 0.92, 2, 0.02));
      const lid = new THREE.Mesh(lidGeo, m.cobaltTrim);
      lid.position.y = h / 2 + 0.03;
      lid.castShadow = true;
      topCapGroup.add(lid);

      const finGeo = this.trackDisposable(new THREE.BoxGeometry(0.045, 0.14, d * 0.78));
      for (let i = -2; i <= 2; i++) {
        const fin = new THREE.Mesh(finGeo, m.darkAnodized);
        fin.position.set(i * 0.15, h / 2 + 0.11, 0);
        fin.castShadow = true;
        topCapGroup.add(fin);
      }
    } else if (type === 'pdu') {
      // Amber anodized crown + dual XT60 gold/yellow input ports + 240W vs 480W heatsink fins
      const lidGeo = this.trackDisposable(new this.RoundedBoxGeometry(w * 0.94, 0.07, d * 0.9, 2, 0.02));
      const lid = new THREE.Mesh(lidGeo, m.amberTrim);
      lid.position.y = h / 2 + 0.03;
      lid.castShadow = true;
      topCapGroup.add(lid);

      const is480 = enrichedNode.variant === '480W';
      const finCount = is480 ? 6 : 3;
      const finGeo = this.trackDisposable(new THREE.BoxGeometry(0.04, is480 ? 0.18 : 0.11, d * 0.72));
      for (let i = 0; i < finCount; i++) {
        const xOff = -((finCount - 1) * 0.11) / 2 + i * 0.11;
        const fin = new THREE.Mesh(finGeo, is480 ? m.copper : m.darkAnodized);
        fin.position.set(xOff, h / 2 + (is480 ? 0.13 : 0.1), 0);
        fin.castShadow = true;
        topCapGroup.add(fin);
      }

      // Twin XT60 shrouds on right/top edge
      const xtGeo = this.trackDisposable(new THREE.BoxGeometry(0.16, 0.14, 0.14));
      for (const sx of [-0.18, 0.18]) {
        const xt = new THREE.Mesh(xtGeo, m.xt60Yellow);
        xt.position.set(sx, h / 2 + 0.08, d / 2 - 0.16);
        topCapGroup.add(xt);
      }
    } else if (type === 'battery') {
      // Emerald hot-swap header trim + aluminum tubular release bail handle + 5-bar SoC LED array
      const capGeo = this.trackDisposable(new this.RoundedBoxGeometry(w * 0.95, 0.09, d * 0.94, 2, 0.025));
      const cap = new THREE.Mesh(capGeo, m.darkAnodized);
      cap.position.y = h / 2 + 0.035;
      cap.castShadow = true;
      topCapGroup.add(cap);

      // Hot-swap handle bar
      const postGeo = this.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 12));
      const barGeo = this.trackDisposable(new THREE.CylinderGeometry(0.036, 0.036, w * 0.66, 16));
      for (const sx of [-w * 0.3, w * 0.3]) {
        const post = new THREE.Mesh(postGeo, m.steel);
        post.position.set(sx, h / 2 + 0.14, 0);
        topCapGroup.add(post);
      }
      const grip = new THREE.Mesh(barGeo, m.steel);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(0, h / 2 + 0.22, 0);
      grip.castShadow = true;
      topCapGroup.add(grip);

      // 5-segment emerald SoC indicator LEDs on top front edge
      const segGeo = this.trackDisposable(new THREE.BoxGeometry(0.11, 0.035, 0.03));
      for (let i = 0; i < 5; i++) {
        const seg = new THREE.Mesh(segGeo, m.ledEmerald);
        seg.position.set(-0.28 + i * 0.14, h / 2 + 0.04, d / 2 - 0.02);
        topCapGroup.add(seg);
      }
    } else if (type === 'imu') {
      // Gold hermetic MEMS cap + crisp 3D XYZ coordinate orientation triad
      const bezelGeo = this.trackDisposable(new THREE.CylinderGeometry(0.19, 0.21, 0.07, 24));
      const bezel = new THREE.Mesh(bezelGeo, m.gold);
      bezel.position.y = h / 2 + 0.03;
      topCapGroup.add(bezel);

      const axisGeo = this.trackDisposable(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 8));
      const axX = new THREE.Mesh(axisGeo, m.axisX);
      axX.rotation.z = -Math.PI / 2;
      axX.position.set(0.11, h / 2 + 0.09, 0);
      topCapGroup.add(axX);

      const axY = new THREE.Mesh(axisGeo, m.axisY);
      axY.position.set(0, h / 2 + 0.2, 0);
      topCapGroup.add(axY);

      const axZ = new THREE.Mesh(axisGeo, m.axisZ);
      axZ.rotation.x = Math.PI / 2;
      axZ.position.set(0, h / 2 + 0.09, 0.11);
      topCapGroup.add(axZ);
    } else if (type === 'servo') {
      // Deep anodized motor drive cooling fins + 3-phase U/V/W gold screw terminals
      const finGeo = this.trackDisposable(new THREE.BoxGeometry(w * 0.88, 0.16, 0.045));
      for (let i = -3; i <= 3; i++) {
        const fin = new THREE.Mesh(finGeo, m.darkAnodized);
        fin.position.set(0, h / 2 + 0.07, i * 0.105);
        fin.castShadow = true;
        topCapGroup.add(fin);
      }

      // Cobalt side accent bars
      const sideBarGeo = this.trackDisposable(new THREE.BoxGeometry(0.035, h * 0.72, d * 0.14));
      for (const sx of [-w / 2 - 0.008, w / 2 + 0.008]) {
        const bar = new THREE.Mesh(sideBarGeo, m.cobaltTrim);
        bar.position.set(sx, 0, d * 0.28);
        group.add(bar);
      }

      // 3-phase U/V/W gold screw terminals on front upper lip
      const termGeo = this.trackDisposable(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 12));
      for (let i = -1; i <= 1; i++) {
        const term = new THREE.Mesh(termGeo, m.gold);
        term.rotation.x = Math.PI / 2;
        term.position.set(i * 0.15, h / 2 - 0.14, d / 2 + 0.025);
        group.add(term);
      }
    }

    return { group, topCapGroup, statusLedMat, portInLocal, portOutLocal, rearPortLocal };
  }

  buildEtherCatCablesAndPackets() {
    const THREE = this.THREE;
    const entries = this.moduleEntries;
    if (entries.length < 2) return;

    this.tempTangent = new THREE.Vector3();
    this.upAxis = new THREE.Vector3(0, 1, 0);
    const packetGeo = this.trackDisposable(new THREE.CapsuleGeometry(0.032, 0.095, 6, 10));

    // Daisy-chain forward jumper cables (Node i OUT -> Node i+1 IN)
    for (let i = 0; i < entries.length - 1; i++) {
      const a = entries[i];
      const b = entries[i + 1];

      const pStart = new THREE.Vector3(
        a.baseX + a.portOutLocal.x,
        a.baseY + a.portOutLocal.y,
        a.portOutLocal.z
      );
      const pEnd = new THREE.Vector3(
        b.baseX + b.portInLocal.x,
        b.baseY + b.portInLocal.y,
        b.portInLocal.z
      );
      const midX = (pStart.x + pEnd.x) / 2;
      const midZ = Math.max(pStart.z, pEnd.z) + 0.28;
      const lowY = Math.min(pStart.y, pEnd.y) - 0.09;

      const curve = new THREE.CatmullRomCurve3([
        pStart,
        new THREE.Vector3(pStart.x + 0.06, lowY, midZ),
        new THREE.Vector3(midX, lowY - 0.04, midZ + 0.05),
        new THREE.Vector3(pEnd.x - 0.06, lowY, midZ),
        pEnd,
      ]);

      const outerTubeGeo = this.trackDisposable(new THREE.TubeGeometry(curve, 24, 0.028, 10, false));
      const outerTube = new THREE.Mesh(outerTubeGeo, this.sharedMats.cableJacket);
      outerTube.castShadow = true;
      this.forwardCableGroup.add(outerTube);

      // Subtle glowing inner optical core trace
      const coreTubeGeo = this.trackDisposable(new THREE.TubeGeometry(curve, 24, 0.011, 8, false));
      const coreTube = new THREE.Mesh(coreTubeGeo, this.sharedMats.cableSheathGlow);
      this.forwardCableGroup.add(coreTube);

      const curveIdx = this.cableCurves.length;
      this.cableCurves.push({ curve, isReturn: false });

      // 2 pulsing RxPDO command packets per daisy-chain hop
      for (let k = 0; k < 2; k++) {
        const orb = new THREE.Mesh(packetGeo, this.sharedMats.packetForward);
        this.forwardPacketGroup.add(orb);
        this.packetSprites.push({
          mesh: orb,
          curveIdx,
          t: (i * 0.23 + k * 0.5) % 1,
          speed: 0.72,
          isReturn: false,
        });
      }
    }

    // Rear full-duplex EtherCAT Return Ring (Last Node -> First Node along backplane)
    const first = entries[0];
    const last = entries[entries.length - 1];
    const retStart = new THREE.Vector3(last.baseX, last.baseY + last.rearPortLocal.y, -0.58);
    const retEnd = new THREE.Vector3(first.baseX, first.baseY + first.rearPortLocal.y, -0.58);
    const retCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(last.baseX, last.baseY + last.rearPortLocal.y, -last.d / 2),
      retStart,
      new THREE.Vector3((first.baseX + last.baseX) / 2, 0.44, -0.68),
      retEnd,
      new THREE.Vector3(first.baseX, first.baseY + first.rearPortLocal.y, -first.d / 2),
    ]);
    const retTubeGeo = this.trackDisposable(new THREE.TubeGeometry(retCurve, 36, 0.02, 8, false));
    const retTube = new THREE.Mesh(retTubeGeo, this.sharedMats.returnBusGlow);
    this.returnCableGroup.add(retTube);

    const retIdx = this.cableCurves.length;
    this.cableCurves.push({ curve: retCurve, isReturn: true });

    const retPacketCount = Math.min(6, Math.max(3, Math.floor(entries.length * 0.6)));
    for (let k = 0; k < retPacketCount; k++) {
      const mat = this.isOverload ? this.sharedMats.packetOverload : this.sharedMats.packetReturn;
      const orb = new THREE.Mesh(packetGeo, mat);
      orb.scale.setScalar(0.85);
      this.returnPacketGroup.add(orb);
      this.packetSprites.push({
        mesh: orb,
        curveIdx: retIdx,
        t: k / retPacketCount,
        speed: 0.34,
        isReturn: true,
      });
    }
  }

  updateSelectionVisual() {
    if (!this.selectionRing) return;
    const entry = this.moduleEntries.find((e) => e.uid === this.selectedUid);
    if (!entry) {
      this.selectionRing.visible = false;
      return;
    }
    this.selectionRing.visible = true;
    const scaleX = (entry.w + 0.24) / 0.736;
    const scaleZ = (entry.d + 0.24) / 0.736;
    this.selectionRing.scale.set(scaleX, scaleZ, 1);
  }

  setSelectedUid(uid) {
    this.selectedUid = uid;
    this.updateSelectionVisual();
  }

  setExploded(exploded) {
    this.explodeTarget = exploded ? 1 : 0;
  }

  setPacketsEnabled(enabled) {
    this.packetsEnabled = enabled;
    if (this.forwardPacketGroup) this.forwardPacketGroup.visible = enabled;
    if (this.returnPacketGroup) this.returnPacketGroup.visible = enabled;
  }

  setCleanroomTheme(cleanroom) {
    if (!this.scene || !this.THREE) return;
    const bgHex = cleanroom ? '#DCE3EC' : '#070B11';
    this.scene.background.set(bgHex);
    this.scene.fog.color.set(bgHex);
    this.scene.fog.density = cleanroom ? 0.014 : 0.024;
    if (this.floorMat) {
      this.floorMat.map = cleanroom ? this.lightFloorTex : this.darkFloorTex;
      this.floorMat.needsUpdate = true;
    }
    if (this.bloomPass) {
      this.bloomPass.strength = cleanroom ? 0.14 : 0.28;
    }
  }

  setCameraPreset(presetName) {
    if (!this.THREE) return;
    const THREE = this.THREE;
    const aspectBoost = this.camera.aspect < 1.35 ? 1.35 / Math.max(0.75, this.camera.aspect) : 1;
    const explodeBoost = this.explodeTarget > 0 ? 1.2 : 1;
    const distScale = Math.max(1, this.stackSpanX / 5.4) * aspectBoost * explodeBoost;

    if (presetName === 'macro') {
      const entry = this.moduleEntries.find((e) => e.uid === this.selectedUid) || this.moduleEntries[0];
      const fx = entry ? entry.group.position.x : 0;
      const fy = entry ? entry.baseY + 0.05 : 0.78;
      this.targetGoal = new THREE.Vector3(fx, fy, 0);
      this.camGoal = new THREE.Vector3(fx + 0.75, fy + 0.88, 3.25 * Math.min(1.3, aspectBoost));
      return;
    }

    const presets = {
      hero: {
        pos: new THREE.Vector3(0.75 * distScale, 3.05 * distScale, 7.8 * distScale),
        tgt: new THREE.Vector3(0, 0.66, 0),
      },
      top: {
        pos: new THREE.Vector3(0, 8.8 * distScale, 1.55 * distScale),
        tgt: new THREE.Vector3(0, 0.45, 0),
      },
      rear: {
        pos: new THREE.Vector3(-1.4 * distScale, 2.8 * distScale, -7.4 * distScale),
        tgt: new THREE.Vector3(0, 0.65, 0),
      },
    };
    const chosen = presets[presetName] || presets.hero;
    this.camGoal = chosen.pos.clone();
    this.targetGoal = chosen.tgt.clone();
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(this.canvas.clientWidth, 1);
    const height = Math.max(this.canvas.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    if (this.composer) this.composer.setSize(width, height);
  }

  stop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  start() {
    if (this.active || !this.renderer) return;
    this.active = true;
    this.clock.getDelta();
    this.animate();
  }

  animate() {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Smooth Explode Stack interpolation
    this.explodeProgress += (this.explodeTarget - this.explodeProgress) * Math.min(1, dt * 8);
    const spreadFactor = 1 + this.explodeProgress * 0.32;

    for (const entry of this.moduleEntries) {
      const isSelected = entry.uid === this.selectedUid;
      const targetX = entry.baseX * spreadFactor;
      const targetY = entry.baseY + (isSelected ? 0.09 : 0);
      entry.group.position.x += (targetX - entry.group.position.x) * Math.min(1, dt * 10);
      entry.group.position.y += (targetY - entry.group.position.y) * Math.min(1, dt * 10);

      // Lift heatsink / top crown cleanly on Explode mode
      entry.topCapGroup.position.y = this.explodeProgress * 0.24;

      // Pulse status LEDs (amber/rose pulse on PDU when thermal overload!)
      if (this.isOverload && entry.type === 'pdu') {
        const pulse = 1.6 + Math.sin(elapsed * 9.0) * 1.4;
        entry.statusLedMat.color.setHex(0xfb7185);
        entry.statusLedMat.emissive.setHex(0xfb7185);
        entry.statusLedMat.emissiveIntensity = pulse;
      } else {
        const accentHex = MODULE_CATALOG[entry.type].accent3D;
        entry.statusLedMat.color.setHex(accentHex);
        entry.statusLedMat.emissive.setHex(accentHex);
        entry.statusLedMat.emissiveIntensity = isSelected
          ? 2.8 + Math.sin(elapsed * 5.0) * 0.6
          : 1.7 + Math.sin(elapsed * 2.5 + entry.baseX) * 0.35;
      }

      if (isSelected && this.selectionRing) {
        this.selectionRing.position.x = entry.group.position.x;
        this.selectionRing.material.opacity = 0.65 + Math.sin(elapsed * 4.5) * 0.25;
      }
    }

    // Scale and separate forward (+Z) vs rear return (-Z) cables in Exploded CAD view
    if (this.forwardCableGroup) {
      this.forwardCableGroup.scale.x = spreadFactor;
      this.forwardCableGroup.position.z = this.explodeProgress * 0.16;
    }
    if (this.returnCableGroup) {
      this.returnCableGroup.scale.x = spreadFactor;
      this.returnCableGroup.position.z = -this.explodeProgress * 0.16;
    }
    if (this.forwardPacketGroup) {
      this.forwardPacketGroup.scale.x = spreadFactor;
      this.forwardPacketGroup.position.z = this.explodeProgress * 0.16;
      this.forwardPacketGroup.visible = this.packetsEnabled;
    }
    if (this.returnPacketGroup) {
      this.returnPacketGroup.scale.x = spreadFactor;
      this.returnPacketGroup.position.z = -this.explodeProgress * 0.16;
      this.returnPacketGroup.visible = this.packetsEnabled;
    }

    // Animate glowing EtherCAT telemetry capsules along daisy-chain curves
    if (this.packetsEnabled && this.packetSprites.length > 0) {
      const rateMult = this.cycleRateHz === 4000 ? 1.95 : 1.0;
      for (const pkt of this.packetSprites) {
        pkt.t = (pkt.t + dt * pkt.speed * rateMult) % 1;
        const curveEntry = this.cableCurves[pkt.curveIdx];
        if (curveEntry) {
          curveEntry.curve.getPointAt(pkt.t, pkt.mesh.position);
          curveEntry.curve.getTangentAt(pkt.t, this.tempTangent).normalize();
          pkt.mesh.quaternion.setFromUnitVectors(this.upAxis, this.tempTangent);
        }
      }
    }

    // Smooth camera preset glide
    if (this.camGoal && this.targetGoal) {
      this.camera.position.lerp(this.camGoal, Math.min(1, dt * 6));
      this.controls.target.lerp(this.targetGoal, Math.min(1, dt * 6));
      if (
        this.camera.position.distanceTo(this.camGoal) < 0.04 &&
        this.controls.target.distanceTo(this.targetGoal) < 0.04
      ) {
        this.camGoal = null;
        this.targetGoal = null;
      }
    }

    this.controls.update();
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

// ============================================================================
// 6. GRACEFUL INTERACTIVE CANVAS 2D SCHEMATIC FALLBACK ENGINE
// ============================================================================

class Canvas2DBusViewport {
  constructor(canvas, onSelectNode) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onSelectNode = onSelectNode;
    this.hitBoxes = [];
    this.metrics = null;
    this.stateRef = null;
    this.active = false;
    this.rafId = null;
    this.startTime = performance.now();

    this.canvas.addEventListener('click', (e) => {
      if (!this.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      for (const box of this.hitBoxes) {
        if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
          if (this.onSelectNode) this.onSelectNode(box.uid);
          return;
        }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.active) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = this.hitBoxes.some(
        (box) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h
      );
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });
  }

  updateData(metrics, currentState) {
    this.metrics = metrics;
    this.stateRef = currentState;
    if (this.active) this.renderFrame(performance.now());
  }

  resize() {
    if (!this.active) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(this.canvas.clientWidth, 300);
    const h = Math.max(this.canvas.clientHeight, 260);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.resize();
    const tick = (now) => {
      if (!this.active) return;
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderFrame(now) {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth || 720;
    const h = this.canvas.clientHeight || 480;
    const cleanroom = Boolean(this.stateRef?.cleanroom);
    const elapsed = (now - this.startTime) / 1000;

    // Background & precision CAD grid
    ctx.fillStyle = cleanroom ? '#DCE3EC' : '#070C14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = cleanroom ? 'rgba(15, 23, 42, 0.08)' : 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let gx = 0; gx < w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const nodes = this.metrics?.enrichedNodes || [];
    this.hitBoxes = [];

    const railY = h * 0.66;
    const marginX = w < 520 ? 16 : 36;
    const availW = Math.max(120, w - marginX * 2);

    // Draw DIN / Carbon Composite Mounting Rail
    ctx.fillStyle = cleanroom ? '#475569' : '#1E293B';
    ctx.fillRect(marginX - 8, railY, availW + 16, 18);
    ctx.fillStyle = cleanroom ? '#94A3B8' : '#38BDF8';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(marginX - 8, railY + 2, availW + 16, 3);
    ctx.globalAlpha = 1;

    if (nodes.length === 0) {
      ctx.fillStyle = cleanroom ? '#334155' : '#9FB2C9';
      ctx.font = `600 ${w < 520 ? 10.5 : 13}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('DIN / CARBON RAIL EMPTY — ADD MODULES TO CONFIGURE BUS', w / 2, railY - 36);
      ctx.textAlign = 'left';
      return;
    }

    // Proportional gap & unit scaling guarantees 10–14 nodes fit cleanly inside availW at 390px and 1280px
    const depthDx = Math.min(10, Math.max(3, Math.floor(availW / Math.max(1, nodes.length * 8))));
    const depthDy = -depthDx;
    const fitW = Math.max(100, availW - depthDx);
    const baseGap = nodes.length > 7 ? Math.max(3, Math.round(10 * (7 / nodes.length))) : 10;
    const explodeGap = this.stateRef?.exploded
      ? Math.min(18, Math.max(5, Math.round(baseGap * 1.65)))
      : baseGap;
    const totalRelW = nodes.reduce((sum, n) => sum + n.spec.width3D, 0);
    const maxModuleW = (fitW - explodeGap * Math.max(0, nodes.length - 1)) / Math.max(0.5, totalRelW);
    const unitPx = Math.min(108, Math.min(maxModuleW, Math.max(16, maxModuleW)));
    const totalPxW = totalRelW * unitPx + explodeGap * Math.max(0, nodes.length - 1);
    let cx = marginX + (fitW - totalPxW) / 2;

    const portCoords = [];
    const isOverload = this.metrics?.thermalStatus === 'overload';

    // Draw isometric-chamfered hardware blocks
    for (const n of nodes) {
      const bw = n.spec.width3D * unitPx;
      const bh = n.spec.size3D.h * Math.min(132, Math.max(66, unitPx * 1.25));
      const isSelected = n.uid === this.stateRef?.selectedUid;
      const lift = isSelected ? 10 : 0;
      const bx = cx;
      const by = railY - bh - lift;

      // Top isometric bevel cap
      ctx.fillStyle = cleanroom ? '#CBD5E1' : '#253247';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + depthDx, by + depthDy);
      ctx.lineTo(bx + bw + depthDx, by + depthDy);
      ctx.lineTo(bx + bw, by);
      ctx.closePath();
      ctx.fill();

      // Right isometric side face
      ctx.fillStyle = cleanroom ? '#94A3B8' : '#141D2C';
      ctx.beginPath();
      ctx.moveTo(bx + bw, by);
      ctx.lineTo(bx + bw + depthDx, by + depthDy);
      ctx.lineTo(bx + bw + depthDx, by + bh + depthDy);
      ctx.lineTo(bx + bw, by + bh);
      ctx.closePath();
      ctx.fill();

      // Main anodized front fascia
      ctx.fillStyle = cleanroom ? '#F8FAFC' : '#121B2B';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = isSelected
        ? '#38BDF8'
        : isOverload && n.type === 'pdu'
          ? '#FB7185'
          : cleanroom
            ? '#64748B'
            : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = isSelected ? 2.5 : 1.25;
      ctx.strokeRect(bx, by, bw, bh);

      // Top category color stripe
      ctx.fillStyle = isOverload && n.type === 'pdu' ? '#FB7185' : n.spec.accentHex;
      const padX = bw < 26 ? 2 : 4;
      ctx.fillRect(bx + padX, by + 4, Math.max(4, bw - padX * 2), 5);

      // Text telemetry inside block (gracefully scales down for ultra-dense 14-node mobile rails)
      ctx.textAlign = 'center';
      if (bw >= 30) {
        const shortBadge =
          bw < 46
            ? n.type === 'compute'
              ? 'MCU'
              : n.type === 'battery'
                ? 'BAT'
                : n.type === 'pdu'
                  ? 'PDU'
                  : n.type === 'imu'
                    ? 'IMU'
                    : 'FOC'
            : bw < 54 && n.type === 'imu'
              ? 'IMU'
              : bw < 56 && n.type === 'pdu'
                ? 'PDU'
                : n.spec.badge;
        const titlePx = Math.min(11, Math.max(7.5, Math.floor(bw / 5.6)));
        ctx.fillStyle = cleanroom ? '#0F172A' : '#F1F6FC';
        ctx.font = `700 ${titlePx}px "JetBrains Mono", monospace`;
        ctx.fillText(shortBadge, bx + bw / 2, by + 23);

        if (bh >= 60 && bw >= 40) {
          const addrPx = Math.min(9.5, Math.max(7, Math.floor(bw / 7.2)));
          ctx.fillStyle = cleanroom ? '#0369A1' : '#7DD3FC';
          ctx.font = `600 ${addrPx}px "JetBrains Mono", monospace`;
          ctx.fillText(n.stationAddress, bx + bw / 2, by + 37);
        }
      } else {
        ctx.fillStyle = cleanroom ? '#0F172A' : '#F1F6FC';
        ctx.font = '700 7.5px "JetBrains Mono", monospace';
        ctx.fillText(`#${n.slotIndex}`, bx + bw / 2, by + 22);
      }

      if (bw >= 62) {
        ctx.fillStyle = cleanroom ? '#334155' : '#9FB2C9';
        ctx.font = '500 9px "JetBrains Mono", monospace';
        const subText = n.type === 'pdu' ? `${n.spec.ratedOutputW}W` : `${n.spec.massG}g`;
        ctx.fillText(subText, bx + bw / 2, by + bh - 24);
      }

      // Port dots
      const dotR = bw < 28 ? 2 : 3.2;
      const pIn = { x: bx + Math.min(14, bw * 0.24), y: by + bh - 9 };
      const pOut = { x: bx + bw - Math.min(14, bw * 0.24), y: by + bh - 9 };
      for (const p of [pIn, pOut]) {
        ctx.fillStyle = '#EAB308';
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      portCoords.push({ in: pIn, out: pOut, cx: bx + bw / 2 });

      this.hitBoxes.push({ uid: n.uid, x: bx, y: by, w: bw, h: bh });
      cx += bw + explodeGap;
    }

    // Draw curved EtherCAT daisy-chain cables & animated glowing packets
    const rateMult = this.stateRef?.cycleRateHz === 4000 ? 1.95 : 1.0;
    const showPackets = this.stateRef?.packetsEnabled !== false;

    for (let i = 0; i < portCoords.length - 1; i++) {
      const p0 = portCoords[i].out;
      const p1 = portCoords[i + 1].in;
      const midX = (p0.x + p1.x) / 2;
      const ctrlY = Math.max(p0.y, p1.y) + 34;

      ctx.strokeStyle = cleanroom ? '#0284C7' : '#38BDF8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(midX, ctrlY, p1.x, p1.y);
      ctx.stroke();

      if (showPackets) {
        const t = (elapsed * 0.85 * rateMult + i * 0.24) % 1;
        const inv = 1 - t;
        const px = inv * inv * p0.x + 2 * inv * t * midX + t * t * p1.x;
        const py = inv * inv * p0.y + 2 * inv * t * ctrlY + t * t * p1.y;
        ctx.save();
        ctx.fillStyle = '#7DD3FC';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Full-duplex return ring bus line beneath DIN rail
    if (portCoords.length >= 2) {
      const firstX = portCoords[0].cx;
      const lastX = portCoords[portCoords.length - 1].cx;
      const retY = railY + 38;
      ctx.strokeStyle = isOverload ? '#FB7185' : '#10B981';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(lastX, railY + 18);
      ctx.lineTo(lastX, retY);
      ctx.lineTo(firstX, retY);
      ctx.lineTo(firstX, railY + 18);
      ctx.stroke();
      ctx.setLineDash([]);

      if (showPackets) {
        for (let k = 0; k < 3; k++) {
          const t = (elapsed * 0.45 * rateMult + k / 3) % 1;
          const rx = lastX + (firstX - lastX) * t;
          ctx.save();
          ctx.fillStyle = isOverload ? '#FDA4AF' : '#6EE7B7';
          ctx.shadowColor = isOverload ? '#FB7185' : '#10B981';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(rx, retY, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    ctx.textAlign = 'left';
  }
}

// ============================================================================
// 7. UI CONTROLLER & ACCESSIBLE DOM ORCHESTRATION
// ============================================================================

const dom = {
  announcer: document.getElementById('live-announcer'),
  catalogList: document.getElementById('catalog-list'),
  stackList: document.getElementById('stack-list'),
  stackCountBadge: document.getElementById('stack-count-badge'),
  clearStackBtn: document.getElementById('clear-stack-btn'),
  canvas3d: document.getElementById('stage-canvas-3d'),
  canvas2d: document.getElementById('stage-canvas-2d'),
  camStrip: document.getElementById('cam-strip'),
  busStatusDot: document.getElementById('bus-status-dot'),
  busStatusText: document.getElementById('bus-status-text'),
  engineBadge: document.getElementById('engine-badge'),
  thermalBanner: document.getElementById('thermal-banner'),
  thermalBannerIcon: document.getElementById('thermal-banner-icon'),
  thermalBannerText: document.getElementById('thermal-banner-text'),
  metricMass: document.getElementById('metric-mass'),
  metricMassSub: document.getElementById('metric-mass-sub'),
  metricPower: document.getElementById('metric-power'),
  metricPowerSub: document.getElementById('metric-power-sub'),
  metricRuntime: document.getElementById('metric-runtime'),
  metricRuntimeSub: document.getElementById('metric-runtime-sub'),
  metricRateTag: document.getElementById('metric-rate-tag'),
  metricBandwidth: document.getElementById('metric-bandwidth'),
  metricBandwidthBar: document.getElementById('metric-bandwidth-bar'),
  metricBandwidthSub: document.getElementById('metric-bandwidth-sub'),
  metricJitter: document.getElementById('metric-jitter'),
  metricJitterSub: document.getElementById('metric-jitter-sub'),
  metricThermalCard: document.getElementById('metric-thermal-card'),
  metricThermal: document.getElementById('metric-thermal'),
  metricThermalSub: document.getElementById('metric-thermal-sub'),
  inspectorAddr: document.getElementById('inspector-addr'),
  inspectorBody: document.getElementById('inspector-body'),
  codeTsOutput: document.getElementById('code-ts-output'),
  codeJsonOutput: document.getElementById('code-json-output'),
  panelCodeTs: document.getElementById('panel-code-ts'),
  panelCodeJson: document.getElementById('panel-code-json'),
  copyCodeBtn: document.getElementById('copy-code-btn'),
  exportBomBtn: document.getElementById('export-bom-btn'),
  explodeBtn: document.getElementById('explode-btn'),
  packetsBtn: document.getElementById('packets-btn'),
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeLabel: document.getElementById('theme-label'),
  rendererToggleBtn: document.getElementById('renderer-toggle-btn'),
  rendererToggleLabel: document.getElementById('renderer-toggle-label'),
};

let lastMetrics = null;
let lastTsCode = '';
let lastJsonCode = '';
let viewport3d = null;
let viewport2d = null;
let draggedUid = null;

function announce(message) {
  dom.announcer.textContent = '';
  requestAnimationFrame(() => {
    dom.announcer.textContent = message;
  });
}

function renderCatalog() {
  dom.catalogList.innerHTML = '';
  for (const type of CATALOG_ORDER) {
    const def = MODULE_CATALOG[type];
    const card = document.createElement('div');
    card.className = 'catalog-card';
    card.setAttribute('role', 'listitem');

    const stripe = document.createElement('span');
    stripe.className = 'cat-stripe';
    stripe.style.background = def.accentHex;
    stripe.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'cat-info';
    info.innerHTML = `
      <div class="cat-name">${escapeHtml(def.name)}</div>
      <div class="cat-specs">${escapeHtml(def.summary)}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'cat-actions';

    if (def.variants) {
      for (const variantKey of Object.keys(def.variants)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'add-btn';
        btn.textContent = `+${variantKey}`;
        btn.setAttribute('aria-label', `Add ${def.name} ${variantKey} to bus stack`);
        btn.addEventListener('click', () => addModule(type, { variant: variantKey }));
        actions.appendChild(btn);
      }
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'add-btn';
      btn.textContent = '+ Add';
      btn.setAttribute('aria-label', `Add ${def.name} to bus stack`);
      btn.addEventListener('click', () => addModule(type));
      actions.appendChild(btn);
    }

    card.append(stripe, info, actions);
    dom.catalogList.appendChild(card);
  }
}

function renderStackList(metrics) {
  dom.stackCountBadge.textContent = `${metrics.nodeCount} / ${MAX_STACK_NODES}`;
  dom.stackList.innerHTML = '';

  if (metrics.enrichedNodes.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-stack-card';
    empty.innerHTML = `
      <p>No hardware nodes snapped on DIN rail.</p>
      <button type="button" class="action-btn action-btn--primary" id="reload-quadruped-btn">
        Load Quadruped Leg Pod
      </button>
    `;
    dom.stackList.appendChild(empty);
    const btn = empty.querySelector('#reload-quadruped-btn');
    if (btn) btn.addEventListener('click', () => applyPreset('quadruped'));
    return;
  }

  metrics.enrichedNodes.forEach((n, index) => {
    const li = document.createElement('li');
    li.className = `stack-item${n.uid === state.selectedUid ? ' is-selected' : ''}`;
    li.draggable = true;
    li.dataset.uid = n.uid;

    // HTML5 drag-and-drop reorder support
    li.addEventListener('dragstart', (e) => {
      draggedUid = n.uid;
      li.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', n.uid);
      }
    });
    li.addEventListener('dragend', () => {
      draggedUid = null;
      li.classList.remove('is-dragging');
      dom.stackList.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
    });
    li.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (draggedUid && draggedUid !== n.uid) li.classList.add('is-drag-over');
    });
    li.addEventListener('dragleave', () => li.classList.remove('is-drag-over'));
    li.addEventListener('drop', (e) => {
      e.preventDefault();
      li.classList.remove('is-drag-over');
      if (draggedUid && draggedUid !== n.uid) {
        reorderByUid(draggedUid, n.uid);
      }
    });

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'stack-select-btn';
    selectBtn.setAttribute('aria-pressed', String(n.uid === state.selectedUid));
    selectBtn.innerHTML = `
      <span class="slot-pill" style="border-left:3px solid ${n.spec.accentHex}">#${index}</span>
      <span class="stack-meta">
        <span class="stack-name">${escapeHtml(n.spec.displayName)}</span>
        <span class="stack-sub">${n.stationAddress} · ${n.spec.massG}g · ${n.type === 'pdu' ? `${n.spec.ratedOutputW}W rail` : `${n.spec.contW}W / ${n.spec.peakW}W`}</span>
      </span>
    `;
    selectBtn.addEventListener('click', () => selectNode(n.uid));

    const ctrlWrap = document.createElement('div');
    ctrlWrap.className = 'stack-node-controls';

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'mini-btn';
    upBtn.dataset.move = 'up';
    upBtn.textContent = '↑';
    upBtn.disabled = index === 0;
    upBtn.setAttribute('aria-label', `Move ${n.spec.displayName} earlier in EtherCAT ring`);
    upBtn.addEventListener('click', () => moveNode(n.uid, -1, 'up'));

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'mini-btn';
    downBtn.dataset.move = 'down';
    downBtn.textContent = '↓';
    downBtn.disabled = index === metrics.enrichedNodes.length - 1;
    downBtn.setAttribute('aria-label', `Move ${n.spec.displayName} later in EtherCAT ring`);
    downBtn.addEventListener('click', () => moveNode(n.uid, 1, 'down'));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'mini-btn danger';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', `Remove ${n.spec.displayName} from rail`);
    delBtn.addEventListener('click', () => removeNode(n.uid));

    ctrlWrap.append(upBtn, downBtn, delBtn);
    li.append(selectBtn, ctrlWrap);
    dom.stackList.appendChild(li);
  });
}

function renderTelemetry(metrics) {
  dom.metricMass.textContent = `${metrics.totalMassG.toLocaleString()} g`;
  dom.metricMassSub.textContent = `${metrics.totalMassKg.toFixed(2)} kg · ${metrics.nodeCount} node${metrics.nodeCount === 1 ? '' : 's'}`;

  dom.metricPower.textContent = `${metrics.totalContW} / ${metrics.totalPeakW} W`;
  dom.metricPowerSub.textContent = `48V Rail · ${metrics.counts.servoCount} FOC drive${metrics.counts.servoCount === 1 ? '' : 's'}`;

  if (metrics.batteryRuntimeMin !== null) {
    const hrs = Math.floor(metrics.batteryRuntimeMin / 60);
    const mins = metrics.batteryRuntimeMin % 60;
    dom.metricRuntime.textContent = `${metrics.batteryRuntimeMin} min`;
    dom.metricRuntimeSub.textContent = `${hrs}h ${String(mins).padStart(2, '0')}m · ${metrics.totalBatteryWh} Wh LiFePO4`;
  } else if (metrics.nodeCount === 0) {
    dom.metricRuntime.textContent = '—';
    dom.metricRuntimeSub.textContent = 'No load configured';
  } else {
    dom.metricRuntime.textContent = 'External PSU';
    dom.metricRuntimeSub.textContent = 'Tethered 48V DC (0 packs)';
  }

  const rateKhz = state.cycleRateHz / 1000;
  dom.metricRateTag.textContent = `${rateKhz} kHz`;
  dom.metricBandwidth.textContent = `${metrics.busUtilPct.toFixed(1)}%`;
  dom.metricBandwidthBar.style.width = `${Math.min(100, metrics.busUtilPct)}%`;
  dom.metricBandwidthBar.style.background =
    metrics.busOversubscribed || metrics.busUtilPct > 80
      ? 'var(--danger)'
      : metrics.busUtilPct >= 60
        ? 'var(--amber)'
        : 'var(--accent)';
  dom.metricBandwidthSub.textContent = `${metrics.busMbps.toFixed(2)} / 100 Mbps · ${metrics.wireBytesPerCycle} B/cyc`;

  dom.metricJitter.textContent = `${metrics.cycleJitterUs.toFixed(2)} µs`;
  dom.metricJitterSub.textContent = `DC Sync · ${metrics.nodeCount} PHY hop${metrics.nodeCount === 1 ? '' : 's'}`;

  // Thermal / PDU Margin Card (strictly PDU/power math — independent of Master/bus faults)
  dom.metricThermalCard.classList.remove('is-nominal', 'is-caution', 'is-overload');
  if (metrics.thermalStatus === 'overload') {
    dom.metricThermalCard.classList.add('is-overload');
    dom.metricThermal.textContent =
      metrics.totalPduRatingW === 0 ? 'NO PDU' : `${Math.abs(metrics.peakHeadroomW).toFixed(1)} W OVER`;
    dom.metricThermalSub.textContent = `${metrics.totalPeakW}W pk vs ${metrics.totalPduRatingW}W PDU`;
  } else if (metrics.thermalStatus === 'caution') {
    dom.metricThermalCard.classList.add('is-caution');
    dom.metricThermal.textContent = `+${metrics.peakHeadroomW.toFixed(1)} W TIGHT`;
    dom.metricThermalSub.textContent = `${metrics.totalPduRatingW}W PDU capacity`;
  } else if (metrics.thermalStatus === 'idle') {
    dom.metricThermal.textContent = 'Idle';
    dom.metricThermalSub.textContent = 'Rail unpopulated';
  } else {
    dom.metricThermalCard.classList.add('is-nominal');
    dom.metricThermal.textContent = `+${metrics.peakHeadroomW.toFixed(1)} W OK`;
    dom.metricThermalSub.textContent = `${metrics.totalPduRatingW}W PDU nominal`;
  }

  // Bus Status Pill & Indicator Dot (combines idle, thermal, and bus topology health cleanly)
  dom.busStatusDot.classList.remove('is-idle', 'is-warn', 'is-danger');
  if (metrics.nodeCount === 0) {
    dom.busStatusDot.classList.add('is-idle');
    dom.busStatusText.textContent = 'RAIL EMPTY · STANDBY · 0 NODES';
  } else {
    const hasCritical = metrics.thermalStatus === 'overload' || metrics.busStatus === 'fault';
    const hasCaution = metrics.thermalStatus === 'caution' || metrics.busStatus === 'caution';
    if (hasCritical) {
      dom.busStatusDot.classList.add('is-danger');
    } else if (hasCaution) {
      dom.busStatusDot.classList.add('is-warn');
    }
    const statusSuffix = metrics.busStatus === 'fault' ? ' · BUS FAULT' : '';
    dom.busStatusText.textContent = `100BASE-TX ETHERCAT RING · ${rateKhz} kHz DC SYNC · ${metrics.nodeCount} NODES${statusSuffix}`;
  }

  // Multi-Fault Advisory Banner
  if (metrics.advisories.length > 0) {
    dom.thermalBanner.classList.remove('is-hidden', 'is-caution', 'is-idle');
    const hasDanger = metrics.advisories.some((a) => a.severity === 'overload' || a.severity === 'fault');
    const isIdleOnly = metrics.advisories.every((a) => a.severity === 'idle');
    if (isIdleOnly) {
      dom.thermalBanner.classList.add('is-idle');
      dom.thermalBannerIcon.textContent = '○';
    } else if (!hasDanger) {
      dom.thermalBanner.classList.add('is-caution');
      dom.thermalBannerIcon.textContent = '▲';
    } else {
      dom.thermalBannerIcon.textContent = '▲';
    }
    dom.thermalBannerText.innerHTML = metrics.advisories
      .map((a) => `<div class="thermal-banner-item" data-advisory="${escapeHtml(a.code)}">${escapeHtml(a.message)}</div>`)
      .join('');
  } else {
    dom.thermalBanner.classList.add('is-hidden');
  }
}

function renderInspector(metrics) {
  const selected =
    metrics.enrichedNodes.find((n) => n.uid === state.selectedUid) || metrics.enrichedNodes[0] || null;

  if (!selected) {
    dom.inspectorAddr.textContent = 'NONE';
    dom.inspectorBody.innerHTML = `
      <p class="inspector-desc">Select or snap a hardware module onto the DIN/carbon rail to inspect its physical pinout, power envelope, and cyclic EtherCAT PDO register mapping.</p>
    `;
    return;
  }

  state.selectedUid = selected.uid;
  dom.inspectorAddr.textContent = `SLOT ${selected.slotIndex} · ${selected.stationAddress}`;

  const spec = selected.spec;
  const variantHtml = spec.variants
    ? `
      <div class="variant-row">
        <span class="variant-label">PDU Power Rating</span>
        <div class="variant-btns" role="group" aria-label="Power distribution rating">
          ${Object.keys(spec.variants)
            .map((vKey) => {
              const safeKey = escapeHtml(vKey);
              return `
              <button type="button" class="seg-chip${selected.variant === vKey ? ' is-active' : ''}" data-variant="${safeKey}" aria-pressed="${selected.variant === vKey}">
                ${safeKey}
              </button>`;
            })
            .join('')}
        </div>
      </div>
    `
    : '';

  const powerMetricVal =
    selected.type === 'pdu'
      ? `${spec.ratedOutputW} W Rated`
      : selected.type === 'battery'
        ? `48V 10Ah (480 Wh)`
        : `${spec.contW} W / ${spec.peakW} W`;

  const pinoutRows = spec.pinout
    .map(
      (p) => `
      <tr>
        <td>${escapeHtml(p.pin)}</td>
        <td>${escapeHtml(p.signal)}</td>
        <td>${escapeHtml(p.note)}</td>
      </tr>`
    )
    .join('');

  const pdoRows = spec.pdos
    .map(
      (r) => `
      <tr>
        <td>${escapeHtml(r.index)}</td>
        <td>${escapeHtml(r.dir)} (${escapeHtml(r.width)})</td>
        <td>${escapeHtml(r.field)}</td>
      </tr>`
    )
    .join('');

  dom.inspectorBody.innerHTML = `
    <div class="inspector-title-row">
      <div>
        <div class="inspector-name">${escapeHtml(spec.displayName)}</div>
        <div class="inspector-sku">${escapeHtml(spec.sku)} · ${escapeHtml(spec.category)}</div>
      </div>
    </div>
    <p class="inspector-desc">${escapeHtml(spec.description)}</p>
    ${variantHtml}
    <div class="spec-kv-grid">
      <div class="spec-kv"><span>Mass</span><strong>${spec.massG.toLocaleString()} g</strong></div>
      <div class="spec-kv"><span>Power Spec</span><strong>${escapeHtml(powerMetricVal)}</strong></div>
      <div class="spec-kv"><span>Cyclic PDO</span><strong>${spec.txPdoBytes}B Tx / ${spec.rxPdoBytes}B Rx</strong></div>
      <div class="spec-kv"><span>Frame Offset</span><strong>+${selected.pdoOffsetBytes} bytes</strong></div>
    </div>
    <div>
      <div class="inspector-subhead">Physical Connector Pinout</div>
      <table class="pinout-table">
        <thead><tr><th>Pin</th><th>Signal</th><th>Function</th></tr></thead>
        <tbody>${pinoutRows}</tbody>
      </table>
    </div>
    <div>
      <div class="inspector-subhead">EtherCAT Cyclic PDO Mapping</div>
      <table class="pinout-table">
        <thead><tr><th>Index</th><th>Dir</th><th>Mapped Registers</th></tr></thead>
        <tbody>${pdoRows}</tbody>
      </table>
    </div>
  `;

  if (spec.variants) {
    dom.inspectorBody.querySelectorAll('[data-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenVariant = btn.dataset.variant;
        const targetNode = state.nodes.find((item) => item.uid === selected.uid);
        if (targetNode && targetNode.variant !== chosenVariant) {
          targetNode.variant = chosenVariant;
          targetNode.customLabel = `48V PDU (${chosenVariant})`;
          syncAll({ rebuild3D: true });
          const nextFocus = dom.inspectorBody.querySelector(`[data-variant="${CSS.escape(chosenVariant)}"]`);
          if (nextFocus) nextFocus.focus();
          announce(`Updated Power Distribution Module to ${chosenVariant} rating.`);
        }
      });
    });
  }
}

function renderPlayground(metrics) {
  lastTsCode = generateTypeScriptSdk(state, metrics);
  const manifestObj = buildManifestObject(state, metrics);
  lastJsonCode = JSON.stringify(manifestObj, null, 2);

  dom.codeTsOutput.innerHTML = highlightCode(lastTsCode, 'ts');
  dom.codeJsonOutput.innerHTML = highlightCode(lastJsonCode, 'json');
}

function syncAll({ rebuild3D = true } = {}) {
  if (state.nodes.length > 0 && !state.nodes.some((n) => n.uid === state.selectedUid)) {
    state.selectedUid = state.nodes[0].uid;
  } else if (state.nodes.length === 0) {
    state.selectedUid = null;
  }

  lastMetrics = computeBusMetrics(state);
  renderStackList(lastMetrics);
  renderTelemetry(lastMetrics);
  renderInspector(lastMetrics);
  renderPlayground(lastMetrics);

  if (viewport3d && state.rendererMode === '3d') {
    if (rebuild3D) {
      viewport3d.rebuildStack(lastMetrics, state);
    } else {
      viewport3d.setSelectedUid(state.selectedUid);
    }
  }
  if (viewport2d) {
    viewport2d.updateData(lastMetrics, state);
  }
}

// ============================================================================
// 8. STACK MUTATION HANDLERS
// ============================================================================

function addModule(type, options = {}) {
  if (state.nodes.length >= MAX_STACK_NODES) {
    announce(`DIN rail maximum capacity reached (${MAX_STACK_NODES} modules).`);
    return;
  }
  state.presetId = 'custom';
  updatePresetButtons();
  const node = createNodeInstance(type, options);
  state.nodes.push(node);
  state.selectedUid = node.uid;
  syncAll({ rebuild3D: true });
  const spec = getNodeSpecs(node);
  announce(`Added ${spec.displayName} at slot ${state.nodes.length - 1}.`);
}

function removeNode(uid) {
  const idx = state.nodes.findIndex((n) => n.uid === uid);
  if (idx === -1) return;
  const spec = getNodeSpecs(state.nodes[idx]);
  state.nodes.splice(idx, 1);
  state.presetId = 'custom';
  updatePresetButtons();
  if (state.selectedUid === uid) {
    state.selectedUid = state.nodes[Math.min(idx, state.nodes.length - 1)]?.uid || null;
  }
  syncAll({ rebuild3D: true });
  announce(`Removed ${spec.displayName} from DIN rail.`);
}

function moveNode(uid, delta, triggerDir = null) {
  const idx = state.nodes.findIndex((n) => n.uid === uid);
  const nextIdx = idx + delta;
  if (idx === -1 || nextIdx < 0 || nextIdx >= state.nodes.length) return;
  const [moved] = state.nodes.splice(idx, 1);
  state.nodes.splice(nextIdx, 0, moved);
  state.presetId = 'custom';
  updatePresetButtons();
  syncAll({ rebuild3D: true });

  // Restore keyboard focus cleanly to the moved node's reorder control
  if (triggerDir) {
    const movedRow = dom.stackList.querySelector(`.stack-item[data-uid="${CSS.escape(uid)}"]`);
    if (movedRow) {
      const sameBtn = movedRow.querySelector(`button[data-move="${triggerDir}"]`);
      const fallbackDir = triggerDir === 'up' ? 'down' : 'up';
      const fallbackBtn = movedRow.querySelector(`button[data-move="${fallbackDir}"]`);
      const targetFocus = sameBtn && !sameBtn.disabled ? sameBtn : fallbackBtn && !fallbackBtn.disabled ? fallbackBtn : movedRow.querySelector('.stack-select-btn');
      if (targetFocus) targetFocus.focus();
    }
  }
  announce(`Moved ${getNodeSpecs(moved).displayName} to slot ${nextIdx}.`);
}

function reorderByUid(sourceUid, targetUid) {
  const fromIdx = state.nodes.findIndex((n) => n.uid === sourceUid);
  const toIdx = state.nodes.findIndex((n) => n.uid === targetUid);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
  const [moved] = state.nodes.splice(fromIdx, 1);
  state.nodes.splice(toIdx, 0, moved);
  state.presetId = 'custom';
  updatePresetButtons();
  syncAll({ rebuild3D: true });
  announce(`Reordered ${getNodeSpecs(moved).displayName} to slot ${toIdx}.`);
}

function selectNode(uid) {
  if (state.selectedUid === uid) return;
  state.selectedUid = uid;
  syncAll({ rebuild3D: false });
  const node = lastMetrics.enrichedNodes.find((n) => n.uid === uid);
  if (node) {
    announce(`Selected slot ${node.slotIndex}: ${node.spec.displayName}, address ${node.stationAddress}.`);
  }
}

function updatePresetButtons() {
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    const active = btn.dataset.preset === state.presetId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function updateCycleButtons() {
  document.querySelectorAll('[data-rate]').forEach((btn) => {
    const active = Number(btn.dataset.rate) === state.cycleRateHz;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function setCameraView(viewName, { announceChange = false } = {}) {
  state.cameraView = viewName;
  let activeLabel = viewName;
  document.querySelectorAll('.cam-btn[data-cam]').forEach((b) => {
    const active = b.dataset.cam === viewName;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
    if (active) activeLabel = b.textContent;
  });
  if (viewport3d && state.rendererMode === '3d') {
    viewport3d.setCameraPreset(viewName);
  }
  if (announceChange) {
    announce(`Camera moved to ${activeLabel} view.`);
  }
}

function applyPreset(presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) return;
  state.presetId = preset.id;
  state.cycleRateHz = preset.cycleRateHz;
  state.nodes = preset.modules.map((m) => createNodeInstance(m.type, { variant: m.variant, label: m.label }));
  state.selectedUid = state.nodes[0]?.uid || null;
  updatePresetButtons();
  updateCycleButtons();
  syncAll({ rebuild3D: true });
  setCameraView('hero');
  announce(`Loaded ${preset.name} topology with ${state.nodes.length} modules at ${state.cycleRateHz / 1000} kHz.`);
}

// ============================================================================
// 9. RENDERER SWITCHING (WEBGL 3D <-> GRACEFUL CANVAS 2D FALLBACK)
// ============================================================================

function setCamStripVisible(visible) {
  if (!dom.camStrip) return;
  dom.camStrip.hidden = !visible;
  dom.camStrip.querySelectorAll('button').forEach((btn) => {
    btn.disabled = !visible;
  });
}

function activateCanvas2D(reason = null) {
  state.rendererMode = '2d';
  if (reason) {
    state.webglAvailable = false;
    state.webglReason = reason;
  }
  if (viewport3d) viewport3d.stop();

  dom.canvas3d.classList.add('is-hidden');
  dom.canvas2d.classList.remove('is-hidden');
  setCamStripVisible(false);

  if (!viewport2d) {
    viewport2d = new Canvas2DBusViewport(dom.canvas2d, (uid) => selectNode(uid));
  }
  viewport2d.start();
  viewport2d.updateData(lastMetrics, state);

  dom.engineBadge.textContent = state.webglAvailable
    ? 'Canvas 2D Schematic · 60fps'
    : 'WebGL Disabled · Canvas 2D Active';
  dom.rendererToggleLabel.textContent = state.webglAvailable ? '3D WebGL' : '2D Active';
  dom.rendererToggleBtn.setAttribute('aria-pressed', 'true');
  dom.rendererToggleBtn.disabled = !state.webglAvailable;
}

async function activateWebGL3D() {
  if (!state.webglAvailable) return false;

  if (!viewport3d) {
    dom.rendererToggleBtn.disabled = true;
    try {
      const vp = new ThreeBusViewport(
        dom.canvas3d,
        (uid) => selectNode(uid),
        (reason) => activateCanvas2D(reason)
      );
      await vp.init();
      viewport3d = vp;
    } catch (err) {
      console.warn('[EtherBus 3D] Falling back to Canvas 2D schematic:', err?.message || err);
      activateCanvas2D(err?.message || 'WebGL unavailable');
      return false;
    }
  }

  state.rendererMode = '3d';
  if (viewport2d) viewport2d.stop();

  dom.canvas2d.classList.add('is-hidden');
  dom.canvas3d.classList.remove('is-hidden');
  setCamStripVisible(true);

  viewport3d.setCleanroomTheme(state.cleanroom);
  viewport3d.setExploded(state.exploded);
  viewport3d.setPacketsEnabled(state.packetsEnabled);
  viewport3d.resize();
  viewport3d.rebuildStack(lastMetrics, state);
  viewport3d.setCameraPreset(state.cameraView);
  viewport3d.start();

  dom.engineBadge.textContent = 'Three.js r170 PBR · 60fps';
  dom.rendererToggleLabel.textContent = '2D View';
  dom.rendererToggleBtn.setAttribute('aria-pressed', 'false');
  dom.rendererToggleBtn.disabled = false;
  return true;
}

// ============================================================================
// 10. EVENT BINDINGS & BOOTSTRAP
// ============================================================================

function bindGlobalControls() {
  // Presets
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  // Cycle rate 1 kHz / 4 kHz
  document.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.dataset.rate);
      if (state.cycleRateHz === rate) return;
      state.cycleRateHz = rate;
      updateCycleButtons();
      syncAll({ rebuild3D: false });
      if (viewport3d) viewport3d.cycleRateHz = rate;
      announce(`EtherCAT cycle rate set to ${rate / 1000} kHz.`);
    });
  });

  // Clear stack
  dom.clearStackBtn.addEventListener('click', () => {
    if (state.nodes.length === 0) return;
    state.nodes = [];
    state.selectedUid = null;
    state.presetId = 'custom';
    updatePresetButtons();
    syncAll({ rebuild3D: true });
    announce('Cleared all modules from DIN rail.');
  });

  // Camera view presets
  document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setCameraView(btn.dataset.cam, { announceChange: true });
    });
  });

  // Explode stack toggle
  dom.explodeBtn.addEventListener('click', () => {
    state.exploded = !state.exploded;
    dom.explodeBtn.classList.toggle('is-active', state.exploded);
    dom.explodeBtn.setAttribute('aria-pressed', String(state.exploded));
    if (viewport3d) {
      viewport3d.setExploded(state.exploded);
      if (state.rendererMode === '3d') viewport3d.setCameraPreset(state.cameraView);
    }
    if (viewport2d && state.rendererMode === '2d') viewport2d.updateData(lastMetrics, state);
    announce(state.exploded ? 'Exploded hardware stack view enabled.' : 'Standard assembled rail view restored.');
  });

  // Packet flow toggle
  dom.packetsBtn.addEventListener('click', () => {
    state.packetsEnabled = !state.packetsEnabled;
    dom.packetsBtn.classList.toggle('is-active', state.packetsEnabled);
    dom.packetsBtn.setAttribute('aria-pressed', String(state.packetsEnabled));
    dom.packetsBtn.textContent = state.packetsEnabled ? 'Packets: ON' : 'Packets: PAUSED';
    if (viewport3d) viewport3d.setPacketsEnabled(state.packetsEnabled);
    announce(state.packetsEnabled ? 'EtherCAT packet animation resumed.' : 'EtherCAT packet animation paused.');
  });

  // Renderer toggle (3D WebGL <-> 2D Schematic, lazy-inits 3D if booted via ?renderer=2d)
  dom.rendererToggleBtn.addEventListener('click', async () => {
    if (state.rendererMode === '3d') {
      activateCanvas2D();
      announce('Switched to interactive Canvas 2D schematic view.');
    } else {
      const switched = await activateWebGL3D();
      if (switched) {
        announce('Switched to 60fps Three.js 3D WebGL view.');
      } else {
        announce('WebGL unavailable; staying in interactive Canvas 2D schematic view.');
      }
    }
  });

  // Cleanroom light / dark slate theme toggle
  dom.themeToggleBtn.addEventListener('click', () => {
    state.cleanroom = !state.cleanroom;
    document.body.classList.toggle('cleanroom', state.cleanroom);
    dom.themeToggleBtn.setAttribute('aria-pressed', String(state.cleanroom));
    dom.themeLabel.textContent = state.cleanroom ? 'Cleanroom' : 'Lab Dark';
    if (viewport3d) viewport3d.setCleanroomTheme(state.cleanroom);
    if (viewport2d && state.rendererMode === '2d') viewport2d.updateData(lastMetrics, state);
    announce(state.cleanroom ? 'Cleanroom light lab theme enabled.' : 'Industrial dark slate theme enabled.');
  });

  // Live API Playground Tabs (with keyboard ArrowLeft/ArrowRight support)
  const codeTabs = Array.from(document.querySelectorAll('.code-tab'));
  function setCodeTab(tabKey) {
    state.activeCodeTab = tabKey;
    codeTabs.forEach((tab) => {
      const active = tab.dataset.codeTab === tabKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    dom.panelCodeTs.classList.toggle('is-hidden', tabKey !== 'ts');
    dom.panelCodeJson.classList.toggle('is-hidden', tabKey !== 'json');
  }

  codeTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => setCodeTab(tab.dataset.codeTab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = codeTabs[(idx + 1) % codeTabs.length];
        next.focus();
        setCodeTab(next.dataset.codeTab);
      }
    });
  });

  // Copy active code snippet
  dom.copyCodeBtn.addEventListener('click', async () => {
    const content = state.activeCodeTab === 'ts' ? lastTsCode : lastJsonCode;
    const label = state.activeCodeTab === 'ts' ? 'TypeScript SDK' : 'JSON Bus Topology';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        const ta = document.createElement('textarea');
        ta.value = content;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      dom.copyCodeBtn.textContent = 'Copied ✓';
      announce(`Copied ${label} snippet to clipboard.`);
      setTimeout(() => {
        dom.copyCodeBtn.textContent = 'Copy';
      }, 1600);
    } catch {
      announce('Clipboard access blocked by browser.');
    }
  });

  // Export JSON BOM download (defer blob revocation so all browsers complete transfer cleanly)
  dom.exportBomBtn.addEventListener('click', () => {
    const manifest = buildManifestObject(state, lastMetrics);
    const jsonBlob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(jsonBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `etherbus-${state.presetId}-${state.cycleRateHz}hz-bom.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(`Exported EtherBus JSON BOM for ${lastMetrics.nodeCount} modules.`);
  });

  // Responsive ResizeObserver for smooth viewport sizing
  const resizeObserver = new ResizeObserver(() => {
    if (viewport3d && state.rendererMode === '3d') viewport3d.resize();
    if (viewport2d && state.rendererMode === '2d') viewport2d.resize();
  });
  resizeObserver.observe(document.getElementById('viewport-shell'));

  // Release GPU & animation resources cleanly on page hide / navigation
  window.addEventListener('pagehide', () => {
    viewport3d?.dispose();
    viewport2d?.stop();
  });
}

async function bootstrap() {
  renderCatalog();
  bindGlobalControls();

  // Populate initial preset immediately so UI/telemetry/SDK are instant before WebGL finishes init
  applyPreset('quadruped');

  const params = new URLSearchParams(window.location.search);
  const force2D = params.get('renderer') === '2d';

  if (force2D) {
    activateCanvas2D();
    return;
  }

  await activateWebGL3D();
}

bootstrap();
