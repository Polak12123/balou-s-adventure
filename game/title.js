// The title screen: at night Balou sits in front of the cave with a sword in his mouth. Mickey and Felix watch from their stall.
// Balou holds one pose; only small lights move. Same pixels, colours and light as the rest of the game, on its own canvas.
// Every tap goes on to the game. game.js calls Title.draw as long as Title.on is true.
const Title = (() => {
/* ---------- tools the cards use too: smooth shapes, flat colours, bold outlines ---------- */
const OUT = '#120a22';
const toCanvas = p => { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const g = c.getContext('2d'), m = g.createImageData(p.w, p.h), a = new Uint32Array(m.data.buffer); p.d.forEach((k, i) => { if (k) a[i] = word(k); }); g.putImageData(m, 0, 0); return c; };
const words = {}, word = k => words[k] ??= (([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0)(rgb(k));
// A smooth line through points. A point with a third value is a sharp corner.
function curve(pts, closed = true) {
  const n = pts.length, out = [], at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))], tan = i => at(i)[2] ? [0, 0] : [(at(i + 1)[0] - at(i - 1)[0]) / 2, (at(i + 1)[1] - at(i - 1)[1]) / 2];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i), b = at(i + 1), u = tan(i), v = tan(i + 1); for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2]; out.push([0, 1].map(q => h[0] * a[q] + h[1] * u[q] + h[2] * b[q] + h[3] * v[q])); } }
  if (!closed) out.push(pts[n - 1].slice(0, 2)); return out;
}
const blob = (p, pts, c) => { const q = curve(pts), ys = q.map(k => k[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; q.forEach(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length], Y = y + .013; if ((y0 <= Y) !== (y1 <= Y)) xs.push(x0 + (Y - y0) / (y1 - y0) * (x1 - x0)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) p.set(x, y, c); } return p; };
const brush = (p, pts, r0, r1, c) => { const q = curve(pts, false), all = []; for (let i = 0; i + 1 < q.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]))); for (let k = 0; k < n; k++) all.push([q[i][0] + (q[i + 1][0] - q[i][0]) * k / n, q[i][1] + (q[i + 1][1] - q[i][1]) * k / n]); } all.push(q[q.length - 1]); all.forEach(([x, y], i) => { const r = r0 + (r1 - r0) * i / all.length; if (r < .8) p.set(x, y, c); else p.ell(x, y, r, r, c); }); return p; };
// Paint fn only where p already has something.
const clip = (p, fn) => { const q = new Px(p.w, p.h); fn(q); q.d.forEach((k, i) => { if (k && p.d[i]) p.d[i] = k; }); return p; };
// One piece with its own outline of t pixels, laid on top of p at x, y.
function piece(p, x, y, w, h, fn, t = 2, line = OUT) {
  const q = new Px(w, h); fn(q); let x0 = w, x1 = -1, y0 = h, y1 = -1; q.d.forEach((k, n) => { if (k) { const i = n % w, j = (n - i) / w; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } });
  for (let j = Math.max(0, y0 - t); j <= Math.min(h - 1, y1 + t); j++) for (let i = Math.max(0, x0 - t); i <= Math.min(w - 1, x1 + t); i++) { let c = q.d[j * w + i]; if (!c && t) out: for (let b = -t; b <= t; b++) for (let a = -t; a <= t; a++) if (a * a + b * b <= t * t + .5 && q.get(i + a, j + b)) { c = line; break out; } if (c) p.set(x + i, y + j, c); }
  return p;
}

