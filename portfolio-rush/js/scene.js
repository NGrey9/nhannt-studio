import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/OrbitControls.js';

// ============================================================================
// NHANNT STUDIO — INTERACTIVE THREE.JS r170 WEBGL 3D ENGINE
// Self-contained local ES modules (zero external CDNs), PMREM PBR, Custom GLSL
// ============================================================================

const canvas = document.getElementById('bg-canvas');
const orbitZone = document.getElementById('hero-orbit-zone');
const fpsReadout = document.getElementById('fps-readout');
const camTelemetry = document.getElementById('camera-telemetry');
const activeModeLabel = document.getElementById('active-mode-label');
const activeModeDesc = document.getElementById('active-mode-desc');
const moodSwatch = document.getElementById('mood-swatch');
const moodLabel = document.getElementById('mood-label');
const scrollRailFill = document.getElementById('scroll-rail-fill');

const MODE_META = {
  1: {
    label: 'MODE 01 · CRYSTALLINE MONOLITH',
    desc: 'GLSL liquid-metal core · refractive crystal dodecahedron · 3 gyro rings · 18 prisms',
  },
  2: {
    label: 'MODE 02 · ARCHITECTURAL GRID',
    desc: '7×7 beveled obsidian-gold monolith matrix · real-time 3D wave physics · cursor lift',
  },
  3: {
    label: 'MODE 03 · HOLOGRAPHIC SLAB',
    desc: 'Graded acrylic collector slab · iridescent GLSL rainbow foil · orbiting UI glass planes',
  },
};

// Ideal default hero spherical angles per mode (radius, phi/polar, theta/azimuth)
const MODE_CAMERA_GOALS = {
  1: { phi: Math.PI * 0.46, theta: 0.14 },
  2: { phi: Math.PI * 0.36, theta: 0.24 },
  3: { phi: Math.PI * 0.47, theta: 0.16 },
};

const MOOD_PRESETS = {
  hero:        { key: 0xf7dba4, rim: 0x38bdf8, core: 0xe8be74, accent: 0x38bdf8, swatch: '#E8BE74', label: 'STUDIO GOLD · CYAN' },
  interactive: { key: 0xe8f5ff, rim: 0x38bdf8, core: 0x38bdf8, accent: 0xe8be74, swatch: '#38BDF8', label: 'WEBGL CYAN · GOLD' },
  dtc:         { key: 0xffe4b8, rim: 0xe8be74, core: 0xf2c97d, accent: 0xffc88a, swatch: '#F2C97D', label: 'PURE VANILLA · GOLD' },
  wedding:     { key: 0xffd2b3, rim: 0xe06844, core: 0xe06844, accent: 0xe8be74, swatch: '#E06844', label: 'OAXACA TERRACOTTA' },
  decks:       { key: 0xfaf6f0, rim: 0xe4b872, core: 0xf7dba4, accent: 0x94a3b8, swatch: '#FAF6F0', label: 'EXECUTIVE IVORY · GOLD' },
  engineering: { key: 0xcbeeff, rim: 0x10b981, core: 0x38bdf8, accent: 0x10b981, swatch: '#38BDF8', label: 'SOLANA CYAN · EMERALD' },
  video:       { key: 0xfcd38d, rim: 0x38bdf8, core: 0xf59e0b, accent: 0x38bdf8, swatch: '#F59E0B', label: 'CINEMA AMBER · CYAN' },
  contact:     { key: 0xf7dba4, rim: 0x38bdf8, core: 0xe8be74, accent: 0x38bdf8, swatch: '#F7DBA4', label: 'STUDIO GOLD · READY' },
};

function getCameraDistanceForViewport(w) {
  if (w < 760) return 11.4;
  if (w < 1080) return 9.4;
  return 8.35;
}

// ---------------- RENDERER & SCENE ----------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#05070C');
scene.fog = new THREE.FogExp2('#05070C', 0.018);

// Real PMREMGenerator + RoomEnvironment PBR Studio Reflections (tuned for sculptural contrast)
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.78;
roomEnv.dispose();
pmremGenerator.dispose();

// Camera
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 140);
const initDist = getCameraDistanceForViewport(window.innerWidth);
const initSph = new THREE.Spherical(initDist, MODE_CAMERA_GOALS[1].phi, MODE_CAMERA_GOALS[1].theta);
camera.position.setFromSpherical(initSph);

// OrbitControls attached to #hero-orbit-zone so dragging orbits 360° smoothly
// while mousewheel always scrolls the page cleanly (enableZoom = false)
const controls = new OrbitControls(camera, orbitZone);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enableZoom = false;
controls.enablePan = false;
controls.rotateSpeed = 0.78;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.65;
controls.minPolarAngle = Math.PI * 0.16;
controls.maxPolarAngle = Math.PI * 0.84;
controls.target.set(0, 0, 0);
controls.update();

let isUserDragging = false;
let cameraGlide = null; // Smooth camera angle re-framing when clicking a new Mode

orbitZone.addEventListener('pointerdown', () => {
  isUserDragging = true;
  cameraGlide = null;
  orbitZone.classList.add('is-dragging');
  controls.autoRotate = false;
});
window.addEventListener('pointerup', () => {
  if (isUserDragging) {
    isUserDragging = false;
    orbitZone.classList.remove('is-dragging');
    controls.autoRotate = true;
  }
});

// ---------------- STUDIO CYCLORAMA BACKDROP DOME ----------------
const skyDomeUniforms = {
  uTime: { value: 0 },
  uColorA: { value: new THREE.Color(MOOD_PRESETS.hero.core) },
  uColorB: { value: new THREE.Color(MOOD_PRESETS.hero.rim) },
};

const skyDomeMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyDomeUniforms,
  vertexShader: /* glsl */ `
    varying vec3 vWorldDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vWorldDir;
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;

    void main() {
      vec3 d = normalize(vWorldDir);
      vec3 base = vec3(0.016, 0.022, 0.040);

      vec3 lightDirA = normalize(vec3(0.58 + 0.14 * sin(uTime * 0.25), 0.36, -0.68));
      vec3 lightDirB = normalize(vec3(-0.62, -0.22 + 0.12 * cos(uTime * 0.22), -0.66));
      vec3 lightDirC = normalize(vec3(0.12, 0.74, 0.66));

      float glowA = pow(max(dot(d, lightDirA), 0.0), 4.8);
      float glowB = pow(max(dot(d, lightDirB), 0.0), 4.4);
      float glowC = pow(max(dot(d, lightDirC), 0.0), 6.5);

      vec3 col = base;
      col += uColorA * glowA * 0.24;
      col += uColorB * glowB * 0.21;
      col += mix(uColorA, uColorB, 0.5) * glowC * 0.11;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(52, 28, 20), skyDomeMat);
scene.add(skyDome);

// ---------------- STUDIO 3-POINT + ACCENT LIGHTING RIG ----------------
const hemiLight = new THREE.HemisphereLight(0xcfe8ff, 0x16121d, 0.52);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(MOOD_PRESETS.hero.key, 2.75);
keyLight.position.set(6.5, 7.5, 6.2);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(MOOD_PRESETS.hero.rim, 2.9);
rimLight.position.set(-7.2, 3.8, -5.5);
scene.add(rimLight);

const coreLight = new THREE.PointLight(MOOD_PRESETS.hero.core, 12, 16, 1.5);
coreLight.position.set(0.4, 0.3, 1.9);
scene.add(coreLight);

const accentLight = new THREE.PointLight(MOOD_PRESETS.hero.accent, 11, 18, 1.5);
accentLight.position.set(-2.6, -1.8, 2.4);
scene.add(accentLight);

// Root group for all 3 switchable centerpieces
const sculptureRoot = new THREE.Group();
scene.add(sculptureRoot);

// Shared reusable PBR materials
const matBrushedGold = new THREE.MeshStandardMaterial({
  color: 0xf0c97f,
  metalness: 0.96,
  roughness: 0.18,
  envMapIntensity: 1.55,
});

const matObsidianTitanium = new THREE.MeshStandardMaterial({
  color: 0x161c2c,
  metalness: 0.92,
  roughness: 0.23,
  envMapIntensity: 1.45,
});

const matNodeGold = new THREE.MeshStandardMaterial({
  color: 0xfff0cc,
  emissive: 0xe8be74,
  emissiveIntensity: 2.4,
  metalness: 0.35,
  roughness: 0.15,
});

const matNodeCyan = new THREE.MeshStandardMaterial({
  color: 0xdff6ff,
  emissive: 0x38bdf8,
  emissiveIntensity: 2.6,
  metalness: 0.28,
  roughness: 0.12,
});

// ============================================================================
// MODE 1 — CRYSTALLINE MONOLITH (DEFAULT)
// Inner Custom GLSL liquid-metal core + Optical refractive glass dodecahedron
// + 3 counter-rotating precision gyro rings + 18 orbiting faceted glass prisms
// ============================================================================
const mode1Group = new THREE.Group();
sculptureRoot.add(mode1Group);

// 1A. Inner Custom GLSL Organic Liquid-Metal Shader Core (Radiant Gold + Cyan Fresnel)
const coreUniforms = {
  uTime: { value: 0 },
  uMouse: { value: new THREE.Vector2(0, 0) },
  uColorGold: { value: new THREE.Color('#E8BE74') },
  uColorCyan: { value: new THREE.Color('#38BDF8') },
};

const coreGeo = new THREE.IcosahedronGeometry(1.06, 4);
const coreMat = new THREE.ShaderMaterial({
  uniforms: coreUniforms,
  transparent: false,
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform vec2 uMouse;
    varying vec3 vNormalW;
    varying vec3 vPosW;
    varying float vElevation;

    float waveField(vec3 p, float t) {
      float w1 = sin(p.x * 2.9 + t * 1.45) * cos(p.y * 2.7 - t * 1.15) * sin(p.z * 3.0 + t * 0.95);
      float w2 = sin(length(p.xy) * 4.8 - t * 2.0 + p.z * 2.3) * 0.45;
      float w3 = cos(p.x * 5.2 - p.z * 4.8 + t * 1.7) * 0.25;
      float m = dot(normalize(p).xy, uMouse) * 0.20;
      return (w1 + w2 + w3) * 0.155 + m * 0.08;
    }

    void main() {
      vec3 n = normalize(normal);
      float d0 = waveField(position, uTime);
      vec3 displaced = position + n * d0;

      // Finite-difference tangent/bitangent smooth normal perturbation
      vec3 upRef = abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 tangent = normalize(cross(upRef, n));
      vec3 bitangent = normalize(cross(n, tangent));
      float eps = 0.025;

      vec3 pT = position + tangent * eps;
      vec3 pB = position + bitangent * eps;
      vec3 dT = (pT + normalize(pT) * waveField(pT, uTime)) - displaced;
      vec3 dB = (pB + normalize(pB) * waveField(pB, uTime)) - displaced;
      vec3 perturbedN = normalize(cross(dT, dB));
      if (dot(perturbedN, n) < 0.0) perturbedN = -perturbedN;

      vec4 wp = modelMatrix * vec4(displaced, 1.0);
      vPosW = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * perturbedN);
      vElevation = d0;

      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uColorGold;
    uniform vec3 uColorCyan;
    varying vec3 vNormalW;
    varying vec3 vPosW;
    varying float vElevation;

    void main() {
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(cameraPosition - vPosW);

      float ndotv = max(dot(N, V), 0.0);
      float fresnel = pow(1.0 - ndotv, 2.05);

      // Studio specular highlights
      vec3 L1 = normalize(vec3(5.0, 6.0, 6.5));
      vec3 L2 = normalize(vec3(-6.0, 2.5, 4.0));
      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float spec1 = pow(max(dot(N, H1), 0.0), 38.0);
      float spec2 = pow(max(dot(N, H2), 0.0), 26.0);

      // Sculpted molten gold ridges over deep nocturnal obsidian-indigo troughs
      float ridge = smoothstep(-0.10, 0.14, vElevation);
      float veins = smoothstep(0.52, 0.88, 0.5 + 0.5 * sin(vPosW.y * 7.5 - uTime * 2.2 + vPosW.x * 5.2));

      vec3 obsidianDeep = vec3(0.055, 0.070, 0.135);
      vec3 moltenGold = mix(uColorGold, vec3(1.0, 0.93, 0.72), 0.32);

      vec3 col = mix(obsidianDeep, uColorGold * 0.92, ridge * 0.85 + diff1 * 0.30);
      col = mix(col, moltenGold * 1.18, veins * ridge * 0.65);

      // Radiant Fresnel iridescence shifting between champagne gold & electric cyan
      vec3 iridRim = mix(uColorCyan, uColorGold, 0.35 + 0.35 * sin(uTime * 1.1 + ndotv * 4.5));
      col += iridRim * fresnel * 1.85;
      col += uColorCyan * diff2 * 0.42;
      col += vec3(1.0, 0.96, 0.86) * spec1 * 1.35;
      col += uColorCyan * spec2 * 1.05;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
mode1Group.add(coreMesh);

// 1B. Precision Optical Crystal Dodecahedron Housing (Crystal-Clear Faceted Iridescent Glass!)
// Transparent optical clearcoat + iridescence lets the inner GLSL liquid-metal core shine cleanly!
const crystalGeo = new THREE.DodecahedronGeometry(1.52, 0);
const crystalMat = new THREE.MeshPhysicalMaterial({
  color: 0xc2e4ff,
  roughness: 0.05,
  metalness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  iridescence: 0.92,
  iridescenceIOR: 1.48,
  ior: 1.48,
  reflectivity: 0.9,
  envMapIntensity: 1.15,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
  side: THREE.FrontSide,
});
const crystalHousing = new THREE.Mesh(crystalGeo, crystalMat);
mode1Group.add(crystalHousing);

// Crisp champagne-gold architectural bevel edges around the dodecahedron
const crystalEdges = new THREE.LineSegments(
  new THREE.EdgesGeometry(crystalGeo, 1),
  new THREE.LineBasicMaterial({ color: 0xf7dba4, transparent: true, opacity: 0.68 })
);
crystalHousing.add(crystalEdges);

// Precision brushed-gold vertex pins on all 20 unique dodecahedron corners
{
  const posAttr = crystalGeo.attributes.position;
  const seen = new Set();
  const uniqueVerts = [];
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const key = `${vx.toFixed(2)},${vy.toFixed(2)},${vz.toFixed(2)}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueVerts.push(new THREE.Vector3(vx, vy, vz));
    }
  }
  const pinGeo = new THREE.OctahedronGeometry(0.052, 0);
  const pinInst = new THREE.InstancedMesh(pinGeo, matBrushedGold, uniqueVerts.length);
  const dummy = new THREE.Object3D();
  uniqueVerts.forEach((v, idx) => {
    dummy.position.copy(v).multiplyScalar(1.008);
    dummy.lookAt(0, 0, 0);
    dummy.updateMatrix();
    pinInst.setMatrixAt(idx, dummy.matrix);
  });
  pinInst.instanceMatrix.needsUpdate = true;
  crystalHousing.add(pinInst);
}

