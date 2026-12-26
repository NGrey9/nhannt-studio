import { redactPhi } from '../engine/phi_redactor.mjs';
import {
  DEMO_PATIENTS,
  RED_FLAG_RULES,
  buildFhirHandoff,
  createCallSession,
  getGreetingCopy,
  handleDtmfDigit,
  handleInterrupt,
  handlePromptTurn,
} from '../engine/triage_engine.mjs';

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const state = {
  session: createCallSession({ patientId: 'PT_4821', language: 'en-US' }),
  wireFrames: [],
  ws: null,
  wsConnected: false,
  speakingTimer: null,
};

function clearEl(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

function el(tag, attrs = {}, text = '') {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else n.setAttribute(k, v);
  }
  if (text !== '') n.textContent = text;
  return n;
}

function logWire(dir, frame, isAlert = false) {
  state.wireFrames.push({
    ts: new Date().toISOString().slice(11, 23),
    dir,
    frame,
    isAlert,
  });
  renderWire();
}

function drawWaveform(active = false, alert = false) {
  const svg = $('#wave-svg');
  clearEl(svg);
  const bars = 26;
  const color = alert ? '#dc2626' : active ? '#1d4ed8' : '#94a3b8';
  for (let i = 0; i < bars; i++) {
    const x = 4 + i * 8.2;
    const h = active ? 8 + ((i * 7 + (alert ? 11 : 5)) % 18) : 4 + ((i * 3) % 6);
    const y = (32 - h) / 2;
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', x.toFixed(1));
    rect.setAttribute('y', y.toFixed(1));
    rect.setAttribute('width', '4.2');
    rect.setAttribute('height', String(h));
    rect.setAttribute('rx', '2');
    rect.setAttribute('fill', color);
    svg.appendChild(rect);
  }
}

function pulseSpeaking(label, isAlert = false) {
  if (state.speakingTimer) clearTimeout(state.speakingTimer);
  drawWaveform(true, isAlert);
  $('#wave-status').textContent = label;
  state.speakingTimer = setTimeout(() => {
    drawWaveform(false, isAlert);
    $('#wave-status').textContent = isAlert ? '911 TRANSFER INITIATED · CALL HANDED OFF' : 'LISTENING · Ready for speech or DTMF';
  }, 1800);
}

