// The look of the whole game in one place: colour, light, outlines, skies. See ART.md for the rules.
// The light always comes from the upper left. Shadows lean to violet, lights lean to warm cream.
const INK = '#2b1b2e', LINE = '#3a1526';
const rgb = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(k => k + k).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const toneCache = {};
// One step of light is about a fifth of the way. tone(c, 1) is lit, tone(c, -1) in shade, tone(c, -2) in deep shade.
const tone = (c, n) => !n ? c : toneCache[c + n] ??= n > 0 ? mix(c, '#fff3c9', Math.min(.9, n * .2)) : mix(c, '#24123f', Math.min(.9, -n * .2));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  // A ball lit from the upper left. c alone is flat; with d (shade) and l (light) it gets up to five clean bands.
  ell(cx, cy, rx, ry, c, d, l) {
    const flat = ry < 4 || !d;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + (rx < 4 ? 0 : .25)), v = (y - cy) / (ry + (ry < 4 ? 0 : .25)), q = u * u + v * v; if (q > 1) continue;
      if (flat) { const s = u * .45 + v; this.set(x, y, d && s > .62 ? d : l && s < -.72 ? l : c); continue; }
      const s = -.42 * u - .68 * v + .6 * Math.sqrt(1 - q);
      this.set(x, y, s < -.42 ? tone(d, -1) : s < .02 ? d : s > .93 && l ? tone(l, 1) : s > .74 && l ? l : c);
    }
    return this;
  }
  // The same ball with a ready list of colours from dark to light.
  ball(cx, cy, rx, ry, ramp, bias = 0) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + (rx < 4 ? 0 : .25)), v = (y - cy) / (ry + (ry < 4 ? 0 : .25)), q = u * u + v * v; if (q > 1) continue;
      const s = (-.42 * u - .68 * v + .6 * Math.sqrt(1 - q) + .8) / 1.8 + bias; this.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(s * ramp.length)))]);
    }
    return this;
  }
  poly(p, c) {
    const ys = p.map(q => q[1]);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs = []; p.forEach(([x0, y0], i) => { const [x1, y1] = p[(i + 1) % p.length], Y = y + .01; if ((y0 <= Y) !== (y1 <= Y)) xs.push(x0 + (Y - y0) / (y1 - y0) * (x1 - x0)); });
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
    return this;
  }
  line(p, c, t = 1) {
    for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [e, f] = p[i + 1], n = Math.max(Math.abs(e - a), Math.abs(f - b), 1);
      for (let k = 0; k <= n; k++) this.rect(Math.round(a + (e - a) * k / n - (t - 1) / 2), Math.round(b + (f - b) * k / n - (t - 1) / 2), t, t, c); }
    return this;
  }
  // Fine texture on every pixel of one colour, after the light. kind is one of TEXTURE below.
  tex(c, kind, a = 1) { (this.fine ||= []).push([c, TEXTURE[kind], a]); return this; }
  texture() { for (const [c, f, a] of this.fine || []) { const was = [...this.d]; was.forEach((k, i) => { if (k === c) { const n = f(i % this.w, Math.floor(i / this.w)) * a; if (n) this.d[i] = tone(c, n); } }); } return this; }
  dots(list, c) { for (const [x, y] of list) this.set(x, y, c); return this; }
  // Every larger patch of one colour gets a lit upper edge and a shaded lower and right edge.
  light() {
    const { w, h, d } = this, seen = new Uint8Array(w * h), out = [...d];
    for (let i = 0; i < d.length; i++) {
      if (!d[i] || seen[i] || d[i] === INK || d[i].length > 7) continue; const c = d[i], todo = [i], got = []; seen[i] = 1; let x0 = w, x1 = 0, y0 = h, y1 = 0;
      while (todo.length) { const j = todo.pop(), x = j % w, y = (j - x) / w; got.push(j); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const [k, ok] of [[j - 1, x > 0], [j + 1, x < w - 1], [j - w, y > 0], [j + w, y < h - 1]]) if (ok && !seen[k] && d[k] === c) { seen[k] = 1; todo.push(k); } }
      const big = got.length >= 40 && x1 - x0 >= 5 && y1 - y0 >= 5;
      for (const j of got) { const x = j % w, y = (j - x) / w, up = this.get(x, y - 1), dn = this.get(x, y + 1), rt = this.get(x + 1, y), lf = this.get(x - 1, y);
        if (big ? up !== c : !up && got.length > 8) out[j] = tone(c, 1); else if (big ? dn !== c || rt !== c : !dn && got.length > 8) out[j] = tone(c, -1); else if (big && lf !== c) out[j] = tone(c, .5); }
    }
    this.d = out; return this;
  }
  // No black lines: the outline is a deep, warm version of the colour next to it, darker below. rim is a light edge for dark figures.
  outline(line = INK, rim) {
    const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (this.get(x, y)) continue; const dn = this.get(x, y + 1), rt = this.get(x + 1, y), up = this.get(x, y - 1), lf = this.get(x - 1, y), c = dn || rt || up || lf; if (!c) continue;
      add.push([x, y, rim && (dn || rt) && !up ? rim : mix(c.length > 7 ? c.slice(0, 7) : c, line === INK ? LINE : line, (dn || rt) && !up ? .66 : .8)]); }
    for (const [x, y, c] of add) this.set(x, y, c); return this;
  }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const g = c.getContext('2d');
    this.d.forEach((k, i) => { if (k) { g.fillStyle = k; g.fillRect(i % this.w, Math.floor(i / this.w), 1, 1); } }); return c;
  }
}
const TEXTURE = {
  plank: (x, y) => rnd(Math.floor((x + y * 7) / 6), y) > .72 ? -.45 : rnd(Math.floor((x + y * 5) / 5), y + 40) > .86 ? .45 : 0,      // wood, lying
  trunk: (x, y) => rnd(x, Math.floor((y + x * 7) / 6)) > .7 ? -.6 : rnd(x + 40, Math.floor((y + x * 5) / 5)) > .84 ? .5 : 0,        // wood, standing
  knit: (x, y) => (x + (y % 2) * 2) % 4 === 0 ? -.45 : (x + (y % 2) * 2) % 4 === 1 && y % 2 ? .3 : 0,
  brick: (x, y) => y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? -.55 : y % 6 === 1 ? .35 : 0,
  weave: (x, y) => ((x >> 1) + (y >> 1)) % 2 ? -.5 : 0,
  fold: (x, y) => { const k = (x + Math.floor(y / 5)) % 8; return k === 0 ? -.7 : k === 1 ? -.35 : k === 4 ? .4 : 0; },
  speck: (x, y) => rnd(x, y) > .93 ? .8 : rnd(x + 9, y) > .93 ? -.6 : 0,
};
// Leaves: a ball of green with a bumpy edge, light tufts on the upper left and dark ones below.
function leaves(p, cx, cy, rx, ry, c, d, l) {
  const n = Math.round((rx + ry) * .9); for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = .9 + rnd(i, cx) * .14; p.ell(cx + Math.cos(a) * rx * r - Math.cos(a) * 2, cy + Math.sin(a) * ry * r - Math.sin(a) * 2, 2.4, 2.2, Math.sin(a) * .8 + Math.cos(a) * .5 > .35 ? d : c); }
  p.ell(cx, cy, rx - .8, ry - .8, c, d, l);
  for (let i = 0; i < rx * ry / 5; i++) { const a = rnd(i, cx + 3) * 6.283, q = Math.sqrt(rnd(i, cy + 7)) * .86, x = Math.round(cx + Math.cos(a) * rx * q), y = Math.round(cy + Math.sin(a) * ry * q), s = Math.sin(a) * q * .8 + Math.cos(a) * q * .5, k = s < -.15 ? (rnd(i, 5) > .4 ? l : tone(l, 1)) : s > .35 ? tone(d, -1) : rnd(i, 6) > .5 ? l : d; p.set(x, y, k).set(x + 1, y, k).set(x - 1, y + 1, k); }
  return p;
}
// A finished sprite. line null: no outline and no light (tiles and tiny signs).
const make = (w, h, fn, line = INK, rim) => { const p = new Px(w, h); fn(p); if (line && !rim) p.light(); p.texture(); if (line) p.outline(line, rim); return p.canvas(); };

