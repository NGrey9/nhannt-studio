import * as THREE from 'three';

/* ============================================================================
 * Guided Breathing Protocols (Wellbeing Mode + Target Pacer Ring)
 * ========================================================================== */
const PROTOCOLS = Object.freeze({
  coherent: {
    id: 'coherent',
    name: 'Coherent 6 BrPM',
    targetBrpm: 6.0,
    desc: '5s inhale · 5s exhale (resonant calm)',
    phases: [
      { label: 'INHALE', cue: 'Inhale gently as the golden silk lantern rises…', duration: 5.0, from: -1, to: 1 },
      { label: 'EXHALE', cue: 'Exhale smoothly and watch the twilight mist clear…', duration: 5.0, from: 1, to: -1 },
    ],
  },
  '478': {
    id: '478',
    name: '4-7-8 Deep Unwind',
    targetBrpm: 3.16,
    desc: '4s inhale · 7s hold · 8s long exhale',
    phases: [
      { label: 'INHALE', cue: 'Inhale softly through the nose for 4 seconds…', duration: 4.0, from: -1, to: 1 },
      { label: 'HOLD', cue: 'Rest peacefully in stillness for 7 seconds…', duration: 7.0, from: 1, to: 1 },
      { label: 'EXHALE', cue: 'Release a long, quiet 8-second exhale…', duration: 8.0, from: 1, to: -1 },
    ],
  },
  box: {
    id: 'box',
    name: 'Box 4-4-4-4',
    targetBrpm: 3.75,
    desc: '4s inhale · 4s hold · 4s exhale · 4s rest',
    phases: [
      { label: 'INHALE', cue: 'Steady 4-second inhale — expand the aura…', duration: 4.0, from: -1, to: 1 },
      { label: 'HOLD', cue: 'Hold gently at the peak for 4 seconds…', duration: 4.0, from: 1, to: 1 },
      { label: 'EXHALE', cue: 'Smooth 4-second exhale across the river…', duration: 4.0, from: 1, to: -1 },
      { label: 'REST', cue: 'Quiet 4-second pause before the next breath…', duration: 4.0, from: -1, to: -1 },
    ],
  },
});

const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

/* ============================================================================
 * Application State
 * ========================================================================== */
const state = {
  active: false,
  experienceMode: 'game', // 'game' | 'wellbeing'
  protocolId: 'coherent',
  sourceMode: 'standby', // 'standby' | 'live' | 'preview'
  bridgeDetected: false,
  apiKeyConfigured: false,
  liveBridgeConnected: false,
  cameras: [],
  selectedCameraId: '',
  ws: null,
  connectionId: 0,
  reconnectAttempts: 0,
  reconnectTimer: null,
  intentionalClose: false,

  // Physiological signals — start cleared (null/false) so synthetic defaults NEVER leak into Live SDK!
  hasLiveTelemetry: false,
  pulseRate: null,
  pulseStable: false,
  breathingRate: null,
  breathingStable: false,
  hrvRmssd: null,
  hrvStable: false,
  coherence: 0,
  breathWave: 0,
  talking: false,

  // Game Mode (Lantern Ascent)
  scoreAccum: 34, // starts with 4/12 lanterns glowing symmetrically across the river
  harmonyScore: 420,
  streakSeconds: 0,
  streakMult: 1,
  lastLitCount: 4,
  solsticeReached: false,

  // Wellbeing Mode (Guided Pacer)
  phaseElapsed: 0,
  phaseIndex: 0,
  completedCycles: 0,
  lastPhaseCue: '',
  smoothTargetWave: -1.0,
  smoothUserWave: -0.85,

  // Accessibility
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false,
  highContrast: false,
  audioEnabled: false,
  audioCtx: null,
};

// Pre-seed waveform ring buffers ending smoothly at -1.0 (matches phaseIndex=0 start -> ZERO cliff-drop!)
const WAVE_HISTORY = 110;
const SAMPLE_INTERVAL = 0.055; // ~6.05s window across sparkline
function sampleCoherentAt(secBack) {
  // 10s period (5s inhale -1->1, 5s exhale 1->-1); at secBack=0 value is -1.0
  return -Math.cos((secBack * 2 * Math.PI) / 10.0);
}
const targetWaveBuf = Array.from({ length: WAVE_HISTORY }, (_, i) => {
  const secBack = (WAVE_HISTORY - 1 - i) * SAMPLE_INTERVAL;
  return sampleCoherentAt(secBack);
});
const liveWaveBuf = Array.from({ length: WAVE_HISTORY }, (_, i) => {
  const secBack = (WAVE_HISTORY - 1 - i) * SAMPLE_INTERVAL;
  return sampleCoherentAt(secBack + 0.18) * 0.88;
});
let waveSampleTimer = 0;

/* ============================================================================
 * DOM References
 * ========================================================================== */
const el = {
  sceneRoot: document.getElementById('scene-root'),
  consentModal: document.getElementById('consentModal'),
  consentBox: document.getElementById('consentBox'),
  startLiveBtn: document.getElementById('startLiveBtn'),
  startPreviewBtn: document.getElementById('startPreviewBtn'),
  modalBridgeNote: document.getElementById('modalBridgeNote'),
  topSourcePill: document.getElementById('topSourcePill'),
  pulseDot: document.getElementById('pulseDot'),
  audioBtn: document.getElementById('audioBtn'),
  hcBtn: document.getElementById('hcBtn'),
  rmBtn: document.getElementById('rmBtn'),
  stopBtn: document.getElementById('stopBtn'),

  tabGame: document.getElementById('tabGame'),
  tabWellbeing: document.getElementById('tabWellbeing'),
  modeKicker: document.getElementById('modeKicker'),
  modeHeadline: document.getElementById('modeHeadline'),
  modeSubtitle: document.getElementById('modeSubtitle'),
  gameModule: document.getElementById('gameModule'),
  wellbeingModule: document.getElementById('wellbeingModule'),

  valBpm: document.getElementById('valBpm'),
  valBrpm: document.getElementById('valBrpm'),
  valHrv: document.getElementById('valHrv'),
  valCoh: document.getElementById('valCoh'),
  dotPulse: document.getElementById('dotPulse'),
  dotBreath: document.getElementById('dotBreath'),
  dotHrv: document.getElementById('dotHrv'),
  sourceMiniTag: document.getElementById('sourceMiniTag'),
  waveCanvas: document.getElementById('waveCanvas'),

  gameScore: document.getElementById('gameScore'),
  gameStreak: document.getElementById('gameStreak'),
  gameStage: document.getElementById('gameStage'),
  lanternCount: document.getElementById('lanternCount'),
  progressBar: document.getElementById('progressBar'),
  solsticeBanner: document.getElementById('solsticeBanner'),
  replayGameBtn: document.getElementById('replayGameBtn'),

  phaseName: document.getElementById('phaseName'),
  phaseTimer: document.getElementById('phaseTimer'),
  phaseBar: document.getElementById('phaseBar'),
  protoDesc: document.getElementById('protoDesc'),
  cycleCount: document.getElementById('cycleCount'),

  bridgeCard: document.getElementById('bridgeCard'),
  sdkStatus: document.getElementById('sdkStatus'),
  validationHint: document.getElementById('validationHint'),
  switchSourceBtn: document.getElementById('switchSourceBtn'),
  bridgeAlert: document.getElementById('bridgeAlert'),
  alertTitle: document.getElementById('alertTitle'),
  alertMsg: document.getElementById('alertMsg'),
  alertFallbackBtn: document.getElementById('alertFallbackBtn'),
  cameraRow: document.getElementById('cameraRow'),
  cameraSelect: document.getElementById('cameraSelect'),

  simLab: document.getElementById('simLab'),
  simLabBadge: document.getElementById('simLabBadge'),
  simLockNote: document.getElementById('simLockNote'),
  simBrpm: document.getElementById('simBrpm'),
  simBpm: document.getElementById('simBpm'),
  simHrv: document.getElementById('simHrv'),
  simBrpmLbl: document.getElementById('simBrpmLbl'),
  simBpmLbl: document.getElementById('simBpmLbl'),
  simHrvLbl: document.getElementById('simHrvLbl'),

  breathCue: document.getElementById('breathCue'),
  mobileBreathCue: document.getElementById('mobileBreathCue'),
  leftHudPanel: document.getElementById('leftHudPanel'),
  rightHudPanel: document.getElementById('rightHudPanel'),
  mobileCollapseBtn: document.getElementById('mobileCollapseBtn'),
};

/* ============================================================================
 * Procedural High-Craft Textures & Sculpted Organic Geometries
 * ========================================================================== */
