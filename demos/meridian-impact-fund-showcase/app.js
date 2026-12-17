/* ==========================================================================
   Meridian Agribusiness Credit — Fund I
   Deterministic Financial Model, Interactive SVG Charts, Slide Deck & VDR
   Zero external JS dependencies · Zero innerHTML on dynamic nodes
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. STATE & CONSTANTS
     ------------------------------------------------------------------------ */
  const PRESETS = {
    base: { fundSize: 40, cushion: 20, turnover: 3.5 },
    conservative: { fundSize: 30, cushion: 25, turnover: 3.0 },
    scaled: { fundSize: 65, cushion: 15, turnover: 4.2 }
  };

  const RAMPS = [0.55, 0.80, 0.92, 0.95, 0.90];
  const REGIONAL_LOSS_BENCHMARK = 1.8; // Illustrative regional agri-trade loss %

  const CORRIDOR_DATA = {
    all: {
      eyebrow: 'Portfolio Aggregate View',
      title: 'All Sub-Saharan Export Corridors',
      summary: 'Diversified across 6 maritime gateways and 5 hard-currency agricultural export value chains with strict 30% single-commodity caps.',
      weight: '100%',
      tenor: '120 Days',
      smes: '43',
      tag: '6 Active Corridors',
      commodities: [
        { name: 'Cashew & Tree Nuts', sub: 'Raw & kernel exports', pct: 23, tone: 'pine' },
        { name: 'Specialty Cocoa', sub: 'Traceable single-origin', pct: 22, tone: 'pine' },
        { name: 'Export Horticulture', sub: 'Avocado & fine beans', pct: 19, tone: 'sage' },
        { name: 'Sesame & Pulses', sub: 'Hulled food-grade', pct: 19, tone: 'sage' },
        { name: 'Washed Arabica Coffee', sub: 'Specialty parchment', pct: 17, tone: 'gold' }
      ],
      ports: ['Abidjan–San Pedro', 'Tema–Accra', 'Mombasa–Nairobi', 'Dar es Salaam', 'Beira–Nacala', 'Durban–Lusaka']
    },
    west: {
      eyebrow: 'West Africa Corridor · 2 Gateways',
      title: 'Abidjan–San Pedro & Tema–Accra Corridors',
      summary: 'High-velocity seasonal export receivables backed by European chocolate processors and global nut roasters with GPS-polygon deforestation audits.',
      weight: '42%',
      tenor: '122 Days',
      smes: '18',
      tag: 'West Africa · 42%',
      commodities: [
        { name: 'Specialty Cocoa', sub: 'Polygon-verified traceable lots', pct: 52, tone: 'pine' },
        { name: 'Raw & Processed Cashew', sub: 'Shelling SMEs & co-ops', pct: 31, tone: 'sage' },
        { name: 'Shea Butter & Botanical Oils', sub: 'Women-led cooperatives', pct: 17, tone: 'gold' }
      ],
      ports: ['Port of Abidjan', 'Port of San Pedro', 'Port of Tema (Accra)']
    },
    east: {
      eyebrow: 'East Africa Corridor · 2 Gateways',
      title: 'Mombasa–Nairobi & Dar es Salaam Corridors',
      summary: 'Fast-turning highland specialty coffee, cold-chain horticulture, and sesame export lines featuring rapid 95–120 day offshore USD escrow cycles.',
      weight: '36%',
      tenor: '114 Days',
      smes: '16',
      tag: 'East Africa · 36%',
      commodities: [
        { name: 'Washed Arabica Coffee', sub: 'High-altitude cooperative mills', pct: 46, tone: 'pine' },
        { name: 'Export Horticulture', sub: 'Hass avocado & air/sea fresh', pct: 34, tone: 'sage' },
        { name: 'Hulled Sesame', sub: 'Food-grade bulk shipments', pct: 20, tone: 'gold' }
      ],
      ports: ['Port of Mombasa', 'Nairobi Cold-Chain Hub', 'Port of Dar es Salaam']
    },
    south: {
      eyebrow: 'Southern Africa Corridor · 2 Gateways',
      title: 'Beira–Nacala & Durban–Lusaka Corridors',
      summary: 'Counter-seasonal harvest liquidity for tree nuts, non-GMO specialty pulses, and certified organic spices diversifying northern hemisphere harvest cycles.',
      weight: '22%',
      tenor: '126 Days',
      smes: '9',
      tag: 'Southern Africa · 22%',
      commodities: [
        { name: 'Macadamia & Tree Nuts', sub: 'Kernel cracking processors', pct: 44, tone: 'pine' },
        { name: 'Specialty Pulses & Soy', sub: 'Regional & EU food protein', pct: 36, tone: 'sage' },
        { name: 'Organic Spices & Botanicals', sub: 'Traceable paprika & chili', pct: 20, tone: 'gold' }
      ],
      ports: ['Port of Beira', 'Port of Nacala', 'Port of Durban (Lusaka Rail)']
    }
  };

  const DOC_META = {
    structure: {
      eyebrow: 'DOC-01 · Credit & Underwriting Policy',
      title: 'Structure Note & Underwriting Policy Summary'
    },
    impact: {
      eyebrow: 'DOC-02 · Auditable ESG Framework',
      title: 'Impact & ESG Measurement Framework Matrix'
    },
    trackrecord: {
      eyebrow: 'DOC-03 · Illustrative Vintage Specimen',
      title: 'Illustrative Pilot Vintage & Track-Record Table'
    }
  };

  /* ------------------------------------------------------------------------
     2. UTILITY FORMATTERS
     ------------------------------------------------------------------------ */
  function fmtUsdM(val, decimals) {
    const d = typeof decimals === 'number' ? decimals : 1;
    return '$' + val.toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    }) + 'M';
  }

  function fmtInt(val) {
    return Math.round(val).toLocaleString('en-US');
  }

  function byId(id) {
    return document.getElementById(id);
  }

  /* ------------------------------------------------------------------------
     3. 4-TAB SPECIMEN SWITCHER (Accessible ARIA Tabs)
     ------------------------------------------------------------------------ */
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn[role="tab"]'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel[role="tabpanel"]'));
  let activeTabKey = 'web';

  function switchTab(tabKey, focusTab) {
    activeTabKey = tabKey;
    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === tabKey;
      btn.setAttribute('aria-selected', String(isMatch));
      btn.setAttribute('tabindex', isMatch ? '0' : '-1');
      if (isMatch && focusTab) {
        btn.focus();
      }
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === 'panel-' + tabKey;
      panel.classList.toggle('is-active', isMatch);
    });

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab, false));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabButtons[(idx + 1) % tabButtons.length];
        switchTab(next.dataset.tab, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
        switchTab(prev.dataset.tab, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        switchTab(tabButtons[0].dataset.tab, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        switchTab(tabButtons[tabButtons.length - 1].dataset.tab, true);
      }
    });
  });

  // Quick jump buttons in Hero & brand logo
  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab, false));
  });

  const brandHome = byId('brandHomeLink');
  if (brandHome) {
    brandHome.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('web', false);
    });
  }

  /* ------------------------------------------------------------------------
     4. DETERMINISTIC BLENDED-FINANCE SIMULATOR ENGINE (STRICT SOLVENCY)
     ------------------------------------------------------------------------ */
  const fundSizeInput = byId('fundSizeInput');
  const cushionInput = byId('cushionInput');
  const turnoverInput = byId('turnoverInput');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn[data-preset]'));

  function computeModel(fundSize, cushionPct, turnover) {
    const firstPct = Math.round(cushionPct);
    const mezzPct = Math.round(Math.max(15, Math.min(25, (100 - firstPct) * 0.25)));
    const seniorPct = 100 - firstPct - mezzPct;

    const firstUsd = +(fundSize * firstPct / 100).toFixed(2);
    const mezzUsd = +(fundSize * mezzPct / 100).toFixed(2);
    const seniorUsd = +(fundSize - firstUsd - mezzUsd).toFixed(2);

    const grossYield = +(11.0 + (turnover - 2.5) * 0.8).toFixed(2);
    const totalCostsAndReserves = 3.4; // 1.8% mgmt + 1.2% credit reserve + 0.4% FX/admin
    const netPoolPct = +(grossYield - totalCostsAndReserves).toFixed(2);
    const netPoolUsd = Math.max(0, fundSize * (netPoolPct / 100));

    // Target coupon rates tighten as subordination deepens
    const seniorTargetNet = +(7.6 - (firstPct - 20) * 0.04).toFixed(2);
    const mezzTargetNet = +(10.2 - (firstPct - 20) * 0.05).toFixed(2);
    const seniorTargetUsd = seniorUsd * (seniorTargetNet / 100);
    const mezzTargetUsd = mezzUsd * (mezzTargetNet / 100);

    // Strict sequential cashflow waterfall solvency: Senior -> Mezzanine -> First-Loss -> TA Sweep
    const seniorActualUsd = Math.min(netPoolUsd, seniorTargetUsd);
    const afterSeniorUsd = Math.max(0, netPoolUsd - seniorActualUsd);
    const mezzActualUsd = Math.min(afterSeniorUsd, mezzTargetUsd);
    const residualUsd = Math.max(0, afterSeniorUsd - mezzActualUsd);

    const seniorNet = seniorUsd > 0 ? +((seniorActualUsd / seniorUsd) * 100).toFixed(2) : 0;
    const mezzNet = mezzUsd > 0 ? +((mezzActualUsd / mezzUsd) * 100).toFixed(2) : 0;
    const seniorSpreadBps = Math.round((seniorNet - 4.0) * 100);

    const firstCapUsd = firstUsd * 0.035;
    const firstActualUsd = Math.min(residualUsd, firstCapUsd);
    const firstNetPct = firstUsd > 0 ? +((firstActualUsd / firstUsd) * 100).toFixed(2) : 0;
    const taSweepUsd = Math.max(0, +(residualUsd - firstActualUsd).toFixed(2));

    const subordinationPct = mezzPct + firstPct;
    const subordinationUsd = +(mezzUsd + firstUsd).toFixed(2);
    const lossCoverageRatio = +(firstPct / REGIONAL_LOSS_BENCHMARK).toFixed(1);

    const annual = RAMPS.map((r) => +(fundSize * r * turnover).toFixed(1));
    const cumulative = [];
    let running = 0;
    for (let i = 0; i < annual.length; i++) {
      running = +(running + annual[i]).toFixed(1);
      cumulative.push(running);
    }

    const total5Yr = cumulative[cumulative.length - 1];
    const cycleDays = Math.round(365 / turnover);
    const multiplier5Yr = +(total5Yr / fundSize).toFixed(1);

    // Deterministic Impact Metrics
    const smes = Math.round((fundSize * 0.92) / 0.85);
    const smallholders = smes * 640;
    const femalePct = Math.min(48, Math.round(28 + (firstPct - 10) * 0.65));
    const steadyTradeVol = +(fundSize * 0.92 * turnover).toFixed(1);

    return {
      fundSize,
      turnover,
      firstPct,
      mezzPct,
      seniorPct,
      firstUsd,
      mezzUsd,
      seniorUsd,
      grossYield,
      netPoolPct,
      netPoolUsd,
      seniorActualUsd,
      mezzActualUsd,
      firstActualUsd,
      seniorNet,
      mezzNet,
      seniorSpreadBps,
      firstNetPct,
      taSweepUsd,
      subordinationPct,
      subordinationUsd,
      lossCoverageRatio,
      annual,
      cumulative,
      total5Yr,
      cycleDays,
      multiplier5Yr,
      smes,
      smallholders,
      femalePct,
      steadyTradeVol
    };
  }

  function renderSimulator() {
    const fundSize = parseFloat(fundSizeInput.value);
    const cushion = parseFloat(cushionInput.value);
    const turnover = parseFloat(turnoverInput.value);
    const m = computeModel(fundSize, cushion, turnover);

    // Slider Readouts & ARIA
    byId('fundSizeOut').textContent = '$' + fundSize + 'M';
    fundSizeInput.setAttribute('aria-valuetext', '$' + fundSize + ' million');

    byId('cushionOut').textContent = m.firstPct + '%';
    cushionInput.setAttribute('aria-valuetext', m.firstPct + ' percent first-loss cushion');

    byId('turnoverOut').textContent = turnover.toFixed(1) + '\u00d7/yr';
    turnoverInput.setAttribute('aria-valuetext', turnover.toFixed(1) + ' times per year capital recycling');

    // Sync preset active state
    presetBtns.forEach((btn) => {
      const p = PRESETS[btn.dataset.preset];
      const exact = p && p.fundSize === fundSize && p.cushion === m.firstPct && Math.abs(p.turnover - turnover) < 0.01;
      btn.classList.toggle('is-active', Boolean(exact));
    });

    /* --- Chart 1: Waterfall SVG Geometry (Non-Crossing Leaders) --- */
    const stackTop = 28;
    const stackHeight = 240;
    const stackBottom = stackTop + stackHeight;

    const hSenior = Math.round((stackHeight * m.seniorPct) / 100);
    const hMezz = Math.round((stackHeight * m.mezzPct) / 100);
    const hFirst = stackHeight - hSenior - hMezz;

    const ySenior = stackTop;
    const yMezz = stackTop + hSenior;
    const yFirst = yMezz + hMezz;

    byId('wfRectSenior').setAttribute('y', ySenior);
    byId('wfRectSenior').setAttribute('height', hSenior);

    byId('wfRectMezz').setAttribute('y', yMezz);
    byId('wfRectMezz').setAttribute('height', hMezz);

    byId('wfRectFirst').setAttribute('y', yFirst);
    byId('wfRectFirst').setAttribute('height', hFirst);

    byId('wfLineSM').setAttribute('y1', yMezz);
    byId('wfLineSM').setAttribute('y2', yMezz);
    byId('wfLineMF').setAttribute('y1', yFirst);
    byId('wfLineMF').setAttribute('y2', yFirst);

    // Senior labels centered cleanly
    const seniorMid = ySenior + hSenior / 2;
    byId('wfTxtSeniorName').setAttribute('y', Math.round(seniorMid - 5));
    byId('wfTxtSeniorMeta').setAttribute('y', Math.round(seniorMid + 14));
    byId('wfTxtSeniorMeta').textContent =
      fmtUsdM(m.seniorUsd, 1) + ' \u00b7 ' + m.seniorPct + '% \u00b7 ' + m.seniorNet.toFixed(1) + '% Net';

    // Mezzanine labels
    const mezzMid = yMezz + hMezz / 2;
    if (hMezz < 40) {
      byId('wfTxtMezzName').setAttribute('y', Math.round(mezzMid + 4));
      byId('wfTxtMezzName').textContent =
        'Mezz \u00b7 ' + fmtUsdM(m.mezzUsd, 1) + ' (' + m.mezzPct + '%)';
      byId('wfTxtMezzMeta').textContent = '';
    } else {
      byId('wfTxtMezzName').setAttribute('y', Math.round(mezzMid - 4));
      byId('wfTxtMezzName').textContent = 'Mezzanine Note';
      byId('wfTxtMezzMeta').setAttribute('y', Math.round(mezzMid + 13));
      byId('wfTxtMezzMeta').textContent =
        fmtUsdM(m.mezzUsd, 1) + ' \u00b7 ' + m.mezzPct + '% \u00b7 ' + m.mezzNet.toFixed(1) + '% Net';
    }

    // First-Loss labels (single line when bar height < 40px to guarantee zero clipping)
    const firstMid = yFirst + hFirst / 2;
    if (hFirst < 40) {
      byId('wfTxtFirstName').setAttribute('y', Math.round(firstMid + 4));
      byId('wfTxtFirstName').textContent =
        'First-Loss \u00b7 ' + fmtUsdM(m.firstUsd, 1) + ' (' + m.firstPct + '%)';
      byId('wfTxtFirstMeta').textContent = '';
    } else {
      byId('wfTxtFirstName').setAttribute('y', Math.round(firstMid - 4));
      byId('wfTxtFirstName').textContent = 'Catalytic First-Loss';
      byId('wfTxtFirstMeta').setAttribute('y', Math.round(firstMid + 13));
      byId('wfTxtFirstMeta').textContent =
        fmtUsdM(m.firstUsd, 1) + ' \u00b7 ' + m.firstPct + '% \u00b7 ' + m.firstNetPct.toFixed(1) + '% Net';
    }

    // Non-Crossing Subordination Bracket & Horizontal First-Loss Leader
    const firstMidInt = Math.round(firstMid);
    const upperAnchorY = Math.min(yMezz + 16, firstMidInt - 16);
    byId('wfBracketPath').setAttribute('d', 'M274 ' + yMezz + ' H284 V' + stackBottom + ' H274');
    byId('wfLeaderTop').setAttribute('d', 'M284 ' + upperAnchorY + ' H296 V88 H308');
    byId('wfLeaderBot').setAttribute('d', 'M284 ' + firstMidInt + ' H308');
    byId('wfBotDot').setAttribute('cx', '284');
    byId('wfBotDot').setAttribute('cy', String(firstMidInt));

    // Right Annotation Cards (Strictly bounded inside 510px max X)
    byId('waterfallShieldTag').textContent = m.subordinationPct + '% Senior Shield';
    byId('wfAnnotSeniorPct').textContent = m.subordinationPct + '% Buffer';
    byId('wfAnnotSeniorUsd').textContent = fmtUsdM(m.subordinationUsd, 1) + ' junior capital absorbs';
    byId('wfAnnotCovRatio').textContent = m.lossCoverageRatio.toFixed(1) + '\u00d7 Loss Cover';
    byId('wfAnnotTaSweep').textContent =
      m.taSweepUsd > 0.01
        ? 'Est. ' + fmtUsdM(m.taSweepUsd, 2) + '/yr TA & ESG sweep'
        : 'Net spread allocated to coupons';
    byId('wfBottomSum').textContent =
      'Corpus: ' + fmtUsdM(m.fundSize, 1) + ' USD \u00b7 Gross Yield: ' +
      m.grossYield.toFixed(1) + '% \u00b7 Net Pool: ' + m.netPoolPct.toFixed(1) + '%';
    byId('wfSpreadNote').textContent = 'Senior Spread: Ref + ' + m.seniorSpreadBps + ' bps';

    /* --- Chart 2: 5-Year Deployment & Cumulative SVG (Rock-Solid Baseline) --- */
    const plotTop = 34;
    const plotBottom = 254;
    const plotHeight = plotBottom - plotTop;
    const peakAnn = Math.max.apply(null, m.annual);
    const maxAnn = Math.max(100, Math.ceil((peakAnn * 1.72) / 20) * 20);
    const maxCum = Math.max(200, Math.ceil((m.total5Yr * 1.10) / 20) * 20);

    // Update axis ticks cleanly
    for (let t = 1; t <= 4; t++) {
      byId('depLY' + t).textContent = '$' + Math.round((maxAnn * t) / 4).toLocaleString('en-US') + 'M';
      byId('depRY' + t).textContent = '$' + Math.round((maxCum * t) / 4).toLocaleString('en-US') + 'M';
    }

    const xCenters = [97, 186, 275, 364, 453];
    const linePoints = [];
    const barLabelY = plotBottom - 6; // Consistent horizontal baseline across all 5 bars, guaranteed clear of Yr1 dot

    for (let i = 0; i < 5; i++) {
      const annVal = m.annual[i];
      const cumVal = m.cumulative[i];

      const barH = Math.max(28, Math.round((annVal / maxAnn) * plotHeight));
      const barY = plotBottom - barH;
      const dotY = Math.round(plotBottom - (cumVal / maxCum) * plotHeight);

      const barRect = byId('depBar' + i);
      barRect.setAttribute('y', barY);
      barRect.setAttribute('height', barH);

      // Anchored consistent baseline label inside every bar
      const barLabel = byId('depBarVal' + i);
      barLabel.setAttribute('y', barLabelY);
      barLabel.textContent = '$' + Math.round(annVal) + 'M';

      // Cumulative dot & non-straddling callout pill safely above dot & clear of bar top
      const dot = byId('depDot' + i);
      dot.setAttribute('cy', dotY);

      const pillH = 17;
      let pillY = dotY - 26;
      if (pillY < barY + 3 && pillY + pillH > barY - 3) {
        pillY = barY - pillH - 4;
      }
      pillY = Math.max(22, pillY);

      const cumLabelStr = '$' + Math.round(cumVal).toLocaleString('en-US') + 'M';
      const pillW = cumLabelStr.length >= 7 ? 62 : (cumLabelStr.length >= 6 ? 56 : 50);
      const pillBg = byId('depCumBg' + i);
      pillBg.setAttribute('x', xCenters[i] - pillW / 2);
      pillBg.setAttribute('y', pillY);
      pillBg.setAttribute('width', pillW);

      const cumTxt = byId('depCumVal' + i);
      cumTxt.setAttribute('y', pillY + 12);
      cumTxt.textContent = cumLabelStr;

      linePoints.push(xCenters[i] + ',' + dotY);
    }

    byId('depCumLine').setAttribute('points', linePoints.join(' '));
    byId('deployCumTag').textContent = fmtUsdM(m.total5Yr, 1) + ' 5-Yr Total';
    byId('depCycleDays').textContent = m.cycleDays + 'd';
    byId('depMultiplier').textContent = m.multiplier5Yr.toFixed(1) + '\u00d7';

    /* --- Real-Time Impact KPI Cards --- */
    byId('kpiSmes').textContent = fmtInt(m.smes);
    byId('kpiSmallholders').textContent = fmtInt(m.smallholders);
    byId('kpiFemalePct').textContent = m.femalePct + '%';
    byId('kpiTradeVol').textContent = fmtUsdM(m.steadyTradeVol, 1);
  }

  [fundSizeInput, cushionInput, turnoverInput].forEach((el) => {
    el.addEventListener('input', renderSimulator);
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      fundSizeInput.value = String(p.fundSize);
      cushionInput.value = String(p.cushion);
      turnoverInput.value = String(p.turnover);
      renderSimulator();
    });
  });

  /* ------------------------------------------------------------------------
     5. INTERACTIVE TRADE CORRIDOR MAP & COMMODITY EXPLORER (CLICK & KEYBOARD)
     ------------------------------------------------------------------------ */
  const corridorBtns = Array.from(document.querySelectorAll('.corridor-btn[data-region]'));
  const mapRegions = Array.from(document.querySelectorAll('.map-region[data-map-region]'));

  function selectRegion(regionKey) {
    const data = CORRIDOR_DATA[regionKey] || CORRIDOR_DATA.all;

    // Sync filter buttons
    corridorBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.region === regionKey));
    });

    // Sync SVG region fill states
    mapRegions.forEach((g) => {
      const r = g.dataset.mapRegion;
      if (regionKey === 'all') {
        g.classList.add('is-selected');
        g.classList.remove('is-dimmed');
      } else if (r === regionKey) {
        g.classList.add('is-selected');
        g.classList.remove('is-dimmed');
      } else {
        g.classList.remove('is-selected');
        g.classList.add('is-dimmed');
      }
    });

    // Update detail card text
    byId('mapActiveTag').textContent = data.tag;
    byId('corridorEyebrow').textContent = data.eyebrow;
    byId('corridorTitle').textContent = data.title;
    byId('corridorSummary').textContent = data.summary;
    byId('corridorWeight').textContent = data.weight;
    byId('corridorTenor').textContent = data.tenor;
    byId('corridorSmes').textContent = data.smes;

    // Rebuild commodity breakdown safely via DOM nodes
    const barsWrap = byId('commodityBars');
    barsWrap.replaceChildren();
    data.commodities.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'commodity-row';

      const meta = document.createElement('div');
      meta.className = 'commodity-meta';

      const left = document.createElement('span');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'commodity-name';
      nameSpan.textContent = item.name;
      const subSpan = document.createElement('span');
      subSpan.className = 'commodity-sub';
      subSpan.textContent = item.sub;
      left.appendChild(nameSpan);
      left.appendChild(subSpan);

      const pctSpan = document.createElement('span');
      pctSpan.className = 'commodity-pct';
      pctSpan.textContent = item.pct + '%';

      meta.appendChild(left);
      meta.appendChild(pctSpan);

      const track = document.createElement('div');
      track.className = 'commodity-track';

      const fill = document.createElement('div');
      fill.className = 'commodity-fill' + (item.tone === 'gold' ? ' is-gold' : item.tone === 'sage' ? ' is-sage' : '');
      fill.style.width = item.pct + '%';
      track.appendChild(fill);

      row.appendChild(meta);
      row.appendChild(track);
      barsWrap.appendChild(row);
    });

    // Rebuild port tags safely
    const portsWrap = byId('corridorPorts');
    portsWrap.replaceChildren();
    data.ports.forEach((portName) => {
      const tag = document.createElement('span');
      tag.className = 'port-tag';
      tag.textContent = portName;
      portsWrap.appendChild(tag);
    });
  }

  corridorBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectRegion(btn.dataset.region));
  });

  // Explicit click & keyboard activation only (preserves deliberate selection on pointer move)
  mapRegions.forEach((g) => {
    const activate = () => selectRegion(g.dataset.mapRegion);
    g.addEventListener('click', activate);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. TAB 2: PITCH DECK MASTER VIEWER (6 SLIDES + KEYBOARD ARROWS)
     ------------------------------------------------------------------------ */
  const slides = Array.from(document.querySelectorAll('.slide-frame[data-slide]'));
  const thumbBtns = Array.from(document.querySelectorAll('.thumb-btn[data-goto-slide]'));
  const prevSlideBtn = byId('prevSlideBtn');
  const nextSlideBtn = byId('nextSlideBtn');
  let currentSlide = 0;

  function goToSlide(index) {
    const total = slides.length;
    currentSlide = ((index % total) + total) % total;

    slides.forEach((el, i) => {
      el.classList.toggle('is-active', i === currentSlide);
    });

    thumbBtns.forEach((btn, i) => {
      btn.setAttribute('aria-current', String(i === currentSlide));
    });

    const slideNum = String(currentSlide + 1).padStart(2, '0');
    byId('slideCounter').textContent = 'SLIDE ' + slideNum + ' / 06';
    byId('slideCurrentTitle').textContent = slides[currentSlide].dataset.slideTitle || '';
  }

  if (prevSlideBtn && nextSlideBtn) {
    prevSlideBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextSlideBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  }

  thumbBtns.forEach((btn) => {
    btn.addEventListener('click', () => goToSlide(parseInt(btn.dataset.gotoSlide, 10)));
  });

  document.addEventListener('keydown', (e) => {
    if (activeTabKey !== 'deck') return;
    if (vdrModal.classList.contains('is-open')) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.activeElement && document.activeElement.closest('[role="tablist"]')) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    }
  });

  /* ------------------------------------------------------------------------
     7. ACCESSIBLE DATA ROOM MODAL (STRICT TAB FOCUS TRAP)
     ------------------------------------------------------------------------ */
  const vdrModal = byId('vdrModal');
  const modalDialog = vdrModal.querySelector('.modal-dialog');
  const closeModalBtn = byId('closeModalBtn');
  const docPanels = Array.from(document.querySelectorAll('.modal-doc-panel[data-doc-panel]'));
  let lastTriggerEl = null;

  function getModalFocusable() {
    return Array.from(
      modalDialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function openModal(docKey, triggerEl) {
    const meta = DOC_META[docKey];
    if (!meta) return;
    lastTriggerEl = triggerEl || null;

    byId('vdrModalEyebrow').textContent = meta.eyebrow;
    byId('vdrModalTitle').textContent = meta.title;

    docPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.docPanel === docKey);
    });

    vdrModal.classList.add('is-open');
    vdrModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeModalBtn.focus();
  }

  function closeModal() {
    if (!vdrModal.classList.contains('is-open')) return;
    vdrModal.classList.remove('is-open');
    vdrModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl) {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('[data-open-doc]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openDoc, btn));
  });

  closeModalBtn.addEventListener('click', closeModal);
  vdrModal.addEventListener('click', (e) => {
    if (e.target === vdrModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!vdrModal.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = getModalFocusable();
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!modalDialog.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     8. TAB 3 PRINT HANDLER & TAB 4 TOKEN COPY TOAST (CLIPBOARD-SAFE)
     ------------------------------------------------------------------------ */
  const printBtn = byId('printTeaserBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  const copyToast = byId('copyToast');
  let toastTimer = null;

  function showToast(msg) {
    copyToast.textContent = msg;
    copyToast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      copyToast.classList.remove('is-visible');
    }, 2000);
  }

  document.querySelectorAll('.copy-hex-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.dataset.copy;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(hex).then(
            () => showToast('Copied token ' + hex),
            () => showToast('Token: ' + hex)
          );
        } else {
          showToast('Token: ' + hex);
        }
      } catch (_err) {
        showToast('Token: ' + hex);
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. INITIAL HYDRATION
     ------------------------------------------------------------------------ */
  renderSimulator();
  selectRegion('all');
  goToSlide(0);
})();
