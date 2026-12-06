import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { EffectComposer } from 'three/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/jsm/postprocessing/OutputPass.js';
import { createStudioTextures } from './textures.js';
import {
  buildBotanicalWorld,
  buildHorologyWorld,
  buildIndustrialWorld,
  buildArchitectureWorld,
} from './worlds.js';

// ============================================================================
// NHANNT STUDIO — PRODUCT-SPECIFIC 3D WEBGL SHOWROOM ENGINE (THREE.JS r170)
// 4 Bespoke Client Worlds · Live Theme Morphing · Exploded View · Finish Studio
// ============================================================================

const canvas = document.getElementById('bg-canvas');
const stageInteract = document.getElementById('stage-interact');
const fpsEl = document.getElementById('fps-readout');
const camTelemetryEl = document.getElementById('cam-telemetry');
const pillSwatch = document.getElementById('mood-swatch');
const pillLabel = document.getElementById('mood-label');
const heroKicker = document.getElementById('hero-kicker');
const heroTitle = document.getElementById('hero-title');
const heroSub = document.getElementById('hero-sub');
const heroChips = document.getElementById('hero-chips');
const explodeSlider = document.getElementById('explode-slider');
const explodeReadout = document.getElementById('explode-readout');
const swatchRow = document.getElementById('finish-swatches');
const altToggleBtn = document.getElementById('alt-mode-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');
const scrollRailFill = document.getElementById('scroll-rail-fill');

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const bgColorCur = new THREE.Color('#071712');
const bgColorGoal = new THREE.Color('#071712');
scene.background = bgColorCur;

// Real PMREM Studio Softbox Environment
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.85;
roomEnv.dispose();
pmrem.dispose();

// --- Camera ---
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 120);

function getViewportOffsetX(w) {
  // On wide desktops, frame 3D centerpiece cleanly on the right 55% with zero text overlap
  return w >= 1020 ? -1.85 : 0.0;
}
function getViewportDistScale(w) {
  if (w < 680) return 1.48;
  if (w < 1020) return 1.24;
  return 1.0;
}

// --- Postprocessing Pipeline (High-threshold studio bloom: only LEDs, rubies & specular glints glow!) ---
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.20,
  0.48,
  0.96
);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// --- Studio Cyclorama Sky Dome (Smoothly morphs per client industry!) ---
const skyUniforms = {
  uTime: { value: 0 },
  uBase: { value: new THREE.Color('#071712') },
  uColA: { value: new THREE.Color('#C78E38') },
  uColB: { value: new THREE.Color('#18543D') },
};
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vDir;
    uniform float uTime;
    uniform vec3 uBase;
    uniform vec3 uColA;
    uniform vec3 uColB;
    void main() {
      vec3 d = normalize(vDir);
      vec3 dirA = normalize(vec3(0.55 + 0.1 * sin(uTime * 0.25), 0.38, -0.7));
      vec3 dirB = normalize(vec3(-0.65, -0.25 + 0.08 * cos(uTime * 0.2), -0.6));
      float gA = pow(max(dot(d, dirA), 0.0), 3.6);
      float gB = pow(max(dot(d, dirB), 0.0), 3.2);
      float horizon = pow(1.0 - abs(d.y), 4.0) * 0.14;
      vec3 col = uBase * 0.85 + uColA * gA * 0.28 + uColB * gB * 0.26 + mix(uColA, uColB, 0.5) * horizon;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(48, 32, 20), skyMat);
scene.add(skyDome);

// --- 3-Point Studio Lighting Rig (Sculpted editorial contrast, zero highlight washout) ---
const hemiLight = new THREE.HemisphereLight(0xf6ecd8, 0x0d1115, 0.44);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffe8bd, 1.85);
keyLight.position.set(5.5, 6.8, 6.2);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x45b884, 2.25);
rimLight.position.set(-6.5, 3.6, -5.2);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xdfb871, 6.5, 18, 1.7);
fillLight.position.set(-2.2, 0.6, 4.2);
scene.add(fillLight);