// 1C. 3 Counter-Rotating Precision Chamfered Orbital Gyroscopic Rings
function buildGyroRing(radius, tube, material, nodeCount, accentMat, withTicks = false) {
  const ringGroup = new THREE.Group();

  const mainTorus = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 108), material);
  ringGroup.add(mainTorus);

  // Precision concentric gold inner rail
  const innerRail = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.095, 0.0085, 8, 84),
    matBrushedGold
  );
  ringGroup.add(innerRail);

  const collarGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.055, 10);
  const nodeGeo = new THREE.OctahedronGeometry(0.055, 1);
  for (let i = 0; i < nodeCount; i++) {
    const angle = (i / nodeCount) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    holder.rotation.z = angle;

    const collar = new THREE.Mesh(collarGeo, matBrushedGold);
    const beacon = new THREE.Mesh(nodeGeo, i % 2 === 0 ? accentMat : matNodeGold);
    beacon.position.set(0.052, 0, 0);
    holder.add(collar, beacon);
    ringGroup.add(holder);
  }

  if (withTicks) {
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.072, 0.014, 0.022);
    const tickInst = new THREE.InstancedMesh(tickGeo, matBrushedGold, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * (radius + 0.062), Math.sin(a) * (radius + 0.062), 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.set(i % 3 === 0 ? 1.45 : 0.9, 1, 1);
      dummy.updateMatrix();
      tickInst.setMatrixAt(i, dummy.matrix);
    }
    tickInst.instanceMatrix.needsUpdate = true;
    ringGroup.add(tickInst);
  }

  return ringGroup;
}

const gyroRing1 = buildGyroRing(2.02, 0.033, matBrushedGold, 8, matNodeCyan, false);
gyroRing1.rotation.set(Math.PI * 0.44, 0.2, 0);
mode1Group.add(gyroRing1);

const gyroRing2 = buildGyroRing(2.30, 0.042, matObsidianTitanium, 6, matNodeCyan, true);
gyroRing2.rotation.set(Math.PI * 0.24, Math.PI * 0.34, 0.3);
mode1Group.add(gyroRing2);

const gyroRing3 = buildGyroRing(2.56, 0.020, matBrushedGold, 6, matNodeGold, false);
gyroRing3.rotation.set(-Math.PI * 0.32, -Math.PI * 0.26, 0.5);
mode1Group.add(gyroRing3);

// 1D. 18 Orbiting Faceted Glass Architectural Prism Shards (InstancedMesh)
const PRISM_COUNT = 18;
const prismGeo = new THREE.OctahedronGeometry(0.145, 0);
prismGeo.scale(0.56, 2.0, 0.56);
const prismMat = new THREE.MeshPhysicalMaterial({
  color: 0xeaf6ff,
  metalness: 0.26,
  roughness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
  iridescence: 0.95,
  iridescenceIOR: 1.4,
  envMapIntensity: 2.0,
});
const prismInst = new THREE.InstancedMesh(prismGeo, prismMat, PRISM_COUNT);
const prismSpecs = [];
const prismColorTmp = new THREE.Color();
for (let i = 0; i < PRISM_COUNT; i++) {
  const goldenRatioAngle = i * 2.3999632;
  prismSpecs.push({
    radius: 2.05 + (i % 4) * 0.28 + Math.sin(i * 1.7) * 0.10,
    speed: (i % 2 === 0 ? 1 : -1) * (0.24 + (i % 5) * 0.065),
    phase: goldenRatioAngle,
    tiltX: ((i % 7) - 3) * 0.30,
    tiltZ: (((i * 3) % 7) - 3) * 0.26,
    scale: 0.72 + (i % 4) * 0.20,
    bobSpeed: 1.1 + (i % 4) * 0.35,
  });
  prismColorTmp.setHex(i % 3 === 0 ? 0xf7dba4 : i % 3 === 1 ? 0x67d8ff : 0xfaf6f0);
  prismInst.setColorAt(i, prismColorTmp);
}
prismInst.instanceColor.needsUpdate = true;
mode1Group.add(prismInst);

// ============================================================================
// MODE 2 — ARCHITECTURAL GRID (7×7 BEVELED OBSIDIAN & GOLD MONOLITH MATRIX)
// Uses local RoundedBoxGeometry (optimized 2-segment bevels) + wave physics
// ============================================================================
const mode2Group = new THREE.Group();
mode2Group.visible = false;
mode2Group.scale.setScalar(0.001);
sculptureRoot.add(mode2Group);

const GRID_N = 7;
const PILLAR_COUNT = GRID_N * GRID_N;
const GRID_SPACING = 0.48;
const GRID_HALF = ((GRID_N - 1) * GRID_SPACING) / 2;

const gridPivot = new THREE.Group();
gridPivot.rotation.set(0.24, -0.62, 0.03);
gridPivot.position.set(0, -0.78, 0);
gridPivot.scale.setScalar(0.88);
mode2Group.add(gridPivot);

// Architectural Plinth Base + Gold Perimeter Frame
const plinthGeo = new RoundedBoxGeometry(3.72, 0.15, 3.72, 2, 0.045);
const plinthMesh = new THREE.Mesh(plinthGeo, matObsidianTitanium);
plinthMesh.position.y = -0.09;
gridPivot.add(plinthMesh);

const plinthEdges = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(3.78, 0.17, 3.78)),
  new THREE.LineBasicMaterial({ color: 0xe8be74, transparent: true, opacity: 0.62 })
);
plinthEdges.position.y = -0.09;
gridPivot.add(plinthEdges);

