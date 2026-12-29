// Music: every place has its own tune, and they flow into each other. The tunes were written for this game, see music/README.md.
// The files are cut so that they carry a bit of the end before the start and a bit of the start after the end (PAD). However much silence an mp3 adds in front, the loop has no gap.
const Music = {
  // Which tunes a place can have. With more than one, they take turns.
  PLACES: {},
  // How long each tune is, in seconds. The name is also the file: music/home1.mp3
  LONG: {},
  PAD: .15, KEEP: 3, on: true, vol: .8, place: '', now: null, turn: {}, ready: new Map(), knob: null,
  ctx() { try { return Sound.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } },
  // Browsers only allow sound after the first tap.
  wake() { if (!this.on || !this.now && !this.place) return; const c = this.ctx(); if (c && c.state !== 'running' && !document.hidden) c.resume().catch(() => {}); if (this.place && !this.now) this.start(); },
  set(on, volume) { this.vol = volume; if (this.knob) this.knob.gain.value = volume * .55; if (on === this.on) return; this.on = on; on ? this.wake() : this.stop(.3); },
  play(place) { if (place === this.place) return; this.place = place; if (!this.PLACES[place]?.length) return this.stop(1.2); if (this.on && Sound.ctx) this.start(); else this.stop(.2); },
  // Loads the tune of this place and lets the one before it fade away.
  async start() {
    const place = this.place, l = this.PLACES[place]; if (!l?.length || this.now?.place === place) return; const n = this.turn[place] = (this.turn[place] ?? Math.floor(Math.random() * l.length)) + 1, id = l[n % l.length], c = this.ctx(); if (!c) return;
    const mine = { place }; this.stop(1.2); this.now = mine; const b = await this.load(id, c); if (this.now !== mine) return; if (!b) { this.now = null; return; }
    if (!this.knob) { this.knob = c.createGain(); this.knob.gain.value = this.vol * .55; this.knob.connect(c.destination); }
    const s = mine.s = c.createBufferSource(), g = mine.g = c.createGain(), t = c.currentTime; s.buffer = b; s.loop = true; s.loopStart = this.PAD; s.loopEnd = this.PAD + this.LONG[id]; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .9); s.connect(g).connect(this.knob); s.start(t, this.PAD);
  },
  stop(fade) { const o = this.now; this.now = null; if (!o?.s) return; const t = Sound.ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(.0001, t + fade); o.s.stop(t + fade + .05); },
  // Only the last few tunes stay in memory, because they are large once unpacked.
  async load(id, c) {
    let b = this.ready.get(id); this.ready.delete(id); try { b ??= await c.decodeAudioData(await (await fetch(`music/${id}.mp3`)).arrayBuffer()); } catch { return null; }
    this.ready.set(id, b); while (this.ready.size > this.KEEP) this.ready.delete(this.ready.keys().next().value); return b;
  },
};
document.addEventListener('visibilitychange', () => { const c = Sound.ctx; if (c) document.hidden ? c.suspend().catch(() => {}) : Music.wake(); });