function renderAll() {
  const s = state.session;
  const patient = DEMO_PATIENTS[s.patientId] || DEMO_PATIENTS.PT_4821;

  // KPIs
  const esiMap = {
    1: { text: 'ESI-1 911 ALERT', cls: 'kpi-val mono crimson', pill: 'LEVEL 1 · 911 EMERGENCY', badge: 'badge crimson', sub: s.redFlag?.label || 'Immediate 911' },
    2: { text: 'ESI-2 EMERGENT', cls: 'kpi-val mono crimson', pill: 'LEVEL 2 · EMERGENT', badge: 'badge crimson', sub: s.redFlag?.label || 'Urgent 911' },
    3: { text: 'ESI-3 Urgent', cls: 'kpi-val mono amber', pill: 'LEVEL 3 · SAME-DAY', badge: 'badge amber', sub: 'Same-Day Telehealth' },
    4: { text: 'ESI-4 Routine', cls: 'kpi-val mono cobalt', pill: 'LEVEL 4 · ROUTINE', badge: 'badge teal', sub: 'Deterministic Safety' },
    5: { text: 'ESI-5 Info', cls: 'kpi-val mono teal', pill: 'LEVEL 5 · INFO', badge: 'badge teal', sub: 'General Intake' },
  };
  const info = esiMap[s.esiLevel] || esiMap[4];
  $('#kpi-esi').textContent = info.text;
  $('#kpi-esi').className = info.cls;
  $('#kpi-esi-sub').textContent = info.sub;
  $('#esi-pill').textContent = info.pill;
  $('#esi-pill').className = info.badge;

  $$('.esi-step').forEach((step) => {
    step.classList.toggle('active', Number(step.dataset.esi) === s.esiLevel);
  });

  $('#kpi-lang').textContent = s.language;
  $('#kpi-lang-sub').textContent = `${s.languageSwitches} live switch${s.languageSwitches === 1 ? '' : 'es'}`;

  if (s.dobVerified) {
    $('#kpi-dtmf').textContent = 'VERIFIED';
    $('#kpi-dtmf').className = 'kpi-val mono teal';
    $('#kpi-dtmf-sub').textContent = 'Constant-time match';
    $('#dtmf-pill').textContent = 'VERIFIED · 8/8';
    $('#dtmf-pill').className = 'badge teal';
  } else if (s.dtmfLocked) {
    $('#kpi-dtmf').textContent = 'LOCKED';
    $('#kpi-dtmf').className = 'kpi-val mono crimson';
    $('#kpi-dtmf-sub').textContent = '3-strike safeguard';
    $('#dtmf-pill').textContent = 'LOCKED (3/3)';
    $('#dtmf-pill').className = 'badge crimson';
  } else {
    $('#kpi-dtmf').textContent = s.dtmfBuffer.length ? `${s.dtmfBuffer.length}/8 DIGITS` : 'PENDING';
    $('#kpi-dtmf').className = 'kpi-val mono';
    $('#kpi-dtmf-sub').textContent = '8-digit DTMF DOB';
    $('#dtmf-pill').textContent = `${s.dtmfBuffer.length} / 8 DIGITS`;
    $('#dtmf-pill').className = 'badge cobalt';
  }

  $('#kpi-barge-sub').textContent = `${s.bargeInCount} interrupt${s.bargeInCount === 1 ? '' : 's'} · AbortCtrl`;
  $('#kpi-phi').textContent = `${s.redactionsTotal} Scrubbed`;
  const shortMed = patient.activeRx.medication.split(' ').slice(0, 2).join(' ');
  $('#patient-strip').textContent = `DEMO FIXTURE · ${patient.id} · ${patient.displayName.split(' ')[0]} · ${shortMed} · DOB ${patient.dobDigits}`;

  // DOB pips
  const pips = $('#dob-pips');
  clearEl(pips);
  for (let i = 0; i < 8; i++) {
    const filled = s.dobVerified || i < s.dtmfBuffer.length;
    const cls = s.dobVerified ? 'dob-pip verified' : filled ? 'dob-pip filled' : 'dob-pip';
    pips.appendChild(el('div', { class: cls }, filled ? '•' : ''));
  }

  // Transcript
  const box = $('#transcript-box');
  clearEl(box);
  for (const m of s.transcript) {
    const cls = m.alert ? 'msg alert' : `msg ${m.role}`;
    const card = el('div', { class: cls });
    if (m.role !== 'system') {
      const meta = el('div', { class: 'msg-meta' });
      meta.appendChild(el('span', {}, m.role === 'agent' ? 'CareLine AI Agent' : `Caller (${m.lang})`));
      if (m.dtmfMasked) meta.appendChild(el('span', { class: 'badge cobalt' }, 'DTMF MASKED'));
      else if (m.redacted) meta.appendChild(el('span', { class: 'badge teal' }, 'PHI REDACTED'));
      if (m.alert) meta.appendChild(el('span', { class: 'badge crimson' }, '911 PROTOCOL'));
      card.appendChild(meta);
    }
    card.appendChild(el('div', {}, m.text));
    box.appendChild(card);
  }
  box.scrollTop = box.scrollHeight;

  // TwiML & FHIR Handoff
  const host = window.location.host || 'careline-demo.example.com';
  const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  $('#twiml-preview').textContent =
    `<?xml version="1.0" encoding="UTF-8"?>\n<Response>\n  <Connect>\n    <ConversationRelay\n      url="${wsProto}//${host}/ws/conversation-relay"\n      language="${s.language}"\n      dtmfDetection="true"\n      interruptible="true" />\n  </Connect>\n</Response>`;
  $('#fhir-preview').textContent = JSON.stringify(buildFhirHandoff(s), null, 2);
}

function renderWire() {
  const box = $('#wire-log');
  clearEl(box);
  $('#wire-count-pill').textContent = `${state.wireFrames.length} FRAMES`;
  for (const item of state.wireFrames.slice(-40)) {
    const cls = `wire-entry ${item.dir === 'OUT' ? 'out' : ''} ${item.isAlert ? 'alert' : ''}`;
    box.appendChild(el('div', { class: cls }, `[${item.ts}] ${item.dir} ${JSON.stringify(item.frame)}`));
  }
  box.scrollTop = box.scrollHeight;
}

function renderSafetyMatrix() {
  const list = $('#rules-list');
  clearEl(list);
  const pill = $('#rules-count-pill');
  if (pill) pill.textContent = `${RED_FLAG_RULES.length} ACTIVE PROTOCOLS`;
  for (const r of RED_FLAG_RULES) {
    const card = el('div', { class: 'rule-card' });
    const top = el('div', { class: 'rule-top' });
    top.appendChild(el('span', { class: 'rule-name' }, r.label));
    top.appendChild(el('span', { class: 'badge crimson' }, `ESI-${r.esi} · ${r.id}`));
    card.appendChild(top);
    card.appendChild(el('div', { class: 'rule-proto mono' }, `Protocol: ${r.protocol} · Trigger families: ${r.patterns.length} multilingual rules (EN/ES/VI)`));
    list.appendChild(card);
  }
  runPhiPlayground();
}

function runPhiPlayground() {
  const raw = $('#phi-test-input').value || '';
  const out = redactPhi(raw, ['04191978', '11082019']);
  $('#phi-test-output').textContent = out.text || '(empty)';
  $('#redactor-pill').textContent = out.redactions
    ? `${out.redactions} SCRUBBED · ${out.categories.length} TYPES`
    : '0 SCRUBBED · CLEAN';
}

