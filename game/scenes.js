// Draws the three places on the canvas: home, the neighbourhood and the dungeon.
// Everything uses big pixels: V.w x V.h of them, each V.k device pixels wide.
const V = { w: 190, h: 400, k: 2, css: 2, top: 60, bot: 340, g: null };
const put = (c, x, y, flip) => { const g = V.g; if (!flip) return g.drawImage(c, Math.round(x), Math.round(y)); g.save(); g.translate(Math.round(x) + c.width, Math.round(y)); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); };
const stand = (c, x, y, flip) => put(c, x - c.width / 2, y - c.height, flip);
const box = (x, y, w, h, c) => { V.g.fillStyle = c; V.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shadow = (x, y, r) => { box(x - r, y - 2, r * 2, 3, '#2b1b2e40'); box(x - r + 3, y - 3, r * 2 - 6, 5, '#2b1b2e40'); };

/* ---------- home ---------- */
const floorY = () => Math.round(V.top + (V.bot - V.top) * .5);
const spot = () => { const f = floorY(), c = Math.round(V.w / 2), low = V.bot - f; return { f, c, bed: [c - 54, f + 20], front: [c, V.bot - 8], bowl: [c + 58, V.bot - 6], rug: [c, f + low * .6], y0: f + low * .5, y1: V.bot - 8 }; };
function drawHome(d, t, bowl, date = new Date()) {
  const { f, c, bed, rug } = spot(), g = V.g, h = date.getHours(), m = date.getMonth(), wall = itemSprite(d.wall);
  for (let y = f - 16; y > -16; y -= 16) for (let x = 0; x < V.w; x += 16) g.drawImage(wall, x, y);
  // window
  const night = h < 7 || h >= 18, wx = c - 82, wy = f - 76, winter = m === 11 || m < 2;
  const sky = night ? ['#16235c', '#24367c', '#40539c'] : h < 9 ? ['#f7a58e', '#ffc39a', '#ffe0a3'] : h < 16 ? ['#69b9e8', '#92cdf0', '#c4e8f8'] : ['#5a4b9c', '#c06a94', '#f69a78'];
  box(wx - 3, wy - 3, 66, 60, INK); box(wx - 2, wy - 2, 64, 58, '#fffaf0'); sky.forEach((k, i) => box(wx + 2, wy + 2 + i * 17, 56, 17, k));
  if (night) { box(wx + 42, wy + 7, 8, 8, '#fff3c4'); box(wx + 41, wy + 9, 10, 4, '#fff3c4'); for (const [x, y] of [[8, 8], [20, 14], [31, 6], [14, 24]]) box(wx + x, wy + y, 1, 1, '#fff'); } else box(wx + 42, wy + 7, 8, 8, '#fff0a8');
  const hill = winter ? '#e9f3fb' : '#5aa055'; for (let x = 0; x < 56; x++) { const y = Math.round(38 + Math.sin(x / 9) * 3); box(wx + 2 + x, wy + 2 + y, 1, 51 - y, hill); }
  for (const x of [12, 22]) for (let i = 0; i < 10; i++) box(wx + x - i / 2, wy + 30 + i, i + 1, 1, winter ? '#5f8f95' : '#377a45');
  if (winter) for (let i = 0; i < 18; i++) box(wx + 3 + (i * 23 + Math.sin(t + i) * 2) % 54, wy + 2 + (i * 17 + t * (6 + i % 3 * 2)) % 50, 1 + (i % 4 === 0), 1 + (i % 4 === 0), '#fff');
  box(wx + 28, wy + 2, 3, 51, '#fffaf0'); box(wx + 2, wy + 24, 56, 3, '#fffaf0'); box(wx - 6, wy + 54, 72, 4, INK); box(wx - 5, wy + 54, 70, 3, '#fffaf0');
  for (const [x, w] of [[wx - 7, 10], [wx + 57, 10]]) { box(x - 1, wy - 7, w + 2, 58, INK); box(x, wy - 6, w, 56, '#f6b13c'); box(x + 3, wy - 6, 2, 56, '#d98f22'); box(x + 7, wy - 6, 1, 56, '#d98f22'); }
  box(wx - 10, wy - 9, 80, 3, '#6e4425');
  if (d.art === 'lights') for (let i = 0; i < Math.ceil(V.w / 46); i++) { put(itemSprite('lights'), i * 46, V.top + 2); if (Math.floor(t * 1.5 + i) % 2) box(i * 46 + 16, V.top + 14, 5, 6, '#ffffff66'); }
  else if (d.art) stand(itemSprite(d.art), c + 34, f - 26);
  // floor
  box(0, f - 5, V.w, 5, '#fffaf0'); box(0, f - 1, V.w, 1, '#c9b8a0'); box(0, f, V.w, V.h - f, '#c98544');
  for (let y = f + 14, i = 0; y < V.h; y += 14, i++) { box(0, y, V.w, 1, '#a96a30'); for (let x = 20 + i % 3 * 22; x < V.w; x += 66) box(x, y - 14, 1, 14, '#a96a30'); }
  box(0, f, V.w, 3, '#7a481d55');
  if (d.plant) { shadow(c + 6, f + 7, 12); stand(itemSprite(d.plant), c + 6, f + 9); }
  if (d.corner) { shadow(c + 58, f + 14, 26); stand(itemSprite(d.corner), c + 58, f + 16); }
  const r = itemSprite(d.rug); put(r, rug[0] - r.width / 2, rug[1] - r.height / 2);
  shadow(bed[0], bed[1] + 7, 32); stand(itemSprite(d.bed), bed[0], bed[1] + 9);
  if (['tower', 'castle', 'cloudbed', 'golden'].some(k => Object.values(d).includes(k))) for (let i = 0; i < 6; i++) if (Math.floor(t * 2 + i * 1.7) % 5 === 0) box(c + 34 + i * 17 % 50, f - 60 + i * 23 % 60, 2, 2, '#fff6b8');
}
function drawBowl(bowl) {
  const [x, y] = spot().bowl; shadow(x, y, 14); if (bowl) stand(itemSprite(bowl), x, y - 5);
  box(x - 14, y - 9, 28, 1, INK); box(x - 15, y - 8, 30, 8, INK); box(x - 13, y - 8, 26, 7, '#e4574c'); box(x - 13, y - 3, 26, 2, '#b2433a'); box(x - 3, y - 6, 6, 2, '#fff');
}

/* ---------- the neighbourhood ---------- */
const placeXY = id => [Math.round(PLACES[id].x * V.w), Math.round(V.top + 4 + PLACES[id].y * (V.bot - V.top - 8))];
function drawTown(t, hot) {
  const mid = Math.round(V.w / 2); box(0, 0, V.w, V.h, '#7cbf5c');
  for (let i = 0; i < 170; i++) box((i * 53) % V.w, (i * 97) % V.h, i % 3 ? 2 : 1, 1, i % 2 ? '#6bae4e' : '#93d06f');
  for (let i = 0; i < 14; i++) { const x = (i * 71 + 12) % V.w, y = (i * 113 + 30) % V.h; box(x, y, 2, 2, ['#fff', '#ffc93c', '#ff9fb8'][i % 3]); }
  const road = (x, y, w, h) => { box(x - 1, y - 1, w + 2, h + 2, '#a08a5e'); box(x, y, w, h, '#e6cf9c'); };
  const ys = ['home', 'garden', 'park', 'cellar'].map(k => placeXY(k)[1] + 8);
  road(mid - 6, V.top - 60, 12, V.h); for (const y of ys) road(V.w * .24, y, V.w * .52, 9); box(mid - 5, V.top - 60, 10, V.h, '#e6cf9c');
  for (let y = V.top; y < V.h; y += 11) box(mid - 3 + y % 5, y, 2, 1, '#c9b07a');
  for (const id in PLACES) { const [x, y] = placeXY(id); shadow(x, y + 12, 24); stand(placeSprite(id), x, y + 13); }
  if (hot) { const [x, y] = placeXY(hot); for (let i = 0; i < 8; i++) { const a = i * .785 + Math.floor(t * 4) * .3, r = i % 2 ? 26 : 22, s = Math.floor(t * 4 + i) % 3; if (s) { box(x + Math.cos(a) * r - 1, y - 7 + Math.sin(a) * r * .75, 3, 1, '#fff6b8'); box(x + Math.cos(a) * r, y - 8 + Math.sin(a) * r * .75, 1, 3, '#fff6b8'); } } }
}

/* ---------- the dungeon ---------- */
const DUNGEON = [['#4a4560', '#393450', '#6b6480', '#544c66'], ['#3d5560', '#2d424c', '#5d6b62', '#4a574f'], ['#2f6b74', '#235259', '#6f9a94', '#588079'], ['#6b3a38', '#50292b', '#7d5a48', '#63463a']];
const groundY = () => Math.round(V.top + (V.bot - V.top) * .76);
const foeXs = n => n === 1 ? [.7] : n === 2 ? [.54, .83] : [.47, .66, .86];
function drawDungeon(row, t) {
  const area = areaOf(Math.max(0, row)), [a, b, c, d] = DUNGEON[area], gy = groundY() - 14; box(0, 0, V.w, gy, a);
  for (let y = 0, i = 0; y < gy; y += 10, i++) { box(0, y, V.w, 1, b); for (let x = i % 2 ? 0 : 12; x < V.w; x += 24) box(x, y, 1, 10, b); }
  for (const x of [Math.round(V.w * .33), Math.round(V.w * .93)]) { const y = gy - 60, f = Math.floor(t * 7 + x) % 3; box(x - 13, y - 14, 28, 28, '#ffb84518'); box(x - 8, y - 9, 18, 18, '#ffb84526'); box(x - 1, y + 2, 4, 11, '#8a5a34'); box(x - 2, y - 4, 6, 7, '#ff8f3c'); box(x - 1, y - 6 - f, 4, 7 + f, '#ffd23c'); }
  if (area === 0) for (const x of [12, 30]) { box(x - 9, gy - 21, 18, 21, INK); box(x - 8, gy - 20, 16, 20, '#a5673a'); box(x - 8, gy - 16, 16, 2, '#586470'); box(x - 8, gy - 6, 16, 2, '#586470'); }
  if (area === 1) { box(0, gy - 44, V.w, 9, INK); box(0, gy - 43, V.w, 7, '#8fa0ad'); box(0, gy - 38, V.w, 2, '#6b7a87'); for (let x = 20; x < V.w; x += 60) { box(x, gy - 46, 6, 13, '#6b7a87'); box(x + 2, gy - 33 + (t * 30 + x) % 34, 2, 4, '#7cc6ea'); } }
  if (area === 2) for (let x = 6; x < V.w; x += 34) { box(x, gy - 36, 22, 36, b); box(x + 2, gy - 34, 18, 34, '#184349'); }
  if (area === 3) { box(4, gy - 40, 40, 40, INK); box(5, gy - 39, 38, 39, '#7d4a27'); box(12, gy - 24, 24, 16, INK); box(14, gy - 22, 20, 12, Math.floor(t * 6) % 2 ? '#ff8f3c' : '#ffb52e'); }
  box(0, gy, V.w, V.h, c); box(0, gy, V.w, 2, INK); for (let y = gy + 10, i = 0; y < V.h; y += 12, i++) { box(0, y, V.w, 1, d); for (let x = i * 13 % 30; x < V.w; x += 30) box(x, y - 12, 1, 12, d); }
}
