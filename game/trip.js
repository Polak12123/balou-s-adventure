// The rules of Nine Lives Below: cards, animals, the map and the turns. No drawing in here, so it can be tested on its own.
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Balou has three sides: devious (tricks and theft), playful (speed and extra cards) and sweet (fluff, charm and healing).
// hit: lowers grump. fish: coins, goes in the bag. block: fluff. charm: takes 50% more. dizzy: hits 25% softer. bold: +1 per hit. once: gone for this encounter.
// up holds the values after practising the card at a sunny spot.
const CARDS = {
  swat:     { name: 'Swat', kind: 'devious', r: -1, cost: 1, hit: 6, up: { hit: 9 } },
  puff:     { name: 'Puff up', kind: 'sweet', r: -1, cost: 1, block: 5, up: { block: 8 } },
  blink:    { name: 'Slow blink', kind: 'sweet', r: -1, cost: 1, hit: 5, charm: 2, up: { hit: 7, charm: 3 } },
  pounce:   { name: 'Pounce', kind: 'playful', r: 0, cost: 2, hit: 15, up: { hit: 20 } },
  double:   { name: 'Double swat', kind: 'playful', r: 0, cost: 1, hit: 4, times: 2, up: { hit: 6 } },
  hiss:     { name: 'Hiss', kind: 'devious', r: 0, cost: 1, hit: 6, dizzy: 1, up: { hit: 8, dizzy: 2 } },
  hide:     { name: 'In the box', kind: 'devious', r: 0, cost: 2, block: 13, up: { block: 17 } },
  zoomies:  { name: 'Zoomies', kind: 'playful', r: 0, cost: 0, draw: 2, up: { draw: 3 } },
  bump:     { name: 'Head bump', kind: 'sweet', r: 0, cost: 1, hit: 5, block: 5, up: { hit: 7, block: 7 } },
  knock:    { name: 'Knock it over', kind: 'devious', r: 0, cost: 1, hit: 6, all: true, up: { hit: 9 } },
  purr:     { name: 'Purr', kind: 'sweet', r: 1, cost: 1, block: 6, heal: 3, once: true, up: { block: 9, heal: 5 } },
  catnip:   { name: 'Catnip', kind: 'playful', r: 1, cost: 1, bold: 2, once: true, up: { bold: 3 } },
  yowl:     { name: 'Yowl', kind: 'playful', r: 1, cost: 2, hit: 10, all: true, dizzy: 1, up: { hit: 14 } },
  nap:      { name: 'Cat nap', kind: 'sweet', r: 1, cost: 1, block: 8, draw: 1, up: { block: 11 } },
  stretch:  { name: 'Big stretch', kind: 'playful', r: 1, cost: 0, energy: 2, once: true, up: { draw: 1 } },
  stare:    { name: 'Long stare', kind: 'devious', r: 1, cost: 1, charm: 2, dizzy: 2, draw: 1, up: { cost: 0 } },
  theft:    { name: 'Snack theft', kind: 'devious', r: 1, cost: 1, hit: 6, fish: 3, draw: 1, up: { hit: 9, fish: 5 } },
  treat:    { name: 'Treat time', kind: 'sweet', r: 0, cost: 0, heal: 3, draw: 1, once: true, up: { heal: 6 } },
  innocent: { name: 'Innocent face', kind: 'devious', r: 2, cost: 1, block: 9, charm: 2, up: { block: 13 } },
  kicks:    { name: 'Bunny kicks', kind: 'playful', r: 2, cost: 2, hit: 5, times: 4, up: { hit: 7 } },
  loaf:     { name: 'Loaf mode', kind: 'sweet', r: 2, cost: 2, block: 20, up: { block: 27 } },
  midnight: { name: 'Midnight run', kind: 'playful', r: 2, cost: 1, draw: 3, energy: 1, up: { cost: 0 } },
  lion:     { name: 'Inner lion', kind: 'playful', r: 3, cost: 2, bold: 3, block: 8, once: true, up: { bold: 4, block: 12 } },
  nine:     { name: 'Nine lives', kind: 'sweet', r: 3, cost: 2, heal: 9, block: 9, once: true, up: { heal: 13, block: 12 } },
  storm:    { name: 'Zoomie storm', kind: 'playful', r: 3, cost: 2, hit: 7, times: 2, all: true, up: { hit: 10 } },
  king:     { name: 'King of the block', kind: 'devious', r: 4, cost: 3, hit: 42, once: true, up: { hit: 56 } },
  sunbeam:  { name: 'Sunbeam', kind: 'sweet', r: 4, cost: 0, energy: 2, draw: 2, up: { draw: 3 } },
};
const CARD_POOL = Object.keys(CARDS).filter(k => CARDS[k].r >= 0);
const STARTER = ['swat', 'swat', 'swat', 'swat', 'puff', 'puff', 'puff', 'puff', 'blink'];
const cardOf = c => c.up ? { ...CARDS[c.id], ...CARDS[c.id].up, name: CARDS[c.id].name + '+' } : CARDS[c.id];

