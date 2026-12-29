// Draws the three places on the canvas: home, the neighbourhood and the dungeon.

/* ---------- home ---------- */
const floorY = () => Math.round(V.top + (V.bot - V.top) * .5);
const spot = () => { const f = floorY(), c = Math.round(V.w / 2), low = V.bot - f; return { f, c, bed: [c - 54, f + 20], front: [c, V.bot - 8], bowl: [c + 58, V.bot - 6], rug: [c, f + low * .6], y0: f + low * .5, y1: V.bot - 8 }; };
const partOfDay = h => h < 6 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk';
const VIEW = { night: ['#141a4a', '#27346f', '#4a5a9c'], dawn: ['#f08f8a', '#ffc08f', '#ffe9b0'], day: ['#4fa3dc', '#8fd0f0', '#dff4f2'], dusk: ['#5a4a94', '#d06a86', '#ffb37a'] };
// A little shelf with books, a jar and a trailing plant.
const shelfSprite = () => catCache.wallshelf ??= make(64, 34, p => {
  p.rect(2, 22, 60, 4, '#b87333').rect(2, 22, 60, 1, '#e8b26a').rect(8, 26, 3, 5, '#8a4f2a').rect(53, 26, 3, 5, '#8a4f2a'); let x = 5; for (const [w, h, c] of [[4, 14, '#c94a3b'], [3, 12, '#e8a53a'], [5, 15, '#3f7a6e'], [3, 13, '#7a5aa8'], [4, 11, '#d98a5e']]) { p.rect(x, 22 - h, w, h, c).rect(x, 22 - h + 2, w, 1, tone(c, 2)).rect(x + w - 1, 22 - h, 1, h, tone(c, -1)); x += w; }
  p.poly([[26, 12], [32, 21], [27, 21]], '#5b6fa8'); p.ell(39, 16, 5, 5.5, '#c3ecf6', '#8fc8dc', '#fff').rect(36, 8, 7, 3, '#dc9a4e').ell(39, 18, 3.4, 2.6, '#a8623a');
});
const lampSprite = () => catCache.lamp ??= make(34, 22, p => p.rect(16, 0, 2, 5, '#8a4f2a').poly([[11, 4], [22, 4], [32, 16], [1, 16]], '#d9693b').line([[9, 6], [3, 14]], '#f7a27a', 2).rect(1, 15, 32, 2, '#ffd98a').ell(16.5, 18, 4, 2.6, '#fff3c4'));
// What Balou has been up to in his room. Nothing of it is saved, and most of it mends itself after a while. A broken pot stays until the game starts again.
const room = { dip: 0, shake: 0, bites: 0, tilt: 0, marks: 0, bird: 0, toy: null, pot: 'shelf', bits: [] };
const roomyWall = () => floorY() - 129 > V.top;                                    // is there space for the shelf above the window
const potSpot = () => { const { f, c } = spot(); return roomyWall() ? [c - 32, f - 107] : [c - 20, f - 28]; };
const toyHome = () => [spot().c - 60, V.bot - 11];
function drawTilted(s, x, y, n) { for (let i = 0; i < s.width; i++) V.g.drawImage(s, i, 0, 1, s.height, Math.round(x - s.width / 2) + i, Math.round(y - s.height + (i / s.width - .5) * n), 1, s.height); }
function drawHome(d, t, bowl, date = Year.now()) {
  const { f, c, bed, rug } = spot(), g = V.g, day = partOfDay(date.getHours()), season = Year.season(date), winter = season === 'winter', wx = c - 82, wy = f - 83, roomy = wy - 46 > V.top, dark = day === 'night' || day === 'dusk';
  g.drawImage(layer(['home', V.w, V.h, f, d.wall, day, season], V.w, V.h, () => {
    const wall = itemSprite(d.wall); for (let y = f - 16; y > -16; y -= 16) for (let x = c % 16 - 16; x < V.w; x += 16) V.g.drawImage(wall, x, y);
    for (let y = 0; y < f; y++) for (let x = 0; x < V.w; x++) { const s = Math.max(0, .62 - y / f) * 1.1 + Math.max(0, Math.abs(x / V.w - .5) - .3) * 1.6; if (s > bayer(x, y)) box(x, y, 1, 1, '#24123f2e'); }
    // the window: sky, hills, trees, a wooden frame and curtains
    box(wx - 2, wy - 2, 64, 58, '#5a2f22'); sky(wx + 2, wy + 2, 56, 34, VIEW[day], 3);
    if (day === 'night') { disc(wx + 45, wy + 11, 5, '#fff3c4'); disc(wx + 43, wy + 10, 4, '#27346f'); for (let i = 0; i < 16; i++) box(wx + 3 + rnd(i) * 54, wy + 3 + rnd(i, 2) * 24, 1, 1, i % 3 ? '#fff' : '#ffe08a'); } else { glow(wx + 44, wy + 12, 16, '#fff0a8', .6); disc(wx + 44, wy + 12, 4, '#fff6cf'); for (const [x, y] of [[8, 10], [28, 17]]) { box(wx + x, wy + y, 13, 3, '#ffffffc0'); box(wx + x + 3, wy + y - 2, 7, 2, '#ffffffc0'); } }
    const shade = k => dark ? mix(k, '#27346f', day === 'night' ? .55 : .3) : k, far = shade({ winter: '#c3d6e6', autumn: '#c9b46a' }[season] || '#8fbf7a'), near = shade({ winter: '#eef6fb', autumn: '#a3a34a' }[season] || '#5fa84a'), leaf = { autumn: ['#c9602e', '#e8923a'], spring: ['#e07fa0', '#ffb3cc'] }[season] || ['#2f6a4a', '#458a55'];
    for (let x = 0; x < 56; x++) { const a = Math.round(29 + Math.sin(x / 7 + 1) * 3), b = Math.round(38 + Math.sin(x / 10) * 3); box(wx + 2 + x, wy + 2 + a, 1, 51 - a, far); box(wx + 2 + x, wy + 2 + b, 1, 51 - b, near); box(wx + 2 + x, wy + 2 + b, 1, 1, tone(near, 1)); }
    for (const [x, y, n] of [[8, 25, 14], [17, 28, 11], [47, 27, 12]]) { box(wx + x, wy + y + n, 2, 3, shade('#7a4326')); for (let i = 0; i < n; i++) { const w = (i % 5) + Math.floor(i / 2); box(wx + x - w / 2, wy + y + i, w + 1, 1, shade(i % 5 === 0 && winter ? '#fff' : i % 5 > 2 ? leaf[0] : leaf[1])); } }
    if (!winter) for (let i = 0; i < 12; i++) box(wx + 3 + rnd(i, 5) * 54, wy + 45 + rnd(i, 6) * 7, 1, 1, ['#ff8fa3', '#ffd23c', '#fff'][i % 3]);
    if (winter) drawFrost(wx, wy);
    const F = '#c98a4a', L = '#efc080', D = '#8a4f2a'; for (const [x, y, w, h] of [[wx - 1, wy - 1, 62, 3], [wx - 1, wy + 52, 62, 3], [wx - 1, wy - 1, 3, 56], [wx + 58, wy - 1, 3, 56], [wx + 28, wy + 2, 3, 50], [wx + 2, wy + 25, 56, 3]]) { box(x, y, w, h, F); box(x, y, w, 1, L); if (h > w) { box(x, y, 1, h, L); box(x + w - 1, y, 1, h, D); } else box(x, y + h - 1, w, 1, D); }
    box(wx - 7, wy + 54, 74, 5, '#5a2f22'); box(wx - 6, wy + 54, 72, 4, F); box(wx - 6, wy + 54, 72, 1, L);
    for (const [x, s] of [[wx - 9, 1], [wx + 57, -1]]) for (let j = 0; j < 58; j++) { const pull = Math.round(Math.sin(Math.min(1, j / 38) * Math.PI) * 2 + (j > 38 ? 1 : 0)), w = 13 - pull, X = s > 0 ? x : x + pull; box(X - 1, wy - 5 + j, w + 2, 1, '#7a3418'); for (let i = 0; i < w; i++) { const k = (i + (s > 0 ? 0 : pull)) % 5; box(X + i, wy - 5 + j, 1, 1, j === 38 || j === 39 ? '#fff1c4' : tone('#e8873a', k === 0 ? 1 : k === 1 ? .4 : k === 4 ? -1.2 : k === 3 ? -.5 : 0)); } }
    box(wx - 12, wy - 10, 84, 4, '#5a2f22'); box(wx - 11, wy - 10, 82, 3, '#a5622f'); box(wx - 11, wy - 10, 82, 1, '#dc9a4e'); for (const x of [wx - 14, wx + 70]) disc(x + 1, wy - 8, 2, '#ffc93c'); for (let x = 0; x < 80; x++) { const k = x % 10, y = Math.round(Math.sin(k / 10 * Math.PI) * 3); box(wx - 10 + x, wy - 6, 1, 5 + y, tone('#e8873a', k === 0 ? -1.2 : k < 4 ? .6 : k > 7 ? -.6 : 0)); box(wx - 10 + x, wy - 2 + y, 1, 1, '#fff1c4'); }
    if (roomy) { shadow(wx + 33, wy - 17, 26); put(shelfSprite(), wx - 2, wy - 46); }
    // wooden panels along the wall
    const p0 = f - 17; box(0, p0, V.w, 17, '#a5622f'); for (let x = c % 12 - 12; x < V.w; x += 12) { box(x, p0 + 3, 1, 11, '#6b3a20'); box(x + 1, p0 + 3, 1, 11, '#c98a4a'); for (let j = 0; j < 3; j++) box(x + 3 + rnd(x, j) * 7, p0 + 4 + rnd(x, j + 4) * 6, 1, 3, '#8f5228'); }
    box(0, p0 - 1, V.w, 1, '#5a2f22'); box(0, p0, V.w, 3, '#c98a4a'); box(0, p0, V.w, 1, '#efc080'); box(0, f - 4, V.w, 4, '#b87333'); box(0, f - 4, V.w, 1, '#dc9a4e'); box(0, f - 1, V.w, 1, '#5a2f22');
    // floor boards, each a little different
    for (let y = f, i = 0; y < V.h; y += 13, i++) for (let x = -(i % 3) * 26 - 10, n = 0; x < V.w; n++) { const w = 54 + Math.floor(rnd(i, n) * 26), k = tone('#cd8a4a', (rnd(i, n + 9) - .5) * 1.1); box(x, y, w, 13, k); box(x, y, w, 1, tone(k, .8)); box(x, y + 12, w, 1, tone(k, -1.7)); box(x + w - 1, y, 1, 13, tone(k, -1.7)); box(x + 2, y + 3, 1, 1, tone(k, -2)); box(x + w - 4, y + 9, 1, 1, tone(k, -2));
      for (let j = 0; j < 7; j++) box(x + 5 + rnd(j, i * 9 + n) * (w - 20), y + 2 + rnd(j + 20, i * 9 + n) * 9, 4 + rnd(j + 40, i) * 9, 1, tone(k, j % 3 ? -.5 : .5)); if (rnd(i, n + 50) > .7) { const q = x + w / 2; box(q, y + 5, 4, 1, tone(k, -1.3)); box(q - 1, y + 6, 6, 1, tone(k, -1.3)); box(q, y + 7, 4, 1, tone(k, -1.3)); box(q + 1, y + 6, 2, 1, tone(k, -2)); } x += w; }
    box(0, f, V.w, 2, '#24123f66'); box(0, f + 2, V.w, 3, '#24123f2a');
  }), 0, 0);
  drawOutside(t, wx, wy, date); drawFeast(t, wx, wy, date);
  if (d.art === 'lights') for (let i = 0; i < Math.ceil(V.w / 46); i++) { put(itemSprite('lights'), i * 46, V.top + 2); if (Math.floor(t * 1.5 + i) % 2) glow(i * 46 + 18, V.top + 16, 12, '#ffe08a', .4); }
  else if (d.art) { const a = itemSprite(d.art), ax = c + 34, ay = f - 26; box(ax - a.width / 2 + 2, ay - a.height + 4, a.width - 2, a.height - 2, d.art === 'clock' || d.art === 'moonlamp' ? '#0000' : '#24123f30'); drawTilted(a, ax, ay, room.tilt); if (d.art === 'moonlamp') glow(ax, ay - 21, 34, '#fff0b0', .3); }
  drawTrinkets(d, t);
  if (roomy && d.art !== 'lights') { const lx = c + 52, ly = V.top + 4; box(lx, 0, 1, ly, '#5a2f22'); put(lampSprite(), lx - 16, ly); }
  if (room.bird) { const u = room.bird, x = u < 1 ? wx - 4 + u * 20 : u > 5 ? wx + 16 - (u - 5) * 24 : wx + 16 + Math.floor(u * 1.4) % 3 * 2, y = wy + 50 - (u < 1 ? (1 - u) * 26 : u > 5 ? (u - 5) * 30 : Math.floor(u * 3) % 4 === 0 ? 2 : 0); if (x > wx - 2 && y > wy + 14) stand(birdSprite(u < 1 || u > 5 ? Math.floor(t * 10) % 2 : 0), x, y); }
  if (!d.corner && room.marks) for (let i = 0; i < 4; i++) for (let j = 0; j < Math.min(15, room.marks * 5); j++) { box(c + 58 + i * 4 - j * .3, f - 42 + j + i % 2 * 2, 2, 1, '#fff1d6'); box(c + 60 + i * 4 - j * .3, f - 42 + j + i % 2 * 2, 1, 1, '#24123f80'); }
  if (room.pot === 'shelf') { const [x, y] = potSpot(); stand(shelfPot(), x + (room.shove || 0), y); }
  if (d.plant) { shadow(c + 6, f + 7, 13); stand(bitten(d.plant, room.bites), c + 6 + (room.shake > 0 ? Math.round(Math.sin(t * 40)) : 0), f + 9); }
  if (d.corner) { shadow(c + 58, f + 14, 28); stand(itemSprite(d.corner), c + 58, f + 16); }
  const r = itemSprite(d.rug); box(rug[0] - r.width / 2 + 8, rug[1] + r.height / 2 - 3, r.width - 16, 3, '#24123f30'); put(r, rug[0] - r.width / 2, rug[1] - r.height / 2);
  shadow(bed[0], bed[1] + 7, 34); stand(itemSprite(d.bed), bed[0], bed[1] + 9 + room.dip);
  drawNook(t, date);
  if (room.toy) { const s = itemSprite(d.toy); shadow(room.toy[0], room.toy[1], s.width / 2 - 2); stand(s, room.toy[0], room.toy[1] + 1 - (room.toy[2] || 0)); }
  if (room.pot === 'broken') stand(brokenPot(), ...room.mess);
  // light: sun through the window, or the lamp in the evening
  if (dark) { box(0, 0, V.w, V.h, day === 'night' ? '#1b145238' : '#5a1f4a1c'); if (roomy) { glow(c + 52, V.top + 24, 92, '#ffc46a', .3); glow(c + 52, V.top + 23, 16, '#fff0b8', .6); } glow(rug[0], rug[1], 100, '#ffb35a', .2); }
  else { const col = day === 'dawn' ? '#ffd9a02e' : '#fff3c02c'; for (const [a, b] of [[4, 26], [32, 56]]) for (let y = f; y < Math.min(V.h, f + 72); y++) { const x = wx + a + (y - f) * .62 + 12; box(x, y, b - a, 1, col); } for (let i = 0; i < 12; i++) { const k = (t * 3 + i * 31) % 90; box(wx + 20 + i * 9 % 60 + k * .3, f - 30 + k, 1, 1, '#fff6cf90'); } }
  drawFeastLight(t, wx, wy, date);
  if (['tower', 'castle', 'cloudbed', 'golden'].some(k => Object.values(d).includes(k))) for (let i = 0; i < 6; i++) if (Math.floor(t * 2 + i * 1.7) % 5 === 0) { const x = c + 34 + i * 17 % 50, y = f - 60 + i * 23 % 60; box(x, y - 1, 1, 3, '#fff6b8'); box(x - 1, y, 3, 1, '#fff6b8'); }
  g.drawImage(vignette(V.w, V.h, .8), 0, 0);
}
// How Balou lies in each bed: how many pixels higher than the floor, and from which row of the picture the bed is drawn in front of him.
const LIE = { cushion: [3], box: [13, 11], basket: [12, 13], laundry: [22, 10], hammock: [7, 24], royal: [6, 39], ship: [19, 34], cloudbed: [8] };
const lie = id => LIE[id] || [0];
function drawBedFront(id) {
  const from = lie(id)[1], s = itemSprite(id), [x, y] = spot().bed; if (!from) return;
  const top = Math.round(y + 9 - s.height + room.dip); V.g.drawImage(s, 0, from, s.width, s.height - from, Math.round(x - s.width / 2), top + from, s.width, s.height - from);
}
const bowlSprite = () => catCache.bowl ??= make(34, 13, p => { p.poly([[4, 3], [29, 3], [32, 11], [1, 11]], '#d9483b').rect(1, 9, 32, 2, '#a8323f').rect(3, 2, 28, 2, '#f0805f').rect(5, 3, 24, 1, '#7a2430'); p.ell(15, 7, 3.5, 1.6, '#fff6e4').poly([[18, 7], [21, 5], [21, 9]], '#fff6e4').set(13, 7, '#7a2430'); });
function drawBowl(bowl) { let [x, y] = spot().bowl; x += room.nudge || 0; shadow(x, y + 1, 17); if (bowl) stand(itemSprite(bowl), x, y - 6); stand(bowlSprite(), x, y + 1); }

