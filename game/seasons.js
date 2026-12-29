// The seasons and the holidays. Everything follows the date, returns every year, and is only for show, so nobody can miss out on anything.
const Year = {
  bday: '',                                                               // Balou's birthday, 'month-day'. The player sets it
  peek: null, party: false,                                                          // for testing: look at another date
  now() { return this.peek ? new Date(this.peek.getTime()) : new Date(); },
  season(d = this.now()) { const m = d.getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; },
  wish(d = this.now()) { const k = this.day(d), n = d.getDate(); return WISH[k] && (k !== 'xmas' || n > 23 && n < 27) ? WISH[k] + ' ' : ''; },
  // Easter Sunday, by the rule of Gauss and Butcher.
  easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1); },
  // Which holiday it is, if any.
  day(d = this.now(), bday = this.bday) {
    const m = d.getMonth() + 1, n = d.getDate(), k = `${m}-${n}`; if (this.peek && this.party) return 'birthday'; if (bday && (k === bday || bday === '2-29' && k === '3-1' && new Date(d.getFullYear(), 1, 29).getMonth() !== 1)) return 'birthday';
    if (k === '12-31' || k === '1-1') return 'newyear'; if (m === 12 || m === 1 && n < 7) return 'xmas'; if (m === 2 && n > 11 && n < 15) return 'hearts'; if (m === 10) return n > 24 ? 'halloween' : 'pumpkins';
    const q = Math.round((new Date(d.getFullYear(), m - 1, n) - this.easter(d.getFullYear())) / 864e5); return q > -8 && q < 2 ? 'easter' : '';
  },
};
// How the day is wished at the start of the game.
const WISH = { birthday: 'Happy birthday, Balou!', newyear: 'Happy New Year!', xmas: 'Merry Christmas!', easter: 'Happy Easter!', halloween: 'Happy Halloween!' };
Object.assign(TIPS, {
  birthday: { felix: ["Happy birthday, Balou! Is the cake for sharing? It is, right?", "Cake! Balloons! Best day EVER!"], mickey: ["Happy birthday, Balou. I saved you the biggest slice. Come here, sit with me.", "He already licked the cake. I looked the other way. It's his day."] },
  newyear: { felix: ["Look at the window at night! The sky goes BOOM!", "New year, same me! Very bouncy!"], mickey: ["A new year. Balou plans to eat more. I believe in him.", "Loud night. If you need me, I'm next to Balou."] },
  xmas: { felix: ["There's a TREE! Inside! Can we climb it?", "Which present is mine? All of them?"], mickey: ["Nobody climbs the tree. I'm looking at you, Balou.", "Snow outside, warm bed inside. Winter is well organised."] },
  hearts: { felix: ["Hearts everywhere! One for you, one for you, one for ME!"], mickey: ["Balou gave me half his dinner once. That is love."] },
  easter: { felix: ["I found an egg! It was in the basket! I'm so good at this!"], mickey: ["The eggs are painted. Not for eating. Balou, put it back."] },
  pumpkins: { felix: ["A pumpkin! It's rounder than Balou after dinner!"], mickey: ["Balou tried to eat the pumpkin. He says it needs fish."] },
  halloween: { felix: ["BOO! Did I scare you? I scared me!"], mickey: ["Spooky faces, warm light. Balou fits right in."] },
});

/* ---------- small things ---------- */
const deco = (id, w, h, fn, line) => catCache['deco-' + id] ??= make(w, h, fn, line);
const gourd = (p, x, y, rx, ry, face) => { p.ell(x, y, rx, ry, '#e8862e', '#b0481f', '#ffb84a'); for (const k of [-.5, 0, .5]) for (let j = -ry + 1; j < ry; j++) p.set(Math.round(x + k * rx * 1.3 * Math.sqrt(1 - (j / ry) ** 2)), y + j, '#c4601f'); p.rect(x - 1, y - ry - 2, 2, 3, '#4f7a35').set(x + 1, y - ry - 2, '#6db24a');
  if (face) { const c = '#ffe97a'; p.poly([[x - rx * .55, y], [x - rx * .3, y - 3], [x - rx * .08, y]], c).poly([[x + rx * .08, y], [x + rx * .3, y - 3], [x + rx * .55, y]], c); for (let i = Math.round(-rx * .6); i <= rx * .6; i++) p.rect(x + i, y + 2 + (Math.abs(i) < rx * .35 ? 1 : 0), 1, i % 3 ? 2 : 1, c); } };