// Each animal repeats its moves in order. from: where the list starts again.
const FOES = {
  goose:    { name: 'Goose', hp: [20, 24], moves: [{ hit: 6 }, { hit: 3, times: 2 }, { hit: 5, guard: 4 }] },
  squirrel: { name: 'Squirrel', hp: [11, 14], moves: [{ hit: 4 }, { hit: 2, times: 2 }, { guard: 5 }] },
  magpie:   { name: 'Magpie', hp: [18, 21], moves: [{ hit: 3, steal: 4 }, { hit: 7 }] },
  sleeper:  { name: 'Sleepy dog', hp: [32, 36], moves: [{ sleep: 1 }, { sleep: 1 }, { hit: 13 }, { hit: 8, dizzy: 1 }], from: 2 },
  hedgehog: { name: 'Hedgehog', hp: [24, 28], spikes: 2, moves: [{ guard: 8 }, { hit: 8 }, { hit: 6, guard: 5 }] },
  dog:      { name: 'Barky dog', hp: [34, 38], moves: [{ hit: 6, dizzy: 1 }, { hit: 10 }, { hit: 5, times: 2 }] },
  cloud:    { name: 'Steam cloud', hp: [28, 32], moves: [{ wet: 2, hit: 4 }, { hit: 9 }, { hit: 3, times: 3 }] },
  raccoon:  { name: 'Raccoon', hp: [62, 68], big: true, moves: [{ hit: 9, steal: 5 }, { bold: 2, guard: 8 }, { hit: 5, times: 3 }] },
  robovac:  { name: 'Robot vacuum', hp: [54, 60], big: true, moves: [{ hit: 8 }, { guard: 10, bold: 1 }, { hit: 4, times: 3 }] },
  gander:   { name: 'Angry gander', hp: [56, 62], big: true, moves: [{ bold: 2 }, { hit: 12 }, { hit: 4, times: 3 }] },
  bulldog:  { name: 'Old bulldog', hp: [110, 110], big: true, moves: [{ hit: 10, dizzy: 1 }, { guard: 14, bold: 2 }, { hit: 6, times: 3 }, { hit: 20 }] },
  vacuum:   { name: 'The vacuum cleaner', hp: [118, 118], big: true, moves: [{ wet: 2, hit: 6 }, { hit: 4, times: 4 }, { sleep: 1, guard: 10 }, { hit: 24 }] },
};
const GROUPS = [
  [['goose'], ['squirrel', 'squirrel'], ['magpie']],
  [['sleeper'], ['hedgehog'], ['dog'], ['magpie', 'squirrel'], ['goose', 'squirrel']],
  [['dog', 'magpie'], ['cloud', 'goose'], ['hedgehog', 'squirrel'], ['sleeper', 'goose'], ['squirrel', 'squirrel', 'magpie']],
];

