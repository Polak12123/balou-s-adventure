// The map of Nine Lives Below: round caves and winding tunnels, seen from above, with a wall you can look at on the far side.
// BelowMap.ground() paints what stands still once, BelowMap.paint() adds everything that moves. The tools are in art.js and below-art.js.
const BelowMap = (() => {
  const STEP = 54, TOP = 104, START = 56, FACE = 6;   // distance between caves, the first cave, where Balou starts, height of the walls
  const LAST = ROWS - 1, H = TOP + (LAST - 1) * STEP + 84 + 76;
  const Y = (r, c = 0) => r === LAST ? TOP + (LAST - 1) * STEP + 84 : TOP + r * STEP + ((r * 5 + c * 7) % 5 - 2) * 2;
  const X = (r, c, w) => r === LAST ? Math.round(w / 2) : Math.round(w * (.14 + c * .24) + ((r * 7 + c * 5) % 5 - 2) * 2);
  // deep: far from the tunnels. rock: the stones around them. wall: the far side of a cave. floor: what he walks on.
  const LOOK = [
    { deep: ['#241a3a', '#2c2044', '#35274c'], rock: ['#7a5a78', '#664a6c', '#503a5e', '#3e2d50'], line: '#170e28', wall: ['#a87c74', '#86605f', '#64454f'], floor: ['#c39a78', '#b18868', '#9c755c'], light: '#ffc36a', rim: '#d8a88e' },
    { deep: ['#154a6e', '#1c5c80', '#257092'], rock: ['#79b8b0', '#5c9c9e', '#437f8c', '#2f6478'], line: '#0c2440', wall: ['#d0eadb', '#9fcfc6', '#6ea8ac'], floor: ['#e2d9b4', '#cfc5a2', '#b6ae93'], light: '#a5fff0', rim: '#c5ecdc' },
    { deep: ['#2a1426', '#35192c', '#421f32'], rock: ['#8f5650', '#75444a', '#5b3440', '#452737'], line: '#1a0a1a', wall: ['#b0a0b4', '#857590', '#5f506e'], floor: ['#a8877e', '#93736e', '#7d5f60'], light: '#ff9a4a', rim: '#e0906a' },
  ];
  // Smooth hills between 0 and 1.
  const hills = (x, y, s, q) => { const X0 = Math.floor(x / s), Y0 = Math.floor(y / s), u = x / s - X0, v = y / s - Y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), n = (i, j) => rnd(X0 + i + q, Y0 + j + q * 3); return (n(0, 0) * (1 - a) + n(1, 0) * a) * (1 - b) + (n(0, 1) * (1 - a) + n(1, 1) * a) * b; };

  /* ---------- the signs, two frames each ---------- */
  const QUEST = ['..#####...', '.#######..', '#########.', '###...####', '##.....###', '......####', '....#####.', '...#####..', '...####...', '...###....', '..........', '...####...', '...####...', '...####...'];
  const quest = catCacheOnce('quest', () => { const p = new Px(16, 20), on = (x, y) => QUEST[y]?.[x] === '#', all = fn => QUEST.forEach((l, y) => [...l].forEach((q, x) => q === '#' && fn(x, y))); all((x, y) => p.rect(x + 3, y + 3, 2, 2, '#c9622a')); all((x, y) => p.set(x + 2, y + 2, y < 4 ? '#ffe468' : y < 9 ? '#ffd03c' : '#ffb52e')); all((x, y) => { if (!on(x, y - 1)) p.set(x + 2, y + 2, '#fffce0'); else if (!on(x - 1, y)) p.set(x + 2, y + 2, '#fff0a0'); }); const was = [...p.d]; for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) if (!was[y * 16 + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < 16 && was[(y + b) * 16 + x + a])) p.set(x, y, '#4a1650'); return p.canvas(); });
  function catCacheOnce(k, fn) { return () => catCache['bm' + k] ??= fn(); }
  const SIGNS = {
    fight: (p, f) => { p.poly([[5, 13], [2, 1 + f], [13, 7]], '#c9682f').poly([[27, 13], [30, 1 + f], [19, 7]], '#c9682f').poly([[6, 10], [5, 5 + f], [10, 8]], '#ffb48a').poly([[26, 10], [27, 5 + f], [22, 8]], '#ffb48a'); orb(p, 16, 17, 12.5, 10.5, '#ec9148', .06); tuft(p, 13, 7, 0, -4, '#c9682f', 4); tuft(p, 17, 6, 2, -4, '#c9682f', 4); p.ell(16, 22, 7, 4, '#ffcf9a');
      for (const s of [-1, 1]) { p.ell(16 + s * 5, 15, 3.6, 3.8, '#fff8e8').rect(16 + s * 5 - (s < 0 ? 0 : 1), 14, 2, 4, '#2a1020').set(16 + s * 5 - (s < 0 ? 0 : 1), 14, '#fff').line([[16 + s * 9, 9], [16 + s * 2, 12]], '#6a2a28', 2).ell(16 + s * 9, 20, 1.8, 1.2, '#ff8f7a'); } p.rect(12, 21, 9, 3 + f, '#5a1830').rect(13, 21, 2, 2, '#fff').rect(18, 21, 2, 2, '#fff').rect(15, 19, 3, 1, '#a8443a'); },
    elite: (p, f) => { p.poly([[7, 12], [0, 7], [0, 0], [5, 4], [13, 7]], '#f7e6c8').poly([[25, 12], [32, 7], [32, 0], [27, 4], [19, 7]], '#f7e6c8').line([[1, 6], [6, 10]], '#c9a58a').line([[31, 6], [26, 10]], '#c9a58a'); for (let i = 0; i < 9; i++) { const a = 3.45 + i * .31; tuft(p, 16 + Math.cos(a) * 10, 16 + Math.sin(a) * 9, Math.cos(a) * (4 + (i + f) % 2 * 2), Math.sin(a) * (4 + (i + f) % 2 * 2), i % 2 ? '#ff8a3c' : '#a81f3a', 5); } orb(p, 16, 17, 12.5, 11, '#d8344f', .06); p.poly([[6, 12], [14, 15], [8, 19]], '#ffe468').poly([[26, 12], [18, 15], [24, 19]], '#ffe468').rect(10, 15, 2, 3, '#4a0f28').rect(20, 15, 2, 3, '#4a0f28').set(15, 19, '#7a1230').set(18, 19, '#7a1230'); p.rect(9, 21, 15, 4 + f, '#3a0a24'); for (let i = 0; i < 4; i++) p.poly([[9 + i * 4, 21], [12 + i * 4, 21], [10.5 + i * 4, 24]], '#fff6e0'); },
    rest: (p, f) => { for (let i = 0; i < 10; i++) { const a = i * .628 + f * .314, r = 13 + (i % 2) * 2; p.poly([[16 + Math.cos(a - .2) * 9, 15 + Math.sin(a - .2) * 9], [16 + Math.cos(a) * r, 15 + Math.sin(a) * r], [16 + Math.cos(a + .2) * 9, 15 + Math.sin(a + .2) * 9]], i % 2 ? '#ff9f3c' : '#ffc14a'); } p.ell(16, 15, 9.5, 9.5, '#ffd84f', '#f2a02a', '#fff6bf'); p.line([[10, 14], [11, 15], [13, 15], [14, 14]], '#8a4a1a').line([[18, 14], [19, 15], [21, 15], [22, 14]], '#8a4a1a').line([[14, 18], [16, 19], [18, 18]], '#8a4a1a').rect(9, 17, 3, 2, '#ff9a6a').rect(21, 17, 3, 2, '#ff9a6a'); },
    stash: (p, f) => { p.poly([[4, 14], [6, 3], [26, 3], [28, 14]], '#a8622f').rect(6, 3, 20, 2, '#e8b26a').poly([[7, 13], [8, 6], [24, 6], [25, 13]], '#3a1c30'); for (const [x, y, c] of [[8, 14, '#ffc93c'], [12, 12, '#ffc93c'], [16, 10, '#ffd84f'], [20, 12, '#ffc93c'], [24, 14, '#ffc93c'], [14, 14, '#ffd84f'], [19, 14, '#ffc93c']]) p.ell(x, y, 3, 2.8, c, tone(c, -1.2), '#fff6c0'); p.poly([[10, 9], [13, 6], [16, 9], [13, 13]], '#5fd6e0').line([[11, 9], [13, 7]], '#d8ffff').ell(21, 9, 2.2, 2.2, '#ff6a94', '#c03a68', '#ffc8dc'); slab(p, 3, 15, 26, 13, '#c07a3e', 1); for (const x of [6, 23]) p.rect(x, 15, 3, 13, '#e8ab3a').rect(x, 15, 1, 13, '#ffe08a').rect(x + 2, 15, 1, 13, '#b87a24'); p.rect(3, 20, 26, 1, '#7a4426'); slab(p, 13, 15, 7, 8, '#ffc93c', 1); p.rect(15, 17, 3, 3, '#4a2430').rect(16, 20, 1, 1, '#4a2430'); for (const [x, y] of f ? [[28, 5], [9, 2]] : [[3, 8], [22, 2]]) p.rect(x - 2, y, 5, 1, '#fff').rect(x, y - 2, 1, 5, '#fff'); },
    shop: (p, f) => { for (const x of [3, 27]) p.rect(x, 9, 2, 19, '#8a4f2a').rect(x, 9, 1, 19, '#c98a4c'); p.rect(5, 10, 22, 9, '#5a3a4e'); orb(p, 16, 15 + f, 6, 6, '#8a7592', .08); p.ell(16, 17 + f, 3, 2, '#f59aa8').rect(15, 16 + f, 2, 1, '#fff'); for (const x of [13, 19]) p.ell(x, 13 + f, 2.5, 2.5, '#ffc93c').ell(x, 13 + f, 1.5, 1.5, '#e8fbff').set(x, 13 + f, '#3a2a50'); for (let i = 0; i < 6; i++) { const c = i % 2 ? '#fff3dc' : '#e2574c'; p.rect(1 + i * 5, 3, 5, 6, c).ell(3 + i * 5, 9, 2.5, 2.6, tone(c, -.6)).rect(1 + i * 5, 3, 5, 1, tone(c, 1.5)); } p.rect(1, 1, 30, 2, '#b8733a').rect(1, 1, 30, 1, '#f0bd7a'); slab(p, 2, 19, 28, 9, '#c4823f', 1); p.rect(1, 18, 30, 2, '#f0bd7a').rect(1, 20, 30, 1, '#8a4f2a'); for (const [x, c] of [[7, '#5fb4dc'], [25, '#8fd06a']]) p.ell(x, 16, 2.6, 2.6, c, tone(c, -1), '#fff').rect(x - 1, 12, 2, 2, '#e8dcc8'); p.ell(16, 24, 3.4, 3.2, '#ffc93c', '#d39a22', '#fff1a8'); },
    // A little night sky that turns, with stars in it.
    event: (p, f) => { p.ell(16, 16, 12.5, 12, '#6d3fc0'); const c = ['#4b2a96', '#6d3fc0', '#9a5fe0', '#d08af0']; for (let y = 4; y < 29; y++) for (let x = 3; x < 30; x++) { const u = (x - 16) / 12.5, v = (y - 16) / 12, q = Math.hypot(u, v); if (q > 1) continue; const s = Math.sin(Math.atan2(v, u) * 2 + q * 7 - f * 1.57); p.set(x, y, q > .9 ? (u + v < 0 ? '#d9b0ff' : '#3a1f7a') : c[Math.max(0, Math.min(3, Math.floor((s + 1.1) * 1.6 + (u + v < -.7 ? 1 : 0))))]); } for (const [x, y] of [[8, 11], [24, 21], [10, 23], [22, 9]]) p.set(x, y, '#fff').set(x + (f % 2 ? 1 : -1), y, '#ffd8ff'); },
  };
  const signOf = (type, f) => catCache[`bm${type}${f}`] ??= sculpt(33, 31, p => SIGNS[type](p, f));
  // The round stone he will stand on. on: it can be picked.
  const PLATE = { fight: '#d98a5a', elite: '#d8344f', rest: '#ffc14a', stash: '#e8ab3a', shop: '#6fb05a', event: '#9a5fe0' };
  const plate = (type, on) => catCache[`bmp${type}${on}`] ??= sculpt(40, 24, p => { const c = on ? '#ffd23c' : '#9a8aa0'; p.ell(20, 14, 18, 9, tone(c, -2)).ell(20, 12, 18, 9, c).ell(20, 11.5, 16.5, 8, tone(c, 1.4)).ell(20, 12.3, 15.5, 7.3, tone(PLATE[type], -1.4)).ell(20, 13, 14, 6.2, PLATE[type]).ell(20, 14, 10, 4, tone(PLATE[type], .9)); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; p.set(Math.round(20 + Math.cos(a) * 16.8), Math.round(12 + Math.sin(a) * 8.2), tone(c, -1.6)); } });

  /* ---------- tunnels ---------- */
  const way = (x0, y0, x1, y1, k) => { const out = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), d = Math.abs(x1 - x0) < 20 ? 5 : 2; for (let i = 0; i <= n; i++) { const u = i / n, e = u * u * (3 - 2 * u); out.push([x0 + (x1 - x0) * e + Math.sin(u * Math.PI * 2) * d * (k % 2 ? 1 : -1), y0 + (y1 - y0) * u]); } return out; };
  const wayTo = (r, c, m, w) => way(r < 0 ? w / 2 : X(r, c, w), r < 0 ? START : Y(r, c), X(r + 1, m, w), Y(r + 1, m) - (r + 1 === LAST ? 30 : 0), r + c + m + 1);
  const ways = (t, w) => { const l = []; t.map[0].forEach((n, k) => n && l.push(wayTo(-1, 0, k, w))); t.map.forEach((row, r) => row.forEach((n, c) => n && n.next.forEach(m => l.push(wayTo(r, c, m, w))))); return l; };

  /* ---------- everything that stands still ---------- */
  function ground(t, w) {
    const F = t.floor, L = LOOK[F], h = H, spots = [];
    const made = layer(['map2', F, w, t.map.map(r => r.map(n => n ? n.type[0] + n.next : '-').join()).join('/')], w, h, c => {
      const N = w * h, open = new Uint8Array(N), hole = (x, y, rx, ry) => { for (let j = Math.max(0, Math.ceil(y - ry)); j <= Math.min(h - 1, y + ry); j++) for (let i = Math.max(0, Math.ceil(x - rx)); i <= Math.min(w - 1, x + rx); i++) if (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2 <= 1 + (hills(i, j, 5, 3) - .5) * .3) open[j * w + i] = 1; };
      for (const l of ways(t, w)) l.forEach(([x, y], i) => i % 2 || hole(x, y, 8.5 + Math.sin(i / 9), 8)); t.map.forEach((row, r) => row.forEach((n, k) => n && r < LAST && hole(X(r, k, w), Y(r, k) + 1, 21, 18))); hole(w / 2, START, 34, 20); hole(w / 2, Y(LAST) + 10, 80, 50);
      // How far every point is from the edge, outside and inside.
      const far = inside => { const d = new Float32Array(N); for (let i = 0; i < N; i++) d[i] = open[i] === inside ? 999 : 0; const go = (i, x, y, a, b, s) => { const X1 = x + a, Y1 = y + b; if (X1 >= 0 && X1 < w && Y1 >= 0 && Y1 < h) d[i] = Math.min(d[i], d[Y1 * w + X1] + s); }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) { go(i, x, y, -1, 0, 1); go(i, x, y, 0, -1, 1); go(i, x, y, -1, -1, 1.41); go(i, x, y, 1, -1, 1.41); } } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (d[i]) { go(i, x, y, 1, 0, 1); go(i, x, y, 0, 1, 1); go(i, x, y, 1, 1, 1.41); go(i, x, y, -1, 1, 1.41); } } return d; };
      const out = far(0), inn = far(1);
      // Stones: which one is this, how close to its edge, and which way does the light fall on it.
      const middles = {}, middle = (a, b, q) => { const l = middles[q] ??= [], k = (b + 2) * 64 + a + 2; return l[k] ??= [a + .5 + (rnd(a, b + q) - .5) * .8, b + .5 + (rnd(a + 50, b + q) - .5) * .8, rnd(a + 9, b + q)]; };
      const cells = (x, y, s, q) => { const u = x / s, v = y / s * 1.25, a = Math.floor(u), b = Math.floor(v); let d1 = 9, d2 = 9, m; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = middle(a + i, b + j, q), d = Math.sqrt((u - p[0]) ** 2 + (v - p[1]) ** 2); if (d < d1) { d2 = d1; d1 = d; m = p; } else if (d < d2) d2 = d; } return [d2 - d1, m[2], u - m[0] + (v - m[1]) * 1.5]; };
      // Where the water or the lava is. Puddles that are too small are left out.
      const deepAt = F === 0 ? 17 : 12, deep = new Float32Array(N); for (let i = 0; i < N; i++) if (!open[i]) deep[i] = out[i] + (hills(i % w, Math.floor(i / w), 14, 5) - .5) * 9 - deepAt;
      if (F) { const seen = new Uint8Array(N); for (let i = 0; i < N; i++) { if (deep[i] <= 0 || seen[i]) continue; const todo = [i], got = []; seen[i] = 1; while (todo.length) { const j = todo.pop(), x = j % w; got.push(j); for (const [k, ok] of [[j - 1, x > 0], [j + 1, x < w - 1], [j - w, j >= w], [j + w, j < N - w]]) if (ok && !seen[k] && deep[k] > 0) { seen[k] = 1; todo.push(k); } } if (got.length < 420) for (const j of got) deep[j] = -.5; } }
      const g = V.g, img = g.createImageData(w, h), px = img.data, cache = {}, set = (i, k) => { const q = cache[k] ??= rgb(k); i *= 4; px[i] = q[0]; px[i + 1] = q[1]; px[i + 2] = q[2]; px[i + 3] = 255; };
      const lit = (e, k) => e < .1 ? -1.7 : k < -.42 ? 1.1 : k > .5 ? -.8 : 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (open[i]) {
          let up = 1; while (up <= FACE + 2 && y - up >= 0 && open[i - up * w]) up++;
          if (up <= FACE && y > FACE) { const k = up === 1 ? L.line : up === 2 ? L.rim : up < 5 ? L.wall[0] : L.wall[1]; set(i, up > 2 && ((x + (up > 4 ? 5 : 0)) % 10 === 0 || up === 5) ? L.wall[2] : k); continue; }
          if (inn[i] < 1.5) { set(i, L.line); continue; }
          const [e, id, k] = cells(x, y, 9, 40), mid = inn[i] + (hills(x, y, 9, 8) - .5) * 5, base = L.floor[mid > 6 ? 0 : mid > 3.4 ? 1 : 2], shade = up <= FACE + 2 ? -1.6 : 0;
          set(i, tone(base, shade + (e < .09 ? -.55 : k < -.5 && id > .3 ? .5 : id > .82 ? -.25 : 0))); continue;
        }
        const d = deep[i] + deepAt;
        if (out[i] < 1.5) { set(i, y && open[i - w] ? L.rim : L.line); continue; }
        if (out[i] < 2.5) { set(i, y && !open[i - w] && open[Math.max(0, i - 2 * w)] ? tone(L.rim, -1) : tone(L.rock[0], .7)); continue; }
        const [e, id, k] = cells(x, y, F === 1 ? 14 : 12, 0);
        if (d < deepAt) { const c0 = L.rock[Math.max(0, Math.min(3, Math.floor(d / deepAt * 4)))]; set(i, tone(c0, lit(e, k) * (F === 1 ? .5 : .85) + (id > .75 ? .35 : id < .2 ? -.35 : 0))); continue; }
        if (F === 0) { const c0 = L.deep[hills(x, y, 30, 1) > .55 ? 2 : hills(x, y, 22, 2) > .4 ? 1 : 0]; set(i, tone(c0, (e < .1 ? -.7 : k < -.5 ? .4 : 0))); if (rnd(x, y + 5) > .9985) spots.push([x, y]); continue; }
        if (d < deepAt + 1.6) { set(i, F === 1 ? '#d8fff2' : '#5a1a24'); continue; } if (d < deepAt + 3.2) { set(i, F === 1 ? '#5fc4d0' : '#c8402f'); continue; }
        // Water in the baths, lava under the boiler room.
        const wave = Math.sin(x / 5 + Math.sin(y / 9) * 2) + Math.sin(y / 3.2 + Math.sin(x / 13) * 3), n = hills(x, y, 18, 6);
        if (F === 1) { set(i, wave > 1.72 ? '#8fe0e6' : wave > 1.45 ? '#3f9ab4' : L.deep[n > .6 ? 2 : n > .35 ? 1 : 0]); if (wave > 1.95) spots.push([x, y]); }
        else { const crust = n + wave * .05; set(i, crust > .62 ? (e < .1 ? '#ff9a3c' : k < -.45 ? '#6d3340' : '#4a2230') : wave > 1.6 ? '#ffe07a' : crust > .5 ? '#ff6a2c' : crust > .3 ? '#f2502c' : '#ff8f38'); if (crust < .4 && wave > 1.8) spots.push([x, y]); }
      }
      g.putImageData(img, 0, 0);
      // Small things that grow or lie about, only on the stones and never in the way.
      const free = (x, y, a, b) => { for (let j = y - b; j <= y + 2; j += 2) for (let i = x - a; i <= x + a; i += 2) { const q = Math.round(j) * w + Math.round(i); if (i < 0 || i >= w || j < 0 || j >= h || out[q] < 3) return false; } return true; }, used = [];
      const DECO = [
        [[26, 22, p => { mushroomArt(p, 9, 20, 1.5); mushroomArt(p, 18, 20, 1.1, '#7fe0b0'); mushroomArt(p, 4, 20, .7, '#7fe0b0'); }, '#5fe0d8'], [24, 22, p => { mushroomArt(p, 12, 20, 1.4, '#e06a94'); mushroomArt(p, 5, 20, .8, '#e06a94'); mushroomArt(p, 19, 20, .7, '#f0a0c0'); }], [20, 18, p => { for (const [x, a, c] of [[5, 8, '#8fd8f0'], [10, 14, '#b99af5'], [15, 7, '#f5a3dc']]) p.poly([[x - 3, 16], [x - 3, 17 - a + 3], [x, 17 - a], [x + 3, 17 - a + 3], [x + 3, 16]], c).poly([[x, 16], [x, 17 - a], [x + 3, 17 - a + 3], [x + 3, 16]], tone(c, -1.2)); }, '#b99af5'], [22, 9, p => { p.rect(4, 3, 13, 3, '#efe2cc').rect(4, 5, 13, 1, '#c9b3a8'); for (const [x, y] of [[3, 2], [3, 6], [18, 2], [18, 6]]) p.ell(x, y, 2, 2, '#efe2cc', '#c9b3a8', '#fff8ea'); }]],
        [[26, 14, p => { p.ell(9, 8, 7, 4, '#4f9f5a', '#2f7a4a', '#93d070').poly([[9, 8], [16, 5], [16, 8]], null).ell(19, 10, 5, 3, '#5fb060', '#2f7a4a', '#a5dc80'); p.ell(9, 5, 3, 2.4, '#ff9ac0', '#d9608a', '#fff').ell(9, 4, 1.2, 1.2, '#ffe06a'); }], [22, 18, p => { p.ell(10, 12, 8, 5, '#ffd23c', '#e0982a', '#fff3b0').ell(7, 6, 4.5, 4.5, '#ffd23c', '#e0982a', '#fff3b0').rect(1, 6, 3, 2, '#f08030').set(6, 5, '#2a1530').line([[10, 11], [14, 13], [16, 10]], '#e0982a'); }], [20, 20, p => { for (const [x, a, c] of [[5, 9, '#7ad8f0'], [10, 16, '#c5fff5'], [15, 8, '#a5b0f5']]) p.poly([[x - 3, 18], [x - 3, 19 - a + 3], [x, 19 - a], [x + 3, 19 - a + 3], [x + 3, 18]], c).poly([[x, 18], [x, 19 - a], [x + 3, 19 - a + 3], [x + 3, 18]], tone(c, -1.2)); }, '#9af0ff'], [18, 15, p => { p.poly([[2, 11], [3, 5], [9, 1], [15, 5], [16, 11]], '#f5b3c5'); for (const x of [5, 9, 13]) p.line([[x, 4], [9, 12]], '#d9789a'); p.rect(6, 11, 7, 2, '#f5b3c5'); }]],
        [[22, 22, p => { for (let i = 0; i < 8; i++) { const a = i * .785; p.rect(Math.round(10 + Math.cos(a) * 8) - 1, Math.round(10 + Math.sin(a) * 8) - 1, 4, 4, '#b09fc0'); } p.ell(10.5, 10.5, 7, 7, '#b09fc0', '#7a6b92', '#e0d5ea').ell(10.5, 10.5, 2.6, 2.6, '#3a2036'); }], [24, 16, p => { for (const [x, y, r] of [[6, 10, 5], [13, 7, 6], [18, 11, 4.5]]) orb(p, x, y, r, r * .8, '#5a4a66', .08); p.dots([[9, 7], [14, 4], [16, 10], [5, 10]], '#ff9a4a').rect(11, 9, 3, 1, '#ffd05a'); }, '#ff8a3c'], [18, 24, p => { drum(p, 5, 5, 8, 17, '#c98a4c'); slab(p, 3, 3, 12, 4, '#e8b46a', 1); slab(p, 3, 18, 12, 4, '#b87333', 1); }]],
      ][F];
      for (let n = 0; n < 1100 && used.length < 20; n++) { const D = DECO[n % DECO.length], x = Math.round(rnd(n, F + 70) * w), y = Math.round(26 + rnd(n, F + 90) * (h - 50)); if (!free(x, y, D[0] / 2, D[1]) || used.some(([a, b]) => Math.hypot(a - x, b - y) < 31)) continue; used.push([x, y]); if (D[3]) glow(x, y - D[1] / 2, 19, D[3], .34); if (!(F === 1 && n % 4 < 2)) shadow(x, y, D[0] / 2 - 3); stand(catCache[`bmd${F}${n % DECO.length}`] ??= sculpt(...D.slice(0, 3)), x, y); }
      // Light falls out of every cave, and lamps hang on the walls.
      t.map.forEach((row, r) => row.forEach((n, k) => { if (n && r < LAST) glow(X(r, k, w), Y(r, k), 25, L.light, .2); }));
      glow(w / 2, Y(LAST) + 6, 74, L.light, .3); for (const [rx, ry, k] of [[64, 34, -.9], [61, 32, .6], [54, 28, -.6], [51, 26, .15]]) disc(w / 2, Y(LAST) + 20, rx, tone(L.floor[2], k), ry);   // the ring of the boss
      stand(thing('stairs'), w / 2, START + 2); g.drawImage(vignette(w, h, .55), 0, 0); c.spots = spots.filter((_, i) => i % Math.ceil(spots.length / 60 || 1) === 0);
    }); return made;
  }

  /* ---------- everything that moves ---------- */
  const dot = (x, y, c) => { box(x - 2, y - 1, 5, 4, '#4a2a2a'); box(x - 1, y - 2, 3, 6, '#4a2a2a'); box(x - 1, y - 1, 3, 4, tone(c, -1)); box(x - 1, y - 1, 3, 3, c); box(x - 1, y - 1, 2, 1, '#fffbe0'); };
  function paint(cv, t, can, clock, walk) {
    const g = cv.getContext('2d'), w = cv.width, L = LOOK[t.floor], old = V.g, two = Math.floor(clock * 2.6), still = ground(t, w); V.g = g; g.imageSmoothingEnabled = false; g.drawImage(still, 0, 0);
    still.spots.forEach(([x, y], i) => { const u = (clock * .5 + rnd(i, 7)) % 1; if (t.floor === 1) { if (u < .4) box(x - 2, y, 2 + u * 8, 1, '#e8ffff'); } else if (t.floor === 2) { if (u < .5) { const r = u < .35 ? 1 : 2; disc(x, y - r, r, '#fff0a0'); } } else if (u < .5) { box(x, y - u * 8, 1, 1, '#e8ff9a'); } });
    const live = new Set(), reach = (r, c) => { const k = r + ':' + c; if (live.has(k)) return; live.add(k); t.map[r][c].next.forEach(m => reach(r + 1, m)); }; can.forEach(c => reach(t.row + 1, c));
    const trail = t.way || [], steps = (l, from, to, col) => { for (let i = from; i < l.length - to; i += 7) dot(Math.round(l[i][0]), Math.round(l[i][1]) + 2, col(Math.floor(i / 7))); };
    for (let r = 0; r <= t.row; r++) if (trail[r] != null && (r === 0 || trail[r - 1] != null)) steps(wayTo(r - 1, trail[r - 1] ?? 0, trail[r], w), 20, 17, () => '#f0c8d0');
    for (const c of can) if (!walk || walk.c === c) steps(wayTo(t.row, t.col, c, w), 18, t.row + 1 === LAST ? 6 : 17, n => (n - Math.floor(clock * 6) % 4 + 4) % 4 ? '#ffc93c' : '#fffbe0');
    t.map.forEach((row, r) => row.forEach((n, c) => {
      if (!n || r === LAST) return; const x = X(r, c, w), y = Y(r, c), here = r === t.row && c === t.col, on = r === t.row + 1 && can.includes(c), gone = !here && !live.has(r + ':' + c), hop = on ? [0, 1, 2, 1][Math.floor(clock * 6) % 4] : 0;
      if (on) glow(x, y + 4, 27, '#ffe06a', .5); { const q = plate(n.type, on || here ? 1 : 0); stand(gone ? far(q, '#2a1a3c', .5) : q, x, y + 20); } if (here || walk?.c === c && on && walk.u > .75) return;
      const f = gone ? 0 : (two + r + c) % 2, s = signOf(n.type, n.type === 'event' && !gone ? Math.floor(clock * 5) % 4 : f); stand(gone ? far(s, '#2a1a3c', .55) : s, x, y + 13 - hop);
      if (n.type !== 'event') return; const q = quest(), k = clock * 3 + r * 2 + c; if (gone) return stand(far(q, '#2a1a3c', .55), x, y + 8);
      stand(q, x + Math.round(Math.sin(k) * 1.4), y + 7 - hop - Math.round(Math.abs(Math.sin(k * 1.3)) * 4)); for (let i = 0; i < 3; i++) { const a = clock * 1.8 + i * 2.09 + r, sx = Math.round(x + Math.cos(a) * 18), sy = Math.round(y - 2 + Math.sin(a) * 9), col = ['#ff8ab8', '#8ff0f0', '#fff3a0'][i]; box(sx - 1, sy, 3, 1, col); box(sx, sy - 1, 1, 3, col); }
    }));
    // The boss waits in the dark until Balou is close.
    { const x = X(LAST, 0, w), y = Y(LAST), s = foeSprite(t.boss, two % 2), near = t.row >= LAST - 1, side = Math.min(w / 2 - 12, 74); for (const k of [-1, 1]) { const a = x + k * side, f = Math.floor(clock * 7 + k) % 3; glow(a, y - 6, 26 + f, L.light, .5); box(a - 2, y, 5, 14, '#5a3a3a'); box(a - 2, y, 1, 14, '#a87c5a'); box(a - 4, y - 2, 9, 3, '#c98a4c'); box(a - 3, y - 8 - f, 7, 7 + f, '#ff7a2c'); box(a - 2, y - 7, 5, 6, '#ffc93c'); box(a - 1, y - 5, 3, 4, '#fff8d0'); } shadow(x, y + 38, Math.min(56, s.width / 2)); stand(near ? s : far(s, '#1f1236', .6), x, y + 40); }
    let bx = t.row < 0 ? w / 2 : X(t.row, t.col, w), by = t.row < 0 ? START : Y(t.row, t.col), up = two % 2; if (walk) { const l = wayTo(t.row, t.col, walk.c, w), k = l[Math.min(l.length - 1, Math.floor(walk.u * l.length))]; bx = k[0]; by = k[1]; up = Math.round(Math.abs(Math.sin(walk.u * 12.6)) * 5); }
    shadow(bx, by + 14, 14); put(portrait('balou'), Math.round(bx) - 18, Math.round(by) - 21 - up); V.g = old;
  }
  return { X, Y, H, ground, paint };
})();
