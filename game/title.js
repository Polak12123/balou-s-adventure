// The title screen: at night Balou runs out of the cave with a sword in his mouth. Mickey and Felix watch from their stall.
// Every tap goes on to the game. game.js calls Title.draw as long as Title.on is true.

const Title = (() => {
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
const GAME_NAME = [[['B', 24, 2], ['A', 25, 1], ['L', 19], ['O', 30, -1], ['U', 24], ["'", 7, 1], ['S', 22, 2]], ['A', 'D', 'V', 'E', 'N', 'T', 'U', 'R', 'E']];
const logoSprite = () => catCache.logo ??= (() => {
  const W = 176, H = 84, top = new Px(W, H), gold = ['#fff6cf', '#ffe388', '#ffcf4a', '#ffb52e', '#ee8f26'];
  const wide = GAME_NAME[0].reduce((n, l) => n + l[1] + 2, -2), x0 = Math.round((W - wide) / 2), y0 = 14, h = 34;
  letters(top, GAME_NAME[0], x0, y0, h, 8, 2, (q, x, y, ty) => { const r = (y - ty) / h; if (!q.get(x, y - 1)) return '#fffdf0'; if (!q.get(x, y + 1) || !q.get(x + 1, y)) return '#c9661f'; if (!q.get(x - 1, y)) return '#fff0ae'; const k = r * 4.6 + bayer(x, y) * .7 - .3; return gold[Math.max(0, Math.min(4, Math.floor(k)))]; });
  // the O is a cat: two ears on top, and Balou's eyes in the dark inside
  const ox = x0 + 24 + 25 + 19 + 6, oy = y0 - 1;
  for (const s of [-1, 1]) { const m = ox + 14, e = m + s * 9; top.poly([[e - 5, oy + 4], [e + 5, oy + 4], [e + s * 4, oy - 8]], '#ffe388').line([[e - 5 * s, oy + 2], [e + s * 4, oy - 8]], '#fffdf0').poly([[e - 2, oy + 3], [e + 2, oy + 3], [e + s * 3, oy - 3]], '#e0752a'); }
  const p = new Px(W, H), put1 = (x, y, c) => p.set(x, y, c), solid = (x, y) => top.get(x, y) || x > ox + 5 && x < ox + 24 && y > oy + 5 && y < oy + h - 5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) for (let j = -2; j <= 6; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.max(0, Math.abs(j) - (j > 0 ? 4 : 0)) < 4) put1(x + i, y + j, '#1c0f33');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (top.get(x, y)) for (let j = 1; j <= 4; j++) put1(x, y + j, j < 3 ? '#8f3a24' : '#5e2130');
  top.d.forEach((k, i) => { if (k) p.d[i] = k; });
  for (const s of [-1, 1]) { const e = ox + 14.5 + s * 4.5; p.ell(e, oy + 17, 3, 4, '#d2c838').rect(e, oy + 14, 2, 7, '#120c16').rect(e - 2, oy + 15, 2, 2, '#fff'); }
  // the ribbon below
  const ry = 57, a = 17, b = W - 18;
  for (const s of [-1, 1]) { const e = s < 0 ? a : b; p.poly([[e - s * 9, ry + 5], [e + s * 14, ry + 5], [e + s * 8, ry + 14], [e + s * 14, ry + 23], [e - s * 9, ry + 23]], '#8c2440').poly([[e, ry + 18], [e - s * 9, ry + 18], [e - s * 9, ry + 23]], '#4f1330'); }
  p.rect(a, ry, b - a + 1, 19, '#c8344a').rect(a, ry, b - a + 1, 1, '#ff8f80').rect(a, ry + 1, b - a + 1, 1, '#e6525a').rect(a, ry + 17, b - a + 1, 2, '#96253f').rect(a + 3, ry + 3, b - a - 5, 1, '#e98a5a').rect(a + 3, ry + 15, b - a - 5, 1, '#e98a5a');
  const list = GAME_NAME[1].map(c => [c, c === 'T' || c === 'E' ? 10 : 11]), len = list.reduce((n, l) => n + l[1] + 3, -3), ink = new Px(W, H); letters(ink, list, Math.round((W - len) / 2), ry + 4, 11, 3, 3, (q, x, y, ty) => y - ty < 6 ? '#fffbe8' : '#ffe2a6');
  ink.d.forEach((k, i) => { if (k) for (const [u, v] of [[0, 1], [1, 1], [1, 0]]) { const j = i + u + v * W; if (!ink.d[j]) p.d[j] = '#5e1430'; } }); ink.d.forEach((k, i) => { if (k) p.d[i] = k; });
  p.outline('#1c0f33'); return p.canvas();
})();

/* ---------- Balou, big ---------- */
const NIGHT_FUR = ['#0b0912', '#14111c', '#1d1927', '#292434', '#3a3349', '#52496a'], HERO_RIM = '#9c8fc4';
const HERO = { w: 176, h: 152, x: 82 };   // x is the middle of his body in the picture
const limb = (p, pts, r0, r1, ramp, bias = 0) => { const all = []; for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < 14; j++) all.push(pts[i].map((v, q) => v + (pts[i + 1][q] - v) * j / 14)); all.push(pts[pts.length - 1]); const n = all.length; for (const [dx, dy, dr, k] of [[0, 0, 0, 1], [-.8, -.4, 1.6, 2], [-1.6, -.8, 3.4, 3]]) all.forEach(([x, y], i) => { const r = r0 + (r1 - r0) * i / n - dr; if (r > .5) p.ell(x + dx, y + dy, r, r, ramp[Math.max(0, k + bias)]); }); };
const bigPaw = (p, x, y, r) => { p.ball(x, y, r, r * .62, NIGHT_FUR, .06); for (const q of [-.36, .1, .5]) p.line([[x + r * q, y + 1], [x + r * q, y + r * .5]], NIGHT_FUR[0]); };
// He runs towards us out of the cave, so his back half is smaller and higher. Four steps of a gallop: where the paws are, and how high he is.
const GALLOP = [
  { front: [[-27, 106, -37, 113], [15, 118, 11, 139]], back: [[48, 100, 64, 107], [34, 108, 50, 120]], up: 9, pads: 1 },    // stretched out in the air
  { front: [[-19, 120, -23, 144], [16, 114, 14, 127]], back: [[46, 106, 54, 108], [32, 110, 38, 117]], up: 1 },    // front paws land
  { front: [[-14, 118, -10, 137], [14, 118, 20, 134]], back: [[42, 110, 38, 128], [28, 112, 24, 129]], up: 3 },    // all paws under him
  { front: [[-24, 108, -31, 121], [17, 114, 12, 130]], back: [[45, 108, 56, 123], [31, 114, 41, 131]], up: 6, pads: 1 },    // pushing off
];
const heroBody = f => catCache['hero' + f] ??= make(HERO.w, HERO.h, p => {
  const x = HERO.x, { front, back, pads } = GALLOP[f], s = [0, 3, 5, 2][f], leg = (from, [a, b, c, d], r0, r1, k, paw) => { limb(p, [from, [x + a, b], [x + c, d]], r0, r1, NIGHT_FUR, k); bigPaw(p, x + c - 1, d + 2, paw); };
  limb(p, [[x + 42, 84], [x + 56, 74 - s], [x + 66, 60 - s], [x + 72, 44 + s], [x + 82, 36 + s]], 6, 3.8, NIGHT_FUR);
  leg([x + 42, 92], back[0], 8, 4.5, -1, 6.5);
  p.ball(x + 32, 87, 20, 17, NIGHT_FUR, -.08).ball(x + 18, 90, 22, 20, NIGHT_FUR, -.05); leg([x + 30, 96], back[1], 9, 5, -1, 7);
  leg([x + 12, 96], front[1], 9.5, 6.5, 0, 9.5);
  p.ball(x, 93, 23, 25, NIGHT_FUR, .02);
  if (!pads) leg([x - 12, 96], front[0], 10.5, 8, 0, 12);
  else {   // this paw comes straight at us, so we see the pads
    const [a, b, c, d] = front[0], X = x + c, Y = d + 3; limb(p, [[x - 12, 96], [x + a, b], [X + 2, Y - 3]], 10.5, 9.5, NIGHT_FUR); p.ball(X, Y, 13, 12, NIGHT_FUR, .06);
    p.ell(X, Y + 4, 5.5, 4.2, '#8a5a68', '#6a4458', '#b07a88'); for (const [u, v] of [[-8, -1], [-3, -6], [3, -6], [8, -1]]) p.ell(X + u, Y + v, 2.4, 2.8, '#8a5a68', '#6a4458', '#b07a88');
  }
  // the white tuft and a few hairs on his chest
  p.poly([[x - 3, 91], [x + 3, 91], [x + 1, 98], [x, 99]], '#f4f1f8').line([[x + 2, 92], [x + 1, 97]], '#b9aecb').line([[x - 9, 97], [x - 7, 103]], NIGHT_FUR[4]).line([[x + 8, 98], [x + 7, 104]], NIGHT_FUR[3]).line([[x - 4, 104], [x - 3, 108]], NIGHT_FUR[4]);
}, '#0b0714', HERO_RIM);
// Head and sword, on a sheet of their own so that they can move together. eyes: open or shut.
const heroHead = eyes => catCache['herohead' + eyes] ??= make(HERO.w, HERO.h, p => {
  const x = HERO.x, y = 50, f = NIGHT_FUR;
  for (const s of [-1, 1]) {
    p.poly([[x + s * 32, y - 4], [x + s * 34, y - 24], [x + s * 30, y - 42], [x + s * 18, y - 32], [x + s * 6, y - 18]], s < 0 ? f[3] : f[2]).line([[x + s * 30, y - 41], [x + s * 34, y - 24], [x + s * 33, y - 10]], s < 0 ? f[5] : f[3], 2);
    p.poly([[x + s * 28, y - 14], [x + s * 29, y - 34], [x + s * 14, y - 20]], '#6a4458').poly([[x + s * 28, y - 14], [x + s * 28, y - 27], [x + s * 19, y - 17]], '#8a5a68').line([[x + s * 16, y - 17], [x + s * 20, y - 27]], f[4]).line([[x + s * 19, y - 16], [x + s * 23, y - 25]], f[3]).line([[x + s * 12, y - 18], [x + s * 15, y - 24]], f[4]);
  }
  p.ball(x, y - 1, 34, 24, f, .03); for (const s of [-1, 1]) p.ball(x + s * 16, y + 8, 18, 14, f, s < 0 ? .04 : -.06); p.ball(x, y - 2, 26, 19, f, .05);
  for (const s of [-1, 1]) p.line([[x + s * 30, y + 6], [x + s * 36, y + 8]], f[3]).line([[x + s * 29, y + 11], [x + s * 34, y + 14]], f[3]);
  p.ball(x, y + 22, 9, 5, f, 0);   // chin, under the sword
  // the sword: pommel, red grip, golden guard with a green stone, long bright blade
  const sy = y + 17, B = x + 24;
  p.rect(x - 34, sy - 2, 14, 6, '#a83245').rect(x - 34, sy - 2, 60, 1, '#e0626a').rect(x - 20, sy - 1, 44, 5, '#a83245').rect(x - 34, sy + 3, 58, 1, '#6b1c38'); for (let i = x - 32; i < B; i += 5) p.line([[i, sy - 2], [i + 2, sy + 3]], '#6b1c38');
  p.ell(x - 38, sy + .5, 4.5, 4.5, '#ffc93c', '#c9862a', '#fff0b0').rect(x - 39, sy, 3, 3, '#4fb08a').set(x - 39, sy, '#c9f5d8');
  p.rect(B + 5, sy - 4, 47, 4, '#eef4ff').rect(B + 5, sy - 4, 49, 1, '#ffffff').rect(B + 5, sy, 47, 2, '#a9b8dc').rect(B + 5, sy + 2, 47, 3, '#c9d6f0').rect(B + 5, sy + 5, 45, 1, '#7c8cb8'); p.poly([[B + 52, sy - 4], [B + 62, sy + 1], [B + 52, sy + 5]], '#c9d6f0').line([[B + 52, sy - 4], [B + 62, sy + 1]], '#ffffff', 1).line([[B + 52, sy], [B + 59, sy + 1]], '#a9b8dc', 1); p.rect(B + 5, sy - 4, 3, 10, '#8c9bc4');
  roundBox(p, B, sy - 11, 6, 24, 2, '#f0a92e'); p.rect(B + 1, sy - 10, 2, 22, '#ffe08a').rect(B + 5, sy - 9, 1, 20, '#b0651f').ell(B + 2.5, sy + .5, 2.4, 2.8, '#3fae84', '#1f6f63', '#c9f5d8');
  // muzzle over the grip, nose, two small fangs
  p.ball(x - 7, y + 11, 9.5, 7, f, .1).ball(x + 7, y + 11, 9.5, 7, f, .04); p.poly([[x - 4, y + 6], [x + 4, y + 6], [x, y + 10]], '#6e5266').line([[x - 3, y + 6], [x + 1, y + 6]], '#a08398').line([[x, y + 10], [x, y + 14]], f[0]);
  p.line([[x, y + 14], [x - 5, y + 17], [x - 12, y + 16], [x - 15, y + 13]], f[0]).line([[x, y + 14], [x + 5, y + 17], [x + 12, y + 16], [x + 15, y + 13]], f[0]); for (const s of [-1, 1]) p.poly([[x + s * 6 - 1, y + 17], [x + s * 6 + 1, y + 17], [x + s * 6, y + 21]], '#fffaf0').dots([[x + s * 9, y + 10], [x + s * 12, y + 12], [x + s * 8, y + 13]], f[5]);
  for (const s of [-1, 1]) {   // big gold-green eyes under a bold brow
    const e = x + s * 16, v = y - 2;
    if (eyes === 'shut') { p.line([[e - 9, v + 1], [e - 4, v + 5], [e + 4, v + 5], [e + 9, v + 1]], '#9c8fc4', 2); continue; }
    p.ell(e, v, 10.5, 9.8, '#07050c').ell(e, v + .5, 9, 8.4, '#8f8a1f').ell(e, v + 1, 8.6, 7.6, '#d2c838').ell(e, v + 4, 6.5, 4, '#ece45e').ell(e, v + 6, 4, 1.6, '#fbf7a0');
    p.ell(e - s, v + .5, 3.6, 6.8, '#0c0812').ell(e - s - 3, v - 2, 2, 2.4, '#ffffff').rect(e - s + 2, v + 4, 2, 2, '#fff9d0');
    for (let i = -11; i <= 11; i++) { const lid = Math.round(v - 6 - i * s * .28); for (let j = v - 12; j <= lid; j++) if ((i / 11.6) ** 2 + ((j - v) / 11) ** 2 < 1) p.set(e + i, j, j === lid ? '#07050c' : j === lid - 1 ? f[5] : f[3]); }
  }
  for (const s of [-1, 1]) for (const [a, b] of [[8, 4], [12, 10]]) p.line([[x + s * 17, y + a], [x + s * 30, y + b], [x + s * 42, y + b + 1]], '#c9bfe0');
}, '#0b0714', HERO_RIM);