// Floating Architectural Telemetry Halo Above Matrix
const gridHalo = new THREE.Mesh(
  new THREE.TorusGeometry(2.26, 0.014, 10, 96),
  matBrushedGold
);
gridHalo.rotation.x = Math.PI / 2;
gridHalo.position.y = 1.98;
gridPivot.add(gridHalo);

// 49 Beveled Monolith Pillar Shafts (anchored cleanly at y = 0)
const pillarGeo = new RoundedBoxGeometry(0.35, 1.0, 0.35, 2, 0.052);
pillarGeo.translate(0, 0.5, 0);
const pillarMat = new THREE.MeshStandardMaterial({
  color: 0x131929,
  metalness: 0.90,
  roughness: 0.21,
  envMapIntensity: 1.65,
});
const pillarInst = new THREE.InstancedMesh(pillarGeo, pillarMat, PILLAR_COUNT);
gridPivot.add(pillarInst);

// 49 Luminous Brushed-Gold / Electric-Cyan Crown Caps riding atop each pillar
const capGeo = new RoundedBoxGeometry(0.365, 0.072, 0.365, 2, 0.020);
const capMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0x3a2a12,
  emissiveIntensity: 0.95,
  metalness: 0.82,
  roughness: 0.14,
  envMapIntensity: 1.95,
});
const capInst = new THREE.InstancedMesh(capGeo, capMat, PILLAR_COUNT);
gridPivot.add(capInst);

const pillarCoords = [];
for (let gz = 0; gz < GRID_N; gz++) {
  for (let gx = 0; gx < GRID_N; gx++) {
    pillarCoords.push({
      x: gx * GRID_SPACING - GRID_HALF,
      z: gz * GRID_SPACING - GRID_HALF,
      gx,
      gz,
    });
  }
}

// ============================================================================
// MODE 3 — HOLOGRAPHIC CARD SLAB + ORBITING UI GLASS PLANES
// Procedural crisp editorial CanvasTexture + Iridescent GLSL Rainbow Foil
// ============================================================================
const mode3Group = new THREE.Group();
mode3Group.visible = false;
mode3Group.scale.setScalar(0.001);
sculptureRoot.add(mode3Group);