/* ---------- the neighbourhood ---------- */
const placeXY = id => [Math.round(PLACES[id].x * V.w), Math.round(V.top + 4 + PLACES[id].y * (V.bot - V.top - 8))];
const bushSprite = i => catCache['bush' + i] ??= make(24, 18, p => { leaves(p, 12, 10, 9, 6, '#4fa04a', '#2f7a4a', '#a8d65a'); if (i) for (const [x, y] of [[7, 8], [13, 6], [17, 11], [10, 12]]) p.ell(x, y, 1, 1, ['#ff8fa3', '#ffd23c', '#c795e4'][i - 1]); });
const treeSprite = (i, big) => catCache['tree' + i + big] ??= (([c, d, l]) => make(big ? 54 : 34, big ? 74 : 44, p => {
  if (!big) { p.rect(15, 28, 5, 14, '#8a4f2a').rect(15, 28, 1, 14, '#c98a4a').rect(19, 28, 1, 14, '#5a2f22'); leaves(p, 17, 17, 14, 14, c, d, l); return; }
  p.poly([[23, 44], [31, 44], [32, 66], [36, 72], [18, 72], [22, 66]], '#8a4f2a').tex('#8a4f2a', 'trunk', 1.4).line([[26, 50], [15, 40]], '#8a4f2a', 3).line([[29, 48], [39, 38]], '#7a4326', 3); leaves(p, 14, 32, 12, 11, c, d, l); leaves(p, 40, 32, 12, 11, c, d, l); leaves(p, 27, 19, 18, 16, c, d, l); leaves(p, 27, 36, 14, 9, c, d, l);
}))([['#4fa04a', '#2f7a4a', '#a8d65a'], ['#e8862e', '#b0481f', '#ffc04a'], ['#d9563b', '#96303a', '#f79a5a'], ['#e0b03a', '#a8702a', '#ffe58a'], ['#5fae7a', '#357a62', '#b4e09a']][i]);
const lampPost = () => catCache.lamppost ??= make(14, 44, p => p.rect(6, 12, 2, 30, '#574a70').rect(6, 12, 1, 30, '#8a7fa6').rect(4, 40, 6, 3, '#574a70').rect(3, 3, 8, 9, '#ffe9a0').rect(4, 4, 2, 7, '#fff8dc').rect(2, 1, 10, 3, '#574a70').rect(3, 11, 8, 2, '#574a70').rect(6, 0, 2, 2, '#574a70'));
// Balou's own house, as wide as the map: the house in the middle, his garden on both sides.
const homeFront = () => catCache.homefront ??= make(168, 70, p => {
  leaves(p, 20, 38, 17, 15, '#4fa04a', '#2f7a4a', '#a8d65a'); leaves(p, 148, 38, 17, 15, '#4fa04a', '#2f7a4a', '#a8d65a'); for (const [x, y] of [[12, 34], [22, 30], [27, 41], [142, 32], [152, 38], [158, 30]]) p.ell(x, y, 2, 2, '#e2483c').set(x - 1, y - 1, '#ffb0a0');
  p.rect(100, 4, 9, 16, '#a86a5a').rect(100, 4, 2, 16, '#c98a76').rect(98, 2, 13, 3, '#7d4540');
  for (const [x, w] of [[36, 30], [102, 30]]) { p.rect(x, 36, w, 26, '#f3d9a4').rect(x, 58, w, 4, '#9087a0'); roofOn(p, [[x - 4, 38], [x + 3, 25], [x + w - 3, 25], [x + w + 3, 38]], '#c9563a'); win(p, x + 9, 44, 11, 9); flowers(p, x + 7, 55, 15); }
  p.rect(58, 28, 52, 34, '#ffe9bd').rect(104, 28, 6, 34, '#e6c08c').rect(58, 58, 52, 4, '#9087a0').rect(58, 58, 52, 1, '#b4abc2'); for (const x of [58, 73, 93, 108]) p.rect(x, 28, 2, 30, '#a5622f');
  roofOn(p, [[51, 31], [68, 9], [100, 9], [117, 31]], '#d9483b'); p.rect(51, 31, 67, 2, '#8a3030').rect(66, 8, 36, 2, '#f0805f'); p.poly([[70, 30], [84, 13], [98, 30]], '#ffe9bd').line([[69, 31], [84, 12], [99, 31]], '#a5622f', 2).ell(84, 23, 4, 4, '#8a4f2a').ell(84, 23, 3, 3, '#ffe08a').rect(84, 20, 1, 7, '#8a4f2a').rect(81, 23, 7, 1, '#8a4f2a');
  p.rect(76, 37, 16, 25, '#6b3a20').rect(77, 38, 14, 24, '#a5622f').rect(77, 38, 3, 24, '#c98a4a').rect(88, 49, 2, 2, '#ffd23c').rect(80, 54, 8, 7, '#5a2f22').rect(72, 62, 24, 3, '#b4abc2'); win(p, 62, 40, 9, 9); win(p, 97, 40, 9, 9); flowers(p, 61, 51, 12); flowers(p, 96, 51, 11);
  for (let x = 2; x < 166; x += 6) if (x < 68 || x > 96) p.rect(x, 54, 4, 13, '#fff6e4').rect(x + 1, 53, 2, 1, '#fff6e4').rect(x + 3, 55, 1, 12, '#d9c3b0'); p.rect(1, 58, 70, 2, '#e8d5bd').rect(98, 58, 69, 2, '#e8d5bd'); flowers(p, 2, 67, 68); flowers(p, 98, 67, 68);
});
// open: how many places Balou may fly to. The others are pale, with a lock.
function drawTown(t, hot, open = ORDER.length, date = Year.now()) {
  const shut = id => ORDER.indexOf(id) >= open, season = Year.season(date);
  const mid = Math.round(V.w / 2), day = partOfDay(date.getHours()), dark = day === 'night' || day === 'dusk', list = Object.keys(PLACES).map(id => [id, ...placeXY(id)]);
  V.g.drawImage(layer(['town', V.w, V.h, V.top, V.bot, open, season], V.w, V.h, () => {
    const [g1, g2, g3, t1, t2, blooms] = LAND[season], snow = season === 'winter', cap = (s, id, n) => snow ? snowy(s, id, n) : s;
    for (let y = 0; y < V.h; y += 1) for (let x = 0; x < V.w; x++) { const n = Math.sin(x / 19 + y / 31) + Math.sin(y / 17 - x / 41 + 2), q = bayer(x, y) - .5; box(x, y, 1, 1, n + q * .7 > .9 ? g1 : n + q * .7 < -.9 ? g2 : g3); }
    for (let i = 0; i < V.w * V.h / 70; i++) { const x = Math.floor(rnd(i) * V.w), y = Math.floor(rnd(i, 3) * V.h), k = i % 3 ? t1 : t2; box(x, y, 1, 2, k); box(x + 2, y, 1, 2, k); box(x + 1, y + 1, 1, 1, k); }
    for (let i = 0; i < 46; i++) { const x = Math.floor(rnd(i, 11) * V.w), y = Math.floor(rnd(i, 12) * V.h), k = blooms[i % 4]; if (season === 'autumn') { box(x, y, 2, 1, k); box(x + 3, y + 2, 2, 1, k); continue; } if (snow) { box(x, y, 3, 1, k); continue; } box(x, y + 2, 1, 2, '#4a8a3a'); box(x - 1, y, 3, 1, k); box(x, y - 1, 1, 3, k); box(x, y, 1, 1, '#ff9f3c'); }
    // sandy paths with worn edges and pebbles
    const way = new Set(), dig = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const e = Math.min(x - x0, x0 + w - 1 - x, h > w ? 9 : y - y0, h > w ? 9 : y0 + h - 1 - y); if (e > 0 || rnd(x >> 1, y >> 1) > .4) way.add(y * 1000 + x); } };
    dig(mid - 8, placeXY('home')[1] + 8, 16, V.h); for (const [id, x, y] of list) dig(Math.min(x, mid), y + 7, Math.abs(mid - x), 13);
    for (const k of way) { const x = k % 1000, y = (k - x) / 1000, up = way.has(k - 1000), dn = way.has(k + 1000), lf = way.has(k - 1), rt = way.has(k + 1); box(x, y, 1, 1, !up ? '#a8784a' : !lf || !rt ? '#c79a62' : !dn ? '#f4dfae' : rnd(x, y) > .95 ? '#d0a870' : rnd(x + 7, y) > .96 ? '#f8e8bc' : '#e6c88f'); if (!dn) box(x, y + 1, 1, 1, t1); }
    for (let i = 0; i < V.h / 9; i++) { const x = mid - 6 + Math.floor(rnd(i, 21) * 9), y = i * 9 + Math.floor(rnd(i, 22) * 6); box(x, y, 3, 2, '#b4a5b0'); box(x, y, 2, 1, '#d8ccd0'); box(x, y + 2, 3, 1, '#a07848'); }
    // trees and bushes wherever there is room, back to front
    const free = (x, y, r) => Math.abs(x - mid) > r + 8 && list.every(([, a, b]) => Math.abs(x - a) > (a === mid ? 84 : 28 + r) || y < b - 40 || y - r > b + 46), deco = [];
    for (let i = 0; i < 150; i++) { const x = Math.round(rnd(i, 31) * V.w), y = Math.round(rnd(i, 32) * (V.h + 20)); if (free(x, y, 6) && deco.every(q => Math.hypot(q[0] - x, q[1] - y) > 15)) deco.push([x, y, i]); }
    for (let x = 6; x < V.w; x += 21) if (Math.abs(x - mid) > 20) deco.push([x, 30 + Math.round(rnd(x) * 10), x]);
    deco.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => { const tall = y < 60 || rnd(i, 40) > .55, k = tall ? season === 'autumn' ? 1 + i % 3 : i % 5 === 0 ? 4 : 0 : i % 4, s = cap(tall ? treeSprite(k) : bushSprite(k), (tall ? 'tree' : 'bush') + k, tall ? 5 : 4); shadow(x, y, s.width / 2 - 4); stand(s, x, y); });
    for (const [id, x, y] of list) { if (id === 'home') { shadow(x, y + 14, 74); stand(cap(homeFront(), 'home', 4), x, y + 14); continue; } shadow(x, y + 14, 29); stand(shut(id) ? far(cap(placeSprite(id), id, 3), '#5d6f7a', .62) : cap(placeSprite(id), id, 3), x, y + 14); if (shut(id)) stand(icon('lock'), x, y + 2); const s = x < mid ? 1 : -1; if (s > 0 === (Math.round(PLACES[id].y * 10) % 4 < 2) && y + 14 < V.bot) { shadow(mid - s * 13, y + 6, 5); stand(lampPost(), mid - s * 13, y + 7); } }
  }), 0, 0);
  const home = list.find(q => q[0] === 'home'); for (let i = 0; i < 4; i++) { const k = (t * .5 + i / 4) % 1; disc(home[1] + 21 + Math.sin(k * 5 + i) * 2 + k * 5, home[2] - 50 - k * 20, 2 + k * 3, '#ffffff' + ['70', '58', '40', '20'][Math.floor(k * 4)]); }
  for (let i = 0; i < 2; i++) { const x = (t * 5 + i * 150) % (V.w + 160) - 80, y = V.top + 60 + i * 130; disc(x, y, 34, '#24123f14', 9); disc(x + 20, y - 7, 24, '#24123f14', 8); }
  if (season === 'winter') for (let i = 0; i < 46; i++) { const x = ((i * 53 + Math.sin(t * .8 + i) * 8 + t * 4) % V.w + V.w) % V.w, y = (i * 37 + t * (14 + i % 4 * 5)) % V.h; box(x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0), i % 2 ? '#fff' : '#c9dcec'); }
  else for (let i = 0; i < 3; i++) { const x = V.w * (.2 + i * .3) + Math.sin(t * .7 + i * 2) * 24, y = V.top + 70 + i * 80 + Math.sin(t * 1.3 + i) * 12, o = Math.floor(t * 8 + i) % 2, k = ['#ffd23c', '#ff9fc0', '#fff'][i]; box(x - 1 - o, y, 1 + o, 2, k); box(x + 1, y, 1 + o, 2, k); box(x, y, 1, 3, '#3a1526'); }
  if (dark) { box(0, 0, V.w, V.h, day === 'night' ? '#17125a52' : '#5a1f4a22'); for (const [id, x, y] of list) { glow(x, y - 4, 34, '#ffc46a', .3); if (x === mid) continue; const q = mid - (x < mid ? 1 : -1) * 13; if (x < mid === (Math.round(PLACES[id].y * 10) % 4 < 2) && y + 14 < V.bot) glow(q, y - 28, 18, '#ffe08a', .55); } }
  V.g.drawImage(vignette(V.w, V.h, .8), 0, 0);
  if (hot) { const [x, y] = placeXY(hot); for (let i = 0; i < 8; i++) { const a = i * .785 + Math.floor(t * 4) * .3, r = i % 2 ? 30 : 26, s = Math.floor(t * 4 + i) % 3; if (s) { box(x + Math.cos(a) * r - 1, y - 9 + Math.sin(a) * r * .75, 3, 1, '#fff6b8'); box(x + Math.cos(a) * r, y - 10 + Math.sin(a) * r * .75, 1, 3, '#fff6b8'); } } }
}