function createGlowTexture(innerRgba, midRgba, outerRgba = 'rgba(0,0,0,0)', size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.35, midRgba);
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Refined Silver-Champagne Crescent Moon with subtle lunar maria craters and gentle corona.
 */
function createCrescentMoonTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.3;

  // Soft restrained atmospheric moonlight corona (no chalky oversized white blob)
  const halo = ctx.createRadialGradient(cx - r * 0.15, cy, r * 0.2, cx, cy, size * 0.48);
  halo.addColorStop(0, 'rgba(232, 241, 255, 0.24)');
  halo.addColorStop(0.5, 'rgba(147, 197, 253, 0.08)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = size;
  moonCanvas.height = size;
  const mctx = moonCanvas.getContext('2d');

  // Warm-silver lunar disc gradient
  const grad = mctx.createRadialGradient(cx - r * 0.25, cy - r * 0.18, r * 0.08, cx, cy, r);
  grad.addColorStop(0, '#f4f7ff');
  grad.addColorStop(0.65, '#dce7f7');
  grad.addColorStop(1, '#a9bdd9');
  mctx.fillStyle = grad;
  mctx.beginPath();
  mctx.arc(cx, cy, r, 0, Math.PI * 2);
  mctx.fill();

  // Subtle lunar maria craters clipped inside disc
  mctx.save();
  mctx.beginPath();
  mctx.arc(cx, cy, r, 0, Math.PI * 2);
  mctx.clip();
  const craters = [
    [-0.42, -0.22, 0.2, 0.11],
    [-0.52, 0.22, 0.16, 0.09],
    [-0.25, 0.44, 0.14, 0.08],
    [-0.18, -0.45, 0.12, 0.08],
    [-0.64, -0.02, 0.11, 0.07],
  ];
  craters.forEach(([ox, oy, cr, alpha]) => {
    const cg = mctx.createRadialGradient(
      cx + ox * r,
      cy + oy * r,
      0,
      cx + ox * r,
      cy + oy * r,
      cr * r,
    );
    cg.addColorStop(0, `rgba(110, 134, 168, ${alpha})`);
    cg.addColorStop(1, 'rgba(110, 134, 168, 0)');
    mctx.fillStyle = cg;
    mctx.beginPath();
    mctx.arc(cx + ox * r, cy + oy * r, cr * r, 0, Math.PI * 2);
    mctx.fill();
  });
  mctx.restore();

  // Soft shadow cutout for natural waxing crescent
  mctx.globalCompositeOperation = 'destination-out';
  mctx.beginPath();
  mctx.arc(cx + r * 0.46, cy - r * 0.14, r * 0.92, 0, Math.PI * 2);
  mctx.fill();

  ctx.drawImage(moonCanvas, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Hand-woven Hoi An Silk Lantern CanvasTexture with molten candle core & fine horizontal silk weave.
 */
function createSilkLanternTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Vertical warmth: rich cinnamon-amber near wood collars -> luminous candle ivory core at heart
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0.0, '#78320b');
  g.addColorStop(0.14, '#c45d16');
  g.addColorStop(0.35, '#f6b850');
  g.addColorStop(0.52, '#fff5d1');
  g.addColorStop(0.68, '#f4b34a');
  g.addColorStop(0.86, '#ba5613');
  g.addColorStop(1.0, '#6e2c09');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Delicate silk slub & fine horizontal woven texture
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255, 250, 230, 0.055)' : 'rgba(120, 48, 12, 0.06)';
    ctx.fillRect(0, y, size, 1);
  }
  // Subtle vertical pleated silk sheen between ribs
  for (let x = 0; x < size; x += Math.floor(size / 10)) {
    const sg = ctx.createLinearGradient(x, 0, x + size / 10, 0);
    sg.addColorStop(0, 'rgba(90, 35, 8, 0.18)');
    sg.addColorStop(0.5, 'rgba(255, 248, 220, 0.10)');
    sg.addColorStop(1, 'rgba(90, 35, 8, 0.18)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, size / 10, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pearl-Rose -> Luminous Ivory Gradient Texture for Sculpted Curved Lotus Petals.
 */
function createLotusPetalTexture(size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, size, 0, 0);
  g.addColorStop(0.0, '#9d3d64');
  g.addColorStop(0.35, '#df7ea4');
  g.addColorStop(0.72, '#f7c8da');
  g.addColorStop(1.0, '#fff4f7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Parametric Sculpted Cupped Lotus Petal Mesh (organic double curvature — zero flat low-poly spikes!).
 */
function createCurvedLotusPetalGeometry(length = 0.82, maxWidth = 0.34, cupDepth = 0.12, curlUp = 0.24) {
  const segU = 12; // width across petal (-1..1)
  const segV = 16; // base to tip (0..1)
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    // Teardrop organic petal silhouette width envelope
    const widthEnv = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const halfW = maxWidth * 0.5 * widthEnv;
    // Graceful upward cup & tip lift
    const zPos = v * length;
    const yBase = Math.pow(v, 1.85) * curlUp + Math.sin(v * Math.PI) * 0.05;

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1; // -1..1
      const x = u * halfW;
      // Cupped cross-section (hollow center curving up at edges)
      const cup = (u * u) * cupDepth * Math.sin(v * Math.PI);
      positions.push(x, yBase + cup, zPos);
      uvs.push(uNorm, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createLanternProfile(radius = 0.78, height = 1.68) {
  const pts = [];
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const y = (u - 0.5) * height;
    const bulge = Math.sin(u * Math.PI);
    const r = Math.max(0.08, radius * (0.34 + 0.66 * Math.pow(bulge, 0.68)));
    pts.push(new THREE.Vector2(r, y));
  }
  return pts;
}

/* ============================================================================
 * Three.js r170 Cinematic Twilight River Sanctuary
 * ========================================================================== */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050e17);
scene.fog = new THREE.FogExp2(0x081928, 0.032);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 140);

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  el.sceneRoot.appendChild(renderer.domElement);
} catch {
  renderer = null;
}

// Twilight Atmospheric Sky Dome Shader
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uTop: { value: new THREE.Color(0x040b15) },
    uMid: { value: new THREE.Color(0x0c2438) },
    uHorizon: { value: new THREE.Color(0x213f55) },
    uWarmth: { value: 0.42 },
  },
  vertexShader: `
    varying vec3 vPos;
    void main() {
      vPos = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uTop;
    uniform vec3 uMid;
    uniform vec3 uHorizon;
    uniform float uWarmth;
    varying vec3 vPos;
    void main() {
      float h = clamp(vPos.y, 0.0, 1.0);
      vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.36, h));
      col = mix(col, uTop, smoothstep(0.28, 0.85, h));
      float duskBand = exp(-pow((h - 0.035) * 8.0, 2.0)) * uWarmth;
      col += vec3(0.34, 0.21, 0.09) * duskBand;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(76, 32, 20), skyMat));

// Refined Crescent Moon — positioned cleanly in quiet upper-right sky gap (ZERO lantern overlap!)
const moonSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createCrescentMoonTexture(256),
    transparent: true,
    depthWrite: false,
    fog: false,
  }),
);
moonSprite.position.set(7.8, 8.2, -26);
moonSprite.scale.set(3.7, 3.7, 1);
scene.add(moonSprite);

// Ambient & Directional Twilight Lighting
scene.add(new THREE.AmbientLight(0x305978, 1.05));
const moonLight = new THREE.DirectionalLight(0xaad5ff, 1.15);
moonLight.position.set(9, 14, -14);
scene.add(moonLight);

const heroLight = new THREE.PointLight(0xffbe55, 6.2, 28);
heroLight.position.set(0, 2.25, 0.2);
scene.add(heroLight);

// Distant Layered Twilight Mountain Silhouettes
function addMountainRange(radius, heightBase, amp, colorHex, seedOffset) {
  const segs = 80;
  const geo = new THREE.CylinderGeometry(radius, radius + 3.8, heightBase, segs, 1, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const ang = Math.atan2(z, x);
      const ridge =
        Math.sin(ang * 5 + seedOffset) * amp +
        Math.sin(ang * 11 - seedOffset * 1.4) * (amp * 0.45) +
        Math.cos(ang * 17 + seedOffset) * (amp * 0.2);
      const backMask = z < 4 ? 1.0 : 0.35;
      pos.setY(i, Math.max(0.4, heightBase * 0.5 + ridge * backMask));
    }
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.92,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = heightBase * 0.3;
  scene.add(mesh);
}
addMountainRange(35, 4.0, 2.2, 0x0b1d2e, 0.8);
addMountainRange(47, 6.8, 3.5, 0x081624, 2.3);

// Custom GLSL Shimmering Moonlit & Lantern-Lit Twilight River Surface
// Eliminates pitch-black void + renders silky animated water ripples, lantern glow pool, & moonlight path!
const waterShaderMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uCoherence: { value: 0.94 },
    uBreathNorm: { value: 0.5 },
    uTargetNorm: { value: 0.5 },
    uPulseOsc: { value: 0.5 },
    uRingColor: { value: new THREE.Color(0x3ee0cf) },
    uGoldColor: { value: new THREE.Color(0xf6c86e) },
    uMotion: { value: 1.0 },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uCoherence;
    uniform float uBreathNorm;
    uniform float uTargetNorm;
    uniform float uPulseOsc;
    uniform vec3 uRingColor;
    uniform vec3 uGoldColor;
    uniform float uMotion;
    varying vec3 vWorldPos;

    void main() {
      vec2 p = vWorldPos.xz;
      float r = length(p);
      float t = uTime * uMotion;

      // Subtle multi-layered water shimmer waves
      float w1 = sin(p.x * 1.65 + t * 1.1 + sin(p.y * 0.9 - t * 0.65) * 1.4);
      float w2 = cos(p.y * 2.35 - t * 1.45 + p.x * 0.55);
      float w3 = sin(r * 2.8 - t * 1.9);
      float shimmer = (w1 * 0.45 + w2 * 0.35 + w3 * 0.2) * 0.5 + 0.5;

      // Rich twilight river water base (deep indigo-teal reflecting dusk horizon — never flat black void)
      float horizonFade = smoothstep(2.0, 34.0, r);
      vec3 deepWater = vec3(0.028, 0.086, 0.145);
      vec3 midWater = vec3(0.055, 0.148, 0.228);
      vec3 duskReflect = vec3(0.11, 0.20, 0.28);
      vec3 col = mix(deepWater, midWater, 0.35 + shimmer * 0.35);
      col = mix(col, duskReflect, horizonFade * 0.65);

      // Warm rippling lantern reflection beneath Hero Lantern (organic water-broken shimmer!)
      float centerGlow = exp(-r * 0.34) * (0.42 + uCoherence * 0.28 + uPulseOsc * 0.08);
      float rippleGlint = smoothstep(0.58, 0.96, shimmer) * exp(-r * 0.18) * 0.22;
      col += vec3(0.96, 0.66, 0.24) * (centerGlow * (0.72 + shimmer * 0.42) + rippleGlint);

      // Soft silver moonlight shimmer trail on upper-right river
      float moonX = p.x - (2.4 + (-p.y) * 0.24);
      float moonMask = smoothstep(2.0, -6.0, p.y) * exp(-moonX * moonX * 0.14);
      float moonSparkle = smoothstep(0.55, 0.95, shimmer) * moonMask * 0.34;
      col += vec3(0.68, 0.83, 0.98) * (moonMask * 0.12 + moonSparkle);

      // Ultra-refined Luminous Bio-Sync Water Rings (feather-soft Gaussian filaments — zero plastic solid bands!)
      float liveRadius = 1.45 + uBreathNorm * 1.55;
      float targetRadius = 1.45 + uTargetNorm * 1.55;

      float liveFilament = exp(-pow((r - liveRadius) * 14.0, 2.0)) * 0.95
                         + exp(-pow((r - liveRadius) * 4.2, 2.0)) * 0.28;
      float targetFilament = exp(-pow((r - targetRadius) * 20.0, 2.0)) * 0.78
                           + exp(-pow((r - targetRadius) * 6.0, 2.0)) * 0.16;

      // Subtle expanding concentric harmonic water ripples
      float ripplePhase1 = fract(t * 0.14);
      float ripplePhase2 = fract(t * 0.14 + 0.5);
      float ripR1 = 1.3 + ripplePhase1 * 5.8;
      float ripR2 = 1.3 + ripplePhase2 * 5.8;
      float rip1 = exp(-pow((r - ripR1) * 10.0, 2.0)) * (1.0 - ripplePhase1) * 0.38;
      float rip2 = exp(-pow((r - ripR2) * 10.0, 2.0)) * (1.0 - ripplePhase2) * 0.32;

      col += uGoldColor * targetFilament;
      col += uRingColor * (liveFilament + rip1 + rip2);

      // Distance atmospheric mist blend into sky horizon
      float fogFactor = 1.0 - exp(-pow(r * (0.044 - uCoherence * 0.015), 2.0));
      vec3 fogCol = mix(vec3(0.032, 0.095, 0.155), vec3(0.08, 0.17, 0.25), uCoherence * 0.4);
      col = mix(col, fogCol, clamp(fogFactor, 0.0, 0.92));

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(110, 110, 1, 1), waterShaderMat);
waterMesh.rotation.x = -Math.PI / 2;
scene.add(waterMesh);

const warmGlowTex = createGlowTexture('rgba(255, 228, 156, 0.85)', 'rgba(245, 158, 11, 0.28)');
const coolGlowTex = createGlowTexture('rgba(165, 216, 255, 0.45)', 'rgba(96, 165, 250, 0.12)');

// Hero Bio-Reactive Vietnamese Silk Lantern (Sculpted Lathe + Slim Bronze Ribs + Gold Collars + Multi-Strand Tassel)
const heroGroup = new THREE.Group();
scene.add(heroGroup);

const silkTex = createSilkLanternTexture(512);
const silkMat = new THREE.MeshStandardMaterial({
  map: silkTex,
  emissiveMap: silkTex,
  color: 0xffe9ba,
  emissive: 0xf59e0b,
  emissiveIntensity: 1.32,
  roughness: 0.42,
  metalness: 0.04,
});
const woodMat = new THREE.MeshStandardMaterial({
  color: 0x422614,
  roughness: 0.4,
  metalness: 0.35,
});
const bronzeRibMat = new THREE.MeshStandardMaterial({
  color: 0x5c361a,
  emissive: 0x261205,
  emissiveIntensity: 0.35,
  roughness: 0.42,
  metalness: 0.52,
});
const ornateGoldMat = new THREE.MeshStandardMaterial({
  color: 0xe6b95c,
  emissive: 0x7c4a0d,
  emissiveIntensity: 0.45,
  roughness: 0.26,
  metalness: 0.78,
});
const tasselMat = new THREE.MeshStandardMaterial({
  color: 0xf2ba49,
  emissive: 0x853b09,
  emissiveIntensity: 0.35,
  roughness: 0.46,
});

const heroProfile = createLanternProfile(0.84, 1.78);
const heroBody = new THREE.Mesh(new THREE.LatheGeometry(heroProfile, 40), silkMat);
heroBody.position.y = 2.02;
heroGroup.add(heroBody);

// 10 Slim Warm Bronze-Umber Meridian Ribs (refined 0.0085 radius — zero thick black cartoon lines!)
for (let r = 0; r < 10; r++) {
  const ribCurvePts = heroProfile.map((p) => new THREE.Vector3(p.x * 1.008, p.y + 2.02, 0));
  const ribGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribCurvePts), 24, 0.0085, 6, false);
  const rib = new THREE.Mesh(ribGeo, bronzeRibMat);
  rib.rotation.y = (r / 10) * Math.PI * 2;
  heroGroup.add(rib);
}

// Ornate Top Crown & Gold Filigree Collar Rings
const heroCapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.16, 28), woodMat);
heroCapTop.position.y = 2.93;
heroGroup.add(heroCapTop);

const topGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 10, 32), ornateGoldMat);
topGoldRing.rotation.x = Math.PI / 2;
topGoldRing.position.y = 2.86;
heroGroup.add(topGoldRing);

const heroFinial = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 10, 24), ornateGoldMat);
heroFinial.position.y = 3.1;
heroGroup.add(heroFinial);

// Ornate Bottom Pedestal Collar & Gold Rim
const heroCapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.15, 28), woodMat);
heroCapBase.position.y = 1.11;
heroGroup.add(heroCapBase);

const botGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 10, 32), ornateGoldMat);
botGoldRing.rotation.x = Math.PI / 2;
botGoldRing.position.y = 1.18;
heroGroup.add(botGoldRing);

// Multi-Strand Tapered Silk Tassel beneath Lantern
const tasselGroup = new THREE.Group();
tasselGroup.position.y = 1.03;
const tasselCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8), ornateGoldMat);
tasselCord.position.y = -0.09;
const tasselBead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), ornateGoldMat);
tasselBead.position.y = -0.2;
tasselGroup.add(tasselCord, tasselBead);

// 9 delicate individual tapered silk strands fanning naturally
for (let s = 0; s < 9; s++) {
  const ang = (s / 9) * Math.PI * 2;
  const ringR = s === 0 ? 0 : 0.032;
  const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.005, 0.38, 6), tasselMat);
  strand.position.set(Math.cos(ang) * ringR, -0.4, Math.sin(ang) * ringR);
  strand.rotation.z = Math.cos(ang) * 0.11;
  strand.rotation.x = -Math.sin(ang) * 0.11;
  tasselGroup.add(strand);
}
heroGroup.add(tasselGroup);

// Soft Radiant Candle Aura Sprite inside Hero Lantern
const heroAura = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: warmGlowTex,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
);
heroAura.position.y = 2.02;
heroAura.scale.set(4.1, 4.3, 1);
heroGroup.add(heroAura);

// Sculpted Double-Tier Pearl-Rose -> Ivory Curved Lotus Altar floating on River
const lotusGroup = new THREE.Group();
const lotusTex = createLotusPetalTexture(128);
const outerPetalMat = new THREE.MeshStandardMaterial({
  map: lotusTex,
  color: 0xffd5e5,
  emissive: 0x7a1c48,
  emissiveIntensity: 0.28,
  roughness: 0.36,
  metalness: 0.06,
  side: THREE.DoubleSide,
});
const innerPetalMat = new THREE.MeshStandardMaterial({
  map: lotusTex,
  color: 0xfff0f5,
  emissive: 0x9d2b5e,
  emissiveIntensity: 0.24,
  roughness: 0.32,
  metalness: 0.04,
  side: THREE.DoubleSide,
});

const outerPetalGeo = createCurvedLotusPetalGeometry(0.92, 0.42, 0.11, 0.22);
const innerPetalGeo = createCurvedLotusPetalGeometry(0.68, 0.34, 0.13, 0.34);

for (let p = 0; p < 8; p++) {
  const a = (p / 8) * Math.PI * 2;
  const petal = new THREE.Mesh(outerPetalGeo, outerPetalMat);
  petal.rotation.y = a;
  petal.position.set(Math.sin(a) * 0.24, 0.05, Math.cos(a) * 0.24);
  lotusGroup.add(petal);
}
for (let p = 0; p < 8; p++) {
  const a = ((p + 0.5) / 8) * Math.PI * 2;
  const petal = new THREE.Mesh(innerPetalGeo, innerPetalMat);
  petal.rotation.y = a;
  petal.position.set(Math.sin(a) * 0.16, 0.08, Math.cos(a) * 0.16);
  lotusGroup.add(petal);
}
// Golden Lotus Heart Core
const lotusCore = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 18, 12),
  new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.9,
    roughness: 0.35,
  }),
);
lotusCore.scale.set(1, 0.45, 1);
lotusCore.position.y = 0.11;
lotusGroup.add(lotusCore);
scene.add(lotusGroup);

// 12 Awakening Sky Lanterns in Scenic Panoramic Crescent (kept cleanly away from upper-right Crescent Moon!)
const miniProfile = createLanternProfile(0.3, 0.68);
const miniBodyGeo = new THREE.LatheGeometry(miniProfile, 22);
const miniCapGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.065, 14);
const lanterns = [];

// Symmetrical center-outward lighting sequence so lit lanterns balance both flanks
const LANTERN_LIGHT_ORDER = [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11];
const LANTERN_RANK = new Array(12);
LANTERN_LIGHT_ORDER.forEach((slotIdx, rank) => {
  LANTERN_RANK[slotIdx] = rank;
});

for (let i = 0; i < 12; i++) {
  const tArc = i / 11;
  const angle = Math.PI * 1.07 + tArc * Math.PI * 0.86;
  const radius = 5.4 + (i % 3) * 2.35;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius - 1.8;

  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: silkTex,
    emissiveMap: silkTex,
    color: 0x5c7c99,
    emissive: 0x1d3b54,
    emissiveIntensity: 0.42,
    roughness: 0.42,
  });
  const body = new THREE.Mesh(miniBodyGeo, mat);
  const capTop = new THREE.Mesh(miniCapGeo, woodMat);
  capTop.position.y = 0.36;
  const capBot = new THREE.Mesh(miniCapGeo, woodMat);
  capBot.position.y = -0.36;

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(1.75, 1.75, 1);

  const coolRimGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: coolGlowTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  coolRimGlow.scale.set(1.25, 1.25, 1);

  group.add(body, capTop, capBot, glow, coolRimGlow);
  // Keep right-side lanterns gracefully lower than the Crescent Moon arc
  const rightSideDrop = x > 2.5 ? -0.45 : 0;
  const baseY = 0.72 + (i % 3) * 0.38;
  group.position.set(x, baseY, z);
  scene.add(group);

  const refl = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  refl.rotation.x = -Math.PI / 2;
  refl.position.set(x, 0.03, z);
  scene.add(refl);

  lanterns.push({
    group,
    mat,
    glow,
    coolRimGlow,
    refl,
    baseY,
    liftHeight: Math.max(1.2, 1.75 + (i % 3) * 0.65 + rightSideDrop),
    phase: i * 0.63,
  });
}

// Soft Circular-Orb Bioluminescent Fireflies & Rising Embers
const orbTex = createGlowTexture('rgba(255, 247, 204, 1)', 'rgba(246, 200, 110, 0.45)', 'rgba(0,0,0,0)', 64);
const STAR_COUNT = 260;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(STAR_COUNT * 3);
const starSpeeds = new Float32Array(STAR_COUNT);
for (let i = 0; i < STAR_COUNT; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 36;
  starPos[i * 3 + 1] = 0.5 + Math.random() * 12;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 28 - 4;
  starSpeeds[i] = 0.14 + Math.random() * 0.42;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starsMat = new THREE.PointsMaterial({
  map: orbTex,
  color: 0xffe6a8,
  size: 0.22,
  transparent: true,
  opacity: 0.78,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const stars = new THREE.Points(starGeo, starsMat);
scene.add(stars);

function updateCameraProjection() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / Math.max(1, h);
  camera.aspect = aspect;
  if (aspect < 0.85) {
    // Portrait mobile framing: generous breathing room for Hero Lantern, Lotus, water glow & high-right Moon
    camera.fov = 58;
    camera.position.set(0, 4.45, 13.0);
    camera.lookAt(0, 0.35, 0);
    moonSprite.position.set(3.9, 7.1, -26);
    moonSprite.scale.set(2.9, 2.9, 1);
  } else {
    camera.fov = 45;
    camera.position.set(0, 3.7, 11.2);
    camera.lookAt(0, 1.85, 0);
    moonSprite.position.set(7.6, 8.1, -26);
    moonSprite.scale.set(3.8, 3.8, 1);
  }
  camera.updateProjectionMatrix();
  if (renderer) renderer.setSize(w, h);
}

updateCameraProjection();
window.addEventListener('resize', updateCameraProjection);

/* ============================================================================
 * Web Audio Pentatonic Chime & Soft Breath Cue Engine
 * ========================================================================== */
function playChime(freq = 392, duration = 1.5, gainPeak = 0.065) {
  if (!state.audioEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) state.audioCtx = new AudioCtx();
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
    const ctx = state.audioCtx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.16;

    osc.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.06);
    osc2.stop(now + duration + 0.06);
  } catch {
    // Ignore audio context restrictions
  }
}

/* ============================================================================
 * UI State Helpers & Clear Live vs. Simulation Separation
 * ========================================================================== */
function updateSourceIndicators() {
  const isLive = state.sourceMode === 'live';
  const isPreview = state.sourceMode === 'preview';

  el.topSourcePill.className = `source-pill ${isLive ? 'live' : isPreview ? 'preview' : 'standby'}`;
  el.topSourcePill.textContent = isLive ? 'LIVE SDK' : isPreview ? 'SIMULATION' : 'STANDBY';

  el.bridgeCard.className = `bridge-status-card ${isLive ? 'live' : isPreview ? 'preview' : 'standby'}`;
  el.sourceMiniTag.className = `v-tag ${isLive ? 'live' : ''}`;
  el.sourceMiniTag.textContent = isLive ? 'LIVE' : 'SIM';

  el.simLab.classList.toggle('locked', isLive);
  el.simLockNote.classList.toggle('hidden', !isLive);
  el.simLabBadge.textContent = isLive ? 'LOCKED' : 'SYNTHETIC';
  el.simBrpm.disabled = isLive;
  el.simBpm.disabled = isLive;
  el.simHrv.disabled = isLive;
}

function showBridgeAlert(title, message) {
  el.alertTitle.textContent = title;
  el.alertMsg.textContent = message;
  el.bridgeAlert.classList.remove('hidden');
}

function hideBridgeAlert() {
  el.bridgeAlert.classList.add('hidden');
}

function setExperienceMode(mode) {
  state.experienceMode = mode;
  const isGame = mode === 'game';
  el.tabGame.classList.toggle('active', isGame);
  el.tabGame.setAttribute('aria-selected', String(isGame));
  el.tabWellbeing.classList.toggle('active', !isGame);
  el.tabWellbeing.setAttribute('aria-selected', String(!isGame));
  el.gameModule.classList.toggle('hidden', !isGame);
  el.wellbeingModule.classList.toggle('hidden', isGame);

  if (isGame) {
    el.modeKicker.textContent = 'Game Mode · Zero-Controller Bio-Sync';
    el.modeHeadline.textContent = 'Breathe to Light the River';
    el.modeSubtitle.textContent =
      'Align with calm 6 BrPM resonance to clear twilight mist, build streaks, and awaken all 12 sky lanterns.';
  } else {
    el.modeKicker.textContent = 'Wellbeing Mode · Guided Biofeedback';
    el.modeHeadline.textContent = 'Guided Breath Sanctuary';
    el.modeSubtitle.textContent =
      'Follow the luminous water halo pacer across calm breathing protocols with live HRV feedback.';
  }
}

function setProtocol(protoId) {
  if (!PROTOCOLS[protoId]) return;
  state.protocolId = protoId;
  state.phaseIndex = 0;
  state.phaseElapsed = 0;
  const proto = PROTOCOLS[protoId];
  el.protoDesc.textContent = proto.desc;

  // Smoothly align target guide curve without an abrupt transition dip
  const totalDur = proto.phases.reduce((sum, p) => sum + p.duration, 0);
  for (let i = 0; i < WAVE_HISTORY; i++) {
    const secBack = (WAVE_HISTORY - 1 - i) * SAMPLE_INTERVAL;
    let phaseTime = ((totalDur - (secBack % totalDur)) % totalDur);
    let val = -1;
    for (const ph of proto.phases) {
      if (phaseTime <= ph.duration) {
        const u = ph.duration > 0 ? phaseTime / ph.duration : 0;
        const eased = 0.5 - 0.5 * Math.cos(u * Math.PI);
        val = ph.from + (ph.to - ph.from) * eased;
        break;
      }
      phaseTime -= ph.duration;
    }
    targetWaveBuf[i] = val;
  }
  state.smoothTargetWave = -1.0;
  renderSparkline();

  document.querySelectorAll('.proto-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.proto === protoId);
  });

  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify({ action: 'set_protocol', targetBrpm: proto.targetBrpm }));
  }
}

function clearVitalsToBlank() {
  state.hasLiveTelemetry = false;
  state.pulseRate = null;
  state.pulseStable = false;
  state.breathingRate = null;
  state.breathingStable = false;
  state.hrvRmssd = null;
  state.hrvStable = false;
  state.coherence = 0;
  state.breathWave = 0;
  state.smoothUserWave = 0;
  state.talking = false;
  liveWaveBuf.fill(0);
  renderSparkline();
}

function seedPreviewVitalsFromSliders() {
  state.hasLiveTelemetry = false;
  state.breathingRate = Number(el.simBrpm.value);
  state.pulseRate = Number(el.simBpm.value);
  state.hrvRmssd = Number(el.simHrv.value);
  state.pulseStable = true;
  state.breathingStable = true;
  state.hrvStable = true;
  state.talking = false;
  state.breathWave = -0.95;
  state.smoothUserWave = -0.88;
  for (let i = 0; i < WAVE_HISTORY; i++) {
    const secBack = (WAVE_HISTORY - 1 - i) * SAMPLE_INTERVAL;
    liveWaveBuf[i] = sampleCoherentAt(secBack + 0.18) * 0.88;
  }
  renderSparkline();
}

function populateCameras(cameras) {
  state.cameras = Array.isArray(cameras) ? cameras : [];
  if (state.cameras.length === 0) {
    el.cameraRow.classList.add('hidden');
    state.selectedCameraId = '';
    return;
  }
  el.cameraRow.classList.remove('hidden');
  el.cameraSelect.innerHTML = '';
  state.cameras.forEach((cam) => {
    const opt = document.createElement('option');
    opt.value = cam.id;
    opt.textContent = cam.name;
    el.cameraSelect.appendChild(opt);
  });
  const stillPresent = state.cameras.some((c) => c.id === state.selectedCameraId);
  if (!stillPresent) {
    state.selectedCameraId = state.cameras[0].id;
  }
  el.cameraSelect.value = state.selectedCameraId;
}

function syncPreviewParamsToBridge() {
  if (state.sourceMode === 'preview' && state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(
      JSON.stringify({
        action: 'set_preview_params',
        breathingRate: state.breathingRate,
        pulseRate: state.pulseRate,
        hrvRmssd: state.hrvRmssd,
      }),
    );
  }
}

/* ============================================================================
 * WebSocket SmartSpectra Bridge Client (Stale-Safe + Exponential Backoff)
 * ========================================================================== */
function clearReconnectTimer() {
  if (state.reconnectTimer) {
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = null;
  }
}

function getWsUrl() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = location.hostname || '127.0.0.1';
  const port = location.port || '8765';
  return `${proto}//${host}:${port}`;
}