function startFreshCall({ patientId = 'PT_4821', language = 'en-US' } = {}) {
  state.session = createCallSession({ patientId, language });
  state.wireFrames = [];
  const greeting = getGreetingCopy(language);
  state.session.transcript.push({ role: 'agent', text: greeting, lang: language });
  logWire('IN', { type: 'setup', callSid: state.session.callSid, customParameters: { patientId, language } });
  logWire('OUT', { type: 'text', token: greeting, last: true });
  renderAll();
  pulseSpeaking('GREETING PLAYED · Listening');
}

function sendVoicePrompt(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  const scrubPreview = redactPhi(clean, [DEMO_PATIENTS[state.session.patientId].dobDigits]);
  logWire('IN', { type: 'prompt', voicePrompt: scrubPreview.text, lang: state.session.language });
  const res = handlePromptTurn(state.session, clean);
  for (const act of res.actions) {
    logWire('OUT', act, Boolean(res.redFlag));
  }
  renderAll();
  pulseSpeaking(res.redFlag ? `RED-FLAG OVERRIDE (${res.redFlag.ruleId})` : `STREAMED RESPONSE (${state.session.language})`, Boolean(res.redFlag));
}

function dialDigit(digit) {
  logWire('IN', { type: 'dtmf', digit: digit === '*' ? '*' : '•' });
  const res = handleDtmfDigit(state.session, digit);
  for (const act of res.actions) {
    logWire('OUT', act, res.status === 'locked');
  }
  renderAll();
  if (res.status === 'verified') pulseSpeaking('DTMF DOB VERIFIED · ORDER AUTHORIZED');
  else if (res.status === 'mismatch') pulseSpeaking(`DTMF MISMATCH · ${res.attemptsRemaining} LEFT`, true);
  else if (res.status === 'locked') pulseSpeaking('DTMF LOCKED · HUMAN HANDOFF', true);
}

function triggerBargeIn() {
  logWire('IN', { type: 'interrupt', utteranceUntilInterrupt: 'CareLine Clinical Triage. This line is...' }, true);
  handleInterrupt(state.session, 'CareLine Clinical Triage. This line is...');
  renderAll();
  pulseSpeaking('ABORTCONTROLLER FIRED (<5ms) · LISTENING', true);
}

function runScenario(kind) {
  $$('[data-scenario]').forEach((b) => b.classList.toggle('active', b.dataset.scenario === kind));
  if (kind === 'refill') {
    startFreshCall({ patientId: 'PT_4821', language: 'en-US' });
    sendVoicePrompt('Hi, I need a refill for my Lisinopril 10mg prescription. My callback is 415-555-0194.');
  } else if (kind === 'cardiac') {
    startFreshCall({ patientId: 'PT_4821', language: 'en-US' });
    triggerBargeIn();
    sendVoicePrompt('Stop — I have crushing chest pain radiating down my left arm right now!');
  } else if (kind === 'pediatric') {
    startFreshCall({ patientId: 'PT_7319', language: 'en-US' });
    sendVoicePrompt('Xin chào, con tôi bị sốt 38.9 độ từ tối qua, chuyển sang tiếng Việt giúp tôi.');
  }
}

function wireUi() {
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      $$('.tab-btn').forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      $$('.panel').forEach((p) => p.classList.toggle('active', p.id === `view-${target}`));
    });
  });

  $$('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => runScenario(btn.dataset.scenario));
  });

  $('#prompt-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#caller-input');
    const val = inp.value.trim();
    if (!val) return;
    inp.value = '';
    sendVoicePrompt(val);
  });

  $('#btn-barge-in').addEventListener('click', triggerBargeIn);
  $('#btn-reset-call').addEventListener('click', () => startFreshCall({ patientId: 'PT_4821', language: 'en-US' }));

  $$('.kp-btn[data-digit]').forEach((btn) => {
    btn.addEventListener('click', () => dialDigit(btn.dataset.digit));
  });

  $('#btn-autofill-dob').addEventListener('click', () => {
    const dob = DEMO_PATIENTS[state.session.patientId].dobDigits;
    state.session.dtmfBuffer = '';
    for (const ch of dob) dialDigit(ch);
  });

  $('#phi-test-input').addEventListener('input', runPhiPlayground);

  $('#btn-copy-handoff').addEventListener('click', async () => {
    const btn = $('#btn-copy-handoff');
    try {
      await navigator.clipboard.writeText($('#fhir-preview').textContent);
      btn.textContent = 'Copied ✓';
      setTimeout(() => { btn.textContent = 'Copy JSON'; }, 1400);
    } catch {
      btn.textContent = 'Ready';
    }
  });
}

function init() {
  wireUi();
  renderSafetyMatrix();
  drawWaveform(false, false);
  // Launch directly into the live Refill scenario with PHI phone auto-redaction visible on first paint!
  runScenario('refill');
}

init();
