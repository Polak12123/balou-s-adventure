// A flight: Balou flaps his paper wings between the obstacles, one tap is one flap. One bump and it is over.
// The further he gets, the more coins every gate is worth. All coins are his to keep.
const Fly = {
  s: null, onEvent: () => {},
  start(place, lucky) { this.s = { place, lucky, x: 0, y: this.floor() * .5, v: 0, t: 0, flap: 0, gates: [], coins: [], pops: [], n: 0, got: 0, next: V.w * .9, mid: .5, on: false, over: false, end: 0 }; },
  floor: () => V.h - 30, top: () => V.top + 4, catX: () => Math.round(V.w * .3),
  hard() { return Math.min(1, this.s.n / FLY.hardAt); },
  speed() { return FLY.speed[0] + (FLY.speed[1] - FLY.speed[0]) * this.hard(); },
  worth(n = this.s.n) { return (1 + Math.floor(n / FLY.step)) * (this.s.lucky ? 2 : 1); },
  tap() { const s = this.s; if (!s || s.over) return; s.on = true; s.v = -FLY.flap; s.flap = .22; this.onEvent('flap'); },
  addGate() {
    const s = this.s, lo = this.top(), hi = this.floor(), gap = FLY.gap[0] + (FLY.gap[1] - FLY.gap[0]) * this.hard(), room = hi - lo - gap - 24, old = s.mid * room;
    const at = Math.max(0, Math.min(room, old + (Math.random() * 2 - 1) * Math.min(room, FLY.shift[0] + (FLY.shift[1] - FLY.shift[0]) * this.hard()))); s.mid = at / room;
    const o = { x: V.w + 24, y: lo + 12 + at + gap / 2, gap, sway: s.gates.length && s.n >= FLY.swayAt && Math.random() < .4 ? 9 : 0, t: Math.random() * 6 }; s.gates.push(o);
    // Loose coins: one in the opening, or a little row on the way to the next one.
    const luck = Math.random() / FLY.loose; if (luck < .8) s.coins.push({ x: o.x, y: o.y, o }); else if (luck < 1) for (let i = 0; i < 3; i++) s.coins.push({ x: o.x + 32 + i * 15, y: o.y + Math.sin(i / 2 * Math.PI) * -10 });
  },
  mid: o => o.y + (o.sway ? Math.sin(o.t * 2) * o.sway : 0),
  update(dt) {
    const s = this.s; if (!s) return; s.t += dt; s.flap = Math.max(0, s.flap - dt); for (const p of s.pops) p.t += dt; s.pops = s.pops.filter(p => p.t < .8);
    if (!s.on) { s.y = this.floor() * .5 + Math.sin(s.t * 3) * 5; s.x += FLY.speed[0] * dt; if (Math.floor(s.t * 2.5) !== Math.floor((s.t - dt) * 2.5)) s.flap = .22; return; }
    s.v = Math.min(FLY.fall, s.v + FLY.gravity * dt); s.y += s.v * dt;
    if (s.over) { s.y = Math.min(s.y, this.floor() - 6); if (s.end > 0 && (s.end -= dt) <= 0) this.onEvent('over'); return; }
    const dx = this.speed() * dt, cx = this.catX(); s.x += dx; s.next -= dx; if (s.next <= 0) { this.addGate(); s.next += FLY.apart; }
    if (s.y < 14) { s.y = 14; s.v = Math.max(0, s.v); }
    for (const o of s.gates) {
      o.x -= dx; o.t += dt; const m = this.mid(o);
      if (!o.done && o.x < cx - 14) { o.done = true; const w = this.worth(); s.n++; s.got += w; s.pops.push({ x: cx, y: s.y - 22, t: 0 }); this.onEvent('gate', w); }
      if (Math.abs(o.x - cx) < 14 + FLY.body[0] && (s.y - FLY.body[1] < m - o.gap / 2 || s.y + FLY.body[1] > m + o.gap / 2)) return this.bump();
    }
    for (const c of s.coins) { c.x -= dx; if (Math.hypot(c.x - cx, (c.o ? this.mid(c.o) : c.y) - s.y) < 19) { c.gone = true; const w = s.lucky ? 2 : 1; s.got += w; this.onEvent('coin', w); } }
    s.gates = s.gates.filter(o => o.x > -30); s.coins = s.coins.filter(c => !c.gone && c.x > -20);
    if (s.y > this.floor() - 8) this.bump();
  },
  bump() { const s = this.s; s.over = true; s.v = -150; s.end = .9; this.onEvent('bump'); },
  draw(t) {
    const s = this.s, g = this.floor(), cx = this.catX(); drawPlace(s.place, s.x * .8, g, t);
    for (const o of s.gates) { const m = this.mid(o); this.column(s.place, o.x, -4, m - o.gap / 2, false); this.column(s.place, o.x, m + o.gap / 2, g + 2, true); }
    for (const c of s.coins) this.coin(c.x, c.o ? this.mid(c.o) : c.y, t);
    const f = s.over ? 1 : s.flap > .11 ? 2 : s.flap > 0 ? 1 : 0; const sp = flySprite(f, s.over ? 'shut' : s.flap > 0 ? 'happy' : 'open'); put(sp, cx - 28, s.y - 25);
    if (s.over) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; box(cx + 8 + Math.cos(a) * 15, s.y - 22 + Math.sin(a) * 4, 3, 3, '#ffc93c'); }
    for (const p of s.pops) this.coin(p.x, p.y - p.t * 26, 0);
    if (!s.on) { const y = s.y + 38 + Math.floor(t * 3) % 2 * 2; box(cx - 7, y, 14, 16, INK); box(cx - 6, y + 1, 12, 14, '#fff6e4'); box(cx - 1, y + 3, 2, 5, INK); for (let i = 0; i < 5; i++) box(cx - i, y - 9 + i, i * 2 + 1, 1, '#fff'); }
  },
  coin(x, y, t) { const [c, d, l] = PLACES[this.s.place].coin, w = [10, 7, 3, 7][Math.floor(t * 7 + x * .02) % 4] || 10; box(x - w / 2 - 1, y - 4, w + 2, 9, INK); box(x - w / 2, y - 6, w, 13, INK); box(x - w / 2, y - 4, w, 9, c); box(x - w / 2 + 1, y - 5, Math.max(1, w - 2), 11, c); if (w > 5) { box(x - w / 2 + 1, y - 3, 1, 6, l); box(x - 1, y - 2, 2, 5, d); } },
  // One half of a gate. up: it stands on the ground. Every place has its own.
  column(place, x, y0, y1, up) {
    const h = y1 - y0; if (h <= 0) return; const cap = up ? y0 : y1 - 11, [a, d, l, c, cd] = { garden: ['#4fa653', '#33803f', '#7cc863', '#5fb35a', '#33803f'], park: ['#8a5a34', '#6b4425', '#a5703a', '#e07b2e', '#b2521f'], roofs: ['#b5564a', '#8a3f38', '#cf7566', '#d98a70', '#9d4a44'], market: ['#d9a566', '#a5703a', '#efc68d', '#e4574c', '#b2433a'], alley: ['#8fa0ad', '#6b7a87', '#b4c1cb', '#b4c1cb', '#6b7a87'], harbour: ['#a5713c', '#7d5130', '#c9965c', '#e6cf9c', '#b99a62'] }[place];
    box(x - 14, y0, 28, h, INK); box(x - 13, y0, 26, h, a); box(x - 13, y0, 4, h, l); box(x + 7, y0, 6, h, d);
    const lines = (step, fn) => { for (let k = 0; k * step < h; k++) fn(up ? y0 + 12 + k * step : y1 - 12 - k * step, k); }, inside = (yy, hh, xx, ww, col) => { const p = Math.max(y0, yy), q = Math.min(y1, yy + hh); if (q > p) box(xx, p, ww, q - p, col); };
    if (place === 'garden') lines(9, (y, k) => { inside(y, 2, x - 8 + k * 7 % 13, 5, d); inside(y + 4, 2, x - 9 + k * 5 % 14, 4, l); if (k % 4 === 1) { inside(y + 3, 4, x - 5 + k * 3 % 9, 4, '#ff8fa3'); } });
    if (place === 'park') lines(14, (y, k) => inside(y, 6, x - 5 + k * 5 % 9, 2, d));
    if (place === 'roofs') lines(8, (y, k) => { inside(y, 1, x - 13, 26, d); inside(y, 8, x - 5 + k % 2 * 9, 1, d); });
    if (place === 'market') lines(24, y => { inside(y, 2, x - 13, 26, INK); inside(y + 10, 1, x - 13, 26, d); inside(y + 5, 2, x - 5, 9, l); });
    if (place === 'alley') lines(30, y => { inside(y, 5, x - 13, 26, d); inside(y + 1, 1, x - 13, 26, l); });
    if (place === 'harbour') lines(26, y => { for (let i = 0; i < 3; i++) inside(y + i * 3, 2, x - 13, 26, '#e6cf9c'); });
    box(x - 18, cap - 1, 36, 13, INK); box(x - 17, cap, 34, 11, c); box(x - 17, cap + 8, 34, 3, cd); box(x - 17, cap, 34, 2, '#ffffff50');
  },
};