function isLocalBridgeHost() {
  const host = location.hostname || '';
  return (host === '127.0.0.1' || host === 'localhost') && location.port === '8765';
}

async function probeLocalBridgeHealth() {
  if (!isLocalBridgeHost()) {
    state.bridgeDetected = false;
    el.modalBridgeNote.textContent =
      '● Static Browser Demo — Run local Node bridge (`npm start` on 127.0.0.1:8765) for live @smartspectra/node-sdk webcam sensing, or launch Simulation Preview.';
    return;
  }
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) throw new Error('health non-200');
    const info = await res.json();
    state.bridgeDetected = true;
    state.apiKeyConfigured = Boolean(info.apiKeyConfigured);
    el.modalBridgeNote.textContent = info.apiKeyConfigured
      ? `● Bridge Ready (SDK v${info.sdkVersion} · API key configured · ${info.camerasCount} camera(s))`
      : `● Bridge Ready (SDK v${info.sdkVersion}) · Set SMARTSPECTRA_API_KEY for live webcam, or use Simulation Preview.`;
  } catch {
    state.bridgeDetected = false;
    el.modalBridgeNote.textContent =
      '● Standalone Browser Mode — Run `npm start` locally for live @smartspectra/node-sdk webcam sensing, or launch Simulation Preview.';
  }
}

