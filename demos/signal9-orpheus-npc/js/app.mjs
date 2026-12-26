// Signal 9 // Station Orpheus — Interactive Voice-First NPC Switchboard Controller.
// Connects to real local Twilio ConversationRelay backend on localhost, and runs zero-404 standalone on static GitHub Pages.
import {
  buildFlightRecorderPayload,
  createOrpheusSession,
  handleDtmf,
  handleInterrupt,
  processCallerPrompt,
  QUICK_PROMPTS,
} from '../engine/orpheus_npc.mjs';
import { createRadioAudio } from './audio.mjs';
import { createOscilloscope } from './oscilloscope.mjs';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function isLocalApiHost() {
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '::1';
}

const dom = {
  connPill: document.getElementById('connPill'),
  btnVoiceToggle: document.getElementById('btnVoiceToggle'),
  btnSfxToggle: document.getElementById('btnSfxToggle'),
  btnResetLine: document.getElementById('btnResetLine'),
  kpiEmotion: document.getElementById('kpiEmotion'),
  kpiBpm: document.getElementById('kpiBpm'),
  kpiO2: document.getElementById('kpiO2'),
  o2BarFill: document.getElementById('o2BarFill'),
  kpiHullOrbit: document.getElementById('kpiHullOrbit'),
  kpiTrustAct: document.getElementById('kpiTrustAct'),
  endingPill: document.getElementById('endingPill'),
  rectReactor: document.getElementById('rectReactor'),
  lblReactor: document.getElementById('lblReactor'),
  rectScrubber: document.getElementById('rectScrubber'),
  lblScrubber: document.getElementById('lblScrubber'),
  rectAirlock: document.getElementById('rectAirlock'),
  lblAirlock: document.getElementById('lblAirlock'),
  lblBridge: document.getElementById('lblBridge'),
  dishArc: document.getElementById('dishArc'),
  svgPowerBus: document.getElementById('svgPowerBus'),
  pinBridge: document.getElementById('pinBridge'),
  pinReactor: document.getElementById('pinReactor'),
  pinScrubber: document.getElementById('pinScrubber'),
  pinAirlock: document.getElementById('pinAirlock'),
  speakingIndicator: document.getElementById('speakingIndicator'),
  scopeCanvas: document.getElementById('scopeCanvas'),
  transcriptFeed: document.getElementById('transcriptFeed'),
  quickPromptRow: document.getElementById('quickPromptRow'),
  promptForm: document.getElementById('promptForm'),
  promptInput: document.getElementById('promptInput'),
  btnMic: document.getElementById('btnMic'),
  btnInterrupt: document.getElementById('btnInterrupt'),
  dtmfBufferLed: document.getElementById('dtmfBufferLed'),
  dtmfKeys: Array.from(document.querySelectorAll('.dtmf-key')),
  macroPills: Array.from(document.querySelectorAll('.macro-pill')),
  tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
  tabMission: document.getElementById('tabMission'),
  tabWire: document.getElementById('tabWire'),
  tabPhone: document.getElementById('tabPhone'),
  endEscape: document.getElementById('endEscape'),
  endBroadcast: document.getElementById('endBroadcast'),
  endLost: document.getElementById('endLost'),
  codesList: document.getElementById('codesList'),
  statBarge: document.getElementById('statBarge'),
  statGuard: document.getElementById('statGuard'),
  btnExportReceipt: document.getElementById('btnExportReceipt'),
  receiptHash: document.getElementById('receiptHash'),
  wireFeed: document.getElementById('wireFeed'),
  twilioModeReadout: document.getElementById('twilioModeReadout'),
  outboundForm: document.getElementById('outboundForm'),
  outboundPhoneInput: document.getElementById('outboundPhoneInput'),
  outboundNotice: document.getElementById('outboundNotice'),
};

const audio = createRadioAudio();
const scope = createOscilloscope(dom.scopeCanvas);

let useLocalApi = isLocalApiHost();
let session = createOrpheusSession('ORPHEUS-LIVE-01');
let isSpeaking = false;
let recognition = null;
let callGeneration = 0;

