// A flight: Balou flaps his paper wings between the obstacles, one tap is one flap. One bump and it is over.
// The further he gets, the more coins every gate is worth. All coins are his to keep.
const Fly = {
  s: null, onEvent: () => {},
  start(place, lucky) { this.s = { place, lucky, x: 0, y: this.floor() * .5, v: 0, t: 0, flap: 0, gates: [], coins: [], pops: [], n: 0, got: 0, next: V.w * .9, mid: .5, food: 0, far: Math.max(0, ORDER.indexOf(place)) * FLY.far, on: false, over: false, end: 0 }; },
  floor: () => V.h - 30, top: () => V.top + 4, catX: () => Math.round(V.w * .3),
  hard() { return Math.min(1, this.s.n / FLY.hardAt + this.s.far); },
  speed() { return FLY.speed[0] + (FLY.speed[1] - FLY.speed[0]) * this.hard(); },
  worth(n = this.s.n) { return (1 + Math.floor(n / FLY.step)) * (this.s.lucky ? 2 : 1); },
  tap() { const s = this.s; if (!s || s.over) return; s.on = true; s.v = -FLY.flap; s.flap = .22; this.onEvent('flap'); },
  addGate() {
    const s = this.s, lo = this.top(), hi = this.floor(), gap = FLY.gap[0] + (FLY.gap[1] - FLY.gap[0]) * this.hard(), room = hi - lo - gap - 24, old = s.mid * room;
    const at = Math.max(0, Math.min(room, old + (Math.random() * 2 - 1) * Math.min(room, FLY.shift[0] + (FLY.shift[1] - FLY.shift[0]) * this.hard()))); s.mid = at / room;
    const o = { x: V.w + 24, y: lo + 12 + at + gap / 2, gap, sway: s.gates.length && s.n >= FLY.swayAt && Math.random() < .4 ? 9 : 0, t: Math.random() * 6 }; s.gates.push(o);
    // Loose coins: one in the opening, or a little row on the way to the next one.
    if (Math.random() < FLY.food || s.gates.length === 2 && !s.food) { s.coins.push({ x: o.x, y: 0, o, food: 1, off: (Math.random() < .5 ? -1 : 1) * gap * .2 }); return; }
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
    for (const c of s.coins) { c.x -= dx; if (Math.hypot(c.x - cx, (c.o ? this.mid(c.o) + (c.off || 0) : c.y) - s.y) < (c.food ? 22 : 19)) { c.gone = true; if (c.food) { const n = s.lucky ? 2 : 1; s.food += n; s.pops.push({ x: c.x, y: s.y - 18, t: 0, food: 1 }); this.onEvent('food', n); continue; } const w = s.lucky ? 2 : 1; s.got += w; this.onEvent('coin', w); } }
    s.gates = s.gates.filter(o => o.x > -30); s.coins = s.coins.filter(c => !c.gone && c.x > -20);
    if (s.y > this.floor() - 8) this.bump();
  },
  bump() { const s = this.s; s.over = true; s.v = -150; s.end = .9; this.onEvent('bump'); },
  draw(t) {
    const s = this.s, g = this.floor(), cx = this.catX(); drawPlace(s.place, s.x * .8, g, t);
    for (const o of s.gates) { const m = this.mid(o); this.column(s.place, o.x, -4, m - o.gap / 2, false); this.column(s.place, o.x, m + o.gap / 2, g + 2, true); }
    for (const c of s.coins) if (c.food) this.treat(c.x, this.mid(c.o) + c.off + Math.round(Math.sin(t * 4) * 1.5)); else this.coin(c.x, c.o ? this.mid(c.o) : c.y, t);
    const f = s.over ? 1 : s.flap > .11 ? 2 : s.flap > 0 ? 1 : 0; const sp = flySprite(f, s.over ? 'shut' : s.flap > 0 ? 'happy' : 'open'); put(sp, cx - 28, s.y - 25);
    if (s.over) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; box(cx + 8 + Math.cos(a) * 15, s.y - 22 + Math.sin(a) * 4, 3, 3, '#ffc93c'); }
    for (const p of s.pops) if (p.food) this.treat(p.x, p.y - p.t * 26); else this.coin(p.x, p.y - p.t * 26, 0);
    if (!s.on) { const y = s.y + 38 + Math.floor(t * 3) % 2 * 2; box(cx - 7, y, 14, 16, INK); box(cx - 6, y + 1, 12, 14, '#fff6e4'); box(cx - 1, y + 3, 2, 5, INK); for (let i = 0; i < 5; i++) box(cx - i, y - 9 + i, i * 2 + 1, 1, '#fff'); }
  },
  treat(x, y) { const p = icon('ing-' + this.s.place); glow(x, y, 17, '#fff6c0', .6); stand(p, x, y + p.height / 2); },
  coin(x, y, t) {
    const [c, d, l] = PLACES[this.s.place].coin, i = Math.floor(t * 7 + x * .02) % 4, w = [6, 4, 1.4, 4][i] || 6;
    glow(x, y, 13, l.length === 7 ? l : '#fff0b0', .35);
    stand(catCache[['spin', this.s.place, w]] ??= make(18, 18, p => { p.ell(9, 9, w + .4, 6.6, d).ell(9 - (w > 2 ? .5 : 0), 8.5, w, 6, c, d, l); if (w === 6) p.ell(9, 10.5, 2.4, 1.9, tone(d, -1)).dots([[6, 8], [8, 6], [10, 6], [12, 8]], tone(d, -1)); else if (w === 4) p.rect(9, 6, 1, 6, d); p.set(9 - Math.floor(w / 2), 5, '#fff'); }), x, y + 9);
  },
  // One half of a gate. up: it stands on the ground. Every place has its own.
  column(place, x, y0, y1, up) {
    const h = Math.round(y1 - y0), H = V.h; if (h <= 0) return;
    const c = layer(['column', place, up, H], 40, H, () => put(make(40, H, p => this.pillar(p, place, up, H)), 0, 0));
    V.g.drawImage(c, 0, up ? 0 : H - h, 40, h, Math.round(x) - 20, Math.round(y0), 40, h);
  },
  // Draws a whole pillar with its end at the top (up) or at the bottom. The body is 28 wide, the end 36.
  pillar(p, place, up, H) {
    const round = (y, hh, c, x = 6, w = 28) => { for (let i = 0; i < w; i++) { const u = i / (w - 1); p.rect(x + i, y, 1, hh, tone(c, u < .08 ? .3 : u < .24 ? 1.2 : u < .5 ? .3 : u < .72 ? -.3 : u < .9 ? -1.1 : -1.8)); } };
    const Y = q => up ? q : H - 1 - q, at = (q, hh) => up ? q : H - q - hh;   // q counts from the open end
    const rows = (from, step, fn) => { for (let q = from, k = 0; q < H; q += step, k++) fn(q, k); };
    if (place === 'garden') {
      p.rect(7, 0, 26, H, '#3f8a42'); rows(2, 7, (q, k) => { for (let i = 0; i < 4; i++) p.ell(9 + i * 7.4 + k % 2 * 2 - 1, Y(q), 4.4, 4.2, i > 2 ? '#2f7a4a' : '#4fa04a', i > 1 ? '#24604a' : '#2f7a4a', i < 2 ? '#93c94f' : '#5fae4a'); });
      for (let i = 0; i < H * .5; i++) { const x = 6 + rnd(i) * 27, y = rnd(i, 2) * H; p.set(x, y, x < 17 ? '#c4e67a' : x > 26 ? '#1f5a44' : '#7cc050').set(x + 1, y, x < 17 ? '#a8d65a' : x > 26 ? '#1f5a44' : '#7cc050'); }
      rows(22, 19, (q, k) => { const x = 11 + k * 11 % 19, c = ['#ff8fb0', '#fff', '#ffd23c', '#c79af0'][k % 4]; p.ell(x, Y(q), 2.6, 2.6, c, tone(c, -1)).rect(x, Y(q), 1, 1, '#ff9f3c').set(x - 1, Y(q) - 1, tone(c, 2)); });
      p.rect(3, at(0, 11), 34, 11, '#b87333').rect(3, at(0, 11), 34, 2, '#efc080').rect(3, at(0, 11) + 9, 34, 2, '#8a4f2a').rect(3, at(0, 11) + 5, 34, 1, '#8a4f2a').tex('#b87333', 'plank'); for (const x of [8, 20, 31]) leaves(p, x, Y(up ? 1 : 10) + (up ? 0 : 0), 5, 2.6, '#4fa04a', '#2f7a4a', '#a8d65a');
      for (const x of [6, 33]) p.rect(x, at(0, 11) + 3, 1, 1, '#5a2f22');
    } else if (place === 'park') {
      round(0, H, '#8f5a34'); for (let i = 0; i < H / 5; i++) { const x = 7 + rnd(i) * 25, y = rnd(i, 2) * H, n = 5 + rnd(i, 3) * 9; p.rect(x, y, 1, n, '#5a2f22'); if (x < 28) p.rect(x + 1, y + 1, 1, n - 2, '#c98a4a'); } rows(40, 62, (q, k) => p.ell(17 + k % 2 * 7, Y(q), 4, 5, '#5a2f22').ell(17 + k % 2 * 7, Y(q), 2.4, 3.4, '#3a1c1c')); rows(60, 70, (q, k) => { const x = k % 2 ? 33 : 7; p.ell(x, Y(q), 5, 2.4, '#e8862e', '#b0481f', '#ffc04a'); });
      round(at(0, 11), 11, '#a86c3c', 2, 36); p.rect(2, at(0, 11), 36, 2, up ? '#93c94f' : '#c98a4a'); if (up) for (let x = 2; x < 38; x++) p.rect(x, 2, 1, Math.floor(rnd(x) * 4), x < 24 ? '#6db24a' : '#3f8a42'); else for (let x = 4; x < 36; x += 5) p.ell(x, H - 3, 3, 3, x % 2 ? '#e8862e' : '#d9563b', '#96303a', '#ffc04a');
    } else if (place === 'roofs') {
      p.rect(6, 0, 28, H, '#6d2f38'); rows(0, 6, (q, k) => { for (let x = 6 - k % 2 * 5; x < 34; x += 10) for (let i = 0; i < 9; i++) if (x + i >= 6 && x + i < 34) { const u = (x + i - 6) / 28; p.rect(x + i, at(q, 5), 1, 5, tone('#c0604e', (rnd(x, k) - .5) * .9 + (u < .2 ? .8 : u > .8 ? -1.4 : u > .6 ? -.6 : 0))).set(x + i, at(q, 5), tone('#d9806a', u > .7 ? -1 : .4)); } });
      round(at(0, 11), 11, '#b8a8b4', 2, 36); p.rect(2, at(0, 11), 36, 1, '#efe4e0').rect(2, at(0, 11) + 7, 36, 1, '#7a6a80');
    } else if (place === 'market') {
      rows(11, 28, (q, k) => { const y = at(q, 28); p.rect(6, y, 28, 28, '#c98440'); for (let i = 0; i < 4; i++) p.rect(8, y + 3 + i * 6, 24, 5, tone('#d99a54', (rnd(i, k) - .5) * 1.2)).rect(8, y + 3 + i * 6, 24, 1, '#efc080').rect(8, y + 8 + i * 6, 24, 1, '#7a4326'); p.rect(6, y, 28, 3, '#e0a45c').rect(6, y + 25, 28, 3, '#a5622f').rect(6, y, 3, 28, '#e0a45c').rect(31, y, 3, 28, '#9c5a2c').rect(6, y + 27, 28, 1, '#5a2f22').dots([[7, y + 1], [32, y + 1], [7, y + 26], [32, y + 26]], '#5a2f22'); if (k % 2) fishShape(p, 18, y + 14, '#5fa8cc', '#2f6f9c', '#bfe6f0'); });
      for (let i = 0; i < 6; i++) { const c = i % 2 ? '#fff6e4' : '#d9483b', x = 2 + i * 6; p.rect(x, at(0, 11), 6, 9, c).rect(x, at(0, 11), 6, 2, tone(c, 1)).rect(x, at(0, 11) + 7, 6, 2, tone(c, -.8)).ell(x + 2.5, at(0, 11) + 9, 2.4, 1.6, tone(c, -.3)); }
    } else if (place === 'alley') {
      round(0, H, '#8f9db4'); rows(34, 44, (q, k) => { round(at(q, 7), 7, '#a5b3c8', 4, 32); p.rect(4, at(q, 7), 32, 1, '#dfe8f0').rect(4, at(q, 7) + 6, 32, 1, '#4f5a78'); for (const x of [7, 19, 31]) p.rect(x, at(q, 7) + 3, 2, 2, '#5a6484'); if (k % 2) for (let i = 0; i < 12; i++) p.rect(10 + i, at(q, 7) + 7, 1, 2 + rnd(i, k) * 9, i % 3 ? '#b0704a' : '#c98a5a'); });
      round(at(0, 11), 11, '#b4c1d4', 2, 36); p.rect(2, at(0, 11), 36, 1, '#eef4f8').rect(2, at(0, 11) + 10, 36, 1, '#4f5a78'); for (const x of [6, 14, 24, 32]) p.rect(x, at(0, 11) + 4, 2, 3, '#5a6484').set(x, at(0, 11) + 4, '#fff');
    } else {
      round(0, H, '#a5703f'); for (let i = 0; i < H / 6; i++) p.rect(8 + rnd(i) * 23, rnd(i, 2) * H, 1, 6 + rnd(i, 3) * 10, rnd(i, 4) > .5 ? '#6b3a20' : '#d9a05c');
      rows(26, 48, q => { for (let i = 0; i < 4; i++) { round(at(q + i * 4, 4), 4, '#e6cf9c', 4, 32); p.rect(4, at(q + i * 4, 4) + 3, 32, 1, '#8f7244'); for (let x = 5; x < 35; x += 4) p.rect(x, at(q + i * 4, 4) + 1, 2, 1, '#b99a62'); } });
      round(at(0, 11), 11, '#d9b27a', 2, 36); p.rect(2, at(0, 11), 36, 2, '#fbe6bc').rect(2, at(0, 11) + 9, 36, 2, '#8a5a34'); for (const x of [7, 31]) p.rect(x, at(0, 11) + 4, 2, 2, '#5b6484');
    }
  },
};