/* ---------- the name of the game ---------- */
const roundBox = (p, x, y, w, h, r, c) => { for (let j = 0; j < h; j++) { const q = Math.min(j, h - 1 - j), cut = q < r ? Math.round(r - Math.sqrt(r * r - (r - q - .5) ** 2)) : 0; p.rect(x + cut, y + j, w - cut * 2, 1, c); } return p; };
// One thick letter in a box of w by h, with strokes of t.
const GLYPH = {
  A: (p, x, y, w, h, t, c) => { const n = Math.round(w * .3); p.poly([[x + n, y], [x + w - 1 - n, y], [x + w - 1, y + h - 1], [x, y + h - 1]], c); const m = x + (w - 1) / 2, a = y + Math.round(h * .3), b = y + Math.round(h * .5), e = y + Math.round(h * .7); p.poly([[m, a], [m, a], [m + (w / 2 - t) * .5, b], [m - (w / 2 - t) * .5, b]], null); p.rect(x + t, e, w - t * 2, h, null); },
  B: (p, x, y, w, h, t, c) => { const m = Math.round(h * .53), k = Math.round(t * .8); roundBox(p, x, y, w - 1, m, t, c); roundBox(p, x, y + m - 2, w, h - m + 2, t, c); p.rect(x, y, t, h, c).rect(x + t, y + k, w - t * 2 - 1, m - k * 2 + 1, null).rect(x + t, y + m + k - 2, w - t * 2, h - m - k * 2 + 2, null); },
  D: (p, x, y, w, h, t, c) => { roundBox(p, x, y, w, h, t + 1, c); p.rect(x, y, t, h, c); roundBox(p, x + t, y + t, w - t * 2, h - t * 2, 1, null); },
  E: (p, x, y, w, h, t, c) => { p.rect(x, y, t, h, c); for (const q of [0, Math.round((h - t) / 2), h - t]) p.rect(x, y + q, q && q < h - t ? w - 2 : w, t, c); },
  L: (p, x, y, w, h, t, c) => p.rect(x, y, t, h, c).rect(x, y + h - t, w, t, c),
  N: (p, x, y, w, h, t, c) => { p.rect(x, y, t, h, c).rect(x + w - t, y, t, h, c); for (let j = 0; j < h; j++) p.rect(x + Math.round((w - t) * j / (h - 1)), y + j, t, 1, c); },
  O: (p, x, y, w, h, t, c) => { roundBox(p, x, y, w, h, Math.round(w * .4), c); roundBox(p, x + t, y + t, w - t * 2, h - t * 2, Math.max(1, Math.round(w * .4) - t + 1), null); },
  R: (p, x, y, w, h, t, c) => { const m = Math.round(h * .62); roundBox(p, x, y, w, m, t, c); p.rect(x, y, t, h, c).rect(x + t, y + t, w - t * 2, m - t * 2, null); for (let j = m - 1; j < h; j++) p.rect(x + Math.round(w * .4 + (w * .6 - t) * (j - m + 1) / (h - m)), y + j, t, 1, c); },
  S: (p, x, y, w, h, t, c) => { const m = Math.round((h + t) / 2), k = Math.round(t * .85); roundBox(p, x, y, w, m, t, c); roundBox(p, x, y + h - m, w, m, t, c); p.rect(x + t, y + k, w - t, m - k * 2, null).rect(x + w - t, y + k, t, Math.round(h * .1), c).rect(x, y + h - m + k, w - t, m - k * 2, null).rect(x, y + h - k - Math.round(h * .1), t, Math.round(h * .1), c); },
  T: (p, x, y, w, h, t, c) => p.rect(x, y, w, t, c).rect(x + Math.floor((w - t) / 2), y, t, h, c),
  U: (p, x, y, w, h, t, c) => { roundBox(p, x, y - t * 2, w, h + t * 2, Math.round(w * .35), c); p.rect(x, y - t * 2, w, t * 2, null); roundBox(p, x + t, y - t * 2, w - t * 2, h + t, Math.max(1, Math.round(w * .35) - t + 1), null); },
  V: (p, x, y, w, h, t, c) => { for (let j = 0; j < h; j++) { const q = Math.round((w - t) / 2 * j / (h - 1)); p.rect(x + q, y + j, t, 1, c).rect(x + w - t - q, y + j, t, 1, c); } },
  "'": (p, x, y, w, h, t, c) => p.rect(x, y, t, t, c).rect(x + 1, y + t, t - 2, 3, c),
};
// Letters on their own sheet first, so that cutting a hole never cuts the letter beside it.
function letters(p, list, x, y, h, t, gap, paint) {
  for (const [ch, w, dy = 0] of list) { const q = new Px(p.w, p.h); GLYPH[ch](q, x, y + dy, w, h, ch === 'O' ? t - 1 : t, '#ffffff'); q.d.forEach((k, i) => { if (k) p.d[i] = paint(q, i % p.w, Math.floor(i / p.w), y + dy); }); x += w + gap; }
  return p;
}
const GAME_NAME = [[['B', 25, 2], ['A', 27, 0], ['L', 20, 2], ['O', 33, -2], ['U', 25, 1], ["'", 8, 0], ['S', 24, 2]], ['A', 'D', 'V', 'E', 'N', 'T', 'U', 'R', 'E']];
const LOGO = { w: 190, h: 100 };
const logoSprite = () => catCache.logo ??= (() => {
  const { w: W, h: H } = LOGO, top = new Px(W, H), gold = ['#fff0b0', '#ffe07a', '#ffc93c', '#ffae30', '#ec8426'], edge = '#1c0f33';
  const wide = GAME_NAME[0].reduce((n, l) => n + l[1] + 2, -2), x0 = Math.round((W - wide) / 2), y0 = 20, h = 40;
  letters(top, GAME_NAME[0], x0, y0, h, 9, 2, (q, x, y, ty) => {
    const near = (a, b) => !q.get(x + a, y + b), r = (y - ty) / h;
    if (near(0, -1) || near(-1, 0)) return '#fffbe6'; if (near(0, 1) || near(1, 0)) return '#b9531f'; if (near(0, 2) || near(2, 0)) return '#e07f26';
    return gold[Math.max(0, Math.min(4, Math.floor(r * 4.7 + (bayer(x, y) - .5) * .45)))];
  });
  // the O is a cat: ears on top, Balou's eyes in the dark inside
  const ox = x0 + GAME_NAME[0].slice(0, 3).reduce((n, l) => n + l[1] + 2, 0), oy = y0 - 2, om = ox + 16;
  for (const s of [-1, 1]) top.poly([[om + s * 15, oy + 9], [om + s * 16, oy - 6], [om + s * 14, oy - 12], [om + s * 8, oy - 5], [om + s * 2, oy + 2]], '#ffe07a').poly([[om + s * 13, oy + 2], [om + s * 13, oy - 7], [om + s * 8, oy]], '#f08a7a').line([[om + s * 14, oy - 12], [om + s * 8, oy - 5], [om + s * 3, oy + 1]], '#fffbe6');
  const p = new Px(W, H), hole = (x, y) => x > ox + 6 && x < ox + 27 && y > oy + 6 && y < oy + h - 6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (top.get(x, y) || hole(x, y)) for (let b = -2; b <= 7; b++) for (let a = -2; a <= 2; a++) if (Math.abs(a) + Math.max(0, -b, b - 5) < 4) p.set(x + a, y + b, edge);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (top.get(x, y)) for (let j = 1; j <= 4; j++) p.set(x, y + j, j < 3 ? '#a5452a' : '#74283a');
  top.d.forEach((k, i) => { if (k) p.d[i] = k; });
  for (const s of [-1, 1]) { const e = om + s * 4, v = oy + 20; p.ell(e, v, 3.4, 4.4, '#d2c838').rect(e - 1, v + 3, 3, 1, '#f7f08a').rect(e, v - 2, 1, 5, '#120c16').rect(e - 1, v - 1, 1, 3, '#120c16').rect(e - 1, v - 3, 1, 2, '#fff'); }
  // the ribbon below
  const ry = 72, a = 24, b = W - 25, wave = x => Math.round(Math.sin((x - a) / (b - a) * Math.PI) * -3);
  for (const s of [-1, 1]) { const e = s < 0 ? a : b; piece(p, 0, 0, W, H, q => q.poly([[e - s * 10, ry + 5], [e + s * 16, ry + 4], [e + s * 10, ry + 13], [e + s * 16, ry + 23], [e - s * 10, ry + 23]], '#97284a').poly([[e - s * 10, ry + 5], [e + s * 16, ry + 4], [e + s * 15, ry + 6], [e - s * 10, ry + 7]], '#c4415a'), 2, edge); }
  piece(p, 0, 0, W, H, q => { for (let x = a; x <= b; x++) { const y = ry + wave(x); q.rect(x, y, 1, 21, '#d9483b').rect(x, y, 1, 1, '#ff9a7a').rect(x, y + 1, 1, 1, '#ec6450').rect(x, y + 18, 1, 3, '#a12f3c'); if (x > a + 2 && x < b - 2 && x % 4 < 2) q.set(x, y + 3, '#ffc98a').set(x, y + 17, '#ffc98a'); } }, 2, edge);
  const list = GAME_NAME[1].map(c => [c, c === 'T' ? 11 : c === 'E' ? 10 : 12]), len = list.reduce((n, l) => n + l[1] + 3, -3); let lx = Math.round((W - len) / 2);
  for (const [ch, lw] of list) { const y = ry + 5 + wave(lx + lw / 2), q = new Px(W, H); GLYPH[ch](q, lx, y, lw, 11, 'EDRA'.includes(ch) ? 3 : 4, '#fff'); piece(p, 0, 1, W, H, z => { z.d = [...q.d]; z.d.forEach((k, i) => { if (k) z.d[i] = '#6b1a3c'; }); }, 1, '#6b1a3c'); q.d.forEach((k, i) => { if (k) { const v = Math.floor(i / W) - y; p.d[i] = v < 1 ? '#ffffff' : v < 7 ? '#fff6dc' : '#ffdc96'; } }); lx += lw + 3; }
  return toCanvas(p);
})();