function createCollectorCardTexture() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1024;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 768, 1024);
  bg.addColorStop(0, '#0B1120');
  bg.addColorStop(0.5, '#121B31');
  bg.addColorStop(1, '#070B14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 1024);

  // Architectural blueprint grid lines
  ctx.strokeStyle = 'rgba(232, 190, 116, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 48; x < 768; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
  }
  for (let y = 48; y < 1024; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(768, y); ctx.stroke();
  }

  // Top graded authenticity plaque
  ctx.fillStyle = 'rgba(232, 190, 116, 0.16)';
  ctx.strokeStyle = 'rgba(247, 219, 164, 0.80)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(42, 40, 684, 108, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F7DBA4';
  ctx.font = '700 22px monospace';
  ctx.fillText('NHANNT STUDIO  //  FLAGSHIP COLLECTOR EDITION', 68, 84);
  ctx.fillStyle = '#7CE0FF';
  ctx.font = '600 18px monospace';
  ctx.fillText('GRADE 10 GEM MINT   ·   WEBGL PBR + GLSL   ·   #001/001', 68, 122);

  // Central luminous medallion aura
  const rad = ctx.createRadialGradient(384, 488, 16, 384, 488, 290);
  rad.addColorStop(0, 'rgba(56, 189, 248, 0.44)');
  rad.addColorStop(0.45, 'rgba(232, 190, 116, 0.24)');
  rad.addColorStop(1, 'rgba(5, 7, 12, 0.0)');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(384, 488, 290, 0, Math.PI * 2);
  ctx.fill();

  // Concentric sacred architectural dodecagon rings
  ctx.save();
  ctx.translate(384, 488);
  [226, 184, 138].forEach((r, idx) => {
    ctx.beginPath();
    const sides = idx === 1 ? 12 : 6;
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = idx === 0 ? 'rgba(247, 219, 164, 0.90)' : idx === 1 ? 'rgba(56, 189, 248, 0.80)' : 'rgba(250, 246, 240, 0.90)';
    ctx.lineWidth = idx === 0 ? 3.8 : 2.2;
    ctx.stroke();
  });

  // Faceted central crystal emblem
  const crystalGrad = ctx.createLinearGradient(-105, -130, 105, 130);
  crystalGrad.addColorStop(0, '#FFF5D6');
  crystalGrad.addColorStop(0.45, '#E8BE74');
  crystalGrad.addColorStop(1, '#38BDF8');
  ctx.fillStyle = crystalGrad;
  ctx.beginPath();
  ctx.moveTo(0, -124);
  ctx.lineTo(98, -22);
  ctx.lineTo(64, 108);
  ctx.lineTo(-64, 108);
  ctx.lineTo(-98, -22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#070B14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -124); ctx.lineTo(0, 108);
  ctx.moveTo(-98, -22); ctx.lineTo(98, -22);
  ctx.moveTo(0, -124); ctx.lineTo(64, 108);
  ctx.moveTo(0, -124); ctx.lineTo(-64, 108);
  ctx.stroke();
  ctx.restore();

  // Bottom editorial nameplate
  ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
  ctx.strokeStyle = 'rgba(247, 219, 164, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(42, 788, 684, 190, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FAF6F0';
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText('PRISMATIC ARCHITECTURE', 68, 854);
  ctx.fillStyle = '#F7DBA4';
  ctx.font = '600 20px monospace';
  ctx.fillText('THREE.JS r170 · BRAND SYSTEMS · FULL-STACK CODE', 68, 898);

  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(68, 928, 320, 9);
  ctx.fillStyle = '#E8BE74';
  ctx.fillRect(400, 928, 175, 9);
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(587, 928, 110, 9);

  ctx.strokeStyle = 'rgba(247, 219, 164, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 728, 984);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

function createSatelliteUITexture(title, value, sub, accentHex, bars) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 300;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0A101E';
  ctx.fillRect(0, 0, 512, 300);

  const grad = ctx.createLinearGradient(0, 0, 512, 300);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1, 'rgba(56,189,248,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 300);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 492, 280);

  ctx.fillStyle = accentHex;
  ctx.font = '700 21px monospace';
  ctx.fillText(title, 34, 58);

  ctx.fillStyle = '#FAF6F0';
  ctx.font = '700 56px sans-serif';
  ctx.fillText(value, 34, 136);

  ctx.fillStyle = '#B0BDCE';
  ctx.font = '600 20px monospace';
  ctx.fillText(sub, 34, 174);

  bars.forEach((h, i) => {
    ctx.fillStyle = i === bars.length - 1 ? accentHex : 'rgba(255, 255, 255, 0.28)';
    const bh = Math.round(h * 72);
    ctx.fillRect(34 + i * 54, 266 - bh, 36, bh);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

const slabStage = new THREE.Group();
slabStage.scale.setScalar(0.80);
slabStage.position.set(0, 0.32, 0);
mode3Group.add(slabStage);

const slabPivot = new THREE.Group();
slabStage.add(slabPivot);

// Outer Optical Graded Acrylic Slab Casing (Ultra-clear specular glass + iridescent rim!)
const slabCasingGeo = new RoundedBoxGeometry(2.24, 3.10, 0.22, 3, 0.09);
const slabCasingMat = new THREE.MeshPhysicalMaterial({
  color: 0xd6eeff,
  roughness: 0.04,
  metalness: 0.06,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  iridescence: 0.95,
  iridescenceIOR: 1.46,
  envMapIntensity: 1.25,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
});
const slabCasing = new THREE.Mesh(slabCasingGeo, slabCasingMat);
slabPivot.add(slabCasing);

// Chamfered Gold Precision Perimeter Trim
const slabEdges = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(2.26, 3.12, 0.23)),
  new THREE.LineBasicMaterial({ color: 0xf7dba4, transparent: true, opacity: 0.78 })
);
slabPivot.add(slabEdges);

// Inner Holographic Prismatic Card Face (Custom GLSL Iridescent Rainbow Foil Shader!)
const cardTex = createCollectorCardTexture();
const holoUniforms = {
  uTime: { value: 0 },
  uTex: { value: cardTex },
  uMouse: { value: new THREE.Vector2(0, 0) },
};
const holoCardMat = new THREE.ShaderMaterial({
  uniforms: holoUniforms,
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vPosW;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vPosW = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform sampler2D uTex;
    uniform vec2 uMouse;
    varying vec2 vUv;
    varying vec3 vNormalW;
    varying vec3 vPosW;

    vec3 spectralPalette(float t) {
      vec3 a = vec3(0.55, 0.55, 0.62);
      vec3 b = vec3(0.45, 0.45, 0.45);
      vec3 c = vec3(1.0, 1.0, 1.0);
      vec3 d = vec3(0.04, 0.33, 0.67);
      return a + b * cos(6.28318 * (c * t + d));
    }

    void main() {
      vec4 texCol = texture2D(uTex, vUv);
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(cameraPosition - vPosW);

      float ndotv = max(dot(N, V), 0.0);
      float fresnel = pow(1.0 - ndotv, 1.75);

      float anglePhase = vUv.x * 1.65 + vUv.y * 1.25 + (1.0 - ndotv) * 2.4 + uMouse.x * 0.5 + uTime * 0.32;
      vec3 rainbow = spectralPalette(anglePhase);

      float foilLines = 0.5 + 0.5 * sin((vUv.x * 120.0 - vUv.y * 120.0) + uTime * 2.2);
      float glossPos = fract(uTime * 0.26 + uMouse.x * 0.25);
      float glossBand = exp(-pow((vUv.x + vUv.y * 0.55 - glossPos * 1.9) * 5.0, 2.0));

      vec3 col = texCol.rgb * 1.08;
      col += rainbow * (0.20 + fresnel * 0.58) * (0.76 + 0.24 * foilLines);
      col += mix(vec3(1.0, 0.96, 0.88), rainbow, 0.58) * glossBand * 0.62;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const holoCardFront = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.72), holoCardMat);
holoCardFront.position.z = 0.025;
slabPivot.add(holoCardFront);

// Brushed-gold dark obsidian backplate
const holoCardBack = new THREE.Mesh(
  new THREE.PlaneGeometry(1.98, 2.72),
  new THREE.MeshStandardMaterial({
    color: 0x101624,
    metalness: 0.92,
    roughness: 0.20,
    emissive: 0x1c150a,
    emissiveIntensity: 0.55,
  })
);
holoCardBack.rotation.y = Math.PI;
holoCardBack.position.z = -0.025;
slabPivot.add(holoCardBack);

// 4 Floating Satellite UI Glass Planes orbiting around the Slab
const satelliteSpecs = [
  {
    pos: [1.62, 0.96, 0.28],
    rot: [0.05, -0.28, 0.03],
    title: 'WEBGL 2.0 ENGINE',
    val: '60 FPS',
    sub: 'PMREM + CUSTOM GLSL',
    accent: '#38BDF8',
    bars: [0.42, 0.65, 0.58, 0.84, 0.76, 0.92, 1.0],
  },
  {
    pos: [-1.58, -0.52, 0.36],
    rot: [-0.05, 0.30, -0.03],
    title: 'SERIES B METRICS',
    val: '+312%',
    sub: 'CONVERSION LIFT',
    accent: '#E8BE74',
    bars: [0.28, 0.44, 0.52, 0.68, 0.79, 0.91, 1.0],
  },
  {
    pos: [-1.56, 0.96, -0.26],
    rot: [0.06, 0.26, 0.04],
    title: 'TEST VERIFIED',
    val: '45/45',
    sub: 'SOLANA + PYTHON APPS',
    accent: '#10B981',
    bars: [0.7, 0.8, 0.85, 0.9, 0.95, 1.0, 1.0],
  },
  {
    pos: [1.58, -0.58, -0.22],
    rot: [-0.05, -0.24, -0.03],
    title: 'STUDIO TURNAROUND',
    val: '24-48H',
    sub: 'DIRECT ENGINEERING',
    accent: '#F7DBA4',
    bars: [0.5, 0.62, 0.74, 0.7, 0.86, 0.94, 0.98],
  },
];

const satelliteMeshes = [];
const satGlassGeo = new RoundedBoxGeometry(1.16, 0.68, 0.05, 2, 0.022);
const satGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0xdceeff,
  metalness: 0.14,
  roughness: 0.12,
  clearcoat: 1.0,
  iridescence: 0.75,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
  envMapIntensity: 1.5,
});

satelliteSpecs.forEach((spec, idx) => {
  const g = new THREE.Group();
  g.position.set(...spec.pos);
  g.rotation.set(...spec.rot);

  const housing = new THREE.Mesh(satGlassGeo, satGlassMat);
  const tex = createSatelliteUITexture(spec.title, spec.val, spec.sub, spec.accent, spec.bars);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.60),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.z = 0.029;

  g.add(housing, screen);
  slabStage.add(g);
  satelliteMeshes.push({ group: g, basePos: new THREE.Vector3(...spec.pos), phase: idx * 1.55 });
});

const slabRing = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.014, 10, 100), matBrushedGold);
slabRing.rotation.set(Math.PI * 0.26, 0.36, 0.24);
slabRing.position.z = -0.32;
slabStage.add(slabRing);

