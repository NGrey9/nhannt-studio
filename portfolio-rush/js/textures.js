import * as THREE from 'three';

// ============================================================================
// PROCEDURAL HIGH-RES STUDIO PBR TEXTURE GENERATORS (ZERO EXTERNAL ASSETS)
// ============================================================================

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

export function createStudioTextures() {
  return {
    botanicalLabel: buildBotanicalLabelTexture(),
    botanicalBump: buildPaperBumpTexture(),
    brushedMetal: buildBrushedMetalTexture(),
    travertine: buildTravertineTexture(),
    teakWood: buildTeakTexture(),
    watchDial: buildWatchDialTexture(),
    pcbBoard: buildPcbTexture(),
    softParticle: buildSoftParticleTexture(),
    floorShadow: buildRadialShadowTexture(),
  };
}

function buildBotanicalLabelTexture() {
  const { c, ctx } = makeCanvas(2048, 1024);

  // Warm archival cotton paper base (calibrated for ACES studio lighting — never blown out)
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#E3D7C3');
  bg.addColorStop(0.5, '#DACBB3');
  bg.addColorStop(1, '#CEBD9F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 2048, 1024);

  // Fine tactile cotton paper grain
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 1024;
    const a = Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(82,68,48,${a})` : `rgba(255,255,255,${a})`;
    ctx.fillRect(x, y, Math.random() * 3 + 1, 1);
  }

  // Front label centered at x=1024 (UV wraps around cylinder)
  const cx = 1024;

  // Double gold-foil hairline borders
  ctx.strokeStyle = '#B8924A';
  ctx.lineWidth = 4;
  ctx.strokeRect(520, 96, 1008, 832);
  ctx.strokeStyle = 'rgba(184, 146, 74, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(540, 116, 968, 792);

  // Corner botanical filigree ticks
  ctx.strokeStyle = '#9C7836';
  ctx.lineWidth = 2.5;
  const corners = [
    [540, 116, 1, 1],
    [1508, 116, -1, 1],
    [540, 908, 1, -1],
    [1508, 908, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 34);
    ctx.lineTo(x + dx * 34, y + dy * 34);
    ctx.lineTo(x + dx * 34, y);
    ctx.stroke();
  }

  // Subtle botanical leaf monogram crest at top center
  ctx.save();
  ctx.translate(cx, 232);
  ctx.strokeStyle = '#1B4332';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.bezierCurveTo(36, -24, 34, 24, 0, 50);
  ctx.bezierCurveTo(-34, 24, -36, -24, 0, -54);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 54);
  ctx.stroke();
  for (let k = -22; k <= 24; k += 16) {
    ctx.beginPath();
    ctx.moveTo(0, k);
    ctx.lineTo(18, k - 12);
    ctx.moveTo(0, k);
    ctx.lineTo(-18, k - 12);
    ctx.stroke();
  }
  ctx.restore();

  // Brand typography
  ctx.fillStyle = '#132A20';
  ctx.textAlign = 'center';
  ctx.font = '600 84px Georgia, "Times New Roman", serif';
  ctx.fillText('AURELIA', cx, 392);

  ctx.fillStyle = '#9C7836';
  ctx.font = '600 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('B O T A N I C A   ·   P A R I S', cx, 444);

  // Ornamental divider
  ctx.strokeStyle = 'rgba(19, 42, 32, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 210, 494);
  ctx.lineTo(cx + 210, 494);
  ctx.stroke();
  ctx.fillStyle = '#B8924A';
  ctx.beginPath();
  ctx.arc(cx, 494, 5, 0, Math.PI * 2);
  ctx.fill();

  // Product title
  ctx.fillStyle = '#132A20';
  ctx.font = 'italic 58px Georgia, serif';
  ctx.fillText('Elixir Cellulaire N°07', cx, 578);

  ctx.fillStyle = '#40534A';
  ctx.font = '500 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('COLD-PRESSED NEROLI · BAKUCHIOL · SQUALANE', cx, 636);
  ctx.fillText('CONCENTRATED RADIANCE RECOVERY OIL', cx, 676);

  // Spec footer line
  ctx.strokeStyle = 'rgba(184, 146, 74, 0.45)';
  ctx.beginPath();
  ctx.moveTo(cx - 320, 748);
  ctx.lineTo(cx + 320, 748);
  ctx.stroke();

  ctx.fillStyle = '#1B4332';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText('BATCH 07-26    ·    30 ML e 1.0 FL. OZ.    ·    99.4% NATURAL', cx, 814);

  // Back side subtle minimalist ingredients colophon (x=0 / x=2048 wrap)
  ctx.fillStyle = 'rgba(27, 67, 50, 0.55)';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('FORMULATED FOR HIGH-CONVERSION LUXURY DTC', 240, 480);
  ctx.fillText('INTERACTIVE 3D WEBGL SHOWCASE BY NHANNT', 240, 520);
  ctx.fillText('STORE AWAY FROM DIRECT SUNLIGHT · VEGAN', 1808, 480);
  ctx.fillText('RECYCLABLE APOTHECARY GLASS · PARIS / VN', 1808, 520);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function buildPaperBumpTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const v = 112 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

function buildBrushedMetalTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const lum = 108 + Math.floor(Math.random() * 44);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * 512;
    const a = 0.08 + Math.random() * 0.14;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(20,20,20,${a})`;
    ctx.fillRect(Math.random() * 256, y, 140 + Math.random() * 360, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function buildTravertineTexture() {
  const { c, ctx } = makeCanvas(1024, 1024);
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#E4D6C1');
  grad.addColorStop(0.5, '#D9C7AC');
  grad.addColorStop(1, '#CEBA9B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Horizontal sedimentary veins
  for (let i = 0; i < 180; i++) {
    const y = Math.random() * 1024;
    const h = 1 + Math.random() * 7;
    const a = 0.04 + Math.random() * 0.11;
    ctx.fillStyle = Math.random() > 0.4 ? `rgba(145,120,88,${a})` : `rgba(252,246,236,${a})`;
    ctx.fillRect(0, y, 1024, h);
  }
  // Subtle natural mineral pores
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(115,96,72,${0.05 + Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 4 + Math.random() * 22, 1.5 + Math.random() * 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function buildTeakTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#7A4F2B';
  ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 2) {
    const wave = Math.sin(x * 0.09) * 14;
    const v = Math.max(0, Math.min(255, 118 + wave + (Math.random() - 0.5) * 20));
    ctx.fillStyle = `rgb(${Math.round(v)}, ${Math.round(v * 0.64)}, ${Math.round(v * 0.36)})`;
    ctx.fillRect(x, 0, 2, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildWatchDialTexture() {
  const { c, ctx } = makeCanvas(1024, 1024);
  ctx.clearRect(0, 0, 1024, 1024);
  const cx = 512, cy = 512;

  // Outer chapter ring
  ctx.strokeStyle = 'rgba(236, 198, 152, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 466, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(236, 198, 152, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 424, 0, Math.PI * 2);
  ctx.stroke();

  // 60 precision minute track ticks + 12 numerals
  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const r0 = isMajor ? 424 : 444;
    const r1 = 464;
    ctx.strokeStyle = isMajor ? '#F8DFC0' : 'rgba(236, 198, 152, 0.45)';
    ctx.lineWidth = isMajor ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Brand signature on top arc
  ctx.fillStyle = '#F7DFC2';
  ctx.textAlign = 'center';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText('CHRONOS ATELIER', cx, 198);
  ctx.fillStyle = 'rgba(229, 169, 130, 0.85)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('CALIBRE 09 · TOURBILLON', cx, 232);
  ctx.fillText('SWISS PRECISION · 36 JEWELS', cx, 836);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildPcbTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#0D3B2E';
  ctx.fillRect(0, 0, 512, 512);

  // Gold copper circuit traces
  ctx.strokeStyle = '#D4A84B';
  ctx.lineWidth = 3;
  for (let i = 0; i < 38; i++) {
    const x = 32 + Math.random() * 448;
    const y = 32 + Math.random() * 448;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 140, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 140);
    ctx.stroke();
    ctx.fillStyle = '#F2C96B';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Central microcontroller chip
  ctx.fillStyle = '#181C24';
  ctx.fillRect(196, 196, 120, 120);
  ctx.strokeStyle = '#E6C275';
  ctx.lineWidth = 2;
  ctx.strokeRect(196, 196, 120, 120);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BLE 5.4', 256, 250);
  ctx.fillText('MEMS-3X', 256, 274);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSoftParticleTexture() {
  const { c, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,244,218,0.65)');
  g.addColorStop(0.65, 'rgba(255,220,160,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildRadialShadowTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 240);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.28)');
  g.addColorStop(0.78, 'rgba(0,0,0,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}
