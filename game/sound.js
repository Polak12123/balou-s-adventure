// Tiny synthesised sounds, so the game ships without audio files.
const Sound = {
  on: true, ctx: null,
  wake() {
    if (!this.on) return null;
    try { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); } catch { return null; }
    return this.ctx;
  },
  // Everything goes through one volume knob.
  vol: 1, knob: null, out(c) { if (!this.knob) { this.knob = c.createGain(); this.knob.gain.value = this.vol; this.knob.connect(c.destination); } return this.knob; },
  level(v) { this.vol = v / .8; if (this.knob) this.knob.gain.value = this.vol; },
  tone(type, notes, vol, filter) {
    const c = this.wake(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), t = c.currentTime;
    o.type = type; f.type = 'lowpass'; f.frequency.value = filter || 4000;
    notes.forEach(([dt, hz], i) => i ? o.frequency.exponentialRampToValueAtTime(hz, t + dt) : o.frequency.setValueAtTime(hz, t));
    const end = t + notes.at(-1)[0];
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(f).connect(g).connect(this.out(c)); o.start(t); o.stop(end + 0.02);
  },
  meow() { const p = 0.92 + Math.random() * 0.2; this.tone('sawtooth', [[0, 480 * p], [0.12, 800 * p], [0.3, 690 * p], [0.5, 400 * p]], 0.09, 1700); },
  flap() { this.tone('triangle', [[0, 300], [0.09, 520]], 0.06, 1800); },
  hit() { this.tone('square', [[0, 320], [0.09, 110]], 0.06, 2200); },
  hurt() { this.tone('sawtooth', [[0, 240], [0.25, 70]], 0.09, 1200); },
  good() { [0, 90, 180].forEach((d, i) => setTimeout(() => this.tone('square', [[0, [523, 659, 784][i]], [0.16, [523, 659, 784][i] + 1]], 0.04), d)); },
  coin() { this.tone('sine', [[0, 880], [0.07, 1320], [0.2, 1330]], 0.09); },
  tap() { this.tone('sine', [[0, 420], [0.07, 560]], 0.06); },
  // The soft swish of a card. high: how bright it sounds.
  card(high = 1) {
    const c = this.wake(); if (!c) return; const n = Math.floor(c.sampleRate * .09), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * 3.14) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2600 * high; f.Q.value = .8; g.gain.value = .16; s.connect(f).connect(g).connect(this.out(c)); s.start();
  },
  munch() { this.tone('triangle', [[0, 200], [0.06, 90]], 0.16, 900); },
  purr() {
    const c = this.wake(); if (!c) return;
    const o = c.createOscillator(), am = c.createOscillator(), depth = c.createGain(), g = c.createGain(), t = c.currentTime;
    o.type = 'triangle'; o.frequency.value = 78; am.frequency.value = 23; depth.gain.value = 0.07;
    g.gain.setValueAtTime(0.08, t); am.connect(depth).connect(g.gain); o.connect(g).connect(this.out(c));
    o.start(t); am.start(t); o.stop(t + 0.55); am.stop(t + 0.55);
  },
};
