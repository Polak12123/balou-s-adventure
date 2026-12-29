// The title screen: at night Balou runs out of the cave with a sword in his mouth. Mickey and Felix watch from their stall.
// Balou holds one pose; only small lights move. This picture has its own canvas with pixels half as big as in the game, for more detail.
// Every tap goes on to the game. game.js calls Title.draw as long as Title.on is true.
const Title = (() => {
/* ---------- tools for a cartoon look: smooth shapes, flat colours, bold outlines ---------- */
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
// The game's sprites with pixels half as big: corners are rounded off, nothing else changes.
const fine = s => s.fine ??= (() => {
  const w = s.width, h = s.height, a = new Uint32Array(s.getContext('2d').getImageData(0, 0, w, h).data.buffer), c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'), m = g.createImageData(w * 2, h * 2), o = new Uint32Array(m.data.buffer), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), k = at(x, y + 1), i = y * 2 * w * 2 + x * 2, W = w * 2, on = b !== k && d !== f; o[i] = on && d === b ? d : e; o[i + 1] = on && b === f ? f : e; o[i + W] = on && d === k ? d : e; o[i + W + 1] = on && k === f ? f : e; }
  g.putImageData(m, 0, 0); return c;
})();
const surface = (w, h, fn) => { const p = new Px(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.d[y * w + x] = fn(x, y); return toCanvas(p); };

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
const GAME_NAME = [[['B', 48, 4], ['A', 50, 1], ['L', 38, 3], ['O', 62, -3], ['U', 48, 2], ["'", 14, 0], ['S', 44, 4]], ['A', 'D', 'V', 'E', 'N', 'T', 'U', 'R', 'E']];
const logoSprite = () => catCache.logo ??= (() => {
  const W = 352, H = 172, top = new Px(W, H), gold = ['#fff3bd', '#ffe27a', '#ffd04a', '#ffba34', '#f79a2a'];
  const wide = GAME_NAME[0].reduce((n, l) => n + l[1] + 4, -4), x0 = Math.round((W - wide) / 2), y0 = 30, h = 70;
  letters(top, GAME_NAME[0], x0, y0, h, 16, 4, (q, x, y, ty) => {
    const near = (a, b) => !q.get(x + a, y + b), r = (y - ty) / h;
    if (near(0, -1) || near(-1, 0)) return '#fffdf0'; if (near(0, -2) || near(-2, 0) || near(-1, -1)) return '#fff3bd'; if (near(0, 1) || near(1, 0)) return '#b9531f'; if (near(0, 3) || near(3, 0) || near(2, 2)) return '#e07f26';
    if (r > .1 && r < .3 && near(-6, 0) !== near(-4, 0)) return '#fffdf0'; return gold[Math.max(0, Math.min(4, Math.floor(r * 4.7 + (bayer(x, y) - .5) * .5)))];
  });
  // the O is a cat: ears on top, Balou's eyes in the dark inside
  const ox = x0 + 48 + 50 + 38 + 12, oy = y0 - 3, om = ox + 31;
  for (const s of [-1, 1]) { blob(top, [[om + s * 29, oy + 16], [om + s * 30, oy - 4], [om + s * 27, oy - 21, 1], [om + s * 14, oy - 10], [om + s * 4, oy + 5]], '#fff3bd'); blob(top, [[om + s * 27, oy + 14], [om + s * 28, oy - 2], [om + s * 26, oy - 16, 1], [om + s * 14, oy - 5], [om + s * 6, oy + 6]], '#ffd96a'); blob(top, [[om + s * 24, oy + 5], [om + s * 25, oy - 9, 1], [om + s * 14, oy + 1]], '#f08a7a'); }
  const p = new Px(W, H), dark = (x, y) => top.get(x, y) || x > ox + 12 && x < ox + 50 && y > oy + 12 && y < oy + h - 12, spread = [];
  for (let b = -5; b <= 13; b++) for (let a = -5; a <= 5; a++) { const v = b > 8 ? b - 8 : b < 0 ? b : 0; if (a * a + v * v <= 26) spread.push([a, b]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dark(x, y) && (!dark(x - 1, y) || !dark(x + 1, y) || !dark(x, y - 1) || !dark(x, y + 1) || !top.get(x, y))) for (const [a, b] of spread) p.set(x + a, y + b, '#1c0f33');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (top.get(x, y)) for (let j = 1; j <= 8; j++) p.set(x, y + j, j < 3 ? '#a8452a' : j < 6 ? '#8a3228' : '#64223a');
  top.d.forEach((k, i) => { if (k) p.d[i] = k; });
  for (const s of [-1, 1]) { const e = om + s * 9, v = oy + 34; p.ell(e, v, 7.5, 9.5, '#8f9a2a').ell(e, v + 1, 7, 8.5, '#e0d848').ell(e, v + 5, 5, 4, '#f7f08a').ell(e, v, 4, 6.5, '#120c16').ell(e - 2, v - 4, 2.4, 2.4, '#fff').set(e + 2, v + 4, '#fff').set(e + 1, v + 4, '#fff'); } p.rect(om - 2, oy + 47, 4, 2, '#d98a9a');
  // the ribbon below
  const ry = 119, a = 36, b = W - 37, wave = x => Math.round(Math.sin((x - a) / (b - a) * Math.PI) * -5);
  for (const s of [-1, 1]) { const e = s < 0 ? a : b; piece(p, 0, 0, W, H, q => { q.poly([[e - s * 22, ry + 12], [e + s * 30, ry + 9], [e + s * 18, ry + 27], [e + s * 30, ry + 46], [e - s * 22, ry + 47]], '#9c2a48'); clip(q, z => z.poly([[e - s * 22, ry + 12], [e + s * 30, ry + 9], [e + s * 30, ry + 13], [e - s * 22, ry + 16]], '#c4415a').poly([[e - s * 22, ry + 42], [e + s * 34, ry + 41], [e + s * 34, ry + 47], [e - s * 22, ry + 48]], '#6b1a3c')); }, 3, '#1c0f33'); piece(p, 0, 0, W, H, q => q.poly([[e, ry + 36], [e - s * 20, ry + 36], [e - s * 20, ry + 47]], '#4a1232'), 1, '#1c0f33'); }
  piece(p, 0, 0, W, H, q => { for (let x = a; x <= b; x++) { const y = ry + wave(x); q.rect(x, y, 1, 38, '#d23a50').rect(x, y, 1, 2, '#ff9a8a').rect(x, y + 2, 1, 3, '#ea5a62').rect(x, y + 33, 1, 5, '#a02844'); if (x > a + 5 && x < b - 5) { q.set(x, y + 6, x % 6 < 4 ? '#ffc98a' : '#d23a50').set(x, y + 31, x % 6 < 4 ? '#ffc98a' : '#a02844'); } } }, 3, '#1c0f33');
  const list = GAME_NAME[1].map(c => [c, c === 'T' || c === 'E' ? 20 : 22]), len = list.reduce((n, l) => n + l[1] + 6, -6); let lx = Math.round((W - len) / 2);
  for (const [ch, lw] of list) { const y = ry + 9 + wave(lx + lw / 2); piece(p, 0, 1, W, H, q => GLYPH[ch](q, lx, y, lw, 20, 6, '#6b1a3c'), 1, '#6b1a3c'); const q = new Px(W, H); GLYPH[ch](q, lx, y, lw, 20, 6, '#fff'); q.d.forEach((k, i) => { if (k) { const v = Math.floor(i / W) - y; p.d[i] = v < 2 ? '#ffffff' : v < 11 ? '#fff8dc' : '#ffe09a'; } }); lx += lw + 6; }
  return toCanvas(p);
})();

/* ---------- Balou ---------- */
const HERO = { w: 330, h: 316, x: 136, y: 116 };   // x, y is the middle of his face in the picture
const heroSprite = () => catCache.hero ??= (() => {
  const { w, h, x: X, y: Y } = HERO, p = new Px(w, h), P = list => list.map(([a, b, c]) => [X + a, Y + b, c]);
  const base = '#2b2538', deep = '#1b1626', lit = '#433a57', shine = '#665a82', line = '#0c0716', pink = '#c77d92', add = (fn, t = 2) => piece(p, 0, 0, w, h, fn, t, line);
  // The body follows photos of cats running at the camera: a deep chest, elbows close to it, both front legs coming down from under the
  // shoulders, a narrow waist, and strong thighs with the heels far back. flesh() is a limb whose thickness changes at every joint: x, y, thickness.
  const flesh = (q, pts, c, dx = 0, dy = 0, k = 1) => { const a = curve(P(pts.map(([x, y]) => [x, y])), false), b = curve(pts.map(z => [z[2], 0]), false); for (let i = 0; i + 1 < a.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]))); for (let u = 0; u <= n; u++) { const f = u / n, r = b[i][0] + (b[i + 1][0] - b[i][0]) * f; q.ell(a[i][0] + (a[i + 1][0] - a[i][0]) * f + dx * r, a[i][1] + (a[i + 1][1] - a[i][1]) * f + dy * r, r * k, r * k, c); } } return q; };
  // A leg with its paw. toe is where the paw points: [x, y, size].
  const leg = (pts, toe, far) => add(q => {
    const c = far ? '#221c2f' : base, [a, b, r] = toe; flesh(q, pts, c); q.ell(X + a, Y + b, r, r * .78, c);
    clip(q, z => { flesh(z, pts, deep, .62, .2, .75); z.ell(X + a + r * .3, Y + b + r * .62, r, r * .45, deep); if (!far) { flesh(z, pts.slice(1), lit, -.62, -.1, .2); z.ell(X + a - r * .25, Y + b - r * .42, r * .5, r * .2, shine); } else z.ell(X + a - r * .2, Y + b - r * .4, r * .5, r * .2, lit); for (const u of [-.34, .28]) z.line([[X + a + r * u, Y + b + r * .12], [X + a + r * u * 1.15, Y + b + r * .72]], line, 2); });
  });
  // tail, flying behind him
  add(q => { const t = [[100, 66], [126, 52], [136, 20], [130, -14], [144, -44], [168, -48]]; brush(q, P(t), 11, 8, base); clip(q, z => { brush(z, P(t.map(([a, b]) => [a + 6, b + 4])), 6, 4, deep); brush(z, P(t.map(([a, b]) => [a - 6, b - 4])), 2, 1.5, shine); }); });
  leg([[98, 80, 24], [118, 98, 15], [147, 102, 8], [161, 115, 7]], [166, 120, 11], true);
  // chest, back and belly in one piece
  add(q => {
    blob(q, P([[-46, 40], [-49, 74], [-40, 104], [-18, 121], [8, 122], [34, 114], [58, 107], [84, 110], [108, 98], [117, 74], [104, 52], [76, 44], [44, 38]]), base);
    clip(q, z => { blob(z, P([[-24, 122], [4, 114], [30, 104], [58, 96], [78, 100], [80, 124], [0, 134]]), deep); blob(z, P([[54, 48], [80, 49], [102, 60], [110, 74], [96, 63], [76, 56]]), lit); blob(z, P([[-47, 58], [-40, 60], [-39, 84], [-30, 102], [-42, 98], [-51, 76]]), lit); });
  });
  // the near back leg pushes off; its thigh melts into the hip
  leg([[88, 80, 28], [92, 106, 21], [119, 126, 10], [136, 144, 8]], [142, 151, 13]);
  blob(p, P([[58, 62], [80, 54], [102, 62], [108, 80], [98, 92], [76, 90], [60, 80]]), base); blob(p, P([[74, 56], [88, 56], [104, 66], [109, 80], [98, 70], [86, 63]]), lit); brush(p, P([[66, 88], [63, 100], [66, 112]]), 1, 1, line);
  // front legs: one folded at the wrist, one reaching for the ground. The shoulders flow into the chest
  leg([[24, 82, 21], [33, 112, 15], [18, 134, 11], [10, 142, 10]], [5, 154, 16]);
  blob(p, P([[2, 62], [30, 60], [46, 72], [46, 92], [36, 101], [18, 100], [4, 90]]), base); brush(p, P([[46, 84], [47, 96], [43, 106]]), 1.2, 1, line); blob(p, P([[32, 68], [42, 76], [43, 92], [38, 84]]), lit);
  leg([[-24, 80, 22], [-39, 110, 17], [-60, 133, 12], [-73, 147, 11]], [-80, 157, 18]);
  blob(p, P([[-43, 62], [-20, 58], [0, 66], [0, 88], [-8, 101], [-26, 104], [-39, 96], [-45, 80]]), base); blob(p, P([[-44, 64], [-37, 66], [-38, 86], [-42, 98], [-46, 82]]), lit); brush(p, P([[-9, 104], [-3, 96], [0, 86]]), 1, .6, deep);
  // the white tuft
  blob(p, P([[-13, 68], [0, 64], [13, 68], [11, 80, 1], [6, 78], [2, 91, 1], [-3, 80], [-9, 84, 1]]), '#f7f3fb'); blob(p, P([[4, 68], [13, 68], [11, 80, 1], [6, 78], [3, 88, 1]]), '#c9bfdc');

  // ears
  for (const s of [-1, 1]) add(q => {
    const L = P([[s * 72, 0], [s * 80, -44], [s * 80, -98, 1], [s * 46, -78], [s * 12, -44], [s * 30, 0]]); blob(q, L, s < 0 ? base : '#262032');
    clip(q, z => { blob(z, P([[s * 64, -26], [s * 71, -52], [s * 73, -84, 1], [s * 48, -66], [s * 30, -44], [s * 40, -24]]), '#7d4d66'); blob(z, P([[s * 62, -28], [s * 68, -50], [s * 69, -72, 1], [s * 52, -58], [s * 42, -38]]), pink); for (const [a, b, c, d] of [[30, -40, 47, -62], [36, -36, 56, -56], [44, -34, 62, -48]]) blob(z, P([[s * a, b], [s * (a + c) / 2 - 3 * s, (b + d) / 2 - 3], [s * c, d, 1], [s * (a + 13), b + 4]]), lit); if (s < 0) brush(z, P([[-78, -94], [-78, -44], [-72, -14]]), 2, 2, shine); else brush(z, P([[74, -95], [46, -77], [22, -54]]), 1.6, 1.6, lit); });
  });
  // the head: wide, round and soft
  add(q => {
    blob(q, P([[-79, 8], [-74, -24], [-52, -50], [-20, -60], [20, -60], [52, -50], [74, -24], [79, 8], [74, 28], [54, 47], [24, 57], [-24, 57], [-54, 47], [-74, 28]]), base);
    for (const s of [-1, 1]) q.poly(P([[s * 72, 14], [s * 90, 24], [s * 73, 28]]), base).poly(P([[s * 70, 24], [s * 82, 37], [s * 62, 40]]), base);
    clip(q, z => { blob(z, P([[-60, 44], [-20, 52], [30, 50], [62, 30], [74, -10], [92, 0], [92, 50], [30, 70], [-50, 66]]), deep); blob(z, P([[-60, -34], [-34, -51], [2, -56], [16, -52], [-14, -46], [-44, -32], [-58, -16]]), lit); blob(z, P([[-48, -38], [-30, -48], [-10, -51], [-28, -43]]), shine); z.ell(X + 22, Y - 53, 4, 1.8, shine); });
  });
  // the sword, a little tilted
  const th = -.075, S = (u, v) => [X + u * Math.cos(th) - v * Math.sin(th), Y + 46 + u * Math.sin(th) + v * Math.cos(th)], T = l => l.map(([u, v, c]) => [...S(u, v), c]);
  add(q => q.poly(T([[-66, -7], [64, -7], [64, 7], [-66, 7]]), '#c23a4c'));
  { const q = new Px(w, h).poly(T([[-66, -7], [64, -7], [64, 7], [-66, 7]]), '#fff'); clip(q, z => { z.poly(T([[-70, -7], [66, -7], [66, 8], [-70, 8]]), '#c23a4c').poly(T([[-70, 3], [66, 3], [66, 8], [-70, 8]]), '#8c2440').poly(T([[-70, -7], [66, -7], [66, -4], [-70, -4]]), '#f0787a'); for (let i = -64; i < 66; i += 12) z.poly(T([[i, -8], [i + 3, -8], [i + 9, 8], [i + 6, 8]]), '#5e1a36').line([S(i - 1, -7), S(i + 5, 8)], '#ff9a94'); }); q.d.forEach((k, i) => { if (k) p.d[i] = k; }); }
  add(q => { const [a, b] = S(-76, 0); q.ell(a, b, 12, 12, '#ffc93c'); clip(q, z => { z.ell(a + 4, b + 5, 11, 10, '#e0962a').ell(a - 1, b - 1, 9.5, 9.5, '#ffc93c').ell(a - 4, b - 6, 4, 2.4, '#fff6c4').ell(a, b + 1, 5, 5, '#1f7d6a').ell(a, b, 4, 4, '#4fd0a0').ell(a - 1, b - 2, 1.6, 1.4, '#eafff4'); }); });
  add(q => { const E = [[72, -14], [138, -13], [158, -8], [172, 2, 1], [158, 11], [138, 14], [72, 14]]; blob(q, T(E), '#dfe9fb'); clip(q, z => { z.poly(T([[66, 1], [174, 1], [174, 20], [66, 20]]), '#a9bbe4').poly(T([[66, 10], [174, 7], [174, 20], [66, 20]]), '#8193c8').poly(T([[66, -16], [176, -16], [172, -6], [140, -10], [66, -10]]), '#ffffff').poly(T([[74, -3], [136, -3], [144, 1], [136, 4], [74, 4]]), '#7f90c4').poly(T([[74, -1], [136, -1], [141, 1], [136, 2], [74, 2]]), '#c5d3f2'); for (const [a, d] of [[92, 9], [106, 4], [148, 4]]) z.poly(T([[a + 6, -18], [a + 6 + d, -18], [a - 8 + d, 20], [a - 8, 20]]), '#ffffff'); }); });
  add(q => { blob(q, T([[60, -28], [68, -33], [77, -28], [74, -16], [75, 0], [74, 16], [77, 28], [68, 33], [60, 28], [63, 14], [62, 0], [63, -14]]), '#ffc93c'); clip(q, z => { blob(z, T([[70, -30], [80, -34], [80, 34], [66, 34], [72, 20], [71, 0], [72, -18]]), '#dd8f28'); brush(z, T([[65, -28], [66, -14], [65, 12]]), 1.5, 1, '#fff6c4'); z.ell(...S(68.5, 0), 6, 7.5, '#14564e').ell(...S(68, -.5), 4.6, 6, '#38b48c').ell(...S(67, -3), 2, 2, '#eafff4'); }); });
  // muzzle over the grip, a small nose, two tiny fangs
  add(q => { blob(q, P([[-19, 55], [0, 52], [19, 55], [14, 65], [0, 68], [-14, 65]]), deep); }, 2);
  { const m = new Px(w, h); blob(m, P([[-27, 36], [-21, 26], [-7, 21], [7, 21], [21, 26], [27, 36], [23, 47], [11, 50], [0, 44, 1], [-11, 50], [-23, 47]]), '#3d3450'); clip(m, z => { blob(z, P([[-22, 33], [-15, 27], [-5, 26], [-11, 32], [-19, 38]]), '#5c5076'); blob(z, P([[8, 29], [16, 29], [20, 34], [11, 34]]), '#4d4266'); for (const s of [-1, 1]) for (const [a, b] of [[11, 38], [17, 36], [17, 42]]) z.rect(X + s * a, Y + b, 2, 2, deep); });
    for (let j = 1; j < h - 2; j++) for (let i = 1; i < w - 1; i++) if (!m.get(i, j) && (m.get(i, j - 1) || m.get(i, j - 2)) && j > Y + 38) p.set(i, j, line); m.d.forEach((k, i) => { if (k) p.d[i] = k; }); }
  for (const s of [-1, 1]) blob(p, P([[s * 11, 49], [s * 18, 48], [s * 14, 57, 1]]), '#fffaf0');
  brush(p, P([[0, 34], [0, 43]]), 1, 1, line); blob(p, P([[-8, 24], [0, 22], [8, 24], [5, 30], [0, 33], [-5, 30]]), '#d98a9c'); p.ell(X - 2, Y + 25, 3, 1.4, '#ffd0d8');
  // big round eyes, wide open and full of light
  for (const s of [-1, 1]) {
    const e = X + s * 37, v = Y + 1; p.ell(e, v, 27, 28, line).ell(e, v + 1, 24.5, 25.5, '#8f9a2a').ell(e, v + 2, 23, 23, '#cfc83a').ell(e, v + 6, 20, 18.5, '#e9df4e').ell(e, v + 14, 13, 8.5, '#fbf59a');
    p.ell(e - s * 3, v + 1, 16, 20, '#100a18').ell(e - s * 3, v + 13, 9, 5, '#4a3d6a').ell(e - s * 3 - 6, v - 8, 8, 8.5, '#ffffff').ell(e - s * 3 + 8, v + 8, 4, 4, '#ffffff').ell(e - s * 3 - 7, v + 6, 1.6, 1.6, '#d9d0f0');
    for (let i = -26; i <= 26; i++) for (let j = -28; j < 0; j++) if ((i / 27.4) ** 2 + (j / 28.4) ** 2 <= 1) { const lid = -21 - i * s * .13; if (j < lid) p.set(e + i, v + j, j > lid - 4 ? line : base); }   // a cheeky slant
    brush(p, [[e + s * 22, v - 17], [e + s * 30, v - 22]], 2, 1, line); brush(p, [[e - s * 9, v - 33], [e + s * 2, v - 38], [e + s * 14, v - 37]], 2.4, 1.6, shine);
    for (let j = 0; j < 8; j++) for (let i = -11; i <= 11; i++) if ((i / 11) ** 2 + ((j - 3.5) / 4.5) ** 2 < 1 && s * i > -14 && p.get(X + s * 60 + i, Y + 31 + j) !== line) p.set(X + s * 60 + i, Y + 31 + j, '#8a4a68');
    for (const i of [-5, 0, 5]) p.line([[X + s * 60 + i + 1, Y + 32], [X + s * 60 + i - 1, Y + 36]], '#d488a0', 1);
    for (const [a, b, c, d, f, g] of [[56, 34, 80, 32, 104, 38], [54, 39, 78, 42, 98, 52], [58, 29, 82, 22, 106, 22]]) brush(p, P([[s * a, b], [s * c, d], [s * f, g]]), 1, .5, '#efe8ff');
  }
  // moonlight along his edge
  const q = new Px(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (p.get(i, j)) { q.set(i, j, p.get(i, j)); continue; } let c = null; for (const [a, b, k] of [[1, 1, 1], [1, 0, 1], [0, 1, 1], [2, 1, 1], [1, 2, 1], [2, 2, 1], [0, 2, 1], [2, 0, 1], [-1, 0, 0], [0, -1, 0], [-1, 1, 1], [-1, -1, 0]]) if (p.get(i + a, j + b)) { c = k ? '#c9bcf5' : '#7564b0'; break; } if (c) q.set(i, j, c); }
  return toCanvas(q);
})();

