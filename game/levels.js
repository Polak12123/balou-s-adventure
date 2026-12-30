// Balou's level: a gift for every level, and a costume every ten levels.
// A costume is a hat and an outfit. They are only looks: what his gear can do stays the same, whatever he wears.
const COSTUMES = [
  { level: 10, name: 'Busy bee', hat: ['beehat', 'Bee feelers'], wear: ['beesuit', 'Bee suit'] },
  { level: 20, name: 'Master chef', hat: ['chefhat', "Chef's hat"], wear: ['chefcoat', "Chef's jacket"] },
  { level: 30, name: 'Sheriff', hat: ['cowboyhat', 'Cowboy hat'], wear: ['sheriff', "Sheriff's vest"] },
  { level: 40, name: 'Detective', hat: ['deerhat', "Detective's hat"], wear: ['tweed', "Detective's coat"] },
  { level: 50, name: 'Sea captain', hat: ['captaincap', "Captain's cap"], wear: ['captaincoat', "Captain's coat"] },
  { level: 60, name: 'Viking', hat: ['vikinghelm', 'Viking helmet'], wear: ['vikingcoat', 'Viking tunic'] },
  { level: 70, name: 'Samurai', hat: ['samuraihelm', 'Samurai helmet'], wear: ['samuraiarmour', 'Samurai armour'] },
  { level: 80, name: 'Astronaut', hat: ['spacehelm', 'Space helmet'], wear: ['spacesuit', 'Space suit'] },
  { level: 90, name: 'Little dragon', hat: ['dragonhorns', 'Dragon horns'], wear: ['dragonscales', 'Dragon scales'] },
  { level: 100, name: 'Star king', hat: ['starcrown', 'Star crown'], wear: ['starrobe', 'Robe of stars'] },
];
for (const c of COSTUMES) for (const [slot, [id, name]] of [['cape', c.hat], ['wear', c.wear]]) ITEMS.push(ITEM[id] = { slot, id, name, r: 0, level: c.level });

/* ---------- how far he is ---------- */
function levelAt(xp) { let l = 1, x = xp, n = 30; while (x >= n) { x -= n; l++; n += 15; } return { l, x, n }; }
const xpFor = l => { let s = 0; for (let i = 1; i < l; i++) s += 15 + 15 * i; return s; };   // everything he needs to reach level l

/* ---------- gifts: the player picks one of these for every level. Every tenth level gives twice as much. ---------- */
const giftTimes = l => l % 10 ? 1 : 2, giftGold = l => (30 + 5 * l) * giftTimes(l), giftFood = l => (20 + l) * giftTimes(l), giftRarity = l => l < 8 ? 1 : l < 18 ? 2 : l < 30 ? 3 : 4;   // godlike pieces can only be found
// A piece he can use: for the next rarity of something, and the further that is upgraded, the sooner it is picked.
function giftPiece(l, s, arm) {
  const list = Object.keys(PATH).map(slot => { const r = Math.max(1, Math.ceil(s.lv[slot] / LEVELS)), id = r > giftRarity(l) || !PATH[slot][r] ? '' : slot === 'weapon' ? arm(r) : PATH[slot][r][0]; return { id, n: s.lv[slot] }; });
  const open = list.filter(({ id }) => id && !s.have[id] && (s.pieces[id] || 0) < RARITY[ITEM[id].r].pieces).sort((a, b) => b.n - a.n); return open.length ? pickOne(open.slice(0, 3)).id : '';
}