// ============================================================================
// 780 CUSTOM GLSL GLOWING BOKEH DEPTH PARTICLES (MAGNETIC CURSOR REACTION)
// ============================================================================
const PARTICLE_COUNT = 780;
const pPositions = new Float32Array(PARTICLE_COUNT * 3);
const pSizes = new Float32Array(PARTICLE_COUNT);
const pSeeds = new Float32Array(PARTICLE_COUNT);
const pTints = new Float32Array(PARTICLE_COUNT);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const r = 3.0 + Math.pow(Math.random(), 0.72) * 11.2;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  pPositions[i * 3 + 1] = r * Math.cos(phi) * 0.78;
  pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.2;
  pSizes[i] = 9.0 + Math.random() * 22.0;
  pSeeds[i] = Math.random() * 6.28318;
  pTints[i] = Math.random();
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 1));
particleGeo.setAttribute('aTint', new THREE.BufferAttribute(pTints, 1));

const particleUniforms = {
  uTime: { value: 0 },
  uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  uMouse3D: { value: new THREE.Vector3(0, 0, 0) },
  uColorA: { value: new THREE.Color('#E8BE74') },
  uColorB: { value: new THREE.Color('#38BDF8') },
};

const particleMat = new THREE.ShaderMaterial({
  uniforms: particleUniforms,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */ `
    attribute float aSize;
    attribute float aSeed;
    attribute float aTint;
    uniform float uTime;
    uniform float uPixelRatio;
    uniform vec3 uMouse3D;
    varying float vTint;
    varying float vAlpha;

    void main() {
      vec3 pos = position;

      float driftAngle = uTime * 0.055 + aSeed * 0.15;
      float cs = cos(driftAngle);
      float sn = sin(driftAngle);
      pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
      pos.y += sin(uTime * 0.55 + aSeed * 3.0) * 0.22;

      // Magnetic cursor attraction + tangential swirl
      vec3 toMouse = uMouse3D - pos;
      float dist = length(toMouse);
      float pull = exp(-dist * 0.34);
      pos += normalize(toMouse + vec3(0.0001)) * pull * 0.65;
      pos.xy += vec2(-toMouse.y, toMouse.x) * pull * 0.14;

      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPos;

      float depthScale = 19.0 / max(-mvPos.z, 2.2);
      gl_PointSize = clamp(aSize * uPixelRatio * depthScale * (1.0 + pull * 0.45), 2.0, 42.0);

      vTint = aTint;
      vAlpha = (0.34 + 0.44 * (0.5 + 0.5 * sin(uTime * 1.4 + aSeed * 5.0))) * (1.0 + pull * 0.5);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying float vTint;
    varying float vAlpha;

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float d = length(uv);
      if (d > 0.5) discard;

      float outerHalo = smoothstep(0.5, 0.08, d);
      float hotCore = smoothstep(0.22, 0.0, d);

      vec3 tintCol = vTint < 0.48
        ? uColorA
        : (vTint < 0.86 ? uColorB : vec3(0.98, 0.96, 0.92));

      vec3 col = mix(tintCol, vec3(1.0, 0.99, 0.96), hotCore * 0.65);
      float alpha = (outerHalo * 0.50 + hotCore * 0.54) * vAlpha;

      gl_FragColor = vec4(col, alpha);
    }
  `,
});

const bokehParticles = new THREE.Points(particleGeo, particleMat);
scene.add(bokehParticles);

// ============================================================================
// INTERACTION STATE, WALL-CLOCK MODE MORPHING & SCROLL CHOREOGRAPHY
// ============================================================================
let activeMode = 1;
let morphFrom = { 1: 1, 2: 0, 3: 0 };
let morphStartMs = performance.now();
const MORPH_DURATION_MS = 460;
const modeWeights = { 1: 1.0, 2: 0.0, 3: 0.0 };

const mouseNDC = new THREE.Vector2(0, 0);
const mouseSmooth = new THREE.Vector2(0, 0);

const targetMood = {
  key: new THREE.Color(MOOD_PRESETS.hero.key),
  rim: new THREE.Color(MOOD_PRESETS.hero.rim),
  core: new THREE.Color(MOOD_PRESETS.hero.core),
  accent: new THREE.Color(MOOD_PRESETS.hero.accent),
};

let heroOffsetX = 0;
let heroOffsetY = 0;
let currentOffsetX = 0;
let currentOffsetY = 0;

function computeHeroStageOffsets() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const rect = orbitZone.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const stageCenterX = rect.left + rect.width * 0.5;
  const stageCenterY = rect.top + scrollY + rect.height * 0.5;

  heroOffsetX = (w * 0.5) - stageCenterX;
  heroOffsetY = (h * 0.5) - Math.min(stageCenterY, h * 0.62);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function setMode(modeNum) {
  const next = Number(modeNum);
  if (![1, 2, 3].includes(next)) return;

  morphFrom = { ...modeWeights };
  morphStartMs = performance.now();
  activeMode = next;

  // Smoothly re-frame camera toward the heroic showcase angle for the newly selected mode
  const curSph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const goal = MODE_CAMERA_GOALS[activeMode];
  cameraGlide = {
    startMs: performance.now(),
    durationMs: 650,
    startPhi: curSph.phi,
    startTheta: curSph.theta,
    goalPhi: goal.phi,
    goalTheta: goal.theta,
  };

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    const isSel = Number(btn.dataset.mode) === activeMode;
    btn.classList.toggle('is-active', isSel);
    btn.setAttribute('aria-selected', String(isSel));
  });

  if (activeModeLabel) activeModeLabel.textContent = MODE_META[activeMode].label;
  if (activeModeDesc) activeModeDesc.textContent = MODE_META[activeMode].desc;
}

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

document.querySelectorAll('[data-jump-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setMode(btn.dataset.jumpMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === '1') setMode(1);
  if (e.key === '2') setMode(2);
  if (e.key === '3') setMode(3);
});

window.addEventListener('pointermove', (e) => {
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
}, { passive: true });

// Scroll & Active Section Choreography
const moodSections = Array.from(document.querySelectorAll('[data-mood]'));
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
let scrollProgress = 0;

function updateScrollState() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  if (scrollRailFill) scrollRailFill.style.width = `${(scrollProgress * 100).toFixed(2)}%`;

  const probeY = window.innerHeight * 0.42;
  let chosen = 'hero';
  let chosenId = '';
  for (const el of moodSections) {
    const r = el.getBoundingClientRect();
    if (r.top <= probeY && r.bottom >= probeY * 0.35) {
      chosen = el.dataset.mood || 'hero';
      chosenId = el.id || '';
      break;
    }
  }

  const preset = MOOD_PRESETS[chosen] || MOOD_PRESETS.hero;
  targetMood.key.setHex(preset.key);
  targetMood.rim.setHex(preset.rim);
  targetMood.core.setHex(preset.core);
  targetMood.accent.setHex(preset.accent);

  if (moodSwatch) {
    moodSwatch.style.background = preset.swatch;
    moodSwatch.style.boxShadow = `0 0 10px ${preset.swatch}`;
  }
  if (moodLabel) moodLabel.textContent = preset.label;

  navLinks.forEach((a) => {
    a.classList.toggle('is-active', Boolean(chosenId) && a.getAttribute('href') === `#${chosenId}`);
  });
}