function emotionClass(em) {
  if (em === 'CRITICAL' || em === 'PANICKED') return 'crimson';
  if (em === 'RELIEVED' || em === 'FOCUSED') return 'teal';
  return 'amber';
}

function renderAll() {
  const s = session;
  const eCls = emotionClass(s.emotion);
  dom.kpiEmotion.textContent = s.emotion;
  dom.kpiEmotion.className = `bio-val ${eCls}`;
  dom.kpiBpm.textContent = `${Math.round(s.heartBpm)} BPM`;
  dom.kpiBpm.className = `bio-val ${s.heartBpm >= 120 ? 'crimson' : s.heartBpm <= 88 ? 'teal' : 'amber'}`;

  const o2 = Math.round(s.oxygenPct);
  dom.kpiO2.textContent = `${o2}%`;
  dom.o2BarFill.style.width = `${Math.max(0, Math.min(100, o2))}%`;
  dom.o2BarFill.className = `mini-bar-fill ${o2 <= 22 ? 'crimson' : o2 >= 55 ? 'teal' : 'amber'}`;

  dom.kpiHullOrbit.textContent = `${Math.round(s.hullPct)}% · ${Number(s.orbitMinutes).toFixed(1)}m`;
  const actRoman = s.act === 3 ? 'III' : s.act === 2 ? 'II' : 'I';
  dom.kpiTrustAct.textContent = `${Math.round(s.trust)}/100 · ACT ${actRoman}`;

  // Ending chip
  if (s.ending === 'ESCAPE_POD') {
    dom.endingPill.textContent = 'ENDING A · ESCAPE POD LAUNCHED';
    dom.endingPill.className = 'status-chip teal';
  } else if (s.ending === 'BLACKBOX_BROADCAST') {
    dom.endingPill.textContent = 'ENDING B · BLACK-BOX TRANSMITTED';
    dom.endingPill.className = 'status-chip teal';
  } else if (s.ending === 'SIGNAL_LOST') {
    dom.endingPill.textContent = 'ENDING C · CARRIER LOST';
    dom.endingPill.className = 'status-chip crimson';
  } else {
    dom.endingPill.textContent = `LIVE · ACT ${actRoman}`;
    dom.endingPill.className = `status-chip ${eCls}`;
  }

  // Station SVG compartments
  dom.rectReactor.setAttribute('stroke', s.reactorVented ? '#2dd4bf' : '#ff4d5a');
  dom.rectReactor.setAttribute('fill', s.reactorVented ? '#0e1d20' : '#1b1116');
  dom.lblReactor.textContent = s.reactorVented ? 'VENTED · NOMINAL' : 'OVERHEAT *941#';
  dom.lblReactor.setAttribute('fill', s.reactorVented ? '#2dd4bf' : '#ff707c');

  dom.rectScrubber.setAttribute('stroke', s.scrubberOnline ? '#2dd4bf' : '#f5a623');
  dom.rectScrubber.setAttribute('fill', s.scrubberOnline ? '#0e1d20' : '#161410');
  dom.lblScrubber.textContent = s.scrubberOnline ? 'O2 ONLINE (+)' : 'OFFLINE [1]';
  dom.lblScrubber.setAttribute('fill', s.scrubberOnline ? '#2dd4bf' : '#ffd27d');

  dom.rectAirlock.setAttribute('stroke', s.airlockUnlocked ? '#2dd4bf' : s.reactorVented ? '#f5a623' : '#ff4d5a');
  dom.rectAirlock.setAttribute('fill', s.airlockUnlocked ? '#0e1d20' : '#1b1116');
  dom.lblAirlock.textContent = s.airlockUnlocked ? 'POD LAUNCHED' : s.reactorVented ? 'READY #702' : 'SEALED #702';
  dom.lblAirlock.setAttribute('fill', s.airlockUnlocked ? '#2dd4bf' : s.reactorVented ? '#ffd27d' : '#ff707c');

  dom.lblBridge.textContent = s.commsBoosted ? 'DISH MEGAWATT' : 'COMMS ACTIVE';
  dom.dishArc.setAttribute('stroke', s.commsBoosted ? '#2dd4bf' : '#f5a623');
  dom.svgPowerBus.textContent =
    s.powerBus === 'NONE' ? 'STANDBY [1=O2 · 2=DISH · 3=RCS]' : `LOCKED → ${s.powerBus} [1/2/3 SWITCH]`;

  dom.pinBridge.setAttribute('opacity', s.location === 'bridge' ? '1' : '0');
  dom.pinReactor.setAttribute('opacity', s.location === 'reactor' ? '1' : '0');
  dom.pinScrubber.setAttribute('opacity', s.location === 'scrubber' ? '1' : '0');
  dom.pinAirlock.setAttribute('opacity', s.location === 'airlock' ? '1' : '0');

  // DTMF Buffer LED
  dom.dtmfBufferLed.textContent = `BUF: ${s.dtmfBuffer || '---'}`;

  // Transcript
  dom.transcriptFeed.innerHTML = (s.transcript || [])
    .map((item) => {
      const cls = item.speaker === 'caller' ? 'caller' : item.speaker === 'system' ? 'system' : 'elena';
      const timeStr = String(item.ts || '').slice(11, 19);
      return `<div class="msg-row ${cls}">
        <div class="msg-meta">
          <span>${esc(item.label)}</span>
          <span>${esc(timeStr)}</span>
        </div>
        <div class="msg-body">${esc(item.text)}</div>
      </div>`;
    })
    .join('');
  dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;

  // Mission Endings & Codes
  dom.endEscape.className = `ending-chip ${s.ending === 'ESCAPE_POD' ? 'unlocked' : ''}`;
  dom.endBroadcast.className = `ending-chip ${s.ending === 'BLACKBOX_BROADCAST' ? 'unlocked' : ''}`;
  dom.endLost.className = `ending-chip ${s.ending === 'SIGNAL_LOST' ? 'lost' : ''}`;

  if (s.discoveredCodes && s.discoveredCodes.length > 0) {
    dom.codesList.innerHTML = s.discoveredCodes
      .map(
        (c) => `<div class="code-item">
          <span class="code-badge">${esc(c.code)}</span>
          <span>${esc(c.desc)}</span>
        </div>`
      )
      .join('');
  } else {
    dom.codesList.innerHTML = '<div class="empty-note">Talk to Elena or press 0 to reveal override codes.</div>';
  }
  dom.statBarge.textContent = String(s.bargeInCount || 0);
  dom.statGuard.textContent = String(s.guardrailDeflections || 0);

  // Twilio ConversationRelay Wire Log
  const wire = [...(s.wireLog || [])].reverse().slice(0, 24);
  dom.wireFeed.innerHTML = wire
    .map((w) => {
      const dirCls = w.dir === 'IN' ? 'wire-dir-in' : 'wire-dir-out';
      const jsonStr = JSON.stringify(w.payload);
      return `<div class="wire-row">
        <div class="wire-top">
          <span class="${dirCls}">${esc(w.dir)} · ${esc(String(w.kind).toUpperCase())}</span>
          <span>${esc(w.latencyMs ?? 0)}ms</span>
        </div>
        <div class="wire-json">${esc(jsonStr)}</div>
      </div>`;
    })
    .join('');
}

