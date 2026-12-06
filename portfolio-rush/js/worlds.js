import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

// ============================================================================
// NHANNT STUDIO — 4 BESPOKE CLIENT-PRODUCT 3D WORLDS (THREE.JS r170)
// Every world is product-accurate, industry-themed, explodable, and finish-swappable
// ============================================================================

function makeGearGeometry(teeth, outerR, innerR, holeR, depth) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * innerR, p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  if (holeR > 0.01) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  // Skeletonize large gears with 5 cutout spokes
  if (innerR > 0.38) {
    const spokes = 5;
    const rIn = Math.max(holeR + 0.08, innerR * 0.34);
    const rOut = innerR * 0.80;
    for (let s = 0; s < spokes; s++) {
      const sa0 = (s / spokes) * Math.PI * 2 + 0.14;
      const sa1 = ((s + 1) / spokes) * Math.PI * 2 - 0.14;
      const cut = new THREE.Path();
      cut.absarc(0, 0, rOut, sa0, sa1, false);
      cut.absarc(0, 0, rIn, sa1, sa0, true);
      cut.closePath();
      shape.holes.push(cut);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

function makePetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.45);
  shape.bezierCurveTo(0.28, -0.22, 0.34, 0.22, 0, 0.52);
  shape.bezierCurveTo(-0.34, 0.22, -0.28, -0.22, 0, -0.45);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.center();
  // Gentle organic cup curvature
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + (x * x) * 0.55 - (y * y) * 0.18);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeGuideAxis(height, colorHex) {
  const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, height, 0)];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineDashedMaterial({
    color: colorHex,
    dashSize: 0.09,
    gapSize: 0.06,
    transparent: true,
    opacity: 0,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

// ============================================================================
// WORLD 01: AURELIA BOTANICA — LUXURY DTC SKINCARE APOTHECARY SERUM
// Theme: Deep Forest Botanical Emerald, Warm Honey Amber Glass & Champagne Gold
// ============================================================================
export function buildBotanicalWorld(textures) {
  const root = new THREE.Group();
  root.position.set(0, -0.35, 0);

  const finishes = [
    {
      name: 'Amber Neroli',
      swatch: '#C98A3A',
      glassColor: 0x8f4e16,
      glassAttenuation: 0xd98a2b,
      liquidA: '#C77A1C',
      liquidB: '#F8D488',
      metal: 0xdfb871,
      petal: 0xf7d89c,
    },
    {
      name: 'Emerald Vetiver',
      swatch: '#1F6E4F',
      glassColor: 0x0f4c36,
      glassAttenuation: 0x268560,
      liquidA: '#1A6B4C',
      liquidB: '#95E3BD',
      metal: 0xe6c786,
      petal: 0x9de6c4,
    },
    {
      name: 'Rose Quartz',
      swatch: '#C97B84',
      glassColor: 0x994a59,
      glassAttenuation: 0xe08998,
      liquidA: '#B85A6B',
      liquidB: '#FAD2D9',
      metal: 0xe8b4a0,
      petal: 0xf7c5ce,
    },
  ];

  // --- Fluted Roman Travertine Plinth ---
  const plinthGroup = new THREE.Group();
  root.add(plinthGroup);

  const travertineMat = new THREE.MeshStandardMaterial({
    map: textures.travertine,
    bumpMap: textures.travertine,
    bumpScale: 0.018,
    roughness: 0.78,
    metalness: 0.04,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: finishes[0].metal,
    metalness: 0.94,
    roughness: 0.22,
    bumpMap: textures.brushedMetal,
    bumpScale: 0.006,
    envMapIntensity: 1.5,
  });

  const plinthBase = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.84, 0.34, 64), travertineMat);
  plinthBase.position.y = -1.62;
  plinthBase.receiveShadow = true;
  plinthGroup.add(plinthBase);

  // Brass inlay ring around plinth edge
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.73, 0.018, 12, 72), brassMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = -1.45;
  plinthGroup.add(plinthTrim);

  // 36 architectural fluted stone columns around plinth perimeter
  const fluteGeo = new THREE.CylinderGeometry(0.055, 0.058, 0.31, 10);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const f = new THREE.Mesh(fluteGeo, travertineMat);
    f.position.set(Math.cos(a) * 1.74, -1.62, Math.sin(a) * 1.74);
    plinthGroup.add(f);
  }

  // Contact shadow disc on plinth top
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.MeshBasicMaterial({ map: textures.floorShadow, transparent: true, opacity: 0.72, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = -1.446;
  plinthGroup.add(contactShadow);

  // --- Bottle Body Group ---
  const bottleGroup = new THREE.Group();
  root.add(bottleGroup);

  // Heavy apothecary glass profile via LatheGeometry
  const bottlePts = [
    new THREE.Vector2(0.0, -1.44),
    new THREE.Vector2(0.84, -1.44),
    new THREE.Vector2(0.95, -1.38),
    new THREE.Vector2(0.98, -1.26),
    new THREE.Vector2(0.98, 0.42),
    new THREE.Vector2(0.94, 0.64),
    new THREE.Vector2(0.76, 0.84),
    new THREE.Vector2(0.45, 0.96),
    new THREE.Vector2(0.39, 1.04),
    new THREE.Vector2(0.39, 1.30),
    new THREE.Vector2(0.43, 1.33),
    new THREE.Vector2(0.43, 1.37),
    new THREE.Vector2(0.33, 1.37),
    new THREE.Vector2(0.32, 1.02),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 72);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: finishes[0].glassColor,
    metalness: 0.04,
    roughness: 0.07,
    transmission: 0.76,
    thickness: 1.35,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    attenuationColor: new THREE.Color(finishes[0].glassAttenuation),
    attenuationDistance: 1.8,
    envMapIntensity: 1.65,
  });
  const bottleMesh = new THREE.Mesh(bottleGeo, glassMat);
  bottleMesh.castShadow = true;
  bottleGroup.add(bottleMesh);

  // 24 vertical sculptural glass flutes around lower base skirt
  const lowerFluteGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.36, 10);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const fl = new THREE.Mesh(lowerFluteGeo, glassMat);
    fl.position.set(Math.cos(a) * 0.968, -1.16, Math.sin(a) * 0.968);
    bottleGroup.add(fl);
  }

  // Thick optical solid glass base lens
  const baseLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.82, 0.22, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0xffd79c,
      transmission: 0.88,
      roughness: 0.05,
      ior: 1.54,
      thickness: 0.9,
      envMapIntensity: 1.7,
    })
  );
  baseLens.position.y = -1.32;
  bottleGroup.add(baseLens);

  // --- Inner Glowing Botanical Serum Liquid with Animated GLSL Meniscus ---
  const liquidUniforms = {
    uTime: { value: 0 },
    uColA: { value: new THREE.Color(finishes[0].liquidA) },
    uColB: { value: new THREE.Color(finishes[0].liquidB) },
  };
  const liquidGeo = new THREE.CylinderGeometry(0.84, 0.84, 1.58, 56, 20);
  const liquidMat = new THREE.ShaderMaterial({
    uniforms: liquidUniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNorm;
      varying vec3 vPos;
      varying float vTop;
      void main() {
        vec3 p = position;
        float topMask = smoothstep(0.68, 0.79, p.y);
        float wave = (sin(p.x * 4.5 + uTime * 2.1) * cos(p.z * 4.5 - uTime * 1.7)) * 0.028 * topMask;
        p.y += wave;
        vTop = topMask;
        vPos = (modelMatrix * vec4(p, 1.0)).xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColA;
      uniform vec3 uColB;
      varying vec3 vNorm;
      varying vec3 vPos;
      varying float vTop;
      void main() {
        vec3 N = normalize(vNorm);
        vec3 V = normalize(cameraPosition - vPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);
        float shimmer = 0.5 + 0.5 * sin(vPos.y * 5.0 - uTime * 1.6);
        vec3 col = mix(uColA, uColB, fresnel * 0.82 + vTop * 0.35 + shimmer * 0.14);
        col += vec3(1.0, 0.92, 0.72) * pow(fresnel, 3.8) * 0.55;
        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = -0.36;
  bottleGroup.add(liquidMesh);

  // 26 rising golden botanical micro-bubbles inside serum
  const bubbles = [];
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xdfb871,
    emissiveIntensity: 0.9,
    metalness: 0.2,
    roughness: 0.1,
  });
  const bubbleGeo = new THREE.SphereGeometry(0.026, 10, 10);
  for (let i = 0; i < 26; i++) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const r = 0.18 + Math.random() * 0.56;
    const ang = Math.random() * Math.PI * 2;
    const s = 0.45 + Math.random() * 1.15;
    b.scale.setScalar(s);
    b.userData = { r, ang, speed: 0.16 + Math.random() * 0.24, y0: -1.05 + Math.random() * 1.4 };
    b.position.set(Math.cos(ang) * r, b.userData.y0, Math.sin(ang) * r);
    bottleGroup.add(b);
    bubbles.push(b);
  }

  // --- Curved Woven Cotton Luxury Wrap Label ---
  const labelGeo = new THREE.CylinderGeometry(0.992, 0.992, 1.24, 64, 1, true, -Math.PI * 0.78, Math.PI * 1.56);
  const labelMat = new THREE.MeshStandardMaterial({
    map: textures.botanicalLabel,
    bumpMap: textures.botanicalBump,
    bumpScale: 0.008,
    roughness: 0.76,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.34;
  labelMesh.rotation.y = Math.PI * 0.0; // Front centered toward +Z
  bottleGroup.add(labelMesh);

  // Thin gold foil top & bottom trim bands on label
  const labelBandGeo = new THREE.TorusGeometry(0.994, 0.008, 8, 64);
  const bandTop = new THREE.Mesh(labelBandGeo, brassMat);
  bandTop.rotation.x = Math.PI / 2;
  bandTop.position.y = 0.28;
  bottleGroup.add(bandTop);
  const bandBot = bandTop.clone();
  bandBot.position.y = -0.96;
  bottleGroup.add(bandBot);

  // --- Explodable Dropper Assembly Group ---
  const dropperGroup = new THREE.Group();
  root.add(dropperGroup);

  // Brushed brass stepped collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.465, 0.44, 48), brassMat);
  collar.position.y = 1.24;
  dropperGroup.add(collar);

  // 48 precision knurled brass flutes around collar
  const knurlGeo = new THREE.BoxGeometry(0.018, 0.34, 0.025);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const k = new THREE.Mesh(knurlGeo, brassMat);
    k.position.set(Math.cos(a) * 0.464, 1.24, Math.sin(a) * 0.464);
    k.rotation.y = -a;
    dropperGroup.add(k);
  }

  // Stepped bevel ring above collar
  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.14, 48), brassMat);
  collarRing.position.y = 1.52;
  dropperGroup.add(collarRing);

  // Sculpted matte-obsidian silicone dropper bulb
  const bulbPts = [
    new THREE.Vector2(0.32, 1.56),
    new THREE.Vector2(0.31, 1.72),
    new THREE.Vector2(0.28, 2.02),
    new THREE.Vector2(0.24, 2.26),
    new THREE.Vector2(0.14, 2.38),
    new THREE.Vector2(0.0, 2.41),
  ];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0x161918,
    roughness: 0.62,
    metalness: 0.08,
  });
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 48), bulbMat);
  dropperGroup.add(bulb);

  // Internal glass capillary pipette tube descending inside serum
  const pipetteMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 0.92,
    roughness: 0.04,
    ior: 1.5,
    thickness: 0.18,
    transparent: true,
    opacity: 0.9,
  });
  const pipetteTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 2.08, 24, 1, true), pipetteMat);
  pipetteTube.position.y = 0.02;
  dropperGroup.add(pipetteTube);

  const pipetteTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 24), pipetteMat);
  pipetteTip.rotation.x = Math.PI;
  pipetteTip.position.y = -1.12;
  dropperGroup.add(pipetteTip);

  // Golden suspended droplet hanging at pipette tip
  const dropletMat = new THREE.MeshStandardMaterial({
    color: 0xf7d68a,
    emissive: 0xd99b38,
    emissiveIntensity: 1.35,
    roughness: 0.12,
    metalness: 0.15,
  });
  const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.062, 20, 20), dropletMat);
  droplet.scale.set(0.85, 1.25, 0.85);
  droplet.position.y = -1.28;
  dropperGroup.add(droplet);

  // Dashed assembly guide line (appears when exploded)
  const guideLine = makeGuideAxis(3.2, 0xdfb871);
  guideLine.position.y = -0.3;
  root.add(guideLine);

  // --- Sculpted Floating Botanical Translucent Petals & Golden Pollen ---
  const petalGeo = makePetalGeometry();
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: finishes[0].petal,
    roughness: 0.18,
    metalness: 0.15,
    transmission: 0.45,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  const petals = [];
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const rad = 1.62 + (i % 3) * 0.36;
    const y = -0.9 + (i / 7) * 2.55;
    p.scale.setScalar(0.55 + (i % 3) * 0.22);
    p.userData = { a, rad, y, phase: i * 0.9, rx: (Math.random() - 0.5) * 0.8 };
    p.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    p.rotation.set(0.4 + i * 0.3, a + 0.6, 0.25);
    root.add(p);
    petals.push(p);
  }

  // Rising golden botanical pollen motes
  const pCount = 90;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 1.1 + Math.random() * 2.5;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = -1.6 + Math.random() * 4.4;
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const pollenGeo = new THREE.BufferGeometry();
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pollenMat = new THREE.PointsMaterial({
    map: textures.softParticle,
    color: 0xf7dca0,
    size: 0.14,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  root.add(pollen);

  let explodeTarget = 0;
  let explodeCur = 0;
  let altLight = false;

  return {
    id: 1,
    group: root,
    finishes,
    altLabel: 'Golden Hour',
    cameraGoal: { dist: 10.6, phi: Math.PI * 0.45, theta: 0.24, targetY: -0.10 },
    theme: {
      bgHex: '#071712',
      bgLightHex: '#0F2920',
      accentHex: '#DFB871',
      accent2Hex: '#52B788',
      keyColor: 0xffe8bd,
      rimColor: 0x45b884,
      fillColor: 0xdfb871,
      skyA: '#C78E38',
      skyB: '#18543D',
      pillLabel: 'BOTANICAL EMERALD · AMBER GLASS',
      kicker: '01 · LUXURY DTC & SKINCARE 3D PACKAGING',
      headline: 'Turn flat product pages into <em>tactile 3D rituals</em>.',
      sub: 'Fluted refractive apothecary glass, live GLSL botanical serum physics, woven cotton-paper PBR labels, and interactive assembly controls — engineered to elevate luxury DTC AOV and add-to-cart rates.',
      stats: ['24 Fluted Glass Ribs', 'GLSL Serum Physics', '3 Fragrance Finishes', 'Interactive Dropper'],
    },
    setExplode(v) { explodeTarget = v; },
    setFinish(idx) {
      const f = finishes[idx] || finishes[0];
      glassMat.color.setHex(f.glassColor);
      glassMat.attenuationColor.setHex(f.glassAttenuation);
      liquidUniforms.uColA.value.set(f.liquidA);
      liquidUniforms.uColB.value.set(f.liquidB);
      brassMat.color.setHex(f.metal);
      petalMat.color.setHex(f.petal);
    },
    setAltMode(on) {
      altLight = on;
      dropletMat.emissiveIntensity = on ? 2.4 : 1.35;
      pollenMat.opacity = on ? 0.95 : 0.72;
    },
    update(t, dt) {
      explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 6.5);
      liquidUniforms.uTime.value = t;

      // Explode kinematics: dropper rises cleanly, label separates gently, petals expand
      dropperGroup.position.y = explodeCur * 1.55;
      bottleGroup.position.y = explodeCur * 0.18;
      labelMesh.scale.set(1 + explodeCur * 0.08, 1, 1 + explodeCur * 0.08);
      bandTop.scale.setScalar(1 + explodeCur * 0.08);
      bandBot.scale.setScalar(1 + explodeCur * 0.08);
      plinthGroup.position.y = -explodeCur * 0.28;
      guideLine.material.opacity = explodeCur * 0.65;

      // Subtle droplet breathing
      droplet.position.y = -1.28 - Math.sin(t * 2.2) * 0.035;

      // Rising bubbles inside elixir
      for (const b of bubbles) {
        b.position.y += b.userData.speed * dt;
        if (b.position.y > 0.36) b.position.y = -1.08;
        b.position.x = Math.cos(b.userData.ang + t * 0.35) * b.userData.r;
        b.position.z = Math.sin(b.userData.ang + t * 0.35) * b.userData.r;
      }

      // Orbiting refractive botanical petals
      for (const p of petals) {
        const a = p.userData.a + t * 0.18;
        const r = p.userData.rad + explodeCur * 0.78;
        p.position.set(
          Math.cos(a) * r,
          p.userData.y + Math.sin(t * 0.9 + p.userData.phase) * 0.14,
          Math.sin(a) * r
        );
        p.rotation.y = a + Math.sin(t * 0.6 + p.userData.phase) * 0.3;
        p.rotation.z = 0.25 + Math.cos(t * 0.7 + p.userData.phase) * 0.18;
      }

      // Pollen float
      const arr = pollenGeo.attributes.position.array;
      for (let i = 0; i < pCount; i++) {
        arr[i * 3 + 1] += dt * (altLight ? 0.24 : 0.12);
        if (arr[i * 3 + 1] > 2.8) arr[i * 3 + 1] = -1.6;
      }
      pollenGeo.attributes.position.needsUpdate = true;
    },
  };
}

