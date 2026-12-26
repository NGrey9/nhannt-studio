// 100% Procedural Web Audio Esports Soundscape — zero external MP3/CDN assets.

export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', gainPeak = 0.12, endFreq = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    hit(streak = 1) {
      const semi = Math.min(12, Math.floor(streak / 2));
      const base = 520 * Math.pow(2, semi / 12);
      tone(base, 0.09, 'triangle', 0.13, base * 1.28);
      tone(base * 2, 0.05, 'sine', 0.06, base * 1.5, 0.01);
    },
    armorCrack() {
      tone(340, 0.08, 'sawtooth', 0.1, 680);
      tone(880, 0.06, 'square', 0.05, 440, 0.02);
    },
    decoyBuzz() {
      tone(155, 0.22, 'sawtooth', 0.14, 92);
      tone(122, 0.22, 'square', 0.07, 78, 0.03);
    },
    miss() {
      tone(220, 0.06, 'sine', 0.05, 160);
    },
    pickup() {
      tone(660, 0.08, 'sine', 0.1, 990);
      tone(990, 0.09, 'triangle', 0.08, 1320, 0.04);
    },
    executeSuccess(isClutch = false) {
      tone(110, 0.38, 'sawtooth', 0.16, 46);
      tone(523.25, 0.22, 'triangle', 0.12, 784, 0.02);
      tone(isClutch ? 1046.5 : 880, 0.34, 'sine', 0.11, isClutch ? 1568 : 1046.5, 0.08);
    },
    executeFail() {
      tone(210, 0.28, 'sawtooth', 0.14, 85);
      tone(140, 0.32, 'triangle', 0.1, 62, 0.08);
    },
    countdown(go = false) {
      tone(go ? 880 : 440, go ? 0.22 : 0.09, 'triangle', go ? 0.14 : 0.09, go ? 1174 : 440);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => tone(n, 0.26, 'triangle', 0.11, n * 1.02, idx * 0.085));
    },
  };
}