const CHARMS = {
  scarf: { name: 'Red scarf', b: { hp: 8 } }, bell: { name: 'Shiny bell', b: { dizzy: 1 } }, sock: { name: 'Lost sock', b: { fluff: 5 } },
  button: { name: 'Lucky button', b: { luck: 2 } }, stone: { name: 'Warm stone', b: { heal: 4 } }, tin: { name: 'Tuna tin', b: { energy: 1 } },
  ribbon: { name: 'Gold ribbon', b: { bold: 1 } }, marble: { name: 'Glass marble', b: { draw: 2 } }, zip: { name: 'Zipped bag', b: {}, text: 'Keep half of the loot if Balou fails' },
};
const charmText = id => CHARMS[id].text || bonusText(CHARMS[id].b);

const EVENTS = [
  { title: 'A leaking pipe', text: 'Something shiny lies on the other side of the spray.', options: [
    { label: 'Dash through the water', note: 'Lose 5 courage, get a find', hp: -5, find: 1 }, { label: 'Wait on a dry ledge', note: 'Get 6 courage back', hp: 6 }] },
  { title: 'A hidden market', text: 'A stall full of odd little things. The owner likes cats.', options: [
    { label: 'Pay 15 coins', note: 'Get a find, with extra luck', fish: -15, find: 3 }, { label: 'Look cute', note: 'Get 8 coins', fish: 8 }] },
  { title: 'A cardboard box', text: 'It is empty. It is perfect.', options: [
    { label: 'Climb in', note: 'Learn In the box', card: 'hide' }, { label: 'Nap in it', note: 'Get 8 courage back', hp: 8 }] },
  { title: 'The night guard', text: 'On a break, with a sandwich and a free hand.', options: [
    { label: 'Accept the pats', note: 'Get 10 courage back', hp: 10 }, { label: 'Take the sandwich', note: 'Get 18 coins, lose 4 courage', fish: 18, hp: -4 }] },
  { title: 'An open lunchbox', text: 'It smells of chicken. Balou is already drooling.', options: [
    { label: 'Eat all of it', note: 'Get 14 courage back', hp: 14 }, { label: 'Sell it', note: 'Get 16 coins. Balou sighs.', fish: 16 }] },
  { title: 'A cat in the puddle', text: 'It looks just like Balou. It copies everything he does!', options: [
    { label: 'Practise together', note: 'Improve a random card', improve: 1 }, { label: 'Swat it', note: 'Forget one Swat', forget: 'swat' }] },
];

const ROWS = 8, COLS = 4;   // the last row is the boss
const areaOf = row => row < 2 ? 0 : row < 4 ? 1 : row < 6 ? 2 : 3;
const AREA_NAMES = ['The cellar', 'The tunnels', 'The old baths', 'The boiler room'];

function makeMap() {
  const rows = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), starts = shuffle([0, 1, 2, 3]).slice(0, 3);
  const node = (r, c) => rows[r][c] ??= { type: 'fight', next: [] };
  for (const s of [...starts, starts[0]]) {
    let c = s;
    for (let r = 0; r < ROWS - 2; r++) {
      let n = Math.max(0, Math.min(COLS - 1, c + between(-1, 1)));
      // Two paths may join but never cross.
      if (n > c && rows[r][c + 1]?.next.includes(c)) n = c; if (n < c && rows[r][c - 1]?.next.includes(c)) n = c;
      const a = node(r, c); if (!a.next.includes(n)) a.next.push(n); node(r + 1, n); c = n;
    }
  }
  rows[ROWS - 1][0] = { type: 'boss', next: [] };
  rows.forEach((row, r) => row.forEach(n => {
    if (!n || n.type === 'boss') return;
    if (r === 0) n.type = 'fight'; else if (r === 3) n.type = 'stash'; else if (r === ROWS - 2) { n.type = 'rest'; n.next = [0]; }
    else { const x = Math.random(); n.type = x < .42 ? 'fight' : x < .64 ? 'event' : x < .78 ? (r > 1 ? 'elite' : 'fight') : x < .89 ? 'shop' : r > 1 ? 'rest' : 'event'; }
  }));
  return rows;
}