function connectBridge(requestedMode) {
  clearReconnectTimer();
  state.intentionalClose = false;
  const myConnId = ++state.connectionId;

  if (!isLocalBridgeHost() && !state.bridgeDetected) {
    if (requestedMode === 'live') {
      showBridgeAlert(
        'Local SmartSpectra Node Bridge Optional',
        'Live webcam sensing runs locally via `SMARTSPECTRA_API_KEY="YOUR_KEY" npm start` on 127.0.0.1:8765. Explore the full 3D sanctuary immediately in Simulation Preview.',
      );
      el.sdkStatus.textContent = '● Static Demo · Local Bridge Optional';
      el.validationHint.textContent = 'Run local Node bridge for webcam sensing, or switch to Simulation Preview.';
      state.sourceMode = 'standby';
      updateSourceIndicators();
    } else {
      state.sourceMode = 'preview';
      el.sdkStatus.textContent = '● SIMULATION PREVIEW (BROWSER)';
      el.validationHint.textContent = 'Interactive browser simulation — local Node bridge optional.';
      updateSourceIndicators();
    }
    return;
  }

  if (state.ws) {
    const prev = state.ws;
    prev.onopen = null;
    prev.onmessage = null;
    prev.onerror = null;
    prev.onclose = null;
    try {
      prev.close();
    } catch {
      // ignore
    }
    state.ws = null;
  }

  el.sdkStatus.textContent = `● Connecting ${getWsUrl()}…`;
  try {
    const ws = new WebSocket(getWsUrl());
    state.ws = ws;

    ws.onopen = () => {
      if (myConnId !== state.connectionId) return;
      state.liveBridgeConnected = true;
      state.reconnectAttempts = 0;
      hideBridgeAlert();
      const proto = PROTOCOLS[state.protocolId];
      ws.send(JSON.stringify({ action: 'set_protocol', targetBrpm: proto.targetBrpm }));
      ws.send(
        JSON.stringify({
          action: 'grant_consent_and_start',
          mode: requestedMode,
          cameraId: state.selectedCameraId || undefined,
        }),
      );
      if (requestedMode === 'simulate') syncPreviewParamsToBridge();
    };

    ws.onmessage = (ev) => {
      if (myConnId !== state.connectionId) return;
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (msg.type === 'hello') {
        state.apiKeyConfigured = Boolean(msg.apiKeyConfigured);
        populateCameras(msg.cameras);
      } else if (msg.type === 'cameras') {
        populateCameras(msg.cameras);
      } else if (msg.type === 'status') {
        if (msg.active && msg.mode === 'live') {
          state.sourceMode = 'live';
          el.sdkStatus.textContent = '● LIVE SMARTSPECTRA SDK';
          el.validationHint.textContent = msg.message || 'Live camera sensing active.';
          hideBridgeAlert();
        } else if (msg.active && msg.mode === 'simulate') {
          state.sourceMode = 'preview';
          el.sdkStatus.textContent = '● SIMULATION PREVIEW (BRIDGE)';
          el.validationHint.textContent = msg.message || 'Synthetic bio-signals active.';
          hideBridgeAlert();
        } else {
          state.sourceMode = 'standby';
          el.sdkStatus.textContent = '● Stopped · Telemetry Cleared';
          el.validationHint.textContent = msg.message || 'Session stopped.';
        }
        updateSourceIndicators();
      } else if (msg.type === 'processingStatus') {
        el.validationHint.textContent = `SmartSpectra Pipeline: ${msg.label || msg.status}`;
      } else if (msg.type === 'validationStatus') {
        el.validationHint.textContent = msg.hint || 'Adjust framing for clear signal.';
      } else if (msg.type === 'telemetry') {
        if (msg.source === 'smartspectra-sdk') {
          state.sourceMode = 'live';
          if (msg.pulseRate != null || msg.breathingRate != null || msg.hrvRmssd != null) {
            state.hasLiveTelemetry = true;
          }
          updateSourceIndicators();
        }
        if (msg.pulseRate != null) state.pulseRate = Number(msg.pulseRate);
        state.pulseStable = Boolean(msg.pulseStable);
        if (msg.breathingRate != null) state.breathingRate = Number(msg.breathingRate);
        state.breathingStable = Boolean(msg.breathingStable);
        if (msg.hrvRmssd != null) state.hrvRmssd = Number(msg.hrvRmssd);
        state.hrvStable = Boolean(msg.hrvStable);
        if (msg.coherence != null) state.coherence = Number(msg.coherence);
        if (msg.breathWave != null) state.breathWave = Number(msg.breathWave);
        state.talking = Boolean(msg.talking);
      } else if (msg.type === 'error') {
        const isMissingKey = msg.code === 'MISSING_API_KEY';
        showBridgeAlert(
          isMissingKey ? 'SMARTSPECTRA_API_KEY Not Set' : `SmartSpectra Notice (${msg.code})`,
          msg.message || 'Unable to start live webcam sensing.',
        );
        el.sdkStatus.textContent = isMissingKey
          ? '● API Key Required for Live Mode'
          : '● Camera / SDK Attention Needed';
        el.validationHint.textContent = 'Run with SMARTSPECTRA_API_KEY or switch to Simulation Preview.';
        state.sourceMode = 'standby';
        clearVitalsToBlank();
        updateSourceIndicators();
      }
    };

    ws.onerror = () => {
      if (myConnId !== state.connectionId) return;
      state.liveBridgeConnected = false;
      if (requestedMode === 'live') state.hasLiveTelemetry = false;
    };

    ws.onclose = () => {
      if (myConnId !== state.connectionId) return;
      state.liveBridgeConnected = false;
      if (requestedMode === 'live') state.hasLiveTelemetry = false;
      if (state.intentionalClose || !state.active) return;

      if (requestedMode === 'live' && state.reconnectAttempts < 4) {
        state.reconnectAttempts += 1;
        const delayMs = Math.min(8000, 1000 * Math.pow(2, state.reconnectAttempts - 1));
        el.sdkStatus.textContent = `● Reconnecting (${state.reconnectAttempts}/4)…`;
        state.reconnectTimer = setTimeout(() => connectBridge(requestedMode), delayMs);
      } else if (requestedMode === 'live') {
        showBridgeAlert(
          'Local SmartSpectra Bridge Unreachable',
          'Start the local bridge with `SMARTSPECTRA_API_KEY="YOUR_KEY" npm start` on 127.0.0.1:8765, or explore using Simulation Preview.',
        );
        el.sdkStatus.textContent = '● Bridge Offline';
        state.sourceMode = 'standby';
        updateSourceIndicators();
      } else {
        state.sourceMode = 'preview';
        el.sdkStatus.textContent = '● SIMULATION PREVIEW (BROWSER)';
        el.validationHint.textContent = 'Interactive local browser simulation — run `npm start` for live webcam.';
        updateSourceIndicators();
      }
    };
  } catch {
    state.liveBridgeConnected = false;
    if (requestedMode === 'simulate') {
      state.sourceMode = 'preview';
      el.sdkStatus.textContent = '● SIMULATION PREVIEW (BROWSER)';
      el.validationHint.textContent = 'Interactive browser preview — zero camera access.';
      updateSourceIndicators();
    }
  }
}

