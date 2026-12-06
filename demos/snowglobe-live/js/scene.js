/**
 * SNOWGLOBE.LIVE — Three.js r170 Crystal Snowglobe Engine
 *
 * Renders:
 * - Multi-layered optical blown-glass crystal dome (MeshPhysicalMaterial + Fresnel Dispersion GLSL)
 * - Ornate turned museum pedestal (LatheGeometry) in 4 luxury finishes
 * - Live-engraved curved brushed-brass nameplate (CanvasTexture)
 * - 4 swappable handcrafted 3D miniature holiday worlds
 * - 960 custom GLSL sparkling 3D snowflakes with real swirl & gravity shake physics
 * - 3D Ribboned Gift Box unwrap animation (`/?gift=XXXX`)
 * - 3D Raycasted Arcade Ornament Catch system + peer WebSocket spark bursts
 * - Subtle ACES Filmic + UnrealBloomPass post-processing with graceful fallback
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createHolidayWorld } from './worlds.js';

export const FINISH_PRESETS = {
  gold: {
    id: 'gold',
    label: 'Walnut & 24K Gold',
    swatch: '#d9a441',
    bodyColor: 0x3b1f14,
    bodyRoughness: 0.34,
    bodyMetalness: 0.14,
    trimColor: 0xe6be63,
    trimRoughness: 0.2,
    trimMetalness: 0.94,
    plateBgA: '#f2d282',
    plateBgB: '#b98934',
    plateInk: '#251508',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Midnight Obsidian',
    swatch: '#1f2937',
    bodyColor: 0x101521,
    bodyRoughness: 0.16,
    bodyMetalness: 0.45,
    trimColor: 0xdcc48e,
    trimRoughness: 0.22,
    trimMetalness: 0.9,
    plateBgA: '#e7d2a4',
    plateBgB: '#9e8149',
    plateInk: '#121622',
  },
  burgundy: {
    id: 'burgundy',
    label: 'Burgundy Enamel',
    swatch: '#7f1d2d',
    bodyColor: 0x5c1120,
    bodyRoughness: 0.24,
    bodyMetalness: 0.25,
    trimColor: 0xe9b690,
    trimRoughness: 0.22,
    trimMetalness: 0.88,
    plateBgA: '#f3cfa9',
    plateBgB: '#b57b56',
    plateInk: '#2a0c12',
  },
  silver: {
    id: 'silver',
    label: 'Frosted Platinum',
    swatch: '#cbd5e1',
    bodyColor: 0x2a394e,
    bodyRoughness: 0.28,
    bodyMetalness: 0.42,
    trimColor: 0xdce6f5,
    trimRoughness: 0.16,
    trimMetalness: 0.95,
    plateBgA: '#eef4fc',
    plateBgB: '#9eb0c9',
    plateInk: '#162030',
  },
};

export const MOOD_PRESETS = {
  aurora: {
    id: 'aurora',
    label: 'Aurora Borealis',
    swatch: '#2dd4bf',
    bgTop: '#040a16',
    bgMid: '#0b2538',
    bgGlow: '#17665e',
    keyColor: 0xd8f8ff,
    keyIntensity: 2.35,
    fillColor: 0x35e0c1,
    fillIntensity: 1.55,
    rimColor: 0x9b6dff,
    rimIntensity: 1.9,
    fresnelA: new THREE.Color(0x52f2d8),
    fresnelB: new THREE.Color(0x9a6bff),
    snowTint: new THREE.Color(0xe8fffc),
  },
  hearth: {
    id: 'hearth',
    label: 'Fireside Hearth',
    swatch: '#f59e0b',
    bgTop: '#0b070c',
    bgMid: '#24141c',
    bgGlow: '#592c1c',
    keyColor: 0xffe4bd,
    keyIntensity: 2.5,
    fillColor: 0xffa94d,
    fillIntensity: 1.4,
    rimColor: 0x70b8ff,
    rimIntensity: 1.4,
    fresnelA: new THREE.Color(0xffd28a),
    fresnelB: new THREE.Color(0x7cc8ff),
    snowTint: new THREE.Color(0xfff7eb),
  },
  starlight: {
    id: 'starlight',
    label: 'Polar Starlight',
    swatch: '#60a5fa',
    bgTop: '#050816',
    bgMid: '#122146',
    bgGlow: '#29427a',
    keyColor: 0xe6f0ff,
    keyIntensity: 2.45,
    fillColor: 0x74b3ff,
    fillIntensity: 1.5,
    rimColor: 0xffd584,
    rimIntensity: 1.7,
    fresnelA: new THREE.Color(0x88c8ff),
    fresnelB: new THREE.Color(0xffe19c),
    snowTint: new THREE.Color(0xf0f6ff),
  },
  crimson: {
    id: 'crimson',
    label: 'Royal Velvet',
    swatch: '#e11d48',
    bgTop: '#0c050b',
    bgMid: '#2a0f22',
    bgGlow: '#611932',
    keyColor: 0xffebd6,
    keyIntensity: 2.45,
    fillColor: 0xff6b8b,
    fillIntensity: 1.25,
    rimColor: 0xffcf6e,
    rimIntensity: 1.95,
    fresnelA: new THREE.Color(0xffd07a),
    fresnelB: new THREE.Color(0xff5d8f),
    snowTint: new THREE.Color(0xfff5f8),
  },
};

const RIBBON_PALETTES = {
  crimson: { box: 0x7c1426, ribbon: 0xe8bf62 },
  gold: { box: 0x162238, ribbon: 0xf1cb6e },
  emerald: { box: 0x114536, ribbon: 0xefd07a },
  sapphire: { box: 0x17325c, ribbon: 0xdde8f8 },
};

const DOME_CENTER = new THREE.Vector3(0, 1.18, 0);
const DOME_RADIUS = 2.42;
const SNOW_COUNT = 960;
const SPARK_POOL_SIZE = 180;

export class SnowglobeStage {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.state = {
      world: 'chalet',
      finish: 'gold',
      mood: 'aurora',
      recipient: 'Winter Atelier',
      subtitle: 'HOLIDAY EDITION · 2026',
      mode: 'studio', // 'studio' | 'arcade' | 'unwrap'
    };

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.shakeEnergy = 0;
    this.shakePhase = 0;
    this.autoRotateBase = 0.22;

    // Fast-drag shake gesture detection
    this._lastAzimuth = 0;
    this._dragVelocity = 0;
    this._lastGestureShakeAt = 0;

    // Arcade state
    this.arcadeActive = false;
    this.ornaments = [];
    this.spawnTimer = 0;
    this.slowMoTimer = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredOrnament = null;

    // Unwrap animation state
    this.giftBoxGroup = null;
    this.unwrapState = 'none'; // 'none' | 'wrapped' | 'unwrapping' | 'revealed'
    this.unwrapProgress = 0;

    // View offset for desktop side panel
    this.desktopPanelOpen = true;

    this._initRenderer();
    this._initScene();
    this._initBackdrop();
    this._initLights();
    this._initTabletop();
    this._initPedestalAndNameplate();
    this._initGlassDome();
    this._initSnowSystem();
    this._initSparkPool();
    this._initStardust();

    this.setWorld(this.state.world);
    this.setFinish(this.state.finish);
    this.setMood(this.state.mood);
    this.setEngraving(this.state.recipient, this.state.subtitle);

    this._bindEvents();
    this.resize();
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  _initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0.0, 2.25, 10.65);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 5.6;
    this.controls.maxDistance = 21.0;
    this.controls.minPolarAngle = Math.PI * 0.18;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.target.set(0, 1.04, 0);
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.42;
    this.controls.update();

    // Rich studio reflections via PMREM RoomEnvironment (softened so glass stays crystal clear)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.52;
    roomEnv.dispose();
    pmrem.dispose();

    // Root pivot for the entire snowglobe (rocks naturally when shaken!)
    this.globePivot = new THREE.Group();
    this.scene.add(this.globePivot);

    // Container for the swappable miniature world
    this.worldContainer = new THREE.Group();
    this.globePivot.add(this.worldContainer);

    // Container for 3D arcade ornaments
    this.arcadeContainer = new THREE.Group();
    this.globePivot.add(this.arcadeContainer);

    // Post-processing composer (selective bloom ONLY on emissive glows, zero milky haze!)
    this.useComposer = false;
    try {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.26, 0.45, 0.96);
      this.outputPass = new OutputPass();
      this.composer.addPass(this.renderPass);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(this.outputPass);
      this.useComposer = true;
    } catch {
      this.useComposer = false;
    }
  }

  _initBackdrop() {
    this.backdropUniforms = {
      uTime: { value: 0 },
      uTop: { value: new THREE.Color('#040a16') },
      uMid: { value: new THREE.Color('#0b2538') },
      uGlow: { value: new THREE.Color('#17665e') },
    };

    const backdropGeo = new THREE.SphereGeometry(42, 32, 24);
    const backdropMat = new THREE.ShaderMaterial({
      uniforms: this.backdropUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uGlow;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(vWorldPos.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 base = mix(uTop, uMid, smoothstep(0.18, 0.58, h));
          base = mix(base, uTop * 0.85, smoothstep(0.64, 1.0, h));

          // Soft aurora veil flowing subtly across background horizon
          float band = sin(vWorldPos.x * 3.8 + uTime * 0.25) * cos(vWorldPos.z * 2.5 - uTime * 0.18);
          float glowMask = exp(-pow((vWorldPos.y - 0.12 - band * 0.08) * 3.6, 2.0));
          vec3 col = base + uGlow * glowMask * 0.52;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    this.scene.add(this.backdropMesh);
  }

  _initLights() {
    this.ambientLight = new THREE.HemisphereLight(0xcde4ff, 0x1d1a2c, 0.85);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    this.keyLight.position.set(4.5, 7.8, 5.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 20;
    this.keyLight.shadow.camera.left = -3.8;
    this.keyLight.shadow.camera.right = 3.8;
    this.keyLight.shadow.camera.top = 4.5;
    this.keyLight.shadow.camera.bottom = -2.5;
    this.keyLight.shadow.bias = -0.0008;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.PointLight(0x35e0c1, 1.5, 16, 1.4);
    this.fillLight.position.set(-4.8, 2.6, 3.2);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.PointLight(0x9b6dff, 1.9, 18, 1.4);
    this.rimLight.position.set(3.4, 3.4, -5.2);
    this.scene.add(this.rimLight);

    // Subtle upward under-glow reflecting off snow floor inside dome
    this.innerBounce = new THREE.PointLight(0xd8ecff, 0.72, 5.4, 1.5);
    this.innerBounce.position.set(0, 1.65, 0.4);
    this.globePivot.add(this.innerBounce);
  }

  _initTabletop() {
    // Seamless dark obsidian radial studio plinth that melts softly into the twilight backdrop (zero harsh horizon edge!)
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fctx = floorCanvas.getContext('2d');
    const grad = fctx.createRadialGradient(256, 256, 36, 256, 256, 248);
    grad.addColorStop(0.0, 'rgba(3, 5, 11, 0.94)');
    grad.addColorStop(0.32, 'rgba(7, 11, 22, 0.78)');
    grad.addColorStop(0.62, 'rgba(10, 16, 30, 0.34)');
    grad.addColorStop(1.0, 'rgba(10, 16, 30, 0.0)');
    fctx.fillStyle = grad;
    fctx.fillRect(0, 0, 512, 512);

    // Subtle brass studio ring inlay reflection beneath the snowglobe foot
    fctx.strokeStyle = 'rgba(235, 197, 114, 0.14)';
    fctx.lineWidth = 2.5;
    fctx.beginPath();
    fctx.arc(256, 256, 98, 0, Math.PI * 2);
    fctx.stroke();

    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    const plinthShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 14.5),
      new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false })
    );
    plinthShadow.rotation.x = -Math.PI / 2;
    plinthShadow.position.y = -1.285;
    this.scene.add(plinthShadow);
  }

  _initPedestalAndNameplate() {
    this.pedestalGroup = new THREE.Group();
    this.globePivot.add(this.pedestalGroup);

    // Ornate lathe-turned classical museum pedestal profile
    const profile = [
      new THREE.Vector2(0.01, -1.28),
      new THREE.Vector2(2.38, -1.28),
      new THREE.Vector2(2.41, -1.21),
      new THREE.Vector2(2.32, -1.14),
      new THREE.Vector2(2.24, -1.04),
      new THREE.Vector2(2.05, -0.84),
      new THREE.Vector2(2.03, -0.36),
      new THREE.Vector2(2.15, -0.22),
      new THREE.Vector2(2.22, -0.09),
      new THREE.Vector2(2.14, 0.03),
      new THREE.Vector2(1.98, 0.03),
    ];

    this.pedestalBodyMat = new THREE.MeshStandardMaterial({
      color: 0x3b1f14,
      roughness: 0.34,
      metalness: 0.14,
      envMapIntensity: 1.25,
    });
    this.pedestalTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe6be63,
      roughness: 0.2,
      metalness: 0.94,
      envMapIntensity: 1.5,
    });

    const latheGeo = new THREE.LatheGeometry(profile, 64);
    const pedestalBody = new THREE.Mesh(latheGeo, this.pedestalBodyMat);
    pedestalBody.castShadow = true;
    pedestalBody.receiveShadow = true;
    this.pedestalGroup.add(pedestalBody);

    // Machined metallic accent moldings
    const ringSpecs = [
      [2.39, 0.038, -1.21],
      [2.24, 0.025, -1.03],
      [2.16, 0.026, -0.22],
      [2.15, 0.045, 0.02],
    ];
    for (const [r, tube, y] of ringSpecs) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 72), this.pedestalTrimMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      this.pedestalGroup.add(ring);
    }

    // 18 delicate brushed-metal studs around the upper shoulder
    const studGeo = new THREE.SphereGeometry(0.028, 8, 8);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const stud = new THREE.Mesh(studGeo, this.pedestalTrimMat);
      stud.position.set(Math.cos(a) * 2.21, -0.105, Math.sin(a) * 2.21);
      this.pedestalGroup.add(stud);
    }

    // Curved Engraved Brass Nameplate mounted on the front face (+Z)
    this.plateCanvas = document.createElement('canvas');
    this.plateCanvas.width = 1024;
    this.plateCanvas.height = 256;
    this.plateTexture = new THREE.CanvasTexture(this.plateCanvas);
    this.plateTexture.colorSpace = THREE.SRGBColorSpace;
    this.plateTexture.anisotropy = 8;

    const plateMat = new THREE.MeshStandardMaterial({
      map: this.plateTexture,
      roughness: 0.28,
      metalness: 0.78,
      envMapIntensity: 1.25,
    });

    // Backing bevel plaque
    const plateBackGeo = new THREE.CylinderGeometry(2.055, 2.055, 0.46, 32, 1, true, -0.45, 0.9);
    const plateBack = new THREE.Mesh(plateBackGeo, this.pedestalTrimMat);
    plateBack.position.y = -0.6;
    this.pedestalGroup.add(plateBack);

    const plateGeo = new THREE.CylinderGeometry(2.068, 2.068, 0.42, 32, 1, true, -0.42, 0.84);
    this.nameplateMesh = new THREE.Mesh(plateGeo, plateMat);
    this.nameplateMesh.position.y = -0.6;
    this.pedestalGroup.add(this.nameplateMesh);
  }

  _initGlassDome() {
    // Layer 1: Optical Blown-Glass Physical Shell (crystal-clear interior visibility + crisp clearcoat reflections)
    const domeGeo = new THREE.SphereGeometry(DOME_RADIUS, 64, 48);

    const glassPhysicalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdaf0ff,
      transparent: true,
      opacity: 0.045,
      roughness: 0.02,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.52,
      reflectivity: 1.0,
      envMapIntensity: 1.05,
      depthWrite: false,
    });
    this.glassOuter = new THREE.Mesh(domeGeo, glassPhysicalMat);
    this.glassOuter.position.copy(DOME_CENTER);
    this.glassOuter.renderOrder = 10;
    this.globePivot.add(this.glassOuter);

    // Layer 2: Custom Fresnel Prismatic Rim & Crystal Specular Arc Shader (keeps center 100% jewel-clear!)
    this.fresnelUniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0x52f2d8) },
      uColorB: { value: new THREE.Color(0x9a6bff) },
      uShake: { value: 0 },
    };

    const fresnelMat = new THREE.ShaderMaterial({
      uniforms: this.fresnelUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uShake;
        varying vec3 vNormalWorld;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        void main() {
          vec3 N = normalize(vNormalWorld);
          vec3 V = normalize(vViewDir);
          float ndv = clamp(dot(N, V), 0.0, 1.0);
          // Tight razor-crisp optical Fresnel rim — keeps interior center 100% clear!
          float fresnel = pow(1.0 - ndv, 3.8);
          float fineRim = pow(1.0 - ndv, 8.5);

          // Curved blown-glass studio softbox specular glint (upper-left & upper-right)
          vec3 lightDir1 = normalize(vec3(-0.58, 0.78, 0.56));
          vec3 halfVec1 = normalize(lightDir1 + V);
          float spec1 = pow(max(dot(N, halfVec1), 0.0), 110.0) * 0.85;

          vec3 lightDir2 = normalize(vec3(0.68, 0.45, 0.52));
          vec3 halfVec2 = normalize(lightDir2 + V);
          float spec2 = pow(max(dot(N, halfVec2), 0.0), 64.0) * 0.28;

          float mixFactor = 0.5 + 0.5 * sin(vLocalPos.y * 1.5 + vLocalPos.x * 1.1 + uTime * 0.7);
          vec3 rimCol = mix(uColorA, uColorB, mixFactor);
          vec3 finalCol = rimCol * (fresnel * (0.52 + uShake * 0.3) + fineRim * 0.75) + vec3(1.0, 0.99, 0.96) * (spec1 + spec2);

          // Fade bottom lip gently into pedestal bezel
          float bottomFade = smoothstep(-1.26, -0.92, vLocalPos.y);
          float alpha = clamp((fresnel * 0.58 + fineRim * 0.55 + spec1 + spec2) * bottomFade, 0.0, 0.88);
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
    });

    this.glassFresnel = new THREE.Mesh(
      new THREE.SphereGeometry(DOME_RADIUS + 0.008, 64, 48),
      fresnelMat
    );
    this.glassFresnel.position.copy(DOME_CENTER);
    this.glassFresnel.renderOrder = 11;
    this.globePivot.add(this.glassFresnel);
  }

  _initSnowSystem() {
    const positions = new Float32Array(SNOW_COUNT * 3);
    const velocities = new Float32Array(SNOW_COUNT * 3);
    const sizes = new Float32Array(SNOW_COUNT);
    const seeds = new Float32Array(SNOW_COUNT);

    for (let i = 0; i < SNOW_COUNT; i++) {
      // Uniform distribution inside crystal sphere above snow floor
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = Math.cbrt(Math.random()) * (DOME_RADIUS - 0.18);

      let x = r * Math.sin(phi) * Math.cos(theta);
      let y = DOME_CENTER.y + r * Math.cos(phi);
      let z = r * Math.sin(phi) * Math.sin(theta);
      if (y < 0.08) y = 0.08 + Math.random() * 2.4;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      velocities[i * 3] = (Math.random() - 0.5) * 0.08;
      velocities[i * 3 + 1] = -(0.12 + Math.random() * 0.18);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.08;

      sizes[i] = 5.5 + Math.random() * 9.5;
      seeds[i] = Math.random() * 100.0;
    }

    this.snowPositions = positions;
    this.snowVelocities = velocities;
    this.snowSeeds = seeds;

    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    snowGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    snowGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    this.snowUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uTint: { value: new THREE.Color(0xf2fbff) },
      uSparkleBoost: { value: 0 },
    };

    const snowMat = new THREE.ShaderMaterial({
      uniforms: this.snowUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        attribute float aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vTwinkle;
        varying float vSeed;
        void main() {
          vSeed = aSeed;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.78 + 0.22 * sin(uTime * 3.1 + aSeed * 5.3);
          vTwinkle = 0.55 + 0.45 * sin(uTime * 4.5 + aSeed * 9.7);
          gl_PointSize = aSize * pulse * uPixelRatio * (6.2 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uTint;
        uniform float uSparkleBoost;
        varying float vTwinkle;
        varying float vSeed;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;

          // Delicate crystalline core + crisp 6-spoke diamond glint
          float core = smoothstep(0.46, 0.05, d);
          float angle = atan(uv.y, uv.x);
          float star = pow(abs(cos(angle * 3.0 + vSeed)), 10.0) * smoothstep(0.46, 0.06, d) * 0.5;
          float alpha = clamp((core * 0.72 + star) * (0.5 + vTwinkle * 0.34 + uSparkleBoost * 0.22), 0.0, 0.92);

          vec3 col = mix(uTint, vec3(1.0, 0.96, 0.84), uSparkleBoost * 0.45 * vTwinkle);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.renderOrder = 6;
    this.globePivot.add(this.snowPoints);
  }

  _initSparkPool() {
    this.sparkData = [];
    const positions = new Float32Array(SPARK_POOL_SIZE * 3);
    const colors = new Float32Array(SPARK_POOL_SIZE * 3);
    const sizes = new Float32Array(SPARK_POOL_SIZE);

    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      positions[i * 3 + 1] = -999;
      sizes[i] = 0;
      this.sparkData.push({
        active: false,
        life: 0,
        maxLife: 1,
        vx: 0,
        vy: 0,
        vz: 0,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      vertexShader: `
        attribute float aSize;
        uniform float uPixelRatio;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (7.5 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float glow = pow(1.0 - d * 2.0, 2.0);
          gl_FragColor = vec4(vColor * 1.4, glow);
        }
      `,
    });

    this.sparkPoints = new THREE.Points(geo, mat);
    this.sparkPoints.renderOrder = 9;
    this.globePivot.add(this.sparkPoints);
  }

  _initStardust() {
    // Gentle floating studio bokeh dust motes outside the snowglobe for atmospheric depth
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3.4 + Math.random() * 5.8;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -0.8 + Math.random() * 6.2;
      pos[i * 3 + 2] = Math.sin(a) * r - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd8ecff,
      size: 0.055,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.stardust = new THREE.Points(geo, mat);
    this.scene.add(this.stardust);
  }

  /* ---------- Public Customization API ---------- */

  setWorld(worldId) {
    this.state.world = worldId;
    // Dispose / detach previous world cleanly
    while (this.worldContainer.children.length > 0) {
      this.worldContainer.remove(this.worldContainer.children[0]);
    }
    this.currentWorld = createHolidayWorld(worldId);
    this.worldContainer.add(this.currentWorld.root);
    // Gentle celebratory snow flurry on world transition
    this.shake(0.45);
  }

  setFinish(finishId) {
    const preset = FINISH_PRESETS[finishId] || FINISH_PRESETS.gold;
    this.state.finish = preset.id;

    this.pedestalBodyMat.color.setHex(preset.bodyColor);
    this.pedestalBodyMat.roughness = preset.bodyRoughness;
    this.pedestalBodyMat.metalness = preset.bodyMetalness;

    this.pedestalTrimMat.color.setHex(preset.trimColor);
    this.pedestalTrimMat.roughness = preset.trimRoughness;
    this.pedestalTrimMat.metalness = preset.trimMetalness;

    // Re-render engraved brass plate with matching metal tone
    this.setEngraving(this.state.recipient, this.state.subtitle);
  }

  setMood(moodId) {
    const mood = MOOD_PRESETS[moodId] || MOOD_PRESETS.aurora;
    this.state.mood = mood.id;

    this.backdropUniforms.uTop.value.set(mood.bgTop);
    this.backdropUniforms.uMid.value.set(mood.bgMid);
    this.backdropUniforms.uGlow.value.set(mood.bgGlow);

    this.keyLight.color.setHex(mood.keyColor);
    this.keyLight.intensity = mood.keyIntensity;
    this.fillLight.color.setHex(mood.fillColor);
    this.fillLight.intensity = mood.fillIntensity;
    this.rimLight.color.setHex(mood.rimColor);
    this.rimLight.intensity = mood.rimIntensity;

    this.fresnelUniforms.uColorA.value.copy(mood.fresnelA);
    this.fresnelUniforms.uColorB.value.copy(mood.fresnelB);
    this.snowUniforms.uTint.value.copy(mood.snowTint);
  }

  setEngraving(recipient, subtitle = 'WINTER ATELIER · 2026') {
    this.state.recipient = (recipient || 'Winter Atelier').trim() || 'Winter Atelier';
    this.state.subtitle = subtitle || 'WINTER ATELIER · 2026';

    const preset = FINISH_PRESETS[this.state.finish] || FINISH_PRESETS.gold;
    const ctx = this.plateCanvas.getContext('2d');
    const W = this.plateCanvas.width;
    const H = this.plateCanvas.height;

    // Brushed metallic gradient background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, preset.plateBgB);
    grad.addColorStop(0.28, preset.plateBgA);
    grad.addColorStop(0.5, '#fff6dc');
    grad.addColorStop(0.74, preset.plateBgA);
    grad.addColorStop(1, preset.plateBgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle horizontal brushed-metal micro-grain
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let y = 4; y < H; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Art-Deco engraved double frame
    ctx.strokeStyle = preset.plateInk;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 20, W - 44, H - 40);
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 32, W - 68, H - 64);

    // 4 Corner brass rivets
    const rivets = [[54, 52], [W - 54, 52], [54, H - 52], [W - 54, H - 52]];
    ctx.fillStyle = preset.plateInk;
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Engraved serif Recipient Name (auto-sized)
    const displayName = this.state.recipient;
    let fontSize = 74;
    if (displayName.length > 16) fontSize = 58;
    if (displayName.length > 24) fontSize = 46;

    ctx.fillStyle = preset.plateInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${fontSize}px "Palatino Linotype", "Book Antiqua", Georgia, serif`;
    ctx.fillText(displayName, W / 2, H * 0.44, W - 140);

    // Subtle engraved subtitle
    ctx.globalAlpha = 0.72;
    ctx.font = '600 23px "Segoe UI", -apple-system, sans-serif';
    ctx.fillText(this.state.subtitle.toUpperCase(), W / 2, H * 0.76, W - 180);
    ctx.globalAlpha = 1.0;

    this.plateTexture.needsUpdate = true;
  }

  /* ---------- Snowstorm Physics & Spark Bursts ---------- */

  shake(intensity = 1.0) {
    const power = Math.max(0.25, Math.min(intensity, 1.8));
    this.shakeEnergy = Math.min(1.65, Math.max(this.shakeEnergy, power));

    // Inject full 3D snowstorm vortex + upward lift into all 960 snowflakes
    for (let i = 0; i < SNOW_COUNT; i++) {
      const ix = i * 3;
      const x = this.snowPositions[ix];
      const z = this.snowPositions[ix + 2];
      const r = Math.hypot(x, z) + 0.05;
      // Tangential swirl + upward explosion
      const swirl = (1.35 + Math.random() * 1.45) * power;
      this.snowVelocities[ix] += (-z / r) * swirl + (Math.random() - 0.5) * 0.9 * power;
      this.snowVelocities[ix + 1] += (1.1 + Math.random() * 1.65) * power;
      this.snowVelocities[ix + 2] += (x / r) * swirl + (Math.random() - 0.5) * 0.9 * power;
    }
  }

  spawnBurst(x, y, z, hexColor = '#ffd166', count = 26) {
    const col = new THREE.Color(hexColor);
    const posAttr = this.sparkPoints.geometry.attributes.position;
    const colAttr = this.sparkPoints.geometry.attributes.color;
    const sizeAttr = this.sparkPoints.geometry.attributes.aSize;

    let spawned = 0;
    for (let i = 0; i < SPARK_POOL_SIZE && spawned < count; i++) {
      const s = this.sparkData[i];
      if (!s.active) {
        s.active = true;
        s.life = 0;
        s.maxLife = 0.55 + Math.random() * 0.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.8 + Math.random() * 1.85;
        s.vx = Math.sin(phi) * Math.cos(theta) * speed;
        s.vy = Math.cos(phi) * speed + 0.45;
        s.vz = Math.sin(phi) * Math.sin(theta) * speed;

        posAttr.setXYZ(i, x, y, z);
        colAttr.setXYZ(i, col.r, col.g, col.b);
        sizeAttr.setX(i, 16 + Math.random() * 16);
        spawned++;
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  }

  /* ---------- 3D Gift Box Unwrap Sequence (`/?gift=XXXX`) ---------- */

  mountGiftBox(ribbonColor = 'crimson') {
    this.clearGiftBox();
    const pal = RIBBON_PALETTES[ribbonColor] || RIBBON_PALETTES.crimson;

    const group = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({
      color: pal.box,
      roughness: 0.48,
      metalness: 0.14,
      transparent: true,
      opacity: 1,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: pal.ribbon,
      roughness: 0.22,
      metalness: 0.86,
      emissive: pal.ribbon,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 1,
    });

    // 4 folding box wall panels surrounding the snowglobe (`y = -1.28..2.65`)
    const wallH = 3.95;
    const wallW = 4.65;
    const half = wallW / 2;
    const walls = [];
    const wallSpecs = [
      { pos: [0, -1.28, half], rotY: 0 },
      { pos: [0, -1.28, -half], rotY: Math.PI },
      { pos: [half, -1.28, 0], rotY: Math.PI / 2 },
      { pos: [-half, -1.28, 0], rotY: -Math.PI / 2 },
    ];
    for (const spec of wallSpecs) {
      const hinge = new THREE.Group();
      hinge.position.set(...spec.pos);
      hinge.rotation.y = spec.rotY;

      const panel = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, 0.12), boxMat);
      panel.position.y = wallH / 2;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.68, wallH + 0.02, 0.16), ribMat);
      strip.position.y = wallH / 2;
      hinge.add(panel, strip);

      // Add embossed golden wax seal on front face
      if (spec.rotY === 0) {
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.08, 24), ribMat);
        seal.rotation.x = Math.PI / 2;
        seal.position.set(0, wallH * 0.56, 0.09);
        hinge.add(seal);
      }

      group.add(hinge);
      walls.push(hinge);
    }

    // Fitted lid + crossed satin ribbons + sculpted 3D silk bow
    const lid = new THREE.Group();
    lid.position.y = -1.28 + wallH;
    const lidTop = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.34, 0.52, wallW + 0.34), boxMat);
    lidTop.position.y = 0.24;
    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, wallW + 0.38), ribMat);
    lidRib1.position.y = 0.24;
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.38, 0.56, 0.7), ribMat);
    lidRib2.position.y = 0.24;
    lid.add(lidTop, lidRib1, lidRib2);

    // Sculpted 4-loop ribbon bow on top of the lid
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.62;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.12, 12, 24), ribMat);
      loop.rotation.y = a;
      loop.rotation.x = 0.62;
      loop.scale.set(1.2, 0.72, 0.5);
      loop.position.set(Math.cos(a) * 0.38, 0.16, Math.sin(a) * 0.38);
      bowGroup.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), ribMat);
    knot.position.y = 0.12;
    bowGroup.add(knot);
    lid.add(bowGroup);
    group.add(lid);

    this.giftBoxGroup = group;
    this.giftBoxParts = { walls, lid, bowGroup, boxMat, ribMat };
    this.unwrapState = 'wrapped';
    this.unwrapProgress = 0;
    // Hide interior snowglobe cleanly while hermetically sealed inside the velvet gift box
    this.globePivot.visible = false;
    this.scene.add(group);

    // Pull camera cleanly to showcase the entire sculpted 3D Gift Box & silk bow in 3/4 perspective
    this.camera.position.set(4.8, 4.4, 14.2);
    this.controls.target.set(0, 0.72, 0);
    this.controls.update();
  }

  triggerUnwrap(onComplete) {
    if (this.unwrapState !== 'wrapped') {
      if (onComplete) onComplete();
      return;
    }
    this.globePivot.visible = true;
    this.unwrapState = 'unwrapping';
    this.unwrapProgress = 0;
    this._onUnwrapComplete = onComplete || null;
    this.spawnBurst(0, 3.1, 0, '#ffd166', 44);
    this.spawnBurst(0, 1.5, 1.2, '#52f2d8', 32);
    this.shake(1.35);
  }

  clearGiftBox() {
    if (this.giftBoxGroup) {
      this.scene.remove(this.giftBoxGroup);
      this.giftBoxGroup = null;
      this.giftBoxParts = null;
    }
    this.globePivot.visible = true;
    // Also restore hero target when clearing gift box
    this.controls.target.set(0, 1.04, 0);
    this.unwrapState = 'none';
    this.unwrapProgress = 0;
  }

  /* ---------- 3D Raycasted Arcade Mode (`Ornament Catch & Shake Rush`) ---------- */

  startArcade() {
    this.clearOrnaments();
    this.arcadeActive = true;
    this.state.mode = 'arcade';
    this.spawnTimer = 0.15;
    this.slowMoTimer = 0;
    // Slow auto-rotate slightly so catching feels natural & silky
    this.controls.autoRotateSpeed = 0.24;
    // Spawn 3 inviting initial ornaments right away so action starts instantly!
    this.spawnOrnament('gold');
    this.spawnOrnament('ruby');
    this.spawnOrnament('aurora');
  }

  stopArcade() {
    this.arcadeActive = false;
    this.state.mode = 'studio';
    this.controls.autoRotateSpeed = 0.45;
    this.clearOrnaments();
  }

  spawnFrenzyWave() {
    if (!this.arcadeActive) return;
    this.shake(1.25);
    this.spawnOrnament('gold');
    this.spawnOrnament('ruby');
    this.spawnOrnament('aurora');
    this.spawnOrnament('frost');
  }

  clearOrnaments() {
    for (const o of this.ornaments) {
      this.arcadeContainer.remove(o.group);
    }
    this.ornaments = [];
    this.hoveredOrnament = null;
    this.canvas.style.cursor = 'grab';
  }

  spawnOrnament(forceKind = null) {
    if (this.ornaments.length >= 9) return;
    const roll = Math.random();
    const kind = forceKind || (roll < 0.18 ? 'aurora' : roll < 0.38 ? 'frost' : roll < 0.66 ? 'ruby' : 'gold');

    const group = new THREE.Group();
    let points = 100;
    let colorHex = '#ffd166';
    let label = 'Gold Bauble';
    let isRare = false;

    const capMat = new THREE.MeshStandardMaterial({ color: 0xf4d58d, metalness: 0.9, roughness: 0.2 });

    if (kind === 'gold') {
      points = 100;
      colorHex = '#ffd166';
      label = 'Gold Bauble';
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 18, 18),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xffa600,
          emissiveIntensity: 0.65,
          metalness: 0.85,
          roughness: 0.16,
        })
      );
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.06, 10), capMat);
      cap.position.y = 0.2;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.012, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.65 })
      );
      group.add(sphere, cap, halo);
    } else if (kind === 'ruby') {
      points = 150;
      colorHex = '#ff4d6d';
      label = 'Ruby Gift';
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.29, 0.29, 0.29),
        new THREE.MeshStandardMaterial({
          color: 0xe63946,
          emissive: 0xc1121f,
          emissiveIntensity: 0.72,
          roughness: 0.25,
          metalness: 0.35,
        })
      );
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.31, 0.075), capMat);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.31, 0.31), capMat);
      group.add(box, r1, r2);
    } else if (kind === 'frost') {
      points = 200;
      colorHex = '#72d6ff';
      label = 'Frost Crystal';
      const gem = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.21, 0),
        new THREE.MeshStandardMaterial({
          color: 0x8be9ff,
          emissive: 0x2ec4f1,
          emissiveIntensity: 0.95,
          metalness: 0.55,
          roughness: 0.12,
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.015, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xb8f2ff, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = Math.PI / 3;
      group.add(gem, ring);
    } else {
      points = 300;
      colorHex = '#48f5d2';
      label = 'Aurora Star';
      isRare = true;
      const starMat = new THREE.MeshStandardMaterial({
        color: 0x64ffda,
        emissive: 0x00f5c4,
        emissiveIntensity: 1.45,
        metalness: 0.65,
        roughness: 0.1,
      });
      const o1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.23, 0), starMat);
      o1.scale.set(1, 1.35, 0.55);
      const o2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.23, 0), starMat);
      o2.scale.set(1, 1.35, 0.55);
      o2.rotation.y = Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.016, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x72efdd, transparent: true, opacity: 0.85 })
      );
      group.add(o1, o2, ring);
    }

    // Generous invisible hitbox sphere for crisp, zero-miss raycasting
    const hitProxy = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.userData.ornamentId = `orn-${Date.now()}-${Math.random()}`;
    group.add(hitProxy);

    // Spawn inside upper dome hemisphere cleanly separated from center spire
    const angle = Math.random() * Math.PI * 2;
    const rad = 0.52 + Math.random() * 1.15;
    const yStart = 2.48 + Math.random() * 0.58;
    group.position.set(Math.cos(angle) * rad, yStart, Math.sin(angle) * rad);

    this.arcadeContainer.add(group);
    this.ornaments.push({
      id: hitProxy.userData.ornamentId,
      kind,
      points,
      colorHex,
      label,
      isRare,
      group,
      hitProxy,
      vy: -(0.34 + Math.random() * 0.24) * (isRare ? 1.18 : 1.0),
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 1.4 + Math.random() * 1.1,
      spinSpeed: 1.2 + Math.random() * 1.4,
      age: 0,
    });
  }

  /** Programmatically return projected 2D viewport coords of an active ornament (handy for QA / accessibility) */
  getActiveOrnamentScreenPoints() {
    const rect = this.canvas.getBoundingClientRect();
    const out = [];
    for (const o of this.ornaments) {
      const worldPos = new THREE.Vector3();
      o.group.getWorldPosition(worldPos);
      const projected = worldPos.clone().project(this.camera);
      const sx = rect.left + (projected.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-projected.y * 0.5 + 0.5) * rect.height;
      out.push({ id: o.id, kind: o.kind, points: o.points, x: sx, y: sy });
    }
    return out;
  }

  _projectToScreen(vec3) {
    const rect = this.canvas.getBoundingClientRect();
    const p = vec3.clone().project(this.camera);
    return {
      x: rect.left + (p.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-p.y * 0.5 + 0.5) * rect.height,
    };
  }

  /* ---------- Pointer & Resize Events ---------- */

  _bindEvents() {
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    const updatePointer = (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    this._onPointerMove = (ev) => {
      if (!this.arcadeActive || this.ornaments.length === 0) return;
      updatePointer(ev);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const proxies = this.ornaments.map((o) => o.hitProxy);
      const hits = this.raycaster.intersectObjects(proxies, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.ornamentId;
        this.hoveredOrnament = this.ornaments.find((o) => o.id === hitId) || null;
        this.canvas.style.cursor = 'pointer';
      } else {
        this.hoveredOrnament = null;
        this.canvas.style.cursor = 'grab';
      }
    };

    this._onPointerDown = (ev) => {
      if (!this.arcadeActive || this.ornaments.length === 0) return;
      updatePointer(ev);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const proxies = this.ornaments.map((o) => o.hitProxy);
      const hits = this.raycaster.intersectObjects(proxies, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.ornamentId;
        const idx = this.ornaments.findIndex((o) => o.id === hitId);
        if (idx !== -1) {
          const caught = this.ornaments[idx];
          const worldPos = new THREE.Vector3();
          caught.group.getWorldPosition(worldPos);
          const screenPos = this._projectToScreen(worldPos);

          if (caught.kind === 'frost') {
            this.slowMoTimer = 2.8;
          }

          this.spawnBurst(caught.group.position.x, caught.group.position.y, caught.group.position.z, caught.colorHex, 30);
          this.arcadeContainer.remove(caught.group);
          this.ornaments.splice(idx, 1);
          this.hoveredOrnament = null;

          if (this.callbacks.onOrnamentCatch) {
            this.callbacks.onOrnamentCatch({
              kind: caught.kind,
              label: caught.label,
              basePoints: caught.points,
              isRare: caught.isRare,
              colorHex: caught.colorHex,
              pos3d: { x: caught.group.position.x, y: caught.group.position.y, z: caught.group.position.z },
              screenPos,
            });
          }
        }
      }
    };

    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
  }

  setDesktopPanelOpen(open) {
    this.desktopPanelOpen = Boolean(open);
    this.resize();
  }

  resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;

    this.camera.aspect = aspect;
    // Shift globe elegantly to center of the open hero stage when desktop panel is visible
    if (w >= 1060 && this.desktopPanelOpen) {
      const shiftX = Math.round(Math.min(185, w * 0.125));
      this.camera.setViewOffset(w, h, shiftX, 0, w, h);
    } else if (w < 768) {
      // Pull camera back proportionally on narrow portrait viewports so the full snowglobe fits edge-to-edge!
      const portraitPull = aspect < 0.85 ? Math.min(1.88, 0.85 / Math.max(0.42, aspect)) : 1.0;
      const targetDist = 10.4 * portraitPull;
      const dir = this.camera.position.clone().sub(this.controls.target);
      if (dir.length() < targetDist * 0.9) {
        dir.normalize().multiplyScalar(targetDist);
        this.camera.position.copy(this.controls.target).add(dir);
        this.controls.update();
      }
      const shiftY = Math.round(h * 0.035);
      this.camera.setViewOffset(w, h, 0, shiftY, w, h);
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);
    if (this.useComposer && this.composer) {
      this.composer.setSize(w, h);
      this.bloomPass.setSize(w, h);
    }
    if (this.snowUniforms) {
      this.snowUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    }
  }

  /* ---------- Animation Loop ---------- */

  _updateSnow(dt, t) {
    const posAttr = this.snowPoints.geometry.attributes.position;
    const maxR = DOME_RADIUS - 0.16;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const ix = i * 3;
      let x = this.snowPositions[ix];
      let y = this.snowPositions[ix + 1];
      let z = this.snowPositions[ix + 2];

      let vx = this.snowVelocities[ix];
      let vy = this.snowVelocities[ix + 1];
      let vz = this.snowVelocities[ix + 2];

      const seed = this.snowSeeds[i];

      // Gentle buoyant turbulence + fluid drag
      const driftX = Math.sin(t * 0.75 + seed) * 0.08;
      const driftZ = Math.cos(t * 0.65 + seed * 1.3) * 0.08;

      vx = vx * (1 - dt * 1.35) + driftX * dt;
      vz = vz * (1 - dt * 1.35) + driftZ * dt;
      // Terminal snowfall gravity
      const targetFall = -(0.16 + (seed % 10) * 0.015);
      vy += (targetFall - vy) * dt * 1.55;

      x += vx * dt;
      y += vy * dt;
      z += vz * dt;

      // Soft spherical glass boundary collision
      const dx = x - DOME_CENTER.x;
      const dy = y - DOME_CENTER.y;
      const dz = z - DOME_CENTER.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > maxR) {
        const inv = maxR / dist;
        x = DOME_CENTER.x + dx * inv;
        y = DOME_CENTER.y + dy * inv;
        z = DOME_CENTER.z + dz * inv;
        // Reflect slightly inward
        vx *= -0.35;
        vz *= -0.35;
      }

      // Respawn snowflakes gently from top vault once they land on the snow floor
      if (y < 0.04) {
        const a = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * 1.55;
        x = Math.cos(a) * rr;
        z = Math.sin(a) * rr;
        y = DOME_CENTER.y + Math.sqrt(Math.max(0.2, maxR * maxR - rr * rr)) - 0.1;
        vx = (Math.random() - 0.5) * 0.12;
        vy = -(0.14 + Math.random() * 0.12);
        vz = (Math.random() - 0.5) * 0.12;
      }

      this.snowPositions[ix] = x;
      this.snowPositions[ix + 1] = y;
      this.snowPositions[ix + 2] = z;
      this.snowVelocities[ix] = vx;
      this.snowVelocities[ix + 1] = vy;
      this.snowVelocities[ix + 2] = vz;
    }

    posAttr.needsUpdate = true;
    this.snowUniforms.uTime.value = t;
    this.snowUniforms.uSparkleBoost.value = Math.min(1.0, this.shakeEnergy);
  }

  _updateSparks(dt) {
    const posAttr = this.sparkPoints.geometry.attributes.position;
    const sizeAttr = this.sparkPoints.geometry.attributes.aSize;
    let dirty = false;

    for (let i = 0; i < SPARK_POOL_SIZE; i++) {
      const s = this.sparkData[i];
      if (!s.active) continue;
      dirty = true;
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.active = false;
        posAttr.setXYZ(i, 0, -999, 0);
        sizeAttr.setX(i, 0);
        continue;
      }
      const x = posAttr.getX(i) + s.vx * dt;
      const y = posAttr.getY(i) + s.vy * dt;
      const z = posAttr.getZ(i) + s.vz * dt;
      s.vx *= 1 - dt * 1.6;
      s.vy -= 1.45 * dt;
      s.vz *= 1 - dt * 1.6;
      posAttr.setXYZ(i, x, y, z);
      const frac = 1 - s.life / s.maxLife;
      sizeAttr.setX(i, 24 * frac);
    }

    if (dirty) {
      posAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
    }
  }

  _updateArcade(dt, t) {
    if (!this.arcadeActive) return;

    if (this.slowMoTimer > 0) this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
    const speedScale = this.slowMoTimer > 0 ? 0.55 : 1.0;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnOrnament();
      this.spawnTimer = 0.82 + Math.random() * 0.42;
    }

    for (let i = this.ornaments.length - 1; i >= 0; i--) {
      const o = this.ornaments[i];
      o.age += dt;
      o.group.position.y += o.vy * speedScale * dt;
      o.group.position.x += Math.sin(t * o.swaySpeed + o.swayPhase) * 0.24 * dt;
      o.group.position.z += Math.cos(t * o.swaySpeed + o.swayPhase) * 0.24 * dt;
      o.group.rotation.y += o.spinSpeed * dt;
      o.group.rotation.z = Math.sin(t * 2.2 + o.swayPhase) * 0.18;

      const targetScale = o === this.hoveredOrnament ? 1.24 : 1.0 + Math.sin(t * 4 + o.swayPhase) * 0.05;
      o.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 12));

      // Constrain horizontally inside crystal dome
      const rad = Math.hypot(o.group.position.x, o.group.position.z);
      if (rad > 1.72) {
        o.group.position.x *= 1.72 / rad;
        o.group.position.z *= 1.72 / rad;
      }

      // Missed ornament reached floor
      if (o.group.position.y < 0.22) {
        this.arcadeContainer.remove(o.group);
        this.ornaments.splice(i, 1);
        if (this.hoveredOrnament === o) this.hoveredOrnament = null;
        if (this.callbacks.onOrnamentMiss) {
          this.callbacks.onOrnamentMiss();
        }
      }
    }
  }

  _updateUnwrap(dt) {
    if (this.unwrapState !== 'unwrapping' || !this.giftBoxParts) return;

    this.unwrapProgress = Math.min(1, this.unwrapProgress + dt * 0.62);
    const p = this.unwrapProgress;
    const easeOut = 1 - Math.pow(1 - p, 3);
    const { walls, lid, bowGroup, boxMat, ribMat } = this.giftBoxParts;

    // Stage 1: Lid lifts & floats away smoothly
    lid.position.y = -1.28 + 3.95 + easeOut * 4.4;
    lid.rotation.y = easeOut * 0.65;
    lid.rotation.x = -easeOut * 0.35;
    bowGroup.rotation.y = easeOut * 2.4;

    // Stage 2: 4 velvet box walls unfold gracefully outward like petals
    const foldP = Math.max(0, (p - 0.14) / 0.86);
    const foldEase = 1 - Math.pow(1 - foldP, 3);
    for (const wall of walls) {
      wall.rotation.x = foldEase * (Math.PI * 0.56);
    }

    // Stage 3: Smooth opacity fade out
    const fade = p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.48) : 1;
    boxMat.opacity = fade;
    ribMat.opacity = fade;

    // Glide camera smoothly toward hero framing
    this.controls.target.lerp(new THREE.Vector3(0, 1.04, 0), dt * 3.0);
    this.camera.position.lerp(new THREE.Vector3(0, 2.25, 10.65), dt * 2.6);

    if (p >= 1) {
      this.clearGiftBox();
      this.unwrapState = 'revealed';
      if (this._onUnwrapComplete) {
        const cb = this._onUnwrapComplete;
        this._onUnwrapComplete = null;
        cb();
      }
    }
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    if (document.hidden) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    const t = this.elapsed;

    // Damped spring rock on snowglobe shake
    if (this.shakeEnergy > 0.002) {
      this.shakePhase += dt * 22.0;
      const tilt = Math.sin(this.shakePhase) * 0.075 * this.shakeEnergy;
      const sway = Math.cos(this.shakePhase * 0.72) * 0.045 * this.shakeEnergy;
      this.globePivot.rotation.z = tilt;
      this.globePivot.rotation.x = sway;
      this.shakeEnergy = Math.max(0, this.shakeEnergy - dt * 0.62);
    } else {
      this.globePivot.rotation.z *= 0.88;
      this.globePivot.rotation.x *= 0.88;
    }

    // Fast orbit drag gesture -> automatic shake!
    const az = this.controls.getAzimuthalAngle();
    let dAz = az - this._lastAzimuth;
    if (dAz > Math.PI) dAz -= Math.PI * 2;
    if (dAz < -Math.PI) dAz += Math.PI * 2;
    this._lastAzimuth = az;
    const speed = Math.abs(dAz) / Math.max(dt, 0.016);
    this._dragVelocity = this._dragVelocity * 0.85 + speed * 0.15;
    if (this._dragVelocity > 3.6 && performance.now() - this._lastGestureShakeAt > 1800) {
      this._lastGestureShakeAt = performance.now();
      this.shake(0.95);
      if (this.callbacks.onGestureShake) {
        this.callbacks.onGestureShake(0.95);
      }
    }

    // Update shaders & world animations
    this.backdropUniforms.uTime.value = t;
    this.fresnelUniforms.uTime.value = t;
    this.fresnelUniforms.uShake.value = this.shakeEnergy;
    if (this.stardust) {
      this.stardust.rotation.y = t * 0.03;
    }
    if (this.currentWorld && this.currentWorld.update) {
      this.currentWorld.update(t, dt);
    }

    this._updateSnow(dt, t);
    this._updateSparks(dt);
    this._updateArcade(dt, t);
    this._updateUnwrap(dt);

    this.controls.update();

    if (this.useComposer && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