window.addEventListener('scroll', updateScrollState, { passive: true });

// Interactive 3D Card Tilt + Specular Mouse-Tracking Sheen
document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (window.innerWidth < 760) return;
    const rect = card.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const tiltY = (rx - 0.5) * 7.5;
    const tiltX = (0.5 - ry) * 6.0;
    card.style.setProperty('--mx', `${(rx * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(ry * 100).toFixed(1)}%`);
    card.style.setProperty('--sheen-o', '1');
    card.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateZ(4px)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--sheen-o', '0');
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
  });
});

// Copy-to-Clipboard on Discord Button
const discordBtn = document.getElementById('discord-copy-btn');
if (discordBtn) {
  discordBtn.addEventListener('click', () => {
    const val = discordBtn.dataset.copy || 'nhannt910';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    const prev = discordBtn.textContent;
    discordBtn.textContent = 'Copied: nhannt910 ✓';
    setTimeout(() => { discordBtn.textContent = prev; }, 1800);
  });
}

// Resize Handling
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

  camera.aspect = w / h;
  computeHeroStageOffsets();

  const desiredDist = getCameraDistanceForViewport(w);
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.lengthSq() > 0.0001) {
    camera.position.copy(controls.target).addScaledVector(dir, desiredDist);
  }
  camera.setViewOffset(w, h, currentOffsetX, currentOffsetY, w, h);
}
window.addEventListener('resize', onResize);

// Initial setup
computeHeroStageOffsets();
currentOffsetX = heroOffsetX;
currentOffsetY = heroOffsetY;
camera.setViewOffset(window.innerWidth, window.innerHeight, currentOffsetX, currentOffsetY, window.innerWidth, window.innerHeight);
updateScrollState();

// ============================================================================
// MAIN 60FPS ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();
const dummyObj = new THREE.Object3D();
const tmpColor = new THREE.Color();
const tmpSph = new THREE.Spherical();
const goldCapCol = new THREE.Color('#F5CF83');
const cyanCapCol = new THREE.Color('#38BDF8');
const dimCapCol = new THREE.Color('#3B4A63');

let frameCount = 0;
let fpsAccum = 0;
let smoothedFps = 60;
let hudTick = 0;