/* ---------- the picture, in the pixels, colours and light of the game itself ---------- */
const NIGHT = '#241c66', dusk = (c, a = .42) => mix(c, NIGHT, a);
const COAT = ['#0d0b12', '#16131c', '#1f1b28', '#2b2635', '#3b3449', '#5a5070'];
const tinyPaw = (p, x, y, c, l) => ['..#.#..', '#.#.#.#', '#.....#', '..###..', '.#####.', '..###..'].forEach((row, j) => [...row].forEach((k, i) => k === '#' && p.set(x - 3 + i, y - 3 + j, j === 1 || j === 3 ? l : c)));
// Balou, sitting: the cat from the game, twice as big and drawn with twice the care.
const HERO = { w: 170, h: 138, x: 66, y: 50 };
const heroSprite = () => catCache.hero ??= (() => {
  const { w, h, x: X, y: Y } = HERO, f = COAT, eye = COATS.balou.eye;
  const cat = make(w, h, p => {
    // tail
    const tail = curve([[X + 24, Y + 78], [X + 40, Y + 80], [X + 50, Y + 72], [X + 50, Y + 58], [X + 45, Y + 46], [X + 49, Y + 36]].map(q => q), false);
    tail.forEach(([a, b], i) => p.ell(a, b, 5.6 - i / tail.length * 1.6, 5.6 - i / tail.length * 1.6, f[2])); tail.forEach(([a, b], i) => i > 6 && p.ell(a - 1.4, b - 1.2, 2.8, 2.8, f[3])); tail.forEach(([a, b], i) => i > 16 && p.rect(Math.round(a - 3), Math.round(b - 1), 1, 2, f[4]));
    // body: back, haunches, chest
    p.ball(X, Y + 50, 23, 32, f, .02).ball(X + 20, Y + 64, 16, 19, f, -.10).ball(X - 20, Y + 64, 16, 19, f, .04);
    p.ell(X + 27, Y + 80, 11, 5, f[2], f[1], f[4]).ell(X - 27, Y + 80, 11, 5, f[3], f[1], f[5]);
    p.ball(X, Y + 38, 17, 20, f, .06);
    // front legs and paws
    for (const s of [1, -1]) { const a = X + s * 8, c = s < 0 ? f[3] : f[2]; p.poly([[a - 7, Y + 44], [a + 7, Y + 44], [a + 6, Y + 78], [a - 6, Y + 78]], c).rect(a - 6, Y + 48, 2, 26, s < 0 ? f[4] : f[3]).rect(a + 4, Y + 48, 2, 30, f[1]).rect(a + 6, Y + 54, 1, 22, f[0]); p.ell(a - .5, Y + 80, 8.5, 5.2, c, f[1], f[5]); for (const k of [-3, 2]) p.rect(a + k, Y + 80, 1, 4, f[0]); }
    p.rect(X, Y + 58, 1, 24, f[0]); for (const s of [-1, 1]) for (const k of [-3, 2]) p.rect(X + s * 28 + k, Y + 81, 1, 3, f[0]);
    // strands of hair that catch the light
    for (const [a, b, n, c] of [[-31, 56, 5, 5], [-28, 53, 5, 5], [-25, 51, 4, 5], [-33, 62, 4, 4], [-22, 56, 4, 4], [-27, 60, 4, 4], [-14, 32, 5, 4], [-11, 36, 5, 4], [-15, 40, 4, 4], [22, 52, 4, 4], [26, 55, 4, 4], [18, 56, 3, 4], [10, 36, 4, 3], [-24, 68, 4, 4]]) p.line([[X + a, Y + b], [X + a - 1, Y + b + n]], f[c]);
    // white tuft, small
    p.rect(X - 3, Y + 34, 7, 2, '#f4f1f8').rect(X - 2, Y + 36, 5, 2, '#f4f1f8').rect(X - 1, Y + 38, 3, 2, '#f4f1f8').rect(X, Y + 40, 1, 2, '#f4f1f8').dots([[X - 4, Y + 35], [X - 3, Y + 37], [X + 4, Y + 35], [X + 3, Y + 38]], '#f4f1f8').dots([[X + 3, Y + 35], [X + 2, Y + 37], [X + 1, Y + 39], [X + 3, Y + 38], [X + 4, Y + 35]], '#bdb2d6');
    // ears
    for (const s of [-1, 1]) {
      p.poly([[X + s * 31, Y - 2], [X + s * 32, Y - 24], [X + s * 28, Y - 39], [X + s * 24, Y - 36], [X + s * 13, Y - 25], [X + s * 3, Y - 16]], s < 0 ? f[3] : f[2]);
      p.poly([[X + s * 27, Y - 12], [X + s * 28, Y - 24], [X + s * 26, Y - 31], [X + s * 17, Y - 21], [X + s * 12, Y - 15]], '#7a5560').poly([[X + s * 25, Y - 14], [X + s * 26, Y - 23], [X + s * 24, Y - 27], [X + s * 17, Y - 19]], '#a1707c').line([[X + s * 26, Y - 14], [X + s * 27, Y - 26]], '#5c3c4c', 1);
      for (const [a, b, c, d] of [[12, -16, 15, -23], [15, -15, 18, -21], [18, -14, 21, -18]]) p.line([[X + s * a, Y + b], [X + s * c, Y + d]], s < 0 ? f[5] : f[4]);
      if (s < 0) p.line([[X - 27, Y - 38], [X - 31, Y - 24], [X - 31, Y - 10]], f[5]).line([[X - 25, Y - 36], [X - 14, Y - 25]], f[4]); else p.line([[X + 25, Y - 36], [X + 12, Y - 24]], f[4]);
    }
    // head
    p.ball(X, Y - 1, 32, 22, f, .03).ball(X - 15, Y + 8, 17, 13, f, .0).ball(X + 15, Y + 8, 17, 13, f, -.08).ball(X, Y + 1, 27, 19, f, .02);
    for (const [s, a, b] of [[-1, 31, 10], [-1, 30, 14], [1, 31, 10], [1, 30, 14]]) p.poly([[X + s * (a - 4), Y + b - 2], [X + s * (a + 4), Y + b + 2], [X + s * (a - 4), Y + b + 3]], s < 0 ? f[3] : f[1]);
    for (const [a, b, c, d] of [[-14, -18, -20, -15], [-8, -20, -13, -19], [-20, -14, -25, -10], [-2, -20, -6, -20], [-26, -8, -28, -4], [5, -20, 2, -20], [-16, -14, -21, -11], [-9, -16, -13, -15]]) p.line([[X + a, Y + b], [X + c, Y + d]], f[5]);
    // eyes: the game's eyes with more light in them
    for (const s of [-1, 1]) {
      const e = X + s * 14, v = Y; p.ell(e, v, 10, 10, '#0b0810').ell(e, v + .5, 8.6, 8.6, tone(eye, -1.2)).ell(e, v + 1.5, 8, 7.4, eye).ell(e, v + 4.5, 6.4, 4, tone(eye, 1.4)).ell(e, v + 6, 4.6, 2, tone(eye, 2.6));
      p.ell(e, v, 4.6, 7, '#120c16').rect(e - 1, v + 4, 3, 2, '#3a2f4e').ell(e - 3, v - 3.4, 2.7, 2.7, '#ffffff').rect(e + 2, v + 3, 2, 2, '#ffffff').set(e - 4, v + 2, '#d8cff0');
      p.line([[e - s * 7, v - 7], [e - s * 3, v - 9], [e + s * 3, v - 9], [e + s * 8, v - 6]], '#0b0810', 2).line([[e + s * 9, v - 6], [e + s * 12, v - 9]], '#0b0810');
      p.line([[e - s * 3, v - 12], [e + s * 1, v - 14], [e + s * 6, v - 14]], f[5]);
    }
    // muzzle and nose
    p.ell(X - 5.5, Y + 13, 8, 6, '#443c55', f[2], '#665b7c').ell(X + 6, Y + 13, 8, 6, '#3f374f', f[2], '#5b5170'); p.rect(X - 2, Y + 8, 5, 2, '#a1707c').rect(X - 1, Y + 10, 3, 1, '#7a4e60').set(X - 2, Y + 8, '#d6a0aa').set(X - 1, Y + 8, '#d6a0aa').rect(X, Y + 11, 1, 4, f[0]);
    for (const s of [-1, 1]) for (const [a, b] of [[6, 13], [9, 11], [9, 14]]) p.set(X + s * a, Y + b, f[1]);
  }, INK, COATS.balou.rim);
  const sword = make(w, h, p => {
    const y = Y + 19;   // grip, guard, blade
    p.rect(X - 25, y - 2, 50, 5, '#c23a4c').rect(X - 25, y - 2, 50, 1, '#ec7468').rect(X - 25, y + 2, 50, 1, '#7e2040'); for (let i = -24; i < 25; i += 5) p.line([[X + i, y - 2], [X + i + 2, y + 2]], '#ffc93c').set(X + i, y - 2, '#fff0b0');
    p.ell(X - 29, y, 5, 5, '#ffc93c', '#c47a22', '#fff0b0').ell(X - 29, y, 2, 2, '#38b48c').set(X - 30, y - 1, '#d8fff0');
    p.poly([[X + 31, y - 5], [X + 70, y - 5], [X + 80, y], [X + 70, y + 5], [X + 31, y + 5]], '#c9d6f2').rect(X + 31, y - 5, 39, 2, '#ffffff').rect(X + 31, y + 1, 41, 2, '#93a5d8').rect(X + 31, y + 3, 39, 3, '#7082bd').rect(X + 33, y - 1, 36, 1, '#7f90c4').poly([[X + 70, y - 5], [X + 80, y], [X + 74, y]], '#ffffff');
    for (const k of [44, 49, 64]) for (let j = -5; j < 6; j++) p.set(X + k - Math.round(j / 2), y + j, '#ffffff'); for (let j = -5; j < 6; j++) p.set(X + 45 - Math.round(j / 2), y + j, '#ffffff');
    p.rect(X + 26, y - 9, 5, 19, '#ffc93c').rect(X + 26, y - 9, 2, 19, '#ffe58a').rect(X + 30, y - 9, 1, 19, '#c47a22').ell(X + 28, y - 10, 3.4, 2.6, '#ffc93c', '#c47a22', '#fff0b0').ell(X + 28, y + 10, 3.4, 2.6, '#ffc93c', '#c47a22', '#fff0b0').rect(X + 27, y - 1, 3, 3, '#38b48c').set(X + 27, y - 1, '#d8fff0');
  }, INK, '#3a1526');
  const top = make(w, h, p => {   // chin under the grip, lips and fangs over it, whiskers
    p.ell(X, Y + 23, 8, 3, f[2], f[1], f[3]); for (const s of [-1, 1]) p.poly([[X + s * 5, Y + 17], [X + s * 9, Y + 17], [X + s * 7, Y + 22]], '#fffaf0').set(X + s * 8, Y + 19, '#cfc4dc');
    p.line([[X - 12, Y + 16], [X - 6, Y + 17], [X, Y + 15], [X + 6, Y + 17], [X + 12, Y + 16]], '#0f0d14');
    for (const [a, b, c, d, e, g] of [[16, 11, 28, 7, 42, 7], [17, 14, 30, 12, 44, 14], [16, 16, 28, 17, 40, 21]]) for (const s of [-1, 1]) p.line([[X + s * a, Y + b], [X + s * c, Y + d], [X + s * e, Y + g]], s < 0 ? '#e6dcf6' : '#cabfe0');
  }, null);
  return layer('hero', w, h, () => { put(cat, 0, 0); put(sword, 0, 0); put(top, 0, 0); });
})();
// The cave of nine lives at night: rounded rocks, an arch of nine stones with a glowing paw on each, purple light from below.
const CAVE = { w: 176, h: 150, x: 88, r: 35 };
const caveSprite2 = () => catCache.cave2 ??= (() => {
  const { w, h, x: X, r } = CAVE, top = h - 74, st = ['#3a3466', '#524b80', '#6d6598', '#8a82b2', '#aea6cf'], moss = ['#2f6a5a', '#1f4a50', '#5fa866'];
  return layer('cave2', w, h, () => {
    put(make(w, h, p => {
      for (const [x, y, a, b] of [[28, 104, 27, 40], [148, 104, 27, 40], [50, 58, 34, 32], [126, 58, 34, 32], [88, 40, 40, 32]]) p.ball(x, y, a, b, st, -.08); p.rect(4, 108, 168, 42, st[1]);
      const R = [[14, 138, 13, 10], [36, 142, 11, 7], [160, 138, 14, 11], [138, 143, 10, 6], [12, 118, 10, 9], [30, 122, 12, 10], [164, 117, 11, 9], [146, 122, 12, 9], [18, 98, 12, 10], [38, 102, 10, 8], [158, 97, 12, 10], [138, 103, 9, 7], [24, 78, 12, 10], [152, 78, 12, 9], [36, 58, 12, 9], [142, 59, 12, 10], [30, 42, 9, 7], [54, 38, 13, 9], [122, 38, 13, 9], [146, 43, 8, 7], [74, 26, 12, 8], [102, 25, 13, 9], [88, 14, 12, 7], [60, 22, 8, 6], [117, 22, 8, 6], [44, 80, 7, 6], [133, 82, 7, 6]];
      R.forEach(([x, y, a, b], i) => { p.ell(x + 1, y + 2, a + .6, b + .6, st[0]); p.ball(x, y, a, b, st, .05 - x / w * .12); if (i % 3 === 0) p.line([[x + 1, y - 2], [x + 3, y + 1], [x + 2, y + 4]], st[1]); else p.dots([[x - a * .3 + .5 | 0, y + 1 | 0], [x + a * .3 | 0, y + 2 | 0]], st[1]); });
      // the opening
      p.ell(X, top, r + 4, r + 6, '#1b1440').rect(X - r - 4, top, r * 2 + 9, h - top, '#1b1440'); p.ell(X, top, r, r + 2, '#140d30').rect(X - r, top, r * 2 + 1, h - top, '#140d30');
      for (let j = top - r - 2; j < h; j++) for (let i = -r; i <= r; i++) if (p.get(X + i, j) === '#140d30') { const q = 1 - Math.hypot(i / 34, (j - top - 26) / 62) + (bayer(i + 64, j) - .5) * .13; p.set(X + i, j, q > .78 ? '#a06ae8' : q > .6 ? '#7a48c8' : q > .42 ? '#55309c' : q > .24 ? '#371f70' : q > .1 ? '#241650' : '#140d30'); }
      for (const [y, a, c] of [[126, 22, '#4b3a86'], [133, 27, '#5f4c9c'], [141, 32, '#7763b4']]) p.rect(X - a, h - 150 + y, a * 2 + 1, 9, tone(c, -1)).rect(X - a, h - 150 + y, a * 2 + 1, 3, c).rect(X - a, h - 150 + y, a * 2 + 1, 1, tone(c, 1.2));
      for (const x of [-26, -14, 9, 20]) p.poly([[X + x - 3, top - r + 4 + Math.abs(x) / 3], [X + x + 3, top - r + 4 + Math.abs(x) / 3], [X + x, top - r + 14 + Math.abs(x) / 2]], '#3a3466');
      // pillars and the nine stones
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const x = X + s * (r + 7) + (k % 2 ? s : 0), y = h - 8 - k * 14; p.ell(x, y, 8.5, 7.8, st[0]).ball(x, y - 1, 8, 6.8, st, .1 - (s > 0 ? .07 : 0)); }
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + .5) / 9), x = Math.round(X + Math.cos(a) * (r + 8)), y = Math.round(top + 1 + Math.sin(a) * (r + 10)); p.ell(x, y, 9.4, 8.8, st[0]).ball(x, y - .5, 8.6, 7.8, ['#4d4678', '#6d6598', '#857db0', '#9b93c4', '#c3bbe0'], .02); }
      // moss that hangs over the edge
      for (const [x, y, a, b] of [[88, 7, 22, 5], [52, 27, 15, 5], [125, 28, 15, 5], [22, 66, 11, 4], [156, 66, 11, 4], [8, 146, 8, 5], [168, 146, 8, 5]]) { leaves(p, x, y, a, b, ...moss); for (let i = -a + 2; i < a - 1; i += 3) p.rect(Math.round(x + i), Math.round(y + b - 1), 2, 2 + Math.floor(rnd(i, x) * 5), moss[rnd(i, 3) > .5 ? 0 : 1]); }
      for (const [x, y, n] of [[60, 32, 26], [118, 33, 18], [72, 14, 12], [134, 60, 26], [105, 13, 15]]) for (let j = 0; j < n; j++) { const a = Math.round(x + Math.sin(j / 4 + x) * 1.6); p.set(a, y + j, '#2f6a5a'); if (j % 4 === 1) p.rect(a + 1, y + j, 2, 1, '#5fa866').set(a + 2, y + j - 1, '#7cc87a'); if (j % 4 === 3) p.rect(a - 2, y + j, 2, 1, '#4a8f60'); }
    }), 0, 0);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + .5) / 9), x = Math.round(X + Math.cos(a) * (r + 8)), y = Math.round(top + 1 + Math.sin(a) * (r + 10)); glow(x, y, 12, '#ffc93c', .35); put(make(11, 9, p => tinyPaw(p, 4, 4, '#ffcf4a', '#fff6c4'), null), x - 5, y - 5); }
  });
})();
const crystal = (p, x, y, n, c) => p.poly([[x - 2, y], [x - 3, y - n + 3], [x, y - n], [x + 3, y - n + 3], [x + 2, y]], c).line([[x - 2, y - 1], [x - 2, y - n + 3]], tone(c, 2)).line([[x + 2, y - 1], [x + 2, y - n + 3]], tone(c, -1));
const still = ({ w, h, feet, me, cave, stall, logo }) => {
  const g = stall[1] - 22, rx = i => rnd(i, 5) * w;
  sky(0, 0, w, g + 6, ['#0b0a2a', '#141142', '#231c60', '#3b2a80', '#65409a', '#a45aa0'], 6);
  // a band of star dust, then the stars
  for (let j = 0; j < g; j++) for (let x = 0; x < w; x++) { const d = Math.abs(j - (logo + 92) + (x - w / 2) * .55) / 34, n = 1 - d + (Math.sin(x / 9 + j / 13) + Math.sin(j / 7 - x / 15)) * .22; if (n > bayer(x, j) * 1.5 + .35) box(x, j, 1, 1, '#a884e022'); }
  for (let i = 0; i < 150; i++) { const a = rnd(i) * w, b = rnd(i, 2) * g * .92; box(a, b, 1, 1, i % 4 ? i % 3 ? '#8078c4' : '#cfc3f0' : '#fff'); if (i % 13 === 0) { box(a - 1, b, 3, 1, '#cfc3f0'); box(a, b - 1, 1, 3, '#cfc3f0'); box(a, b, 1, 1, '#fff'); } }
  const mx = cave[0] + 26, my = cave[1] - 158; if (my > logo + LOGO.h + 12) { glow(mx, my, 62, '#d8c8ff', .5); put(make(60, 60, p => { p.ell(30, 30, 24, 24, '#fff3cf'); for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) if (p.get(x, y) && Math.hypot(x - 24, y - 24) > 23.5 + bayer(x, y) * 3) p.set(x, y, '#ead9b4'); for (const [a, b, r] of [[22, 20, 4], [36, 30, 6], [22, 38, 3], [41, 18, 2.5], [31, 44, 3]]) p.ell(a, b, r, r * .85, '#e4d2a8').ell(a + 1, b + 1, r - 1, r * .85 - 1, '#efe0bb'); }, null), mx - 30, my - 30); }
  const cloud = (x, y, n, c) => put(make(76, 26, p => { for (const [a, b, r] of [[14, 18, 7], [26, 14, 9], [40, 12, 10], [54, 15, 8], [64, 19, 5]]) p.ell(a * n, b * n, r * n, r * n * .8, c, tone(c, -.7), tone(c, 1)); p.rect(10 * n, 19 * n, 58 * n, 4 * n, tone(c, -.7)); }, null), x, y);
  cloud(-16, stall[1] - 142, 1, '#5b4796'); cloud(w - 40, my + 12, 1, '#6a50a2'); cloud(48, stall[1] - 128, .6, '#4c3c88');
  // hills and woods, darker as they come closer
  for (let k = 0; k < 3; k++) { const c = ['#4d3f8a', '#35306f', '#232a58'][k]; for (let x = 0; x < w; x++) { const q = Math.round(g - 36 + k * 13 - Math.sin(x / (30 - k * 5) + k * 2) * 7); box(x, q, 1, g - q + 12, c); box(x, q, 1, 1, tone(c, .7)); } for (let i = 0; i < Math.ceil(w / 22) + 1; i++) { const s = far(treeSprite(i % 2 ? 0 : 4, k > 1), c, .86 - k * .1); stand(s, (i + .5 * (k % 2)) * 23, g - 24 + k * 14 + rnd(i, k) * 5); } }
  // grass by night
  for (let j = g; j < h; j++) for (let x = 0; x < w; x++) { const n = Math.sin(x / 17 + j / 23) + Math.sin(j / 13 - x / 31), q = bayer(x, j) - .5; box(x, j, 1, 1, dusk(j === g ? '#8fc060' : n + q * .8 > .9 ? '#6ba552' : n + q * .8 < -.8 ? '#46814a' : '#57934c')); }
  // the path: round stones set in sand
  const mid = d => cave[0] - (cave[0] - me) * Math.min(1, d / (feet - cave[1])), half = d => 26 + d * .36;
  for (let j = cave[1] - 3; j < h; j++) { const d = j - cave[1], a = mid(d), b = half(d); for (let x = Math.floor(a - b); x < a + b; x++) { const e = b - Math.abs(x - a); if (e < 3 && rnd(x >> 1, j >> 1) > .5) continue; box(x, j, 1, 1, dusk(e < 2 ? '#94704f' : rnd(x, j) > .94 ? '#a88560' : '#b8956c', .5)); } }
  for (let j = 0, d = 3; d < h - cave[1] + 8; j++, d += 6 + d * .022) for (let i = -8; i < 9; i++) { const n = 1 + d / 170, x = mid(d) + (i + (j % 2) * .5) * 14.5 * n + (rnd(i, j) - .5) * 3; if (Math.abs(x - mid(d)) > half(d) - 7 * n) continue; const c = ['#9a86b4', '#8a78a8', '#a794bd'][Math.floor(rnd(i + 9, j) * 3)], a = Math.round(6.2 * n), b = Math.max(2, Math.round(2.6 * n)); put(layer(['cob', c, a, b, (i + j) & 1], a * 2 + 3, b * 2 + 4, () => put(make(a * 2 + 3, b * 2 + 4, p => { p.ell(a + 1, b + 2, a, b, '#3d2f62').ell(a + 1, b + 1, a, b, tone(c, -.8)).ell(a, b + .5, a - 1, b - .6, c); p.rect(Math.round(a * .55), 2, Math.max(2, Math.round(a * .7)), 1, tone(c, 1.3)); if ((i + j) & 1) p.set(a + 3, b + 1, tone(c, -1.6)).set(a + 4, b, tone(c, -1.6)); }, null), 0, 0)), x - a, cave[1] + d - b); }
  const free = (x, j) => Math.abs(x - mid(j - cave[1])) > half(Math.max(0, j - cave[1])) + 4 || j < cave[1] - 2;
  for (let i = 0; i < 150; i++) { const x = rx(i), j = g + 3 + rnd(i, 6) * (h - g); if (!free(x, j)) continue; const c = dusk(i % 3 ? '#8fc060' : '#b5dc78', .32); box(x, j, 1, 3, c); box(x + 2, j + 1, 1, 2, c); if (i % 2) box(x - 2, j + 1, 1, 2, c); if (i % 6 === 0) { const k = ['#ff9fc0', '#e8dcff', '#ffd86a'][i % 5 % 3]; box(x - 1, j - 1, 3, 1, k); box(x, j - 2, 1, 3, k); box(x, j - 1, 1, 1, '#fff6c4'); } }
  shadow(cave[0], cave[1], 74); put(caveSprite2(), cave[0] - CAVE.x, cave[1] + 3 - CAVE.h);
  // purple light on the first stones of the path, crystals beside the opening
  glow(cave[0], cave[1] + 8, 46, '#b07aff', .35);
  put(make(60, 34, p => { crystal(p, 12, 30, 16, '#6fd3ee'); crystal(p, 19, 31, 22, '#c79bff'); crystal(p, 26, 30, 12, '#ff9fd6'); }), cave[0] + 26, cave[1] - 26); glow(cave[0] + 45, cave[1] - 6, 22, '#c79bff', .35);
  const mush = (x, y, n) => put(make(30, 26, p => { p.rect(13 - n, 12, 2 + n, 11, '#f3e3c6').rect(13, 12, 1 + n, 11, '#c9b0a8').ell(13, 10, 6 + n * 2, 5 + n, '#d9483b', '#97284a', '#ff8a6a').rect(6 - n, 12, 15 + n * 2, 1, '#7e2040').rect(9, 7, 2, 2, '#fff6e4').rect(15, 8, 3, 2, '#fff6e4').rect(12, 4 + (n ? 0 : 1), 2, 2, '#fff6e4'); }), x - 14, y - 23);
  // the stall in warm light
  const [sx, sy] = stall; shadow(sx, sy, 42); glow(sx, sy - 50, 74, '#ffb35a', .3); stand(far(stallBack(), NIGHT, .2), sx, sy + 1); glow(sx, sy - 58, 40, '#ffc870', .5);
  stand(catSprite('mickey', 'sit', 'open', 0), sx - 17, sy - 9); stand(catSprite('felix', 'sit', 'open', 0), sx + 18, sy - 9, true); stand(far(stallFront(), NIGHT, .16), sx, sy + 1);
  for (let i = 0; i < 8; i++) { const x = sx - 40 + i * 11.5, y = sy - 72 + [0, 2, 3, 2][i % 4], c = ['#ffe08a', '#ff9fb0', '#9fe0e8'][i % 3]; box(x, y - 1, 2, 1, '#3a1526'); box(x, y, 2, 3, c); box(x, y, 1, 1, '#fff'); glow(x + 1, y + 1, 7, c, .45); }
  for (let x = sx - 40; x < sx + 42; x++) box(x, sy - 74 + Math.round(Math.sin((x - sx + 40) / 46 * Math.PI) ** 2 * 3), 1, 1, '#3a1526'); glow(sx, sy + 6, 52, '#ffb35a', .3);
  mush(9, cave[1] + 50, 1); mush(23, cave[1] + 54, 0); mush(w - 13, cave[1] + 52, 1);
  for (const [a, b, n] of [[17, 76, 0], [w - 16, 82, 1]]) put(make(26, 18, p => p.ball(12, 9, 9 + n * 2, 6, ['#3a3466', '#524b80', '#6d6598', '#8a82b2', '#aea6cf']).line([[11, 7], [14, 10]], '#524b80')), a - 12, cave[1] + b - 10);
  // a torch beside the cave
  const tx = w - 10, ty = cave[1] - 34; glow(tx, ty, 50, '#ff9a4a', .32); put(make(14, 50, p => p.rect(5, 8, 4, 40, '#8a4f2a').rect(5, 8, 1, 40, '#c98a4a').rect(2, 5, 10, 5, '#6d6598').rect(2, 5, 10, 1, '#aea6cf').rect(4, 22, 6, 2, '#6d6598')), tx - 7, ty - 2); glow(tx, ty + 48, 26, '#ff9a4a', .25);
  // fish bones and coins he drops on the way
  put(make(24, 13, p => p.rect(4, 6, 13, 1, '#fff6e4').rect(8, 3, 1, 7, '#fff6e4').rect(11, 3, 1, 7, '#fff6e4').rect(14, 4, 1, 5, '#fff6e4').ell(4, 6, 2.6, 2.6, '#fff6e4').set(4, 5, INK).poly([[17, 6], [20, 3], [20, 9]], '#fff6e4')), me - 62, feet + 8);
  for (const [a, b] of [[48, 9], [57, 13], [43, 15]]) put(make(12, 10, p => p.ell(5, 5, 3.6, 3, '#ffc93c', '#c47a22', '#fff0b0')), me + a, feet + b - 6);
  // light behind him, his shadow, and Balou
  glow(me, feet - 62, 74, '#a884ff', .28); box(me - 38, feet - 3, 92, 5, '#1a103a80'); box(me - 32, feet - 5, 84, 9, '#1a103a80'); put(heroSprite(), me - HERO.x, feet - 84 - HERO.y);
  // bushes close to us
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(make(64, 44, p => { leaves(p, 32, 26, 22 - i * 3, 14 - i, ...[['#1f4a5a', '#16304a', '#2f6a68'], ['#24566a', '#1a3a54', '#3a7d78'], ['#1c4050', '#142a42', '#2a5e60']][i]); if (i === 1) p.dots([[24, 20], [36, 17], [42, 25]], '#ff9fc0').dots([[25, 20], [37, 17], [43, 25]], '#ffd0e0'); }, '#0f1a34'), (s < 0 ? i * 15 - 34 : w - 30 - i * 15), h - 38 + i * 9);
  V.g.drawImage(vignette(w, h, .9), 0, 0); put(logoSprite(), Math.round((w - LOGO.w) / 2), logo);
};
const Title = {
  on: false,
  // The same pixels as in the rest of the game: about 195 of them fit across a phone.
  size(c) { const st = c.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(st.width * dpr / 176)) / dpr, w = Math.ceil(st.width / k), h = Math.ceil(st.height / k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; } return [w, h]; },
  plan(w, h) { const feet = h - 50, logo = Math.max(8, Math.round((h - 330) * .22)), me = Math.round(w / 2) - 4; return { w, h, feet, me, logo, cave: [me + 40, feet - 66], stall: [Math.max(45, me - 48), feet - 86] }; },
  draw(t) {
    const c = document.getElementById('titleArt'), [w, h] = this.size(c), q = this.plan(w, h), { feet, me, cave } = q, was = [V.g, V.w, V.h]; V.g = c.getContext('2d'); V.g.imageSmoothingEnabled = false; V.w = w; V.h = h;
    try {
      V.g.drawImage(layer(['title', w, h], w, h, () => still(q)), 0, 0);
      for (let i = 0; i < 6; i++) { const a = rnd(i, 41) * w, b = q.logo + 100 + rnd(i, 42) * 40, s = Math.sin(t * 1.2 + i * 1.9); if (s > .3) { box(a - 1, b, 3, 1, '#fff6e0'); box(a, b - 1, 1, 3, '#fff6e0'); } }
      for (let i = 0; i < 10; i++) { const a = Math.sin(t * 1.4 + i * 2.1); if (a < 0) continue; const x = rnd(i, 71) * w + Math.sin(t * .4 + i) * 8, y = feet - 50 + rnd(i, 72) * 70 + Math.cos(t * .6 + i * 2) * 5; glow(x, y, 5, '#e8ff9a', a > .5 ? .5 : .25); box(x, y, 1, 1, '#faffd0'); }
      if (t % 7 > 1.2) for (const [x, y, k] of [[6, -76, 0], [18, -62, 1.7]]) if ((t + k) % 3.4 > .16) for (const e of [0, 6]) { box(cave[0] + x + e, cave[1] + y, 3, 3, '#ffd23c'); box(cave[0] + x + e + 1, cave[1] + y, 1, 3, INK); }
      const tx = w - 10, ty = cave[1] - 32, f = Math.floor(t * 8) % 3; glow(tx, ty, 24 + f, '#ff9a4a', .4); disc(tx, ty - 1, 4, '#f2602e', 7 + f); disc(tx, ty, 3, '#ffa03c', 5 + f); disc(tx, ty + 1, 2, '#ffe58a', 3); box(tx - 2 + f, ty - 10 - f, 1, 2, '#ffb05a');
      const s = t % 4, x = me + 72, y = feet - 68; if (s < .5) { const r = s < .12 || s > .38 ? 2 : 5; box(x - r, y, r * 2 + 1, 1, '#fff'); box(x, y - r, 1, r * 2 + 1, '#fff'); }
    } finally { [V.g, V.w, V.h] = was; }
  },
};
Title.kit = { curve, blob, brush, clip, piece, toCanvas };   // the pictures on the cards use the same tools
return Title;
})();