function beginSession(mode) {
  el.consentModal.classList.add('hidden');
  state.active = true;
  hideBridgeAlert();

  if (mode === 'live') {
    // Wipe any preview values immediately so zero synthetic vitals ever appear in Live SDK mode!
    clearVitalsToBlank();
    state.sourceMode = 'live';
    updateSourceIndicators();
    connectBridge('live');
  } else {
    seedPreviewVitalsFromSliders();
    state.sourceMode = 'preview';
    el.sdkStatus.textContent = '● SIMULATION PREVIEW (LOCAL)';
    el.validationHint.textContent = 'Synthetic breathing, pulse & HRV signals active (no webcam used).';
    updateSourceIndicators();
    if (state.bridgeDetected) {
      connectBridge('simulate');
    }
  }
}

function revokeConsent() {
  state.active = false;
  state.intentionalClose = true;
  state.connectionId += 1;
  clearReconnectTimer();
  if (state.ws) {
    const prev = state.ws;
    prev.onopen = null;
    prev.onmessage = null;
    prev.onerror = null;
    prev.onclose = null;
    if (prev.readyState === WebSocket.OPEN) {
      prev.send(JSON.stringify({ action: 'revoke_consent_and_stop' }));
    }
    try {
      prev.close();
    } catch {
      // ignore
    }
    state.ws = null;
    state.liveBridgeConnected = false;
  }
  state.sourceMode = 'standby';
  clearVitalsToBlank();
  el.sdkStatus.textContent = '● Stopped · Telemetry Cleared';
  el.validationHint.textContent = 'Camera stopped & in-memory signals cleared.';
  updateSourceIndicators();
  hideBridgeAlert();

  el.consentBox.checked = false;
  el.startLiveBtn.disabled = true;
  el.consentModal.classList.remove('hidden');
}