// --- Subtle Studio Reflective Horizon Ring under Active Product ---
const studioFloorRing = new THREE.Mesh(
  new THREE.RingGeometry(2.15, 2.20, 96),
  new THREE.MeshBasicMaterial({ color: 0xdfb871, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
);
studioFloorRing.rotation.x = -Math.PI / 2;
studioFloorRing.position.y = -2.14;
scene.add(studioFloorRing);

// --- Build All 4 Bespoke Product Worlds ---
const textures = createStudioTextures();
const stageRoot = new THREE.Group();
scene.add(stageRoot);

const worlds = [
  buildBotanicalWorld(textures),
  buildHorologyWorld(textures),
  buildIndustrialWorld(textures),
  buildArchitectureWorld(textures),
];

for (const w of worlds) {
  w.group.visible = false;
  w.group.scale.setScalar(0.001);
  stageRoot.add(w.group);
}

// --- OrbitControls bound to interactive hero zone ---
const controls = new OrbitControls(camera, stageInteract);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enableZoom = false;
controls.enablePan = false;
controls.rotateSpeed = 0.72;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.58;
controls.minPolarAngle = Math.PI * 0.14;
controls.maxPolarAngle = Math.PI * 0.80;

let isDragging = false;
let camGlide = null;

stageInteract.addEventListener('pointerdown', () => {
  isDragging = true;
  camGlide = null;
  stageInteract.classList.add('is-dragging');
  controls.autoRotate = false;
});
window.addEventListener('pointerup', () => {
  if (isDragging) {
    isDragging = false;
    stageInteract.classList.remove('is-dragging');
    controls.autoRotate = true;
  }
});

// --- Theme & World State ---
let activeIdx = 0;
let activeAlt = false;
const skyAGoal = new THREE.Color();
const skyBGoal = new THREE.Color();
const keyGoal = new THREE.Color();
const rimGoal = new THREE.Color();
const fillGoal = new THREE.Color();

function syncCameraGoal(world, immediate = false) {
  const g = world.cameraGoal;
  const isMobile = window.innerWidth < 780;
  const dist = g.dist * getViewportDistScale(window.innerWidth);
  const offX = getViewportOffsetX(window.innerWidth);
  const offY = g.targetY + (isMobile ? -1.45 : 0.0);
  if (immediate) {
    controls.target.set(offX, offY, 0);
    const sph = new THREE.Spherical(dist, g.phi, g.theta);
    camera.position.setFromSpherical(sph).add(controls.target);
    controls.update();
  } else {
    camGlide = {
      dist,
      phi: g.phi,
      theta: g.theta,
      target: new THREE.Vector3(offX, offY, 0),
    };
  }
}

function renderSwatches(world) {
  swatchRow.innerHTML = '';
  world.finishes.forEach((f, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (idx === 0 ? ' is-active' : '');
    btn.title = f.name;
    btn.setAttribute('aria-label', `Finish: ${f.name}`);
    btn.innerHTML = `<span class="swatch-dot" style="background:${f.swatch}"></span><span class="swatch-name">${f.name}</span>`;
    btn.addEventListener('click', () => {
      swatchRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      world.setFinish(idx);
    });
    swatchRow.appendChild(btn);
  });
}

function activateWorld(idx, immediate = false) {
  activeIdx = idx;
  const w = worlds[idx];
  const th = w.theme;

  // Reset explode & alt toggles cleanly for the newly inspected product
  activeAlt = false;
  w.setAltMode(false);
  w.setExplode(0);
  if (explodeSlider) explodeSlider.value = '0';
  if (explodeReadout) explodeReadout.textContent = '0%';
  if (altToggleBtn) {
    altToggleBtn.classList.remove('is-active');
    altToggleBtn.textContent = w.altLabel;
  }

  // Morph page-wide CSS palette to match the selected client brand theme!
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--bg', th.bgHex);
  rootStyle.setProperty('--bg-elev', th.bgLightHex);
  rootStyle.setProperty('--accent', th.accentHex);
  rootStyle.setProperty('--accent-2', th.accent2Hex);

  // Morph Three.js studio atmosphere & 3-point lights
  bgColorGoal.set(th.bgHex);
  skyAGoal.set(th.skyA);
  skyBGoal.set(th.skyB);
  keyGoal.setHex(th.keyColor);
  rimGoal.setHex(th.rimColor);
  fillGoal.setHex(th.fillColor);
  studioFloorRing.material.color.set(th.accentHex);

  // Update Hero editorial narrative & live chips
  if (pillSwatch) pillSwatch.style.background = th.accentHex;
  if (pillLabel) pillLabel.textContent = th.pillLabel;
  if (heroKicker) heroKicker.textContent = th.kicker;
  if (heroTitle) heroTitle.innerHTML = th.headline;
  if (heroSub) heroSub.textContent = th.sub;
  if (heroChips) {
    heroChips.innerHTML = th.stats.map((s) => `<span class="spec-chip">${s}</span>`).join('');
  }

  // Render finish swatches for this product
  renderSwatches(w);

  // Highlight world tabs
  document.querySelectorAll('[data-world-idx]').forEach((btn) => {
    const match = Number(btn.getAttribute('data-world-idx')) === idx;
    btn.classList.toggle('is-active', match);
    btn.setAttribute('aria-selected', match ? 'true' : 'false');
  });

  // Visibility & camera transition
  worlds.forEach((item, i) => {
    item.group.visible = true;
    if (i === idx && immediate) item.group.scale.setScalar(1);
    else if (i !== idx && immediate) {
      item.group.scale.setScalar(0.001);
      item.group.visible = false;
    }
  });
  syncCameraGoal(w, immediate);
}

// --- Bind Interactive Studio Controls ---
document.querySelectorAll('[data-world-idx]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.getAttribute('data-world-idx'));
    if (!Number.isNaN(idx) && worlds[idx]) {
      activateWorld(idx, false);
      if (btn.hasAttribute('data-scroll-top')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  });
});

if (explodeSlider) {
  explodeSlider.addEventListener('input', () => {
    const v = Number(explodeSlider.value) / 100;
    if (explodeReadout) explodeReadout.textContent = `${explodeSlider.value}%`;
    worlds[activeIdx].setExplode(v);
  });
}

if (altToggleBtn) {
  altToggleBtn.addEventListener('click', () => {
    activeAlt = !activeAlt;
    altToggleBtn.classList.toggle('is-active', activeAlt);
    worlds[activeIdx].setAltMode(activeAlt);
    // Boost subtle bloom slightly when Dusk LED / Golden Hour mode is active
    bloomPass.strength = activeAlt ? 0.30 : 0.20;
  });
}

if (resetCamBtn) {
  resetCamBtn.addEventListener('click', () => {
    syncCameraGoal(worlds[activeIdx], false);
  });
}

// Copy Discord handle button
const discordBtn = document.getElementById('discord-copy-btn');
if (discordBtn) {
  discordBtn.addEventListener('click', async () => {
    const val = discordBtn.getAttribute('data-copy') || 'nhannt910';
    try {
      await navigator.clipboard.writeText(val);
      const prev = discordBtn.textContent;
      discordBtn.textContent = 'Copied: nhannt910';
      setTimeout(() => (discordBtn.textContent = prev), 1800);
    } catch {
      discordBtn.textContent = 'Discord: nhannt910';
    }
  });
}

// Scroll choreography: canvas subtly pulls back and deepens as visitor browses gallery below hero
let scrollFrac = 0;
function onScroll() {
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollFrac = Math.min(1, Math.max(0, window.scrollY / maxS));
  if (scrollRailFill) scrollRailFill.style.width = `${(scrollFrac * 100).toFixed(1)}%`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Resize handler
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  syncCameraGoal(worlds[activeIdx], true);
});