const chance = n => Math.floor(n || 0) + (Math.random() < (n || 0) % 1 ? 1 : 0);   // 1.3 is 1, and in 30% of the cases 2
const addBonus = (sum, b) => { for (const k in b) sum[k] = (sum[k] || 0) + b[k]; return sum; };
function newTrip(bonus, gear = [], depth = 0) {
  const max = 40 + (bonus.hp || 0);
  const deck = STARTER.map(id => ({ id, up: 0 })); for (const c of shuffle([...deck]).slice(0, bonus.train || 0)) c.up = 1;
  return { v: 3, row: -1, col: 0, map: makeMap(), hp: max, max, bonus: { ...bonus }, charms: [], gear, depth: Math.min(DEPTH.max, depth), deck, fish: 0, bag: [], phase: 'map', fight: null, data: null };
}
const reachable = t => t.row < 0 ? t.map[0].flatMap((n, c) => n ? [c] : []) : t.map[t.row][t.col].next;
const healTrip = (t, n) => { const old = t.hp; t.hp = Math.max(0, Math.min(t.max, t.hp + n)); return t.hp - old; };
function addCharm(t, id) { t.charms.push(id); addBonus(t.bonus, CHARMS[id].b); if (CHARMS[id].b.hp) { t.max += CHARMS[id].b.hp; t.hp += CHARMS[id].b.hp; } }

/* ---------- finds and rewards ---------- */
function rollRarity(row, luck = 0, min = 0, gate = true) {
  const odds = ODDS[Math.max(0, Math.min(4, Math.floor(row * .65)))].map((w, i) => i < min || gate && row < RARITY[i].from ? 0 : w * (1 + luck * .12 * i));
  let x = Math.random() * odds.reduce((a, b) => a + b); for (let i = 0; i < odds.length; i++) if ((x -= odds[i]) < 0) return i; return min;
}
// Which item to give a piece of. Items that are already started come up more often, so pieces add up. home is the save.
function pickItem(r, home, bag = []) {
  const all = FINDS.filter(i => i.r === r && isLead(i.id) && (r < 5 || i.slot !== 'food')), open = all.filter(i => i.slot === 'food' || !home.have[i.id] && (home.pieces[i.id] || 0) < RARITY[r].pieces), begun = open.filter(i => home.pieces[i.id] || bag.includes(i.id));
  const stuck = r > 0 ? open.filter(i => home.lv?.[i.slot] === r * LEVELS) : []; if (stuck.length && Math.random() < .5) return pickOne(stuck).id;   // items that wait for pieces come first
  if (r > 0 && begun.length && Math.random() < .6) return pickOne(begun).id;
  return pickOne(open.length && (r > 0 || Math.random() < .5) ? open : all).id;
}
const rollFind = (t, home, luck = 0, min = 0) => pickItem(rollRarity(t.row, (t.bonus.luck || 0) + (t.bonus.luckUp || 0) * .015 + luck + (t.depth || 0) * DEPTH.luck, min), home, t.bag);
function rollCards(t, n = 3) {
  const out = []; let guard = 0;
  while (out.length < n && guard++ < 200) { const r = rollRarity(t.row, ((t.bonus.luck || 0) + (t.bonus.luckUp || 0) * .015) * .5, 0, false), pool = CARD_POOL.filter(k => CARDS[k].r === r && !out.includes(k)); if (pool.length) out.push(pickOne(pool)); }
  return out.map(id => ({ id, up: 0 }));
}
const rollCharms = (t, n) => shuffle(Object.keys(CHARMS).filter(k => !t.charms.includes(k))).slice(0, n);
const gainFish = (t, n) => { const g = Math.round(n * (1 + (t.bonus.fishy || 0) / 100) * (1 + DEPTH.coins * (t.depth || 0)) * (1 + (t.bonus.gold || 0) / 100)); t.fish += g; return g; };

