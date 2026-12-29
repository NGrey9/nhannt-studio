import {
  ESO_STRANDS,
  ESO_INDICATORS,
  COMMISSIONING_PRIORITIES,
  OXFORDSHIRE_SITES,
  esc,
  wilsonInterval,
  modelMidwifeWorkloadAndValue,
  scoreReplicationSite,
  evaluateConsentRecord,
  scrubSpecialCategoryPii,
  exportIndicatorsToCsv,
  sanitizeExportPath,
} from './engine.mjs';

const $ = (id) => document.getElementById(id);

function initTabs() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  function activate(btn) {
    for (const t of tabs) t.setAttribute('aria-selected', String(t === btn));
    for (const p of panels) {
      p.classList.toggle('is-active', p.id === btn.getAttribute('aria-controls'));
    }
  }
  for (const btn of tabs) {
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(btn);
      if (e.key === 'ArrowRight') { e.preventDefault(); const n = tabs[(idx + 1) % tabs.length]; n.focus(); activate(n); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(idx - 1 + tabs.length) % tabs.length]; n.focus(); activate(n); }
    });
  }
}

function renderStrands() {
  const grid = $('strandGrid');
  grid.innerHTML = ESO_STRANDS.map((s) => `
    <div class="strand-card">
      <div class="strand-code">ITT ${esc(s.code)} &bull; ${esc(s.domain)}</div>
      <div class="strand-name">${esc(s.name)}</div>
      <p class="strand-desc">${esc(s.description)}</p>
    </div>
  `).join('');

  const strandSelect = $('strandFilter');
  strandSelect.innerHTML = '<option value="ALL">All 7 Strands</option>' + ESO_STRANDS.map((s) => (
    `<option value="${esc(s.id)}">${esc(s.code)} — ${esc(s.name)}</option>`
  )).join('');
}

function renderIndicators() {
  const lvl = $('levelFilter').value;
  const st = $('strandFilter').value;
  const filtered = ESO_INDICATORS.filter((i) => (lvl === 'ALL' || i.level === lvl) && (st === 'ALL' || i.strand === st));

  $('indicatorTbody').innerHTML = filtered.map((ind) => {
    const w = wilsonInterval(ind.illustrativeK, ind.illustrativeN);
    const badgeCls = w.suppressed ? 'clay' : (ind.level === 'D' ? 'nhs' : '');
    return `
      <tr>
        <td><strong>${esc(ind.id)}</strong></td>
        <td><span class="badge ${esc(badgeCls)}">${esc(ind.level)} / ${esc(ind.strand)}</span></td>
        <td>${esc(ind.indicator)}</td>
        <td style="font-family:var(--font-mono); font-size:12px;">${esc(w.display)}</td>
        <td>${esc(ind.tool)} <span style="color:var(--ink-muted);">(${esc(ind.cadence)})</span></td>
      </tr>
    `;
  }).join('');

  renderMelChart(filtered.slice(0, 10));
}