// Initialize active world (supports ?world=0..3 deep-linking for bespoke client pitches!)
const urlWorld = Number(new URLSearchParams(window.location.search).get('world'));
const initialWorldIdx = Number.isInteger(urlWorld) && urlWorld >= 0 && urlWorld < worlds.length ? urlWorld : 0;
activateWorld(initialWorldIdx, true);

// Expose clean debug/QA handle for Playwright visual verification
window.__NHANNT_STUDIO__ = {
  selectWorld: (idx) => activateWorld(idx, true),
  setExplode: (pct) => {
    if (explodeSlider) explodeSlider.value = String(pct);
    if (explodeReadout) explodeReadout.textContent = `${pct}%`;
    worlds[activeIdx].setExplode(pct / 100);
  },
  setFinish: (fIdx) => {
    const btns = swatchRow.querySelectorAll('.swatch-btn');
    if (btns[fIdx]) btns[fIdx].click();
  },
  setAlt: (on) => {
    activeAlt = on;
    if (altToggleBtn) altToggleBtn.classList.toggle('is-active', on);
    worlds[activeIdx].setAltMode(on);
    bloomPass.strength = on ? 0.48 : 0.32;
  },
};

// --- Main Animation Loop ---
const clock = new THREE.Clock();
let frames = 0;
let fpsAcc = 0;
const tmpSph = new THREE.Spherical();
const tmpVec = new THREE.Vector3();

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Smooth atmosphere & lighting transitions
  const k = Math.min(1, dt * 4.5);
  bgColorCur.lerp(bgColorGoal, k);
  skyUniforms.uBase.value.copy(bgColorCur);
  skyUniforms.uColA.value.lerp(skyAGoal, k);
  skyUniforms.uColB.value.lerp(skyBGoal, k);
  skyUniforms.uTime.value = elapsed;
  keyLight.color.lerp(keyGoal, k);
  rimLight.color.lerp(rimGoal, k);
  fillLight.color.lerp(fillGoal, k);

  // Smooth world scale-in / scale-out transition
  worlds.forEach((w, i) => {
    const goal = i === activeIdx ? 1.0 : 0.001;
    const cur = w.group.scale.x;
    const next = cur + (goal - cur) * Math.min(1, dt * 7.5);
    w.group.scale.setScalar(next);
    if (i !== activeIdx && next < 0.015) {
      w.group.visible = false;
    } else if (i === activeIdx) {
      w.group.visible = true;
      w.update(elapsed, dt);
    }
  });

  // Gentle scroll depth offset so background breathes cleanly behind lower sections
  const heroFade = Math.min(1, window.scrollY / Math.max(400, window.innerHeight * 0.85));
  stageRoot.position.y = heroFade * 0.55;

  // Smooth camera glide when switching worlds or clicking Reset
  if (camGlide && !isDragging) {
    controls.target.lerp(camGlide.target, Math.min(1, dt * 5.2));
    tmpVec.copy(camera.position).sub(controls.target);
    tmpSph.setFromVector3(tmpVec);
    tmpSph.radius += (camGlide.dist - tmpSph.radius) * Math.min(1, dt * 5.2);
    tmpSph.phi += (camGlide.phi - tmpSph.phi) * Math.min(1, dt * 5.2);
    tmpSph.theta += (camGlide.theta - tmpSph.theta) * Math.min(1, dt * 5.2);
    camera.position.setFromSpherical(tmpSph).add(controls.target);
    if (
      Math.abs(tmpSph.radius - camGlide.dist) < 0.03 &&
      Math.abs(tmpSph.phi - camGlide.phi) < 0.01 &&
      controls.target.distanceTo(camGlide.target) < 0.02
    ) {
      camGlide = null;
    }
  }

  controls.update();

  // Telemetry & FPS readout
  frames++;
  fpsAcc += dt;
  if (fpsAcc >= 0.45) {
    const fps = Math.round(frames / fpsAcc);
    if (fpsEl) fpsEl.textContent = `WEBGL 2.0 · ${Math.min(120, Math.max(24, fps))} FPS`;
    frames = 0;
    fpsAcc = 0;
  }
  if (camTelemetryEl) {
    tmpVec.copy(camera.position).sub(controls.target);
    tmpSph.setFromVector3(tmpVec);
    const azm = Math.round(((THREE.MathUtils.radToDeg(tmpSph.theta) % 360) + 360) % 360);
    const elv = Math.round(90 - THREE.MathUtils.radToDeg(tmpSph.phi));
    camTelemetryEl.textContent = `AZM ${String(azm).padStart(3, '0')}° · ELV ${elv >= 0 ? '+' : ''}${elv}°`;
  }

  composer.render();
}

tick();
