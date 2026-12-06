/**
 * SNOWGLOBE.LIVE — Synthesized Crystal Chime & Holiday Audio Engine
 * Pure Web Audio API (zero external audio files, autoplay-policy safe).
 */

export class HolidayAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  unlock() {
    this._ensureContext();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this._ensureContext();
    return this.muted;
  }

  _playBellNote(ctx, freq, startOffset, duration, gainPeak = 0.08, type = 'sine') {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Crystal glass harmonic partial (~2.76x fundamental)
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.756, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(gainPeak * 0.28, now + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.42);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.04);
    overtone.stop(now + duration * 0.5 + 0.04);
  }

  /** Sparkling glass snowglobe shake chime + shimmer */
  playShake(intensity = 1.0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const scale = [1046.5, 1318.5, 1567.98, 1975.53, 2093.0, 2637.02];
    const count = Math.min(6, Math.max(3, Math.round(4 * intensity)));
    for (let i = 0; i < count; i++) {
      const note = scale[(i + Math.floor(Math.random() * 2)) % scale.length];
      this._playBellNote(ctx, note, i * 0.048, 0.72, 0.045 * Math.min(1.2, intensity));
    }
  }

  /** Soft UI selection crystal tap */
  playSelect() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    this._playBellNote(ctx, 880, 0, 0.28, 0.038);
    this._playBellNote(ctx, 1318.5, 0.045, 0.34, 0.028);
  }

  /** Gift unwrap celebratory music-box arpeggio */
  playUnwrap() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((n, idx) => {
      this._playBellNote(ctx, n, idx * 0.072, 1.15, 0.055);
    });
  }

  /** Arcade ornament catch with combo-pitch escalation */
  playCatch(combo = 1, isRare = false) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const pentatonic = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98];
    const base = pentatonic[Math.min(combo - 1, pentatonic.length - 1)];
    this._playBellNote(ctx, base, 0, 0.45, 0.065);
    if (isRare || combo >= 4) {
      this._playBellNote(ctx, base * 1.5, 0.04, 0.65, 0.05);
    }
  }

  /** Arcade game finish fanfare */
  playFinish() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this._playBellNote(ctx, n, idx * 0.06, 1.25, 0.055);
    });
  }
}