/* ---------- scenes ---------- */
// Everything in a scene uses big pixels: V.w x V.h of them, each V.k device pixels wide.
const V = { w: 190, h: 400, k: 2, css: 2, top: 60, bot: 340, g: null };
const put = (c, x, y, flip) => { const g = V.g; if (!flip) return g.drawImage(c, Math.round(x), Math.round(y)); g.save(); g.translate(Math.round(x) + c.width, Math.round(y)); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); };
const stand = (c, x, y, flip) => put(c, x - c.width / 2, y - c.height, flip);
const box = (x, y, w, h, c) => { V.g.fillStyle = c; V.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shadow = (x, y, r) => { box(x - r, y - 2, r * 2, 3, '#24123f38'); box(x - r + 3, y - 3, r * 2 - 6, 5, '#24123f38'); box(x - r + 7, y - 2, r * 2 - 14, 3, '#24123f30'); };
// Draws something once and keeps it. Inside fn, box and put draw on the kept picture. Anything that does not move belongs in one.
const layers = new Map();
function layer(key, w, h, fn) {
  key = String(key); let c = layers.get(key); if (c) return c; if (layers.size > 160) layers.clear();
  c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const old = V.g; V.g = c.getContext('2d'); V.g.imageSmoothingEnabled = false; try { fn(c); } finally { V.g = old; } layers.set(key, c); return c;
}
// A soft run of colours from top to bottom, mixed with a fine 4x4 pattern.
function sky(x, y, w, h, cols, steps = 4) {
  const all = []; for (let i = 0; i + 1 < cols.length; i++) for (let k = 0; k < steps; k++) all.push(mix(cols[i], cols[i + 1], k / steps)); all.push(cols[cols.length - 1]);
  for (let j = 0; j < h; j++) { const p = j / h * (all.length - 1), n = Math.floor(p), f = p - n; box(x, y + j, w, 1, all[n]); if (f > .3 && all[n + 1]) for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < (f - .3) / .7 * .9) box(x + i, y + j, 1, 1, all[n + 1]); }
}
// A round glow that fades out in a fine pattern, for the sun, lamps and torches. a is how strong the middle is.
function glow(x, y, r, c, a = .3) {
  r = Math.round(r); const p = layer(['glow', r, c, a], r * 2 + 1, r * 2 + 1, () => { for (let j = 0; j <= r * 2; j++) for (let i = 0; i <= r * 2; i++) { const q = 1 - Math.hypot(i - r, j - r) / r; if (q <= 0) continue; const n = Math.floor(q * q * 6 + bayer(i, j)); if (n) box(i, j, 1, 1, c + Math.round(a * 255 * Math.min(1, n / 5)).toString(16).padStart(2, '0')); } });
  V.g.drawImage(p, Math.round(x) - r, Math.round(y) - r);
}
function disc(x, y, r, c, ry = r) { for (let j = -Math.floor(ry); j <= ry; j++) { const w = Math.floor(r * Math.sqrt(1 - (j / (ry + .01)) ** 2)); if (w > 0) box(x - w, y + j, w * 2 + 1, 1, c); } }
// Darkens the edges a little so the eye goes to the middle.
const vignette = (w, h, a = 1) => layer(['vig', w, h, a], w, h, () => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / w - .5) * 2, v = (y / h - .5) * 2, s = (u * u * .55 + v * v * .5 - .55) * a; if (s > bayer(x, y) * .7) box(x, y, 1, 1, '#24123f2a'); } });
// A number between 0 and 1 that is always the same for the same place, for grain, grass and stars.
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- building blocks for houses and gardens ---------- */
// A shingled roof between two slopes. pts as in poly.
const roofOn = (p, pts, c) => { const q = new Px(p.w, p.h).poly(pts, c); q.d.forEach((k, i) => { if (!k) return; const x = i % p.w, y = Math.floor(i / p.w), r = y % 4; p.set(x, y, tone(c, r === 3 ? -1 : (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0 ? -.7 : r === 0 ? .8 : x < p.w / 2 ? .15 : -.25)); }); return p; };
const win = (p, x, y, w, h, on = '#ffe08a', frame = '#8a4f2a') => p.rect(x - 1, y - 1, w + 2, h + 2, frame).rect(x, y, w, h, on).rect(x, y, w, 1, tone(on, -1)).set(x, y + 1, tone(on, 2)).set(x + 1, y + 1, tone(on, 2)).rect(x + Math.floor(w / 2), y, 1, h, frame).rect(x - 2, y + h + 1, w + 4, 1, tone(frame, 1.5));
const flowers = (p, x, y, w, cols = ['#ff8fa3', '#ffd23c', '#fff', '#c795e4']) => { for (let i = 0; i < w; i++) p.set(x + i, y + (i % 2), i % 2 ? '#3f8a3a' : '#6db24a'); for (let i = 0; i < w; i += 2) p.set(x + i, y - 1 + (i % 4 ? 1 : 0), cols[Math.floor(rnd(i, x) * cols.length)]); return p; };
const crate = (p, x, y, w, h) => p.rect(x, y, w, h, '#b87333').rect(x, y, w, 1, '#e8b26a').rect(x, y + h - 1, w, 1, '#8a4f2a').rect(x, y, 1, h, '#dc9a4e').rect(x + w - 1, y, 1, h, '#8a4f2a').rect(x + 1, y + Math.floor(h / 2), w - 2, 1, '#8a4f2a');
const barrel = (p, x, y) => p.rect(x, y, 9, 11, '#a5622f').rect(x, y, 2, 11, '#dc9a4e').rect(x + 7, y, 2, 11, '#7a4326').rect(x, y + 2, 9, 1, '#6d6580').rect(x, y + 8, 9, 1, '#6d6580').ell(x + 4, y, 4.5, 1.6, '#c98a4a');
// The same picture seen from afar: washed with the colour of the air.
const far = (sprite, air, a) => layer(['far', sprite.id ||= ++farId, air, a], sprite.width, sprite.height, () => { put(sprite, 0, 0); V.g.globalCompositeOperation = 'source-atop'; V.g.globalAlpha = a; box(0, 0, sprite.width, sprite.height, air); V.g.globalAlpha = 1; V.g.globalCompositeOperation = 'source-over'; });
let farId = 0;
// A strip that repeats sideways. fn draws one stretch of w; things may stick out on the right. x is how far it has moved.
function strip(key, w, h, x, y, fn) {
  const c = layer(['strip', key, w, h], w, h, () => { for (const d of [0, -w]) { V.g.save(); V.g.translate(d, 0); fn(w, h); V.g.restore(); } });
  for (let i = -(((Math.floor(x) % w) + w) % w); i < V.w; i += w) V.g.drawImage(c, i, Math.round(y));
}