function speakElenaLine(text) {
  if (!text) return;
  audio.radioSquelch();
  scope.pulseElena(0.96, session.emotion);
  dom.speakingIndicator.textContent = `CMDR. VANCE TRANSMITTING · ${session.emotion}`;
  audio.speak(
    text,
    session.emotion,
    () => { isSpeaking = true; },
    () => {
      isSpeaking = false;
      dom.speakingIndicator.textContent = 'CARRIER LOCKED · READY FOR VOICE OR DTMF';
    }
  );
}

async function apiPost(path, payload) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function sendPrompt(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  scope.pulseCaller(0.9);
  if (useLocalApi) {
    try {
      const data = await apiPost('./api/session/prompt', { callSid: session.callSid, prompt: clean });
      if (data.ok && data.session) {
        session = data.session;
        renderAll();
        speakElenaLine(data.reply);
        return;
      }
    } catch {
      useLocalApi = false;
    }
  }
  const out = processCallerPrompt(session, clean);
  if (out.ok) {
    renderAll();
    speakElenaLine(out.reply);
  }
}

async function sendDtmfDigit(digit) {
  audio.dtmf(digit);
  scope.pulseDtmf();
  if (useLocalApi) {
    try {
      const data = await apiPost('./api/session/dtmf', { callSid: session.callSid, digit });
      if (data.ok && data.session) {
        session = data.session;
        renderAll();
        if (data.reply) {
          if (session.reactorVented || session.airlockUnlocked || session.ending === 'BLACKBOX_BROADCAST') {
            audio.overrideSuccess();
          }
          speakElenaLine(data.reply);
        }
        return;
      }
    } catch {
      useLocalApi = false;
    }
  }
  const out = handleDtmf(session, digit);
  if (out.ok) {
    renderAll();
    if (out.reply) {
      if (session.reactorVented || session.airlockUnlocked || session.ending === 'BLACKBOX_BROADCAST') {
        audio.overrideSuccess();
      }
      speakElenaLine(out.reply);
    }
  }
}

