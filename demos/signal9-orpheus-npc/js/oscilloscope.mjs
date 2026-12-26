// Live 60fps Phosphor-Amber & Telemetry-Teal Dual-Channel Radio Oscilloscope Canvas.
export function createOscilloscope(canvas) {
  const ctx = canvas.getContext('2d');
  let phase = 0;
  let elenaEnergy = 0.35;
  let callerEnergy = 0.08;
  let emotionColor = '#f5a623';
  let dtmfSpike = 0;

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, parent.clientWidth);
    const h = Math.max(64, parent.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();

  function draw() {
    const w = canvas.clientWidth || 400;
    const h = canvas.clientHeight || 72;
    ctx.clearRect(0, 0, w, h);

    // Subtle analog CRT graticule
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    for (let x = 0; x < w; x += 48) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    ctx.stroke();

    // Channel 1: Elena Vance Orbital Carrier Wave
    const ampA = (h * 0.34) * (0.24 + elenaEnergy * 0.76);
    ctx.strokeStyle = emotionColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const norm = x / w;
      const env = Math.sin(norm * Math.PI);
      const y =
        h / 2 +
        Math.sin(x * 0.048 + phase * 3.4) * ampA * env * 0.65 +
        Math.sin(x * 0.13 - phase * 6.2) * ampA * env * 0.35 +
        (dtmfSpike > 0.02 ? Math.sin(x * 0.35 + phase * 18) * (h * 0.25) * dtmfSpike * env : 0);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Channel 2: Ground Control Uplink (Teal)
    const ampB = (h * 0.26) * (0.14 + callerEnergy * 0.86);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.82)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const norm = x / w;
      const env = Math.sin(norm * Math.PI);
      const y = h / 2 + Math.cos(x * 0.062 - phase * 4.5) * ampB * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    phase += 0.045;
    elenaEnergy = Math.max(0.18, elenaEnergy * 0.965);
    callerEnergy = Math.max(0.06, callerEnergy * 0.95);
    dtmfSpike = Math.max(0, dtmfSpike * 0.9);
  }

  return {
    resize,
    draw,
    pulseElena(level = 0.92, emotion = 'TENSE') {
      elenaEnergy = level;
      emotionColor =
        emotion === 'CRITICAL' || emotion === 'PANICKED'
          ? '#ff5a67'
          : emotion === 'RELIEVED' || emotion === 'FOCUSED'
            ? '#2dd4bf'
            : '#f5a623';
    },
    pulseCaller(level = 0.85) {
      callerEnergy = level;
    },
    pulseDtmf() {
      dtmfSpike = 1.0;
    },
  };
}