/* ---------- the places Balou flies through. px is how far he is, g where the ground is ---------- */
const cloudSprite = (i, c = '#fff', d = '#cfe3f0') => catCache['cloud' + i + c] ??= make(72, 30, p => { for (const [x, y, r, q] of [[[14, 21, 11, 6], [30, 15, 14, 11], [48, 18, 13, 8], [60, 23, 9, 5]], [[16, 20, 12, 7], [34, 18, 16, 9], [54, 22, 13, 6]], [[22, 22, 14, 5], [40, 19, 13, 8]]][i]) p.ell(x, y, r, q, c, d, c); p.d.forEach((k, j) => { if (Math.floor(j / 72) > 24) p.d[j] = null; }); }, null);
// A town house: two windows wide, with shop front or flower boxes.
const houseSprite = i => catCache['house' + i] ??= make(62, 124, p => {
  const [c, r, h, door] = [['#e8b27a', '#c94a3b', 92, '#3f7a6e'], ['#d98a72', '#5b6fa8', 78, '#8a4f2a'], ['#ead9a8', '#7a5aa8', 100, '#c94a3b'], ['#9cc0b0', '#c9703a', 84, '#5b6fa8']][i], y = 124 - h;
  p.rect(5, y, 52, h, c).tex(c, 'speck', .5).rect(49, y, 8, h, tone(c, -.8)).rect(5, y, 2, h, tone(c, .8)); if (i % 2) roofOn(p, [[1, y + 2], [31, y - 25], [61, y + 2]], r); else roofOn(p, [[1, y + 2], [10, y - 16], [52, y - 16], [61, y + 2]], r); p.rect(1, y + 1, 60, 3, tone(r, -1.5)); p.rect(42, y - 28 + (i % 2) * 6, 7, 14, '#a86a5a').rect(41, y - 29 + (i % 2) * 6, 9, 2, '#7d4540'); if (i % 2) p.ell(31, y - 8, 4, 4, '#8a4f2a').ell(31, y - 8, 3, 3, '#cfeaf2');
  for (let k = y + 11; k < 88; k += 24) for (const x of [12, 36]) { win(p, x, k, 11, 13, (k + x + i) % 3 ? '#a9dcea' : '#ffe9a8', '#8a4f2a'); p.rect(x - 5, k - 1, 3, 15, r).rect(x + 13, k - 1, 3, 15, r); if ((k + i) % 2) flowers(p, x - 1, k + 15, 13); }
  p.rect(12, 98, 14, 26, '#5a2f22').rect(13, 99, 12, 25, door).rect(13, 99, 2, 25, tone(door, 1)).rect(22, 111, 1, 2, '#ffd23c').rect(10, 95, 18, 2, '#e8b26a'); win(p, 34, 101, 17, 13, '#ffe9a8'); flowers(p, 33, 117, 19);
});
const boatSprite = i => catCache['boat' + i] ??= make(64, 72, p => { const [c, a, b] = [['#c94a3b', '#fff6e4', '#ffc04a'], ['#3f7a9c', '#ffe9bd', '#f08a6a'], ['#e0a03a', '#fff6e4', '#6fc3b0']][i]; p.rect(28, 3, 2, 50, '#8a4f2a').poly([[31, 5], [54, 46], [31, 46]], a).tex(a, 'fold', .5).poly([[27, 12], [11, 46], [27, 46]], b).rect(29, 1, 9, 4, '#d9483b').poly([[3, 50], [60, 50], [52, 65], [12, 65]], c).tex(c, 'plank', .8).rect(2, 49, 60, 3, '#ffe9bd'); for (const x of [18, 30, 42]) p.ell(x, 57, 2.4, 2.4, '#5a2f22').ell(x, 57, 1.5, 1.5, '#ffe08a'); });
const lighthouse = () => catCache.lighthouse ??= make(60, 80, p => { p.ell(30, 74, 28, 9, '#8a7f9c', '#655a78', '#b4abc2').ell(20, 67, 14, 4, '#6db24a', '#4a8a3a'); p.poly([[23, 26], [36, 26], [40, 68], [19, 68]], '#fff6e4'); for (const y of [34, 50]) p.poly([[22, y], [37, y], [38, y + 8], [21, y + 8]], '#d9483b'); p.rect(33, 26, 4, 42, '#24123f22').rect(20, 23, 19, 3, '#574a70').rect(24, 14, 11, 9, '#ffe9a0').rect(29, 14, 1, 9, '#574a70').poly([[21, 14], [29, 5], [30, 5], [38, 14]], '#d9483b').rect(28, 57, 4, 10, '#8a4f2a'); });
function drawPlace(place, px, g, t) {
  const W = V.w, G = g - 8, top = V.top, under = V.h - G, K = place + G, park = place === 'park';
  const AIR = { garden: ['#4fa6e0', '#8fd2f0', '#d4f0ee', '#fdf3cf'], park: ['#5aa3cf', '#a6d3dc', '#fbe3b0', '#ffc98a'], roofs: ['#3b2f73', '#7a4a8c', '#d9688a', '#ff9f73', '#ffd08a'], market: ['#5cb0e4', '#a4daf0', '#fdeec4'], alley: ['#2f2a55', '#54407a', '#8a5a82'], harbour: ['#3f9ad9', '#86ccec', '#e4f6ee', '#fff0cf'] }[place], haze = AIR[AIR.length - 1];
  const back = (n, w, h, rate, fn) => strip([K, n], w, h, px * rate, G - h, fn);
  V.g.drawImage(layer(['sky', K, W], W, G, () => { sky(0, 0, W, G, AIR, 6); const [x, y, r] = place === 'roofs' ? [W * .72, G * .56, 17] : [W * .8, top + 30, 9]; if (place !== 'alley') { glow(x, y, r * 3.4, '#fff0b0', .55); disc(x, y, r, '#fff6cf'); disc(x - 1, y - 1, r - 2, '#fffbe6'); } }), 0, 0);
  const cloud = (c, d) => { strip([K, 'c1'], 260, 100, px * .05 + t * 2, top + 4, () => { put(cloudSprite(2, c, d), 20, 50); put(cloudSprite(1, c, d), 150, 8); }); strip([K, 'c2'], 330, 150, px * .1 + t * 3, top + 10, () => { put(cloudSprite(0, c, d), 60, 24); put(cloudSprite(1, c, d), 230, 90); }); };
  const hill = (c, k, a, w, h, dots) => { for (let x = 0; x < w; x++) { const y = Math.round(h - k - Math.sin(x / w * 6.283) * a - Math.sin(x / w * 12.566 + 1) * a * .5); box(x, y, 1, h - y, c); box(x, y, 1, 1, tone(c, 1)); box(x, y + 1, 1, 1, tone(c, .5)); if (dots) for (let j = 0; j < 3; j++) box(x, y + 4 + rnd(x, j) * (h - y), 1, 1, tone(c, rnd(x, j + 5) > .5 ? .6 : -.5)); } };
  // The ground: a lit edge, then earth or stone in rows.
  const ground = (key, h, fn) => strip([K, 'g' + key], 208, h, px * 1.25, G, fn), stones = (c, w, h) => { for (let y = 3, i = 0; y < h; y += 8, i++) for (let x = -(i % 2) * 7, n = 0; x < w; n++) { const q = 13, k = tone(c, (rnd(n % 16, i) - .5) * 1.2); box(x, y, q, 8, tone(c, -2)); box(x, y, q - 1, 7, k); box(x + 1, y, q - 3, 1, tone(k, 1)); box(x, y + 6, q - 1, 1, tone(k, -.8)); x += q; } };
  const meadow = (path, leaf) => ground('m', under, (w, h) => { box(0, 0, w, h, path); for (let x = 0; x < w; x++) { const q = 3 + Math.floor(rnd(x >> 1) * 3); box(x, 0, 1, q, '#6db24a'); box(x, 0, 1, 1, '#a8d65a'); box(x, q, 1, 1, '#3f7a3a'); const z = 21 + Math.floor(rnd(x >> 1, 8) * 3); box(x, z, 1, h, '#5fa84a'); box(x, z, 1, 1, '#a8d65a'); } for (let i = 0; i < 60; i++) { const x = rnd(i) * w, y = 7 + rnd(i, 2) * 12; box(x, y, 2, 1, i % 2 ? tone(path, -.8) : tone(path, .8)); } for (let i = 0; i < 24; i++) { const x = rnd(i, 3) * w, y = 25 + rnd(i, 4) * 10; if (leaf) { box(x, y, 2, 1, i % 2 ? '#e8862e' : '#d9563b'); box(x, y - 16, 2, 1, '#e0903a'); } else { box(x, y, 1, 3, '#3f7a3a'); box(x - 1, y - 1, 3, 1, ['#ff8fb0', '#ffd23c', '#fff'][i % 3]); box(x, y - 2, 1, 3, ['#ff8fb0', '#ffd23c', '#fff'][i % 3]); } } });
  if (place === 'garden') {
    cloud('#fff', '#d3e8f3');
    back('h1', 240, 110, .14, (w, h) => { hill('#a9d8b4', 70, 14, w, h); for (let i = 0; i < 9; i++) put(far(treeSprite(0), '#b4e0cf', .6), i * 27, h - 104 + rnd(i) * 22); });
    back('h2', 300, 90, .28, (w, h) => { hill('#8ccb7a', 46, 10, w, h, 1); for (let i = 0; i < 6; i++) put(far(treeSprite(i % 3 ? 0 : 4), '#b4e0b0', .3), i * 50 + rnd(i) * 14, h - 92 + rnd(i, 2) * 14); });
    back('house', 270, 110, .5, (w, h) => { box(0, h - 16, w, 16, '#5fa84a'); put(far(placeSprite('home'), '#fdf3cf', .1), 20, h - 57); put(treeSprite(0, 1), 88, h - 78); put(far(placeSprite('garden'), '#fdf3cf', .05), 146, h - 56); put(treeSprite(4, 1), 210, h - 80); });
    back('fence', 208, 40, 1, (w, h) => { for (let x = 0; x < w; x += 52) put(bushSprite((x / 52) % 4), x + 8, h - 24); for (let x = 0; x < w; x += 8) { box(x, h - 20, 6, 20, '#a5622f'); box(x + 1, h - 21, 4, 21, '#fff6e4'); box(x, h - 19, 1, 19, '#fff6e4'); box(x + 4, h - 20, 1, 20, '#dcc6b4'); } box(0, h - 14, w, 3, '#f3e2cc'); box(0, h - 12, w, 1, '#c9ad98'); });
    meadow('#dcb67c');
  } else if (park) {
    cloud('#fff6e4', '#f0d3b8');
    back('h1', 240, 120, .14, (w, h) => { hill('#d9b487', 76, 15, w, h); for (let i = 0; i < 9; i++) put(far(treeSprite(1 + i % 3), '#f3cf9c', .6), i * 27, h - 112 + rnd(i) * 22); });
    back('h2', 300, 110, .3, (w, h) => { hill('#c9a54e', 50, 9, w, h, 1); for (let i = 0; i < 7; i++) put(far(treeSprite([1, 3, 2, 0][i % 4]), '#f0cf90', .3), i * 43 + rnd(i) * 10, h - 98 + rnd(i, 2) * 14); });
    back('pond', 280, 40, .45, (w, h) => { box(0, h - 26, w, 26, '#93ad4a'); box(0, h - 26, w, 1, '#c9d66a'); for (const [x, r] of [[80, 46], [220, 34]]) { disc(x, h - 14, r + 3, '#dcb67c', 10); disc(x, h - 14, r, '#4fa8d8', 8); disc(x - 5, h - 16, r - 12, '#7cc8e8', 4); box(x - 12, h - 14, 12, 1, '#dff5fb'); box(x + 6, h - 10, 8, 1, '#dff5fb'); } });
    back('trees', 312, 90, .7, (w, h) => { [[4, 1], [62, 3], [150, 2], [206, 0], [258, 1]].forEach(([x, i]) => put(treeSprite(i, 1), x, h - 75)); put(lampPost(), 126, h - 46); });
    meadow('#dcb67c', 1);
    for (let i = 0; i < 10; i++) { const y = (t * (14 + i % 4 * 4) + i * 53) % G, x = ((i * 47 - px * .8 + Math.sin(t * 2 + i) * 9) % (W + 20) + W + 20) % (W + 20) - 10; box(x, y, 3, 2, ['#e8862e', '#d9563b', '#ffc04a'][i % 3]); box(x + 1, y - 1, 1, 1, '#ffd98a'); }
  } else if (place === 'roofs') {
    cloud('#f7a78f', '#b8648c');
    back('s1', 264, 160, .1, (w, h) => { for (let i = 0; i < 9; i++) { const x = i * 30, q = 60 + rnd(i) * 80; box(x, h - q, 27, q, '#a8587f'); box(x, h - q, 27, 1, '#e08a92'); if (i % 3 === 0) { for (let j = 0; j < 12; j++) box(x + 13 - j, h - q - 12 + j, j * 2 + 1, 1, '#a8587f'); } for (let j = 8; j < q; j += 11) for (const k of [5, 13, 20]) if (rnd(j + i, k) > .5) box(x + k, h - q + j, 3, 4, '#f7b98a'); } });
    back('s2', 300, 130, .24, (w, h) => { for (let i = 0; i < 7; i++) { const x = i * 43, q = 50 + rnd(i, 4) * 58; box(x, h - q, 38, q, '#6d3f73'); box(x, h - q, 1, q, '#a8627f'); box(x - 2, h - q, 42, 3, '#4f2f60'); box(x + 5, h - q - 7, 6, 7, '#4f2f60'); if (i % 2) { box(x + 24, h - q - 11, 9, 9, '#5a3566'); box(x + 23, h - q - 12, 11, 2, '#8a4f7a'); } for (let j = 8; j < q; j += 13) for (const k of [5, 15, 26]) { const on = rnd(j + i, k + 2) > .4; box(x + k, h - q + j, 6, 7, on ? '#ffd27a' : '#54306a'); if (on) box(x + k, h - q + j, 6, 1, '#fff0b8'); box(x + k - 1, h - q + j + 7, 8, 1, '#4f2f60'); } } });
    back('houses', 268, 134, .5, (w, h) => { for (let i = 0; i < 4; i++) { put(far(houseSprite(i), '#6a2f6e', .42), i * 67, h - 104 + i % 2 * 8); } });
    back('ridge', 208, 60, 1, (w, h) => { for (let x = 0; x < w; x += 104) { box(x + 20, h - 34, 20, 34, '#5a2433'); for (let y = 0; y < 30; y += 5) for (let k = 0; k < 18; k += 6) box(x + 21 + k, h - 32 + y, 5, 4, tone('#b0584e', (rnd(x + k, y) - .5) * 1.4)); box(x + 17, h - 38, 26, 6, '#5a2433'); box(x + 18, h - 37, 24, 4, '#d98a70'); box(x + 25, h - 44, 10, 7, '#5a2433'); box(x + 26, h - 43, 8, 6, '#c9703a'); box(x + 72, h - 40, 1, 40, '#3a2348'); box(x + 65, h - 38, 15, 1, '#3a2348'); box(x + 67, h - 33, 11, 1, '#3a2348'); } });
    ground('r', under, (w, h) => { for (let y = 0, i = 0; y < h; y += 7, i++) for (let x = -(i % 2) * 6; x < w; x += 13) { const k = tone('#c95a48', (rnd(x, i) - .5) * 1.1 - i * .12); box(x, y, 13, 7, tone(k, -2)); box(x, y, 12, 6, k); box(x + 1, y + 5, 10, 1, k); box(x, y, 12, 1, tone(k, 1.2)); } box(0, 0, w, 1, '#ffb08a'); });
    for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1, x = ((30 - px) % 104 + 104) % 104; disc(x + k * 8, G - 48 - k * 30, 2 + k * 5, '#ffe9d0' + ['60', '48', '30', '18'][Math.floor(k * 4)]); }
  } else if (place === 'market') {
    cloud('#fff', '#d3e8f3');
    back('s1', 280, 160, .16, (w, h) => { for (let i = 0; i < 4; i++) put(far(houseSprite((i + 2) % 4), '#cfe6ee', .62), i * 70 + 4, h - 140 + i % 2 * 12); });
    back('s2', 248, 126, .42, (w, h) => { for (let i = 0; i < 4; i++) put(far(houseSprite(i), '#fdeec4', .14), i * 62, h - 124); for (let i = 0; i < w; i += 9) { const y = Math.round(Math.sin((i % 62) / 62 * Math.PI) * 8) + 34; box(i, y, 9, 1, '#8a4f2a'); for (let j = 0; j < 6; j++) box(i + 1 + j / 2, y + 1 + j, 6 - j, 1, ['#d9483b', '#ffd23c', '#3f8ac4', '#5fae5a'][i / 9 % 4 | 0]); } });
    back('stalls', 216, 56, .8, (w, h) => { put(placeSprite('market'), 4, h - 46); put(lampPost(), 68, h - 43); put(bushSprite(2), 80, h - 17); put(placeSprite('market'), 112, h - 46); put(bushSprite(1), 178, h - 17); });
    ground('s', under, (w, h) => { box(0, 0, w, 3, '#d8ccd0'); box(0, 2, w, 1, '#7a6f8c'); stones('#a89cb4', w, h); });
  } else if (place === 'alley') {
    V.g.drawImage(layer(['wallsky', K, W], W, 90, () => { for (let i = 0; i < 30; i++) box(rnd(i) * W, rnd(i, 2) * 80, 1, 1, i % 3 ? '#fff' : '#ffe08a'); }), 0, 0);
    strip([K, 'wall'], 240, G, px * .6, 0, (w, h) => {
      const c = '#9c5148', y0 = top - 30; for (let y = y0, i = 0; y < h; y += 7, i++) for (let x = -(i % 2) * 7, n = 0; x < w; x += 15, n++) { const k = tone(c, (rnd(n % 16, i) - .5) * 1.1 - Math.max(0, .35 - y / h) * 2.4); box(x, y, 15, 7, tone(k, -1.4)); box(x, y, 14, 6, k); box(x, y, 14, 1, tone(k, .6)); }
      box(0, y0 - 6, w, 7, '#5a4a70'); box(0, y0 - 6, w, 2, '#8a7fa6');
      for (const [x, y, on] of [[24, h - 118, 1], [150, h - 126, 0], [92, h - 232, 1], [196, h - 246, 1], [20, h - 330, 0], [140, h - 350, 1]]) { box(x - 3, y - 3, 34, 44, '#3a2030'); box(x - 2, y - 2, 32, 42, '#8a4f2a'); box(x, y, 28, 38, on ? '#ffcf6a' : '#3f4a78'); if (on) { box(x + 1, y + 1, 26, 12, '#ffe9a8'); box(x, y, 6, 38, '#e8a05a'); box(x + 22, y, 6, 38, '#e8a05a'); } else { for (let j = 0; j < 9; j++) box(x + 4 + j, y + 14 - j, 2, 1, '#7a8ab8'); } box(x + 13, y, 2, 38, '#8a4f2a'); box(x, y + 18, 28, 2, '#8a4f2a'); box(x - 5, y + 40, 38, 4, '#c98a4a'); box(x - 5, y + 40, 38, 1, '#efc080'); if (x % 3 !== 1) for (let j = 0; j < 34; j += 2) { box(x - 3 + j, y + 37 - j % 3, 2, 3, j % 4 ? '#4fa04a' : '#7cc050'); box(x - 3 + j, y + 35 + j % 3, 1, 1, ['#ff8fb0', '#ffd23c', '#fff'][j % 3]); } if (on) glow(x + 14, y + 20, 38, '#ffc46a', .25); }
      for (let i = 0; i < 90; i++) { const y = y0 + i * 2.2, x = 78 + Math.sin(i / 6) * 5 + rnd(i) * 10; box(x, y, 3, 2, i % 3 ? '#3f7a4a' : '#6db24a'); box(x + 1, y - 1, 1, 1, '#93c94f'); }
      const ly = h - 168; for (let x = 0; x < 100; x++) box(58 + x, ly + Math.round(Math.sin(x / 100 * Math.PI) * 6), 1, 1, '#f3e2cc'); for (const [x, c2, q, z] of [[68, '#5fb4c4', 13, 16], [88, '#fff6e4', 14, 12], [108, '#e8707a', 12, 18], [128, '#ffd06a', 14, 13]]) { box(x - 1, ly + 5, q + 2, z + 2, tone(c2, -2.4)); box(x, ly + 6, q, z, c2); box(x + q - 3, ly + 6, 2, z, tone(c2, -.8)); box(x + 2, ly + 6, 2, z, tone(c2, .8)); box(x + 1, ly + 3, 1, 4, '#8a4f2a'); box(x + q - 2, ly + 3, 1, 4, '#8a4f2a'); }
    });
    back('bins', 240, 60, .9, (w, h) => { const a = placeSprite('alley'); V.g.drawImage(a, 5, 22, 18, 22, 12, h - 21, 18, 22); V.g.drawImage(a, 39, 23, 16, 22, 120, h - 21, 16, 22); V.g.drawImage(a, 39, 23, 16, 22, 134, h - 14, 16, 22); put(lampPost(), 80, h - 43); });
    { const x = ((87 - px * .9) % 240 + 240) % 240; for (const q of [x - 240, x]) glow(q, G - 36, 30, '#ffe08a', .4); }
    ground('s', under, (w, h) => { box(0, 0, w, 3, '#b4abc2'); box(0, 2, w, 1, '#4a3f66'); stones('#77709a', w, h); });
  } else {
    cloud('#fff', '#cfe6f0'); const sea = 70;
    back('isle', 340, 130, .08, (w, h) => { hill('#a9d3d8', sea - 2, 5, w, h); put(far(lighthouse(), '#cfeaf0', .25), 210, h - sea - 66); });
    V.g.drawImage(layer(['sea', K, W], W, sea, () => sky(0, 0, W, sea, ['#8fdcec', '#4fb0dc', '#2f86c4', '#2568a8'], 4)), 0, G - sea);
    for (let i = 0; i < 26; i++) { const z = rnd(i, 7), y = G - sea + 3 + z * (sea - 12), x = ((rnd(i) * 260 - px * (.12 + z * .5) + Math.sin(t + i) * 3) % (W + 30) + W + 30) % (W + 30) - 15; box(x, y, 4 + z * 9, 1, i % 3 ? '#8fdcec' : '#e4faff'); }
    const bob = Math.round(Math.sin(t * 2)); strip([K, 'b1'], 280, 40, px * .26, G - sea - 28 + bob, () => { put(far(catCache.dinghy ??= make(32, 36, p => p.rect(14, 2, 1, 24, '#8a4f2a').poly([[16, 3], [27, 24], [16, 24]], '#fff6e4').poly([[13, 6], [6, 24], [13, 24]], '#ffc04a').poly([[2, 26], [29, 26], [25, 32], [7, 32]], '#c94a3b')), '#bfe6f0', .3), 50, 2); put(far(catCache.dinghy, '#bfe6f0', .4), 190, 0); });
    strip([K, 'b2'], 330, 74, px * .5, G - 92 - bob, () => { put(boatSprite(0), 20, 2); put(boatSprite(1), 190, 2); }); strip([K, 'b3'], 330, 74, px * .5, G - 78 + bob, () => put(boatSprite(2), 104, 0));
    back('posts', 208, 40, 1, (w, h) => { for (let x = 0; x < w; x += 52) { box(x + 5, h - 21, 8, 21, '#5a2f22'); box(x + 6, h - 20, 6, 20, '#a5622f'); box(x + 6, h - 20, 1, 20, '#dc9a4e'); box(x + 5, h - 21, 8, 3, '#dc9a4e'); for (let j = 0; j < 52; j++) { const y = Math.round(Math.sin(j / 52 * Math.PI) * 6); box(x + 9 + j, h - 15 + y, 1, 2, j % 4 < 2 ? '#e6cf9c' : '#b99a62'); } } });
    ground('p', under, (w, h) => { for (let x = 0, n = 0; x < w; x += 16, n++) { const k = tone('#cd9354', (rnd(n) - .5) * 1.2); box(x, 0, 16, 18, tone(k, -2)); box(x, 0, 15, 17, k); box(x, 0, 15, 1, tone(k, 1.4)); for (let j = 0; j < 5; j++) box(x + 1 + rnd(n, j) * 10, 3 + j * 3, 4, 1, tone(k, j % 2 ? -.6 : .5)); box(x + 2, 3, 1, 1, tone(k, -2)); } box(0, 18, w, 3, '#5a2f22'); sky(0, 21, w, h - 21, ['#1f5a94', '#2f86c4'], 3); for (let i = 0; i < 14; i++) box(rnd(i) * w, 23 + rnd(i, 3) * 14, 6, 1, '#7cc8e8'); });
    for (let i = 0; i < 3; i++) { const x = ((i * 90 - px * .15 + t * 6) % (W + 40) + W + 40) % (W + 40) - 20, y = top + 60 + i * 26 + Math.sin(t + i) * 4, o = Math.floor(t * 4 + i) % 2; box(x, y, 3, 2, '#fff'); box(x - 4, y - o * 2, 4, 1, '#fff'); box(x + 3, y - o * 2, 4, 1, '#fff'); box(x - 5, y + 1 - o * 3, 2, 1, '#9fb0c4'); box(x + 6, y + 1 - o * 3, 2, 1, '#9fb0c4'); }
  }
}