async function sendDtmfSequence(seq) {
  const gen = callGeneration;
  for (const ch of String(seq || '')) {
    if (gen !== callGeneration) return;
    await sendDtmfDigit(ch);
    await new Promise((r) => setTimeout(r, 110));
  }
}

async function sendBargeIn() {
  audio.stopSpeech();
  audio.bargeInCut();
  scope.pulseCaller(1.0);
  const lastElena = [...session.transcript].reverse().find((t) => t.speaker === 'elena');
  const frag = (lastElena?.text || 'Mayday — pressure spike').slice(0, 44);
  if (useLocalApi) {
    try {
      const data = await apiPost('./api/session/interrupt', {
        callSid: session.callSid,
        utteranceUntilInterrupt: frag,
      });
      if (data.ok && data.session) {
        session = data.session;
        renderAll();
        speakElenaLine(data.reply);
        return;
      }
    } catch {
      useLocalApi = false;
    }
  }
  const out = handleInterrupt(session, frag);
  renderAll();
  speakElenaLine(out.reply);
}

async function resetCall() {
  callGeneration += 1;
  audio.stopSpeech();
  const nextSid = `ORPHEUS-${String(Date.now()).slice(-5)}`;
  if (useLocalApi) {
    try {
      const data = await apiPost('./api/session/start', { callSid: nextSid });
      if (data.ok && data.session) {
        session = data.session;
        renderAll();
        speakElenaLine(session.transcript[0]?.text);
        return;
      }
    } catch {
      useLocalApi = false;
    }
  }
  session = createOrpheusSession(nextSid);
  renderAll();
  speakElenaLine(session.transcript[0]?.text);
}