/* ============================================================================
 * Event Listeners & Accessibility Controls
 * ========================================================================== */
el.consentBox.addEventListener('change', () => {
  el.startLiveBtn.disabled = !el.consentBox.checked;
});
el.startLiveBtn.addEventListener('click', () => beginSession('live'));
el.startPreviewBtn.addEventListener('click', () => beginSession('preview'));
el.alertFallbackBtn.addEventListener('click', () => beginSession('preview'));
el.stopBtn.addEventListener('click', revokeConsent);

el.switchSourceBtn.addEventListener('click', () => {
  if (state.sourceMode === 'live') {
    beginSession('preview');
  } else {
    revokeConsent();
  }
});

el.cameraSelect.addEventListener('change', (e) => {
  state.selectedCameraId = e.target.value;
  if (state.sourceMode === 'live') {
    connectBridge('live');
  }
});

el.audioBtn.addEventListener('click', () => {
  state.audioEnabled = !state.audioEnabled;
  el.audioBtn.classList.toggle('on', state.audioEnabled);
  el.audioBtn.setAttribute('aria-pressed', String(state.audioEnabled));
  el.audioBtn.textContent = state.audioEnabled ? 'Audio: ON' : 'Audio: OFF';
  if (state.audioEnabled) playChime(523.25, 1.3, 0.06);
});

el.hcBtn.addEventListener('click', () => {
  state.highContrast = !state.highContrast;
  document.body.classList.toggle('high-contrast', state.highContrast);
  el.hcBtn.classList.toggle('on', state.highContrast);
  el.hcBtn.setAttribute('aria-pressed', String(state.highContrast));
});

