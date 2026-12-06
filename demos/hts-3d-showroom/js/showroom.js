import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import {
  createMaterialLibrary,
  createFloorGridTexture,
  createContactShadowTexture,
} from './materials.js';
import { buildPM600Press } from './machines/pm600Press.js';
import { buildCF40Filtration } from './machines/cf40Filtration.js';
import { buildTF120Tank } from './machines/tf120Tank.js';

// =========================================================================
// 1. STUDIO ENVIRONMENT & RENDERER INITIALIZATION
// =========================================================================
const stageEl = document.getElementById('canvas-stage');
const hotspotLayerEl = document.getElementById('hotspot-layer');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(stageEl.clientWidth || window.innerWidth, stageEl.clientHeight || window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stageEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a10);
scene.fog = new THREE.FogExp2(0x070a10, 0.044);

const camera = new THREE.PerspectiveCamera(
  38,
  (stageEl.clientWidth || window.innerWidth) / (stageEl.clientHeight || window.innerHeight),
  0.1,
  80
);

// Enhanced Studio RoomEnvironment (PMREMGenerator + Architectural Softbox Strips)
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new RoomEnvironment();

// Add crisp architectural overhead & side exhibition softboxes for realistic AISI-316L specular bands
const softboxMatWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.7, 2.9) });
const softboxMatCool = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 1.65, 2.4) });
const softboxMatWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.85, 1.05) });

const overheadBox = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 4.5), softboxMatWhite);
overheadBox.position.set(0, 8.5, 1.5);
const sideBoxL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.5, 9), softboxMatCool);
sideBoxL.position.set(-8.5, 3.5, 0);
const sideBoxR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 8), softboxMatWarm);
sideBoxR.position.set(8.5, 2.8, 1.5);
envScene.add(overheadBox, sideBoxL, sideBoxR);

const envRT = pmrem.fromScene(envScene, 0.035);
scene.environment = envRT.texture;
envScene.dispose();
pmrem.dispose();

// =========================================================================
// 2. CRISP 3-POINT EXHIBITION STUDIO LIGHTING
// =========================================================================
const hemiLight = new THREE.HemisphereLight(0xd8e6f8, 0x0e0c14, 0.36);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff8ef, 2.15);
keyLight.position.set(5.4, 8.4, 5.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 1.0;
keyLight.shadow.camera.far = 22;
keyLight.shadow.camera.left = -4.2;
keyLight.shadow.camera.right = 4.2;
keyLight.shadow.camera.top = 4.6;
keyLight.shadow.camera.bottom = -3.4;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x74c6ff, 1.55);
rimLight.position.set(-6.2, 5.2, -5.0);
scene.add(rimLight);

const burgundyBounce = new THREE.PointLight(0xb82854, 1.15, 13, 1.7);
burgundyBounce.position.set(3.4, 1.3, -3.2);
scene.add(burgundyBounce);

const frontFill = new THREE.DirectionalLight(0xc8daf0, 0.42);
frontFill.position.set(-2.6, 2.4, 6.2);
scene.add(frontFill);

// =========================================================================
// 3. ARCHITECTURAL EXHIBITION FLOOR, METALLIC GRID & TURNTABLE DAIS
// =========================================================================
const floorGroup = new THREE.Group();

// Satin dark obsidian exhibition studio floor
const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(28, 72),
  new THREE.MeshStandardMaterial({
    color: 0x070a10,
    metalness: 0.42,
    roughness: 0.48,
    envMapIntensity: 0.30,
  })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
floorGroup.add(floorMesh);

// Precision metric CAD calibration grid overlay
const gridTex = createFloorGridTexture();
const gridPlane = new THREE.Mesh(
  new THREE.CircleGeometry(15, 64),
  new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  })
);
gridPlane.rotation.x = -Math.PI / 2;
gridPlane.position.y = 0.003;
floorGroup.add(gridPlane);