/* ---------- the cave ---------- */
const CAVE = { w: 400, h: 404, x: 190, r: 98, top: 122 };   // the middle of the opening, half its width, and where the arch starts to bend
const ROCK = [['#2f2950', '#443c6c', '#5f5688', '#8078aa', '#aaa3cc'], ['#2b2a52', '#3f406e', '#595c8c', '#7a7fae', '#a4abd0'], ['#352a50', '#4c3c69', '#695783', '#8c78a5', '#b6a3ca']];
// One stone: a lumpy shape with a lit top, a dark foot, a few cracks and its own outline.
function stone(p, x, y, rx, ry, seed, t = 2) {
  const c = ROCK[Math.floor(rnd(seed, 3) * 3)], n = 7, w = Math.ceil(rx * 2.5) + 8, h = Math.ceil(ry * 2.5) + 8, mx = w / 2, my = h / 2, at = k => { const a = (k + rnd(seed, k) * .5) / n * 6.283, r = .9 + rnd(seed, k + 20) * .2; return [Math.cos(a) * rx * r, Math.sin(a) * ry * r]; }, ring = [...Array(n)].map((_, k) => at(k)), to = (f, dx, dy) => ring.map(([a, b]) => [mx + a * f + dx, my + b * f + dy]);
  return piece(p, Math.round(x - mx), Math.round(y - my), w, h, q => { blob(q, to(1, 0, 0), c[1]); clip(q, z => { blob(z, to(.95, -rx * .07, -ry * .12), c[2]); blob(z, to(.7, -rx * .14, -ry * .28), c[3]); if (rx > 9) blob(z, to(.32, -rx * .3, -ry * .5), c[4]);
    if (rnd(seed, 9) > .45 && rx > 12) { const a = mx + rx * (rnd(seed, 10) - .3) * .7, b = my + ry * .1; z.line([[a, b], [a + 4, b + 4], [a + 2, b + 8], [a + 5, b + 12]], c[0], 1).line([[a + 1, b], [a + 5, b + 4]], c[4], 1); } for (let i = 0; i < rx / 4; i++) z.rect(mx + (rnd(seed, i + 40) - .5) * rx * 1.5, my + (rnd(seed, i + 60) - .5) * ry * 1.5, 2, 1, i % 2 ? c[1] : c[4]); }); }, t, '#181030');
}
// A cushion of moss or a bush, made of leafy tufts.
function moss(p, x, y, rx, ry, seed, drip) {
  const c = ['#173a48', '#22575a', '#358069', '#5fae7a', '#a2d98e']; piece(p, Math.round(x - rx - 14), Math.round(y - ry - 12), rx * 2 + 28, ry * 2 + 50, q => { const X = rx + 14, Y = ry + 12, n = Math.round(rx / 4);
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = X + u * rx, b = Y + ry * .35 * Math.abs(u), r = 5 + rnd(seed, i) * 4 + (1 - u * u) * ry * .5; q.ell(a, b, r, r * .9, c[1]); if (drip && rnd(seed, i + 9) > .4) brush(q, [[a, b], [a + 1, b + r], [a, b + r + 5 + rnd(seed, i + 5) * drip]], 3, 1, c[1]); }
    clip(q, z => { for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = X + u * rx, b = Y + ry * .35 * Math.abs(u), r = 5 + rnd(seed, i) * 4 + (1 - u * u) * ry * .5; z.ell(a - 1, b - 3, r * .85, r * .7, c[2]); } for (let i = 0; i <= n; i++) if (rnd(seed, i + 70) > .35) { const u = i / n * 2 - 1, a = X + u * rx, b = Y + ry * .35 * Math.abs(u), r = 5 + rnd(seed, i) * 4 + (1 - u * u) * ry * .5; z.ell(a + rnd(seed, i + 80) * 8 - 6, b - r * (.3 + rnd(seed, i + 90) * .3), r * .5, r * .28, c[3]); } for (let i = 0; i < rx * 1.6; i++) { const a = X + (rnd(seed, i + 100) * 2 - 1) * rx, b = Y - ry * .5 + rnd(seed, i + 200) * ry * 1.6, k = b < Y - ry * .1 ? c[4] : b < Y + ry * .5 ? c[3] : c[0]; z.set(a, b, k).set(a + 1, b, k).set(a - 1, b + 1, k); } }); }, 2, '#0f2036'); return p;
}
const pawMark = (p, x, y, k, c) => { p.ell(x, y + 3 * k, 4.4 * k, 3.4 * k, c); for (const [a, b] of [[-5.4, -1], [-2, -4.6], [2, -4.6], [5.4, -1]]) p.ell(x + a * k, y + b * k, 1.7 * k, 2.1 * k, c); return p; };
const ring9 = i => { const a = Math.PI + (i + .5) / 9 * Math.PI; return [CAVE.x + Math.cos(a) * (CAVE.r + 13), CAVE.top + 22 + Math.sin(a) * (CAVE.top - 12), a]; };
const mushroom = (p, x, y, k, c) => piece(p, x - 16, y - 26, 34, 30, q => { q.rect(16 - k * .3, 26 - k, k * .7, k, '#e8dcf0').rect(16 + k * .15, 26 - k, k * .25, k, '#a998c4'); blob(q, [[16 - k, 26 - k], [16 - k * .7, 26 - k * 1.7], [16, 26 - k * 2], [16 + k * .7, 26 - k * 1.7], [16 + k, 26 - k], [16, 26 - k * .8]], c); clip(q, z => { z.ell(16 - k * .4, 26 - k * 1.55, k * .28, k * .2, '#fff').ell(16 + k * .3, 26 - k * 1.35, k * .2, k * .16, '#fff'); z.rect(0, 26 - k - 1, 40, 1, tone(c, -1.5)); }); }, 1, '#181030');
const caveSprite2 = () => catCache.cave2 ??= (() => {
  const { w, h, x, r, top } = CAVE, p = new Px(w, h), inside = (a, b, g = 0) => b < top + 22 ? ((a - x) / (r + g)) ** 2 + ((b - top - 22) / (top - 22 + g)) ** 2 < 1 : Math.abs(a - x) < r + g;
  piece(p, 0, 0, w, h, q => blob(q, [[4, h + 30], [10, 270], [34, 170], [66, 84], [120, 30], [190, 12], [262, 26], [322, 74], [362, 150], [388, 260], [396, h + 30]], '#2f2950'), 3, '#181030');
  const all = []; for (let j = 0; j < 17; j++) for (let i = 0; i < 13; i++) { const a = Math.round(i * 33 + (j % 2) * 16 + (rnd(i, j) - .5) * 9), b = Math.round(22 + j * 24 + (rnd(j, i) - .5) * 8), k = i * 31 + j; if (inside(a, b, 12)) continue; if (!p.get(a, b + 4) || !p.get(a - 10, b + 4) || !p.get(a + 10, b + 4)) continue; all.push([a, b, 18 + rnd(k, 1) * 7, 13 + rnd(k, 2) * 4, k]); }
  for (const s of all) stone(p, ...s);
  // looking in: dark at the rim, a violet light far below, old steps
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (inside(a, b)) { const d = Math.hypot((a - x) / 1.05, (b - 236) / 1.5), e = d / 118 + (bayer(a, b) - .5) * .13; p.set(a, b, e < .3 ? '#8a5cc0' : e < .48 ? '#6b44a4' : e < .66 ? '#4e3286' : e < .86 ? '#352366' : e < 1.05 ? '#241848' : '#170f32'); }
  for (let i = 0; i < 5; i++) { const y = 300 + i * 22, k = 46 + i * 13; for (let a = x - k; a <= x + k; a++) if (inside(a, y)) { p.rect(a, y, 1, 3, '#a78ad0').rect(a, y + 3, 1, 9, '#5a3f8e').rect(a, y + 12, 1, 10, '#3a2768'); if (rnd(a >> 2, i) > .85) p.rect(a, y + 4, 1, 5, '#463073'); } }
  for (const [a, k] of [[-74, 24], [-58, 15], [-30, 20], [22, 13], [48, 26], [70, 18]]) { const b = Math.round(top + 22 - (top - 22) * Math.sqrt(1 - (a / r) ** 2)); piece(p, x + a - 12, b - 6, 26, k + 14, q => q.poly([[4, 2], [20, 2], [13, k + 8], [11, k + 8]], '#3c2e66').poly([[4, 2], [10, 2], [11, k + 4]], '#5a4a8a'), 1, '#120a28'); }
  // glowing crystals at the sides
  for (const [a, b, k, c] of [[-88, 372, 1, '#6fe0e8'], [-74, 386, .7, '#6fe0e8'], [86, 366, 1.1, '#f08ae0'], [70, 384, .7, '#f08ae0'], [92, 388, .8, '#6fe0e8']]) piece(p, Math.round(x + a - 16), Math.round(b - 44), 34, 50, q => { const K = (u, v) => [16 + u * k, 46 + v * k]; q.poly([K(-8, 0), K(-9, -24), K(-3, -38), K(5, -26), K(6, 0)], c); clip(q, z => z.poly([K(1, 0), K(-1, -26), K(-3, -38), K(8, -26), K(8, 0)], tone(c, -1.4)).poly([K(-7, -4), K(-7, -22), K(-4, -30), K(-4, -4)], '#f4ffff')); }, 2, '#181030');
  // side pillars and nine big stones around the arch, one for every life
  for (const s of [-1, 1]) for (let j = 0; j < 9; j++) stone(p, x + s * (r + 13 + (j % 2) * 3), top + 46 + j * 28, 22 - (j % 2) * 3, 16, 500 + j + s * 20);
  for (let i = 0; i < 9; i++) { const [a, b, g] = ring9(i), k = i === 4 ? 1.15 : 1; piece(p, Math.round(a - 34), Math.round(b - 34), 68, 68, q => { const c = ROCK[1], R = (u, v) => [34 + Math.cos(g) * u - Math.sin(g) * v, 34 + Math.sin(g) * u + Math.cos(g) * v]; const L = f => [[20 * f * k, -21 * f], [21 * f * k, 0], [20 * f * k, 21 * f], [0, 19 * f], [-18 * f, 14 * f], [-19 * f, 0], [-18 * f, -14 * f], [0, -19 * f]].map(z => R(...z)); blob(q, L(1), c[1]); clip(q, z => { blob(z, L(.97).map(([a, b]) => [a - 2, b - 3]), c[2]); blob(z, L(.82).map(([a, b]) => [a - 3, b - 4]), c[3]); pawMark(z, 34, 35, 1.75, c[4]); pawMark(z, 34, 33, 1.75, c[0]); pawMark(z, 34, 34, 1.75, '#ffce62'); pawMark(z, 34, 34.6, 1.2, '#fff0b0'); }); }, 2, '#181030'); }
  // green on top, vines, mushrooms and a cobweb
  moss(p, 188, 18, 78, 14, 1, 14); moss(p, 86, 74, 34, 11, 2, 16); moss(p, 306, 66, 40, 12, 3, 18); moss(p, 44, 172, 22, 9, 4, 14); moss(p, 362, 176, 24, 9, 5, 14);
  for (const [a, b, n] of [[112, 34, 5], [330, 84, 7], [62, 92, 6], [232, 22, 3]]) { const pts = [...Array(n)].map((_, i) => [a + Math.sin(i * 1.3 + a) * 6, b + i * 16]); brush(p, pts, 1.4, 1, '#22575a'); pts.forEach(([u, v], i) => { for (const s of [-1, 1]) if (i) { blob(p, [[u, v], [u + s * 5, v - 5], [u + s * 10, v - 1, 1], [u + s * 5, v + 3]], '#358069'); p.line([[u + s * 2, v - 1], [u + s * 7, v - 2]], '#a2d98e', 1); } if (i === n - 1) for (const [c, d] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) p.ell(u + c, v + 4 + d, 2, 2, '#c9b8ff').set(u, v + 4, '#fff2a0'); }); }
  mushroom(p, 32, 392, 11, '#e0607a'); mushroom(p, 52, 397, 8, '#e0607a'); mushroom(p, 350, 394, 11, '#5fb8e0'); mushroom(p, 370, 398, 8, '#5fb8e0');
  return toCanvas(p);
})();

