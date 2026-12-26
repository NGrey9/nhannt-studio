// 100% Procedural Web Audio Engine for Signal 9 // Station Orpheus.
// Synthesizes authentic ITU-T Q.23 dual-tone DTMF keypad frequencies, radio squelch bursts,
// barge-in cut tones, reactor relief hiss, and optional Web Speech API voice output.

const DTMF_FREQS = Object.freeze({
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
});

export function createRadioAudio() {
  let ctx = null;
  let sfxMuted = false;
  let voiceEnabled = true;

  function ensureCtx() {
    if (sfxMuted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freq, durSec, type = 'sine', gainVal = 0.08, delaySec = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delaySec;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + durSec + 0.02);
  }

  return {
    toggleSfx() {
      sfxMuted = !sfxMuted;
      return sfxMuted;
    },
    toggleVoice() {
      voiceEnabled = !voiceEnabled;
      if (!voiceEnabled && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
      return voiceEnabled;
    },
    isVoiceEnabled() {
      return voiceEnabled;
    },
    stopSpeech() {
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    },
    speak(text, emotion = 'TENSE', onStart, onEnd) {
      if (!voiceEnabled || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        if (onStart) onStart();
        setTimeout(() => { if (onEnd) onEnd(); }, 650);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text || ''));
        u.rate = emotion === 'PANICKED' || emotion === 'CRITICAL' ? 1.12 : emotion === 'RELIEVED' ? 0.96 : 1.03;
        u.pitch = emotion === 'PANICKED' ? 1.12 : 1.02;
        u.onstart = () => { if (onStart) onStart(); };
        u.onend = () => { if (onEnd) onEnd(); };
        u.onerror = () => { if (onEnd) onEnd(); };
        window.speechSynthesis.speak(u);
      } catch {
        if (onEnd) onEnd();
      }
    },
    dtmf(digit) {
      const pair = DTMF_FREQS[String(digit)];
      if (!pair) return;
      playTone(pair[0], 0.14, 'sine', 0.075, 0);
      playTone(pair[1], 0.14, 'sine', 0.075, 0);
    },
    radioSquelch() {
      const c = ensureCtx();
      if (!c) return;
      const len = Math.floor(c.sampleRate * 0.08);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.14 * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const filt = c.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 1850;
      const g = c.createGain();
      g.gain.value = 0.25;
      src.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      src.start();
    },
    bargeInCut() {
      playTone(1040, 0.07, 'triangle', 0.08, 0);
      playTone(620, 0.09, 'triangle', 0.06, 0.06);
    },
    overrideSuccess() {
      playTone(523.25, 0.11, 'triangle', 0.09, 0);
      playTone(659.25, 0.11, 'triangle', 0.09, 0.08);
      playTone(880, 0.2, 'sine', 0.1, 0.16);
    },
    alarmWarn() {
      playTone(320, 0.13, 'sawtooth', 0.06, 0);
      playTone(250, 0.16, 'sawtooth', 0.06, 0.12);
    },
  };
}