// Soft radial contact shadow & subtle metallic reflection disc right beneath machine
const contactShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(5.6, 5.6),
  new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
);
contactShadow.rotation.x = -Math.PI / 2;
contactShadow.position.y = 0.005;
floorGroup.add(contactShadow);

// Subtle illuminated HTS exhibition plinth rings on floor (radius 2.45m & 2.62m)
const innerRing = new THREE.Mesh(
  new THREE.RingGeometry(2.44, 2.465, 96),
  new THREE.MeshBasicMaterial({
    color: 0x8c1d40,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
);
innerRing.rotation.x = -Math.PI / 2;
innerRing.position.y = 0.006;
floorGroup.add(innerRing);

const outerRing = new THREE.Mesh(
  new THREE.RingGeometry(2.68, 2.695, 96),
  new THREE.MeshBasicMaterial({
    color: 0x9ab0ca,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
);
outerRing.rotation.x = -Math.PI / 2;
outerRing.position.y = 0.006;
floorGroup.add(outerRing);

scene.add(floorGroup);

// =========================================================================
// 4. ORBIT CONTROLS & CAMERA CHOREOGRAPHY
// =========================================================================
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.rotateSpeed = 0.78;
controls.zoomSpeed = 0.88;
controls.panSpeed = 0.65;
controls.minDistance = 2.15;
controls.maxDistance = 12.5;
controls.maxPolarAngle = Math.PI * 0.488;

const camAnim = {
  active: false,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
  t: 0,
  duration: 0.75,
};

function flyCameraTo(posArr, targetArr, instant = false) {
  const aspect = camera.aspect || 1.6;
  // Auto-adapt camera distance cleanly for portrait mobile screens so machine never clips horizontally!
  const portraitBoost = aspect < 1.0 ? Math.min(2.02, 1.18 / Math.max(aspect, 0.42)) : 1.0;

  const target = new THREE.Vector3(...targetArr);
  const pos = new THREE.Vector3(...posArr);
  if (portraitBoost > 1.01) {
    const dir = pos.clone().sub(target).multiplyScalar(portraitBoost);
    pos.copy(target).add(dir);
  }

  if (instant) {
    camAnim.active = false;
    camera.position.copy(pos);
    controls.target.copy(target);
    controls.update();
    return;
  }

  camAnim.startPos.copy(camera.position);
  camAnim.startTarget.copy(controls.target);
  camAnim.endPos.copy(pos);
  camAnim.endTarget.copy(target);
  camAnim.t = 0;
  camAnim.active = true;
}

controls.addEventListener('start', () => {
  camAnim.active = false;
});

// =========================================================================
// 5. BUILD ALL 3 PRECISION INDUSTRIAL WINE MACHINES + LASER EXPLODE GUIDES
// =========================================================================
const mats = createMaterialLibrary();
const stagePivot = new THREE.Group();
scene.add(stagePivot);

const machines = [
  buildPM600Press(mats),
  buildCF40Filtration(mats),
  buildTF120Tank(mats),
];

// Attach dashed laser alignment guide lines + endpoint markers to each machine
const guideDotGeo = new THREE.SphereGeometry(0.022, 10, 10);
const guideDotMatCyan = new THREE.MeshBasicMaterial({ color: 0x5ce1ff, transparent: true, opacity: 0 });
const guideDotMatAccent = new THREE.MeshBasicMaterial({ color: 0xe6497a, transparent: true, opacity: 0 });

machines.forEach((m) => {
  m.guidesGroup = new THREE.Group();
  m.guidesGroup.visible = false;
  m.root.add(m.guidesGroup);

  m.explodables.forEach((entry) => {
    const lineMat = entry.accent ? mats.laserGuideAccent : mats.laserGuide;
    const pts = [entry.guideStart.clone(), entry.guideStart.clone()];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(geo, lineMat);
    line.computeLineDistances();

    const dotMat = entry.accent ? guideDotMatAccent : guideDotMatCyan;
    const startDot = new THREE.Mesh(guideDotGeo, dotMat);
    startDot.position.copy(entry.guideStart);
    const endDot = new THREE.Mesh(guideDotGeo, dotMat);
    endDot.position.copy(entry.guideStart);

    entry.line = line;
    entry.startDot = startDot;
    entry.endDot = endDot;
    m.guidesGroup.add(line, startDot, endDot);
  });

  // Count mesh sub-parts for diagnostics
  let meshCount = 0;
  m.root.traverse((o) => {
    if (o.isMesh) meshCount++;
  });
  m.partCount = meshCount;

  m.root.visible = false;
  stagePivot.add(m.root);
});

// =========================================================================
// 6. APPLICATION STATE & UI ELEMENT REFERENCES
// =========================================================================
const state = {
  machineIndex: 0,
  explodeTarget: 0,
  explodeCurrent: 0,
  xray: false,
  running: true,
  turntable: false,
  kiosk: false,
  activeHotspot: -1,
  fps: 60,
};

const ui = {
  root: document.getElementById('app'),
  tabs: Array.from(document.querySelectorAll('.machine-tab')),
  machineCategory: document.getElementById('machine-category'),
  machineName: document.getElementById('machine-name'),
  machineBadge: document.getElementById('machine-title-badge'),
  btnRun: document.getElementById('btn-run'),
  btnRunLabel: document.getElementById('btn-run-label'),
  btnXRay: document.getElementById('btn-xray'),
  btnExplode: document.getElementById('btn-explode'),
  explodeSlider: document.getElementById('explode-slider'),
  explodePct: document.getElementById('explode-pct'),
  btnTurntable: document.getElementById('btn-turntable'),
  btnReset: document.getElementById('btn-reset'),
  btnKiosk: document.getElementById('btn-kiosk'),
  btnExitKiosk: document.getElementById('btn-exit-kiosk'),
  btnFullscreen: document.getElementById('btn-fullscreen'),
  telemetryHud: document.getElementById('telemetry-hud'),
  btnTelemetryToggle: document.getElementById('btn-telemetry-toggle'),
  telemetryDot: document.getElementById('telemetry-dot'),
  telemetryPhase: document.getElementById('telemetry-phase'),
  telemetryCanvas: document.getElementById('telemetry-canvas'),
  hotspotCard: document.getElementById('hotspot-card'),
  hsIndex: document.getElementById('hs-index'),
  hsTag: document.getElementById('hs-tag'),
  hsTitle: document.getElementById('hs-title'),
  hsMaterial: document.getElementById('hs-material'),
  hsSpec: document.getElementById('hs-spec'),
  hsThroughput: document.getElementById('hs-throughput'),
  hsCounter: document.getElementById('hs-counter'),
  btnHsClose: document.getElementById('btn-hs-close'),
  btnHsPrev: document.getElementById('btn-hs-prev'),
  btnHsNext: document.getElementById('btn-hs-next'),
  perfReadout: document.getElementById('perf-readout'),
};

const teleEls = [0, 1, 2, 3].map((i) => ({
  label: document.getElementById(`tele-l${i}`),
  val: document.getElementById(`tele-v${i}`),
  unit: document.getElementById(`tele-u${i}`),
}));

// Auto-collapse telemetry on narrow mobile portrait so 3D viewport remains wide open
if (window.innerWidth <= 720) {
  ui.telemetryHud.classList.add('is-collapsed');
  ui.btnTelemetryToggle.setAttribute('aria-expanded', 'false');
}

// =========================================================================
// 7. HOTSPOT PIN POOL & 3D-TO-2D PROJECTION
// =========================================================================
let hotspotNodes = [];
const _projPos = new THREE.Vector3();

function rebuildHotspotPins() {
  hotspotLayerEl.innerHTML = '';
  hotspotNodes = [];
  const m = machines[state.machineIndex];

  m.hotspots.forEach((hs, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot-pin';
    btn.setAttribute('aria-label', `Inspect ${hs.title}`);
    btn.innerHTML = `<span class="hotspot-pin-core">${hs.id}</span><span class="hotspot-pin-label">${hs.title}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openHotspot(idx);
    });
    hotspotLayerEl.appendChild(btn);
    hotspotNodes.push({ btn, hs, idx });
  });
}

function updateHotspotPositions() {
  const width = stageEl.clientWidth || window.innerWidth;
  const height = stageEl.clientHeight || window.innerHeight;
  const isMobile = width <= 720;

  // Keep pins cleanly inside safe viewport frame so they never clip under header/dock
  const minX = 32;
  const maxX = width - 32;
  const minY = isMobile ? 114 : 84;
  const maxY = isMobile ? height - 166 : height - 118;

  hotspotNodes.forEach(({ btn, hs, idx }) => {
    hs.anchor.getWorldPosition(_projPos);
    _projPos.project(camera);

    if (_projPos.z > 1.0) {
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
      return;
    }

    const sx = (_projPos.x * 0.5 + 0.5) * width;
    const sy = (-_projPos.y * 0.5 + 0.5) * height;
    const clampedX = Math.max(minX, Math.min(maxX, sx));
    const clampedY = Math.max(minY, Math.min(maxY, sy));
    const outOfBounds = sx < 10 || sx > width - 10 || sy < minY - 24 || sy > maxY + 24;

    btn.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
    btn.style.opacity = state.kiosk ? '0' : outOfBounds ? '0.28' : '1';
    btn.style.pointerEvents = state.kiosk ? 'none' : 'auto';
    btn.classList.toggle('is-active', idx === state.activeHotspot);
  });
}

function openHotspot(idx, instantCam = false) {
  const m = machines[state.machineIndex];
  if (idx === null || idx === undefined || idx < 0 || idx >= m.hotspots.length) {
    state.activeHotspot = -1;
    ui.hotspotCard.classList.add('is-hidden');
    ui.machineBadge.classList.remove('is-faded');
    return;
  }

  state.activeHotspot = idx;
  const hs = m.hotspots[idx];
  ui.hsIndex.textContent = String(hs.id).padStart(2, '0');
  ui.hsTag.textContent = hs.tag;
  ui.hsTitle.textContent = hs.title;
  ui.hsMaterial.textContent = hs.material;
  ui.hsSpec.textContent = hs.spec;
  ui.hsThroughput.textContent = hs.throughput;
  ui.hsCounter.textContent = `${idx + 1} / ${m.hotspots.length}`;

  ui.hotspotCard.classList.remove('is-hidden');
  ui.machineBadge.classList.add('is-faded');

  // On narrow screens collapse telemetry automatically when spec card is open
  if (window.innerWidth <= 720) {
    ui.telemetryHud.classList.add('is-collapsed');
    ui.btnTelemetryToggle.setAttribute('aria-expanded', 'false');
  }

  // Smoothly focus camera on the selected assembly (expand slightly if exploded)
  const expScale = 1 + state.explodeTarget * 0.24;
  const focusPos = [
    hs.camPos[0] * expScale,
    hs.camPos[1] + state.explodeTarget * 0.35,
    hs.camPos[2] * expScale,
  ];
  const focusTarget = [
    hs.camTarget[0],
    hs.camTarget[1] + state.explodeTarget * 0.22,
    hs.camTarget[2],
  ];
  flyCameraTo(focusPos, focusTarget, instantCam);
}

// =========================================================================
// 8. MACHINE SELECTION, EXPLODED VIEW & X-RAY CUTAWAY CONTROLLERS
// =========================================================================
function applyXRayToMachine(machine, enabled) {
  machine.root.traverse((obj) => {
    if (obj.isMesh && obj.userData.xrayShell) {
      obj.material = enabled ? mats.xrayShell : obj.userData.originalMaterial;
      obj.castShadow = !enabled;
    }
    if (obj.userData && obj.userData.xrayEdges) {
      obj.visible = enabled;
    }
  });
}

function applyExplodeToMachine(machine, amt) {
  const showGuides = amt > 0.02;
  machine.guidesGroup.visible = showGuides;
  const guideOpacity = Math.min(0.75, amt * 1.15);
  mats.laserGuide.opacity = guideOpacity;
  mats.laserGuideAccent.opacity = guideOpacity;
  guideDotMatCyan.opacity = guideOpacity;
  guideDotMatAccent.opacity = guideOpacity;

  const endTmp = new THREE.Vector3();
  machine.explodables.forEach((entry) => {
    entry.object.position.copy(entry.basePos).addScaledVector(entry.offset, amt);

    if (showGuides && entry.line) {
      endTmp.copy(entry.guideStart).addScaledVector(entry.offset, amt);
      const posAttr = entry.line.geometry.attributes.position;
      posAttr.setXYZ(0, entry.guideStart.x, entry.guideStart.y, entry.guideStart.z);
      posAttr.setXYZ(1, endTmp.x, endTmp.y, endTmp.z);
      posAttr.needsUpdate = true;
      entry.line.computeLineDistances();
      entry.endDot.position.copy(endTmp);
    }
  });
}

function getHeroCameraPose(machine, explodeAmt = 0) {
  const pull = 1 + explodeAmt * 0.28;
  const basePos = machine.meta.cameraPos;
  const baseTgt = machine.meta.cameraTarget;
  return {
    pos: [basePos[0] * pull, basePos[1] + explodeAmt * 0.45, basePos[2] * pull],
    target: [baseTgt[0], baseTgt[1] + explodeAmt * 0.34, baseTgt[2]],
  };
}

function selectMachine(index, instantCam = false) {
  const safeIdx = Math.max(0, Math.min(machines.length - 1, index));
  state.machineIndex = safeIdx;
  stagePivot.rotation.y = 0;

  machines.forEach((m, i) => {
    m.root.visible = i === safeIdx;
  });

  const active = machines[safeIdx];
  applyXRayToMachine(active, state.xray);
  applyExplodeToMachine(active, state.explodeCurrent);

  // Sync UI headers & tabs
  ui.tabs.forEach((t, i) => {
    const on = i === safeIdx;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  ui.machineCategory.textContent = active.meta.category;
  ui.machineName.textContent = active.meta.name;

  // Update telemetry channel labels & reset history
  active.meta.telemetry.channels.forEach((ch, i) => {
    teleEls[i].label.textContent = ch.label;
    teleEls[i].unit.textContent = ch.unit;
  });
  resetTelemetryHistory();

  openHotspot(-1);
  rebuildHotspotPins();

  const hero = getHeroCameraPose(active, state.explodeTarget);
  flyCameraTo(hero.pos, hero.target, instantCam);
}

function setExplode(val, instant = false) {
  const norm = val > 1 ? Math.max(0, Math.min(1, val / 100)) : Math.max(0, Math.min(1, val));
  state.explodeTarget = norm;
  if (instant) {
    state.explodeCurrent = norm;
    applyExplodeToMachine(machines[state.machineIndex], norm);
  }

  const pct = Math.round(norm * 100);
  ui.explodeSlider.value = String(pct);
  ui.explodeSlider.style.setProperty('--pct', `${pct}%`);
  ui.explodePct.textContent = `${pct}%`;

  const isExp = norm >= 0.5;
  ui.btnExplode.classList.toggle('is-active', isExp);
  ui.btnExplode.setAttribute('aria-pressed', isExp ? 'true' : 'false');
  ui.btnExplode.textContent = isExp ? 'Assemble' : 'Explode';

  // Gently frame wider when user triggers explode from hero view so exploded modules never clip!
  if (state.activeHotspot === -1 && instant) {
    const hero = getHeroCameraPose(machines[state.machineIndex], norm);
    flyCameraTo(hero.pos, hero.target, true);
  }
}

function setXRay(enabled) {
  state.xray = Boolean(enabled);
  applyXRayToMachine(machines[state.machineIndex], state.xray);
  ui.btnXRay.classList.toggle('is-active', state.xray);
  ui.btnXRay.setAttribute('aria-pressed', state.xray ? 'true' : 'false');
}

function setRunning(enabled) {
  state.running = Boolean(enabled);
  ui.btnRun.classList.toggle('is-active', state.running);
  ui.btnRun.setAttribute('aria-pressed', state.running ? 'true' : 'false');
  ui.btnRunLabel.textContent = state.running ? 'Run Cycle' : 'Paused';
  ui.telemetryDot.classList.toggle('is-live', state.running);
}

function setTurntable(enabled) {
  state.turntable = Boolean(enabled);
  ui.btnTurntable.classList.toggle('is-active', state.turntable);
  ui.btnTurntable.setAttribute('aria-pressed', state.turntable ? 'true' : 'false');
}

function setKiosk(enabled) {
  state.kiosk = Boolean(enabled);
  ui.root.classList.toggle('is-kiosk', state.kiosk);
  ui.btnKiosk.classList.toggle('is-active', state.kiosk);
  ui.btnKiosk.setAttribute('aria-pressed', state.kiosk ? 'true' : 'false');
  if (state.kiosk) openHotspot(-1);
}

function resetView(instant = false) {
  openHotspot(-1);
  stagePivot.rotation.y = 0;
  const hero = getHeroCameraPose(machines[state.machineIndex], state.explodeTarget);
  flyCameraTo(hero.pos, hero.target, instant);
}

// =========================================================================
// 9. LIVE PLC / IoT TELEMETRY SIMULATION & WAVEFORM CHART
// =========================================================================
const teleCtx = ui.telemetryCanvas.getContext('2d');
const historyLen = 56;
let histA = new Array(historyLen).fill(0.5);
let histB = new Array(historyLen).fill(0.45);
let teleTimer = 0;
let teleClock = 0;

function resetTelemetryHistory() {
  for (let i = 0; i < historyLen; i++) {
    histA[i] = 0.52 + Math.sin(i * 0.22) * 0.16;
    histB[i] = 0.46 + Math.cos(i * 0.17) * 0.14;
  }
}

function updateTelemetry(dt) {
  teleClock += dt;
  teleTimer += dt;
  if (teleTimer < 0.12) return;
  teleTimer = 0;

  const active = machines[state.machineIndex];
  const cfg = active.meta.telemetry;

  ui.telemetryPhase.textContent = state.running ? cfg.phaseActive : cfg.phaseIdle;
  ui.telemetryPhase.classList.toggle('is-idle', !state.running);

  cfg.channels.forEach((ch, i) => {
    const wave =
      Math.sin(teleClock * (0.9 + i * 0.35) + i * 1.4) * 0.65 +
      Math.cos(teleClock * 2.1 + i) * 0.35;
    const raw = state.running ? ch.base + wave * ch.amp : ch.idle;
    const formatted =
      ch.decimals === 0
        ? Math.round(raw).toLocaleString('en-US')
        : raw.toFixed(ch.decimals);
    teleEls[i].val.textContent = formatted;
  });

  // Push live chart samples
  const sA = state.running
    ? 0.56 + Math.sin(teleClock * 1.6) * 0.24 + Math.cos(teleClock * 3.1) * 0.08
    : 0.12 + Math.sin(teleClock * 0.6) * 0.03;
  const sB = state.running
    ? 0.48 + Math.cos(teleClock * 1.25) * 0.20 + Math.sin(teleClock * 2.6) * 0.07
    : 0.08;
  histA.push(Math.max(0.06, Math.min(0.94, sA)));
  histB.push(Math.max(0.06, Math.min(0.94, sB)));
  if (histA.length > historyLen) histA.shift();
  if (histB.length > historyLen) histB.shift();

  // Render crisp dual-channel canvas sparkline
  const w = ui.telemetryCanvas.width;
  const h = ui.telemetryCanvas.height;
  teleCtx.clearRect(0, 0, w, h);

  // Subtle horizontal reference gridlines
  teleCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  teleCtx.lineWidth = 1;
  [0.25, 0.5, 0.75].forEach((r) => {
    teleCtx.beginPath();
    teleCtx.moveTo(0, h * r);
    teleCtx.lineTo(w, h * r);
    teleCtx.stroke();
  });

  function drawTrace(arr, color, fillAlpha) {
    teleCtx.beginPath();
    arr.forEach((v, idx) => {
      const x = (idx / (historyLen - 1)) * w;
      const y = h - v * (h - 6) - 3;
      if (idx === 0) teleCtx.moveTo(x, y);
      else teleCtx.lineTo(x, y);
    });
    teleCtx.strokeStyle = color;
    teleCtx.lineWidth = 1.8;
    teleCtx.stroke();

    teleCtx.lineTo(w, h);
    teleCtx.lineTo(0, h);
    teleCtx.closePath();
    teleCtx.fillStyle = fillAlpha;
    teleCtx.fill();
  }

  drawTrace(histA, '#45d1ff', 'rgba(69, 209, 255, 0.10)');
  drawTrace(histB, '#e6497a', 'rgba(230, 73, 122, 0.09)');
}

// =========================================================================
// 10. UI EVENT BINDINGS
// =========================================================================
ui.tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    selectMachine(Number(tab.dataset.machine));
  });
});

ui.btnRun.addEventListener('click', () => setRunning(!state.running));
ui.btnXRay.addEventListener('click', () => setXRay(!state.xray));
ui.btnTurntable.addEventListener('click', () => setTurntable(!state.turntable));
ui.btnReset.addEventListener('click', () => resetView(false));
ui.btnKiosk.addEventListener('click', () => setKiosk(!state.kiosk));
ui.btnExitKiosk.addEventListener('click', () => setKiosk(false));

ui.explodeSlider.addEventListener('input', () => {
  setExplode(Number(ui.explodeSlider.value) / 100, false);
});

ui.btnExplode.addEventListener('click', () => {
  const next = state.explodeTarget >= 0.5 ? 0 : 0.85;
  setExplode(next, false);
  if (state.activeHotspot === -1) {
    const hero = getHeroCameraPose(machines[state.machineIndex], next);
    flyCameraTo(hero.pos, hero.target, false);
  }
});

ui.btnTelemetryToggle.addEventListener('click', () => {
  const collapsed = ui.telemetryHud.classList.toggle('is-collapsed');
  ui.btnTelemetryToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
});

ui.btnHsClose.addEventListener('click', () => openHotspot(-1));
ui.btnHsPrev.addEventListener('click', () => {
  const total = machines[state.machineIndex].hotspots.length;
  const next = state.activeHotspot <= 0 ? total - 1 : state.activeHotspot - 1;
  openHotspot(next);
});
ui.btnHsNext.addEventListener('click', () => {
  const total = machines[state.machineIndex].hotspots.length;
  const next = (state.activeHotspot + 1) % total;
  openHotspot(next);
});

ui.btnFullscreen.addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    // Fallback cleanly to clean kiosk mode if Fullscreen API restricted by embed iframe
    setKiosk(!state.kiosk);
  }
});

document.addEventListener('fullscreenchange', () => {
  const isFs = Boolean(document.fullscreenElement);
  ui.btnFullscreen.classList.toggle('is-active', isFs);
  ui.btnFullscreen.setAttribute('aria-pressed', isFs ? 'true' : 'false');
});

window.addEventListener('resize', () => {
  const w = stageEl.clientWidth || window.innerWidth;
  const h = stageEl.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// =========================================================================
// 11. RENDER LOOP & FPS TELEMETRY
// =========================================================================
let lastTime = performance.now();
let fpsFrames = 0;
let fpsAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Smooth camera transition tween
  if (camAnim.active) {
    camAnim.t = Math.min(1, camAnim.t + dt / camAnim.duration);
    const ease = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (camAnim.t >= 1) camAnim.active = false;
  }

  // Smooth Exploded View spring interpolation
  const activeMachine = machines[state.machineIndex];
  if (Math.abs(state.explodeTarget - state.explodeCurrent) > 0.0005) {
    state.explodeCurrent = THREE.MathUtils.lerp(
      state.explodeCurrent,
      state.explodeTarget,
      Math.min(1, dt * 8.5)
    );
    applyExplodeToMachine(activeMachine, state.explodeCurrent);
  } else if (state.explodeCurrent !== state.explodeTarget) {
    state.explodeCurrent = state.explodeTarget;
    applyExplodeToMachine(activeMachine, state.explodeCurrent);
  }

  // Optional auto-turntable showcase spin
  if (state.turntable && state.activeHotspot === -1) {
    stagePivot.rotation.y += dt * 0.28;
  }

  // Machine live industrial operation animation
  activeMachine.update(dt, state.running, state.explodeCurrent);

  controls.update();
  renderer.render(scene, camera);
  updateHotspotPositions();
  updateTelemetry(dt);

  // Rolling FPS measurement
  fpsFrames++;
  fpsAccum += dt;
  if (fpsAccum >= 0.5) {
    state.fps = Math.round(fpsFrames / fpsAccum);
    ui.perfReadout.textContent = `AISI-316L PBR · ${state.fps} FPS · ${renderer.info.render.triangles.toLocaleString('en-US')} TRIS`;
    fpsFrames = 0;
    fpsAccum = 0;
  }
}

// =========================================================================
// 12. EXPOSE DETERMINISTIC CONTROL & QA API (window.__HTS_SHOWROOM__)
// =========================================================================
window.__HTS_SHOWROOM__ = {
  selectMachine(idx, instant = true) {
    selectMachine(idx, instant);
    return this.getState();
  },
  setExplode(val, instant = true) {
    setExplode(val, instant);
    return this.getState();
  },
  setXRay(bool) {
    setXRay(bool);
    return this.getState();
  },
  setRunning(bool) {
    setRunning(bool);
    return this.getState();
  },
  setTurntable(bool) {
    setTurntable(bool);
    return this.getState();
  },
  setKiosk(bool) {
    setKiosk(bool);
    return this.getState();
  },
  openHotspot(idx, instant = true) {
    openHotspot(idx, instant);
    return this.getState();
  },
  setCamera(pos, target) {
    flyCameraTo(pos, target, true);
    return this.getState();
  },
  resetView() {
    resetView(true);
    return this.getState();
  },
  getState() {
    const active = machines[state.machineIndex];
    return {
      machineIndex: state.machineIndex,
      machineCode: active.meta.code,
      machineName: active.meta.name,
      explode: Number(state.explodeCurrent.toFixed(3)),
      explodeTarget: Number(state.explodeTarget.toFixed(3)),
      xray: state.xray,
      running: state.running,
      turntable: state.turntable,
      kiosk: state.kiosk,
      activeHotspot: state.activeHotspot,
      fps: state.fps,
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
      partCount: active.partCount,
      hotspots: active.hotspots.map((h) => ({ id: h.id, title: h.title })),
    };
  },
};

// Boot showroom on Machine 01 (HTS-PM600 Pneumatic Membrane Press)
selectMachine(0, true);
setRunning(true);
requestAnimationFrame(animate);