/* ---------- the stall ---------- */
const WOODS = ['#4a2630', '#6e3c34', '#96573a', '#bd7a45', '#e3a864'];
const planks = (p, x, y, w, h, n, dir = 0) => { const s = (dir ? w : h) / n; for (let i = 0; i < n; i++) { const a = dir ? x + Math.round(i * s) : x, b = dir ? y : y + Math.round(i * s), u = dir ? Math.ceil(s) : w, v = dir ? h : Math.ceil(s); p.rect(a, b, u, v, WOODS[2]).rect(a, b, u, 1, WOODS[3]).rect(a, b, 1, v, WOODS[3]).rect(a, b + v - 1, u, 1, WOODS[1]).rect(a + u - 1, b, 1, v, WOODS[0]); for (let k = 0; k < u * v / 55; k++) { const g = a + 2 + Math.floor(rnd(i * 7 + k, x) * (u - 9)), f = b + 2 + Math.floor(rnd(k, i + y) * (v - 4)); p.rect(g, f, dir ? 1 : 6, dir ? 6 : 1, k % 3 ? WOODS[1] : WOODS[3]); } for (const [c, d] of [[3, 3], [u - 5, v - 5]]) p.rect(a + c, b + d, 2, 2, WOODS[0]).set(a + c, b + d, WOODS[4]); } return p; };
const jar = (p, x, y, c, k = 1) => piece(p, x - 2, y - 24, 20, 26, q => { roundBox(q, 3, 8, 13, 15 * k, 3, c); q.rect(5, 5, 9, 3, '#e3a864').rect(5, 5, 9, 1, '#ffe0a0').rect(5, 10, 2, 8, '#ffffff').rect(13, 10, 2, 11, tone(c, -1)).rect(4, 14, 11, 4, '#fff1cc').rect(8, 15, 3, 2, tone(c, -1.5)); }, 1, '#2a1428');
const stallBack2 = () => catCache.stallb2 ??= (() => { const p = new Px(184, 200); planks(p, 16, 34, 152, 104, 7); for (let j = 34; j < 138; j++) for (let i = 16; i < 168; i++) { const k = p.get(i, j); if (k) p.set(i, j, tone(k, j < 50 ? -1.9 : -1.3)); } p.rect(16, 64, 152, 5, WOODS[3]).rect(16, 64, 152, 1, WOODS[4]).rect(16, 69, 152, 3, '#2a1428'); [['#e8708a', 24], ['#6fc9b8', 42], ['#ffd04a', 60], ['#8fb0f0', 108], ['#c795e4', 126], ['#8fd06a', 144]].forEach(([c, x]) => jar(p, x, 63, c));
  for (const x of [8, 166]) piece(p, x - 2, 20, 16, 180, q => { q.rect(3, 0, 10, 178, WOODS[2]).rect(3, 0, 3, 178, WOODS[3]).rect(11, 0, 2, 178, WOODS[1]); for (let i = 0; i < 16; i++) q.rect(5 + rnd(i, x) * 5, 6 + i * 11, 1, 6, WOODS[1]); }, 1, '#2a1428'); return toCanvas(p); })();
