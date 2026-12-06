import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createBrushedSteelTextures() {
  const size = 512;
  const roughCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Base mid-low roughness for brushed AISI-316L stainless steel
  rCtx.fillStyle = '#505050';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle horizontal mill bands
  for (let y = 0; y < size; y += 2) {
    const v = 72 + Math.floor(Math.sin(y * 0.17) * 10 + (Math.random() - 0.5) * 18);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(0, y, size, 2);
  }

  // Fine directional anisotropic micro-brush streaks
  for (let i = 0; i < 2400; i++) {
    const y = Math.random() * size;
    const x = Math.random() * size;
    const len = 40 + Math.random() * 180;
    const bright = Math.random() > 0.5;
    const rv = bright ? 95 + Math.random() * 45 : 42 + Math.random() * 32;
    const bv = bright ? 140 + Math.random() * 35 : 95 + Math.random() * 30;
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rCtx.fillRect(x, y, len, 1);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.32)`;
    bCtx.fillRect(x, y, len, 1);
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  [roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    t.anisotropy = 4;
  });

  return { roughnessMap, bumpMap };
}

function createPerforatedDrumTextures() {
  const size = 512;
  const colCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  // Brushed stainless base
  cCtx.fillStyle = '#dce3ec';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, size, size);

  // Subtle horizontal brushing
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * size;
    cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(90,105,125,0.12)';
    cCtx.fillRect(0, y, size, 1);
  }

  // Precision Italian pneumatic press drainage slot bands (leave solid weld seams)
  const cols = 8;
  const rows = 32;
  const colW = size / cols;
  const rowH = size / rows;

  for (let c = 0; c < cols; c++) {
    // Solid circumferential weld seam divider
    const seamX = c * colW;
    cCtx.fillStyle = '#c2ccd8';
    cCtx.fillRect(seamX, 0, 8, size);
    bCtx.fillStyle = '#b8b8b8';
    bCtx.fillRect(seamX + 1, 0, 6, size);

    for (let r = 0; r < rows; r++) {
      // Leave solid strip along half the drum (closed-cage pneumatic membrane side)
      if (r % 16 < 3) continue;
      const sx = seamX + 13;
      const sy = r * rowH + 4;
      const sw = colW - 22;
      const sh = 5;

      // Precision milled drainage slot
      cCtx.fillStyle = '#2d1822';
      cCtx.fillRect(sx, sy, sw, sh);
      // Slight bevel highlight on slot edge
      cCtx.fillStyle = '#f2f6fb';
      cCtx.fillRect(sx, sy - 1, sw, 1);

      bCtx.fillStyle = '#141414';
      bCtx.fillRect(sx, sy, sw, sh);
      rCtx.fillStyle = '#d8d8d8';
      rCtx.fillRect(sx, sy, sw, sh);
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.anisotropy = 4;
  });

  return { map, bumpMap, roughnessMap };
}

function createQuiltedDimpleTextures() {
  const size = 512;
  const colCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  // Pillow-plate stainless base
  cCtx.fillStyle = '#d4dde8';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b4b4b4';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#424242';
  rCtx.fillRect(0, 0, size, size);

  // Subtle horizontal polish lines
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * size;
    cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(70,85,105,0.10)';
    cCtx.fillRect(0, y, size, 1);
  }

  // Staggered laser-welded pillow-plate dimples
  const stepX = 32;
  const stepY = 32;
  for (let row = 0; row <= size / stepY + 1; row++) {
    const offsetX = (row % 2) * (stepX / 2);
    for (let col = -1; col <= size / stepX + 1; col++) {
      const cx = col * stepX + offsetX;
      const cy = row * stepY;

      // Pillow cushion highlight ring around laser spot-weld
      const bGrad = bCtx.createRadialGradient(cx, cy, 2, cx, cy, 15);
      bGrad.addColorStop(0.0, '#181818');
      bGrad.addColorStop(0.32, '#2d2d2d');
      bGrad.addColorStop(0.65, '#d8d8d8');
      bGrad.addColorStop(1.0, '#b4b4b4');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.arc(cx, cy, 15, 0, Math.PI * 2);
      bCtx.fill();

      // Subtle bluish-silver heat-affected weld halo + dark center dimple
      const cGrad = cCtx.createRadialGradient(cx, cy, 1, cx, cy, 11);
      cGrad.addColorStop(0.0, '#6e7b8c');
      cGrad.addColorStop(0.45, '#a8b7c9');
      cGrad.addColorStop(0.72, '#e6eef7');
      cGrad.addColorStop(1.0, 'rgba(212,221,232,0)');
      cCtx.fillStyle = cGrad;
      cCtx.beginPath();
      cCtx.arc(cx, cy, 11, 0, Math.PI * 2);
      cCtx.fill();

      const rGrad = rCtx.createRadialGradient(cx, cy, 1, cx, cy, 10);
      rGrad.addColorStop(0.0, '#969696');
      rGrad.addColorStop(0.5, '#555555');
      rGrad.addColorStop(1.0, 'rgba(66,66,66,0)');
      rCtx.fillStyle = rGrad;
      rCtx.beginPath();
      rCtx.arc(cx, cy, 10, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.5, 1.2);
    t.anisotropy = 4;
  });

  return { map, bumpMap, roughnessMap };
}

function createPowderCoatBump() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 112 + Math.floor(Math.random() * 34);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function createCeramicFluteTextures() {
  const size = 256;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');

  cCtx.fillStyle = '#f3efe6';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  const flutes = 24;
  const w = size / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * w;
    cCtx.fillStyle = '#d6cfc1';
    cCtx.fillRect(x, 0, w * 0.34, size);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(x, 0, w * 0.34, size);
  }
  // Horizontal reinforcement rings
  for (let y = 32; y < size; y += 64) {
    cCtx.fillStyle = '#c8bfb0';
    cCtx.fillRect(0, y, size, 4);
    bCtx.fillStyle = '#d8d8d8';
    bCtx.fillRect(0, y, size, 4);
  }

  const map = new THREE.CanvasTexture(col);
  const bumpMap = new THREE.CanvasTexture(bump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 2);
  });
  return { map, bumpMap };
}

export function createGaugeFaceTexture(label = 'PRESS', unit = 'BAR', maxVal = 2.5, needleRatio = 0.62) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.45;

  // Dial metallic ivory background
  const bg = ctx.createRadialGradient(cx, cy - 12, 10, cx, cy, r);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.85, '#e8edf3');
  bg.addColorStop(1, '#c3ccd8');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Outer graduation arc
  const startA = Math.PI * 0.75;
  const endA = Math.PI * 2.25;
  const span = endA - startA;

  // Green operating arc & red alarm arc
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#1f9d74';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, startA + span * 0.15, startA + span * 0.72);
  ctx.stroke();

  ctx.strokeStyle = '#8C1D40';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, startA + span * 0.76, endA);
  ctx.stroke();

  // Tick marks
  const majorTicks = 6;
  for (let i = 0; i <= majorTicks * 4; i++) {
    const t = i / (majorTicks * 4);
    const a = startA + t * span;
    const isMajor = i % 4 === 0;
    const rIn = isMajor ? r - 30 : r - 20;
    const rOut = r - 7;
    ctx.strokeStyle = t > 0.78 ? '#8C1D40' : '#17202c';
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.stroke();

    if (isMajor) {
      const val = ((maxVal * i) / (majorTicks * 4)).toFixed(maxVal < 10 ? 1 : 0);
      ctx.fillStyle = '#182230';
      ctx.font = '700 18px Bahnschrift, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(val, cx + Math.cos(a) * (r - 47), cy + Math.sin(a) * (r - 47));
    }
  }

  // Labels
  ctx.fillStyle = '#8C1D40';
  ctx.font = '800 18px Bahnschrift, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HTS', cx, cy - 30);

  ctx.fillStyle = '#1f2937';
  ctx.font = '700 15px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText(label, cx, cy + 44);
  ctx.fillStyle = '#4b5563';
  ctx.font = '700 16px Consolas, monospace';
  ctx.fillText(unit, cx, cy + 66);

  // Needle
  const na = startA + needleRatio * span;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(na);
  ctx.fillStyle = '#8C1D40';
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(r - 22, -1.8);
  ctx.lineTo(r - 22, 1.8);
  ctx.lineTo(-18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Center pin
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a56a';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createHmiScreenTexture(code, subtitle, metrics) {
  const w = 512;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep SCADA display backdrop
  ctx.fillStyle = '#091019';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top HTS burgundy header
  ctx.fillStyle = '#8C1D40';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText(`HTS · ${code}`, 18, 34);

  // AUTO RUN pill
  ctx.fillStyle = '#14b885';
  ctx.fillRect(w - 138, 12, 120, 30);
  ctx.fillStyle = '#041410';
  ctx.font = '800 15px Consolas, monospace';
  ctx.fillText('● AUTO RUN', w - 126, 32);

  // Subtitle
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText(subtitle.toUpperCase(), 18, 78);

  // 4 Metric cards
  metrics.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 18 + col * 242;
    const by = 96 + row * 92;
    ctx.fillStyle = '#111c2b';
    ctx.fillRect(bx, by, 232, 80);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.strokeRect(bx, by, 232, 80);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 13px Bahnschrift, Segoe UI, sans-serif';
    ctx.fillText(m.label, bx + 12, by + 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 30px Consolas, monospace';
    ctx.fillText(m.value, bx + 12, by + 62);

    ctx.fillStyle = '#2ee6a6';
    ctx.fillRect(bx + 150, by + 48, 68, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx + 195, by + 48, 23, 12);
  });

  // Live trend waveform box
  const gx = 18;
  const gy = 286;
  const gw = w - 36;
  const gh = 78;
  ctx.fillStyle = '#0d1724';
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(46, 230, 166, 0.35)';
  ctx.strokeRect(gx, gy, gw, gh);

  ctx.strokeStyle = '#2ee6a6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = gx + 10 + (i / 40) * (gw - 20);
    const py = gy + gh * 0.52 + Math.sin(i * 0.45) * 18 + Math.cos(i * 0.9) * 7;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.strokeStyle = '#c81e4c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = gx + 10 + (i / 40) * (gw - 20);
    const py = gy + gh * 0.58 + Math.cos(i * 0.35) * 14;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createNameplateTexture(model, specLine) {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Brushed dark-etched stainless plaque
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#cfd8e3');
  grad.addColorStop(0.5, '#e8eef5');
  grad.addColorStop(1, '#b6c2d0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Burgundy left stripe
  ctx.fillStyle = '#8C1D40';
  ctx.fillRect(16, 16, 98, h - 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText('HTS', 28, 106);
  ctx.font = '700 13px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText('ITALY', 42, 132);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 32px Bahnschrift, Segoe UI, sans-serif';
  ctx.fillText(model, 134, 68);

  ctx.fillStyle = '#334155';
  ctx.font = '700 19px Consolas, monospace';
  ctx.fillText(specLine, 134, 108);
  ctx.fillText('AISI-316L · CE PED 2014/68/EU', 134, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createFloorGridTexture() {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Minor CAD grid lines
  ctx.strokeStyle = 'rgba(180, 200, 224, 0.09)';
  ctx.lineWidth = 1;
  const minor = 32;
  for (let i = 0; i <= size; i += minor) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Major 1-meter calibration lines
  ctx.strokeStyle = 'rgba(205, 220, 240, 0.19)';
  ctx.lineWidth = 1.5;
  const major = 128;
  for (let i = 0; i <= size; i += major) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Crosshair precision ticks at major intersections
  ctx.strokeStyle = 'rgba(212, 165, 106, 0.42)';
  ctx.lineWidth = 2;
  for (let x = major; x < size; x += major) {
    for (let y = major; y < size; y += major) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 8;
  return tex;
}

export function createContactShadowTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 12, cx, cx, cx);
  grad.addColorStop(0.0, 'rgba(3, 5, 9, 0.72)');
  grad.addColorStop(0.45, 'rgba(4, 7, 12, 0.42)');
  grad.addColorStop(0.75, 'rgba(6, 9, 15, 0.14)');
  grad.addColorStop(1.0, 'rgba(6, 9, 15, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createMaterialLibrary() {
  const brushed = createBrushedSteelTextures();
  const perf = createPerforatedDrumTextures();
  const dimple = createQuiltedDimpleTextures();
  const powderBump = createPowderCoatBump();
  const ceramic = createCeramicFluteTextures();

  return {
    steelBrushed: new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.30,
      roughnessMap: brushed.roughnessMap,
      bumpMap: brushed.bumpMap,
      bumpScale: 0.0045,
      clearcoat: 0.18,
      clearcoatRoughness: 0.26,
      envMapIntensity: 1.4,
    }),

    steelSatin: new THREE.MeshPhysicalMaterial({
      color: 0xd0d9e4,
      metalness: 0.88,
      roughness: 0.36,
      roughnessMap: brushed.roughnessMap,
      bumpMap: brushed.bumpMap,
      bumpScale: 0.003,
      envMapIntensity: 1.25,
    }),

    steelMirror: new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fb,
      metalness: 0.96,
      roughness: 0.11,
      clearcoat: 0.35,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65,
    }),

    steelPerforated: new THREE.MeshPhysicalMaterial({
      color: 0xe6ecf4,
      map: perf.map,
      bumpMap: perf.bumpMap,
      bumpScale: 0.012,
      roughnessMap: perf.roughnessMap,
      metalness: 0.90,
      roughness: 0.32,
      clearcoat: 0.14,
      envMapIntensity: 1.38,
    }),

    steelDimpled: new THREE.MeshPhysicalMaterial({
      color: 0xe4ebf4,
      map: dimple.map,
      bumpMap: dimple.bumpMap,
      bumpScale: 0.018,
      roughnessMap: dimple.roughnessMap,
      metalness: 0.92,
      roughness: 0.28,
      clearcoat: 0.22,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.45,
    }),

    htsBurgundy: new THREE.MeshPhysicalMaterial({
      color: 0x680e2b,
      metalness: 0.28,
      roughness: 0.34,
      bumpMap: powderBump,
      bumpScale: 0.0024,
      clearcoat: 0.48,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.85,
    }),

    htsBurgundyDark: new THREE.MeshPhysicalMaterial({
      color: 0x42081b,
      metalness: 0.32,
      roughness: 0.42,
      bumpMap: powderBump,
      bumpScale: 0.0028,
      clearcoat: 0.28,
      envMapIntensity: 0.75,
    }),

    copperPolished: new THREE.MeshPhysicalMaterial({
      color: 0xcc6b38,
      metalness: 0.94,
      roughness: 0.19,
      clearcoat: 0.22,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.35,
    }),

    brassMachined: new THREE.MeshPhysicalMaterial({
      color: 0xcfa044,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.16,
      envMapIntensity: 1.30,
    }),

    anodizedDark: new THREE.MeshPhysicalMaterial({
      color: 0x1e2530,
      metalness: 0.78,
      roughness: 0.34,
      bumpMap: powderBump,
      bumpScale: 0.0022,
      envMapIntensity: 1.05,
    }),

    castIron: new THREE.MeshPhysicalMaterial({
      color: 0x151b24,
      metalness: 0.64,
      roughness: 0.50,
      bumpMap: powderBump,
      bumpScale: 0.004,
      envMapIntensity: 0.85,
    }),

    rubberEPDM: new THREE.MeshStandardMaterial({
      color: 0x12151b,
      metalness: 0.05,
      roughness: 0.84,
    }),

    membraneWhite: new THREE.MeshPhysicalMaterial({
      color: 0xd9cfc0,
      bumpMap: ceramic.bumpMap,
      bumpScale: 0.015,
      metalness: 0.04,
      roughness: 0.54,
      clearcoat: 0.10,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.55,
    }),

    ceramicFilter: new THREE.MeshPhysicalMaterial({
      color: 0xeae3d6,
      map: ceramic.map,
      bumpMap: ceramic.bumpMap,
      bumpScale: 0.014,
      metalness: 0.04,
      roughness: 0.44,
      clearcoat: 0.15,
      envMapIntensity: 0.65,
    }),

    borosilicateGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      metalness: 0.08,
      roughness: 0.05,
      transparent: true,
      opacity: 0.26,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),

    xrayShell: new THREE.MeshPhysicalMaterial({
      color: 0x3ec5f5,
      emissive: 0x072b40,
      emissiveIntensity: 0.48,
      metalness: 0.20,
      roughness: 0.14,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    xrayEdgeLine: new THREE.LineBasicMaterial({
      color: 0x4fd9ff,
      transparent: true,
      opacity: 0.48,
    }),

    wineFluid: new THREE.MeshPhysicalMaterial({
      color: 0x5c051d,
      emissive: 0x3f0213,
      emissiveIntensity: 0.58,
      metalness: 0.08,
      roughness: 0.10,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 0.75,
    }),

    wineClarified: new THREE.MeshPhysicalMaterial({
      color: 0x8c092d,
      emissive: 0x54041a,
      emissiveIntensity: 0.62,
      metalness: 0.06,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 0.8,
    }),

    glycolGlow: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.3,
    }),

    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x34f5b5,
      emissive: 0x10b981,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),

    ledAmber: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),

    ledRed: new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),

    safetyYellow: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.15,
      roughness: 0.38,
    }),

    laserGuide: new THREE.LineDashedMaterial({
      color: 0x5ce1ff,
      dashSize: 0.07,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.0,
    }),

    laserGuideAccent: new THREE.LineDashedMaterial({
      color: 0xe6497a,
      dashSize: 0.07,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.0,
    }),
  };
}
