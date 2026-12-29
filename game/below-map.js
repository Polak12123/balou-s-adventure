// The map of Nine Lives Below: a cut through the ground. The caves are laid out on small blocks, every room is a little scene.
// BelowMap.ground() paints what stands still once, BelowMap.paint() adds everything that moves. The tools are in art.js and below-art.js.
const BelowMap = (() => {
  const B = 4, STEP = 58, TOP = 112, RW = 18, UP = 17, DOWN = 15;   // block size, distance between rooms, half a room
  const Y = r => TOP + r * STEP + (r === ROWS - 1 ? 46 : 0), X = (r, c, w) => r === ROWS - 1 ? Math.round(w / 2) : Math.round(w * (.135 + c * .243) + ((r * 7 + c * 5) % 5 - 2) * 1.2), H = Y(ROWS - 1) + 60;
  const START = 58;   // where Balou stands before the first room
  const LOOK = [
    { band: ['#7a4c38', '#6b4140', '#583848', '#48304f', '#3a2a50'], stone: ['#94705f', '#87626a', '#6f5878'], back: '#241738', back2: '#33214a', cap: ['#8fd46a', '#4f9a4a', '#2f6b48'], beam: '#b87333', lamp: '#ffb84a', drip: '#7d5848' },
    { band: ['#2f7f8c', '#2a7084', '#256078', '#22506c', '#1f4260'], stone: ['#6fb8b0', '#5aa3a8', '#4a8c9c'], back: '#0f2440', back2: '#173655', cap: ['#d8f5e4', '#8fcfc4', '#4a8c94'], beam: '#a9d4c8', lamp: '#8ff0e0', drip: '#6cc5e4' },
    { band: ['#7c4338', '#6d3a3c', '#5c3140', '#4b2a42', '#3c2340'], stone: ['#a3654c', '#8f5450', '#754858'], back: '#200f24', back2: '#351a30', cap: ['#e0a078', '#a86a58', '#6d4250'], beam: '#8f86a5', lamp: '#ff8a3c', drip: '#8f86a5' },
  ];
  const TINT = { fight: ['#5c3a4a', '#7a4a4c'], elite: ['#5e1a34', '#8f2a3a'], rest: ['#7a5a3a', '#c08a48'], stash: ['#5e4430', '#96703a'], shop: ['#2f5548', '#47785a'], event: ['#4a2f7d', '#6d48b0'] };

  /* ---------- things buried in the ground ---------- */
  const BURIED = [
    [[24, 9, p => { p.rect(4, 3, 15, 3, '#efe2cc').rect(4, 5, 15, 1, '#c9b3a8'); for (const [x, y] of [[3, 2], [3, 6], [20, 2], [20, 6]]) p.ell(x, y, 2, 2, '#efe2cc', '#c9b3a8', '#fff8ea'); }],
     [30, 13, p => { p.rect(6, 6, 16, 1, '#efe2cc'); for (let i = 0; i < 5; i++) p.line([[9 + i * 3, 2 + (i === 4 ? 1 : 0)], [8 + i * 3, 10 - (i === 4 ? 1 : 0)]], '#efe2cc'); p.poly([[22, 2], [28, 6], [22, 10]], '#efe2cc').set(24, 5, '#3a2648').poly([[1, 1], [6, 6], [1, 11]], '#d9c6b8'); }],
     [19, 18, p => { orb(p, 9, 8, 7, 7, '#e05a8a', .05); p.line([[4, 6], [9, 3], [14, 7]], '#ffb3cc').line([[3, 10], [9, 8], [15, 10]], '#b83a6a').line([[14, 13], [17, 16], [12, 16]], '#e05a8a'); }],
     [22, 20, p => { drum(p, 4, 7, 14, 11, '#b8703a', 1); p.rect(3, 5, 16, 3, '#d98f4a').rect(3, 5, 16, 1, '#f0b878'); for (const [x, y] of [[7, 4], [11, 3], [15, 4], [9, 2]]) p.ell(x, y, 2, 2, '#ffc93c', '#d39a22', '#fff1a8'); }],
     [20, 14, p => { for (const [x, h, c] of [[5, 7, '#8fd8f0'], [10, 11, '#b99af5'], [15, 6, '#f5a3dc']]) p.poly([[x - 3, 12], [x - 2, 13 - h + 2], [x, 13 - h], [x + 3, 13 - h + 3], [x + 3, 12]], c).poly([[x, 12], [x, 13 - h], [x + 3, 13 - h + 3], [x + 3, 12]], tone(c, -1.2)); }],
     [26, 14, p => { p.ell(12, 8, 8, 4.5, '#a89ab5', '#7a6d8f', '#d0c5dc').ell(6, 4, 2.5, 2.5, '#f0a8b8').set(5, 8, '#2a1530').set(3, 9, '#f08a9a').line([[20, 8], [23, 5], [24, 8]], '#e2604a'); }]],
    [[24, 20, p => { p.ell(11, 13, 9, 5.5, '#ffd23c', '#e0982a', '#fff3b0').ell(7, 6, 5, 5, '#ffd23c', '#e0982a', '#fff3b0').rect(1, 6, 3, 2, '#f08030').set(6, 5, '#2a1530').line([[11, 12], [15, 14], [18, 11]], '#e0982a'); }],
     [30, 13, p => { p.rect(6, 6, 16, 1, '#d8f0ea'); for (let i = 0; i < 5; i++) p.line([[9 + i * 3, 2 + (i === 4 ? 1 : 0)], [8 + i * 3, 10 - (i === 4 ? 1 : 0)]], '#d8f0ea'); p.poly([[22, 2], [28, 6], [22, 10]], '#d8f0ea').set(24, 5, '#173655').poly([[1, 1], [6, 6], [1, 11]], '#a9d4d0'); }],
     [18, 16, p => { p.poly([[2, 12], [3, 5], [9, 1], [15, 5], [16, 12]], '#f5b3c5'); for (const x of [5, 9, 13]) p.line([[x, 4], [9, 13]], '#d9789a'); p.rect(6, 12, 7, 2, '#f5b3c5'); }],
     [19, 18, p => { p.poly([[9, 1], [12, 6], [17, 7], [13, 11], [15, 16], [9, 13], [3, 16], [5, 11], [1, 7], [6, 6]], '#ff8f5a').dots([[9, 5], [9, 9], [6, 9], [12, 9], [9, 11]], '#ffd0a0'); }],
     [20, 18, p => { for (const [x, h, c] of [[5, 9, '#7ad8f0'], [10, 15, '#a5f0ea'], [15, 8, '#a58af0']]) p.poly([[x - 3, 16], [x - 2, 17 - h + 2], [x, 17 - h], [x + 3, 17 - h + 3], [x + 3, 16]], c).poly([[x, 16], [x, 17 - h], [x + 3, 17 - h + 3], [x + 3, 16]], tone(c, -1.2)); }],
     [22, 14, p => { slab(p, 2, 4, 17, 8, '#f5b3d5', 2); p.rect(6, 7, 9, 1, '#d9789a').ell(5, 3, 2, 2, '#fff').ell(10, 2, 2, 2, '#e8f8ff').ell(15, 3, 1.5, 1.5, '#fff'); }]],
    [[24, 24, p => { for (let i = 0; i < 8; i++) { const a = i * .785; p.rect(Math.round(11 + Math.cos(a) * 9) - 2, Math.round(11 + Math.sin(a) * 9) - 2, 5, 5, '#a08fb0'); } p.ell(11, 11, 8, 8, '#a08fb0', '#6d5f84', '#d5c9e0').ell(11, 11, 3, 3, '#351a30'); }],
     [22, 16, p => { for (const [x, y, r] of [[6, 10, 5], [13, 8, 6], [17, 11, 4]]) orb(p, x, y, r, r * .8, '#54465f', .06); p.dots([[9, 7], [14, 5], [15, 11], [5, 11]], '#ff9a4a').rect(11, 9, 3, 1, '#ffd05a'); }],
     [28, 11, p => { p.rect(7, 4, 13, 3, '#b8aec8').rect(7, 4, 13, 1, '#e0d8ea').ell(5, 5, 4, 4, '#b8aec8', '#8a7f9f').rect(1, 4, 4, 3, null).ell(22, 5, 4, 4, '#b8aec8', '#8a7f9f').ell(22, 5, 1.5, 1.5, '#351a30'); }],
     [20, 20, p => { p.ell(9, 9, 8, 8, '#e0b45a', '#a8732c', '#ffe6a0').ell(9, 9, 6, 6, '#fff3d8').line([[9, 9], [13, 5]], '#d9483b', 2).dots([[5, 9], [6, 6], [9, 4], [13, 9]], '#5a3a3a'); }],
     [18, 20, p => { p.poly([[8, 1], [13, 8], [15, 13], [12, 18], [5, 18], [2, 13], [5, 8]], '#ff7a2c').poly([[8, 7], [11, 12], [10, 17], [6, 17], [5, 12]], '#ffc93c').rect(7, 13, 3, 4, '#fff3b0'); }],
     [22, 12, p => { for (const [x, y] of [[4, 5], [12, 4], [17, 7]]) { slab(p, x - 3, y - 2, 7, 5, '#b8aec8', 1); p.rect(x - 1, y + 2, 3, 5, '#8a7f9f').rect(x - 1, y + 4, 3, 1, '#6d5f84'); } }]],
  ];
  const buried = (f, i) => catCache[`mb${f}-${i}`] ??= sculpt(...BURIED[f][i]);

  /* ---------- who and what waits in the rooms, 34 x 28, two frames ---------- */
  const eyes = (p, x, y, gap = 7, r = 2.6) => { for (const s of [0, gap]) p.ell(x + s, y, r, r, '#fff8e8').rect(x + s - 1, y, 2, 2, '#1d1022'); p.line([[x - 2, y - 4], [x + 2, y - 2]], '#2a1530', 2).line([[x + gap + 2, y - 4], [x + gap - 2, y - 2]], '#2a1530', 2); };
  const teeth = (p, x, y, w) => { p.rect(x, y, w, 3, '#4a1230'); for (let i = 1; i < w; i += 3) p.set(x + i, y, '#fff').set(x + i, y + 1, '#fff'); };
  const swords = p => { for (const [x, d] of [[24, 1], [33, -1]]) { p.line([[x, 17], [x + d * 7, 24]], '#e8f0f8', 2).line([[x + d * 5, 25], [x + d * 8, 22]], '#ffc93c').set(x + d * 8, 26, '#8a4f2a').set(x + d * 9, 26, '#8a4f2a'); } };
  const MINI = [
    [ // cellar: a goose, a dust bunny
      (p, f) => { p.ell(18, 21 - f, 9, 6, '#fff3e0', '#cdb9c0', '#fff'); p.poly([[25, 18 - f], [31, 14 - f], [27, 23 - f]], '#e8d8d0'); limb(p, [[12, 19 - f], [10, 13 - f], [11, 7 - f]], 6, 5, '#fff3e0'); p.ell(11, 7 - f, 4.5, 4, '#fff3e0', '#cdb9c0', '#fff').poly([[7, 6 - f], [1, 8 - f + f], [7, 9 - f]], '#f09433').rect(9, 6 - f, 2, 2, '#1d1022').line([[8, 4 - f], [12, 5 - f]], '#2a1530').rect(15, 26 - f, 2, 2 + f, '#e07f2a').rect(20, 26 - f, 2, 2 + f, '#e07f2a').rect(5, 11, 1, 1, '#ffb4b4'); },
      (p, f) => { for (const x of [11, 20]) limb(p, [[x, 13], [x + (x < 15 ? -1 : 2), 4 + f * 2]], 5, 3, '#a596b8'); for (let i = 0; i < 11; i++) { const a = i * .571; tuft(p, 16 + Math.cos(a) * 9, 18 + f + Math.sin(a) * 7, Math.cos(a) * 4, Math.sin(a) * 3, '#8d7da5', 5); } orb(p, 16, 18 + f, 10, 8.5 - f, '#a596b8', .05); eyes(p, 12, 16 + f); teeth(p, 12, 21 + f, 8); }],
    [ // baths: a frog, a soap bubble with a temper
      (p, f) => { p.ell(16, 21, 11, 6 + f, '#5fb45a', '#357f4a', '#b5e07a').ell(9, 11 - f, 4.5, 4.5, '#5fb45a', '#357f4a', '#b5e07a').ell(23, 11 - f, 4.5, 4.5, '#5fb45a', '#357f4a', '#b5e07a'); p.ell(16, 16 - f, 11, 6, '#5fb45a', '#357f4a', '#b5e07a'); for (const x of [9, 23]) p.ell(x, 10 - f, 2.6, 2.6, '#fff3a8').rect(x - 1, 10 - f, 3, 1, '#1d1022'); p.rect(8, 17 - f, 17, 1, '#234f3a').rect(10, 19 - f, 13, 3, '#e8f0b0').ell(7, 26, 4, 2, '#4a9a4f').ell(25, 26, 4, 2, '#4a9a4f').ell(16, 5 - f, 4, 2.4, '#fff').ell(20, 6 - f, 3, 2, '#e8f8ff'); },
      (p, f) => { orb(p, 16, 14 - f, 11, 11, '#8fd0f0', .12); p.ell(12, 8 - f, 3, 2, '#fff').rect(22, 18 - f, 2, 2, '#f5b3e0').rect(20, 21 - f, 3, 1, '#c5a8f5'); eyes(p, 13, 13 - f); teeth(p, 12, 19 - f, 8); p.ell(28, 23 + f, 2, 2, '#c5ecfa').ell(4, 24, 1.6, 1.6, '#c5ecfa').ell(30, 5, 1.6, 1.6, '#c5ecfa'); }],
    [ // boiler room: a spark, a wind-up mouse
      (p, f) => { p.poly([[16, 0 + f], [22, 8], [27, 6 + f], [27, 18], [23, 26], [9, 26], [5, 18], [6, 8 - f], [11, 9]], '#ff7a2c').poly([[16, 7 + f], [21, 14], [23, 20], [20, 26], [12, 26], [9, 20], [11, 14]], '#ffc05a'); eyes(p, 13, 16); teeth(p, 12, 21, 8); },
      (p, f) => { p.ell(18, 20, 11, 7, '#a89ac0', '#6d5f8a', '#dcd2ea').ell(10, 11, 4.5, 4.5, '#a89ac0', '#6d5f8a').ell(10, 11, 2, 2, '#f0a8b8').ell(20, 10, 4.5, 4.5, '#a89ac0', '#6d5f8a').ell(20, 10, 2, 2, '#f0a8b8'); eyes(p, 10, 17, 6, 2.3); p.set(6, 21, '#f08a9a').set(5, 21, '#f08a9a').rect(24, 11 - f, 2, 5 + f, '#ffc93c'); slab(p, 21 + f, 7 - f, 8 - f * 2, 5, '#ffc93c', 1); p.line([[28, 21], [32, 19 + f * 3], [33, 23]], '#e2604a').ell(12, 26, 2.5, 2, '#5a4a6e').ell(24, 26, 2.5, 2, '#5a4a6e'); teeth(p, 9, 22, 7); }],
  ];
  const BOX = [['#8a5cc0', '#ffc93c'], ['#2f9a9a', '#ff8fb0'], ['#d9487a', '#8ff0e0']];
  // The question mark jumps right out of the room.
  const QUEST = ['.#####..', '#######.', '###.####', '##...###', '.....###', '....###.', '...###..', '...###..', '........', '...###..', '...###..'];
  const quest = v => catCache['mq' + v] ??= make(14, 17, p => { const c = ['#ffd23c', '#ffe06a', '#ffd23c'][v % 3], put1 = (dx, dy, k) => QUEST.forEach((l, y) => [...l].forEach((q, x) => q === '#' && p.set(x + 3 + dx, y + 2 + dy, k))); put1(1, 1, '#e0862a'); put1(0, 0, c); QUEST.forEach((l, y) => [...l].forEach((q, x) => q === '#' && (QUEST[y - 1]?.[x] !== '#') && p.set(x + 3, y + 2, '#fffbe0'))); for (let y = 0; y < 17; y++) for (let x = 0; x < 14; x++) if (!p.get(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => p.get(x + a, y + b)?.length === 7 && p.get(x + a, y + b) !== '#4a1a4e')) p.set(x, y, '#4a1a4e'); }, null);
  const NODE = {
    // Something is in the box, and it can't wait.
    event: (p, f, v) => {
      const [c, d] = BOX[v % 3], y = f ? 0 : 3; slab(p, 5, 17, 24, 11, c, 1); p.rect(15, 17, 4, 11, d).rect(15, 17, 1, 11, tone(d, 1.5)); p.rect(7, 13, 20, 5, '#1d1033');
      for (const x of [10, 22]) p.ell(x + (x < 15 ? 0 : 1), 15, 2, 1.8, '#fff3a8').rect(x + (f ? 0 : 1), 15, 1, 1, '#1d1022');
      p.poly([[3, 17], [1, 11], [4, 9], [7, 15]], tone(c, .7)).poly([[31, 17], [33, 11], [30, 9], [27, 15]], tone(c, -.7));
      const bits = ['#ff7aa5', '#7ad8f0', '#8fe07a', '#ffffff']; [[4, 4], [28, 3], [7, 8], [26, 8], [2, 7], [31, 6]].forEach(([a, b], i) => p.rect(a, b + (i + f) % 2 * 2, 2, 1 + i % 2, bits[i % 4]));
    },
    stash: (p, f) => { for (const [x, y] of [[4, 26], [8, 27], [28, 26], [31, 27], [25, 27]]) p.ell(x, y, 2.5, 1.6, '#ffc93c', '#c98a1f', '#fff1a8'); p.poly([[6, 13], [8, 3], [26, 3], [28, 13]], '#a8622f').rect(8, 3, 18, 1, '#e8b26a').poly([[9, 12], [10, 6], [24, 6], [25, 12]], '#3a1c30'); for (const [x, y, c] of [[10, 13, '#ffc93c'], [14, 11, '#ffc93c'], [18, 12, '#5fd6d0'], [22, 11, '#ffc93c'], [25, 13, '#ff7aa5'], [16, 9, '#ffe06a'], [20, 9, '#ffc93c']]) p.ell(x, y, 2.6, 2.4, c, tone(c, -1.2), tone(c, 2)); slab(p, 5, 14, 24, 13, '#b8703a', 1); for (const x of [8, 24]) p.rect(x, 14, 2, 13, '#d99a2f').rect(x, 14, 1, 13, '#f5c860'); slab(p, 14, 15, 6, 6, '#ffc93c', 1); p.rect(16, 17, 2, 3, '#4a2430'); const s = f ? [[29, 5], [5, 7]] : [[13, 2], [31, 10]]; for (const [x, y] of s) p.rect(x - 1, y, 3, 1, '#fff').rect(x, y - 1, 1, 3, '#fff'); },
    shop: (p, f) => { orb(p, 17, 14 + f, 6, 6, '#7d6a84', .06); p.ell(17, 16 + f, 3, 2, '#f08a9a'); for (const x of [14, 20]) p.ell(x, 12 + f, 2.4, 2.4, '#ffc93c').ell(x, 12 + f, 1.4, 1.4, '#e8fbff'); for (const x of [3, 29]) p.rect(x, 7, 2, 20, '#8a4f2a'); for (let i = 0; i < 6; i++) p.rect(1 + i * 5.4, 1, 6, 6, i % 2 ? '#fff0d8' : '#4fa05a').ell(3.5 + i * 5.4, 7, 2.6, 2.4, i % 2 ? '#e0c8a8' : '#3a7f4a'); p.rect(1, 1, 32, 1, '#d8f0b0'); slab(p, 2, 19, 30, 9, '#b8763c', 1); p.rect(2, 19, 30, 1, '#f0bd7a'); for (const [x, c] of [[7, '#e2604a'], [26, '#5fb4dc']]) p.ell(x, 17, 2.5, 2.5, c, tone(c, -1), '#fff').rect(x - 1, 13, 2, 2, '#c98a4c'); p.ell(17, 24, 3, 3, '#ffc93c', '#d39a22', '#fff1a8'); },
    rest: (p, f) => { for (let i = 0; i < 8; i++) { const a = i * .785 + f * .39; p.line([[17 + Math.cos(a) * 8, 10 + Math.sin(a) * 7.5], [17 + Math.cos(a) * 10.5, 10 + Math.sin(a) * 9.5]], '#ffb545', 2); } p.ell(17, 10, 6.5, 6.5, '#ffd34a', '#ef9d1c', '#fff3b0').line([[13, 10], [14, 11], [15, 10]], '#8a4a1a').line([[19, 10], [20, 11], [21, 10]], '#8a4a1a').rect(16, 13, 3, 1, '#8a4a1a').rect(12, 12, 2, 1, '#ff9a7a').rect(21, 12, 2, 1, '#ff9a7a'); orb(p, 17, 24, 14, 4, '#d9483b', .06); p.ell(17, 22.5, 9, 2, '#f08a62').set(2, 24, '#ffc93c').set(32, 24, '#ffc93c').set(2, 26, '#ffc93c').set(32, 26, '#ffc93c'); },
    elite: (p, f) => { p.poly([[7, 12], [1, 6], [1, 0], [5, 4], [12, 7]], '#f5e2c5').poly([[27, 12], [33, 6], [33, 0], [29, 4], [22, 7]], '#f5e2c5'); for (let i = 0; i < 9; i++) { const a = 3.4 + i * .32; tuft(p, 17 + Math.cos(a) * 10, 16 + Math.sin(a) * 9, Math.cos(a) * 4, Math.sin(a) * 4, '#8f1f3a', 5); } orb(p, 17, 17, 12, 10.5, '#cf3350', .05); p.poly([[8, 12], [15, 15], [9, 18]], '#ffe06a').poly([[26, 12], [19, 15], [25, 18]], '#ffe06a').rect(11, 15, 2, 2, '#4a0f28').rect(21, 15, 2, 2, '#4a0f28'); p.rect(10, 21, 14, 3 + f * 2, '#3a0a24'); for (let i = 0; i < 4; i++) p.poly([[10 + i * 4, 21], [13 + i * 4, 21], [11.5 + i * 4, 24]], '#fff6e0'); if (f) p.rect(15, 25, 4, 1, '#ff7a9a'); },
  };
  const node = (floor, type, f, v) => catCache[`mn${type === 'fight' ? floor : ''}${type}${f}-${v % 6}`] ??= sculpt(38, 29, p => type === 'fight' ? (MINI[floor][v % 2](p, f), swords(p)) : NODE[type](p, f, v));
  // A tiny Balou who walks over the map.
  const tiny = (f, blink) => catCache[`mt${f}${blink}`] ??= (() => { const p = new Px(28, 30), c = '#2f2838', d = '#1b1624', l = '#4d4360';
    limb(p, [[19, 25], [24, 23], [24, 16 + f * 2]], 4, 3, c); p.ell(13, 22, 7, 7, c, d, l).rect(8, 26, 3, 3 - f, d).rect(15, 26 + f, 3, 3 - f, d); p.ell(13, 12, 9, 7.5, c, d, l); for (const s of [0, 1]) p.poly(s ? [[15, 7], [21, 0], [22, 10]] : [[11, 7], [5, 0], [4, 10]], c).poly(s ? [[18, 6], [20, 3], [21, 8]] : [[8, 6], [6, 3], [5, 8]], '#8a5a72');
    for (const x of [9, 17]) blink ? p.rect(x - 2, 13, 5, 1, '#c8c83a') : p.rect(x - 1, 10, 3, 5, '#d8d64a').rect(x - 2, 11, 5, 3, '#d8d64a').rect(x, 11, 1, 3, '#15101c').set(x - 1, 11, '#ffffe0').rect(x - 1, 14, 3, 1, '#a8a432'); p.set(13, 15, '#c98a9a').rect(12, 19, 3, 3, '#f5f0ea').set(13, 22, '#f5f0ea'); p.outline(INK, '#8d80b0'); return p.canvas(); })();

  /* ---------- ways between the rooms ---------- */
  const way = (x0, y0, x1, y1) => { const out = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.5); for (let i = 0; i <= n; i++) { const u = i / n, e = u * u * (3 - 2 * u); out.push([x0 + (x1 - x0) * e, y0 + (y1 - y0) * u]); } return out; };
  const wayTo = (r, c, m, w) => way(r < 0 ? w / 2 : X(r, c, w), r < 0 ? START : Y(r) + 11, X(r + 1, m, w), Y(r + 1) - (r + 1 === ROWS - 1 ? 34 : 11));
  const ways = (t, w) => { const l = []; t.map[0].forEach((n, k) => n && l.push(wayTo(-1, 0, k, w))); t.map.forEach((row, r) => row.forEach((n, c) => n && n.next.forEach(m => l.push(wayTo(r, c, m, w))))); return l; };

  /* ---------- everything that stands still ---------- */
  function ground(t, w) {
    const F = t.floor, L = LOOK[F], h = H;
    return layer(['cave', F, w, t.map.map(r => r.map(n => n ? n.type[0] + n.next : '-').join()).join('/')], w, h, () => {
      const R = (a, b = 0) => rnd(a + F * 17, b), cw = Math.ceil(w / B), ch = Math.ceil(h / B), open = new Uint8Array(cw * ch), at = (i, j) => i < 0 || j < 0 || i >= cw || j >= ch ? 0 : open[j * cw + i], dig = (x, y, rx, ry = rx) => { for (let j = Math.floor((y - ry) / B); j <= (y + ry) / B; j++) for (let i = Math.floor((x - rx) / B); i <= (x + rx) / B; i++) if (i >= 0 && j >= 0 && i < cw && j < ch && ((i * B + 2 - x) / rx) ** 2 + ((j * B + 2 - y) / ry) ** 2 <= 1.15) open[j * cw + i] = 1; };
      const list = ways(t, w); for (const l of list) for (const [x, y] of l) dig(x, y, 7);
      const rooms = t.map.flatMap((row, r) => row.map((n, c) => n && { n, r, c, x: X(r, c, w), y: Y(r) })).filter(Boolean), boss = rooms.find(q => q.n.type === 'boss');
      for (const q of rooms) if (q !== boss) for (let j = Math.floor((q.y - UP) / B); j < (q.y + DOWN) / B; j++) for (let i = Math.floor((q.x - RW) / B); i < (q.x + RW) / B; i++) if (i >= 0 && i < cw) { const cx = Math.abs(i * B + 2 - q.x) > RW - 3, cy = j * B < q.y - UP + 3; if (!(cx && cy)) open[j * cw + i] = 1; }
      dig(boss.x, boss.y - 2, 74, 52); for (let i = Math.floor((boss.x - 70) / B); i < (boss.x + 70) / B; i++) for (let j = Math.floor((boss.y + 14) / B); j < (boss.y + 46) / B; j++) if (i >= 0 && i < cw) open[j * cw + i] = 1;
      if (F) dig(w / 2, START - 16, 34, 26);
      const grass = 48, solid = (x, y, a, b) => { for (let j = Math.floor(y / B); j <= (y + b) / B; j++) for (let i = Math.floor(x / B); i <= (x + a) / B; i++) if (i < 0 || j < 0 || i >= cw || j >= ch || at(i, j)) return false; return true; };
      const bandAt = (x, y) => Math.max(0, Math.min(4, Math.floor((y - 40 + Math.sin(x / 21 + F) * 7 + Math.sin(x / 8) * 3) / (h - 40) * 5)));

      // The ground itself, in layers with chunky edges.
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const x = i * B, y = j * B, b = bandAt(x, y), k = R(i, j), c = L.band[b]; box(x, y, B, B, k > .86 ? tone(c, .45) : k < .13 ? tone(c, -.5) : c); if (bandAt(x, y - B) !== b) box(x, y, B, 1, tone(L.band[Math.max(0, b - 1)], .7)); if (R(j, i) > .93) { box(x + 1, y + 1, 2, 1, tone(c, 1.3)); box(x + 1, y + 2, 2, 1, tone(c, -1)); } }
      const stone = (x, y, a, b, c) => { box(x + 1, y, a - 2, b, c); box(x, y + 1, a, b - 2, c); box(x + 1, y, a - 2, 1, tone(c, 1.4)); box(x, y + 1, 1, b - 2, tone(c, .8)); box(x + 1, y + b - 1, a - 2, 1, tone(c, -1.5)); box(x + a - 1, y + 1, 1, b - 2, tone(c, -1)); };
      if (F === 0) for (let i = 0; i < 150; i++) { const a = 6 + Math.floor(R(i, 1) * 9), b = 5 + Math.floor(R(i, 2) * 5), x = Math.floor(R(i, 3) * w), y = 56 + Math.floor(R(i, 4) * (h - 60)); stone(x, y, a, b, mix(L.stone[i % 3], L.band[bandAt(x, y)], .45)); }
      if (F === 1) for (let y = 0, j = 0; y < h; y += 12, j++) for (let x = (j % 2) * -11, i = 0; x < w; x += 22, i++) if (R(i, j) > .3) { const c = mix(L.stone[(i + j) % 3], L.band[bandAt(x, y)], .5); stone(x + 1, y + 1, 21, 11, c); if (R(j, i) > .72) for (let k = 0; k < 4; k++) box(x + 6 + k * 2, y + 2 + k * 2, 1, 2, tone(c, -1.6)); else if (R(i + 9, j) > .8) for (let k = 0; k < 9; k++) box(x + 4 + k % 3 * 5, y + 3 + Math.floor(k / 3) * 3, 4, 2, ['#f2c96a', '#e8866a', '#f7efd0', '#5fc4c0'][(k + i) % 4]); }
      if (F === 2) { for (let y = 0, j = 0; y < h; y += 24, j++) for (let x = (j % 2) * -16, i = 0; x < w; x += 32, i++) { const c = mix(L.stone[(i + j) % 3], L.band[bandAt(x, y)], .55); if (R(i, j) > .3) { stone(x + 1, y + 1, 31, 23, c); for (const [a, b] of [[3, 3], [27, 3], [3, 19], [27, 19]]) { box(x + a, y + b, 2, 2, tone(c, -1.3)); box(x + a, y + b, 1, 1, tone(c, 1.6)); } if (R(j, i) > .7) for (let k = 0; k < 4; k++) box(x + 9, y + 7 + k * 3, 14, 1, tone(c, -1.6)); else if (R(j, i) < .2) for (let k = 0; k < 7; k++) box(x + 6 + k, y + 14 - (k * 5 % 4), 2, 1, '#c8663c'); } }
        for (let i = 0; i < 6; i++) { let x = R(i, 5) * w, y = 70 + i * h / 6.5; for (let k = 0; k < 26; k++) { box(x - 1, y - 1, 5, 4, '#6d1f2c'); box(x, y, 3, 2, k % 4 ? '#ff7a2c' : '#ffd05a'); x += R(i, k) > .35 ? 2 : -2; y += R(k, i) > .45 ? 2 : 0; } } }
      if (F === 0) { for (let i = 0; i < 7; i++) { let x = R(i, 6) * w, n = 24 + R(i, 7) * 50; for (let k = 0; k < n; k++) { const q = k < n * .4 ? 3 : 2; box(x, grass + k, q, 1, '#8a5c42'); box(x, grass + k, 1, 1, '#b8805a'); if (k % 3 === 0) x += R(i, k) > .5 ? 1 : -1; if (k > 9 && k % 11 === 0) { box(x - 4, grass + k, 4, 1, '#8a5c42'); box(x - 5, grass + k + 1, 1, 3, '#8a5c42'); } } } }
      else { const y0 = 90, c = F === 1 ? '#5fb0a8' : '#b06f42'; for (let i = 0; i < 4; i++) { const y = y0 + i * 142 + R(i, 8) * 30; for (let k = 0; k < 9; k++) box(0, y + k, w, 1, tone(c, [0, 2, 1.4, .6, 0, 0, -.8, -1.4, -2][k])); for (let x = 10 + i * 9; x < w; x += 46) { box(x, y - 2, 6, 13, tone(c, -.4)); box(x, y - 2, 6, 1, tone(c, 2)); box(x, y - 2, 1, 13, tone(c, 1)); box(x + 5, y - 2, 1, 13, tone(c, -1.6)); } } }

      // Holes: dark, with a hint of a wall far behind.
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) if (at(i, j)) { const x = i * B, y = j * B; box(x, y, B, B, L.back); if ((i + (j >> 1) % 2 * 2) % 4 !== 3 && j % 2 && R(i >> 2, j) > .45) { box(x, y - 2, B, 5, L.back2); box(x, y - 2, B, 1, tone(L.back2, .5)); } }
      // Rooms get light and a floor of their own.
      for (const q of rooms) { if (q === boss) continue; const [a, b] = TINT[q.n.type], x = q.x, y = q.y; for (let k = -UP + 3; k < DOWN - 2; k++) box(x - RW + 3, y + k, RW * 2 - 6, 1, a); disc(x, y + 1, 15, mix(a, b, .5), 14); disc(x, y + 2, 11, b, 11);
        if (q.n.type === 'event') for (let i = 0; i < 7; i++) box(x - 15 + R(i, x) * 30, y - 12 + R(x, i) * 20, i % 3 ? 1 : 2, i % 3 ? 1 : 2, ['#ffe06a', '#d9b8ff', '#8ff0e0'][i % 3]);
        if (q.n.type === 'rest') for (let k = -UP + 3; k < DOWN - 2; k++) box(x - 4 - k * .3 - 6, y + k, 16 + k * .3, 1, '#ffd98a40');
        if (q.n.type === 'shop') for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(x + s * 14 + k - 2, y - 13, 1, 24, k % 2 ? '#2f6b4a' : '#4f9a62'); }
      // Edges: moss, marble or iron on top, roots and drops below, an outline all round.
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { if (at(i, j)) continue; const x = i * B, y = j * B, up = at(i, j - 1), dn = at(i, j + 1), lf = at(i - 1, j), rt = at(i + 1, j), c = L.band[bandAt(x, y)], k = R(i * 3, j);
        if (lf) { box(x, y, 1, B, '#1a0f24'); box(x + 1, y, 1, B, tone(c, -1.2)); } if (rt) { box(x + B - 1, y, 1, B, '#1a0f24'); box(x + B - 2, y, 1, B, tone(c, .9)); }
        if (dn) { box(x, y + B - 1, B, 1, '#1a0f24'); box(x, y + B - 2, B, 1, tone(c, -1.6)); if (k > .74) { const n = 3 + Math.floor(R(j, i) * 7); box(x + 1, y + B, 2, n, L.drip); box(x + 1, y + B, 1, n, tone(L.drip, 1)); box(x + 1, y + B + n, 1, 1, tone(L.drip, 1)); } }
        if (up) { box(x, y, B, 2, L.cap[1]); box(x, y - 1, B, 1, L.cap[0]); box(x + (k > .5 ? 1 : 0), y + 2, k > .4 ? 2 : 3, 1, L.cap[2]); if (F === 0 && k > .55) { box(x + 1, y - 3, 1, 2, L.cap[0]); box(x + 3, y - 2, 1, 1, L.cap[1]); } if (F === 1 && k > .8) box(x + 1, y + 3, 1, 3, L.cap[1]); if (F === 2) box(x + 1, y + 1, 1, 1, L.cap[2]); } }
      // Lost things, only where there is room for them.
      const spots = []; for (let i = 0; i < 520 && spots.length < 24; i++) { const s = buried(F, i % 6), x = Math.floor(R(i, 11) * (w - s.width)), y = 62 + Math.floor(R(i, 12) * (h - 90)); if (!solid(x - 2, y - 2, s.width + 3, s.height + 3) || spots.some(([a, b]) => Math.hypot(a - x, b - y) < 38)) continue; spots.push([x, y]); const c = L.band[bandAt(x + 9, y + 8)]; disc(x + s.width / 2, y + s.height / 2, s.width / 2 + 2, tone(c, -1), s.height / 2 + 2); put(s, x, y); }

      // Ladders and steps.
      for (const l of list) { const [x0] = l[0], [x1] = l[l.length - 1], steep = Math.abs(x1 - x0) < 14, wood = F === 2 ? '#a08fb0' : F === 1 ? '#c5e6d8' : '#c98a4c'; if (steep) for (const [x, y] of l) { box(x - 6, y, 2, 2, tone(wood, -.8)); box(x + 5, y, 2, 2, tone(wood, -1.6)); }
        for (let i = 3; i < l.length - 1; i += steep ? 4 : 5) { const [x, y] = l[i]; box(x - 5, y + 1, 11, 2, tone(wood, -1.8)); box(x - 5, y, 11, 2, wood); box(x - 5, y, 11, 1, tone(wood, 1.4)); } }
      // The frame around every room: posts, a lintel, a floor and a lamp.
      for (const q of rooms) { if (q === boss) continue; const x = q.x, y = q.y, c = L.beam, post = a => { box(a, y - UP + 4, 4, UP + DOWN - 5, c); box(a, y - UP + 4, 1, UP + DOWN - 5, tone(c, 1.4)); box(a + 3, y - UP + 4, 1, UP + DOWN - 5, tone(c, -1.5)); };
        post(x - RW); post(x + RW - 4); box(x - RW - 2, y - UP + 1, RW * 2 + 4, 4, c); box(x - RW - 2, y - UP + 1, RW * 2 + 4, 1, tone(c, 1.5)); box(x - RW - 2, y - UP + 4, RW * 2 + 4, 1, tone(c, -1.6)); box(x - RW - 1, y + DOWN - 4, RW * 2 + 2, 4, c); box(x - RW - 1, y + DOWN - 4, RW * 2 + 2, 1, tone(c, 1.5)); box(x - RW - 1, y + DOWN - 1, RW * 2 + 2, 1, tone(c, -1.8)); for (let i = -12; i < 16; i += 9) box(x + i, y + DOWN - 3, 1, 2, tone(c, -1)); for (const a of [x - RW + 1, x + RW - 3]) box(a, y - UP + 2, 1, 1, tone(c, -2)); }
      // The hall of the boss.
      { const x = boss.x, y = boss.y; disc(x, y + 4, 66, mix(L.back2, F === 2 ? '#7a2430' : F === 1 ? '#2a6a86' : '#5a3470', .45), 42); disc(x, y + 10, 50, mix(L.back2, F === 2 ? '#a83a30' : F === 1 ? '#3a8fa0' : '#7a4a90', .5), 32); for (const s of [-1, 1]) { const a = x + s * 68 - 5; for (let k = 0; k < 10; k++) box(a + k, y - 34, 1, 80, tone(L.beam, [-1.4, 0, 1.4, .8, 0, 0, -.6, -1, -1.6, -2][k])); box(a - 3, y - 38, 16, 5, L.beam); box(a - 3, y - 38, 16, 1, tone(L.beam, 1.6)); box(a - 3, y + 42, 16, 5, tone(L.beam, -.5)); }
        for (let i = 0; i < 9; i++) box(x - 60 + i * 14 + R(i) * 5, y + 44, 9, 2, tone(L.beam, -1.4)); }
      // The way in: the garden at night, or the stairs from the floor above.
      if (F === 0) { sky(0, 0, w, grass - 2, ['#1f1a4a', '#3b3478', '#6d4f9a'], 5); for (let i = 0; i < 22; i++) box(R(i, 20) * w, R(i, 21) * 30, 1, 1, i % 4 ? '#e8dcff' : '#fff3b0'); disc(w * .86, 13, 7, '#fff3c0'); disc(w * .86 + 3, 11, 6, '#2c2560');
        for (let x = 0; x < w; x += 9) disc(x + 4, grass - 1, 8, '#2b4a5a', 9 + R(x) * 5);   // hedge
        const hx = 6; box(hx, 14, 52, grass - 14, '#8a5a6a'); for (let y = 16, j = 0; y < grass; y += 5, j++) for (let x = hx + (j % 2) * 4; x < hx + 48; x += 9) box(x, y, 7, 3, '#a06c74'); for (let k = 0; k < 13; k++) box(hx - 5 + k * 1.1, 14 - k, 62 - k * 2.2, 1, k % 4 === 3 ? '#4a2a52' : '#6d3a5e'); box(hx + 36, 0, 8, 8, '#7a4a5e'); box(hx + 9, 21, 14, 13, '#4a2a3a'); box(hx + 10, 22, 12, 11, '#ffd76a'); box(hx + 15, 22, 2, 11, '#4a2a3a'); box(hx + 10, 27, 12, 1, '#4a2a3a'); box(hx + 33, 21, 12, 13, '#4a2a3a'); box(hx + 34, 22, 10, 11, '#ffd76a'); box(hx + 38, 22, 2, 11, '#4a2a3a'); glow(hx + 16, 28, 22, '#ffb84a', .4);
        for (let x = 0; x < w; x += 2) { const k = R(x, 30); box(x, grass - 2, 2, 7 + Math.floor(k * 4), '#3f8a4a'); box(x, grass - 2, 2, 2, '#6fc05a'); if (k > .6) box(x, grass - 4, 1, 2, '#8fd46a'); } for (let i = 0; i < 8; i++) { const x = R(i, 31) * w; if (Math.abs(x - w / 2) > 20) { box(x, grass - 6, 3, 3, ['#ff8fa3', '#ffd23c', '#fff', '#c795e4'][i % 4]); box(x + 1, grass - 5, 1, 1, '#f0a030'); } }
        const x = w / 2; box(x - 13, grass - 1, 26, 16, '#120a1e'); box(x - 15, grass - 3, 3, 17, '#c98a4c'); box(x + 12, grass - 3, 3, 17, '#8a5a30'); box(x + 15, grass - 21, 12, 20, '#a8622f'); box(x + 15, grass - 21, 12, 1, '#e8b26a'); box(x + 17, grass - 19, 1, 17, '#7a4426'); box(x + 23, grass - 19, 1, 17, '#7a4426'); box(x + 15, grass - 13, 12, 2, '#6d6580');
        const l = way(x, grass + 2, x, START + 8); for (let i = 1; i < l.length; i += 4) { box(l[i][0] - 9, l[i][1], 18, 2, '#c98a4c'); box(l[i][0] - 9, l[i][1], 18, 1, '#f0bd7a'); } }
      else { stand(thing('stairs'), w / 2, START); }
      // Darker towards the sides.
      for (const s of [0, 1]) for (let k = 0; k < 10; k++) for (let y = F ? 0 : 60; y < h; y++) if (bayer(k, y) * 10 > k + 3) box(s ? w - 1 - k : k, y, 1, 1, '#1a0f2460');
    });
  }

  /* ---------- everything that moves ---------- */
  function paint(cv, t, can, clock, walk) {
    const g = cv.getContext('2d'), w = cv.width, L = LOOK[t.floor], old = V.g, two = Math.floor(clock * 2.6), last = ROWS - 1; V.g = g; g.imageSmoothingEnabled = false; g.drawImage(ground(t, w), 0, 0);
    const from = [t.row < 0 ? w / 2 : X(t.row, t.col, w), t.row < 0 ? START : Y(t.row) + 10], live = new Set(), reach = (r, c) => { const k = r + ':' + c; if (live.has(k)) return; live.add(k); t.map[r][c].next.forEach(m => reach(r + 1, m)); }; can.forEach(c => reach(t.row + 1, c));
    // Where he has been, and where he can go.
    const trail = t.way || [], planks = (l, col) => { const steep = Math.abs(l[l.length - 1][0] - l[0][0]) < 14; for (let i = 3, n = 0; i < l.length - 1; i += steep ? 4 : 5, n++) { const k = col(n); box(l[i][0] - 5, l[i][1], 11, 2, k); box(l[i][0] - 5, l[i][1], 11, 1, tone(k, 2)); } };
    for (let r = 0; r <= t.row; r++) if (trail[r] != null && (r === 0 || trail[r - 1] != null)) planks(wayTo(r - 1, trail[r - 1] ?? 0, trail[r], w), () => '#e8a0b8');
    for (const c of can) if (!walk || walk.c === c) planks(wayTo(t.row, t.col, c, w), n => (n - Math.floor(clock * 6) % 4 + 4) % 4 ? '#ffc93c' : '#fff6c8');
    t.map.forEach((row, r) => row.forEach((n, c) => {
      if (!n || r === last) return; const x = X(r, c, w), y = Y(r), here = r === t.row && c === t.col, open = r === t.row + 1 && can.includes(c), gone = !here && !live.has(r + ':' + c), beat = open && two % 2;
      if (open || here) glow(x, y, 26 + two % 2, L.lamp, .3);
      if (!here && !(walk && walk.c === c && open && walk.u > .8)) stand(node(t.floor, n.type, (two + r + c) % 2, r * 3 + c), x + 2, y + DOWN - 3 - (beat ? 1 : 0));
      if (n.type === 'event' && !here && !gone) { const k = clock * 4 + r + c, up = Math.round(Math.abs(Math.sin(k)) * 5); glow(x, y - 14, 17, '#ffe06a', .35); put(quest(c), x - 6 + Math.round(Math.sin(k / 2)), y - UP - 3 - up); for (let i = 0; i < 4; i++) { const u = (clock * .7 + i / 4) % 1, a = i * 1.6 + r + c; box(x + Math.cos(a) * (6 + u * 12), y - 8 - u * 16, 2, 2, ['#ff7aa5', '#7ad8f0', '#8fe07a', '#fff'][i]); } }
      if (gone) { for (let j = -UP; j < DOWN; j++) box(x - RW - 1, y + j, RW * 2 + 2, 1, '#1a0f24a8'); return; }
      const lx = x - RW + 7; box(lx, y - UP + 5, 1, 2, '#3a2030'); box(lx - 1, y - UP + 7, 3, 4, L.lamp); box(lx, y - UP + 8, 1, 2, '#fffbe0');
      if (open) { const k = 1 + beat, a = x - RW - 3 - k, b = x + RW + 2 + k, p = y - UP - 2 - k, q = y + DOWN + 1 + k; for (const [cx, sx] of [[a, 1], [b, -1]]) for (const [cy, sy] of [[p, 1], [q, -1]]) { box(sx > 0 ? cx : cx - 7, cy, 9, 2, '#ffe06a'); box(cx, sy > 0 ? cy : cy - 7, 2, 9, '#ffe06a'); } }
    }));
    // The boss waits in the dark until Balou is close.
    { const x = X(last, 0, w), y = Y(last), s = foeSprite(t.boss, two % 2), near = t.row >= last - 1; for (const k of [-1, 1]) { const a = x + k * 52, f = Math.floor(clock * 7 + k) % 3; glow(a, y - 12, 24 + f, L.lamp, .5); box(a - 1, y - 8, 3, 9, '#6d4a3a'); box(a - 2, y - 13 - f, 5, 6 + f, '#ff8a2c'); box(a - 1, y - 12, 3, 5, '#ffd34a'); box(a, y - 10, 1, 3, '#fff8d0'); }
      shadow(x, y + 44, Math.min(56, s.width / 2)); stand(near ? s : far(s, '#1a0f30', .62), x, y + 46); }
    for (let i = 0; i < 16; i++) { const s = rnd(i, 50), x = (rnd(i, 51) * w + Math.sin(clock * .8 + i) * 7), up = t.floor === 1 || t.floor === 2 ? -1 : -.4, y = ((rnd(i, 52) * H + clock * up * (5 + s * 9)) % H + H) % H; if (t.floor === 0 && y < 60) continue; box(x, y, t.floor === 1 && s > .6 ? 2 : 1, t.floor === 1 && s > .6 ? 2 : 1, [Math.sin(clock * 2 + i) > 0 ? '#e8ff8a' : '#8a9a4a', '#a5f0ea', i % 2 ? '#ffb545' : '#ff6a3c'][t.floor]); }
    let [bx, by] = from, hop = two % 2, flip = false; if (walk) { const l = wayTo(t.row, t.col, walk.c, w), k = l[Math.min(l.length - 1, Math.floor(walk.u * l.length))]; bx = k[0]; by = k[1] + (walk.u > .9 ? 4 : 0); hop = Math.floor(walk.u * 10) % 2 * 3; flip = l[l.length - 1][0] < l[0][0]; }
    if (!walk) glow(bx, by - 10, 24, '#ffe9a8', .4); stand(tiny(walk ? Math.floor(walk.u * 12) % 2 : two % 2 && 0, clock % 3.7 < .15 ? 1 : 0), bx + (flip ? 0 : 1), by + 1 - (walk ? hop : 0), flip);
    if (!walk) { const y = by - 38 - two % 2 * 2; box(bx - 4, y, 9, 2, '#4a2030'); box(bx - 3, y - 4, 7, 5, '#4a2030'); box(bx - 2, y - 3, 5, 4, '#ff6a5a'); for (let k = 0; k < 4; k++) { box(bx - 4 + k, y + 1 + k, 9 - k * 2, 1, '#4a2030'); if (k < 3) box(bx - 3 + k, y + 1 + k, 7 - k * 2, 1, '#ff6a5a'); } }
    V.g = old;
  }
  return { X, Y, H, ground, paint };
})();