function applyReducedMotionUI() {
  document.body.classList.toggle('reduced-motion', state.reducedMotion);
  el.rmBtn.classList.toggle('on', state.reducedMotion);
  el.rmBtn.setAttribute('aria-pressed', String(state.reducedMotion));
}
applyReducedMotionUI();
el.rmBtn.addEventListener('click', () => {
  state.reducedMotion = !state.reducedMotion;
  applyReducedMotionUI();
});

el.tabGame.addEventListener('click', () => setExperienceMode('game'));
el.tabWellbeing.addEventListener('click', () => setExperienceMode('wellbeing'));

document.querySelectorAll('.proto-btn').forEach((btn) => {
  btn.addEventListener('click', () => setProtocol(btn.dataset.proto));
});

el.replayGameBtn.addEventListener('click', () => {
  state.scoreAccum = 12;
  state.harmonyScore = 0;
  state.streakSeconds = 0;
  state.streakMult = 1;
  state.lastLitCount = 1;
  state.solsticeReached = false;
  el.solsticeBanner.classList.add('hidden');
  playChime(392.0, 1.4, 0.06);
});

// Preview Simulator Lab Sliders (active only in Simulation Preview)
el.simBrpm.addEventListener('input', (e) => {
  state.breathingRate = Number(e.target.value);
  el.simBrpmLbl.textContent = `${state.breathingRate.toFixed(1)} BrPM`;
  syncPreviewParamsToBridge();
});

el.simBpm.addEventListener('input', (e) => {
  state.pulseRate = Number(e.target.value);
  el.simBpmLbl.textContent = `${Math.round(state.pulseRate)} BPM`;
  syncPreviewParamsToBridge();
});

el.simHrv.addEventListener('input', (e) => {
  state.hrvRmssd = Number(e.target.value);
  el.simHrvLbl.textContent = `${Math.round(state.hrvRmssd)} ms`;
  syncPreviewParamsToBridge();
});

// Mobile Dock Tabs & Collapse
document.querySelectorAll('.mobile-tab[data-dock]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.dock;
    document.body.classList.remove('dock-collapsed');
    el.mobileCollapseBtn.setAttribute('aria-expanded', 'true');
    el.mobileCollapseBtn.textContent = '▾';

    document.querySelectorAll('.mobile-tab[data-dock]').forEach((b) => {
      const active = b.dataset.dock === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    el.leftHudPanel.classList.toggle('mobile-active', target === 'hud');
    el.rightHudPanel.classList.toggle('mobile-active', target === 'bridge');
  });
});

el.mobileCollapseBtn.addEventListener('click', () => {
  const collapsed = document.body.classList.toggle('dock-collapsed');
  el.mobileCollapseBtn.setAttribute('aria-expanded', String(!collapsed));
  el.mobileCollapseBtn.textContent = collapsed ? '▴' : '▾';
});

window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === 'Escape' && state.active) {
    revokeConsent();
  } else if (e.key.toLowerCase() === 'm' && state.active) {
    setExperienceMode(state.experienceMode === 'game' ? 'wellbeing' : 'game');
  }
});

/* ============================================================================
 * Real-Time Breath & Target Pacer Sparkline Renderer (HiDPI + Zero Cliff Glitch)
 * ========================================================================== */
