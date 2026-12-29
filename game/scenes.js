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
// How Balou lies in each bed: how many pixels higher than the floor, and from which row of the picture the bed is drawn in front of him.
const LIE = { cushion: [3], box: [13, 11], basket: [12, 13], laundry: [22, 10], hammock: [7, 24], royal: [6, 39], ship: [19, 34], cloudbed: [8] };
const lie = id => LIE[id] || [0];
function drawBedFront(id) {
  const from = lie(id)[1], s = itemSprite(id), [x, y] = spot().bed; if (!from) return;
  const top = Math.round(y + 9 - s.height); V.g.drawImage(s, 0, from, s.width, s.height - from, Math.round(x - s.width / 2), top + from, s.width, s.height - from);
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

/* ---------- the places Balou flies through. px is how far he is, g where the ground is ---------- */
function drawPlace(place, px, g, t) {
  const W = V.w, H = V.h, loop = (rate, gap, fn) => { const off = Math.floor(px * rate); for (let i = Math.floor(off / gap) - 1; i * gap - off < W + gap; i++) fn(i * gap - off, Math.abs(i)); };
  const sky = (...c) => c.forEach((k, i) => box(0, i * g / c.length, W, g / c.length + 1, k));
  const cloud = c => loop(.08, 110, (x, i) => { const y = V.top + 14 + i % 3 * 18; box(x, y, 34, 7, c); box(x + 7, y - 5, 18, 6, c); });
  const ground = (a, b, c) => { box(0, g - 8, W, H, a); box(0, g - 8, W, 2, INK); box(0, g + 16, W, H, b); loop(1, 26, (x, i) => { box(x, g + 1 + i * 7 % 12, 5, 1, c); box(x + 12, g + 22 + i * 11 % 40, 7, 2, c); }); };
  if (place === 'garden' || place === 'park') {
    const fall = place === 'park'; sky('#69b9e8', '#8fcdf0', '#bfe5f7'); cloud('#fff');
    loop(.25, 70, (x, i) => { const k = 26 + i % 3 * 10; V.g.fillStyle = fall ? '#c9b25a' : '#8fce7a'; for (let j = 0; j < 90; j += 2) { const y = Math.sin(j / 90 * Math.PI) * k; V.g.fillRect(x + j, Math.round(g - 34 - y), 2, y + 34); } });
    if (fall) loop(.55, 62, (x, i) => { box(x + 12, g - 46, 6, 40, '#7d5130'); const c = ['#e07b2e', '#d9a02e', '#3f9250'][i % 3]; box(x - 2, g - 84, 34, 34, INK); box(x - 1, g - 83, 32, 32, c); box(x + 4, g - 91, 22, 8, INK); box(x + 5, g - 90, 20, 8, c); box(x + 4, g - 78, 8, 6, '#ffffff40'); });
    else { loop(.55, 90, (x, i) => { box(x + 8, g - 70, 52, 62, INK); box(x + 9, g - 60, 50, 52, ['#fff1dc', '#f3c6b4', '#cfe3ea'][i % 3]); box(x + 4, g - 72, 60, 13, ['#e4574c', '#8656a8', '#2c6b78'][i % 3]); box(x + 18, g - 48, 12, 14, '#8fd3ee'); box(x + 40, g - 36, 12, 28, '#8a5a34'); }); loop(1, 11, x => { box(x, g - 27, 8, 19, '#fff'); box(x + 2, g - 29, 4, 2, '#fff'); box(x + 7, g - 27, 1, 19, '#d8cfc0'); }); box(0, g - 20, W, 3, '#efe6d8'); }
    ground('#e6cf9c', '#6bae4e', fall ? '#d9702f' : '#93d06f');
  } else if (place === 'roofs') {
    sky('#4a3f8c', '#8a5a9c', '#d97f8a', '#f6b27a'); box(W * .7, V.top + 12, 20, 20, '#fff0c0'); cloud('#ffffff50');
    loop(.2, 44, (x, i) => { const h = 50 + i * 37 % 60; box(x, g - h, 38, h, '#5a4470'); for (let j = 0; j < h - 14; j += 12) for (const k of [6, 16, 26]) if ((i + j + k) % 5) box(x + k, g - h + 7 + j, 5, 6, '#ffd27a'); });
    loop(.55, 95, (x, i) => { box(x, g - 40, 20, 34, INK); box(x + 1, g - 39, 18, 33, '#9d4a44'); box(x - 2, g - 46, 24, 7, '#c96a5c'); box(x + 5, g - 58 - Math.floor(t * 4 + i) % 5, 7, 6, '#ffffff50'); });
    ground('#c96a5c', '#a4503f', '#8a3f38'); loop(1, 14, x => box(x, g - 6, 1, 22, '#a4503f'));
  } else if (place === 'market') {
    sky('#8fcdf0', '#bfe5f7', '#f7e8c4'); cloud('#fff'); loop(.3, 60, (x, i) => { const h = 80 + i % 3 * 16; box(x, g - h, 56, h, ['#e8c9a0', '#d9a98a', '#c9b8d4'][i % 3]); for (let j = 10; j < h - 40; j += 20) { box(x + 10, g - h + j, 11, 12, '#6b8fa5'); box(x + 34, g - h + j, 11, 12, '#6b8fa5'); } });
    loop(.6, 84, (x, i) => { box(x + 3, g - 50, 3, 44, '#8a5a34'); box(x + 62, g - 50, 3, 44, '#8a5a34'); for (let j = 0; j < 8; j++) box(x - 1 + j * 9, g - 60, 9, 15 + j % 2 * 2, j % 2 ? '#fff' : ['#e4574c', '#2f7fb8', '#46a35c'][i % 3]); box(x + 2, g - 26, 65, 20, '#b98246'); box(x + 2, g - 26, 65, 3, '#d9a566'); put(icon('fish'), x + 10, g - 38); put(icon('fish'), x + 36, g - 38); });
    ground('#c4bcc9', '#9a90a5', '#847a92');
  } else if (place === 'alley') {
    box(0, 0, W, g, '#8f4d44'); loop(.6, 24, (x, i) => { for (let y = 4, j = 0; y < g; y += 9, j++) { box(x, y, 24, 1, '#6d3835'); box(x + (j % 2) * 12, y, 1, 9, '#6d3835'); } });
    loop(.6, 88, (x, i) => { box(x + 14, g - 104, 34, 42, INK); box(x + 16, g - 102, 30, 38, i % 3 ? '#ffd27a' : '#41506b'); box(x + 30, g - 102, 2, 38, INK); box(x + 12, g - 62, 38, 4, '#d9c3a5'); if (i % 2) { box(x + 48, g - 130, 50, 1, '#fff'); box(x + 56, g - 129, 12, 15, '#63aebf'); box(x + 74, g - 129, 14, 11, '#fff1dc'); } });
    ground('#8b8fa3', '#6d7086', '#5a5c72');
  } else {
    sky('#5fb4e4', '#8fcdf0', '#d3effa'); cloud('#fff'); box(0, g - 58, W, 52, '#3a94c9'); loop(.3, 30, (x, i) => box(x, g - 52 + i * 13 % 40, 12, 2, '#7cc6ea'));
    loop(.4, 120, (x, i) => { const y = g - 34 + Math.round(Math.sin(t * 2 + i)); box(x + 4, y, 56, 16, INK); box(x + 6, y + 1, 52, 13, ['#e4574c', '#fff', '#2c6b78'][i % 3]); box(x + 6, y + 1, 52, 3, '#ffe9b0'); box(x + 30, y - 52, 3, 52, '#8a5a34'); for (let j = 0; j < 40; j += 2) box(x + 34, y - 48 + j, j * .6, 2, '#fff1dc'); });
    ground('#c9965c', '#2f7fb8', '#a5713c'); loop(1, 20, x => box(x, g - 6, 1, 22, '#a5713c'));
  }
}
