// The clearing in front of Nine Lives Below: Balou at the cave, Mickey and Felix behind their stall.
const caveSprite = () => catCache.campcave ??= make(116, 100, p => {
  for (const [x, y, r, q] of [[24, 66, 23, 30], [93, 64, 22, 32], [40, 38, 28, 27], [77, 36, 28, 28], [58, 30, 30, 27]]) p.ell(x, y, r, q, '#857d9a', '#5a5270', '#b2a9c4');
  p.rect(3, 72, 110, 26, '#857d9a').rect(96, 72, 17, 26, '#6a6282');
  for (const [x, y, r] of [[13, 88, 11], [30, 93, 8], [103, 88, 12], [88, 94, 8], [20, 56, 8], [97, 54, 8], [33, 24, 9], [82, 21, 9], [58, 11, 10], [10, 70, 7], [107, 70, 7]]) p.ell(x, y, r, r * .8, '#968ea9', '#645c7a', '#c6bdd4');
  p.ell(58, 62, 33, 37, '#4a3f5e').rect(25, 62, 67, 38, '#4a3f5e'); for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI; p.ell(58 + Math.cos(a) * 33, 62 + Math.sin(a) * 36, 6, 5.5, i % 2 ? '#a79fb8' : '#958da8', '#645c7a', '#cfc7dc'); }
  p.ell(58, 63, 27, 30, '#1a1028').rect(31, 63, 55, 37, '#1a1028').ell(58, 72, 20, 24, '#120a1f').rect(38, 72, 41, 28, '#120a1f');
  for (const [y, w, c] of [[82, 32, '#2f2645'], [87, 40, '#43385c'], [93, 48, '#5b4f76']]) p.rect(58 - w / 2, y, w, 5, c).rect(58 - w / 2, y, w, 1, tone(c, 1.4));
  for (const x of [17, 97]) p.rect(x, 62, 3, 13, '#8a4f2a').rect(x - 2, 60, 7, 3, '#574a70');
  leaves(p, 28, 16, 13, 6, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 88, 14, 12, 6, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 57, 5, 14, 4, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 8, 94, 8, 5, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 109, 94, 7, 5, '#4f9a4a', '#2f6a4a', '#93c94f');
  for (const l of [[[24, 22], [22, 34], [24, 44]], [[93, 20], [96, 31], [94, 41]], [[46, 8], [45, 19]], [[70, 8], [72, 20]]]) p.line(l, '#4f9a4a').dots(l.map(([x, y]) => [x + 1, y - 2]), '#93c94f');
});
const stallBack = () => catCache.stallback ??= make(88, 98, p => { p.rect(6, 16, 4, 80, '#8a4f2a').rect(78, 16, 4, 80, '#8a4f2a').rect(10, 20, 68, 46, '#5a3436').tex('#5a3436', 'plank', .8).rect(10, 29, 68, 2, '#a5622f'); for (const [x, c] of [[13, '#6fc3b0'], [21, '#ff8fa3'], [36, '#ffd23c'], [44, '#8fb0f0'], [60, '#c795e4'], [68, '#8fd06a']]) p.rect(x, 23, 5, 6, c).rect(x + 1, 21, 3, 2, '#e8b26a').set(x + 1, 24, '#fff'); });
const stallFront = () => catCache.stallfront ??= make(92, 98, p => {
  p.rect(3, 64, 86, 5, '#dc9a4e').rect(3, 64, 86, 1, '#ffd08a').rect(6, 69, 80, 27, '#a5622f').tex('#a5622f', 'trunk', .9).rect(6, 69, 80, 2, '#6b3a20'); for (const x of [6, 26, 46, 66, 84]) p.rect(x, 69, 2, 27, '#7a4326'); p.rect(6, 93, 80, 3, '#7a4326');
  p.rect(28, 74, 36, 15, '#ffe9bd').rect(28, 87, 36, 2, '#d9b98f'); p.ell(46, 83, 4, 3, '#c94a3b').ell(40, 79, 1.7, 2, '#c94a3b').ell(44, 77, 1.7, 2, '#c94a3b').ell(48, 77, 1.7, 2, '#c94a3b').ell(52, 79, 1.7, 2, '#c94a3b');
  for (let i = 0; i < 11; i++) { const x = 2 + i * 8, c = i % 2 ? '#fff6e4' : '#d9483b'; p.poly([[x + 2, 3], [x + 9, 3], [x + 8, 17], [x, 17]], c).ell(x + 4, 18, 4, 4, tone(c, -.6)); } p.rect(3, 2, 87, 2, '#8a4f2a');
  p.rect(9, 57, 6, 7, '#6fc3b0').rect(10, 55, 4, 2, '#e8b26a').rect(18, 59, 8, 5, '#e8b26a').rect(18, 59, 8, 1, '#fff0c4').ell(76, 60, 5, 4, '#ffd23c', '#d9902e', '#fff0b0').rect(66, 57, 5, 7, '#ff8fa3').rect(67, 55, 3, 2, '#fff');
});
// Where everything stands: on a small screen the cave and the stall move closer together.
function campPlan() { const y = V.bot - Math.max(34, Math.round((V.bot - V.top) * .17)), w = V.w; return { y, cave: [w - 60, y - 12], stall: [46, y + 3], me: [w - 62, y + 22] }; }
const campSpots = () => { const c = campPlan(); return [['stall', "Mickey and Felix's stall", c.stall[0] - 45, c.stall[1] - 98, 90, 100], ['dive', 'Enter Nine Lives Below', c.cave[0] - 56, c.cave[1] - 98, 114, 134]]; };
function drawCamp(t, boosts) {
  const { y, cave, stall, me } = campPlan(), w = V.w, h = V.h, g = y - 34;
  V.g.drawImage(layer(['camp', w, h, V.bot, V.top], w, h, () => {
    sky(0, 0, w, g + 10, ['#1f1b4a', '#3d2f70', '#7a4a8c', '#c9688a', '#ffa87a'], 6); for (let i = 0; i < 60; i++) { const a = rnd(i) * w, b = rnd(i, 2) * g * .6; box(a, b, 1, 1, i % 3 ? '#cfc3f0' : '#fff'); if (i % 9 === 0) { box(a - 1, b, 3, 1, '#fff'); box(a, b - 1, 1, 3, '#fff'); } }
    glow(w * .24, V.top + 26, 44, '#fff0c0', .45); disc(w * .24, V.top + 26, 13, '#fff3cf'); disc(w * .24 - 4, V.top + 23, 3, '#eadcb4'); disc(w * .24 + 5, V.top + 30, 2, '#eadcb4');
    for (let k = 0; k < 3; k++) { const c = ['#8a5488', '#5f4478', '#3f3a66'][k]; for (let x = 0; x < w; x++) { const q = Math.round(g - 34 + k * 14 - Math.sin(x / (30 - k * 5) + k * 2) * 7); box(x, q, 1, g - q + 12, c); } for (let i = 0; i < 9; i++) { const s = far(treeSprite(i % 2 ? 0 : 4, k > 1), c, .8 - k * .14); stand(s, (i + .5 * (k % 2)) * w / 7.5, g - 22 + k * 15 + rnd(i, k) * 5); } }
    for (let j = g; j < h; j++) for (let x = 0; x < w; x++) { const n = Math.sin(x / 17 + j / 23) + Math.sin(j / 13 - x / 31), q = bayer(x, j) - .5; box(x, j, 1, 1, j === g ? '#8fc060' : n + q * .8 > .9 ? '#6ba552' : n + q * .8 < -.8 ? '#46814a' : '#57934c'); }
    // the sandy path, from the front of the picture into the cave
    for (let j = cave[1] - 3; j < h; j++) { const d = j - cave[1], half = 24 + d * .5, cx = cave[0] - d * .12; for (let x = Math.floor(cx - half); x < cx + half; x++) { const e = Math.min(x - (cx - half), cx + half - x); if (e < 3 && rnd(x >> 1, j >> 1) > .5) continue; box(x, j, 1, 1, e < 2 ? '#94704f' : rnd(x, j) > .95 ? '#a88560' : rnd(x + 5, j) > .96 ? '#e8cf9c' : '#cba878'); } }
    for (let i = 0; i < 70; i++) { const x = rnd(i, 5) * w, j = g + 4 + rnd(i, 6) * (h - g); if (Math.abs(x - cave[0]) < 40 + (j - cave[1]) * .5) continue; box(x, j, 1, 3, '#8fc060'); box(x + 2, j + 1, 1, 2, '#8fc060'); if (i % 4 === 0) { const k = ['#ff9fc0', '#fff', '#ffd23c'][i % 3]; box(x - 1, j - 1, 3, 1, k); box(x, j - 2, 1, 3, k); } }
    shadow(cave[0], cave[1], 56); stand(caveSprite(), cave[0], cave[1] + 2);
  }), 0, 0);
  // light from the torches, and somebody looking out
  for (const s of [-41, 40]) { const x = cave[0] + s, q = cave[1] - 40, f = Math.floor(t * 9 + s) % 3; glow(x, q - 3, 26 + f, '#ff9a4a', .42); disc(x, q - 2, 3, '#ff8f3c', 4 + f * .6); disc(x, q - 1, 2, '#ffe08a', 2 + f * .4); box(x + f - 1, q - 8 - f, 1, 2, '#ffb05a'); }
  if (t % 7 > 1.2) for (const [x, q, k] of [[-9, -34, 0], [10, -42, 1.7]]) if ((t + k) % 3.4 > .16) { const e = cave[0] + x + Math.round(Math.sin(t * .6 + k)); box(e - 4, cave[1] + q, 3, 3, '#ffd23c'); box(e + 2, cave[1] + q, 3, 3, '#ffd23c'); box(e - 3, cave[1] + q, 1, 3, INK); box(e + 3, cave[1] + q, 1, 3, INK); }
  // the stall with its two keepers
  const [sx, sy] = stall; shadow(sx, sy, 42); stand(stallBack(), sx, sy + 1); const hop = Math.abs(Math.sin(t * 2.6)) * (Math.sin(t * .7) > .55 ? 4 : 0);
  stand(catSprite('mickey', 'sit', t % 5.1 < .14 ? 'shut' : boosts ? 'happy' : 'open', Math.floor(t * 2) % 4), sx - 17, sy - 9); stand(catSprite('felix', 'sit', t % 3.7 < .13 ? 'shut' : 'open', Math.floor(t * 3) % 4), sx + 18, sy - 9 - hop, true);
  stand(stallFront(), sx, sy + 1); glow(sx, sy - 66, 30, '#ffd08a', .22);
  shadow(me[0], me[1], 15); stand(catSprite('balou', 'sit', t % 4.3 < .13 ? 'shut' : 'open', Math.floor(t * 2.5) % 4), me[0], me[1] + 2);
  for (let i = 0; i < 9; i++) { const a = Math.sin(t * 1.6 + i * 2.1); if (a < 0) continue; const x = rnd(i, 71) * w + Math.sin(t * .5 + i) * 9, q = g - 30 + rnd(i, 72) * 70 + Math.cos(t * .7 + i * 2) * 6; glow(x, q, 5, '#e8ff9a', .5 * a > .25 ? .5 : .25); box(x, q, 1, 1, '#faffd0'); }
  V.g.drawImage(vignette(w, h, .9), 0, 0);
}