const waveCtx = el.waveCanvas.getContext('2d');
function renderSparkline() {
  if (!waveCtx) return;
  const w = el.waveCanvas.width;
  const h = el.waveCanvas.height;
  waveCtx.clearRect(0, 0, w, h);

  waveCtx.strokeStyle = 'rgba(255,255,255,0.12)';
  waveCtx.lineWidth = 1.4;
  waveCtx.beginPath();
  waveCtx.moveTo(0, h / 2);
  waveCtx.lineTo(w, h / 2);
  waveCtx.stroke();

  const drawCurve = (arr, color, dashed = false, lineWidth = 3.2, fillGradient = false) => {
    waveCtx.save();
    waveCtx.strokeStyle = color;
    waveCtx.lineWidth = lineWidth;
    waveCtx.lineCap = 'round';
    waveCtx.lineJoin = 'round';
    if (dashed) waveCtx.setLineDash([8, 7]);
    waveCtx.beginPath();
    for (let i = 0; i < arr.length; i++) {
      const x = (i / (arr.length - 1)) * w;
      const y = h * 0.5 - Math.max(-1, Math.min(1, arr[i])) * (h * 0.37);
      if (i === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();
    if (fillGradient) {
      waveCtx.lineTo(w, h);
      waveCtx.lineTo(0, h);
      waveCtx.closePath();
      const grad = waveCtx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(62, 224, 207, 0.28)');
      grad.addColorStop(1, 'rgba(62, 224, 207, 0.0)');
      waveCtx.fillStyle = grad;
      waveCtx.fill();
    }
    waveCtx.restore();
  };

  const styles = getComputedStyle(document.body);
  const goldCol = styles.getPropertyValue('--gold').trim() || '#f6c86e';
  const tealCol = styles.getPropertyValue('--teal').trim() || '#3ee0cf';

  drawCurve(targetWaveBuf, goldCol, true, 2.2, false);
  drawCurve(liveWaveBuf, tealCol, false, 3.6, true);
}

/* ============================================================================
 * Guided Protocol Engine & Main 60fps Animation Loop
 * ========================================================================== */
function advanceGuidedProtocol(dt) {
  const proto = PROTOCOLS[state.experienceMode === 'wellbeing' ? state.protocolId : 'coherent'];
  const phase = proto.phases[state.phaseIndex % proto.phases.length];
  state.phaseElapsed += dt;

  if (state.phaseElapsed >= phase.duration) {
    state.phaseElapsed -= phase.duration;
    state.phaseIndex = (state.phaseIndex + 1) % proto.phases.length;
    if (state.phaseIndex === 0 && state.active) {
      state.completedCycles += 1;
    }
    const nextPhase = proto.phases[state.phaseIndex];
    if (state.active && state.audioEnabled) {
      const tone = nextPhase.label === 'INHALE' ? 392.0 : nextPhase.label === 'EXHALE' ? 293.66 : 329.63;
      playChime(tone, 1.2, 0.045);
    }
  }

  const cur = proto.phases[state.phaseIndex % proto.phases.length];
  const progress = Math.min(1, state.phaseElapsed / cur.duration);
  const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
  const targetWave = cur.from + (cur.to - cur.from) * eased;
  const remaining = Math.max(0, cur.duration - state.phaseElapsed);

  return { cur, progress, targetWave, remaining, targetBrpm: proto.targetBrpm };
}

let lastNow = performance.now();
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
  lastNow = now;
  elapsed += dt;

  const pacer = advanceGuidedProtocol(dt);

  // Raw breath wave (real SmartSpectra trace when live, or preview oscillator in explicit Simulation Preview)
  const isWaitingLive = state.sourceMode === 'live' && !state.hasLiveTelemetry;
  const safeBrpm = state.breathingRate != null ? state.breathingRate : 6.0;
  const safeBpm = state.pulseRate != null ? state.pulseRate : 60;
  const previewCyclesPerSec = Math.max(3, safeBrpm) / 60;
  const rawUserWave =
    state.sourceMode === 'live'
      ? state.hasLiveTelemetry
        ? Math.max(-1, Math.min(1, state.breathWave))
        : 0
      : state.liveBridgeConnected
        ? Math.max(-1, Math.min(1, state.breathWave))
        : -Math.cos(elapsed * Math.PI * 2 * previewCyclesPerSec);

  // Smooth exponential filter eliminates any abrupt cliff-drops on protocol switch or first WS packet!
  const smoothFactor = Math.min(1, dt * 6.5);
  state.smoothTargetWave += (pacer.targetWave - state.smoothTargetWave) * smoothFactor;
  state.smoothUserWave += (rawUserWave - state.smoothUserWave) * smoothFactor;

  const pulseOsc = 0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * (safeBpm / 60));

  if (state.sourceMode === 'preview' && !state.liveBridgeConnected && state.breathingRate != null) {
    const err = Math.abs(state.breathingRate - pacer.targetBrpm);
    const breathScore = Math.max(0, 100 - err * 14);
    const pulseBonus = state.pulseRate != null && state.pulseRate >= 48 && state.pulseRate <= 78 ? 10 : 0;
    const hrvBonus = state.hrvRmssd != null && state.hrvRmssd >= 38 ? 4 : 0;
    state.coherence = Math.min(100, Math.max(0, Math.round(breathScore * 0.9 + pulseBonus + hrvBonus)));
  }

  // Record sparkline points ~18 Hz
  waveSampleTimer += dt;
  if (waveSampleTimer >= SAMPLE_INTERVAL) {
    waveSampleTimer = 0;
    liveWaveBuf.push(state.smoothUserWave);
    if (liveWaveBuf.length > WAVE_HISTORY) liveWaveBuf.shift();
    targetWaveBuf.push(state.smoothTargetWave);
    if (targetWaveBuf.length > WAVE_HISTORY) targetWaveBuf.shift();
    renderSparkline();
  }

  // Game Mode (Lantern Ascent) progression — strictly gated on real breathing telemetry when in LIVE mode!
  const canScore =
    state.active &&
    state.breathingRate != null &&
    (state.sourceMode === 'preview' || (state.sourceMode === 'live' && state.hasLiveTelemetry));
  if (canScore) {
    if (state.coherence >= 72) {
      state.streakSeconds += dt;
      state.streakMult = state.streakSeconds >= 24 ? 3 : state.streakSeconds >= 10 ? 2 : 1;
      state.scoreAccum = Math.min(100, state.scoreAccum + dt * (2.6 + state.streakMult * 0.7));
      state.harmonyScore += dt * 18 * state.streakMult;
    } else {
      state.streakSeconds = Math.max(0, state.streakSeconds - dt * 1.5);
      state.streakMult = 1;
      state.scoreAccum = Math.max(10, state.scoreAccum - dt * 0.9);
    }
  }

  const litTarget = Math.min(12, Math.max(1, Math.round((state.scoreAccum / 100) * 12)));
  if (litTarget > state.lastLitCount) {
    const chimeHz = PENTATONIC_HZ[litTarget % PENTATONIC_HZ.length];
    playChime(chimeHz, 1.8, 0.075);
    state.lastLitCount = litTarget;
  } else if (litTarget < state.lastLitCount) {
    state.lastLitCount = litTarget;
  }

  if (litTarget >= 12 && !state.solsticeReached && state.active) {
    state.solsticeReached = true;
    el.solsticeBanner.classList.remove('hidden');
    playChime(523.25, 2.2, 0.08);
    setTimeout(() => playChime(659.25, 2.2, 0.07), 180);
    setTimeout(() => playChime(783.99, 2.6, 0.07), 360);
  }

  const stageLabel =
    litTarget >= 10 ? 'III · Solstice' : litTarget >= 6 ? 'II · Starlit' : 'I · Mist';

  // --- Update 3D Scene Objects & Water Shader Uniforms ---
  const breathNorm = state.smoothUserWave * 0.5 + 0.5;
  const targetNorm = state.smoothTargetWave * 0.5 + 0.5;
  const calmRatio = state.coherence / 100;

  waterShaderMat.uniforms.uTime.value = elapsed;
  waterShaderMat.uniforms.uCoherence.value = calmRatio;
  waterShaderMat.uniforms.uBreathNorm.value = breathNorm;
  waterShaderMat.uniforms.uTargetNorm.value = targetNorm;
  waterShaderMat.uniforms.uPulseOsc.value = pulseOsc;
  waterShaderMat.uniforms.uMotion.value = state.reducedMotion ? 0.0 : 1.0;
  waterShaderMat.uniforms.uRingColor.value.setHex(state.coherence >= 72 ? 0x3ee0cf : 0xfb7185);

  const breathScale = 1 + (state.reducedMotion ? 0.04 : 0.13) * breathNorm;
  heroGroup.scale.set(breathScale, breathScale, breathScale);
  heroGroup.position.y = state.reducedMotion ? 0.08 : Math.sin(elapsed * 1.0) * 0.1 + state.smoothUserWave * 0.22;
  tasselGroup.rotation.z = state.reducedMotion ? 0 : Math.sin(elapsed * 1.65) * 0.07;

  silkMat.emissiveIntensity = 1.1 + pulseOsc * 0.48 + calmRatio * 0.26;
  heroLight.intensity = 5.0 + calmRatio * 4.0 + pulseOsc * 1.2;
  heroAura.material.opacity = 0.48 + breathNorm * 0.24 + pulseOsc * 0.1;

  if (!state.reducedMotion) {
    lotusGroup.rotation.y = elapsed * 0.11;
  }

  // Dynamic Twilight Fog Clearing & Sky Warmth
  scene.fog.density = 0.046 - calmRatio * 0.022;
  skyMat.uniforms.uWarmth.value = 0.24 + calmRatio * 0.44;

  // 12 Sanctuary Sky Lanterns (symmetrical center-outward awakening + cool moonlit unlit state)
  lanterns.forEach((l, idx) => {
    const isLit = LANTERN_RANK[idx] < litTarget;
    l.mat.color.setHex(isLit ? 0xffe6b0 : 0x5c7c99);
    l.mat.emissive.setHex(isLit ? 0xf59e0b : 0x1d3b54);
    l.mat.emissiveIntensity = isLit ? 1.42 + pulseOsc * 0.34 : 0.42;
    l.glow.material.opacity += ((isLit ? 0.65 : 0.04) - l.glow.material.opacity) * 0.06;
    l.coolRimGlow.material.opacity += ((isLit ? 0.0 : 0.28) - l.coolRimGlow.material.opacity) * 0.06;
    l.refl.material.opacity += ((isLit ? 0.34 : 0.07) - l.refl.material.opacity) * 0.06;

    const lift = isLit ? l.liftHeight : 0;
    const bob = state.reducedMotion ? 0 : Math.sin(elapsed * 1.12 + l.phase) * 0.12;
    l.group.position.y += (l.baseY + lift + bob - l.group.position.y) * 0.045;
  });

  // Rising Golden Fireflies & Subtle Camera Drift
  if (!state.reducedMotion) {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const orbitAmp = aspect < 0.85 ? 0.48 : 0.95;
    camera.position.x = Math.sin(elapsed * 0.14) * orbitAmp;
    camera.lookAt(0, aspect < 0.85 ? 0.35 : 1.85, 0);

    const sp = starGeo.attributes.position;
    for (let i = 0; i < STAR_COUNT; i++) {
      let sy = sp.getY(i) + starSpeeds[i] * dt * (0.45 + calmRatio);
      if (sy > 12.5) sy = 0.5;
      sp.setY(i, sy);
    }
    sp.needsUpdate = true;
    stars.rotation.y = elapsed * 0.011;
  }

  // --- Update DOM Telemetry & HUD (never display stale values when waiting for live SDK!) ---
  const showDash = state.sourceMode === 'standby' || isWaitingLive;
  el.valBpm.textContent = !showDash && state.pulseRate != null ? Math.round(state.pulseRate) : '--';
  el.valBrpm.textContent = !showDash && state.breathingRate != null ? state.breathingRate.toFixed(1) : '--';
  el.valHrv.textContent = !showDash && state.hrvRmssd != null ? Math.round(state.hrvRmssd) : '--';
  el.valCoh.textContent = !showDash && state.breathingRate != null ? Math.round(state.coherence) : '--';

  el.dotPulse.classList.toggle('unstable', !state.pulseStable);
  el.dotBreath.classList.toggle('unstable', !state.breathingStable);
  el.dotHrv.classList.toggle('unstable', !state.hrvStable);

  el.gameScore.textContent = Math.round(state.harmonyScore).toLocaleString();
  el.gameStreak.textContent = `x${state.streakMult}`;
  el.gameStage.textContent = stageLabel;
  el.lanternCount.textContent = `${litTarget} / 12`;
  el.progressBar.style.width = `${Math.round(state.scoreAccum)}%`;

  el.phaseName.textContent = pacer.cur.label;
  el.phaseTimer.textContent = `${pacer.remaining.toFixed(1)}s`;
  el.phaseBar.style.width = `${Math.round(pacer.progress * 100)}%`;
  el.cycleCount.textContent = `${state.completedCycles} cycle${state.completedCycles === 1 ? '' : 's'}`;

  el.pulseDot.style.transform = state.reducedMotion ? 'scale(1)' : `scale(${0.86 + pulseOsc * 0.34})`;

  const cueText = state.talking
    ? 'Voice detected — rest quietly to deepen lantern resonance.'
    : pacer.cur.cue;
  if (cueText !== state.lastPhaseCue) {
    state.lastPhaseCue = cueText;
    el.breathCue.textContent = cueText;
    el.mobileBreathCue.textContent = cueText;
  }

  if (renderer) renderer.render(scene, camera);
}

// Initialize UI & Probe Bridge
updateSourceIndicators();
setExperienceMode('game');
setProtocol('coherent');
probeLocalBridgeHealth();
requestAnimationFrame(animate);
