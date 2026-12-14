// AURA-H7 Precision Harmonic Actuator & Solid-State LiDAR Head — 60fps Three.js r170 Engine
// Procedural aerospace PBR metallurgy, 9-layer exploded CAD assembly, holographic X-Ray cutaway,
// 3 studio lighting atmospheres, 3 anodized CNC finishes, 4 camera presets & dynamic LiDAR sweep.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const FINISH_PRESETS = {
  titanium: {
    label: 'Titanium Ti-6Al-4V',
    color: 0xaab5c4,
    metalness: 0.88,
    roughness: 0.27,
    clearcoat: 0.14,
    clearcoatRoughness: 0.28,
    accent: 0x38bdf8,
  },
  obsidian: {
    label: 'Obsidian DLC Black',
    color: 0x202733,
    metalness: 0.82,
    roughness: 0.34,
    clearcoat: 0.36,
    clearcoatRoughness: 0.18,
    accent: 0xf59e0b,
  },
  cobalt: {
    label: 'Anodized Cobalt',
    color: 0x224c85,
    metalness: 0.85,
    roughness: 0.24,
    clearcoat: 0.42,
    clearcoatRoughness: 0.15,
    accent: 0x38bdf8,
  },
};

const LIGHTING_PRESETS = {
  warm: {
    label: 'Studio Warm 3200K',
    bg: 0x070b11,
    fog: 0x070b11,
    exposure: 1.18,
    envIntensity: 0.88,
    hemiSky: 0xffe4c4,
    hemiGround: 0x162233,
    hemiIntensity: 0.55,
    keyColor: 0xffd19c,
    keyIntensity: 3.1,
    keyPos: [4.8, 6.2, 4.6],
    rimColor: 0x38bdf8,
    rimIntensity: 2.5,
    rimPos: [-5.2, 4.4, -4.0],
    fillColor: 0x9dbfe8,
    fillIntensity: 0.95,
    fillPos: [-3.4, 2.2, 4.8],
    lidarBoost: 1.0,
    floorMode: 'warm',
  },
  cleanroom: {
    label: 'Cleanroom 5600K',
    bg: 0xd9e1ea,
    fog: 0xd9e1ea,
    exposure: 1.12,
    envIntensity: 1.05,
    hemiSky: 0xffffff,
    hemiGround: 0xaab8c8,
    hemiIntensity: 1.05,
    keyColor: 0xffffff,
    keyIntensity: 2.6,
    keyPos: [4.2, 7.2, 4.5],
    rimColor: 0x0ea5e9,
    rimIntensity: 1.4,
    rimPos: [-4.6, 4.8, -4.2],
    fillColor: 0xe2ecfa,
    fillIntensity: 1.35,
    fillPos: [-3.8, 3.0, 4.4],
    lidarBoost: 0.85,
    floorMode: 'cleanroom',
  },
  night: {
    label: 'Night Lab',
    bg: 0x04070d,
    fog: 0x04070d,
    exposure: 1.24,
    envIntensity: 0.65,
    hemiSky: 0x38bdf8,
    hemiGround: 0x090f1a,
    hemiIntensity: 0.45,
    keyColor: 0x7dd3fc,
    keyIntensity: 2.4,
    keyPos: [4.4, 5.8, 4.2],
    rimColor: 0x0ab9f7,
    rimIntensity: 3.6,
    rimPos: [-5.0, 4.0, -4.2],
    fillColor: 0xf59e0b,
    fillIntensity: 1.25,
    fillPos: [3.2, 1.8, -4.4],
    lidarBoost: 1.55,
    floorMode: 'night',
  },
};

const CAMERA_PRESETS = {
  hero: {
    label: 'Hero',
    position: [4.25, 2.68, 4.85],
    target: [0, 1.32, 0],
  },
  actuator: {
    label: 'Actuator Core',
    position: [2.55, 1.25, 2.75],
    target: [0, 0.92, 0],
  },
  lidar: {
    label: 'LiDAR Array',
    position: [2.25, 2.85, 2.35],
    target: [0, 2.26, 0],
  },
  bom: {
    label: 'Exploded BOM',
    position: [6.25, 3.45, 6.75],
    target: [0, 2.25, 0],
  },
};

function createBrushedAlloyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#9aa3af';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = 142 + Math.floor(Math.sin(y * 1.45) * 12 + ((y * 31) % 19) - 9);
    ctx.fillStyle = `rgb(${streak}, ${streak + 2}, ${streak + 5})`;
    ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createSerialBandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#101722';
  ctx.fillRect(0, 0, 1024, 128);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(1024, 14);
  ctx.moveTo(0, 114);
  ctx.lineTo(1024, 114);
  ctx.stroke();

  ctx.fillStyle = '#DCE9F8';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  const label = 'AURA-H7 · HARMONIC 100:1 · SN-2026-0458 · ISO-9409 · ';
  ctx.fillText(label + label, 22, 64);

  // Subtle calibration ticks
  ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
  for (let x = 0; x < 1024; x += 32) {
    ctx.fillRect(x, 18, 2, x % 128 === 0 ? 14 : 7);
    ctx.fillRect(x, 96, 2, x % 128 === 0 ? 14 : 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMetrologyFloorTexture(mode) {
  const S = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const isCleanroom = mode === 'cleanroom';
  const isNight = mode === 'night';

  // Radial studio gradient
  const grad = ctx.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S / 2);
  if (isCleanroom) {
    grad.addColorStop(0, '#eef3f8');
    grad.addColorStop(0.65, '#e2e9f1');
    grad.addColorStop(1, '#d9e1ea');
  } else if (isNight) {
    grad.addColorStop(0, '#0a1322');
    grad.addColorStop(0.58, '#060b14');
    grad.addColorStop(1, '#04070d');
  } else {
    grad.addColorStop(0, '#101824');
    grad.addColorStop(0.6, '#0a1019');
    grad.addColorStop(1, '#070b11');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Architectural CAD grid
  ctx.strokeStyle = isCleanroom
    ? 'rgba(15, 28, 46, 0.08)'
    : isNight
      ? 'rgba(10, 185, 247, 0.13)'
      : 'rgba(148, 179, 212, 0.08)';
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

  // Concentric metrology rings & degree ticks
  ctx.save();
  ctx.translate(S / 2, S / 2);
  [135, 245, 360, 455].forEach((radius, idx) => {
    ctx.strokeStyle = isCleanroom
      ? idx === 1
        ? 'rgba(2, 132, 199, 0.32)'
        : 'rgba(15, 28, 46, 0.16)'
      : idx === 1
        ? 'rgba(56, 189, 248, 0.42)'
        : 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = idx === 1 ? 2 : 1.2;
    ctx.setLineDash(idx === 2 ? [10, 8] : []);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const inner = deg % 45 === 0 ? 225 : 235;
    const outer = 245;
    ctx.strokeStyle = isCleanroom ? 'rgba(2, 132, 199, 0.42)' : 'rgba(56, 189, 248, 0.46)';
    ctx.lineWidth = deg % 90 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
    ctx.lineTo(Math.cos(rad) * outer, Math.sin(rad) * outer);
    ctx.stroke();
  }

  // Axis crosshairs
  ctx.strokeStyle = isCleanroom ? 'rgba(15, 28, 46, 0.18)' : 'rgba(245, 158, 11, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-470, 0);
  ctx.lineTo(470, 0);
  ctx.moveTo(0, -470);
  ctx.lineTo(0, 470);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createStudio3D(canvas, viewportEl, { onTelemetry } = {}) {
  const state = {
    exploded: false,
    xray: false,
    lighting: 'warm',
    finish: 'titanium',
    cameraPreset: 'hero',
  };

  let explodeProgress = 0;
  let explodeTarget = 0;
  let telemetryPulse = 0;
  let pulseColor = new THREE.Color(0x38bdf8);
  let lastFps = 60;
  let disposed = false;

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHTING_PRESETS.warm.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Scene + PMREM RoomEnvironment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(LIGHTING_PRESETS.warm.bg);
  scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.warm.fog, 0.048);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = LIGHTING_PRESETS.warm.envIntensity;

  // Camera + OrbitControls
  const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 80);
  camera.position.set(...CAMERA_PRESETS.hero.position);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 1.65;
  controls.maxDistance = 11.5;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(...CAMERA_PRESETS.hero.target);
  controls.update();

  // Camera smooth transition state (yields immediately when user drags)
  let camAnim = null;
  controls.addEventListener('start', () => {
    camAnim = null;
  });

  // Studio Lights
  const hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x162233, 0.55);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffd19c, 3.1);
  keyLight.position.set(4.8, 6.2, 4.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 5.2;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.5);
  rimLight.position.set(-5.2, 4.4, -4.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x9dbfe8, 0.95);
  fillLight.position.set(-3.4, 2.2, 4.8);
  scene.add(fillLight);

  const coreGlowLight = new THREE.PointLight(0x38bdf8, 1.2, 6.5, 1.8);
  coreGlowLight.position.set(0, 2.25, 0);
  scene.add(coreGlowLight);

  // Subtle volumetric overhead softbox aura (pure additive radial gradient disc)
  const floorTextures = {
    warm: createMetrologyFloorTexture('warm'),
    cleanroom: createMetrologyFloorTexture('cleanroom'),
    night: createMetrologyFloorTexture('night'),
  };

  const floorGeo = new THREE.CircleGeometry(7.2, 72);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTextures.warm,
    roughness: 0.72,
    metalness: 0.14,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Subtle ambient shadow plinth ring
  const floorRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const floorRadarRing = new THREE.Mesh(new THREE.RingGeometry(1.48, 1.53, 96), floorRingMat);
  floorRadarRing.rotation.x = -Math.PI / 2;
  floorRadarRing.position.y = 0.005;
  scene.add(floorRadarRing);

  // =========================================================================
  // PROCEDURAL PBR MATERIALS
  // =========================================================================
  const brushedMap = createBrushedAlloyTexture();
  const serialBandTex = createSerialBandTexture();

  // Primary switchable chassis materials (support Finish switch + X-Ray cutaway!)
  const primaryAlloyMat = new THREE.MeshPhysicalMaterial({
    color: FINISH_PRESETS.titanium.color,
    metalness: FINISH_PRESETS.titanium.metalness,
    roughness: FINISH_PRESETS.titanium.roughness,
    roughnessMap: brushedMap,
    clearcoat: FINISH_PRESETS.titanium.clearcoat,
    clearcoatRoughness: FINISH_PRESETS.titanium.clearcoatRoughness,
  });

  const secondaryAlloyMat = new THREE.MeshPhysicalMaterial({
    color: 0x263140,
    metalness: 0.78,
    roughness: 0.36,
    roughnessMap: brushedMap,
  });

  const darkCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x131923,
    metalness: 0.45,
    roughness: 0.48,
  });

  const serialBandMat = new THREE.MeshStandardMaterial({
    map: serialBandTex,
    metalness: 0.55,
    roughness: 0.36,
  });

  // Internal high-precision mechanical materials (always opaque & gleaming inside X-Ray!)
  const chromeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf5,
    metalness: 0.96,
    roughness: 0.12,
  });

  const hardenedGearMat = new THREE.MeshStandardMaterial({
    color: 0x8996a8,
    metalness: 0.92,
    roughness: 0.22,
  });

  const copperStatorMat = new THREE.MeshStandardMaterial({
    color: 0xd0713c,
    metalness: 0.9,
    roughness: 0.24,
    emissive: 0x3b1706,
    emissiveIntensity: 0.28,
  });

  const goldMirrorMat = new THREE.MeshStandardMaterial({
    color: 0xf4c457,
    metalness: 0.96,
    roughness: 0.1,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x0d4f3c,
    metalness: 0.35,
    roughness: 0.38,
  });

  const visorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x060c14,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
  });

  const lidarDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1a2a,
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    opacity: 0.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });

  const accentGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ab9f7,
    emissiveIntensity: 1.9,
    roughness: 0.2,
    metalness: 0.1,
  });

  const amberGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.1,
  });

  // Holographic X-Ray materials for outer cowlings
  const xrayShellMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x074b75,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const xrayWireMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  // Track outer shell meshes so X-Ray swaps cleanly without rebuilding geometry
  const shellMeshes = [];
  function registerShellMesh(mesh, originalMat) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const wireOverlay = new THREE.Mesh(mesh.geometry, xrayWireMat);
    wireOverlay.visible = false;
    wireOverlay.scale.setScalar(1.003);
    mesh.add(wireOverlay);
    shellMeshes.push({ mesh, originalMat, wireOverlay });
    return mesh;
  }

  // =========================================================================
  // BUILD 9-LAYER AURA-H7 PRECISION ACTUATOR + LIDAR HEAD
  // =========================================================================
  const root = new THREE.Group();
  scene.add(root);

  const explodeEntries = [];
  function makeLayer(name, baseY, explodeOffsetVec) {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(0, baseY, 0);
    root.add(g);
    explodeEntries.push({
      group: g,
      basePos: new THREE.Vector3(0, baseY, 0),
      offset: new THREE.Vector3(...explodeOffsetVec),
    });
    return g;
  }

  // Helper: circular instanced M6 stainless bolts
  function addBoltRing(parent, count, radius, y, boltRadius = 0.032, boltHeight = 0.042) {
    const boltGeo = new THREE.CylinderGeometry(boltRadius, boltRadius, boltHeight, 6);
    const inst = new THREE.InstancedMesh(boltGeo, chromeSteelMat, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
      dummy.rotation.y = a;
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.castShadow = true;
    parent.add(inst);
    return inst;
  }

  // -------------------------------------------------------------------------
  // LAYER 1: ISO-9409-1-80 BASE FLANGE
  // -------------------------------------------------------------------------
  const baseFlange = makeLayer('base_flange', 0.0, [0, -0.02, 0]);
  const basePlate = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.0, 0.14, 48), secondaryAlloyMat),
    secondaryAlloyMat,
  );
  basePlate.position.y = 0.07;
  baseFlange.add(basePlate);

  const baseStep = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 0.1, 48), primaryAlloyMat),
    primaryAlloyMat,
  );
  baseStep.position.y = 0.19;
  baseFlange.add(baseStep);

  addBoltRing(baseFlange, 12, 0.87, 0.155, 0.034, 0.04);

  // Subtle base cyan telemetry collar
  const baseAccentRing = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.012, 12, 64), accentGlowMat);
  baseAccentRing.rotation.x = Math.PI / 2;
  baseAccentRing.position.y = 0.242;
  baseFlange.add(baseAccentRing);

  // -------------------------------------------------------------------------
  // LAYER 2: HARMONIC DRIVE OUTER HOUSING (Lower CNC Collar + Thermal Fins)
  // -------------------------------------------------------------------------
  const lowerHousing = makeLayer('lower_housing', 0.24, [0, 0.06, 0]);
  const mainBarrel = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.62, 48), primaryAlloyMat),
    primaryAlloyMat,
  );
  mainBarrel.position.y = 0.31;
  lowerHousing.add(mainBarrel);

  // Laser-etched serial specification band
  const serialBand = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.735, 0.735, 0.13, 64, 1, true), serialBandMat),
    serialBandMat,
  );
  serialBand.position.y = 0.33;
  lowerHousing.add(serialBand);

  // Radial cooling fins around lower housing
  for (let i = 0; i < 4; i++) {
    const fin = registerShellMesh(
      new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.018, 10, 48), secondaryAlloyMat),
      secondaryAlloyMat,
    );
    fin.rotation.x = Math.PI / 2;
    fin.position.y = 0.12 + i * 0.055;
    lowerHousing.add(fin);
  }

  // Aviation M12 Side Telemetry Connector with gold contact pins
  const connectorGroup = new THREE.Group();
  connectorGroup.position.set(0.74, 0.28, 0.18);
  connectorGroup.rotation.z = -Math.PI / 2;
  connectorGroup.rotation.y = 0.24;
  const connShell = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.16, 16), chromeSteelMat);
  connectorGroup.add(connShell);
  const connCore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.17, 16), darkCarbonMat);
  connectorGroup.add(connCore);
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.19, 8), goldMirrorMat);
    pin.position.set(Math.cos(a) * 0.032, 0.008, Math.sin(a) * 0.032);
    connectorGroup.add(pin);
  }
  lowerHousing.add(connectorGroup);

  // -------------------------------------------------------------------------
  // LAYER 3: INTERNAL HARMONIC STRAIN-WAVE GEAR + COPPER STATOR + CROSSED BEARING
  // (Gleams dramatically inside Exploded View & X-Ray Cutaway!)
  // -------------------------------------------------------------------------
  const statorLayer = makeLayer('stator_core', 0.34, [0, 0.42, 0]);

  // 18-slot wound copper frameless torque stator
  const statorBackIron = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.3, 36, 1, true), darkCarbonMat);
  statorBackIron.position.y = 0.15;
  statorLayer.add(statorBackIron);

  const coilGeo = new RoundedBoxGeometry(0.11, 0.24, 0.09, 3, 0.02);
  const coilInst = new THREE.InstancedMesh(coilGeo, copperStatorMat, 18);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.48, 0.15, Math.sin(a) * 0.48);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    coilInst.setMatrixAt(i, dummy.matrix);
  }
  statorLayer.add(coilInst);

  // Central hollow encoder shaft
  const hollowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.48, 32), chromeSteelMat);
  hollowShaft.position.y = 0.2;
  statorLayer.add(hollowShaft);

  // Rotating Harmonic Strain-Wave Gear Sub-Layer
  const harmonicGearLayer = makeLayer('harmonic_gear', 0.62, [0, 0.72, 0]);
  const harmonicSpinner = new THREE.Group();
  harmonicGearLayer.add(harmonicSpinner);

  const flexSplineCup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.22, 40), hardenedGearMat);
  flexSplineCup.position.y = 0.11;
  harmonicSpinner.add(flexSplineCup);

  // 36 machined gear teeth around circular spline
  const toothGeo = new THREE.BoxGeometry(0.038, 0.17, 0.055);
  const toothInst = new THREE.InstancedMesh(toothGeo, chromeSteelMat, 36);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.475, 0.11, Math.sin(a) * 0.475);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    toothInst.setMatrixAt(i, dummy.matrix);
  }
  harmonicSpinner.add(toothInst);

  // 24 gleaming crossed-roller chrome bearing balls
  const ballGeo = new THREE.SphereGeometry(0.036, 14, 14);
  const ballInst = new THREE.InstancedMesh(ballGeo, chromeSteelMat, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.56, 0.22, Math.sin(a) * 0.56);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ballInst.setMatrixAt(i, dummy.matrix);
  }
  harmonicSpinner.add(ballInst);

  // Upper bearing retaining race
  const bearingRace = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.034, 14, 48), hardenedGearMat);
  bearingRace.rotation.x = Math.PI / 2;
  bearingRace.position.y = 0.24;
  harmonicGearLayer.add(bearingRace);

  // -------------------------------------------------------------------------
  // LAYER 4: ARTICULATED TWIN-CHEEK COBOT YOKE
  // -------------------------------------------------------------------------
  const yokeLayer = makeLayer('articulated_yoke', 0.86, [0, 0.94, 0]);

  const yokeCollar = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.18, 48), secondaryAlloyMat),
    secondaryAlloyMat,
  );
  yokeCollar.position.y = 0.09;
  yokeLayer.add(yokeCollar);
  addBoltRing(yokeLayer, 8, 0.61, 0.19, 0.026, 0.034);

  // Sculpted extruded CNC yoke cheek brackets (left & right)
  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-0.26, 0);
  cheekShape.lineTo(0.26, 0);
  cheekShape.lineTo(0.19, 0.62);
  cheekShape.absarc(0, 0.62, 0.19, 0, Math.PI, false);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  cheekGeo.center();

  [-0.52, 0.52].forEach((xPos) => {
    const cheek = registerShellMesh(new THREE.Mesh(cheekGeo, primaryAlloyMat), primaryAlloyMat);
    cheek.position.set(xPos, 0.52, 0);
    cheek.rotation.y = Math.PI / 2;
    yokeLayer.add(cheek);

    // Anodized pitch trunnion caps
    const trunnion = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.09, 32), secondaryAlloyMat);
    trunnion.rotation.z = Math.PI / 2;
    trunnion.position.set(xPos + (xPos > 0 ? 0.08 : -0.08), 0.72, 0);
    yokeLayer.add(trunnion);

    const trunnionGlow = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 10, 36), accentGlowMat);
    trunnionGlow.rotation.y = Math.PI / 2;
    trunnionGlow.position.set(xPos + (xPos > 0 ? 0.125 : -0.125), 0.72, 0);
    yokeLayer.add(trunnionGlow);
  });

  // Twin flexible braided robotic umbilical cables curving into the yoke
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.44, 0.14, -0.34),
      new THREE.Vector3(side * 0.66, 0.42, -0.44),
      new THREE.Vector3(side * 0.56, 0.68, -0.22),
      new THREE.Vector3(side * 0.44, 0.72, -0.05),
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.032, 10, false), darkCarbonMat);
    cable.castShadow = true;
    yokeLayer.add(cable);
  });

  // -------------------------------------------------------------------------
  // LAYER 5: ARTICULATED ROBOTIC VISION HEAD CHASSIS
  // -------------------------------------------------------------------------
  const headLayer = makeLayer('head_chassis', 1.58, [0, 1.18, 0]);
  const headPivot = new THREE.Group();
  headLayer.add(headPivot);

  // Main aerospace chamfered cobot head body
  const headBodyGeo = new RoundedBoxGeometry(0.86, 0.54, 0.94, 5, 0.09);
  const headBody = registerShellMesh(new THREE.Mesh(headBodyGeo, primaryAlloyMat), primaryAlloyMat);
  headPivot.add(headBody);

  // Upper beveled crown fairing
  const headCrownGeo = new RoundedBoxGeometry(0.72, 0.16, 0.78, 4, 0.05);
  const headCrown = registerShellMesh(new THREE.Mesh(headCrownGeo, secondaryAlloyMat), secondaryAlloyMat);
  headCrown.position.y = 0.28;
  headPivot.add(headCrown);

  // Recessed Stereo RGB-D Optical Visor (front face +Z)
  const visorBezel = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.28, 0.08, 4, 0.03), darkCarbonMat);
  visorBezel.position.set(0, 0.02, 0.45);
  headPivot.add(visorBezel);

  const visorGlass = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.22, 0.04, 4, 0.025), visorGlassMat);
  visorGlass.position.set(0, 0.02, 0.485);
  headPivot.add(visorGlass);

  // Stereo Sapphire Optical Camera Lenses + Center IR Depth Emitter
  [-0.2, 0.2].forEach((lx) => {
    const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 12, 32), chromeSteelMat);
    lensRing.position.set(lx, 0.02, 0.505);
    headPivot.add(lensRing);

    const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 24), accentGlowMat);
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(lx, 0.02, 0.494);
    headPivot.add(lensGlass);

    const lensPupil = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 20), visorGlassMat);
    lensPupil.rotation.x = Math.PI / 2;
    lensPupil.position.set(lx, 0.02, 0.498);
    headPivot.add(lensPupil);
  });

  // Center IR depth projector + status bar
  const irEmitter = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 14), amberGlowMat);
  irEmitter.position.set(0, 0.02, 0.504);
  headPivot.add(irEmitter);

  const statusLedBar = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.018, 0.02, 2, 0.006), accentGlowMat);
  statusLedBar.position.set(0, -0.15, 0.472);
  headPivot.add(statusLedBar);

  // Rear CNC heatsink radiator blades (-Z face)
  for (let i = -3; i <= 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.14), secondaryAlloyMat);
    blade.position.set(i * 0.088, 0, -0.47);
    blade.castShadow = true;
    headPivot.add(blade);
  }

  // -------------------------------------------------------------------------
  // LAYER 6: LIDAR MOUNTING COLLAR & OPTICAL SHROUD
  // -------------------------------------------------------------------------
  const lidarCollar = makeLayer('lidar_collar', 1.94, [0, 1.44, 0]);
  const collarRing = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.47, 0.14, 48), secondaryAlloyMat),
    secondaryAlloyMat,
  );
  collarRing.position.y = 0.07;
  lidarCollar.add(collarRing);
  addBoltRing(lidarCollar, 8, 0.41, 0.145, 0.018, 0.026);

  // Precision green/gold LiDAR driver PCB ring
  const lidarPcb = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.032, 36), pcbMat);
  lidarPcb.position.y = 0.155;
  lidarCollar.add(lidarPcb);

  // -------------------------------------------------------------------------
  // LAYER 7: 360° SOLID-STATE LIDAR OPTICAL CROWN + DYNAMIC VOLUMETRIC SCAN
  // -------------------------------------------------------------------------
  const lidarLayer = makeLayer('lidar_array', 2.09, [0, 1.72, 0]);

  // Internal spinning 4-facet gold polygonal mirror drum + VCSEL emitter array
  const lidarRotor = new THREE.Group();
  lidarRotor.position.y = 0.18;
  lidarLayer.add(lidarRotor);

  const mirrorDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 6), goldMirrorMat);
  lidarRotor.add(mirrorDrum);

  const rotorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 32), darkCarbonMat);
  rotorCore.position.y = -0.12;
  lidarRotor.add(rotorCore);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 12), accentGlowMat);
    emitter.rotation.z = Math.PI / 2;
    emitter.rotation.y = a;
    emitter.position.set(Math.cos(a) * 0.21, 0.02, Math.sin(a) * 0.21);
    lidarRotor.add(emitter);
  }

  // Smoked Borosilicate Optical Cylinder Window
  const lidarWindow = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.35, 48, 1, true), lidarDomeMat);
  lidarWindow.position.y = 0.18;
  lidarLayer.add(lidarWindow);

  // Dynamic 360° Volumetric LiDAR Scan Ring & Laser Sweep Fan
  const scanRingGroup = new THREE.Group();
  scanRingGroup.position.y = 0.18;
  lidarLayer.add(scanRingGroup);

  const scanOuterRingMat = new THREE.MeshBasicMaterial({
    color: 0x0ab9f7,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scanRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.42, 1.55, 64, 1, 0, Math.PI * 0.42), scanOuterRingMat);
  scanRingMesh.rotation.x = -Math.PI / 2;
  scanRingGroup.add(scanRingMesh);

  const scanPerimeterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const scanPerimeterRing = new THREE.Mesh(new THREE.RingGeometry(1.52, 1.55, 96), scanPerimeterMat);
  scanPerimeterRing.rotation.x = -Math.PI / 2;
  scanRingGroup.add(scanPerimeterRing);

  // Subtle floating 3D LiDAR point-cloud return sparks
  const cloudCount = 140;
  const cloudPositions = new Float32Array(cloudCount * 3);
  for (let i = 0; i < cloudCount; i++) {
    const a = (i / cloudCount) * Math.PI * 2 + (i % 7) * 0.04;
    const r = 1.25 + ((i * 37) % 100) / 110;
    const y = ((i * 53) % 100) / 220 - 0.22;
    cloudPositions[i * 3] = Math.cos(a) * r;
    cloudPositions[i * 3 + 1] = y;
    cloudPositions[i * 3 + 2] = Math.sin(a) * r;
  }
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
  const cloudMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.032,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lidarPoints = new THREE.Points(cloudGeo, cloudMat);
  scanRingGroup.add(lidarPoints);

  // -------------------------------------------------------------------------
  // LAYER 8: UPPER THERMAL CROWN & TELEMETRY BEACON CAP
  // -------------------------------------------------------------------------
  const topCrown = makeLayer('top_crown', 2.45, [0, 2.04, 0]);
  const capBody = registerShellMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.14, 48), primaryAlloyMat),
    primaryAlloyMat,
  );
  capBody.position.y = 0.07;
  topCrown.add(capBody);

  const capInset = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 36), darkCarbonMat);
  capInset.position.y = 0.145;
  topCrown.add(capInset);

  const topBeaconRing = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.013, 12, 48), accentGlowMat);
  topBeaconRing.rotation.x = Math.PI / 2;
  topBeaconRing.position.y = 0.148;
  topCrown.add(topBeaconRing);

  // -------------------------------------------------------------------------
  // LAYER 9: TECHNICAL CAD EXPLODED LEADER GUIDE AXES
  // -------------------------------------------------------------------------
  const guideMat = new THREE.LineDashedMaterial({
    color: 0x38bdf8,
    dashSize: 0.08,
    gapSize: 0.06,
    transparent: true,
    opacity: 0,
  });
  const guideGroup = new THREE.Group();
  const axisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.12, 0),
    new THREE.Vector3(0, 4.65, 0),
  ]);
  const centerAxis = new THREE.Line(axisGeo, guideMat);
  centerAxis.computeLineDistances();
  guideGroup.add(centerAxis);

  // 4 perimeter alignment drop-lines
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(a) * 0.68, 0.16, Math.sin(a) * 0.68),
      new THREE.Vector3(Math.cos(a) * 0.68, 4.1, Math.sin(a) * 0.68),
    ]);
    const ln = new THREE.Line(g, guideMat);
    ln.computeLineDistances();
    guideGroup.add(ln);
  }
  root.add(guideGroup);

  // =========================================================================
  // STATE MUTATORS (SYNCED WITH BOTH UI BUTTONS & MCP TOOL BRIDGE)
  // =========================================================================
  function setExploded(exploded) {
    const next = Boolean(exploded);
    const changed = state.exploded !== next;
    state.exploded = next;
    explodeTarget = state.exploded ? 1 : 0;
    // Automatically frame the full exploded stack or re-center hero when toggling exploded view
    if (changed) {
      if (state.exploded && state.cameraPreset === 'hero') {
        setCameraPreset('bom');
      } else if (!state.exploded && state.cameraPreset === 'bom') {
        setCameraPreset('hero');
      }
    }
  }

  function setXray(enabled) {
    state.xray = Boolean(enabled);
    for (const item of shellMeshes) {
      item.mesh.material = state.xray ? xrayShellMat : item.originalMat;
      item.wireOverlay.visible = state.xray;
    }
  }

  function setFinish(finishKey) {
    const preset = FINISH_PRESETS[finishKey];
    if (!preset) return;
    state.finish = finishKey;
    primaryAlloyMat.color.setHex(preset.color);
    primaryAlloyMat.metalness = preset.metalness;
    primaryAlloyMat.roughness = preset.roughness;
    primaryAlloyMat.clearcoat = preset.clearcoat;
    primaryAlloyMat.clearcoatRoughness = preset.clearcoatRoughness;
    accentGlowMat.color.setHex(preset.accent);
    accentGlowMat.emissive.setHex(preset.accent);
  }

  function setLighting(presetKey) {
    const p = LIGHTING_PRESETS[presetKey];
    if (!p) return;
    state.lighting = presetKey;
    scene.background.setHex(p.bg);
    scene.fog.color.setHex(p.fog);
    renderer.toneMappingExposure = p.exposure;
    scene.environmentIntensity = p.envIntensity;

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    keyLight.color.setHex(p.keyColor);
    keyLight.intensity = p.keyIntensity;
    keyLight.position.set(...p.keyPos);

    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimIntensity;
    rimLight.position.set(...p.rimPos);

    fillLight.color.setHex(p.fillColor);
    fillLight.intensity = p.fillIntensity;
    fillLight.position.set(...p.fillPos);

    floorMat.map = floorTextures[p.floorMode];
    floorMat.needsUpdate = true;
    floorRingMat.opacity = presetKey === 'cleanroom' ? 0.14 : presetKey === 'night' ? 0.36 : 0.24;

    scanOuterRingMat.opacity = 0.38 * p.lidarBoost;
    scanPerimeterMat.opacity = 0.52 * p.lidarBoost;
    cloudMat.opacity = 0.48 * p.lidarBoost;
    coreGlowLight.intensity = 1.2 * p.lidarBoost;

    if (viewportEl) {
      viewportEl.dataset.lighting = presetKey;
    }
  }

  function setCameraPreset(presetKey) {
    const preset = CAMERA_PRESETS[presetKey];
    if (!preset) return;
    state.cameraPreset = presetKey;
    if (presetKey === 'bom' && !state.exploded) {
      setExploded(true);
    }
    camAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...preset.position),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...preset.target),
      progress: 0,
    };
  }

  function pulseTelemetry(hex = '#38BDF8') {
    pulseColor.set(hex);
    telemetryPulse = 1.0;
  }

  function getState() {
    return {
      exploded: state.exploded,
      xray: state.xray,
      lighting: state.lighting,
      finish: state.finish,
      cameraPreset: state.cameraPreset,
      finishLabel: FINISH_PRESETS[state.finish].label,
      lightingLabel: LIGHTING_PRESETS[state.lighting].label,
    };
  }

  function getFps() {
    return lastFps;
  }

  // Responsive viewport sizing via ResizeObserver
  function resize() {
    if (!viewportEl) return;
    const w = Math.max(1, Math.floor(viewportEl.clientWidth));
    const h = Math.max(1, Math.floor(viewportEl.clientHeight));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(resize);
  if (viewportEl) ro.observe(viewportEl);
  resize();

  // =========================================================================
  // 60FPS ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  let frameCounter = 0;
  let fpsTimer = 0;
  let rafId = 0;

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    frameCounter++;
    fpsTimer += dt;
    if (fpsTimer >= 0.5) {
      lastFps = Math.min(120, Math.round(frameCounter / fpsTimer));
      frameCounter = 0;
      fpsTimer = 0;
      if (typeof onTelemetry === 'function') {
        onTelemetry({ fps: lastFps, explodePct: Math.round(explodeProgress * 100) });
      }
    }

    // Smooth Exploded Assembly interpolation
    explodeProgress += (explodeTarget - explodeProgress) * Math.min(1, dt * 6.5);
    const easedExplode = explodeProgress * explodeProgress * (3 - 2 * explodeProgress);
    for (const entry of explodeEntries) {
      entry.group.position.copy(entry.basePos).addScaledVector(entry.offset, easedExplode);
    }
    guideMat.opacity = Math.max(0, (easedExplode - 0.06) * 0.55);

    // Subtle mechanical kinematics
    harmonicSpinner.rotation.y += dt * 0.75;
    headPivot.rotation.x = Math.sin(t * 0.65) * 0.085;
    headPivot.rotation.y = Math.sin(t * 0.42) * 0.16;
    lidarRotor.rotation.y += dt * 3.8;
    scanRingGroup.rotation.y += dt * 1.45;

    // Gentle radar floor pulse
    const radarScale = 1 + Math.sin(t * 1.6) * 0.035;
    floorRadarRing.scale.set(radarScale, radarScale, 1);

    // Telemetry pulse boost when an MCP tool runs
    if (telemetryPulse > 0.001) {
      telemetryPulse = Math.max(0, telemetryPulse - dt * 1.8);
      accentGlowMat.emissive.copy(pulseColor);
      accentGlowMat.emissiveIntensity = 1.9 + telemetryPulse * 2.8;
      coreGlowLight.color.copy(pulseColor);
      coreGlowLight.intensity =
        1.2 * LIGHTING_PRESETS[state.lighting].lidarBoost + telemetryPulse * 2.6;
    } else {
      accentGlowMat.emissive.setHex(FINISH_PRESETS[state.finish].accent);
      accentGlowMat.emissiveIntensity = 1.85 + Math.sin(t * 2.4) * 0.22;
      coreGlowLight.color.setHex(0x38bdf8);
    }

    // Smooth camera preset glide
    if (camAnim) {
      camAnim.progress = Math.min(1, camAnim.progress + dt * 2.3);
      const k = 1 - Math.pow(1 - camAnim.progress, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, k);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, k);
      if (camAnim.progress >= 1) {
        camAnim = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  return {
    setExploded,
    setXray,
    setFinish,
    setLighting,
    setCameraPreset,
    pulseTelemetry,
    getState,
    getFps,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