async function exportFlightReceipt() {
  const payload = buildFlightRecorderPayload(session);
  const canonical = JSON.stringify(payload);
  let hex = 'webcrypto-unavailable';
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
    hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  dom.receiptHash.textContent = `SHA-256: ${hex.slice(0, 32)}… (${payload.ending})`;
  const blob = new Blob([JSON.stringify({ sha256: hex, ...payload }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `signal9-flight-recorder-${session.callSid.toLowerCase()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function probeLocalBackend() {
  if (!useLocalApi) {
    dom.connPill.textContent = 'STATIC VOICE SANDBOX';
    dom.twilioModeReadout.textContent = 'Static Browser Voice + DTMF Sandbox';
    return;
  }
  try {
    const res = await fetch('./api/health');
    if (!res.ok) throw new Error('no local api');
    const h = await res.json();
    dom.connPill.textContent = h.twilioConfigured ? 'LIVE TWILIO PSTN + WS' : 'LOCAL CONVERSATIONRELAY WS';
    dom.connPill.classList.add('live-ws');
    dom.twilioModeReadout.textContent = h.twilioConfigured
      ? 'Live Twilio PSTN + ConversationRelay Ready'
      : 'Local ConversationRelay WS + TwiML Active';
    const init = await apiPost('./api/session/start', { callSid: session.callSid });
    if (init.ok && init.session) {
      session = init.session;
      renderAll();
    }
  } catch {
    useLocalApi = false;
    dom.connPill.textContent = 'STATIC VOICE SANDBOX';
    dom.twilioModeReadout.textContent = 'Static Browser Voice + DTMF Sandbox';
  }
}

// Render 1-Click Quick Tactical Prompts
dom.quickPromptRow.innerHTML = QUICK_PROMPTS.map(
  (p) => `<button type="button" class="quick-chip" data-text="${esc(p.text)}">${esc(p.label)}</button>`
).join('');

dom.quickPromptRow.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.quick-chip');
  if (!btn) return;
  sendPrompt(btn.dataset.text || '');
});

dom.promptForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const val = dom.promptInput.value.trim();
  if (!val) return;
  dom.promptInput.value = '';
  sendPrompt(val);
});

dom.btnInterrupt.addEventListener('click', sendBargeIn);
dom.btnResetLine.addEventListener('click', resetCall);
dom.btnExportReceipt.addEventListener('click', exportFlightReceipt);

dom.btnVoiceToggle.addEventListener('click', () => {
  const on = audio.toggleVoice();
  dom.btnVoiceToggle.textContent = on ? 'VOICE ON' : 'VOICE OFF';
});

dom.btnSfxToggle.addEventListener('click', () => {
  const muted = audio.toggleSfx();
  dom.btnSfxToggle.textContent = muted ? 'SFX OFF' : 'SFX ON';
});

dom.dtmfKeys.forEach((btn) => {
  btn.addEventListener('click', () => sendDtmfDigit(btn.dataset.digit));
});

dom.macroPills.forEach((btn) => {
  btn.addEventListener('click', () => sendDtmfSequence(btn.dataset.seq));
});

// Inspector Tabs
dom.tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    dom.tabBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    dom.tabMission.classList.toggle('hidden', target !== 'mission');
    dom.tabWire.classList.toggle('hidden', target !== 'wire');
    dom.tabPhone.classList.toggle('hidden', target !== 'phone');
  });
});

// Browser Web Speech Microphone (optional live mic with instant barge-in)
dom.btnMic.addEventListener('click', () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    dom.speakingIndicator.textContent = 'BROWSER MIC API UNAVAILABLE — USE TEXT OR QUICK PROMPTS';
    return;
  }
  if (isSpeaking) audio.stopSpeech();
  if (recognition) {
    try { recognition.stop(); } catch {}
    recognition = null;
    dom.btnMic.classList.remove('listening');
    dom.btnMic.textContent = '🎙 SPEAK';
    return;
  }
  recognition = new SR();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.onstart = () => {
    dom.btnMic.classList.add('listening');
    dom.btnMic.textContent = '● LISTENING';
    scope.pulseCaller(0.75);
  };
  recognition.onresult = (ev) => {
    const transcript = ev.results?.[0]?.[0]?.transcript || '';
    if (transcript) sendPrompt(transcript);
  };
  recognition.onend = () => {
    dom.btnMic.classList.remove('listening');
    dom.btnMic.textContent = '🎙 SPEAK';
    recognition = null;
  };
  recognition.onerror = () => {
    dom.btnMic.classList.remove('listening');
    dom.btnMic.textContent = '🎙 SPEAK';
    recognition = null;
  };
  recognition.start();
});

// Optional Live Outbound Call Trigger
dom.outboundForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const num = dom.outboundPhoneInput.value.trim();
  if (!useLocalApi) {
    dom.outboundNotice.textContent = 'Outbound PSTN dialing requires running the local Node.js Twilio server with TWILIO_* env vars configured.';
    return;
  }
  try {
    const out = await apiPost('./api/outbound-call', { toNumber: num });
    if (out.ok) {
      dom.outboundNotice.textContent = `Twilio outbound call queued! SID: ${out.callSid || 'queued'}`;
    } else {
      dom.outboundNotice.textContent = out.error || 'Could not initiate outbound call.';
    }
  } catch {
    dom.outboundNotice.textContent = 'Local Twilio server unreachable.';
  }
});

window.addEventListener('resize', () => scope.resize());

// Live 60fps Oscilloscope Animation Loop
function animate() {
  if (isSpeaking) scope.pulseElena(0.78, session.emotion);
  scope.draw();
  requestAnimationFrame(animate);
}

renderAll();
probeLocalBackend();
requestAnimationFrame(animate);