/* ---------- the hats. x, y: the middle of his head ---------- */
const spike = (p, x, y, r, c) => p.poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [x + Math.cos(i * .628 - 1.57) * r * (i % 2 ? .45 : 1), y + Math.sin(i * .628 - 1.57) * r * (i % 2 ? .45 : 1)]), c);
Object.assign(HATS, {
  beehat: (p, x, y) => { p.rect(x - 9, y - 11, 19, 3, '#ffce34').rect(x - 9, y - 11, 19, 1, '#fff0a0').rect(x - 9, y - 9, 19, 1, '#d99a1c'); for (const s of [-1, 1]) p.line([[x + s * 3, y - 11], [x + s * 4, y - 16], [x + s * 7, y - 19]], '#3a2a3a', 1).ell(x + s * 7, y - 20, 2.4, 2.4, '#ffce34', '#d99a1c', '#fff3b0'); },
  chefhat: (p, x, y) => { p.ell(x - 6, y - 17, 5.5, 4.6, '#f4efe6', '#cfc6d6', '#fff').ell(x + 6, y - 17, 5.5, 4.6, '#ece4e0', '#c2b8cc', '#fff').ell(x, y - 18.5, 6, 4.6, '#fffaf0', '#dcd4de', '#fff').rect(x - 8, y - 14, 17, 6, '#f7f2ea').rect(x - 8, y - 9, 17, 1, '#c2b8cc'); for (const i of [-5, -1, 3, 6]) p.rect(x + i, y - 15, 1, 4, '#d6cdda'); },
  cowboyhat: (p, x, y) => { p.poly([[x - 17, y - 13], [x - 14, y - 10], [x - 5, y - 8], [x + 5, y - 8], [x + 14, y - 10], [x + 17, y - 13], [x + 13, y - 7], [x + 5, y - 5], [x - 5, y - 5], [x - 13, y - 7]], '#a9672f').line([[x - 16, y - 12], [x - 13, y - 9], [x - 5, y - 7]], '#e0a05a', 1).poly([[x - 8, y - 8], [x - 8, y - 17], [x - 4, y - 20], [x, y - 18], [x + 4, y - 20], [x + 8, y - 17], [x + 8, y - 8]], '#b87436').line([[x - 7, y - 16], [x - 4, y - 19]], '#eab070', 1).line([[x, y - 17], [x, y - 13]], '#7d4722', 1).rect(x - 8, y - 11, 17, 2, '#6b2f2a'); spike(p, x, y - 10, 3, '#ffd34a'); },
  deerhat: (p, x, y) => { p.ell(x, y - 13, 10, 6.5, '#a88a5a', '#7d6440', '#d0b584'); for (let i = -9; i < 10; i += 4) for (let j = -18; j < -8; j++) if (p.get(x + i, y + j)) p.set(x + i, y + j, '#8a4f3a'); for (const j of [-16, -12]) for (let i = -10; i < 11; i++) if (p.get(x + i, y + j)) p.set(x + i, y + j, '#6f7d4a'); p.poly([[x - 11, y - 9], [x + 11, y - 9], [x + 14, y - 6], [x, y - 7], [x - 14, y - 6]], '#8f7348').line([[x - 11, y - 9], [x + 11, y - 9]], '#d0b584', 1).ell(x - 3, y - 20, 2.4, 1.6, '#8a4f3a').ell(x + 3, y - 20, 2.4, 1.6, '#a8644a').rect(x - 1, y - 21, 3, 3, '#6b3a2c'); },
  captaincap: (p, x, y) => { p.poly([[x - 12, y - 13], [x - 9, y - 18], [x + 9, y - 18], [x + 12, y - 13], [x + 8, y - 10], [x - 8, y - 10]], '#f7f4ee').line([[x - 11, y - 13], [x - 8, y - 17], [x + 8, y - 17]], '#fff', 1).line([[x - 10, y - 12], [x + 10, y - 12]], '#cfd0de', 1).rect(x - 9, y - 11, 19, 3, '#26345f').rect(x - 9, y - 11, 19, 1, '#ffc93c').poly([[x - 9, y - 8], [x + 9, y - 8], [x + 6, y - 6], [x - 6, y - 6]], '#1a2140').line([[x - 6, y - 8], [x + 5, y - 8]], '#5a6ca8', 1).ell(x, y - 13, 2.4, 2.4, '#ffc93c', '#c98a1f', '#fff3b0').rect(x, y - 14, 1, 3, '#26345f'); },
  vikinghelm: (p, x, y) => { for (const s of [-1, 1]) p.poly([[x + s * 7, y - 11], [x + s * 14, y - 13], [x + s * 17, y - 19], [x + s * 16, y - 22], [x + s * 13, y - 17], [x + s * 8, y - 15]], '#fbf0d6').line([[x + s * 9, y - 12], [x + s * 14, y - 14], [x + s * 16, y - 18]], '#cdb48c', 1).rect(x + s * 8 - 1, y - 15, 3, 5, '#c98a3a'); p.ell(x, y - 12, 9, 7, '#9fb0c8', '#6d7d99', '#e8f0fa').rect(x - 9, y - 10, 19, 4, '#c98a3a').rect(x - 9, y - 10, 19, 1, '#f5c878').rect(x - 1, y - 19, 3, 10, '#c98a3a').rect(x - 1, y - 19, 1, 9, '#f5c878'); for (const i of [-7, -4, 4, 7]) p.set(x + i, y - 8, '#fff0b0'); },
  samuraihelm: (p, x, y) => { p.poly([[x - 9, y - 14], [x + 9, y - 14], [x + 16, y - 5], [x + 11, y - 6], [x - 11, y - 6], [x - 16, y - 5]], '#8f2436').line([[x - 10, y - 11], [x - 14, y - 6]], '#d8566a', 1).line([[x - 12, y - 8], [x + 12, y - 8]], '#ffc93c', 1).ell(x, y - 13, 8.5, 5.6, '#a82c40', '#6d1a2e', '#e06a7c'); for (const s of [-1, 1]) p.line([[x + s * 2, y - 12], [x + s * 7, y - 16], [x + s * 9, y - 22]], '#ffc93c', 2).line([[x + s * 3, y - 13], [x + s * 7, y - 17]], '#fff3b0', 1); p.ell(x, y - 12, 3, 3, '#ffc93c', '#c98a1f', '#fff3b0').rect(x, y - 13, 1, 2, '#a82c40'); },
  spacehelm: (p, x, y, R = 17.4) => { if (R < 17) { for (let a = 0; a < 6.283; a += .02) p.set(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * .95), '#eef6ff'); p.line([[x - 9, y - 7], [x - 5, y - 11]], '#fff', 2).rect(x - R - 1, y - 2, 3, 5, '#d9483b'); return; } for (let a = 0; a < 6.283; a += .02) for (const [r, c] of [[18.4, '#8fa6c8'], [17.4, '#eef6ff']]) { const u = x + Math.cos(a) * r, v = y - 3 + Math.sin(a) * r * .96; if (v < y + 11 && v > y - 23) p.set(Math.round(u), Math.round(v), c); } p.line([[x - 13, y - 11], [x - 10, y - 15], [x - 6, y - 17]], '#ffffff', 2).set(x - 14, y - 8, '#fff').rect(x + 15, y - 7, 3, 7, '#d9483b').rect(x + 15, y - 7, 1, 7, '#ff9a80').rect(x - 17, y - 7, 3, 7, '#d9483b').rect(x - 17, y - 7, 1, 7, '#ff9a80'); },
  dragonhorns: (p, x, y) => { p.poly([[x - 10, y - 7], [x - 9, y - 12], [x, y - 14], [x + 9, y - 12], [x + 10, y - 7], [x, y - 10]], '#3f9a6a').line([[x - 9, y - 11], [x, y - 13], [x + 8, y - 11]], '#a0e8a8', 1); for (const s of [-1, 1]) p.poly([[x + s * 4, y - 11], [x + s * 9, y - 11], [x + s * 11, y - 17], [x + s * 9, y - 23], [x + s * 7, y - 17]], '#ffe2a0').line([[x + s * 5, y - 13], [x + s * 9, y - 13]], '#d09a4a', 1).line([[x + s * 7, y - 16], [x + s * 10, y - 16]], '#d09a4a', 1); for (const [i, h] of [[-2, 4], [1, 6]]) p.poly([[x + i - 2, y - 12], [x + i, y - 12 - h], [x + i + 2, y - 12]], '#e8704a'); },
  starcrown: (p, x, y) => { p.poly([[x - 10, y - 8], [x - 11, y - 14], [x - 5, y - 12], [x, y - 17], [x + 5, y - 12], [x + 11, y - 14], [x + 10, y - 8]], '#ffc93c').rect(x - 10, y - 10, 21, 2, '#d39a22').rect(x - 10, y - 10, 21, 1, '#fff3b0').set(x - 6, y - 9, '#5fe8ff').set(x + 6, y - 9, '#5fe8ff').rect(x - 1, y - 10, 3, 2, '#ff63b8'); spike(p, x, y - 19, 4.4, '#fff0a0'); for (const s of [-1, 1]) spike(p, x + s * 11, y - 16, 3, '#ffe27a'); p.set(x, y - 19, '#fff'); },
});
/* ---------- the outfits: a colour, a pattern, and what is on the front when he sits ---------- */
const buttons = (p, c, ys, x = 32) => { for (const y of ys) p.rect(x, y, 1, 2, c); };
Object.assign(CLOTHES, {
  beesuit: ['#ffce34', (x, y) => y % 7 < 3 ? '#4a3448' : 0],
  chefcoat: ['#f4efe6', () => 0, p => { p.line([[26, 36], [32, 40], [38, 36]], '#d9483b', 2); for (const y of [42, 46]) p.rect(29, y, 1, 1, '#57506a').rect(35, y, 1, 1, '#57506a'); }],
  sheriff: ['#8a5230', (x, y) => y % 9 === 8 ? '#d9a060' : 0, p => { p.poly([[28, 34], [36, 34], [32, 40]], '#d9483b'); spike(p, 37, 42, 3.4, '#ffd34a'); }],
  tweed: ['#a88a5a', (x, y) => x % 5 === 0 ? '#8a4f3a' : y % 5 === 0 ? '#6f7d4a' : 0, p => buttons(p, '#5a3424', [39, 44])],
  captaincoat: ['#33478a', (x, y) => y % 14 === 13 ? '#ffc93c' : 0, p => { p.poly([[28, 34], [36, 34], [32, 40]], '#f7f4ee'); for (const y of [40, 44, 48]) p.rect(28, y, 2, 1, '#ffd34a').rect(35, y, 2, 1, '#ffd34a'); }],
  vikingcoat: ['#7a5a3a', (x, y) => y % 11 === 9 ? '#ffc93c' : y % 11 === 10 ? '#4a3020' : (x + y) % 6 === 0 ? '#96714a' : 0, p => { p.ell(32, 36, 9, 3, '#e8dcc8', '#b8a88f', '#fffaf0').ell(32, 38, 2, 2, '#ffc93c'); }],
  samuraiarmour: ['#a82c40', (x, y) => y % 5 === 4 ? '#3a2438' : y % 5 === 1 && x % 4 === 1 ? '#ffc93c' : 0],
  spacesuit: ['#e8eef8', (x, y) => y % 12 === 11 ? '#8fa6c8' : 0, p => { p.rect(27, 40, 11, 7, '#8fa6c8').rect(28, 41, 9, 5, '#33406a').rect(29, 42, 2, 1, '#ff6a5a').rect(32, 42, 2, 1, '#7ae06a').rect(29, 44, 6, 1, '#5fe8ff'); }],
  dragonscales: ['#3f9a6a', (x, y) => { const u = (x + (Math.floor(y / 3) % 2) * 2) % 4, v = y % 3; return v === 2 && u === 1 ? '#a0e8a8' : v === 0 && u === 3 ? '#25694a' : 0; }, p => { for (const y of [38, 42, 46]) p.rect(30, y, 5, 3, '#ffe2a0').rect(30, y + 2, 5, 1, '#d09a4a'); }],
  starrobe: ['#4a3aa0', (x, y) => { const n = (x * 7 + y * 13) % 47; return n === 0 ? '#fff6c0' : n === 9 ? '#ff9ad8' : n === 21 ? '#7ff0ff' : 0; }, p => { p.line([[25, 35], [32, 39], [39, 35]], '#ffc93c', 2); spike(p, 32, 42, 3.6, '#ffe27a'); }],
});
// How they look by themselves: in his profile, and on the buttons in a fight.
for (const c of COSTUMES) {
  const hat = c.hat[0], [col, pat, front] = CLOTHES[c.wear[0]];
  ART[hat] = [40, hat === 'spacehelm' ? 38 : 22, p => HATS[hat](p, 20, hat === 'spacehelm' ? 23 : 25)];
  ART[c.wear[0]] = [38, 34, p => {
    p.poly([[2, 16], [10, 5], [15, 3], [23, 3], [28, 5], [36, 16], [31, 22], [28, 19], [30, 32], [8, 32], [10, 19], [7, 22]], col); for (let y = 0; y < 34; y++) for (let x = 0; x < 38; x++) { const q = p.get(x, y) && pat(x, y + 32); if (q) p.set(x, y, q); }
    p.line([[10, 19], [9, 31]], tone(col, 1.4), 1).line([[28, 19], [29, 31]], tone(col, -1.4), 1).ell(19, 4, 4.4, 2, tone(col, -2.4)); if (front) { const q = new Px(64, 60); front(q); for (let y = 0; y < 60; y++) for (let x = 0; x < 64; x++) { const v = q.get(x, y), u = x - 13, w = y - 29; if (v && u > 7 && u < 31 && w > 2) p.set(u, w, v); } }
  }];
}
const presentArt = p => { p.rect(3, 11, 22, 15, '#e0567c').rect(3, 11, 22, 1, '#ff9ab4').rect(3, 23, 22, 3, '#a82f58').rect(1, 7, 26, 5, '#f0708f').rect(1, 7, 26, 1, '#ffb8c8').rect(1, 11, 26, 1, '#a82f58').rect(12, 7, 4, 19, '#ffd34a').rect(12, 7, 1, 19, '#fff3b0').rect(15, 7, 1, 19, '#d99a1c').ell(9, 4, 4.6, 3, '#ffd34a', '#d99a1c', '#fff3b0').ell(19, 4, 4.6, 3, '#ffd34a', '#d99a1c', '#fff3b0').ell(9, 4, 1.6, 1, '#d99a1c').ell(19, 4, 1.6, 1, '#d99a1c').rect(12, 3, 4, 4, '#ffe27a'); };
ICON.gift = () => make(28, 28, presentArt);