const bunch = (id, bloom, pot = '#5fa8cc') => deco('bunch-' + id, 20, 26, p => { for (const [x, y, k] of [[5, 8, 0], [10, 5, 1], [15, 8, 2], [8, 11, 2], [13, 12, 0]]) { p.line([[10, 19], [x, y + 2]], '#4a8a3a'); bloom(p, x, y, k); } p.poly([[5, 16], [15, 16], [14, 24], [6, 24]], pot).rect(5, 16, 11, 2, tone(pot, 1)); });
const SILL = {
  winter: () => deco('candle', 18, 20, p => { p.rect(5, 15, 9, 3, '#dc9a4e').rect(4, 14, 11, 1, '#ffd98a').rect(7, 6, 5, 8, '#fff6e4').rect(11, 7, 1, 7, '#dcc6b4').rect(9, 4, 1, 2, '#5a2f22').ell(9, 2.6, 1.4, 2.2, '#ffc93c').set(9, 3, '#fff'); for (const x of [3, 15]) leaves(p, x, 16, 3, 2, '#2f7a4a', '#24604a', '#5fae4a'); p.set(4, 14, '#e2483c').set(14, 15, '#e2483c'); }),
  spring: () => bunch('tulip', (p, x, y, k) => { const c = ['#ff7f9f', '#ffd23c', '#c795e4'][k]; p.ell(x, y, 2, 2.6, c).set(x - 2, y - 3, c).set(x, y - 3, c).set(x + 2, y - 3, c); }),
  summer: () => bunch('sun', (p, x, y) => p.ell(x, y, 3, 3, '#ffc93c').ell(x, y, 1.4, 1.4, '#7a4326'), '#d9483b'),
  autumn: () => deco('sillgourd', 24, 16, p => { gourd(p, 8, 9, 6, 5); gourd(p, 18, 11, 4, 3.4); }),
  halloween: () => deco('sillface', 24, 16, p => { gourd(p, 11, 9, 9, 6, 1); }),
};
const NOOK = {
  xmas: () => deco('tree', 44, 62, p => { p.rect(18, 50, 5, 7, '#7a4326').poly([[13, 55], [28, 55], [26, 61], [15, 61]], '#c94a3b'); for (const [y, r] of [[45, 17], [33, 14], [22, 10], [13, 6]]) { p.poly([[20.5, y - 15], [20 + r, y + 6], [21 - r, y + 6]], '#3a8a50'); for (let x = -r + 1; x < r; x++) p.rect(20 + x, y + 5 + Math.abs(x) % 3, 1, 1, '#24604a').set(20 + x, y + 2 - Math.round(Math.abs(x) * .4), x % 3 ? '#5fae5a' : '#2f7a4a'); }
    for (const [x, y, c] of [[14, 24, 0], [24, 20, 1], [19, 31, 2], [28, 34, 0], [11, 37, 1], [21, 42, 0], [30, 47, 2], [9, 48, 2], [17, 50, 1]]) p.ell(x, y, 1.6, 1.6, ['#e2483c', '#ffc93c', '#7cc8e8'][c]).set(x - 1, y - 1, '#fff'); spike(p, 20.5, 4, 4.5, '#ffd23c');
    p.rect(28, 51, 12, 10, '#5b6fa8').rect(33, 51, 2, 10, '#ffd23c').rect(28, 54, 12, 2, '#ffd23c').ell(32, 50, 1.6, 1.2, '#ffd23c').ell(36, 50, 1.6, 1.2, '#ffd23c').rect(2, 53, 11, 8, '#ff8fb0').rect(7, 53, 2, 8, '#fff6e4').ell(6, 52, 1.6, 1.2, '#fff6e4').ell(10, 52, 1.6, 1.2, '#fff6e4'); }),
  birthday: () => deco('cake', 44, 58, p => { for (const [x, y, c] of [[8, 9, '#ff7f9f'], [35, 7, '#5fb4e0'], [22, 6, '#ffd23c']]) { p.line([[x, y + 7], [22, 40]], '#fff6e4'); p.ell(x, y, 5.5, 6.5, c).rect(x - 1, y + 7, 3, 1, tone(c, -1)).rect(x - 3, y - 4, 2, 2, '#fff'); }
    p.ell(22, 54, 20, 3, '#cfeaf2', '#8fc8dc', '#fff').rect(7, 40, 30, 13, '#fff1d6').rect(7, 46, 30, 2, '#ff8fb0').rect(12, 30, 20, 10, '#ffb3c8').rect(12, 30, 20, 3, '#fff6f2').rect(7, 40, 30, 3, '#ff8fb0'); for (let x = 7; x < 37; x += 5) p.ell(x + 2, 43, 1.6, 2, '#ff8fb0'); for (let x = 12; x < 32; x += 5) p.ell(x + 2, 33, 1.6, 2, '#fff6f2'); fishShape(p, 21, 50, '#5fa8cc', '#2f6f9c', '#bfe6f0'); for (const x of [16, 22, 28]) p.rect(x, 24, 2, 6, x === 22 ? '#ffd23c' : '#7cc8e8').rect(x, 21, 2, 2, '#ffc93c').set(x, 20, '#fff3c4'); }),
  easter: () => deco('eggs', 36, 34, p => { p.line([[5, 20], [9, 6], [18, 2], [27, 6], [31, 20]], '#b87333', 2); [[11, 17, '#ff8fb0', '#fff'], [18, 15, '#7cc8e8', '#ffd23c'], [25, 17, '#ffd23c', '#ff7f9f'], [15, 20, '#a8e6a3', '#fff'], [22, 20, '#c79af0', '#ffd23c']].forEach(([x, y, c, d]) => { p.ell(x, y, 3.8, 5, c).rect(x - 3, y - 1, 7, 1, d); for (const i of [-2, 0, 2]) p.set(x + i, y + 1, d); }); p.poly([[3, 20], [33, 20], [29, 32], [7, 32]], '#c98a4a').tex('#c98a4a', 'weave').rect(3, 19, 31, 3, '#e8b26a'); for (let x = 4; x < 33; x += 2) p.set(x, 18, '#6db24a').set(x + 1, 19, '#4fa04a'); }),
  hearts: () => deco('chocs', 34, 26, p => { const c = '#d9486b'; p.ell(11, 10, 7.5, 7.5, c, '#96304a', '#ff9fb5').ell(22, 10, 7.5, 7.5, c, '#96304a', '#ff9fb5').poly([[4, 13], [29, 13], [17, 25]], c).rect(4, 11, 26, 3, '#fff1c4').ell(13, 9, 3, 2, '#ffd98a').ell(20, 9, 3, 2, '#ffd98a').rect(16, 8, 2, 4, '#e8a53a'); }),
  pumpkins: () => deco('patch', 42, 28, p => { gourd(p, 15, 16, 13, 9); gourd(p, 33, 20, 7, 5.5); }),
  halloween: () => deco('lanterns', 42, 28, p => { gourd(p, 15, 16, 13, 9, 1); gourd(p, 33, 20, 7, 5.5, 1); }),
};
NOOK.newyear = NOOK.xmas;
const FLAG = { birthday: ['#ff7f9f', '#ffd23c', '#7cc8e8', '#a8e6a3'], newyear: ['#ffd23c', '#fff6e4', '#7cc8e8'], hearts: ['#ff7f9f', '#d9486b'], halloween: ['#e8862e', '#5a3a78'], easter: ['#ff8fb0', '#a8e6a3', '#ffd23c', '#c79af0'] };
const nook = () => { const f = floorY(); return [V.w - 24, Math.round(f + Math.max(42, (V.bot - f) * .5))]; };
// Paper flags or hearts on a string, from the window to the right.
function drawFlags(day, wx, wy) {
  const cols = FLAG[day], x0 = wx + 75, n = V.w - x0, y0 = Math.max(V.top + 3, wy - 12); if (!cols) return;
  const at = x => y0 + Math.round(Math.sin((x % 44) / 44 * Math.PI) * 6); for (let x = 0; x < n; x++) box(x0 + x, at(x), 1, 1, '#fff1d6');
  for (let x = 4, i = 0; x < n - 6; x += 11, i++) { const c = cols[i % cols.length], X = x0 + x, y = at(x + 3) + 1; if (day === 'hearts') { box(X, y, 3, 1, c); box(X + 4, y, 3, 1, c); for (let j = 0; j < 5; j++) box(X - (j < 2 ? 0 : j - 2) * -1, y + 1 + j, 7 - (j < 2 ? 0 : j - 2) * 2, 1, c); box(X + 1, y + 1, 1, 1, tone(c, 2)); } else for (let j = 0; j < 7; j++) box(X + Math.floor(j / 2), y + j, 7 - Math.floor(j / 2) * 2, 1, j ? c : tone(c, 1.5)); }
}
// Snow that lies on the outside of the window.
function drawFrost(wx, wy) {
  const lie = (x, y, w, h, s) => { for (let i = 0; i < w; i++) { const q = Math.round(h * (.55 + .45 * Math.sin((i + s) / 3.3) * Math.sin((i + s) / 7)) + (i < 2 || i > w - 3 ? -1 : 0)); if (q > 0) { box(x + i, y - q, 1, q, '#f4faff'); box(x + i, y - 1, 1, 1, '#c3d6e6'); } } };
  lie(wx + 2, wy + 52, 26, 5, 2); lie(wx + 31, wy + 52, 27, 5, 9); lie(wx + 2, wy + 25, 26, 2.6, 4); lie(wx + 31, wy + 25, 27, 2.6, 1);
  for (const [x, y, a, b] of [[wx + 5, wy + 2, 1, 1], [wx + 55, wy + 2, -1, 1]]) for (let i = 0; i < 8; i++) for (let j = 0; j < 8 - i; j++) if (bayer(i, j) > (i + j) / 9) box(x + i * a, y + j * b, 1, 1, '#ffffffb0');
}
// What stands in the room today: on the windowsill, on the wall and in the free corner on the right. wx, wy: the window.
function drawFeast(t, wx, wy, date) {
  const day = Year.day(date), s = Year.season(date); drawFlags(day, wx, wy);
  const sill = SILL[day === 'halloween' ? day : s](); stand(sill, wx + 43, wy + 55);
}
function drawNook(t, date) {
  const day = Year.day(date); if (!NOOK[day]) return; const p = NOOK[day](), [x, y] = nook(); shadow(x, y - 1, p.width / 2 - 2); stand(p, x, y);
}
// Only the burning part of a carved pumpkin.
const faces = (s, id) => layer(['faces', id], s.width, s.height, () => { put(s, 0, 0); const d = V.g.getImageData(0, 0, s.width, s.height), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i] < 250 || a[i + 1] < 215 || a[i + 2] > 170) a[i + 3] = 0; V.g.putImageData(d, 0, 0); });
// Lights of the season, on top of the dark of the evening.
function drawFeastLight(t, wx, wy, date) {
  const day = Year.day(date), [x, y] = nook(), p = NOOK[day]?.(); if (Year.season(date) === 'winter') glow(wx + 43, wy + 38, 15 + Math.floor(t * 5) % 2, '#ffc46a', .5);
  if (day === 'xmas' || day === 'newyear') { const b = y - p.height, l = x - p.width / 2; [[14, 28], [26, 25], [20, 37], [12, 42], [27, 40], [24, 52]].forEach(([a, c], i) => { if (Math.floor(t * 1.5 + i) % 3) { box(l + a, b + c, 1, 1, '#fff'); glow(l + a, b + c, 5, ['#ffe08a', '#ff9f8a', '#a8e0ff'][i % 3], .6); } }); }
  if (day === 'birthday') glow(x, y - 36, 15 + Math.floor(t * 5) % 2, '#ffd27a', .45); if (day === 'halloween') { put(faces(NOOK.halloween(), 'nook'), x - 21, y - 28); put(faces(SILL.halloween(), 'sill'), wx + 31, wy + 39); glow(wx + 42, wy + 48, 15, '#ffb04a', .4); glow(x - 6, y - 11, 19 + Math.floor(t * 4) % 2, '#ffb04a', .5); glow(x + 12, y - 8, 11, '#ffb04a', .4); }
}
// Outside the window: falling leaves or petals, and fireworks around New Year. Only inside the glass.
function drawOutside(t, wx, wy, date) {
  const s = Year.season(date), day = Year.day(date), h = date.getHours(), g = V.g; g.save(); g.beginPath(); g.rect(wx + 4, wy + 2, 24, 23); g.rect(wx + 31, wy + 2, 25, 23); g.rect(wx + 4, wy + 28, 24, 24); g.rect(wx + 31, wy + 28, 25, 24); g.clip();
  const boom = day === 'newyear' && (h >= 18 || h < 6); if (s === 'winter' && !boom) for (let i = 0; i < 24; i++) box(wx + 3 + (i * 23 + Math.sin(t + i) * 2) % 54, wy + 2 + (i * 17 + t * (6 + i % 3 * 2)) % 50, 1 + (i % 4 === 0), 1 + (i % 4 === 0), '#fff');
  if (s === 'autumn' || s === 'spring') for (let i = 0; i < 9; i++) { const c = s === 'spring' ? ['#ffc4d6', '#ff9fc0', '#fff'] : ['#e8862e', '#d9563b', '#ffc04a']; box(wx + 3 + ((i * 23 + Math.sin(t * 1.4 + i) * 6 + t * 3) % 54 + 54) % 54, wy + 2 + (i * 19 + t * (7 + i % 3 * 3)) % 50, 2, 1, c[i % 3]); }
  if (boom) for (let i = 0; i < 3; i++) { const n = Math.floor(t / 2.4 + i * .37), u = (t / 2.4 + i * .37) % 1, x = wx + 10 + rnd(n, i) * 42, y = wy + 8 + rnd(n, i + 5) * 18, c = ['#ff7f9f', '#ffd23c', '#7cc8e8', '#a8e6a3', '#c79af0'][Math.floor(rnd(n, i + 9) * 5)]; if (u < .3) box(x, y + (1 - u / .3) * 34, 1, 3, '#fff3c4'); else if (u < .85) { const r = (u - .3) * 26; if (u < .45) glow(x, y, 16, c, .5); for (let k = 0; k < 14; k++) { const a = k * .449, q = k % 2 ? r : r * .6; box(x + Math.cos(a) * q, y + Math.sin(a) * q + (u - .3) ** 2 * 14, u < .6 ? 2 : 1, u < .6 ? 2 : 1, u > .65 && k % 3 ? '#fff' : c); } } }
  g.restore();
}

