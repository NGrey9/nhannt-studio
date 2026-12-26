(() => {
  'use strict';

  /* =========================================================================
     1. ZERO-DEPENDENCY PROCEDURAL 3D PERSPECTIVE VIEWPORT
     ========================================================================= */
  function initHeroViewport() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fpsEl = document.getElementById('heroFps');
    const modeButtons = Array.from(document.querySelectorAll('.hud-mode-btn[data-mode]'));
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let currentMode = 'geodesic';
    let isVisible = true;
    let rafId = null;

    // Camera / orientation state
    let rotY = 0.48;
    let rotX = 0.34;
    let velY = 0;
    let velX = 0;
    let hoverX = 0;
    let hoverY = 0;
    let isDragging = false;
    let pointerId = null;
    let lastPx = 0;
    let lastPy = 0;
    let simTime = 0;
    let lastFrameTime = performance.now();

    // FPS tracker
    let frameCount = 0;
    let fpsAccum = 0;

    // --- Procedural Geometry Generators ---
    function normalize3(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    function buildGeodesicModel() {
      const phi = (1 + Math.sqrt(5)) / 2;
      const baseVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
      ].map(normalize3);

      const baseFaces = [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
      ];

      // Subdivide once (Freq-2 geodesic sphere)
      const verts = baseVerts.slice();
      const midCache = new Map();

      function midpoint(a, b) {
        const key = a < b ? `${a}_${b}` : `${b}_${a}`;
        if (midCache.has(key)) return midCache.get(key);
        const va = verts[a];
        const vb = verts[b];
        const m = normalize3([va[0] + vb[0], va[1] + vb[1], va[2] + vb[2]]);
        const idx = verts.length;
        verts.push(m);
        midCache.set(key, idx);
        return idx;
      }

      const edgeSet = new Set();
      const edges = [];

      function addEdge(a, b, style) {
        const key = a < b ? `${a}_${b}_${style}` : `${b}_${a}_${style}`;
        if (edgeSet.has(key)) return;
        edgeSet.add(key);
        edges.push([a, b, style]);
      }

      baseFaces.forEach(([a, b, c]) => {
        const ab = midpoint(a, b);
        const bc = midpoint(b, c);
        const ca = midpoint(c, a);
        const subFaces = [
          [a, ab, ca],
          [b, bc, ab],
          [c, ca, bc],
          [ab, bc, ca],
        ];
        subFaces.forEach(([i, j, k]) => {
          addEdge(i, j, 'primary');
          addEdge(j, k, 'primary');
          addEdge(k, i, 'primary');
        });
      });

      // Inner warm brass octahedron core
      const coreStart = verts.length;
      const coreScale = 0.44;
      const corePts = [
        [coreScale, 0, 0], [-coreScale, 0, 0],
        [0, coreScale, 0], [0, -coreScale, 0],
        [0, 0, coreScale], [0, 0, -coreScale],
      ];
      corePts.forEach((p) => verts.push(p));
      const corePairs = [
        [0, 2], [0, 3], [0, 4], [0, 5],
        [1, 2], [1, 3], [1, 4], [1, 5],
        [2, 4], [4, 3], [3, 5], [5, 2],
      ];
      corePairs.forEach(([a, b]) => addEdge(coreStart + a, coreStart + b, 'warm'));

      // Highlighted anchor vertices (original 12 icosahedron poles)
      const anchors = [];
      for (let i = 0; i < 12; i += 1) {
        anchors.push({ index: i, color: i % 3 === 0 ? 'warm' : 'accent' });
      }

      return { verts, edges, anchors, hasOrbits: true };
    }

    function buildOrbitalModel() {
      const verts = [];
      const edges = [];
      const anchors = [];
      const segments = 144;
      const p = 3;
      const q = 2;

      // Primary torus knot spine
      for (let i = 0; i < segments; i += 1) {
        const t = (i / segments) * Math.PI * 2;
        const r = 0.72 + 0.30 * Math.cos(q * t);
        const x = r * Math.cos(p * t);
        const y = 0.36 * Math.sin(q * t);
        const z = r * Math.sin(p * t);
        verts.push([x, y, z]);
        edges.push([i, (i + 1) % segments, 'accent']);
        if (i % 12 === 0) {
          anchors.push({ index: i, color: i % 24 === 0 ? 'accent' : 'warm' });
        }
      }

      // Secondary offset harmonic shell
      const offsetStart = verts.length;
      for (let i = 0; i < segments; i += 1) {
        const t = (i / segments) * Math.PI * 2;
        const r = 0.88 + 0.24 * Math.cos(q * t + 0.35);
        const x = r * Math.cos(p * t + 0.14);
        const y = 0.44 * Math.sin(q * t + 0.35);
        const z = r * Math.sin(p * t + 0.14);
        verts.push([x, y, z]);
        edges.push([offsetStart + i, offsetStart + ((i + 1) % segments), 'primary']);
        if (i % 4 === 0) {
          edges.push([i, offsetStart + i, 'subtle']);
        }
      }

      return { verts, edges, anchors, hasOrbits: false, knotSegments: segments };
    }

    function buildLatticeModel() {
      const verts = [];
      const edges = [];
      const anchors = [];
      const coords = [-0.66, 0, 0.66];
      const idxMap = (ix, iy, iz) => ix * 9 + iy * 3 + iz;

      for (let ix = 0; ix < 3; ix += 1) {
        for (let iy = 0; iy < 3; iy += 1) {
          for (let iz = 0; iz < 3; iz += 1) {
            const idx = verts.length;
            verts.push([coords[ix], coords[iy], coords[iz]]);
            const isCorner = (ix !== 1 && iy !== 1 && iz !== 1);
            const isCenter = (ix === 1 && iy === 1 && iz === 1);
            if (isCorner) {
              anchors.push({ index: idx, color: 'accent' });
            } else if (isCenter) {
              anchors.push({ index: idx, color: 'warm' });
            }
          }
        }
      }

      // Orthogonal beams
      for (let ix = 0; ix < 3; ix += 1) {
        for (let iy = 0; iy < 3; iy += 1) {
          for (let iz = 0; iz < 3; iz += 1) {
            const a = idxMap(ix, iy, iz);
            const outer = (ix !== 1 && iy !== 1) || (iy !== 1 && iz !== 1) || (ix !== 1 && iz !== 1);
            const style = outer ? 'primary' : 'subtle';
            if (ix < 2) edges.push([a, idxMap(ix + 1, iy, iz), style]);
            if (iy < 2) edges.push([a, idxMap(ix, iy + 1, iz), style]);
            if (iz < 2) edges.push([a, idxMap(ix, iy, iz + 1), style]);
          }
        }
      }

      // Architectural cross-bracing through center core
      const center = idxMap(1, 1, 1);
      [0, 2, 6, 8, 18, 20, 24, 26].forEach((cornerIdx) => {
        edges.push([center, cornerIdx, 'warm']);
      });

      return { verts, edges, anchors, hasOrbits: false, isLattice: true };
    }

    const models = {
      geodesic: buildGeodesicModel(),
      orbital: buildOrbitalModel(),
      lattice: buildLatticeModel(),
    };

    function rotatePoint(pt, rx, ry) {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = pt[0] * cosY + pt[2] * sinY;
      const z1 = -pt[0] * sinY + pt[2] * cosY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = pt[1] * cosX - z1 * sinX;
      const z2 = pt[1] * sinX + z1 * cosX;

      return [x1, y2, z2];
    }

    function projectPoint(p3, cx, cy, scale) {
      const cameraZ = 3.25;
      const perspective = cameraZ / (cameraZ - p3[2]);
      return {
        x: cx + p3[0] * scale * perspective,
        y: cy + p3[1] * scale * perspective,
        z: p3[2],
        p: perspective,
      };
    }

    function drawBackdrop(cx, cy, radius) {
      ctx.save();
      // Subtle polar blueprint rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = 'rgba(34, 197, 139, 0.09)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Fine crosshair axes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.5, cy);
      ctx.lineTo(cx + radius * 1.5, cy);
      ctx.moveTo(cx, cy - radius * 1.35);
      ctx.lineTo(cx, cy + radius * 1.35);
      ctx.stroke();

      // Corner CAD registration marks
      const pad = 14;
      const tick = 10;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      // TL
      ctx.moveTo(pad, pad + tick); ctx.lineTo(pad, pad); ctx.lineTo(pad + tick, pad);
      // TR
      ctx.moveTo(width - pad - tick, pad); ctx.lineTo(width - pad, pad); ctx.lineTo(width - pad, pad + tick);
      // BL
      ctx.moveTo(pad, height - pad - tick); ctx.lineTo(pad, height - pad); ctx.lineTo(pad + tick, height - pad);
      // BR
      ctx.moveTo(width - pad - tick, height - pad); ctx.lineTo(width - pad, height - pad); ctx.lineTo(width - pad, height - pad - tick);
      ctx.stroke();
      ctx.restore();
    }

    function drawOrbitalRings(cx, cy, scale, rx, ry, t) {
      const rings = [
        { r: 1.34, tiltX: 0.42, tiltZ: 0.18, speed: 0.72, color: '#22C58B', dash: false },
        { r: 1.48, tiltX: -0.58, tiltZ: -0.35, speed: -0.48, color: '#D4A853', dash: true },
      ];

      rings.forEach((ring, rIdx) => {
        const steps = 72;
        const cosTX = Math.cos(ring.tiltX);
        const sinTX = Math.sin(ring.tiltX);
        const cosTZ = Math.cos(ring.tiltZ);
        const sinTZ = Math.sin(ring.tiltZ);

        const pts = [];
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2;
          let x = Math.cos(a) * ring.r;
          let y = 0;
          let z = Math.sin(a) * ring.r;
          // Apply ring tilt
          const y1 = y * cosTX - z * sinTX;
          const z1 = y * sinTX + z * cosTX;
          const x2 = x * cosTZ - y1 * sinTZ;
          const y2 = x * sinTZ + y1 * cosTZ;

          const rot = rotatePoint([x2, y2, z1], rx, ry);
          pts.push(projectPoint(rot, cx, cy, scale));
        }

        ctx.save();
        if (ring.dash) ctx.setLineDash([4, 5]);
        ctx.strokeStyle = rIdx === 0 ? 'rgba(34, 197, 139, 0.28)' : 'rgba(212, 168, 83, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();

        // Orbiting telemetry beacon satellite
        const satAngle = t * ring.speed + rIdx * 2.1;
        let sx = Math.cos(satAngle) * ring.r;
        let sy = 0;
        let sz = Math.sin(satAngle) * ring.r;
        const sy1 = sy * cosTX - sz * sinTX;
        const sz1 = sy * sinTX + sz * cosTX;
        const sx2 = sx * cosTZ - sy1 * sinTZ;
        const sy2 = sx * sinTZ + sy1 * cosTZ;
        const satProj = projectPoint(rotatePoint([sx2, sy2, sz1], rx, ry), cx, cy, scale);

        const glow = ctx.createRadialGradient(satProj.x, satProj.y, 0.5, satProj.x, satProj.y, 10 * satProj.p);
        glow.addColorStop(0, ring.color);
        glow.addColorStop(1, 'rgba(34, 197, 139, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(satProj.x, satProj.y, 10 * satProj.p, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F4F5F7';
        ctx.beginPath();
        ctx.arc(satProj.x, satProj.y, 2.2 * satProj.p, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function renderFrame() {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.31;

      drawBackdrop(cx, cy, scale);

      const model = models[currentMode] || models.geodesic;
      const effRx = rotX + hoverY * 0.16;
      const effRy = rotY + hoverX * 0.22;

      if (model.hasOrbits) {
        drawOrbitalRings(cx, cy, scale, effRx, effRy, simTime);
      }

      // Project all vertices
      const projected = model.verts.map((v) => {
        const r = rotatePoint(v, effRx, effRy);
        return projectPoint(r, cx, cy, scale);
      });

      // Depth-sort edges (painter's order: back to front)
      const sortedEdges = model.edges.map((e) => {
        const a = projected[e[0]];
        const b = projected[e[1]];
        return { a, b, style: e[2], depth: (a.z + b.z) * 0.5 };
      });
      sortedEdges.sort((u, v) => u.depth - v.depth);

      ctx.lineCap = 'round';
      for (let i = 0; i < sortedEdges.length; i += 1) {
        const { a, b, style, depth } = sortedEdges[i];
        const normDepth = Math.max(0, Math.min(1, (depth + 1.25) / 2.5));
        const alpha = 0.08 + normDepth * 0.52;

        if (style === 'accent') {
          ctx.strokeStyle = `rgba(34, 197, 139, ${(0.18 + normDepth * 0.68).toFixed(3)})`;
          ctx.lineWidth = 0.9 + normDepth * 0.85;
        } else if (style === 'warm') {
          ctx.strokeStyle = `rgba(212, 168, 83, ${(0.14 + normDepth * 0.58).toFixed(3)})`;
          ctx.lineWidth = 0.75 + normDepth * 0.6;
        } else if (style === 'subtle') {
          ctx.strokeStyle = `rgba(154, 159, 168, ${(0.06 + normDepth * 0.24).toFixed(3)})`;
          ctx.lineWidth = 0.7;
        } else {
          ctx.strokeStyle = `rgba(244, 245, 247, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.65 + normDepth * 0.65;
        }

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Animated pulse beacons for orbital mode
      if (model.knotSegments) {
        const segs = model.knotSegments;
        for (let b = 0; b < 3; b += 1) {
          const raw = Math.floor((simTime * 22) + b * (segs / 3));
          const idx = ((raw % segs) + segs) % segs;
          const pt = projected[idx];
          if (!pt) continue;
          const isWarm = b === 1;
          const col = isWarm ? 'rgba(212, 168, 83, 0.9)' : 'rgba(34, 197, 139, 0.95)';
          const halo = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, 11 * pt.p);
          halo.addColorStop(0, col);
          halo.addColorStop(1, 'rgba(34, 197, 139, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 11 * pt.p, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw crisp anchor vertices with front-facing glows
      const sortedAnchors = model.anchors
        .map((anc) => ({ ...anc, pt: projected[anc.index] }))
        .sort((u, v) => u.pt.z - v.pt.z);

      for (let i = 0; i < sortedAnchors.length; i += 1) {
        const { pt, color } = sortedAnchors[i];
        const normDepth = Math.max(0, Math.min(1, (pt.z + 1.2) / 2.4));
        const r = (1.6 + normDepth * 1.9) * pt.p;
        const rgb = color === 'warm' ? '212, 168, 83' : '34, 197, 139';

        if (normDepth > 0.42) {
          const halo = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, r * 4.2);
          halo.addColorStop(0, `rgba(${rgb}, ${(0.42 * normDepth).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${(0.35 + normDepth * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame();
    }

    function tick(now) {
      const dt = Math.max(0, Math.min(0.05, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      if (!prefersReducedMotion) {
        simTime += dt;
        if (!isDragging) {
          rotY += 0.24 * dt + velY;
          rotX += velX;
          velY *= 0.93;
          velX *= 0.93;
          rotX = Math.max(-1.2, Math.min(1.2, rotX));
        }
      }

      renderFrame();

      // Update smoothed FPS badge every 500ms
      frameCount += 1;
      fpsAccum += dt;
      if (fpsAccum >= 0.5 && fpsEl) {
        const fps = Math.max(1, Math.min(120, Math.round(frameCount / fpsAccum)));
        fpsEl.textContent = `${fps} FPS`;
        frameCount = 0;
        fpsAccum = 0;
      }

      if (isVisible && !prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (prefersReducedMotion) {
        if (fpsEl) fpsEl.textContent = 'STATIC';
        renderFrame();
        return;
      }
      if (!rafId && isVisible) {
        if (fpsEl && fpsEl.textContent === 'STATIC') fpsEl.textContent = '60 FPS';
        frameCount = 0;
        fpsAccum = 0;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Pointer drag-to-orbit + subtle hover parallax
    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      pointerId = e.pointerId;
      lastPx = e.clientX;
      lastPy = e.clientY;
      velX = 0;
      velY = 0;
      try {
        canvas.setPointerCapture(pointerId);
      } catch (_) {
        // Ignore if capture unavailable
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (isDragging && e.pointerId === pointerId) {
        const dx = e.clientX - lastPx;
        const dy = e.clientY - lastPy;
        lastPx = e.clientX;
        lastPy = e.clientY;
        rotY += dx * 0.009;
        rotX = Math.max(-1.25, Math.min(1.25, rotX + dy * 0.009));
        velY = dx * 0.003;
        velX = dy * 0.003;
        if (prefersReducedMotion) renderFrame();
      } else if (rect.width > 0 && rect.height > 0) {
        hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }
    });

    function endDrag(e) {
      if (!isDragging || (pointerId !== null && e.pointerId !== pointerId)) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(pointerId);
      } catch (_) {
        // Ignore
      }
      pointerId = null;
    }

    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', () => {
      hoverX = 0;
      hoverY = 0;
    });

    // Mode switcher buttons
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode;
        if (!nextMode || !models[nextMode]) return;
        currentMode = nextMode;
        modeButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderFrame();
      });
    });

    // Responsive sizing & offscreen pause
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(canvas);
    }

    const onMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        if (fpsEl) fpsEl.textContent = 'STATIC';
        renderFrame();
      } else {
        startLoop();
      }
    };
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onMotionChange);
    }

    resizeCanvas();
    startLoop();
  }

  /* =========================================================================
     2. INTERACTIVE LABS CATEGORY FILTER
     ========================================================================= */
  function initLabsFilter() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const bentoCards = Array.from(document.querySelectorAll('#featuredLabsTier .bento-card'));
    const archiveRows = Array.from(document.querySelectorAll('#archiveLabsTier .archive-row'));
    const featuredTier = document.getElementById('featuredLabsTier');
    const archiveTier = document.getElementById('archiveLabsTier');
    const archiveRangeEl = archiveTier ? archiveTier.querySelector('.archive-range') : null;
    const statusEl = document.getElementById('filterStatus');

    if (!filterButtons.length) return;
    const totalCount = bentoCards.length + archiveRows.length;

    function applyFilter(category) {
      let bentoVisible = 0;
      let archiveVisible = 0;
      const visibleArchiveNums = [];

      bentoCards.forEach((card) => {
        const match = category === 'all' || card.dataset.category === category;
        card.hidden = !match;
        if (match) bentoVisible += 1;
      });

      archiveRows.forEach((row) => {
        const match = category === 'all' || row.dataset.category === category;
        row.hidden = !match;
        if (match) {
          archiveVisible += 1;
          const numEl = row.querySelector('.archive-num');
          if (numEl) visibleArchiveNums.push(numEl.textContent.trim());
        }
      });

      if (featuredTier) featuredTier.hidden = bentoVisible === 0;
      if (archiveTier) archiveTier.hidden = archiveVisible === 0;

      if (archiveRangeEl && archiveVisible > 0) {
        if (category === 'all') {
          archiveRangeEl.textContent = `${visibleArchiveNums[0]} — ${visibleArchiveNums[visibleArchiveNums.length - 1]}`;
        } else if (visibleArchiveNums.length === 1) {
          archiveRangeEl.textContent = `${visibleArchiveNums[0]} • 1 SHOWN`;
        } else {
          archiveRangeEl.textContent = `${visibleArchiveNums[0]} — ${visibleArchiveNums[visibleArchiveNums.length - 1]} • ${archiveVisible} SHOWN`;
        }
      }

      if (statusEl) {
        const visibleCount = bentoVisible + archiveVisible;
        statusEl.textContent = `Showing ${visibleCount} of ${totalCount} builds`;
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        applyFilter(cat);
      });
    });
  }

  /* =========================================================================
     3. MULTI-CURRENCY ORDER CLEANING SANDBOX (DETERMINISTIC CLIENT-SIDE ETL)
     ========================================================================= */
  function initSandbox() {
    const SAMPLE_CSV = [
      'order_id,date,customer,email,amount,status',
      'ord-1001,2026-11-01, alice nguyen ,ALICE@EXAMPLE.COM,$99.00,Paid',
      'ORD-1001,2026-11-01,Alice Nguyen,alice@example.com,$99.00,Paid',
      'ord-1002,02/11/2026,bob smith,bob@corp.io,€120.00,paid',
      'ord-1003,2026-11-05,david tran,invalid-email,$85.00,paid',
      'ord-1004,Nov 10 2026,emma wilson,emma@agency.net,£140.00,Pending',
      'ord-1005,2026-11-12,grace pham,grace@studio.vn,1250000 VND,paid',
      'ord-1006,2026/11/14,liam chen,liam@nordic.dev,€210.00,Paid',
    ].join('\n');

    const RATES = { USD: 1.0, EUR: 1.08, GBP: 1.27, VND: 0.00004 };
    const MONTHS = {
      jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
      jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
    };

    const rawEl = document.getElementById('rawInput');
    const outEl = document.getElementById('cleanOutput');
    const runBtn = document.getElementById('runDemoBtn');
    const statusEl = document.getElementById('sandboxStatus');
    const metaEl = document.getElementById('sandboxMeta');

    if (rawEl) {
      rawEl.textContent = SAMPLE_CSV;
    }

    function normalizeDate(raw) {
      const text = raw.trim();
      let m = text.match(/^(\d{4})[-/](\d{2})[-/](\d{2})$/);
      if (m) return `${m[1]}-${m[2]}-${m[3]}`;

      m = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (m) return `${m[3]}-${m[2]}-${m[1]}`;

      m = text.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/);
      if (m) {
        const mon = MONTHS[m[1].toLowerCase()];
        if (mon) return `${m[3]}-${mon}-${m[2].padStart(2, '0')}`;
      }
      return null;
    }

    function parseAmount(raw) {
      const upper = raw.toUpperCase();
      let currency = 'USD';
      if (raw.includes('€') || upper.includes('EUR')) currency = 'EUR';
      else if (raw.includes('£') || upper.includes('GBP')) currency = 'GBP';
      else if (upper.includes('VND') || raw.includes('₫')) currency = 'VND';
      const num = parseFloat(raw.replace(/[^0-9.-]/g, ''));
      return { amount: Number.isFinite(num) ? num : null, currency };
    }

    function runDemoCleaner() {
      const lines = SAMPLE_CSV.trim().split('\n').slice(1);
      const seen = new Set();
      const clean = [];
      const anomalies = [];

      lines.forEach((line, idx) => {
        const [rawId, rawDate, rawName, rawEmail, rawAmount, rawStatus] = line.split(',');
        const id = rawId.trim().toUpperCase();
        const email = rawEmail.trim().toLowerCase();

        if (seen.has(id)) {
          anomalies.push({ row: idx + 2, id, reason: 'Duplicate order_id' });
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          anomalies.push({ row: idx + 2, id, reason: `Invalid email (${email})` });
          return;
        }

        const isoDate = normalizeDate(rawDate);
        if (!isoDate) {
          anomalies.push({ row: idx + 2, id, reason: `Unparseable date (${rawDate.trim()})` });
          return;
        }

        const { amount, currency } = parseAmount(rawAmount);
        if (amount === null || amount < 0) {
          anomalies.push({ row: idx + 2, id, reason: `Invalid amount (${rawAmount.trim()})` });
          return;
        }

        const totalUsd = Number((amount * RATES[currency]).toFixed(2));
        seen.add(id);
        clean.push({
          order_id: id,
          order_date: isoDate,
          customer: rawName.trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          email,
          currency,
          total_usd: totalUsd,
          status: rawStatus.trim().toLowerCase(),
        });
      });

      const totalRevenue = Number(clean.reduce((sum, r) => sum + r.total_usd, 0).toFixed(2));
      const report = {
        valid_orders: clean.length,
        anomalies_flagged: anomalies.length,
        total_revenue_usd: totalRevenue,
        anomalies,
        cleaned_sample: clean,
      };

      if (outEl) {
        outEl.textContent = JSON.stringify(report, null, 2);
      }
      if (statusEl) {
        statusEl.textContent = `✓ ${clean.length} VALID • ${anomalies.length} ANOMALIES`;
        statusEl.classList.add('is-success');
      }
      if (metaEl) {
        metaEl.textContent = `$${totalRevenue.toFixed(2)} USD reconciled`;
      }
    }

    if (runBtn) {
      runBtn.addEventListener('click', runDemoCleaner);
    }
  }

  /* =========================================================================
     4. EXECUTIVE BRIEF DISPATCHER & 1-CLICK CLIPBOARD UTILITIES
     ========================================================================= */
  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const prevFocus = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (prevFocus && typeof prevFocus.focus === 'function') {
      prevFocus.focus({ preventScroll: true });
    }
    return ok;
  }

  function initBriefDispatcher() {
    const EMAIL = 'nguyennhanqng123@gmail.com';
    const scopePills = Array.from(document.querySelectorAll('.brief-pill[data-scope]'));
    const trackPills = Array.from(document.querySelectorAll('.brief-pill[data-track]'));
    const sprintTrackButtons = Array.from(document.querySelectorAll('[data-select-track]'));
    const previewEl = document.getElementById('briefPreviewText');
    const mailBtn = document.getElementById('dispatchMailBtn');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailLabel = document.getElementById('copyEmailLabel');
    const copyBriefBtn = document.getElementById('copyBriefBtn');
    const dispatchPanel = document.querySelector('.dispatch-panel');

    const selectedScopes = new Set(['3D WebGL / Three.js']);
    let selectedTrack = '72h Fixed-Scope Sprint ($900–$1,500)';
    let currentTemplateText = '';

    function syncBrief() {
      const scopesList = Array.from(selectedScopes).join(' + ');
      const subject = `Sprint Brief — ${scopesList} • ${selectedTrack}`;
      const body = [
        'Hi Thanh Nhan,',
        '',
        'We would like to discuss an engineering engagement with NhanNT Studio:',
        '',
        `- Project Scope: ${scopesList}`,
        `- Preferred Track: ${selectedTrack}`,
        '- Target Timeline: [e.g., Kickoff next week / Q2 launch]',
        '- Repo / Brief / Reference URL: [Optional link]',
        '',
        'Key goals & constraints:',
        '[Briefly describe what you need shipped]',
        '',
        'Best regards,',
      ].join('\n');

      currentTemplateText = `To: ${EMAIL}\nSubject: ${subject}\n\n${body}`;

      if (previewEl) {
        previewEl.textContent = `Subject: ${subject}`;
      }
      if (mailBtn) {
        mailBtn.setAttribute(
          'href',
          `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        );
      }
    }

    function selectTrackValue(trackVal) {
      selectedTrack = trackVal;
      trackPills.forEach((pill) => {
        const active = pill.dataset.track === trackVal;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      syncBrief();
    }

    scopePills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const val = pill.dataset.scope;
        if (!val) return;
        if (selectedScopes.has(val)) {
          if (selectedScopes.size > 1) {
            selectedScopes.delete(val);
            pill.classList.remove('is-active');
            pill.setAttribute('aria-pressed', 'false');
          }
        } else {
          selectedScopes.add(val);
          pill.classList.add('is-active');
          pill.setAttribute('aria-pressed', 'true');
        }
        syncBrief();
      });
    });

    trackPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const val = pill.dataset.track;
        if (val) selectTrackValue(val);
      });
    });

    sprintTrackButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const trackVal = btn.dataset.selectTrack;
        if (trackVal) selectTrackValue(trackVal);
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
          contactSection.scrollIntoView({ behavior, block: 'start' });
        }
        if (dispatchPanel) {
          dispatchPanel.classList.add('is-highlighted');
          window.setTimeout(() => dispatchPanel.classList.remove('is-highlighted'), 1600);
        }
      });
    });

    if (copyEmailBtn && copyEmailLabel) {
      let emailTimer = null;
      copyEmailBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(EMAIL);
        if (ok) {
          copyEmailLabel.textContent = 'Copied ✓';
          copyEmailLabel.classList.add('is-copied');
        } else {
          copyEmailLabel.textContent = 'Copy failed — select manually';
          copyEmailLabel.classList.remove('is-copied');
        }
        window.clearTimeout(emailTimer);
        emailTimer = window.setTimeout(() => {
          copyEmailLabel.textContent = 'Copy';
          copyEmailLabel.classList.remove('is-copied');
        }, ok ? 2200 : 3000);
      });
    }

    if (copyBriefBtn) {
      let briefTimer = null;
      copyBriefBtn.addEventListener('click', async () => {
        const ok = await copyToClipboard(currentTemplateText);
        copyBriefBtn.textContent = ok ? 'Brief Copied ✓' : 'Copy failed — select manually';
        window.clearTimeout(briefTimer);
        briefTimer = window.setTimeout(() => {
          copyBriefBtn.textContent = 'Copy Brief Template';
        }, ok ? 2200 : 3000);
      });
    }

    syncBrief();
  }

  /* =========================================================================
     5. POLAR.SH LIVE CHECKOUT LINK HYDRATION (ZERO-CONFIG HOOK)
     ========================================================================= */
  function initPolarLinks() {
    const links = Array.from(document.querySelectorAll('[data-polar-url]'));
    links.forEach((a) => {
      const polarUrl = (a.dataset.polarUrl || '').trim();
      if (!polarUrl || !/^https:\/\/(buy\.)?polar\.sh\//i.test(polarUrl)) return;
      const price = a.dataset.kitPrice || '';
      a.setAttribute('href', polarUrl);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
      a.textContent = price ? `Buy on Polar (${price}) ↗` : 'Buy on Polar ↗';
    });
  }

  /* =========================================================================
     BOOTSTRAP
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    initHeroViewport();
    initLabsFilter();
    initSandbox();
    initBriefDispatcher();
    initPolarLinks();
  });
})();