function animate() {
  requestAnimationFrame(animate);
  const nowMs = performance.now();
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Smooth FPS / WebGL Ready telemetry
  frameCount++;
  fpsAccum += dt;
  if (fpsAccum >= 0.55) {
    smoothedFps = Math.min(60, Math.max(20, Math.round(frameCount / fpsAccum)));
    if (fpsReadout) {
      fpsReadout.textContent = smoothedFps >= 45
        ? `WEBGL 2.0 · ${smoothedFps} FPS`
        : 'WEBGL 2.0 · READY';
    }
    frameCount = 0;
    fpsAccum = 0;
  }

  // Smooth mouse tracking
  mouseSmooth.lerp(mouseNDC, 0.09);
  coreUniforms.uTime.value = elapsed;
  coreUniforms.uMouse.value.copy(mouseSmooth);
  holoUniforms.uTime.value = elapsed;
  holoUniforms.uMouse.value.copy(mouseSmooth);
  skyDomeUniforms.uTime.value = elapsed;
  particleUniforms.uTime.value = elapsed;
  particleUniforms.uMouse3D.value.set(mouseSmooth.x * 4.4, mouseSmooth.y * 3.1, 1.2);

  // Smooth lighting & shader palette choreography
  const lightLerp = 1 - Math.exp(-dt * 3.6);
  keyLight.color.lerp(targetMood.key, lightLerp);
  rimLight.color.lerp(targetMood.rim, lightLerp);
  coreLight.color.lerp(targetMood.core, lightLerp);
  accentLight.color.lerp(targetMood.accent, lightLerp);
  skyDomeUniforms.uColorA.value.lerp(targetMood.core, lightLerp);
  skyDomeUniforms.uColorB.value.lerp(targetMood.rim, lightLerp);
  coreUniforms.uColorGold.value.lerp(targetMood.core, lightLerp);
  coreUniforms.uColorCyan.value.lerp(targetMood.rim, lightLerp);
  particleUniforms.uColorA.value.lerp(targetMood.core, lightLerp);
  particleUniforms.uColorB.value.lerp(targetMood.rim, lightLerp);

  accentLight.position.set(
    Math.cos(elapsed * 0.55) * 3.2,
    -1.4 + Math.sin(elapsed * 0.42) * 0.9,
    2.4 + Math.sin(elapsed * 0.55) * 1.4
  );

  // Scroll-driven camera frustum glide + peripheral depth choreography
  const w = window.innerWidth;
  const h = window.innerHeight;
  const heroBlend = Math.max(0, 1 - scrollProgress * 4.8);
  const scrollSweepX = Math.sin(scrollProgress * Math.PI * 2.4) * (w * 0.30);
  const scrollSweepY = Math.cos(scrollProgress * Math.PI * 1.8) * (h * 0.06);

  const desiredOffsetX = THREE.MathUtils.lerp(scrollSweepX, heroOffsetX, heroBlend);
  const desiredOffsetY = THREE.MathUtils.lerp(scrollSweepY, heroOffsetY, heroBlend);
  currentOffsetX = THREE.MathUtils.lerp(currentOffsetX, desiredOffsetX, 0.08);
  currentOffsetY = THREE.MathUtils.lerp(currentOffsetY, desiredOffsetY, 0.08);
  camera.setViewOffset(w, h, currentOffsetX, currentOffsetY, w, h);

  const bgScale = THREE.MathUtils.lerp(0.86, 1.0, heroBlend);
  sculptureRoot.scale.setScalar(THREE.MathUtils.lerp(sculptureRoot.scale.x, bgScale, 0.08));
  sculptureRoot.position.y = Math.sin(elapsed * 0.85) * 0.08 - (1 - heroBlend) * 0.10;
  sculptureRoot.rotation.x = THREE.MathUtils.lerp(
    sculptureRoot.rotation.x,
    -mouseSmooth.y * 0.12 + scrollProgress * 0.38,
    0.06
  );

  // Wall-clock cubic-eased Mode Morphing (frame-rate independent -> zero ghosting!)
  const morphT = easeOutCubic(Math.min(1, (nowMs - morphStartMs) / MORPH_DURATION_MS));
  const groups = { 1: mode1Group, 2: mode2Group, 3: mode3Group };
  for (const id of [1, 2, 3]) {
    const targetW = activeMode === id ? 1.0 : 0.0;
    modeWeights[id] = THREE.MathUtils.lerp(morphFrom[id], targetW, morphT);
    const g = groups[id];
    const wt = modeWeights[id];
    g.visible = wt > 0.015;
    if (g.visible) {
      const s = 0.001 + Math.pow(wt, 0.85) * 0.999;
      g.scale.setScalar(s);
      g.position.y = (1 - wt) * -0.45;
    }
  }

  // Smooth camera angle glide upon mode switch (aborts immediately if user drags)
  if (cameraGlide && !isUserDragging) {
    const gt = easeOutCubic(Math.min(1, (nowMs - cameraGlide.startMs) / cameraGlide.durationMs));
    const dist = getCameraDistanceForViewport(w);
    // Shortest angular path for theta
    let dTheta = ((cameraGlide.goalTheta - cameraGlide.startTheta + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    tmpSph.set(
      dist,
      THREE.MathUtils.lerp(cameraGlide.startPhi, cameraGlide.goalPhi, gt),
      cameraGlide.startTheta + dTheta * gt
    );
    camera.position.setFromSpherical(tmpSph).add(controls.target);
    camera.lookAt(controls.target);
    if (gt >= 1) cameraGlide = null;
  }

  // ---- Animate Mode 1: Crystalline Monolith ----
  if (mode1Group.visible) {
    coreMesh.rotation.y = elapsed * 0.30;
    coreMesh.rotation.x = Math.sin(elapsed * 0.36) * 0.22;

    crystalHousing.rotation.y = -elapsed * 0.16;
    crystalHousing.rotation.x = Math.sin(elapsed * 0.24) * 0.18;
    crystalHousing.rotation.z = Math.cos(elapsed * 0.19) * 0.12;

    gyroRing1.rotation.z = elapsed * 0.38;
    gyroRing1.rotation.x = Math.PI * 0.44 + Math.sin(elapsed * 0.4) * 0.08;

    gyroRing2.rotation.z = -elapsed * 0.29;
    gyroRing2.rotation.y = Math.PI * 0.34 + Math.cos(elapsed * 0.32) * 0.10;

    gyroRing3.rotation.z = elapsed * 0.44;
    gyroRing3.rotation.x = -Math.PI * 0.32 + Math.sin(elapsed * 0.37) * 0.09;

    for (let i = 0; i < PRISM_COUNT; i++) {
      const sp = prismSpecs[i];
      const ang = sp.phase + elapsed * sp.speed;
      const r = sp.radius + Math.sin(elapsed * sp.bobSpeed + sp.phase) * 0.11;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      const y = Math.sin(ang * 1.5 + sp.phase) * (0.82 + Math.abs(sp.tiltX)) + Math.cos(elapsed * sp.bobSpeed + i) * 0.14;

      dummyObj.position.set(x, y, z);
      dummyObj.rotation.set(
        elapsed * 0.7 + sp.tiltX * 2.0,
        ang + elapsed * 0.5,
        sp.tiltZ * 2.0
      );
      dummyObj.scale.setScalar(sp.scale);
      dummyObj.updateMatrix();
      prismInst.setMatrixAt(i, dummyObj.matrix);
    }
    prismInst.instanceMatrix.needsUpdate = true;
  }

  // ---- Animate Mode 2: 7×7 Architectural Grid ----
  if (mode2Group.visible) {
    gridPivot.rotation.y = -0.62 + Math.sin(elapsed * 0.22) * 0.18;
    gridHalo.rotation.z = elapsed * 0.26;

    const curX = mouseSmooth.x * 2.0;
    const curZ = -mouseSmooth.y * 2.0;

    for (let i = 0; i < PILLAR_COUNT; i++) {
      const pc = pillarCoords[i];
      const distCenter = Math.hypot(pc.x, pc.z);
      const wave1 = Math.sin(pc.x * 1.45 + elapsed * 2.1) * Math.cos(pc.z * 1.45 - elapsed * 1.55);
      const wave2 = Math.sin(distCenter * 2.2 - elapsed * 2.6) * 0.45;
      const dMouseSq = (pc.x - curX) * (pc.x - curX) + (pc.z - curZ) * (pc.z - curZ);
      const cursorLift = Math.exp(-dMouseSq * 0.72) * 1.42;

      const hVal = Math.max(0.24, 0.92 + (wave1 * 0.55 + wave2) * 0.62 + cursorLift);

      dummyObj.position.set(pc.x, 0, pc.z);
      dummyObj.rotation.set(0, 0, 0);
      dummyObj.scale.set(1, hVal, 1);
      dummyObj.updateMatrix();
      pillarInst.setMatrixAt(i, dummyObj.matrix);

      dummyObj.position.set(pc.x, hVal + 0.036, pc.z);
      dummyObj.scale.set(1, 1, 1);
      dummyObj.updateMatrix();
      capInst.setMatrixAt(i, dummyObj.matrix);

      const tNorm = THREE.MathUtils.clamp((hVal - 0.30) / 1.75, 0, 1);
      if (cursorLift > 0.38) {
        tmpColor.copy(goldCapCol).lerp(cyanCapCol, THREE.MathUtils.clamp(cursorLift * 0.85, 0, 1));
      } else {
        tmpColor.copy(dimCapCol).lerp(goldCapCol, tNorm);
      }
      capInst.setColorAt(i, tmpColor);
    }
    pillarInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    if (capInst.instanceColor) capInst.instanceColor.needsUpdate = true;
  }

  // ---- Animate Mode 3: Holographic Card Slab & UI Glass Planes ----
  if (mode3Group.visible) {
    slabPivot.rotation.y = Math.sin(elapsed * 0.55) * 0.24 + mouseSmooth.x * 0.24;
    slabPivot.rotation.x = Math.cos(elapsed * 0.42) * 0.09 - mouseSmooth.y * 0.14;
    slabPivot.position.y = Math.sin(elapsed * 1.15) * 0.07;
    slabRing.rotation.z = elapsed * 0.32;

    for (const sat of satelliteMeshes) {
      sat.group.position.x = sat.basePos.x + Math.sin(elapsed * 0.65 + sat.phase) * 0.08;
      sat.group.position.y = sat.basePos.y + Math.cos(elapsed * 0.92 + sat.phase) * 0.10;
      sat.group.position.z = sat.basePos.z + Math.sin(elapsed * 0.55 + sat.phase) * 0.10;
    }
  }

  controls.update();
  hudTick += dt;
  if (hudTick > 0.12 && camTelemetry) {
    const azm = Math.round(((controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360);
    const elv = Math.round(90 - (controls.getPolarAngle() * 180) / Math.PI);
    const sign = elv >= 0 ? '+' : '';
    camTelemetry.textContent = `AZM ${String(azm).padStart(3, '0')}° · ELV ${sign}${String(elv).padStart(2, '0')}°`;
    hudTick = 0;
  }

  renderer.render(scene, camera);
}

animate();

// Clean diagnostic / QA API
window.__STUDIO_3D__ = {
  setMode,
  getState: () => ({
    activeMode,
    modeWeights: { ...modeWeights },
    fps: smoothedFps,
    scrollProgress,
    rendererInfo: {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    },
    canvasSize: { w: canvas.width, h: canvas.height },
  }),
};
