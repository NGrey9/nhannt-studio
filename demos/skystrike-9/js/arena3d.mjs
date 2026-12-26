// SkyStrike 9 — Three.js 3D Esports Stadium Arena Renderer.
// Supports all 3 booth modes: Flick Grid 3D, Apex Execute Pit, and Plasma Surge Dodge + Attract Mode.
import * as THREE from '../vendor/three.module.min.js';
import { TARGET_TYPES } from '../engine/game_rules.mjs';

function makeArenaFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#060c18';
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine holographic grid
  ctx.strokeStyle = 'rgba(0, 174, 239, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  // Major stadium lanes
  ctx.strokeStyle = 'rgba(0, 174, 239, 0.34)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  // Concentric objective pit rings
  const rings = [
    { r: 120, color: 'rgba(0, 174, 239, 0.72)', w: 4 },
    { r: 215, color: 'rgba(127, 82, 255, 0.48)', w: 3 },
    { r: 340, color: 'rgba(0, 174, 239, 0.28)', w: 2.5 },
    { r: 460, color: 'rgba(254, 49, 93, 0.22)', w: 2 },
  ];
  for (const ring of rings) {
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.w;
    ctx.beginPath();
    ctx.arc(512, 512, ring.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function createArena3D(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a14);
  scene.fog = new THREE.FogExp2(0x050a14, 0.032);

  const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.1, 120);
  const camTarget = new THREE.Vector3(0, 2.2, -6);
  const camGoalPos = new THREE.Vector3(0, 2.55, 4.6);
  const camGoalLook = new THREE.Vector3(0, 2.2, -6.0);
  camera.position.copy(camGoalPos);
  camera.lookAt(camGoalLook);

  // Stadium lighting rig: Cloud9 sky-blue key + JetBrains violet/magenta rim accents
  scene.add(new THREE.HemisphereLight(0x6fd8ff, 0x0a1324, 0.8));
  const keyLight = new THREE.DirectionalLight(0x88e4ff, 1.5);
  keyLight.position.set(4, 14, 8);
  scene.add(keyLight);

  const leftPrism = new THREE.PointLight(0x7f52ff, 3.2, 34);
  leftPrism.position.set(-10, 6.5, -4);
  scene.add(leftPrism);

  const rightPrism = new THREE.PointLight(0xfe315d, 2.6, 32);
  rightPrism.position.set(10, 5.5, -5);
  scene.add(rightPrism);

  const centerBeacon = new THREE.PointLight(0x00aeef, 3.8, 28);
  centerBeacon.position.set(0, 3.5, -5.5);
  scene.add(centerBeacon);

  // Holographic Arena Floor
  const floorMat = new THREE.MeshStandardMaterial({
    map: makeArenaFloorTexture(),
    roughness: 0.32,
    metalness: 0.65,
    emissive: new THREE.Color(0x031828),
    emissiveIntensity: 0.85,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -5.5);
  scene.add(floor);

  // Stadium Light Arches & Boundary Pylons
  const archGroup = new THREE.Group();
  const archMat = new THREE.MeshStandardMaterial({
    color: 0x0d1b30,
    metalness: 0.82,
    roughness: 0.24,
    emissive: 0x004b75,
    emissiveIntensity: 0.45,
  });
  const glowStripMat = new THREE.MeshBasicMaterial({ color: 0x00aeef });
  const magentaStripMat = new THREE.MeshBasicMaterial({ color: 0xfe315d });
  const violetStripMat = new THREE.MeshBasicMaterial({ color: 0x7f52ff });

  for (const zPos of [-12.5, -6.5, -0.5]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.16, 12, 64, Math.PI), archMat);
    arch.position.set(0, 0, zPos);
    archGroup.add(arch);
    const strip = new THREE.Mesh(new THREE.TorusGeometry(9.02, 0.045, 8, 64, Math.PI), zPos === -6.5 ? violetStripMat : glowStripMat);
    strip.position.set(0, 0, zPos);
    archGroup.add(strip);
  }
  // Six Perimeter Pylons
  const pylonGeo = new THREE.BoxGeometry(0.45, 5.2, 0.45);
  const stripGeo = new THREE.BoxGeometry(0.12, 4.7, 0.5);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -11.5 + Math.floor(i / 2) * 4.5;
    const pylon = new THREE.Mesh(pylonGeo, archMat);
    pylon.position.set(side * 7.6, 2.6, z);
    archGroup.add(pylon);
    const neon = new THREE.Mesh(stripGeo, side < 0 ? glowStripMat : magentaStripMat);
    neon.position.set(side * 7.45, 2.6, z);
    archGroup.add(neon);
  }
  scene.add(archGroup);

  // Monumental Cloud9-inspired Geometric 3-Loop Sky-Crest Hologram hovering over backstage
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 5.3, -11.4);
  const crestMat = new THREE.MeshStandardMaterial({
    color: 0x00aeef,
    emissive: 0x0099dd,
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.5,
  });
  const loopOffsets = [
    [-0.95, -0.35, 0],
    [0.95, -0.35, 0],
    [0, 0.68, 0],
  ];
  for (const [lx, ly, lz] of loopOffsets) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.14, 16, 40), crestMat);
    loop.position.set(lx, ly, lz);
    crestGroup.add(loop);
  }
  const outerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.035, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0x7f52ff, transparent: true, opacity: 0.72 })
  );
  crestGroup.add(outerHalo);
  scene.add(crestGroup);

  // Ambient rising cyber-embers
  const sparkCount = 160;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkCol = new Float32Array(sparkCount * 3);
  const cBlue = new THREE.Color(0x00aeef);
  const cViolet = new THREE.Color(0x8e63ff);
  const cPink = new THREE.Color(0xfe315d);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.sin(i * 12.7) * 0.5 + ((i % 17) / 17 - 0.5)) * 16;
    sparkPos[i * 3 + 1] = (i % 19) * 0.42;
    sparkPos[i * 3 + 2] = -14 + (i % 23) * 0.54;
    const pick = i % 5 === 0 ? cPink : i % 3 === 0 ? cViolet : cBlue;
    sparkCol[i * 3] = pick.r;
    sparkCol[i * 3 + 1] = pick.g;
    sparkCol[i * 3 + 2] = pick.b;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, opacity: 0.52 })
  );
  scene.add(sparks);

  // ---- MODE 1: FLICK TARGETS GROUP ----
  const flickGroup = new THREE.Group();
  scene.add(flickGroup);
  const activeTargets = new Map();

  function buildTargetMesh(spec) {
    const group = new THREE.Group();
    const color = TARGET_TYPES[spec.typeId].color;
    let bodyGeo;
    if (spec.typeId === 'armor') bodyGeo = new THREE.OctahedronGeometry(spec.radius * 0.78, 0);
    else if (spec.typeId === 'strafe') bodyGeo = new THREE.ConeGeometry(spec.radius * 0.75, spec.radius * 1.65, 6);
    else if (spec.typeId === 'decoy') bodyGeo = new THREE.TetrahedronGeometry(spec.radius * 0.92, 0);
    else bodyGeo = new THREE.IcosahedronGeometry(spec.radius * 0.82, 1);

    const bodyMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: spec.typeId === 'decoy' ? 1.18 : 1.05,
      roughness: 0.14,
      metalness: 0.35,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    if (spec.typeId === 'strafe') body.rotation.z = Math.PI / 2;
    group.add(body);

    const coreSpark = new THREE.Mesh(
      new THREE.SphereGeometry(spec.radius * 0.32, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    group.add(coreSpark);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius * 1.15, 0.048, 10, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
    );
    group.add(ring);

    // Extra hexagonal wireframe shield shell for armored 2-tap prism
    let shield = null;
    if (spec.typeId === 'armor') {
      shield = new THREE.Mesh(
        new THREE.IcosahedronGeometry(spec.radius * 1.18, 0),
        new THREE.MeshBasicMaterial({ color: 0xfff0a8, wireframe: true, transparent: true, opacity: 0.85 })
      );
      group.add(shield);
    }

    // Invisible generous raycast hitbox sphere for snappy booth feel
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(spec.radius * 1.24, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.userData.targetId = spec.id;
    group.add(hitMesh);

    group.position.set(spec.x, spec.y, spec.z);
    group.scale.setScalar(0.01);
    return { group, body, ring, shield, hitMesh };
  }

  // ---- MODE 2: APEX TITAN BOSS GROUP ----
  const bossGroup = new THREE.Group();
  bossGroup.position.set(0, 2.55, -6.2);
  bossGroup.visible = false;
  scene.add(bossGroup);

  const bossCoreMat = new THREE.MeshStandardMaterial({
    color: 0x5ce1ff,
    emissive: 0x00c8ff,
    emissiveIntensity: 1.65,
    roughness: 0.12,
    metalness: 0.45,
  });
  const bossShellMat = new THREE.MeshStandardMaterial({
    color: 0x1e4478,
    emissive: 0x0b4b7a,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.72,
    flatShading: true,
  });
  const bossEdgeMat = new THREE.LineBasicMaterial({ color: 0x5ce1ff, transparent: true, opacity: 0.92 });
  const bossWingMat = new THREE.MeshStandardMaterial({
    color: 0x8c66ff,
    emissive: 0x6236e0,
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.55,
    flatShading: true,
  });

  const bossCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.18, 0), bossCoreMat);
  bossGroup.add(bossCore);

  const topConeGeo = new THREE.ConeGeometry(1.38, 1.95, 6);
  const bossShellTop = new THREE.Mesh(topConeGeo, bossShellMat);
  bossShellTop.position.y = 1.18;
  bossShellTop.add(new THREE.LineSegments(new THREE.EdgesGeometry(topConeGeo), bossEdgeMat));
  bossGroup.add(bossShellTop);

  const botConeGeo = new THREE.ConeGeometry(1.24, 1.72, 6);
  const bossShellBot = new THREE.Mesh(botConeGeo, bossShellMat);
  bossShellBot.rotation.x = Math.PI;
  bossShellBot.position.y = -1.12;
  bossShellBot.add(new THREE.LineSegments(new THREE.EdgesGeometry(botConeGeo), bossEdgeMat));
  bossGroup.add(bossShellBot);

  // Twin floating crystalline wing pauldrons
  const wingGeo = new THREE.OctahedronGeometry(0.68, 0);
  const bossLeftWing = new THREE.Mesh(wingGeo, bossWingMat);
  bossLeftWing.scale.set(0.65, 1.65, 0.55);
  bossLeftWing.position.set(-2.35, 0.2, 0.15);
  bossLeftWing.add(new THREE.LineSegments(new THREE.EdgesGeometry(wingGeo), bossEdgeMat));
  const bossRightWing = new THREE.Mesh(wingGeo, bossWingMat);
  bossRightWing.scale.set(0.65, 1.65, 0.55);
  bossRightWing.position.set(2.35, 0.2, 0.15);
  bossRightWing.add(new THREE.LineSegments(new THREE.EdgesGeometry(wingGeo), bossEdgeMat));
  bossGroup.add(bossLeftWing, bossRightWing);

  const bossRingA = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.065, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x5ce1ff, transparent: true, opacity: 0.92 })
  );
  const bossRingB = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.048, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0x9b6bff, transparent: true, opacity: 0.82 })
  );
  bossRingB.rotation.x = Math.PI / 3;
  bossGroup.add(bossRingA, bossRingB);

  const executeAura = new THREE.Mesh(
    new THREE.RingGeometry(2.35, 2.95, 64),
    new THREE.MeshBasicMaterial({ color: 0xffc845, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
  );
  executeAura.rotation.x = -Math.PI / 2;
  executeAura.position.y = -2.42;
  bossGroup.add(executeAura);

  // Execute Sky-Pillar Beam
  const executePillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 1.35, 16, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x58e4ff, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  executePillar.position.set(0, 7.5, -6.2);
  scene.add(executePillar);

  // ---- MODE 3 STAGE 2: PLASMA SURGE 3D GROUP ----
  const surgeGroup = new THREE.Group();
  surgeGroup.visible = false;
  scene.add(surgeGroup);

  // Player Sky-Dart interceptor
  const shipGroup = new THREE.Group();
  const shipBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.25, 4),
    new THREE.MeshStandardMaterial({ color: 0x00d8ff, emissive: 0x0099dd, emissiveIntensity: 1.0, metalness: 0.7, roughness: 0.2 })
  );
  shipBody.rotation.x = -Math.PI / 2;
  shipGroup.add(shipBody);
  const shipWing = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.08, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xe6f7ff, emissive: 0x7f52ff, emissiveIntensity: 0.65 })
  );
  shipWing.position.set(0, 0, 0.22);
  shipGroup.add(shipWing);
  const shipShield = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.035, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0x00aeef, transparent: true, opacity: 0.7 })
  );
  shipShield.rotation.x = Math.PI / 2;
  shipGroup.add(shipShield);
  shipGroup.position.set(0, 0.55, -5.5);
  surgeGroup.add(shipGroup);

  // Surge playfield border frame
  const surgeFrame = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.8, 0.08, -9.2),
      new THREE.Vector3(4.8, 0.08, -9.2),
      new THREE.Vector3(4.8, 0.08, -1.8),
      new THREE.Vector3(-4.8, 0.08, -1.8),
    ]),
    new THREE.LineBasicMaterial({ color: 0x00aeef })
  );
  surgeGroup.add(surgeFrame);

  const surgeOrbs = new Map();
  const surgeBeams = new Map();

  // ---- TRANSIENT VFX (lasers, burst shards, shockwaves, boss bolts) ----
  const vfxList = [];
  let shakeAmp = 0;
  let executeAlpha = 0;
  let executeColor = 0x58e4ff;
  let elapsed = 0;
  let viewMode = 'attract';

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function spawnBurst(pos, colorHex, count = 14) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.34, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    ring.position.copy(pos);
    ring.lookAt(camera.position);
    scene.add(ring);
    vfxList.push({ kind: 'ring', mesh: ring, age: 0, maxAge: 0.32 });

    const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        shardGeo,
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
      );
      m.position.copy(pos);
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
      const spd = 2.6 + (i % 4) * 1.1;
      const vel = new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd * 0.8 + 0.9, (i % 2 ? 1 : -1) * 1.4);
      scene.add(m);
      vfxList.push({ kind: 'shard', mesh: m, vel, age: 0, maxAge: 0.42 });
    }
  }

  function spawnLaser(toPos, colorHex = 0x00e5ff) {
    const from = new THREE.Vector3(0, 0.65, 3.6);
    const geom = new THREE.BufferGeometry().setFromPoints([from, toPos]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const line = new THREE.Line(geom, mat);
    scene.add(line);
    vfxList.push({ kind: 'laser', mesh: line, age: 0, maxAge: 0.14 });
  }

  function spawnBossBolt(isBurst = false) {
    const angle = Math.random() * Math.PI * 2;
    const from = new THREE.Vector3(Math.cos(angle) * 6.8, 1.2 + Math.random() * 2.5, -6.2 + Math.sin(angle) * 4.5);
    const to = new THREE.Vector3(0, 2.35, -6.2);
    const color = isBurst ? 0xfe315d : 0x7f52ff;
    const bolt = new THREE.Mesh(
      new THREE.SphereGeometry(isBurst ? 0.22 : 0.13, 8, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
    );
    bolt.position.copy(from);
    scene.add(bolt);
    vfxList.push({ kind: 'bolt', mesh: bolt, from, to, age: 0, maxAge: isBurst ? 0.28 : 0.22 });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(300, parent.clientWidth);
    const h = Math.max(240, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();

  return {
    resize,
    setViewMode(mode) {
      viewMode = mode;
      flickGroup.visible = mode === 'flick' || mode === 'attract';
      bossGroup.visible = mode === 'execute';
      surgeGroup.visible = mode === 'surge';
      if (mode === 'execute') {
        camGoalPos.set(0, 3.1, 2.4);
        camGoalLook.set(0, 2.35, -6.2);
      } else if (mode === 'surge') {
        camGoalPos.set(0, 10.6, 2.6);
        camGoalLook.set(0, 0.3, -5.6);
      } else if (mode === 'flick') {
        camGoalPos.set(0, 2.5, 4.4);
        camGoalLook.set(0, 2.35, -6.2);
      } else {
        camGoalPos.set(0, 3.2, 5.2);
        camGoalLook.set(0, 2.5, -7.2);
      }
    },
    syncFlickTargets(targets) {
      const keep = new Set(targets.map((t) => t.id));
      for (const [id, entry] of activeTargets.entries()) {
        if (!keep.has(id)) {
          flickGroup.remove(entry.group);
          activeTargets.delete(id);
        }
      }
      for (const t of targets) {
        let entry = activeTargets.get(t.id);
        if (!entry) {
          entry = buildTargetMesh(t);
          flickGroup.add(entry.group);
          activeTargets.set(t.id, entry);
        }
        entry.group.position.set(t.x, t.y, t.z);
        if (entry.shield) entry.shield.visible = t.hp > 1;
        const pop = Math.min(1, t.ageSec * 8.5);
        const fade = t.remainingSec < 0.25 ? Math.max(0.15, t.remainingSec / 0.25) : 1;
        entry.group.scale.setScalar(pop * fade);
      }
    },
    raycastFlick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hitMeshes = [];
      for (const entry of activeTargets.values()) hitMeshes.push(entry.hitMesh);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        return { targetId: hits[0].object.userData.targetId, point: pt };
      }
      const missPt = new THREE.Vector3();
      raycaster.ray.at(10, missPt);
      return { targetId: null, point: missPt };
    },
    screenToSurgeWorld(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);
      const out = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, out);
      return {
        x: Math.max(-4.3, Math.min(4.3, out.x)),
        z: Math.max(-8.7, Math.min(-2.3, out.z)),
      };
    },
    fireLaserAt(pt, colorHex = 0x00e5ff, burst = false) {
      spawnLaser(pt, colorHex);
      if (burst) {
        spawnBurst(pt, colorHex, 14);
        shakeAmp = Math.min(0.22, shakeAmp + 0.09);
      }
    },
    updateBoss(hpRatio, inExecuteZone, pulseBurst = false) {
      const clamped = Math.max(0, Math.min(1, hpRatio));
      bossGroup.scale.setScalar(0.88 + 0.18 * clamped);
      if (inExecuteZone) {
        bossCoreMat.color.setHex(0xffffff);
        bossCoreMat.emissive.setHex(0xffc845);
        bossCoreMat.emissiveIntensity = 2.6;
        bossEdgeMat.color.setHex(0xffdf7a);
        bossWingMat.emissive.setHex(0xffa800);
        executeAura.material.opacity = 0.78 + 0.2 * Math.sin(elapsed * 18);
        executeAura.material.color.setHex(0xffc845);
        centerBeacon.color.setHex(0xffc845);
      } else {
        bossCoreMat.color.setHex(0x5ce1ff);
        bossCoreMat.emissive.setHex(0x00c8ff);
        bossCoreMat.emissiveIntensity = 1.65;
        bossEdgeMat.color.setHex(0x5ce1ff);
        bossWingMat.emissive.setHex(0x6236e0);
        executeAura.material.opacity = 0.28;
        executeAura.material.color.setHex(0x00aeef);
        centerBeacon.color.setHex(0x00aeef);
      }
      if (pulseBurst) {
        spawnBossBolt(true);
        shakeAmp = Math.min(0.18, shakeAmp + 0.06);
      } else if (Math.random() < 0.18) {
        spawnBossBolt(false);
      }
    },
    triggerExecuteBeam(success) {
      executeColor = success ? 0x58e4ff : 0xfe315d;
      executePillar.material.color.setHex(executeColor);
      executeAlpha = 0.95;
      shakeAmp = 0.28;
      spawnBurst(new THREE.Vector3(0, 2.55, -6.2), executeColor, 22);
    },
    syncSurge(shipPos, orbs, beams, shieldFlash = false) {
      shipGroup.position.set(shipPos.x, 0.55, shipPos.z);
      shipShield.material.color.setHex(shieldFlash ? 0xfe315d : 0x00aeef);
      shipShield.scale.setScalar(shieldFlash ? 1.25 : 1.0);

      const orbKeep = new Set(orbs.map((o) => o.id));
      for (const [id, mesh] of surgeOrbs.entries()) {
        if (!orbKeep.has(id)) {
          surgeGroup.remove(mesh);
          surgeOrbs.delete(id);
        }
      }
      for (const o of orbs) {
        let mesh = surgeOrbs.get(o.id);
        if (!mesh) {
          mesh = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.42, 0),
            new THREE.MeshStandardMaterial({ color: 0x58e4ff, emissive: 0x00aeef, emissiveIntensity: 1.3 })
          );
          surgeGroup.add(mesh);
          surgeOrbs.set(o.id, mesh);
        }
        mesh.position.set(o.x, 0.62 + Math.sin(elapsed * 5 + o.id) * 0.14, o.z);
        mesh.rotation.y += 0.06;
      }

      const beamKeep = new Set(beams.map((b) => b.id));
      for (const [id, mesh] of surgeBeams.entries()) {
        if (!beamKeep.has(id)) {
          surgeGroup.remove(mesh);
          surgeBeams.delete(id);
        }
      }
      for (const b of beams) {
        let mesh = surgeBeams.get(b.id);
        if (!mesh) {
          const geo = b.axis === 'x' ? new THREE.BoxGeometry(9.6, 0.24, b.width) : new THREE.BoxGeometry(b.width, 0.24, 7.4);
          mesh = new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({ color: 0xfe315d, transparent: true, opacity: 0.22 })
          );
          surgeGroup.add(mesh);
          surgeBeams.set(b.id, mesh);
        }
        if (b.axis === 'x') mesh.position.set(0, 0.28, b.pos);
        else mesh.position.set(b.pos, 0.28, -5.5);
        mesh.material.color.setHex(b.active ? 0xfe315d : 0xffb347);
        mesh.material.opacity = b.active ? 0.86 : 0.22 + 0.12 * Math.sin(elapsed * 22);
      }
    },
    burstAt(x, y, z, colorHex = 0x58e4ff) {
      spawnBurst(new THREE.Vector3(x, y, z), colorHex, 12);
    },
    render(dtRaw) {
      const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
      elapsed += dt;

      // Smooth camera transition + subtle attract sway + portrait framing lift
      const isPortrait = camera.aspect < 0.92;
      const desired = camGoalPos.clone();
      const desiredLook = camGoalLook.clone();
      if (viewMode === 'attract') {
        if (isPortrait) {
          desired.set(0, 2.55, 7.6);
          desiredLook.set(0, 1.45, -7.2);
          desired.x += Math.sin(elapsed * 0.45) * 0.55;
        } else {
          desired.x += Math.sin(elapsed * 0.45) * 1.45;
          desired.y += Math.cos(elapsed * 0.35) * 0.28;
        }
      }
      camera.position.lerp(desired, Math.min(1, dt * 4.5));
      camTarget.lerp(desiredLook, Math.min(1, dt * 5.0));

      if (shakeAmp > 0.002) {
        camera.position.x += (Math.sin(elapsed * 95) * shakeAmp) * 0.45;
        camera.position.y += (Math.cos(elapsed * 110) * shakeAmp) * 0.45;
        shakeAmp = Math.max(0, shakeAmp - dt * 1.45);
      }
      camera.lookAt(camTarget);

      // Animate stadium hologram crest & embers
      crestGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.22;
      outerHalo.rotation.z += dt * 0.4;

      const posAttr = sparkGeo.attributes.position;
      for (let i = 0; i < sparkCount; i++) {
        let y = posAttr.getY(i) + dt * (0.45 + (i % 5) * 0.14);
        if (y > 8.5) y = 0.1;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      // Animate Flick target meshes
      for (const entry of activeTargets.values()) {
        entry.body.rotation.y += dt * 1.8;
        entry.body.rotation.x += dt * 0.9;
        entry.ring.rotation.z -= dt * 2.2;
        if (entry.shield) entry.shield.rotation.y -= dt * 1.5;
      }

      // Animate Apex Titan boss
      if (bossGroup.visible) {
        bossCore.rotation.y += dt * 1.6;
        bossCore.rotation.x += dt * 0.7;
        bossShellTop.rotation.y -= dt * 0.65;
        bossShellBot.rotation.y += dt * 0.65;
        bossLeftWing.position.y = 0.2 + Math.sin(elapsed * 3.1) * 0.24;
        bossRightWing.position.y = 0.2 + Math.cos(elapsed * 3.1) * 0.24;
        bossLeftWing.rotation.y += dt * 1.1;
        bossRightWing.rotation.y -= dt * 1.1;
        bossRingA.rotation.z += dt * 1.3;
        bossRingA.rotation.x = Math.sin(elapsed * 1.1) * 0.4;
        bossRingB.rotation.y -= dt * 1.05;
        bossGroup.position.y = 2.55 + Math.sin(elapsed * 2.6) * 0.18;
      }

      // Fade Execute sky pillar
      if (executeAlpha > 0.005) {
        executeAlpha = Math.max(0, executeAlpha - dt * 2.4);
        executePillar.material.opacity = executeAlpha;
        executePillar.scale.set(1 + (1 - executeAlpha) * 0.7, 1, 1 + (1 - executeAlpha) * 0.7);
      } else {
        executePillar.material.opacity = 0;
      }

      // Advance VFX
      for (let i = vfxList.length - 1; i >= 0; i--) {
        const fx = vfxList[i];
        fx.age += dt;
        const p = fx.age / fx.maxAge;
        if (p >= 1) {
          scene.remove(fx.mesh);
          vfxList.splice(i, 1);
          continue;
        }
        if (fx.kind === 'ring') {
          fx.mesh.scale.setScalar(1 + p * 3.8);
          fx.mesh.material.opacity = 1 - p;
        } else if (fx.kind === 'shard') {
          fx.mesh.position.addScaledVector(fx.vel, dt);
          fx.vel.y -= 6.5 * dt;
          fx.mesh.rotation.x += dt * 9;
          fx.mesh.rotation.y += dt * 7;
          fx.mesh.material.opacity = 1 - p;
        } else if (fx.kind === 'laser') {
          fx.mesh.material.opacity = 1 - p;
        } else if (fx.kind === 'bolt') {
          fx.mesh.position.lerpVectors(fx.from, fx.to, p);
          fx.mesh.material.opacity = 1 - p * 0.4;
        }
      }

      renderer.render(scene, camera);
    },
  };
}