// ============================================================================
// WORLD 02: CHRONOS ATELIER — HAUTE HOROLOGY MECHANICAL TOURBILLON CALIBRE
// Theme: Rich Espresso Obsidian, 18K Rose Gold, Blued Steel & Ruby Jewels
// ============================================================================
export function buildHorologyWorld(textures) {
  const root = new THREE.Group();
  root.rotation.x = -0.14;

  const finishes = [
    { name: '18K Rose Gold', swatch: '#E5A982', caseCol: 0xe3a27a, gearCol: 0xf2c97d, accentCol: 0x3b82f6 },
    { name: 'Grade-5 Titanium', swatch: '#B8C4D0', caseCol: 0xb4bec8, gearCol: 0xdfb871, accentCol: 0x38bdf8 },
    { name: 'Midnight Ceramic', swatch: '#283040', caseCol: 0x1e2533, gearCol: 0xe5a982, accentCol: 0x60a5fa },
  ];

  const caseMat = new THREE.MeshStandardMaterial({
    color: finishes[0].caseCol,
    metalness: 0.96,
    roughness: 0.18,
    bumpMap: textures.brushedMetal,
    bumpScale: 0.005,
    envMapIntensity: 1.75,
  });

  const goldGearMat = new THREE.MeshStandardMaterial({
    color: finishes[0].gearCol,
    metalness: 0.95,
    roughness: 0.20,
    envMapIntensity: 1.65,
  });

  const rhodiumMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b2,
    metalness: 0.92,
    roughness: 0.26,
    bumpMap: textures.brushedMetal,
    bumpScale: 0.008,
    envMapIntensity: 1.5,
  });

  const darkPlateMat = new THREE.MeshStandardMaterial({
    color: 0x191d24,
    metalness: 0.84,
    roughness: 0.34,
    envMapIntensity: 1.3,
  });

  const bluedSteelMat = new THREE.MeshStandardMaterial({
    color: finishes[0].accentCol,
    metalness: 0.94,
    roughness: 0.16,
    emissive: 0x143366,
    emissiveIntensity: 0.45,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.9,
    metalness: 0.1,
    roughness: 0.06,
    transmission: 0.55,
    ior: 1.77,
    clearcoat: 1.0,
  });

  const lumeMat = new THREE.MeshStandardMaterial({
    color: 0xf4faff,
    emissive: 0x93d5ff,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  // Layered Z-axis groups for true Swiss watchmaking exploded view!
  const layerCaseback = new THREE.Group();
  const layerMidCase = new THREE.Group();
  const layerBridges = new THREE.Group();
  const layerGearTrain = new THREE.Group();
  const layerBezelDial = new THREE.Group();
  const layerHands = new THREE.Group();
  const layerCrystal = new THREE.Group();

  root.add(layerCaseback, layerMidCase, layerBridges, layerGearTrain, layerBezelDial, layerHands, layerCrystal);

  // 1. Exhibition Caseback (Z = -0.32)
  const backRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.11, 20, 72), caseMat);
  backRing.position.z = -0.30;
  layerCaseback.add(backRing);
  const backGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.66, 1.66, 0.04, 64),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, ior: 1.77, transparent: true, opacity: 0.55 })
  );
  backGlass.rotation.x = Math.PI / 2;
  backGlass.position.z = -0.32;
  layerCaseback.add(backGlass);

  // 2. Sculpted Mid-Case + 4 Curved Lugs + Knurled Winding Crown
  const caseBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.84, 0.56, 72, 1, true), caseMat);
  caseBarrel.rotation.x = Math.PI / 2;
  layerMidCase.add(caseBarrel);

  // 4 sculpted lugs
  const lugGeo = new RoundedBoxGeometry(0.36, 0.72, 0.42, 4, 0.07);
  const lugCoords = [
    [-0.96, 1.98, 0.18],
    [0.96, 1.98, -0.18],
    [-0.96, -1.98, -0.18],
    [0.96, -1.98, 0.18],
  ];
  for (const [lx, ly, rz] of lugCoords) {
    const lug = new THREE.Mesh(lugGeo, caseMat);
    lug.position.set(lx, ly, -0.04);
    lug.rotation.z = rz;
    layerMidCase.add(lug);
  }
  // Spring bars between lugs
  const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.62, 16);
  barGeo.rotateZ(Math.PI / 2);
  const barTop = new THREE.Mesh(barGeo, rhodiumMat);
  barTop.position.set(0, 2.22, -0.08);
  const barBot = barTop.clone();
  barBot.position.y = -2.22;
  layerMidCase.add(barTop, barBot);

  // Fluted winding crown + crown guards at 3 o'clock
  const crownGroup = new THREE.Group();
  crownGroup.position.set(2.04, 0, 0);
  const crownCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.30, 32), caseMat);
  crownCore.rotation.z = Math.PI / 2;
  crownGroup.add(crownCore);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.03), caseMat);
    tooth.position.set(0.02, Math.cos(a) * 0.245, Math.sin(a) * 0.245);
    tooth.rotation.x = -a;
    crownGroup.add(tooth);
  }
  const crownCabochon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), bluedSteelMat);
  crownCabochon.scale.set(0.45, 1, 1);
  crownCabochon.position.x = 0.16;
  crownGroup.add(crownCabochon);
  layerMidCase.add(crownGroup);

  // 3. Skeletonized Mainplate Bridges + Blued Screws + Rubies
  const outerPlate = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.16, 16, 72), darkPlateMat);
  outerPlate.position.z = -0.14;
  layerBridges.add(outerPlate);

  // Sculptural Y-shaped brushed rhodium bridges
  const bridgeAngles = [0.55, 2.55, 4.71];
  for (const ba of bridgeAngles) {
    const br = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.26, 0.09, 3, 0.03), rhodiumMat);
    br.position.set(Math.cos(ba) * 0.72, Math.sin(ba) * 0.72, -0.10);
    br.rotation.z = ba;
    layerBridges.add(br);

    // Blued steel screw on each bridge end
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), bluedSteelMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(Math.cos(ba) * 1.28, Math.sin(ba) * 1.28, -0.04);
    layerBridges.add(screw);
  }

  // 4. INTERLOCKING ANIMATED MECHANICAL GEAR TRAIN + LIVING TOURBILLON CAGE
  const gears = [];
  const gearSpecs = [
    { teeth: 32, out: 0.74, inn: 0.64, hole: 0.16, depth: 0.09, x: -0.42, y: 0.52, z: -0.02, mat: goldGearMat, speed: 0.32 },
    { teeth: 24, out: 0.56, inn: 0.47, hole: 0.12, depth: 0.08, x: 0.58, y: 0.56, z: 0.02, mat: rhodiumMat, speed: -0.44 },
    { teeth: 28, out: 0.62, inn: 0.53, hole: 0.14, depth: 0.09, x: 0.0, y: 0.0, z: 0.04, mat: goldGearMat, speed: 0.38 },
    { teeth: 18, out: 0.40, inn: 0.33, hole: 0.09, depth: 0.07, x: -0.78, y: -0.26, z: 0.03, mat: rhodiumMat, speed: -0.62 },
    { teeth: 20, out: 0.44, inn: 0.36, hole: 0.09, depth: 0.07, x: 0.80, y: -0.22, z: 0.01, mat: goldGearMat, speed: 0.56 },
    { teeth: 14, out: 0.30, inn: 0.23, hole: 0.07, depth: 0.07, x: 0.38, y: -0.74, z: 0.05, mat: bluedSteelMat, speed: -0.95 },
  ];

  for (const gs of gearSpecs) {
    const gMesh = new THREE.Mesh(makeGearGeometry(gs.teeth, gs.out, gs.inn, gs.hole, gs.depth), gs.mat);
    gMesh.position.set(gs.x, gs.y, gs.z);
    gMesh.userData.speed = gs.speed;
    layerGearTrain.add(gMesh);
    gears.push(gMesh);

    // Ruby bearing + gold chaton collar in center of every gear
    const chaton = new THREE.Mesh(new THREE.TorusGeometry(gs.hole * 0.72, 0.024, 10, 24), caseMat);
    chaton.position.set(gs.x, gs.y, gs.z + 0.055);
    layerGearTrain.add(chaton);

    const jewel = new THREE.Mesh(new THREE.CylinderGeometry(gs.hole * 0.62, gs.hole * 0.62, 0.05, 18), rubyMat);
    jewel.rotation.x = Math.PI / 2;
    jewel.position.set(gs.x, gs.y, gs.z + 0.05);
    layerGearTrain.add(jewel);
  }

  // Living Tourbillon Cage at 6 o'clock (y = -0.82)
  const tourbillonCage = new THREE.Group();
  tourbillonCage.position.set(0, -0.82, 0.11);
  layerGearTrain.add(tourbillonCage);

  const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 12, 48), caseMat);
  tourbillonCage.add(cageRing);
  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.04), caseMat);
    arm.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.03);
    arm.rotation.z = a;
    tourbillonCage.add(arm);
  }
  // Oscillating Balance Wheel inside tourbillon
  const balanceWheel = new THREE.Group();
  const balRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 12, 40), goldGearMat);
  balanceWheel.add(balRim);
  const balSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.035, 0.025), goldGearMat);
  balanceWheel.add(balSpoke);
  // 8 micro balance timing screws around rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 8), caseMat);
    wt.position.set(Math.cos(a) * 0.39, Math.sin(a) * 0.39, 0);
    wt.rotation.z = a + Math.PI / 2;
    balanceWheel.add(wt);
  }
  // Blued coiled hairspring spiral
  const spiralPts = [];
  for (let i = 0; i <= 90; i++) {
    const frac = i / 90;
    const ang = frac * Math.PI * 8;
    const rad = 0.05 + frac * 0.20;
    spiralPts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.02));
  }
  const hairspring = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 90, 0.008, 6, false),
    bluedSteelMat
  );
  balanceWheel.add(hairspring);
  tourbillonCage.add(balanceWheel);

  const tourbRuby = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 18), rubyMat);
  tourbRuby.rotation.x = Math.PI / 2;
  tourbRuby.position.z = 0.05;
  tourbillonCage.add(tourbRuby);

  // 5. Stepped Outer Bezel + Chapter Dial Ring + 12 Applied Faceted Indices
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.14, 24, 80), caseMat);
  outerBezel.position.z = 0.24;
  layerBezelDial.add(outerBezel);

  const dialPlane = new THREE.Mesh(
    new THREE.RingGeometry(1.18, 1.70, 72),
    new THREE.MeshBasicMaterial({ map: textures.watchDial, transparent: true, side: THREE.DoubleSide })
  );
  dialPlane.position.z = 0.20;
  layerBezelDial.add(dialPlane);

  // 12 applied faceted gold baton indices with subtle lume strips
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue; // Open tourbillon aperture at 6 o'clock
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isCard = i % 3 === 0;
    const idxMesh = new THREE.Mesh(
      new RoundedBoxGeometry(isCard ? 0.28 : 0.20, isCard ? 0.075 : 0.05, 0.055, 2, 0.01),
      caseMat
    );
    idxMesh.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0.21);
    idxMesh.rotation.z = a;
    layerBezelDial.add(idxMesh);
  }

  // 6. Swept Luminous Skeleton Dauphine Hands
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.26;
  const hrBlade = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.095, 0.028, 2, 0.01), caseMat);
  hrBlade.position.x = 0.36;
  const hrLume = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.032, 0.032), lumeMat);
  hrLume.position.x = 0.42;
  hourHandPivot.add(hrBlade, hrLume);
  hourHandPivot.rotation.z = Math.PI * 0.68;

  const minHandPivot = new THREE.Group();
  minHandPivot.position.z = 0.30;
  const mnBlade = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.07, 0.025, 2, 0.01), caseMat);
  mnBlade.position.x = 0.56;
  const mnLume = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.024, 0.03), lumeMat);
  mnLume.position.x = 0.64;
  minHandPivot.add(mnBlade, mnLume);
  minHandPivot.rotation.z = Math.PI * 0.16;

  const secHandPivot = new THREE.Group();
  secHandPivot.position.z = 0.34;
  const secBlade = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.018, 0.016), bluedSteelMat);
  secBlade.position.x = 0.48;
  const capPin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 20), caseMat);
  capPin.rotation.x = Math.PI / 2;
  secHandPivot.add(secBlade, capPin);

  layerHands.add(hourHandPivot, minHandPivot, secHandPivot);

  // 7. Domed Optical Sapphire Exhibition Crystal
  const crystalGeo = new THREE.SphereGeometry(1.72, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.22);
  crystalGeo.rotateX(Math.PI / 2);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef7ff,
    transmission: 0.94,
    roughness: 0.02,
    ior: 1.77,
    thickness: 0.35,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
    envMapIntensity: 1.9,
  });
  const crystalDome = new THREE.Mesh(crystalGeo, crystalMat);
  crystalDome.position.z = -1.04;
  layerCrystal.add(crystalDome);

  // Z-axis explosion guide
  const zGuidePts = [new THREE.Vector3(0, 0, -1.8), new THREE.Vector3(0, 0, 2.2)];
  const zGuideGeo = new THREE.BufferGeometry().setFromPoints(zGuidePts);
  const zGuideMat = new THREE.LineDashedMaterial({ color: 0xe5a982, dashSize: 0.09, gapSize: 0.06, transparent: true, opacity: 0 });
  const zGuide = new THREE.Line(zGuideGeo, zGuideMat);
  zGuide.computeLineDistances();
  root.add(zGuide);

  let explodeTarget = 0;
  let explodeCur = 0;
  let slowMo = false;

  return {
    id: 2,
    group: root,
    finishes,
    altLabel: '4Hz / Slow-Mo',
    cameraGoal: { dist: 9.8, phi: Math.PI * 0.46, theta: 0.36, targetY: -0.22 },
    theme: {
      bgHex: '#0D0908',
      bgLightHex: '#1C1310',
      accentHex: '#E5A982',
      accent2Hex: '#60A5FA',
      keyColor: 0xffe4cc,
      rimColor: 0x60a5fa,
      fillColor: 0xe5a982,
      skyA: '#B8724B',
      skyB: '#26447A',
      pillLabel: 'ESPRESSO OBSIDIAN · 18K ROSE GOLD',
      kicker: '02 · HAUTE HOROLOGY & LUXURY HARDWARE',
      headline: 'Living mechanical <em>calibre craft</em> in your browser.',
      sub: 'Six interlocking procedural toothed gears, 4Hz oscillating balance wheel & tourbillon cage, transmissive ruby jewels, and 7-layer Z-axis exploded kinematics for luxury watch, jewelry & hardware launches.',
      stats: ['6 Kinematic Gears', '4Hz Live Tourbillon', '7-Layer Z-Explode', 'Sapphire IOR 1.77'],
    },
    setExplode(v) { explodeTarget = v; },
    setFinish(idx) {
      const f = finishes[idx] || finishes[0];
      caseMat.color.setHex(f.caseCol);
      goldGearMat.color.setHex(f.gearCol);
      bluedSteelMat.color.setHex(f.accentCol);
    },
    setAltMode(on) { slowMo = on; },
    update(t, dt) {
      explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 6.5);
      const rate = slowMo ? 0.25 : 1.0;

      // Explode all 7 watchmaking layers along Z-axis
      layerCaseback.position.z = -explodeCur * 1.45;
      layerMidCase.position.z = -explodeCur * 0.65;
      layerBridges.position.z = -explodeCur * 0.15;
      layerGearTrain.position.z = explodeCur * 0.35;
      layerBezelDial.position.z = explodeCur * 0.95;
      layerHands.position.z = explodeCur * 1.45;
      layerCrystal.position.z = explodeCur * 1.98;
      zGuideMat.opacity = explodeCur * 0.6;

      // True mechanical gear rotation
      for (const g of gears) {
        g.rotation.z += g.userData.speed * dt * rate;
      }
      // Tourbillon cage rotation + 4Hz oscillating balance wheel
      tourbillonCage.rotation.z -= 0.42 * dt * rate;
      balanceWheel.rotation.z = Math.sin(t * 14.0 * rate) * 0.85;
      // Sweeping seconds hand
      secHandPivot.rotation.z = -t * 0.65 * rate;
      minHandPivot.rotation.z = Math.PI * 0.16 - t * 0.025 * rate;
    },
  };
}