/* ---------- the cave ---------- */
const CAVE = { w: 190, h: 184, x: 95, r: 46 };   // the middle of the opening and half its width
const ringStone = i => { const a = Math.PI + (i + .5) / 9 * Math.PI; return [CAVE.x + Math.cos(a) * (CAVE.r + 7), 92 + Math.sin(a) * 57]; };
const bigCave = () => catCache.bigcave ??= make(CAVE.w, CAVE.h, p => {
  const { x, r, h } = CAVE, c = ['#2b2549', '#3d3560', '#544b78', '#6f6693', '#9089b4'], rock = (a, b, u, v, k = 0) => p.ball(a, b, u, v, c, k);
  rock(34, 132, 34, 60, -.05); rock(158, 128, 34, 62, -.12); rock(58, 72, 42, 46, .02); rock(134, 68, 42, 46, -.05); rock(x, 48, 48, 42, .04); p.rect(4, 140, 182, 44, c[1]);
  for (let i = 0; i < 46; i++) { const a = rnd(i, 31) * CAVE.w, b = 16 + rnd(i, 32) * 162, q = 6 + rnd(i, 33) * 9; if (((a - x) / 88) ** 2 + ((b - 120) / 112) ** 2 > 1 || Math.abs(a - x) < r + 4 && b > 40) continue; rock(a, b, q, q * .72, .04 - (a - x) / 900); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, a = x + s * (r + 16 + rnd(i, 61) * 30), b = 128 + rnd(i, 62) * 48; rock(a, b, 8 + rnd(i, 63) * 6, 7 + rnd(i, 64) * 3, .03 - s * .05); }
  for (const [a, b, q] of [[12, 172, 14], [36, 176, 12], [176, 172, 14], [154, 176, 12]]) rock(a, b, q, q * .75, .06);
  // the opening, darker towards the middle, with steps that lead down
  p.ell(x, 92, r + 2, 52, '#17102c').rect(x - r - 2, 92, r * 2 + 5, h - 92, '#17102c');
  for (let j = 42; j < h; j++) for (let i = x - r; i <= x + r; i++) { const u = (i - x) / r, v = j < 92 ? (92 - j) / 50 : 0, e = Math.hypot(u, v); if (e > 1) continue; const g = e * 3.4 + (j > 150 ? (j - 150) / 20 : 0) + bayer(i, j) - .9; p.set(i, j, ['#0d0819', '#150e28', '#1f1638', '#2b2049', '#392c5c'][Math.max(0, Math.min(4, Math.floor(g)))]); }
  // nine stones around it, one for every life
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) rock(x + s * (r + 7), 102 + j * 15, 9.5, 8, .05 - s * .06);
  for (let i = 0; i < 9; i++) { const [a, b] = ringStone(i); rock(a, b, 11, 10, .1); }
  leaves(p, 40, 34, 20, 8, '#2f6a58', '#1d4450', '#5a9a68'); leaves(p, 150, 32, 20, 8, '#2f6a58', '#1d4450', '#5a9a68'); leaves(p, 96, 12, 26, 6, '#2f6a58', '#1d4450', '#5a9a68'); leaves(p, 14, 176, 13, 7, '#2f6a58', '#1d4450', '#5a9a68'); leaves(p, 176, 176, 13, 7, '#2f6a58', '#1d4450', '#5a9a68');
  for (const l of [[[66, 16], [63, 26], [66, 37]], [[124, 16], [128, 28], [125, 40]], [[150, 38], [153, 52], [150, 66]], [[36, 40], [33, 54], [36, 66]]]) p.line(l, '#2f6a58').dots(l.flatMap(([a, b]) => [[a + 1, b - 3], [a - 1, b - 6]]), '#5a9a68');
}, '#120a24');
const pawMark = (x, y, c) => { box(x - 1, y, 4, 3, c); box(x, y + 3, 2, 1, c); for (const [a, b] of [[-3, -1], [-1, -3], [2, -3], [4, -1]]) box(x + a, y + b, 1, 2, c); };