/* ---------- the neighbourhood ---------- */
const LAND = {   // grass light, dark and in between, tufts, flowers
  spring: ['#92cc57', '#6fb24a', '#80c050', '#5f9f42', '#b0dc6a', ['#fff', '#ffd23c', '#ff8fb0', '#c79af0']], summer: ['#92cc57', '#6fb24a', '#80c050', '#5f9f42', '#b0dc6a', ['#fff', '#ffd23c', '#ff8fb0', '#c79af0']],
  autumn: ['#c4bd55', '#94a548', '#a9b04e', '#7f8c3c', '#dccf6e', ['#e8862e', '#d9563b', '#ffc04a', '#e8862e']], winter: ['#f4f9fd', '#d3e2ef', '#e4eef7', '#b9cfe2', '#ffffff', ['#fff', '#fff', '#c3d8ea', '#fff']],
};
// The same picture with snow on everything that points up.
const snowy = (s, id, n = 3) => layer(['snowy', id, n], s.width, s.height, c => {
  put(s, 0, 0); const d = V.g.getImageData(0, 0, s.width, s.height).data, on = (x, y) => y >= 0 && d[(y * s.width + x) * 4 + 3] > 200;
  for (let x = 0; x < s.width; x++) for (let y = 0; y < s.height * .8; y++) if (on(x, y)) { const q = n + Math.round(rnd(x >> 1, y >> 3) * 2 - .6); for (let j = 0; j < q && on(x, y + j); j++) box(x, y + j, 1, 1, j === q - 1 ? '#c9dcec' : '#fbfdff'); break; }
});