function renderMelChart(items) {
  const rowH = 28;
  const padTop = 26;
  const padLeft = 52;
  const padRight = 98;
  const barW = 290;
  const width = padLeft + barW + padRight;
  const height = padTop + Math.max(1, items.length) * rowH + 22;

  const bars = items.map((ind, idx) => {
    const y = padTop + idx * rowH;
    const w = wilsonInterval(ind.illustrativeK, ind.illustrativeN);
    if (w.suppressed) {
      return `
        <text x="6" y="${y + 16}" font-size="11" font-weight="700" fill="#1A211E">${esc(ind.id)}</text>
        <rect x="${padLeft}" y="${y + 4}" width="${barW}" height="16" rx="4" fill="#F1ECE1" stroke="#8C2D19" stroke-dasharray="4 3" />
        <text x="${padLeft + 8}" y="${y + 15}" font-size="10.5" font-weight="700" fill="#8C2D19">GDPR Art. 9 Suppressed (n=${esc(w.n)} &lt; 10)</text>
      `;
    }
    const px = (v) => padLeft + (v / 100) * barW;
    const fill = ind.level === 'D' ? '#0E4178' : (ind.level === 'B' ? '#8C2D19' : '#174534');
    return `
      <text x="6" y="${y + 16}" font-size="11" font-weight="700" fill="#1A211E">${esc(ind.id)}</text>
      <rect x="${padLeft}" y="${y + 4}" width="${barW}" height="16" rx="4" fill="#EFECE4" />
      <rect x="${padLeft}" y="${y + 4}" width="${Math.max(4, (w.rate / 100) * barW).toFixed(1)}" height="16" rx="4" fill="${fill}" />
      <line x1="${px(w.low).toFixed(1)}" y1="${y + 12}" x2="${px(w.high).toFixed(1)}" y2="${y + 12}" stroke="#FFFFFF" stroke-width="2.2" />
      <line x1="${px(w.low).toFixed(1)}" y1="${y + 7}" x2="${px(w.low).toFixed(1)}" y2="${y + 17}" stroke="#1A211E" stroke-width="1.6" />
      <line x1="${px(w.high).toFixed(1)}" y1="${y + 7}" x2="${px(w.high).toFixed(1)}" y2="${y + 17}" stroke="#1A211E" stroke-width="1.6" />
      <text x="${padLeft + barW + 8}" y="${y + 15}" font-size="10.5" font-weight="700" fill="#1A211E">${esc(w.rate)}% [${esc(w.low)}–${esc(w.high)}]</text>
    `;
  }).join('');

  $('melChartBox').innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Illustrative Equal Start Oxford outcome rates with Wilson 95% confidence intervals">
      <text x="${padLeft}" y="15" font-size="11" font-weight="700" fill="#46514C">Outcome % with Wilson 95% CI whiskers (first 10 filtered indicators)</text>
      ${bars}
    </svg>
  `;
}

function renderValueModel() {
  const familiesPerYear = Number($('slFamilies').value);
  const socialMinsDivertedPerFamily = Number($('slMins').value);
  const avoidedDnaPerFamily = Number($('slDna').value);
  const optimismBiasPct = Number($('slBias').value);

  $('valFamilies').textContent = `${familiesPerYear} families`;
  $('valMins').textContent = `${socialMinsDivertedPerFamily} min`;
  $('valDna').textContent = `${avoidedDnaPerFamily.toFixed(1)} appts`;
  $('valBias').textContent = `${optimismBiasPct}%`;

  const m = modelMidwifeWorkloadAndValue({
    familiesPerYear,
    socialMinsDivertedPerFamily,
    avoidedDnaPerFamily,
    optimismBiasPct,
  });

  $('kpiMidwifeHrs').textContent = `${m.conservativeMidwifeHours} hrs/yr`;

  const fmtGbp = (n) => `£${Number(n).toLocaleString('en-GB')}`;
  $('valueTiersBox').innerHTML = `
    <div class="tier-box">
      <div class="tier-title">Tier 1 — Redeployable Community Midwife Capacity (Non-Cashable)</div>
      <div class="tier-num">${esc(m.conservativeMidwifeHours)} hrs/yr (${esc(m.midwifeFteEquivalent)} WTE) &bull; ${esc(fmtGbp(m.tier1NonCashableGbp))}</div>
      <p class="tier-desc">${esc(m.tier1Label)} (after ${esc(m.optimismBiasPct)}% optimism haircut; £58/hr PSSRU reference).</p>
    </div>
    <div class="tier-box nhs">
      <div class="tier-title">Tier 2 — Avoided DNA &amp; Interpreter Re-Booking Operational Friction</div>
      <div class="tier-num">${esc(m.conservativeDnaAvoided)} appts/yr &bull; ${esc(fmtGbp(m.tier2AvoidedRebookingGbp))}</div>
      <p class="tier-desc">${esc(m.tier2Label)} (£115 indicative community antenatal + interpreter slot).</p>
    </div>
    <div class="tier-box clay">
      <div class="tier-title">Tier 3 — Unmonetised Perinatal Equity &amp; First 1,001 Days Value</div>
      <div class="tier-num">Combined Tier 1+2 Reference: ${esc(fmtGbp(m.totalConservativeSystemValueGbp))}/yr (${esc(m.conservativeValueRatio)}x indic. hub)</div>
      <p class="tier-desc">Explicitly unmonetised to prevent over-claiming: ${esc(m.tier3Unmonetised.join(' | '))}</p>
    </div>
  `;

  const maxV = Math.max(m.annualEsoCostGbp, m.totalConservativeSystemValueGbp, 1);
  const w1 = Math.round((m.tier1NonCashableGbp / maxV) * 270);
  const w2 = Math.round((m.tier2AvoidedRebookingGbp / maxV) * 270);
  const wCost = Math.round((m.annualEsoCostGbp / maxV) * 270);

  $('valueChartBox').innerHTML = `
    <svg viewBox="0 0 490 116" role="img" aria-label="Conservative NHS system value compared to indicative annual hub operating envelope">
      <text x="8" y="16" font-size="11" font-weight="700" fill="#46514C">Separated Value vs. Indicative Annual Hub Envelope (GBP)</text>
      <text x="8" y="45" font-size="11" font-weight="700" fill="#1A211E">Tier 1+2 Value</text>
      <rect x="112" y="31" width="${w1}" height="20" rx="3" fill="#174534" />
      <rect x="${112 + w1}" y="31" width="${w2}" height="20" rx="3" fill="#0E4178" />
      <text x="${118 + w1 + w2}" y="45" font-size="11" font-weight="700" fill="#1A211E">${esc(fmtGbp(m.totalConservativeSystemValueGbp))}</text>
      <text x="8" y="80" font-size="11" font-weight="700" fill="#1A211E">Indic. Hub Cost</text>
      <rect x="112" y="66" width="${wCost}" height="20" rx="3" fill="#8C2D19" />
      <text x="${118 + wCost}" y="80" font-size="11" font-weight="700" fill="#1A211E">${esc(fmtGbp(m.annualEsoCostGbp))}</text>
      <rect x="112" y="96" width="10" height="10" fill="#174534" /><text x="126" y="105" font-size="10" fill="#46514C">Tier 1 Midwife Capacity</text>
      <rect x="265" y="96" width="10" height="10" fill="#0E4178" /><text x="279" y="105" font-size="10" fill="#46514C">Tier 2 DNA/Interp Friction</text>
    </svg>
  `;
}

function renderPolicyAndReplication() {
  $('policyTbody').innerHTML = COMMISSIONING_PRIORITIES.map((p) => `
    <tr>
      <td><strong>${esc(p.priority)}</strong></td>
      <td>${esc(p.policyAnchor)}</td>
      <td><span class="badge nhs">${esc(p.buyers)}</span></td>
      <td>${esc(p.esoEvidence)}</td>
    </tr>
  `).join('');

  const scored = OXFORDSHIRE_SITES.map(scoreReplicationSite);
  $('repTbody').innerHTML = scored.map((s) => `
    <tr>
      <td><strong>${esc(s.name)}</strong><div style="font-size:11.5px; color:var(--ink-muted);">${esc(s.status)}</div></td>
      <td><span class="badge ${s.readinessPct >= 80 ? '' : 'clay'}">${esc(s.readinessPct)}% (${esc(s.rawScore)}/25)</span></td>
      <td style="font-family:var(--font-mono);">${esc(s.familiesYr)}</td>
      <td style="font-family:var(--font-mono);">£${esc(s.costPerFamily.toLocaleString('en-GB'))}</td>
      <td>${esc(s.note)}</td>
    </tr>
  `).join('');

  const rowsSvg = scored.map((s, idx) => {
    const y = 26 + idx * 30;
    const fill = s.readinessPct >= 80 ? '#174534' : (s.readinessPct >= 60 ? '#0E4178' : '#8C2D19');
    return `
      <text x="6" y="${y + 15}" font-size="11" font-weight="700" fill="#1A211E">${esc(s.id.toUpperCase())}</text>
      <rect x="82" y="${y + 3}" width="280" height="16" rx="4" fill="#EFECE4" />
      <rect x="82" y="${y + 3}" width="${Math.round((s.readinessPct / 100) * 280)}" height="16" rx="4" fill="${fill}" />
      <text x="368" y="${y + 15}" font-size="11" font-weight="700" fill="#1A211E">${esc(s.readinessPct)}% &bull; ${esc(s.band)}</text>
    `;
  }).join('');

  $('repChartBox').innerHTML = `
    <svg viewBox="0 0 540 156" role="img" aria-label="Oxfordshire locality replication readiness comparison">
      <text x="82" y="15" font-size="11" font-weight="700" fill="#46514C">Replication Readiness Score (% of 25-point Prerequisite Rubric)</text>
      ${rowsSvg}
    </svg>
  `;
}

function renderConsent() {
  const res = evaluateConsentRecord({
    serviceSupport: true,
    pseudonymisedMel: $('chkMel').checked,
    livedExperienceStory: $('chkStory').checked,
    withdrawn: $('chkWithdraw').checked,
    preferredLanguage: $('selLang').value,
  });
  $('consentOut').textContent = JSON.stringify(res, null, 2);
}

function renderPiiScrub() {
  const res = scrubSpecialCategoryPii($('piiInput').value);
  $('piiOut').textContent = `Redacted (${res.totalRedactions} items — ${JSON.stringify(res.counts)}):\n${res.scrubbed}`;
}

function renderPathCheck() {
  const res = sanitizeExportPath($('exportSlug').value);
  $('pathOut').textContent = `Export Path Check: ${res.ok ? 'PASS' : 'BLOCKED'} — ${res.reason}${res.safeName ? ` (${res.safeName})` : ''}`;
}

function init() {
  initTabs();
  renderStrands();
  renderIndicators();
  renderValueModel();
  renderPolicyAndReplication();
  renderConsent();
  renderPiiScrub();
  renderPathCheck();

  $('levelFilter').addEventListener('change', renderIndicators);
  $('strandFilter').addEventListener('change', renderIndicators);
  $('exportCsvBtn').addEventListener('click', () => {
    const csv = exportIndicatorsToCsv(ESO_INDICATORS);
    $('csvPreview').textContent = csv.split('\n').slice(0, 6).join('\n') + `\n... (${ESO_INDICATORS.length} total rows, OWASP CWE-1236 neutralised)`;
  });

  for (const id of ['slFamilies', 'slMins', 'slDna', 'slBias']) {
    $(id).addEventListener('input', renderValueModel);
  }
  for (const id of ['chkMel', 'chkStory', 'chkWithdraw', 'selLang']) {
    $(id).addEventListener('change', renderConsent);
  }
  $('runScrubBtn').addEventListener('click', renderPiiScrub);
  $('checkPathBtn').addEventListener('click', renderPathCheck);
}

init();