const stallFront2 = () => catCache.stallf2 ??= (() => {
  const p = new Px(192, 204), L = '#2a1428'; piece(p, 0, 0, 192, 204, q => planks(q, 14, 142, 164, 56, 9, 1), 2, L); piece(p, 0, 0, 192, 204, q => q.rect(6, 130, 180, 12, WOODS[3]).rect(6, 130, 180, 3, '#ffd596').rect(6, 139, 180, 3, WOODS[1]), 2, L); for (let i = 0; i < 20; i++) p.rect(10 + rnd(i, 6) * 160, 134 + rnd(i, 7) * 4, 8, 1, WOODS[2]);
  // the sign, with ropes and a paw
  piece(p, 0, 0, 192, 204, q => { roundBox(q, 54, 150, 84, 40, 4, '#ffe9bd'); q.rect(56, 184, 80, 6, '#dcb688').rect(58, 152, 76, 2, '#fff8e0'); for (let i = 0; i < 12; i++) q.rect(60 + rnd(i, 80) * 68, 157 + rnd(i, 81) * 24, 5, 1, '#efd09c'); }, 2, L); p.line([[64, 142], [64, 152]], '#e3c08a', 2).line([[127, 142], [127, 152]], '#e3c08a', 2); pawMark(p, 96, 168, 2.3, '#d0465a'); for (const s of [-1, 1]) { p.ell(96 + s * 28, 170, 6, 3.5, '#5aa6c8').poly([[96 + s * 33, 170], [96 + s * 38, 166], [96 + s * 38, 174]], '#5aa6c8').rect(96 + s * 25, 169, 1, 1, '#122'); }
  // awning
  piece(p, 0, 0, 192, 204, q => { for (let i = 0; i < 12; i++) { const c = i % 2 ? '#fff4e0' : '#dc4654', a = 4 + i * 15.4, b = a + 15.4, t0 = 14 + i * 13.7; q.poly([[t0, 6], [t0 + 13.7, 6], [b, 32], [a, 32]], c).ell(a + 7.7, 34, 7.7, 9, c); } clip(q, z => { for (let i = 0; i < 12; i++) { const c = i % 2 ? '#fff4e0' : '#dc4654', a = 4 + i * 15.4; for (let y = 34; y < 46; y++) for (let x = Math.ceil(a); x < a + 15.4; x++) if (q.get(x, y) && (y > 38 || x > a + 12)) z.set(x, y, tone(c, -.9)); z.rect(a + 3, 24, 2, 9, tone(c, 1)); } z.rect(0, 6, 192, 3, '#ffffff').rect(0, 30, 192, 2, '#8c2440'); }); }, 2, L); piece(p, 0, 0, 192, 204, q => q.rect(10, 2, 172, 5, WOODS[3]).rect(10, 2, 172, 1, WOODS[4]), 1, L);
  // things on the counter: a bottle, a fish on a plate, gold, a heart jar
  jar(p, 10, 128, '#54c0ae'); piece(p, 0, 0, 192, 204, q => { q.ell(97, 128, 14, 3, '#eef4ff'); q.ell(94, 124, 8, 3.6, '#6aa8dc').ell(93, 122.5, 5, 1.2, '#bfe2f8').poly([[101, 124], [108, 120], [108, 128]], '#4a84c0').rect(89, 122, 2, 2, '#1a1030'); }, 1, L);
  for (const [x, y] of [[152, 127], [162, 127], [157, 122], [170, 128]]) piece(p, x - 8, y - 6, 18, 14, q => q.ell(8, 6, 6, 4, '#ffc93c').ell(7, 5, 3, 1.4, '#fff3b0'), 1, L); return toCanvas(p);
})();