function enterNode(t, col, home) {
  t.row++; t.col = col; const type = t.map[t.row][col].type; t.data = null;
  if (['fight', 'elite', 'boss'].includes(type)) return startFight(t, type);
  t.phase = type;
  if (type === 'stash') t.data = { find: rollFind(t, home, 1), charms: rollCharms(t, 3) };
  if (type === 'event') { t.data = { id: between(0, EVENTS.length - 1) }; if (!t.met && Math.random() < .6) { t.met = 1; t.data.meet = 'shadow'; } }
  if (type === 'shop') { const f = rollFind(t, home, 2); t.data = { cards: rollCards(t).map(c => ({ ...c, price: 10 + CARDS[c.id].r * 7 })), find: { id: f, price: [10, 20, 45, 90, 180, 400][ITEM[f].r] }, forget: 12 }; }
}

/* ---------- encounters ---------- */
function startFight(t, kind) {
  const ids = kind === 'boss' ? [pickOne(['bulldog', 'vacuum'])] : kind === 'elite' ? [pickOne(['raccoon', 'gander', 'robovac'])] : pickOne(GROUPS[t.row < 2 ? 0 : t.row < 4 ? 1 : 2]);
  const b = t.bonus;
  t.fight = { kind, depth: t.depth || 0, foes: ids.map(id => { const hp = Math.round(between(...FOES[id].hp) * (1 + DEPTH.hp * (t.depth || 0))); return { id, hp, max: hp, block: 0, bold: 0, charm: b.wish || 0, dizzy: b.dizzy || 0, step: FOES[id].from || FOES[id].big ? 0 : between(0, FOES[id].moves.length - 1) }; }),
    draw: shuffle(t.deck.map(c => ({ ...c }))), hand: [], disc: [], energy: 0, block: 0, bold: b.bold || 0, dizzy: 0, wet: 0, dodge: b.dodge || 0, turn: 0, stolen: 0, wait: {}, still: chance(b.still) };
  t.phase = 'fight'; beginTurn(t);
}
function drawCards(f, n) {
  while (n-- > 0 && f.hand.length < 9) { if (!f.draw.length) { if (!f.disc.length) return; f.draw = shuffle(f.disc); f.disc = []; } f.hand.push(f.draw.pop()); }
}
function beginTurn(t) {
  const f = t.fight, first = f.turn++ === 0; for (const id in f.wait) if (f.wait[id] > 0) f.wait[id]--; f.energy = 3 + (first ? t.bonus.energy || 0 : 0); f.block = first ? t.bonus.fluff || 0 : Math.floor(f.block * (t.bonus.keep || 0) / 100); f.air = 0; if (!first && t.bonus.sun) healTrip(t, Math.ceil(t.max * t.bonus.sun / 100)); drawCards(f, 5 + chance(t.bonus.perch) + (first ? t.bonus.draw || 0 : 0));
}
const alive = f => f.foes.filter(e => e.hp > 0);
const moveOf = e => { const { moves, from = 0 } = FOES[e.id]; return moves[e.step < moves.length ? e.step : from + (e.step - from) % (moves.length - from)]; };
const foeHit = (f, e) => Math.floor(((moveOf(e).hit || 0) * (1 + DEPTH.hit * (f.depth || 0)) + e.bold) * (e.dizzy > 0 ? .75 : 1));
const incoming = f => alive(f).reduce((s, e) => { const m = moveOf(e); return s + (m.hit ? foeHit(f, e) * (m.times || 1) : 0); }, 0);
// Upgraded gear makes cards, powers and healing stronger, in percent.
const upBy = (t, k, n) => Math.round(n * (1 + (t.bonus[k] || 0) / 100));
const healing = (t, n) => Math.round(upBy(t, 'healUp', n) * (1 + (t.bonus.bloom || 0) / 100));
const cardHit = (t, c, e) => { const k = cardOf(c), f = t.fight; return Math.floor(upBy(t, 'hitUp', k.hit + f.bold + (t.bonus[c.id] || 0)) * (e?.charm > 0 ? 1.5 : 1) * (f.dizzy > 0 ? .75 : 1)); };
const cardBlock = (t, k) => Math.floor((k.power ? k.block : upBy(t, 'fluffUp', k.block)) * (t.fight.wet > 0 ? .75 : 1));
const needsTarget = k => !k.all && !!(k.hit || k.charm || k.dizzy);