// ============================================================================
// WORLD 03: AEROPULSE CAD — INDUSTRIAL WIRELESS VIBRATION SENSOR ON MOTOR
// Theme: Precision Graphite, AISI-316L Stainless Steel & Cobalt Blue (#1B77BC)
// ============================================================================
export function buildIndustrialWorld(textures) {
  const root = new THREE.Group();
  root.position.set(0, -0.45, 0);

  const finishes = [
    { name: 'Cobalt #1B77BC', swatch: '#1B77BC', accent: 0x1b77bc, body: 0x262c35 },
    { name: 'Safety Amber', swatch: '#F59E0B', accent: 0xf59e0b, body: 0x23262b },
    { name: 'Marine Cyan', swatch: '#0EA5E9', accent: 0x0ea5e9, body: 0x1d2733 },
  ];

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd4dde6,
    metalness: 0.95,
    roughness: 0.24,
    bumpMap: textures.brushedMetal,
    bumpScale: 0.012,
    envMapIntensity: 1.65,
  });

  const castIronMat = new THREE.MeshStandardMaterial({
    color: 0x2c333d,
    metalness: 0.72,
    roughness: 0.56,
    bumpMap: textures.brushedMetal,
    bumpScale: 0.018,
  });

  const graphiteMat = new THREE.MeshPhysicalMaterial({
    color: finishes[0].body,
    metalness: 0.16,
    roughness: 0.44,
    clearcoat: 0.22,
    clearcoatRoughness: 0.48,
    transparent: true,
    opacity: 1.0,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: finishes[0].accent,
    metalness: 0.58,
    roughness: 0.26,
    emissive: finishes[0].accent,
    emissiveIntensity: 0.35,
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x99dcff,
    emissive: finishes[0].accent,
    emissiveIntensity: 3.4,
    roughness: 0.08,
  });

  // --- Cast-Iron Ribbed Industrial Motor Housing Section Below ---
  const motorGroup = new THREE.Group();
  root.add(motorGroup);

  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 2.3, 40), castIronMat);
  motorCore.rotation.z = Math.PI / 2;
  motorCore.position.y = -2.02;
  motorGroup.add(motorCore);

  // 11 cooling fins around cast-iron motor chassis
  for (let i = -5; i <= 5; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.065, 36), castIronMat);
    fin.rotation.z = Math.PI / 2;
    fin.position.set(i * 0.20, -2.02, 0);
    motorGroup.add(fin);
  }
  // Machined flat mounting boss on top of motor
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.06, 0.28, 32), steelMat);
  boss.position.y = -0.58;
  motorGroup.add(boss);

  // --- Machined 10mm AISI-316L Stainless Steel Sensor Base + Hex Wrench Flats ---
  const baseGroup = new THREE.Group();
  root.add(baseGroup);

  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.48, 20), steelMat);
  stud.position.y = -0.56;
  baseGroup.add(stud);

  const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.38, 6), steelMat);
  hexNut.position.y = -0.22;
  baseGroup.add(hexNut);

  const flangeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.84, 0.14, 48), steelMat);
  flangeRing.position.y = 0.04;
  baseGroup.add(flangeRing);

  // Precision parting collar + O-ring seal
  const oRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.036, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.72 })
  );
  oRing.rotation.x = Math.PI / 2;
  oRing.position.y = 0.14;
  baseGroup.add(oRing);

  // --- INTERNAL CAD ELECTRONICS CORE (Revealed via Explode or X-Ray!) ---
  const internalsGroup = new THREE.Group();
  root.add(internalsGroup);

  // Tri-axial piezoelectric ceramic MEMS sensor block at bottom
  const piezoBlock = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.34, 0.56, 2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.88, roughness: 0.24 })
  );
  piezoBlock.position.y = 0.36;
  internalsGroup.add(piezoBlock);

  // Vertical multi-layer BLE 5.4 + MEMS PCB
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 1.38, 0.07),
    new THREE.MeshStandardMaterial({ map: textures.pcbBoard, roughness: 0.35, metalness: 0.25 })
  );
  pcb.position.set(0, 1.18, 0.06);
  internalsGroup.add(pcb);

  // Industrial cylindrical Li-SOCl2 3.6V long-life battery cell beside PCB
  const battery = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 1.28, 24),
    new THREE.MeshStandardMaterial({ color: 0x1b77bc, metalness: 0.5, roughness: 0.3 })
  );
  battery.position.set(0, 1.15, -0.26);
  internalsGroup.add(battery);

  // Copper RF induction coil
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97742, metalness: 0.94, roughness: 0.22 });
  for (let i = 0; i < 6; i++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 8, 32), copperMat);
    turn.rotation.x = Math.PI / 2;
    turn.position.y = 1.92 + i * 0.048;
    internalsGroup.add(turn);
  }

  // --- Sculpted Faceted Polymer Upper Housing (Distinctive Front/Back Industrial Form!) ---
  const shellGroup = new THREE.Group();
  root.add(shellGroup);

  // Octagonal chamfered tapered body (NOT a plain cylinder or box!)
  const bodyGeo = new THREE.CylinderGeometry(0.64, 0.78, 2.02, 8);
  bodyGeo.rotateY(Math.PI / 8);
  const bodyMesh = new THREE.Mesh(bodyGeo, graphiteMat);
  bodyMesh.position.y = 1.16;
  shellGroup.add(bodyMesh);

  // Distinctive front directional bevel shield (creates unmistakable front/back identity)
  const frontBevel = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.66, 0.24, 3, 0.05), graphiteMat);
  frontBevel.position.set(0, 1.12, 0.62);
  frontBevel.rotation.x = -0.055;
  shellGroup.add(frontBevel);

  // Precision #1B77BC Cobalt Accent Collar (sparingly applied brand signature!)
  const cobaltCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.755, 0.775, 0.14, 8), accentMat);
  cobaltCollar.rotateY(Math.PI / 8);
  cobaltCollar.position.y = 0.25;
  shellGroup.add(cobaltCollar);

  // Subtle recessed cobalt chevron bar on front face
  const frontAccent = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.075, 0.06, 2, 0.02), accentMat);
  frontAccent.position.set(0, 1.66, 0.74);
  shellGroup.add(frontAccent);

  // Side recessed grip ribs (4 tactile ribs left & right)
  for (let side of [-1, 1]) {
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.09, 0.44, 2, 0.02), graphiteMat);
      rib.position.set(side * 0.70, 0.68 + r * 0.26, -0.04);
      shellGroup.add(rib);
    }
  }

  // Flat top manufacturing plateau + Centered Status LED Lens (per industrial sensor DFM!)
  const topCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.16, 8), graphiteMat);
  topCrown.rotateY(Math.PI / 8);
  topCrown.position.y = 2.24;
  shellGroup.add(topCrown);

  const ledBezel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.026, 12, 32), steelMat);
  ledBezel.rotation.x = Math.PI / 2;
  ledBezel.position.y = 2.33;
  shellGroup.add(ledBezel);

  const ledLens = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.05, 24), ledMat);
  ledLens.position.y = 2.335;
  shellGroup.add(ledLens);

  // Harmonic vibration telemetry rings radiating around motor mount
  const waveRings = [];
  for (let i = 0; i < 3; i++) {
    const wm = new THREE.MeshBasicMaterial({
      color: finishes[0].accent,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const wr = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.01, 48), wm);
    wr.rotation.x = -Math.PI / 2;
    wr.position.y = -0.44;
    wr.userData.phase = i * (Math.PI * 2 / 3);
    root.add(wr);
    waveRings.push(wr);
  }

  const guideLine = makeGuideAxis(3.8, 0x1b77bc);
  guideLine.position.y = -0.4;
  root.add(guideLine);

  let explodeTarget = 0;
  let explodeCur = 0;
  let xray = false;

  return {
    id: 3,
    group: root,
    finishes,
    altLabel: 'X-Ray CAD',
    cameraGoal: { dist: 10.4, phi: Math.PI * 0.43, theta: 0.50, targetY: 0.15 },
    theme: {
      bgHex: '#090E16',
      bgLightHex: '#131D2D',
      accentHex: '#38A3E8',
      accent2Hex: '#D4DCE6',
      keyColor: 0xe6f2ff,
      rimColor: 0x1b77bc,
      fillColor: 0x38bdf8,
      skyA: '#1B77BC',
      skyB: '#2E3B4E',
      pillLabel: 'TECHNICAL GRAPHITE · AISI-316L · #1B77BC',
      kicker: '03 · INDUSTRIAL HARDWARE & 3D CAD SHOWROOMS',
      headline: 'Let B2B buyers inspect every <em>machined millimeter</em>.',
      sub: 'Exact AISI-316L brushed steel base, faceted IP68 polymer shell, X-ray BLE 5.4 MEMS electronics cutaway, and live motor harmonic telemetry — proven on our Italian industrial wine-equipment showroom.',
      stats: ['AISI-316L PBR Steel', 'X-Ray PCB Cutaway', 'Exploded CAD Rails', '60fps Offline Ready'],
    },
    setExplode(v) { explodeTarget = v; },
    setFinish(idx) {
      const f = finishes[idx] || finishes[0];
      accentMat.color.setHex(f.accent);
      accentMat.emissive.setHex(f.accent);
      ledMat.emissive.setHex(f.accent);
      graphiteMat.color.setHex(f.body);
      for (const w of waveRings) w.material.color.setHex(f.accent);
    },
    setAltMode(on) {
      xray = on;
      graphiteMat.opacity = on ? 0.24 : 1.0;
      graphiteMat.depthWrite = !on;
    },
    update(t, dt) {
      explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 6.5);
      shellGroup.position.y = explodeCur * 1.48;
      internalsGroup.position.y = explodeCur * 0.56;
      motorGroup.position.y = -explodeCur * 0.42;
      guideLine.material.opacity = explodeCur * 0.72;

      // Pulsing diagnostic LED
      ledMat.emissiveIntensity = 2.4 + Math.sin(t * 4.2) * 1.1;

      // Expanding harmonic vibration telemetry rings
      for (const wr of waveRings) {
        const cycle = ((t * 0.55 + wr.userData.phase / (Math.PI * 2)) % 1.0);
        const sc = 0.85 + cycle * 1.95;
        wr.scale.setScalar(sc);
        wr.material.opacity = (1.0 - cycle) * 0.48;
      }
    },
  };
}