/* ---------- the picture ---------- */
const Title = {
  on: false,
  plan() { const w = V.w, h = V.h, feet = h - 34; return { w, h, feet, me: Math.min(Math.round(w / 2), w - 90), cave: [Math.round(w / 2) + 19, feet - 38], stall: [Math.max(36, Math.round(w / 2) - 59), feet - 100], logo: Math.max(13, Math.round((h - 300) * .32)) }; },
  still({ w, h, cave, stall, logo }) {
    const g = stall[1] - 14;
    sky(0, 0, w, g + 10, ['#0b0a26', '#14133c', '#231f5a', '#3d3078', '#63458c'], 6);
    for (let i = 0; i < 110; i++) { const a = rnd(i) * w, b = rnd(i, 2) * g; box(a, b, 1, 1, i % 4 ? '#8f88cc' : '#fff6e0'); }
    const mx = w - 30, my = Math.round(cave[1] - 176); if (my > logo + 100) { glow(mx, my, 62, '#b9b4ff', .32); disc(mx, my, 21, '#f3ecd2'); disc(mx - 2, my - 2, 18, '#fffbe6'); for (const [a, b, r] of [[-8, -6, 4], [5, 3, 5], [-5, 9, 3], [9, -9, 2]]) { disc(mx + a, my + b, r, '#e6dcc0'); disc(mx + a + 1, my + b + 1, r - 1, '#efe6cc'); } }
    for (const [a, b, n] of [[w - 62, my + 13, 40], [w - 38, my + 17, 46], [6, my - 6, 34], [22, my - 2, 40]]) { box(a, b, n, 2, '#574b92'); box(a + 5, b - 2, n - 14, 2, '#6d61a8'); box(a + 9, b - 3, n - 24, 1, '#8a7ec0'); }
    for (let k = 0; k < 3; k++) { const c = ['#40357a', '#2c2860', '#1d2148'][k]; for (let x = 0; x < w; x++) { const q = Math.round(g - 30 + k * 13 - Math.sin(x / (30 - k * 5) + k * 2 + 1) * 7); box(x, q, 1, g - q + 14, c); } for (let i = 0; i < 9; i++) stand(far(treeSprite(i % 2 ? 0 : 4, k > 1), c, .86 - k * .1), (i + .5 * (k % 2)) * w / 7.5, g - 18 + k * 14 + rnd(i, k) * 5); }
    for (let j = g; j < h; j++) for (let x = 0; x < w; x++) { const n = Math.sin(x / 17 + j / 23) + Math.sin(j / 13 - x / 31) + (bayer(x, j) - .5) * .8; box(x, j, 1, 1, j === g ? '#4f8a78' : n > .9 ? '#2f6464' : n < -.8 ? '#1b3f50' : '#255158'); }
    stand(bigCave(), cave[0], cave[1] + 2);
    // the path out of the cave, in moonlight
    for (let j = cave[1] - 1; j < h; j++) { const d = j - cave[1], half = CAVE.r - 1 + d * .42, cx = cave[0] - d * .5; for (let x = Math.floor(cx - half); x < cx + half; x++) { const e = Math.min(x - (cx - half), cx + half - x); if (e < 3 && rnd(x >> 1, j >> 1) > .5) continue; box(x, j, 1, 1, e < 2 ? '#40385f' : d < 9 && bayer(x, j) > d / 9 ? '#392c5c' : rnd(x, j) > .95 ? '#5a4f7c' : rnd(x + 5, j) > .965 ? '#a79ac0' : '#75698f'); } }
    for (let i = 0; i < 14; i++) { const x = rnd(i, 8) * w, j = cave[1] + 10 + rnd(i, 9) * (h - cave[1] - 14); box(x, j, 6, 3, '#5a4f7c'); box(x + 1, j - 1, 4, 1, '#a79ac0'); }
    for (let i = 0; i < 90; i++) { const x = rnd(i, 5) * w, j = g + 4 + rnd(i, 6) * (h - g); if (j > cave[1] - 176 && Math.abs(x - cave[0]) < 92 && j < cave[1] || j >= cave[1] && Math.abs(x - cave[0] + (j - cave[1]) * .5) < CAVE.r + 2 + (j - cave[1]) * .42) continue; box(x, j, 1, 3, '#4f8a78'); box(x + 2, j + 1, 1, 2, '#4f8a78'); if (i % 4 === 0) { box(x - 1, j - 1, 3, 1, '#b9b4ff'); box(x, j - 2, 1, 3, '#e6e2ff'); } }
  },
  draw(t) {
    const q = this.plan(), { w, h, feet, me, cave, stall } = q;
    V.g.drawImage(layer(['title', w, h], w, h, () => this.still(q)), 0, 0);
    for (let i = 0; i < 9; i++) { const a = rnd(i, 41) * w, b = rnd(i, 42) * (stall[1] - 110), s = Math.sin(t * 1.4 + i * 1.9); if (s > .2) { box(a - 1, b, 3, 1, '#fff6e0'); box(a, b - 1, 1, 3, '#fff6e0'); } }
    // nine marks light up one after the other
    const x0 = cave[0] - CAVE.x, y0 = cave[1] + 2 - CAVE.h; for (let i = 0; i < 9; i++) { const [a, b] = ringStone(i), lit = (t * 2.2) % 14 > i; if (lit) glow(x0 + a, y0 + b, 11, '#ffcf5a', .3); pawMark(Math.round(x0 + a) - 1, Math.round(y0 + b), lit ? '#ffe28a' : '#3d3560'); }
    // somebody looks out of the dark
    for (const [a, b, k] of [[33, -96, 0], [-22, -112, 1.7], [28, -66, 3]]) if ((t + k) % 4.2 > .16 && (t + k * 3) % 11 > 3) { const e = cave[0] + a, c = cave[1] + b; box(e - 4, c, 3, 2, '#e0563f'); box(e + 2, c, 3, 2, '#e0563f'); }
    for (const s of [1]) { const x = cave[0] + s * (CAVE.r + 20), y = cave[1] - 104, f = Math.floor(t * 9 + s) % 3; box(x - 1, y, 3, 20, '#8a4f2a'); box(x - 3, y - 1, 7, 3, '#4a4270'); glow(x, y - 5, 40 + f, '#ff9a4a', .42); disc(x, y - 5, 4, '#ff8f3c', 6 + f * .6); disc(x, y - 3, 2, '#ffe08a', 3 + f * .4); box(x + f - 1, y - 13 - f, 1, 2, '#ffb05a'); }
    // Mickey and Felix behind their stall, in the light of a lantern
    const [sx, sy] = stall, dim = (s, a = .3) => far(s, '#1d1a4c', a); shadow(sx, sy, 42); glow(sx, sy - 40, 66, '#ffb35a', .3); stand(dim(stallBack()), sx, sy + 1); glow(sx, sy - 58, 34, '#ffd08a', .35);
    stand(dim(catSprite('mickey', 'sit', t % 5.1 < .14 ? 'shut' : 'open', Math.floor(t * 2) % 4), .1), sx - 17, sy - 9); stand(dim(catSprite('felix', 'sit', t % 3.7 < .13 ? 'shut' : 'open', Math.floor(t * 3) % 4), .12), sx + 18, sy - 9, true);
    stand(dim(stallFront(), .28), sx, sy + 1); box(sx, sy - 78, 1, 5, '#2b1b2e'); box(sx - 3, sy - 73, 7, 8, '#6b3a20'); box(sx - 2, sy - 72, 5, 6, Math.floor(t * 5) % 7 ? '#ffe9a0' : '#ffd060'); glow(sx, sy - 69, 24, '#ffdf9a', .4);
    // Balou
    glow(me + 6, feet - 78, 74, '#8f7ae0', .26);
    const step = Math.floor(t * 9) % 4, { up } = GALLOP[step], x = me - HERO.x, y = feet - HERO.h + 3 - up; shadow(me - 2, feet, 38 - up * 2); shadow(me + 34, feet - 14, 20 - up);
    for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i / 9) % 1, r = 2 + u * 6, a = me + 22 + rnd(i, 51) * 34 + u * 22, b = feet - 14 + rnd(i, 52) * 12 - u * 16, c = u < .45 ? '#b3a6cc' : u < .75 ? '#8d80ab' : '#75698f'; if (u > .9) continue; disc(a, b, r, c); disc(a - 1, b - 1, r * .5, tone(c, .8)); }
    put(heroBody(step), x, y); put(heroHead(t % 4.6 < .14 ? 'shut' : 'open'), x, y + 6);
    const s = (t % 3.6) / .7; if (s < 1) { const gx = me + 30 + s * 53, gy = y + 73; box(gx, gy - 3, 2, 8, '#ffffff'); box(gx + 3, gy - 3, 1, 8, '#ffffff'); } else if (s < 1.6) { const gx = me + 83, gy = y + 73, r = s < 1.3 ? 5 : 3; box(gx - r, gy, r * 2 + 1, 1, '#fff'); box(gx, gy - r, 1, r * 2 + 1, '#fff'); box(gx - 1, gy - 1, 3, 3, '#fff'); }
    for (let i = 0; i < 12; i++) { const a = Math.sin(t * 1.6 + i * 2.1); if (a < 0) continue; const fx = rnd(i, 71) * w + Math.sin(t * .5 + i) * 9, fy = feet - 120 + rnd(i, 72) * 130 + Math.cos(t * .7 + i * 2) * 6; glow(fx, fy, 5, '#e8ff9a', a > .5 ? .5 : .25); box(fx, fy, 1, 1, '#faffd0'); }
    V.g.drawImage(vignette(w, h, 1.1), 0, 0);
    put(logoSprite(), Math.round((w - 176) / 2), q.logo + (Math.sin(t * 1.3) > 0 ? 1 : 0));
  },
};
return Title;
})();