// A cloud bed: once per run, Balou gets up again.
function getUp(t, log) { if (t.hp <= 0 && t.bonus.revive > 0) { const up = t.bonus.revive; t.bonus.revive = 0; t.hp = Math.ceil(t.max * up / 100); log.add({ k: 'heal', n: t.hp }); } }
// Both turn functions return a list of things that happened, each with a copy of the state, so the screen can play them one by one.
const logger = t => { const list = []; return { list, add: e => list.push({ ...e, fight: JSON.parse(JSON.stringify(t.fight)), hp: t.hp }) }; };
function playCard(t, i, target) {
  const f = t.fight, c = f.hand[i], k = c && cardOf(c); if (!k || k.cost > f.energy || t.phase !== 'fight') return null;
  let e = f.foes[target]; if (needsTarget(k) && !(e?.hp > 0)) e = alive(f)[0];
  const log = logger(t);
  f.energy -= k.cost; f.hand.splice(i, 1); const pile = k.once ? null : c;
  doMove(t, k, k.all ? alive(f) : needsTarget(k) ? [e] : [], a => cardHit(t, c, a), log, pile);
  return log.list;
}
// Gear powers. t.gear is a list of what gearPower() in catalog.js makes. A fight from an older save has no wait list yet.
const powerReady = (t, slot) => !(t.fight.wait?.[slot] > 0);
function usePower(t, slot, target) {
  const f = t.fight, k = t.gear?.find(g => g.slot === slot); if (!k || t.phase !== 'fight' || !powerReady(t, slot)) return null;
  let e = f.foes[target]; if (!(e?.hp > 0)) e = alive(f)[0]; const log = logger(t); (f.wait ??= {})[slot] = k.wait;
  doMove(t, { ...k, to: e }, alive(f), a => Math.floor(k.hit * (a.charm > 0 ? 1.5 : 1)), log); return log.list;
}
// Everything a card or a piece of gear can do. hitOn gives the strength of one hit on someone.
function doMove(t, k, aims, hitOn, log, pile) {
  const f = t.fight;
  if (k.befriend && k.to) { const a = k.to, n = FOES[a.id].big ? Math.min(a.hp, k.befriend) : a.hp; a.hp -= n; log.add({ k: 'hit', foe: f.foes.indexOf(a), n }); }
  if (k.storm) for (const a of aims) { const n = Math.min(a.hp, k.storm * f.hand.length); a.hp -= n; log.add({ k: 'hit', foe: f.foes.indexOf(a), n }); }
  if (k.royal) drawCards(f, k.royal);
  if (k.royal) f.energy += f.hand.reduce((s, c) => s + cardOf(c).cost, 0);
  if (k.copy) f.hand.push(...f.hand.slice(0, 9 - f.hand.length).map(c => ({ ...c })));
  if (k.air) f.air = 1;
  if (k.hit) for (let n = 0; n < (k.times || 1); n++) for (const a of aims) {
    if (a.hp <= 0 || t.hp <= 0) continue;
    const d = hitOn(a), stop = Math.min(a.block, d); a.block -= stop; a.hp = Math.max(0, a.hp - (d - stop));
    log.add({ k: 'hit', foe: f.foes.indexOf(a), n: d - stop });
    const sp = FOES[a.id].spikes; if (sp && !k.all) { const s = Math.min(f.block, sp); f.block -= s; if (sp > s) { t.hp = Math.max(0, t.hp - sp + s); log.add({ k: 'ouch', n: sp - s }); getUp(t, log); } }
  }
  for (const a of aims) if (a.hp > 0) { a.charm += k.charm || 0; a.dizzy += k.dizzy || 0; }
  if (k.block) { f.block += cardBlock(t, k); log.add({ k: 'fluff', n: cardBlock(t, k) }); }
  if (k.heal) { const n = healing(t, k.heal); healTrip(t, n); log.add({ k: 'heal', n }); }
  if (k.fish) t.fish += k.fish;
  if (k.dodge) f.dodge += k.dodge;
  if (k.bold) { f.bold += k.bold; log.add({ k: 'bold', n: k.bold }); }
  f.energy += k.energy || 0; if (pile) f.disc.push(pile); drawCards(f, k.draw || 0); log.add({ k: 'end' });
}
function endTurn(t) {
  const f = t.fight, log = logger(t); f.disc.push(...f.hand); f.hand = []; f.wet = Math.max(0, f.wet - 1); f.dizzy = Math.max(0, f.dizzy - 1); log.add({ k: 'end' });
  if (f.still > 0) { f.still--; beginTurn(t); log.add({ k: 'end' }); return log.list; }
  for (const e of alive(f)) e.block = 0;
  for (const e of alive(f)) {
    const m = moveOf(e), i = f.foes.indexOf(e);
    if (m.hit) for (let n = 0; n < (m.times || 1) && t.hp > 0; n++) { if (f.air || f.dodge > 0) { if (!f.air) f.dodge--; log.add({ k: 'attack', foe: i, n: 0 }); continue; } const d = foeHit(f, e), s = Math.min(f.block, d); f.block -= s; t.hp = Math.max(0, t.hp - (d - s)); log.add({ k: 'attack', foe: i, n: d - s }); getUp(t, log); }
    if (t.hp <= 0) return log.list;
    if (m.steal) { const s = Math.min(m.steal, t.fish); t.fish -= s; f.stolen += s; }
    e.block += m.guard || 0; e.bold += m.bold || 0; f.wet += m.wet || 0; f.dizzy += m.dizzy || 0;
    if (!m.hit) log.add({ k: 'act', foe: i }); e.step++; e.dizzy = Math.max(0, e.dizzy - 1); e.charm = Math.max(0, e.charm - 1);
  }
  beginTurn(t); log.add({ k: 'end' }); return log.list;
}
// Call when nobody is grumpy any more. Stolen coins come back.
function winFight(t, home) {
  const { kind, stolen } = t.fight; t.fight = null; t.fish += stolen; healTrip(t, healing(t, t.bonus.heal || 0));
  const d = { kind, fish: gainFish(t, kind === 'boss' ? 40 : kind === 'elite' ? between(16, 22) : between(7, 11)), finds: [], cards: rollCards(t), charms: kind === 'elite' ? rollCharms(t, 1) : [] };
  if (kind === 'boss') { const f = rollFind(t, home, 0, 3); d.finds.push(f, f, f); } else if (kind === 'elite') d.finds.push(rollFind(t, home, 2, 1)); else if (Math.random() < .7) d.finds.push(rollFind(t, home));
  if (kind !== 'fight') for (let i = chance(t.bonus.plunder); i > 0; i--) d.finds.push(rollFind(t, home, 2, 1));
  if (kind === 'boss' && t.depth >= DEPTH.godlike) { const begun = FINDS.filter(i => i.r === 5 && i.slot !== 'food' && home.pieces[i.id] && !home.have[i.id]); d.finds.push(begun.length && Math.random() < .7 ? begun[0].id : pickItem(5, home)); if (Math.random() < DEPTH.salmon) d.finds.push('stardust'); }
  t.bag.push(...d.finds); d.charms.forEach(c => addCharm(t, c)); t.data = d; t.phase = 'reward';
}
// how: 'home' and 'boss' keep everything. 'sleepy' loses everything found on this run, or half with the zipped bag.
function endTrip(t, how) {
  let lost = []; const before = t.fish;
  if (how === 'sleepy') { const keep = t.charms.includes('zip'); shuffle(t.bag); lost = t.bag.splice(0, keep ? Math.floor(t.bag.length / 2) : t.bag.length); t.fish = keep ? Math.ceil(t.fish / 2) : 0; }
  t.fight = null; t.phase = 'end'; t.data = { how, lost, fishLost: before - t.fish };
}