/* ---------- the picture ---------- */
const still = ({ w, h, feet, me, cave, stall, logo }) => {
  const g = stall[1] - 30, paint = (x, y, a, b, fn, t = 0, line) => { const p = new Px(a, b); piece(p, 0, 0, a, b, fn, t, line); V.g.drawImage(toCanvas(p), Math.round(x), Math.round(y)); };
  const cols = ['#0c0a2c', '#14123e', '#211c5a', '#352a78', '#573c94', '#8a56a8'];
  V.g.drawImage(surface(w, g + 20, (x, y) => { const k = y / (g + 20) * (cols.length - 1) * 4, n = Math.floor(k + (bayer(x, y) - .5) * .9), q = Math.max(0, Math.min((cols.length - 1) * 4, n)), i = Math.min(cols.length - 2, Math.floor(q / 4)); return mix2(cols[i], cols[i + 1], q - i * 4); }), 0, 0);
  for (let i = 0; i < 260; i++) { const a = rnd(i) * w, b = rnd(i, 2) * g, k = i % 5; box(a, b, 1, 1, k ? k > 2 ? '#7d75c0' : '#c4bdf0' : '#fff6e0'); if (i % 13 === 0) { box(a - 1, b, 3, 1, '#c4bdf0'); box(a, b - 1, 1, 3, '#c4bdf0'); box(a, b, 1, 1, '#fff'); } }
  // a big friendly moon
  const mx = w - 62, my = Math.max(cave[1] - 388, logo + 218); if (my < cave[1] - 330) { glow(mx, my, 128, '#c4bcff', .3); paint(mx - 50, my - 50, 100, 100, q => { q.ell(50, 50, 43, 43, '#fff8dc'); clip(q, z => { z.ell(58, 58, 46, 46, '#efe0bc'); z.ell(47, 47, 40, 40, '#fff8dc'); for (const [a, b, r] of [[34, 38, 8], [58, 62, 11], [40, 70, 6], [66, 34, 5], [72, 50, 4], [48, 24, 4]]) z.ell(a, b, r, r * .9, '#e6d5ae').ell(a + 1.5, b + 1.5, r * .8, r * .72, '#f2e6c4'); }); }); }
  const cloud = (x, y, k, c) => paint(x, y, 130, 44, q => { for (const [a, b, r] of [[24, 30, 11], [42, 24, 15], [64, 20, 18], [86, 26, 14], [104, 32, 9]]) q.ell(a * k, b * k, r * k, r * k * .8, c[0]); q.rect(14 * k, 32 * k, 98 * k, 8 * k, c[0]); clip(q, z => { for (const [a, b, r] of [[24, 30, 11], [42, 24, 15], [64, 20, 18], [86, 26, 14], [104, 32, 9]]) z.ell((a - 1) * k, (b - 4) * k, r * k * .8, r * k * .55, c[1]).ell((a - 3) * k, (b - 8) * k, r * k * .4, r * k * .2, c[2]); }); });
  const sky2 = ['#51408c', '#6c58a8', '#9583cc']; cloud(-20, logo + 190, 1, sky2); cloud(w - 74, my + 14, .8, sky2); cloud(56, logo + 178, .55, ['#40357c', '#54469a', '#7a6abc']);
  // hills with a village, then the woods
  for (let k = 0; k < 3; k++) { const c = ['#4a3f8c', '#322f70', '#1f2756'][k]; for (let x = 0; x < w; x++) { const q = Math.round(g - 64 + k * 26 - Math.sin(x / (60 - k * 10) + k * 2 + 1) * 13); box(x, q, 1, g - q + 24, c); box(x, q, 1, 2, tone(c, .6)); }
    if (!k) for (const [a, b, s] of [[14, 8, 1], [40, 2, 1.2], [w - 50, 6, 1], [w - 22, 12, 1.1]]) paint(a - 20, g - 98 + b, 44, 44, q => { q.rect(8, 22, 24 * s, 20, '#5d4a94').poly([[4, 23], [8 + 12 * s, 6], [12 + 24 * s, 23]], '#7a4a8c').rect(12, 28, 5, 6, '#ffd98a').rect(22, 28, 5, 6, '#ffd98a'); });
    else for (let i = 0; i < 12; i++) { const a = (i + .5 * (k % 2)) * w / 11 + rnd(i, k) * 10, s = .8 + rnd(i, k + 5) * .5 + k * .2, b = g - 6 + k * 18, d = tone(c, .35), e = tone(c, .9); paint(a - 30, b - 84, 60, 90, q => { q.rect(28, 66, 5, 20, tone(c, -.8)); if (i % 3) for (let j = 0; j < 4; j++) blob(q, [[30, 66 - 34 * s - (3 - j) * 0 + j * 11 * s - 14, 1], [30 + (9 + j * 4) * s, 66 - 26 * s + j * 9 * s, 1], [30, 66 - 28 * s + j * 9 * s + 3], [30 - (9 + j * 4) * s, 66 - 26 * s + j * 9 * s, 1]], j % 2 ? c : d); else { q.ell(30, 48, 17 * s, 20 * s, c).ell(27, 42, 13 * s, 13 * s, d).ell(24, 37, 6 * s, 5 * s, e); } }, 1, tone(c, -1)); } }
  // grass, and the path that leads out of the cave towards us
  const mid = d => cave[0] - d * .42, half = d => CAVE.r - 4 + d * .5;
  V.g.drawImage(surface(w, h - g, (x, j) => { const n = Math.sin(x / 34 + j / 46) + Math.sin(j / 26 - x / 62) + (bayer(x, j) - .5) * .7; return j < 2 ? '#64b08a' : n > 1 ? '#3a7d72' : n > -.7 ? '#2b6466' : '#204f5c'; }), 0, g);
  for (let i = 0; i < 420; i++) { const x = rnd(i, 5) * w, y = g + 8 + rnd(i, 6) * (h - g), c = i % 3 ? '#4d9a7c' : '#7cc890'; box(x, y, 1, 5, c); box(x - 2, y + 2, 1, 3, c); box(x + 2, y + 1, 1, 4, c); }
  V.g.drawImage(caveSprite2(), cave[0] - CAVE.x, cave[1] + 4 - CAVE.h);
  for (const [a, b, rx, ry, k] of [[-176, 2, 26, 15, 21], [-140, 10, 18, 11, 22], [176, 4, 30, 16, 23]]) paint(cave[0] + a - rx - 20, cave[1] + b - ry - 26, rx * 2 + 40, ry * 2 + 60, q => moss(q, rx + 20, ry + 20, rx, ry, k));
  { const y0 = cave[1] - 2, H = h - y0, p = new Px(w, H); for (let d = 0; d < H; d++) for (let x = 0; x < w; x++) { const e = half(d) - Math.abs(x - mid(d)) + (rnd(x >> 2, d >> 2) - .5) * 7; if (e < 0) continue; p.d[d * w + x] = e < 3 ? '#352c5a' : d < 16 && bayer(x, d) > d / 16 ? '#3a2768' : e < 8 ? '#5c5080' : '#76689a'; }
    for (let j = 0; j < H / 15; j++) for (let i = -6; i < 7; i++) { const d = j * 15 + 10, k = 1 + d / 260, x = mid(d) + (i + (j % 2) * .5) * 33 * k + (rnd(i, j) - .5) * 8; if (Math.abs(x - mid(d)) > half(d) - 17 * k) continue; const c = rnd(i + 9, j) > .5 ? ['#8b7cb0', '#a698c8', '#c9bde4'] : ['#8072a6', '#9a8cbe', '#bfb2dc'], q = new Px(48, 26); q.ell(24, 13, 13 * k, 6 * k, '#4e4274').ell(24, 12, 12.5 * k, 5.4 * k, c[0]).ell(23, 11, 11 * k, 4 * k, c[1]).ell(20, 9.5, 5 * k, 1.4 * k, c[2]); if (rnd(i, j + 50) > .6) q.line([[26, 10], [29, 13], [28, 16]], '#4e4274', 1); q.d.forEach((v, n) => { if (v) { const a = Math.round(x) - 24 + n % 48, b = Math.round(d) - 13 + Math.floor(n / 48); if (a >= 0 && a < w && b > 5 && b < H && p.get(a, b)) p.set(a, b, v); } }); } V.g.drawImage(toCanvas(p), 0, y0); }
  // flowers, tufts and stones beside the path
  for (let i = 0; i < 60; i++) { const x = rnd(i, 15) * w, y = g + 16 + rnd(i, 16) * (h - g - 20), d = y - cave[1]; if (d < 0 ? x > cave[0] - 196 : Math.abs(x - mid(d)) < half(d) + 8) continue; if (i % 3) { const c = ['#ffb3d1', '#c9b8ff', '#fff2c0'][i % 4 % 3]; box(x, y, 1, 6, '#7cc890'); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) box(x + a - 1, y + b - 3, 3, 3, c); box(x - 1, y - 3, 3, 3, '#ffd04a'); } else { const p = new Px(40, 34); stone(p, 20, 16, 9, 6, i + 900, 1); V.g.drawImage(toCanvas(p), Math.round(x - 20), Math.round(y - 16)); } }
  // fish bones and coins he drops on the way
  paint(mid(90) - 116, cave[1] + 84, 44, 24, q => { q.line([[8, 12], [32, 12]], '#f4ecff', 2); for (const a of [14, 20, 26]) q.line([[a, 6], [a + 1, 18]], '#f4ecff', 2); q.poly([[32, 12], [40, 5], [40, 19]], '#f4ecff').ell(8, 12, 5.5, 5.5, '#f4ecff').rect(6, 10, 2, 2, '#3a2768'); }, 1, '#2c2250');
  for (const [a, b] of [[104, 74], [120, 86], [92, 88]]) paint(mid(b) + a - 10, cave[1] + b - 10, 20, 18, q => { q.ell(9, 9, 6.5, 5, '#ffc93c').ell(8, 8, 3.5, 2, '#fff3b0').rect(7, 11, 6, 1, '#d98a2a'); }, 1, '#2c2250');
  // the torch beside the cave
  const tx = cave[0] + 146, ty = cave[1] - 206; paint(tx - 14, ty, 30, 60, q => { q.poly([[10, 10], [19, 10], [16, 54], [13, 54]], WOODS[2]).rect(12, 12, 2, 38, WOODS[3]).rect(7, 6, 15, 7, '#6d6590').rect(7, 6, 15, 2, '#aaa3cc').rect(9, 26, 11, 4, '#6d6590'); }, 2, '#181030');
  // the stall with its two keepers and a string of lights
  const [sx, sy] = stall, dim = (s, a) => far(s, '#241c58', a); box(sx - 88, sy - 3, 176, 7, '#152f45'); glow(sx, sy - 90, 130, '#ffb35a', .3); V.g.drawImage(dim(stallBack2(), .12), sx - 92, sy - 200); glow(sx, sy - 112, 66, '#ffd08a', .4);
  stand(dim(fine(catSprite('mickey', 'sit', 'open', 0)), .05), sx - 35, sy - 33); put(dim(fine(catSprite('felix', 'sit', 'open', 0)), .06), sx + 35 - 64, sy - 33 - 120, true); V.g.drawImage(dim(stallFront2(), .13), sx - 96, sy - 203);
  for (let i = 0; i < 9; i++) { const u = i / 8, x = sx - 78 + u * 156, y = sy - 152 + Math.sin((u * 2 % 1) * Math.PI) * 9; box(x, y - 2, 2, 2, '#2a1428'); disc(x, y + 2, 3, ['#ffe08a', '#ff9fb0', '#9fe0e8'][i % 3]); box(x - 1, y, 1, 1, '#fff'); glow(x, y + 2, 11, ['#ffe08a', '#ff9fb0', '#9fe0e8'][i % 3], .3); }
  // light behind Balou, dust under his paws, his shadow, and Balou himself
  glow(me + 20, feet - 190, 150, '#b58cff', .22); for (const [a, b, r, k] of [[0, 0, 74, 7], [70, -26, 40, 5]]) for (let j = -k; j <= k; j++) { const q = r * Math.sqrt(1 - (j / (k + 1)) ** 2); box(me + a - q, feet + b + j, q * 2, 1, '#1a103ab0'); }
  const puff = (x, y, k) => paint(x - 30, y - 26, 64, 52, q => { for (const [a, b, r] of [[16, 32, 9], [28, 24, 13], [42, 28, 11], [50, 36, 7], [32, 36, 11]]) q.ell(32 + (a - 32) * k, 28 + (b - 28) * k, r * k, r * k, '#b9a9da'); clip(q, z => { for (const [a, b, r] of [[15, 29, 7], [27, 20, 10], [41, 25, 8], [31, 32, 7]]) z.ell(32 + (a - 32) * k, 28 + (b - 28) * k, r * k, r * k * .85, '#e6dcf8'); z.ell(32 - 7 * k, 28 - 11 * k, 4 * k, 2.4 * k, '#ffffff'); }); }, 2, '#40336c');
  puff(me + 148, feet - 46, 1); puff(me + 112, feet - 22, .8); puff(me + 172, feet - 78, .6); puff(me + 74, feet - 8, .5);
  for (const [a, b, c, d] of [[112, -250, 150, -278], [128, -226, 170, -250], [84, -290, 112, -322], [-108, -150, -140, -160], [-104, -170, -128, -184]]) { const p = new Px(w, h); brush(p, [[me + a, feet + b], [me + c, feet + d]], .7, 2, '#d9ccff'); V.g.drawImage(toCanvas(p), 0, 0); }
  put(heroSprite(), me - HERO.x, feet - 14 - 190 - HERO.y);
  // leaves in the corners, close to us
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = s < 0 ? i * 10 - 8 : w + 8 - i * 10, k = 58 - i * 5 + rnd(i, s + 3) * 12, p = new Px(60, 90), c = i % 2 ? '#16394a' : '#102b3e'; blob(p, [[26, 88, 1], [22, 88 - k * .5], [30 - s * -9, 88 - k, 1], [34, 88 - k * .5], [34, 88, 1]], c); p.line([[30, 86], [30, 88 - k * .5], [30 + s * 7, 90 - k]], '#235667', 1); V.g.drawImage(toCanvas(p), Math.round(a - 30), h - 88 + 6); }
  V.g.drawImage(vignette(w, h, .9), 0, 0); put(logoSprite(), Math.round((w - 352) / 2), logo);
};
const mixes = {}, mix2 = (a, b, n) => n ? mixes[a + b + n] ??= mix(a, b, n / 4) : a;
const Title = {
  on: false,
  // How big a pixel is: about 390 of them fit across a phone.
  size(c) { const st = c.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; let k = Math.max(1, Math.floor(st.width * dpr / 352)) / dpr; if (st.width / k > 470) k = st.width / 410; const w = Math.ceil(st.width / k), h = Math.ceil(st.height / k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; } return [w, h]; },
  plan(w, h) { const feet = h - 70, logo = Math.max(18, Math.round((h - 640) * .22)), me = Math.min(Math.round(w / 2), w - 180); return { w, h, feet, me, logo, cave: [me + 32, feet - 74], stall: [Math.max(76, Math.round(w / 2) - 118), Math.max(feet - 252, logo + 366 - 14)] }; },
  draw(t) {
    const c = document.getElementById('titleArt'), [w, h] = this.size(c), q = this.plan(w, h), { feet, me, cave } = q, was = [V.g, V.w, V.h]; V.g = c.getContext('2d'); V.g.imageSmoothingEnabled = false; V.w = w; V.h = h;
    try {
      V.g.drawImage(layer(['title', w, h], w, h, () => still(q)), 0, 0);
      const flame = Math.floor(t * 8) % 3, tx = cave[0] + 147, ty = cave[1] - 200; glow(tx, ty - 8, 64 + flame * 2, '#ff9a4a', .35); disc(tx, ty - 7, 8, '#f2602e', 14 + flame); disc(tx, ty - 5, 6, '#ffa03c', 10 + flame); disc(tx, ty - 3, 4, '#ffe58a', 6); box(tx - 3 + flame * 2, ty - 27 - flame * 2, 2, 3, '#ffb05a');
      for (let i = 0; i < 7; i++) { const a = rnd(i, 41) * w, b = q.logo + 176 + rnd(i, 42) * 60, s = Math.sin(t * 1.2 + i * 1.9); if (s > .3 && a < w - 120) { box(a - 2, b, 5, 1, '#fff6e0'); box(a, b - 2, 1, 5, '#fff6e0'); } }
      for (let i = 0; i < 12; i++) { const a = Math.sin(t * 1.4 + i * 2.1); if (a < 0) continue; const x = rnd(i, 71) * w + Math.sin(t * .4 + i) * 14, y = feet - 60 + rnd(i, 72) * 110 + Math.cos(t * .6 + i * 2) * 8; glow(x, y, 9, '#e8ff9a', a > .5 ? .5 : .25); box(x, y, 2, 2, '#faffd0'); }
      const s = t % 4, x = me + 140, y = feet - 180; if (s < .5) { const r = s < .12 || s > .38 ? 5 : 10; box(x - r, y, r * 2 + 1, 1, '#fff'); box(x, y - r, 1, r * 2 + 1, '#fff'); disc(x, y, 2, '#fff'); }
    } finally { [V.g, V.w, V.h] = was; }
  },
};
return Title;
})();