// ============================================================================
// WORLD 04: VILLA Q-04 — MODERN ARCHITECTURAL PAVILION & INFINITY POOL
// Theme: Warm Desert Travertine Sandstone, Slatted Teak, Dusk Amber LED & Pool Teal
// ============================================================================
export function buildArchitectureWorld(textures) {
  const root = new THREE.Group();
  root.position.set(0, -0.55, 0);

  const finishes = [
    { name: 'Desert Travertine', swatch: '#C9B294', stone: 0xc2aa8c, trim: 0x261f1a, wood: 0x7c4d29 },
    { name: 'Qatar Pure Limestone', swatch: '#DDD6CA', stone: 0xd6cfc3, trim: 0x1c2129, wood: 0x623d23 },
    { name: 'Basalt & Brass', swatch: '#454442', stone: 0x3b3a38, trim: 0xc99c54, wood: 0x6a4326 },
  ];

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.travertine,
    color: finishes[0].stone,
    roughness: 0.74,
    metalness: 0.04,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: finishes[0].trim,
    metalness: 0.72,
    roughness: 0.34,
  });

  const teakMat = new THREE.MeshStandardMaterial({
    map: textures.teakWood,
    color: finishes[0].wood,
    roughness: 0.62,
    metalness: 0.06,
  });

  const archGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ec4cf,
    transmission: 0.72,
    roughness: 0.06,
    ior: 1.5,
    thickness: 0.2,
    transparent: true,
    opacity: 0.65,
    envMapIntensity: 1.7,
  });

  const warmLedMat = new THREE.MeshStandardMaterial({
    color: 0xffd599,
    emissive: 0xff9d33,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });

  const poolLedMat = new THREE.MeshStandardMaterial({
    color: 0x7ef3ff,
    emissive: 0x1ac8db,
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });

  // --- Architectural Site Plinth & Courtyard Deck ---
  const siteGroup = new THREE.Group();
  root.add(siteGroup);

  const sitePlinth = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.28, 3.4, 3, 0.04), new THREE.MeshStandardMaterial({ color: 0x221e1b, roughness: 0.78 }));
  sitePlinth.position.y = -0.14;
  siteGroup.add(sitePlinth);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.08, 3.15), stoneMat);
  deck.position.y = 0.04;
  siteGroup.add(deck);

  // Sunken Animated GLSL Infinity Pool (front right)
  const poolBasin = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.14, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x0d4f5c, roughness: 0.4 })
  );
  poolBasin.position.set(0.95, 0.03, 0.86);
  siteGroup.add(poolBasin);

  const waterUniforms = { uTime: { value: 0 }, uNight: { value: 0.3 } };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y += sin(p.x * 9.0 + uTime * 2.3) * cos(p.z * 8.0 - uTime * 1.9) * 0.015;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uNight;
      varying vec2 vUv;
      void main() {
        float c1 = sin(vUv.x * 26.0 + uTime * 1.9) * sin(vUv.y * 22.0 - uTime * 1.6);
        float c2 = cos((vUv.x + vUv.y) * 18.0 - uTime * 2.2);
        float caustic = smoothstep(0.35, 0.95, (c1 + c2) * 0.5 + 0.5);
        vec3 base = mix(vec3(0.08, 0.44, 0.52), vec3(0.05, 0.34, 0.44), uNight);
        vec3 glow = mix(vec3(0.55, 0.92, 0.96), vec3(0.28, 0.90, 0.98), uNight);
        vec3 col = mix(base, glow, caustic * 0.48);
        gl_FragColor = vec4(col, 0.86);
      }
    `,
  });
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.96, 24, 16), waterMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(0.95, 0.095, 0.86);
  siteGroup.add(poolWater);

  // Pool perimeter underwater LED strip
  const poolStrip = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.025, 0.025), poolLedMat);
  poolStrip.position.set(0.95, 0.085, 1.33);
  siteGroup.add(poolStrip);

  // Sunken fire-pit lounge on left terrace
  const fireRim = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.14, 24), trimMat);
  fireRim.position.set(-1.18, 0.14, 0.92);
  siteGroup.add(fireRim);
  const fireEmber = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffcf70, emissive: 0xff6b1a, emissiveIntensity: 2.6, roughness: 0.4 })
  );
  fireEmber.scale.set(1, 0.45, 1);
  fireEmber.position.set(-1.18, 0.21, 0.92);
  siteGroup.add(fireEmber);

  // Architectural Mediterranean cypress trees
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x365239, roughness: 0.82 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3829, roughness: 0.88 });
  const treeCoords = [[-1.78, -0.95, 1.15], [-1.72, -0.35, 0.92], [1.78, -0.92, 1.05]];
  for (const [tx, tz, sc] of treeCoords) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.35, 8), trunkMat);
    trunk.position.set(tx, 0.22, tz);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.18 * sc, 0.88 * sc, 10), foliageMat);
    crown.position.set(tx, 0.72 * sc + 0.14, tz);
    siteGroup.add(trunk, crown);
  }

  // --- Ground Floor Living Pavilion (Open Glass + Warm Illuminated Interior) ---
  const groundGroup = new THREE.Group();
  root.add(groundGroup);

  // Solid limestone rear core & feature wall
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(3.15, 1.02, 0.22), stoneMat);
  rearWall.position.set(-0.08, 0.59, -1.16);
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.02, 1.56), stoneMat);
  leftWing.position.set(-1.18, 0.59, -0.42);
  groundGroup.add(rearWall, leftWing);

  // Glowing architectural interior warm floor/wall backdrop (calibrated so mullions & furniture stay crisp!)
  const interiorLightPlane = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.90, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xd9be98, emissive: 0xd98a36, emissiveIntensity: 0.32, roughness: 0.8 })
  );
  interiorLightPlane.position.set(0.36, 0.56, -1.01);
  groundGroup.add(interiorLightPlane);

  // Minimalist interior lounge furniture silhouettes (sofa + dining table)
  const sofa = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.22, 0.34, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0xd8cec0, roughness: 0.85 }));
  sofa.position.set(0.38, 0.21, -0.35);
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.32), teakMat);
  table.position.set(1.16, 0.19, -0.45);
  groundGroup.add(sofa, table);

  // Floor-to-ceiling glass curtain wall + dark bronze mullions
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.96, 0.04), archGlassMat);
  frontGlass.position.set(0.38, 0.56, 0.24);
  groundGroup.add(frontGlass);
  for (let m = 0; m < 5; m++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.98, 0.07), trimMat);
    mullion.position.set(-0.67 + m * 0.525, 0.56, 0.24);
    groundGroup.add(mullion);
  }

  // --- EXPLODABLE CANTILEVERED UPPER SUITE & TEAK LOUVER FACADE ---
  const upperGroup = new THREE.Group();
  root.add(upperGroup);

  // Dramatic cantilevered upper floor slab
  const midSlab = new THREE.Mesh(new RoundedBoxGeometry(3.62, 0.16, 1.98, 2, 0.02), stoneMat);
  midSlab.position.set(0.08, 1.15, -0.22);
  upperGroup.add(midSlab);

  // Warm linear architectural LED strip recessed under cantilever soffit
  const soffitLed = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.03, 0.04), warmLedMat);
  soffitLed.position.set(0.08, 1.065, 0.72);
  upperGroup.add(soffitLed);

  // Upper travertine cantilevered master box
  const upperMain = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.94, 1.56), stoneMat);
  upperMain.position.set(0.32, 1.68, -0.32);
  upperGroup.add(upperMain);

  // Recessed upper panoramic window niche + warm architectural glow
  const upperNiche = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.72, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd8bd96, emissive: 0xd98834, emissiveIntensity: 0.36, roughness: 0.78 })
  );
  upperNiche.position.set(0.56, 1.68, 0.42);
  const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.76, 0.04), archGlassMat);
  upperGlass.position.set(0.56, 1.68, 0.50);
  upperGroup.add(upperNiche, upperGlass);

  // 16 vertical architectural slatted teak privacy louvers across upper left facade!
  const louverGeo = new THREE.BoxGeometry(0.045, 0.86, 0.16);
  for (let i = 0; i < 16; i++) {
    const lv = new THREE.Mesh(louverGeo, teakMat);
    lv.position.set(-1.38 + i * 0.082, 1.68, 0.42);
    lv.rotation.y = 0.24;
    upperGroup.add(lv);
  }

  // Deep cantilevered flat roof cornice with bronze fascia
  const roofSlab = new THREE.Mesh(new RoundedBoxGeometry(3.78, 0.14, 2.08, 2, 0.02), stoneMat);
  roofSlab.position.set(0.06, 2.22, -0.24);
  const roofFascia = new THREE.Mesh(new THREE.BoxGeometry(3.80, 0.045, 2.10), trimMat);
  roofFascia.position.set(0.06, 2.28, -0.24);
  const roofLed = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.025, 0.035), warmLedMat);
  roofLed.position.set(0.06, 2.14, 0.76);
  upperGroup.add(roofSlab, roofFascia, roofLed);

  let explodeTarget = 0;
  let explodeCur = 0;
  let duskMode = false;

  return {
    id: 4,
    group: root,
    finishes,
    altLabel: 'Dusk LED Mode',
    cameraGoal: { dist: 10.6, phi: Math.PI * 0.36, theta: 0.58, targetY: 0.15 },
    theme: {
      bgHex: '#130F0C',
      bgLightHex: '#241C16',
      accentHex: '#E8B878',
      accent2Hex: '#2AB0BE',
      keyColor: 0xffe4bc,
      rimColor: 0x2ab0be,
      fillColor: 0xffb35c,
      skyA: '#C78A4A',
      skyB: '#185A68',
      pillLabel: 'DESERT TRAVERTINE · TEAK · POOL TEAL',
      kicker: '04 · LUXURY ARCHITECTURE & REAL ESTATE 3D',
      headline: 'Walk buyers through <em>architecture & lighting</em> live.',
      sub: 'Cantilevered travertine facade, 16 slatted teak privacy louvers, real-time GLSL water-caustic infinity pool, floorplan lift-off, and Golden Hour vs. Architectural Dusk LED lighting toggle.',
      stats: ['GLSL Pool Caustics', '16 Teak Louvers', 'Dusk Cove LEDs', 'Floorplan Lift-Off'],
    },
    setExplode(v) { explodeTarget = v; },
    setFinish(idx) {
      const f = finishes[idx] || finishes[0];
      stoneMat.color.setHex(f.stone);
      trimMat.color.setHex(f.trim);
      teakMat.color.setHex(f.wood);
    },
    setAltMode(on) {
      duskMode = on;
      warmLedMat.emissiveIntensity = on ? 2.1 : 1.05;
      poolLedMat.emissiveIntensity = on ? 1.8 : 0.95;
      interiorLightPlane.material.emissiveIntensity = on ? 0.72 : 0.32;
      upperNiche.material.emissiveIntensity = on ? 0.78 : 0.36;
      waterUniforms.uNight.value = on ? 0.92 : 0.25;
    },
    update(t, dt) {
      explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 6.5);
      waterUniforms.uTime.value = t;

      // Architectural floorplan lift-off
      upperGroup.position.y = explodeCur * 1.15;
      fireEmber.scale.setScalar(0.95 + Math.sin(t * 7.5) * 0.08);
      fireEmber.scale.y = 0.45;
      if (duskMode) {
        fireEmber.material.emissiveIntensity = 3.6 + Math.sin(t * 9.0) * 0.6;
      } else {
        fireEmber.material.emissiveIntensity = 2.2;
      }
    },
  };
}
