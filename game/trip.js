// The rules of Nine Lives Below: the map, the fights, the loot. No drawing in here, so it can be tested on its own.
// The cards, opponents, charms, treats and surprises are in below-data.js.
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const chance = n => Math.floor(n || 0) + (Math.random() < (n || 0) % 1 ? 1 : 0);   // 1.3 is 1, and in 30% of the cases 2
const addBonus = (sum, b) => { for (const k in b) sum[k] = (sum[k] || 0) + b[k]; return sum; };

const cardOf = c => c.up ? { ...CARDS[c.id], ...CARDS[c.id].up, name: CARDS[c.id].name + '+' } : CARDS[c.id];
const charmText = id => CHARMS[id].text || ({ hp: '8 more Health', dizzy: 'Opponents start dizzy', fluff: 'Start every fight with 5 Defense', luck: 'More luck with finds', heal: 'Heal 4 after a fight', energy: '1 more energy on turn 1', bold: 'Start every fight with 1 Strength', draw: 'Draw 2 more cards on turn 1', fishy: '40% more coins' })[Object.keys(CHARMS[id].b)[0]];

/* ---------- the map ---------- */
const COLS = 4;   // the last row is the boss
function makeMap(floor = 0) {
  const { path, rooms: ROWS } = FLOORS[floor]; if (path) return path.map((type, r) => [0, 1, 2, 3].map(c => c === (r === path.length - 1 ? 0 : 1) ? { type, next: r === path.length - 1 ? [] : [r === path.length - 2 ? 0 : 1] } : null));
  const MID = Math.floor(ROWS / 2) - 1, rows = Array.from({ length: ROWS }, () => Array(COLS).fill(null)), starts = shuffle([0, 1, 2, 3]).slice(0, 3);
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
  rows.forEach((row, r) => row.forEach((n, c) => {
    if (!n || n.type === 'boss') return;
    if (r === 0) n.type = 'fight'; else if (r === MID) n.type = 'stash'; else if (r === ROWS - 2) { n.type = 'rest'; n.next = [0]; }
    else {
      const before = r ? rows[r - 1].filter(p => p?.next.includes(c)).map(p => p.type) : [];
      for (let i = 0; i < 12; i++) { const x = Math.random(); n.type = x < .47 ? 'fight' : x < .69 ? 'event' : x < .81 ? (r > 3 ? 'elite' : 'fight') : x < .89 ? 'shop' : r > 3 && r < ROWS - 3 ? 'rest' : 'event'; if (n.type === 'fight' || !before.includes(n.type)) break; }   // no two shops, rests or elites in a row
    }
  }));
  return rows;
}
const reachable = t => t.row < 0 ? t.map[0].flatMap((n, c) => n ? [c] : []) : t.map[t.row][t.col].next;

/* ---------- the run ---------- */
const BASE_HP = 50, TREAT_ROOM = 3, NAP = .35, STAIRS_HEAL = .4;
function newTrip(bonus, gear = [], depth = 0) {
  const max = BASE_HP + (bonus.hp || 0), d = Math.min(DEPTH.max, depth);
  const t = { v: 4, floor: 0, row: -1, col: 0, map: makeMap(), hp: max, max, bonus: { ...bonus }, charms: [], treats: [], gear, depth: d, rules: rulesAt(d).map(r => r.id), deck: STARTER.map(id => ({ id, up: 0 })), fish: 0, bag: [], seen: [], count: 0, won: 0, boss: pickOne(FLOORS[0].boss), phase: 'pack', fight: null, data: null };
  for (const c of shuffle([...t.deck]).slice(0, bonus.train || 0)) c.up = 1;
  t.data = { packs: ['mickey', 'felix', 'balou'].map(who => ({ who, i: between(0, PACKS[who].length - 1) })) }; return t;
}
const has = (t, id) => t.charms.includes(id), rule = (t, id) => !!t.rules?.includes(id);
const healTrip = (t, n) => { const old = t.hp; t.hp = Math.max(0, Math.min(t.max, t.hp + n)); return t.hp - old; };
const growMax = (t, n) => { t.max = Math.max(10, t.max + n); t.hp = Math.max(1, Math.min(t.max, t.hp + n)); };
const gift = (t, id) => !!t.gifts?.includes(id);
const treatRoom = t => TREAT_ROOM + (has(t, 'lunchbox') ? 2 : 0) - t.treats.length;
const rollTreat = () => pickOne(Object.keys(TREATS).filter(k => !TREATS[k].rare || Math.random() < .3));
function addTreats(t, list) { const got = list.slice(0, Math.max(0, treatRoom(t))); t.treats.push(...got); return got; }
function addCharm(t, id) {
  t.charms.push(id); const b = CHARMS[id].b; if (b) { addBonus(t.bonus, b); if (b.hp) growMax(t, b.hp); }
  if (id === 'lunchbox') addTreats(t, [rollTreat(), rollTreat()]); if (id === 'sack') growMax(t, -10); if (id === 'biscuit') { growMax(t, 20); t.hp = t.max; }
}
const rollCharms = (t, n, boss = false) => shuffle(Object.keys(CHARMS).filter(k => !!CHARMS[k].boss === boss && !t.charms.includes(k))).slice(0, n);
function improve(t, n = 1) { const l = shuffle(t.deck.filter(c => !c.up && CARDS[c.id].up)).slice(0, n); l.forEach(c => { c.up = 1; }); return l; }
function forget(t, id) { const i = t.deck.findIndex(c => c.id === id); if (i >= 0) t.deck.splice(i, 1); return i >= 0; }
// Gifts of a new floor, and the quests on his cards.
const rollGifts = (t, n = 3) => shuffle(Object.keys(GIFTS).filter(k => !gift(t, k) && !(GIFTS[k].long && t.floor === FLOORS.length - 1))).slice(0, n);
function takeGift(t, id) { (t.gifts ??= []).push(id); t.data = null; t.phase = 'map'; if (id === 'gloves') t.deck.push({ id: 'swat', up: 0 }, { id: 'swat', up: 0 }); if (id === 'pencil') improve(t, 4); }
const newCard = (t, id, up = 0) => ({ id, up: up || gift(t, 'pencil') && CARDS[id].up ? 1 : 0 });
const rollQuest = t => pickOne(Object.keys(QUESTS).filter(q => !t.quests?.some(x => x.id === q) && !t.deck.some(c => c.id === QUESTS[q].into) && !(q === 'bell' && gift(t, 'mask'))));
function takeQuest(t, id) { (t.quests ??= []).push({ id, n: 0, left: QUESTS[id].rooms }); t.deck.push({ id: 'q' + id, up: 0 }); }
const questTask = (t, id) => { const q = t.quests?.find(x => x.id === id), Q = QUESTS[id]; return { task: Q.task(Math.max(1, Q.n - (q?.n || 0))), left: q ? q.left : Q.rooms }; };
// Something happened that a quest may be about. A finished quest turns its card over at once, also in the middle of a fight.
function quest(t, on, n = 1) {
  for (const q of [...t.quests || []]) if (QUESTS[q.id].on === on && (q.n += n) >= QUESTS[q.id].n) {
    t.quests.splice(t.quests.indexOf(q), 1); const from = 'q' + q.id, c = t.deck.find(c => c.id === from), f = t.fight; if (!c) continue;
    const to = newCard(t, QUESTS[q.id].into); Object.assign(c, to); if (f) for (const x of [...f.draw, ...f.hand, ...f.disc, ...f.foes.flatMap(e => e.belly || [])]) if (x.id === from) Object.assign(x, to);
    (t.news ??= []).push({ id: q.id, done: 1 });
  }
}
// One room further. Quests that took too long are gone.
function questRoom(t) { t.quests = t.quests?.filter(q => t.deck.some(c => c.id === 'q' + q.id)); for (const q of [...t.quests || []]) if (--q.left < 0) { t.quests.splice(t.quests.indexOf(q), 1); if (forget(t, 'q' + q.id)) (t.news ??= []).push({ id: q.id }); } }
const goodCard = t => pickOne(CARD_POOL.filter(k => CARDS[k].r === (Math.random() < .3 ? 3 : 2)));

// Everything a surprise, a pack or a friend can give. Returns what happened, in words, and the find if there is one.
function gain(t, o, home) {
  let quested; const out = [], learn = id => { t.deck.push(newCard(t, id)); out.push(`Learned ${CARDS[id].name}`); };
  if (o.max) { growMax(t, o.max); out.push(`${o.max > 0 ? '+' : ''}${o.max} Health for this run`); }
  if (o.hp) { const n = healTrip(t, Math.max(o.hp, 1 - t.hp)); if (n) out.push(n > 0 ? `Healed ${n}` : `Lost ${-n} Health`); }
  if (o.fish) { t.fish = Math.max(0, t.fish + o.fish); out.push(`${o.fish > 0 ? '+' : ''}${o.fish} coins`); }
  if (o.card) learn(o.card); if (o.rare) learn(goodCard(t));
  if (o.learn) for (const id of shuffle(CARD_POOL.filter(k => CARDS[k].kind === o.learn[0] && CARDS[k].r < 2)).slice(0, o.learn[1])) learn(id);
  if (o.junk) { t.deck.push({ id: o.junk, up: 0 }); out.push(`A ${CARDS[o.junk].name.toLowerCase()} is in his cards now`); }
  if (o.quest) { const q = rollQuest(t); if (q) { takeQuest(t, q); quested = q; } }
  if (o.improve) { const l = improve(t, o.improve); if (l.length) out.push(`Better now: ${l.map(c => CARDS[c.id].name).join(' and ')}`); }
  for (const id of [].concat(o.forget || [])) if (forget(t, id)) out.push(`Forgot ${CARDS[id].name}`);
  const treats = [...(o.treats || []), ...Array.from({ length: o.treat || 0 }, rollTreat)]; if (treats.length) { const l = addTreats(t, treats); out.push(l.length ? `Got ${[...new Set(l)].map(x => { const n = l.filter(y => y === x).length; return `${n > 1 ? n + ' x ' : ''}${TREATS[x].name.toLowerCase()}`; }).join(' and ')}` : 'No room for more treats'); }
  if (o.charm) { const id = o.charm === 1 ? rollCharms(t, 1)[0] : o.charm; if (id && !has(t, id)) { addCharm(t, id); out.push(`${CHARMS[id].name}: ${charmText(id)}`); } }
  let find = null; if (o.find) { find = rollFind(t, home, o.find); t.bag.push(find); }
  return { text: out.join('. '), find, quest: quested };
}
function takePack(t, i, home) { const p = t.data.packs[i], o = PACKS[p.who][p.i], r = gain(t, o, home); t.data = null; t.phase = 'map'; return { who: p.who, say: o.say, text: r.text }; }
function chooseEvent(t, i, home) { const o = EVENTS[t.data.id].options[i], bad = !!o.risk && Math.random() < o.risk, r = gain(t, bad ? o.lose : o, home), then = bad ? o.lose.then : o.then; Object.assign(t.data, { done: [then, r.text && r.text + '.'].filter(Boolean).join(' ') || 'Balou walks on.', find: r.find, quest: r.quest, bad }); return bad; }

/* ---------- finds and rewards ---------- */
// How far Balou is, from 0 to 11: three steps on every floor.
const progressOf = t => t.floor * 3 + Math.floor(Math.max(0, t.row) / t.map.length * 3), ODDS_AT = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5];
function rollRarity(far, luck = 0, min = 0, gate = true) {
  const odds = ODDS[ODDS_AT[far]].map((w, i) => i < min || gate && far < RARITY[i].from ? 0 : w * (1 + luck * .12 * i));
  let x = Math.random() * odds.reduce((a, b) => a + b); for (let i = 0; i < odds.length; i++) if ((x -= odds[i]) < 0) return i; return min;
}
// Which item to give a piece of. Items that are already started come up more often, so pieces add up. home is the save.
function pickItem(r, home, bag = []) {
  const all = FINDS.filter(i => i.r === r && isLead(i.id) && (r < 5 || i.slot !== 'food')), open = all.filter(i => i.slot === 'food' || !home.have[i.id] && (home.pieces[i.id] || 0) < RARITY[r].pieces), begun = open.filter(i => home.pieces[i.id] || bag.includes(i.id)), ready = all.some(i => i.slot === 'weapon' && (home.have[i.id] || (home.pieces[i.id] || 0) >= RARITY[r].pieces));   // one weapon of the next rarity is enough to go on
  const stuck = r > 0 ? open.filter(i => home.lv?.[i.slot] === r * LEVELS && !(i.slot === 'weapon' && (ready || begun.some(b => b.slot === 'weapon') && !begun.includes(i)))) : []; if (stuck.length && Math.random() < .5) return pickOne(stuck).id;   // items that wait for pieces come first
  if (r > 0 && begun.length && Math.random() < .6) return pickOne(begun).id;
  const things = open.filter(i => i.slot !== 'food'); if (things.length && Math.random() < .9) { const slot = pickOne([...new Set(things.map(i => i.slot))]); return pickOne(things.filter(i => i.slot === slot)).id; }   // dinner comes from flying and cooking, so food is a rare find here
  return pickOne(open.length && (r > 0 || Math.random() < .5) ? open : all).id;
}
const luckOf = t => (t.bonus.luck || 0) + (t.bonus.luckUp || 0) * .015 + (rule(t, 'dust') ? 2 : 0);
const rollFind = (t, home, luck = 0, min = 0) => pickItem(rollRarity(progressOf(t), luckOf(t) + luck + t.depth * DEPTH.luck, min), home, t.bag);
function rollCards(t, n = 3, min = 0) {
  const out = []; let guard = 0;
  while (out.length < n && guard++ < 300) { const r = rollRarity(progressOf(t), luckOf(t) * .5, min, false), pool = CARD_POOL.filter(k => CARDS[k].r === r && !out.includes(k)); if (pool.length) out.push(pickOne(pool)); }
  return out.map(id => newCard(t, id));
}
const gainFish = (t, n) => { const g = Math.round(n * (1 + (t.bonus.fishy || 0) / 100) * (1 + DEPTH.coins * t.depth) * (1 + (t.bonus.gold || 0) / 100) * (gift(t, 'nose') ? 1.5 : 1) * (rule(t, 'leaks') ? 1.2 : 1)); t.fish += g; return g; };

function enterNode(t, col, home) {
  t.row++; t.col = col; questRoom(t); const type = t.map[t.row][col].type; t.data = null;
  if (['fight', 'elite', 'boss'].includes(type)) return startFight(t, type);
  t.phase = type;
  if (type === 'event') quest(t, 'event'); if (type === 'rest' && has(t, 'postcard')) improve(t);
  if (type === 'stash') t.data = { find: rollFind(t, home, 1), charms: rollCharms(t, 3) };
  if (type === 'event') { let l = EVENTS.map((_, i) => i).filter(i => !t.seen.includes(i)); if (!l.length) { t.seen = []; l = EVENTS.map((_, i) => i); } const id = pickOne(l); if (!t.met && Math.random() < .45) { t.met = 1; t.data = { id, meet: 'shadow' }; } else { t.seen.push(id); t.data = { id }; } }
  if (type === 'shop') {
    const f = rollFind(t, home, 2), cut = (has(t, 'coupon') ? .7 : 1) * (rule(t, 'market') ? .7 : 1), p = n => Math.max(1, Math.round(n * cut * (1 + DEPTH.coins * t.depth)));   // prices follow what he earns
    t.data = { cards: rollCards(t, 4).map(c => ({ ...c, price: p(12 + CARDS[c.id].r * 9) })), charms: rollCharms(t, 2).map(id => ({ id, price: p(45) })), treats: [rollTreat(), rollTreat()].map(id => ({ id, price: p(TREATS[id].rare ? 24 : 13) })), find: { id: f, price: p([10, 20, 45, 90, 180, 400][ITEM[f].r]) }, forget: p(18) };
  }
}
function nextFloor(t) { t.floor++; t.boss = pickOne(FLOORS[t.floor].boss); t.row = -1; t.col = 0; t.map = makeMap(t.floor); t.way = []; healTrip(t, Math.ceil(t.max * STAIRS_HEAL)); t.data = { gifts: rollGifts(t) }; t.phase = 'gift'; }

/* ---------- fights ---------- */
// How much stronger than in below-data.js everybody is, by level and by floor.
const floorOf = t => FLOORS[t.floor], deepOf = t => 1 + (floorOf(t).deep || 0) * Math.min(60, t.depth);
const hpScale = t => DEPTH.tough * (1 + DEPTH.hp * t.depth + DEPTH.more * t.depth ** 2) * floorOf(t).hp * deepOf(t), hitScale = t => DEPTH.sharp * (1 + DEPTH.hit * t.depth) * floorOf(t).hit * deepOf(t);
function makeFoe(t, id, first) {
  const F = FOES[id], b = t.bonus, big = F.big, hp = F.pop ? F.hp[0] : Math.round(between(...F.hp) * hpScale(t) * (rule(t, 'party') ? 1.1 : 1) * (rule(t, 'crowd') && big && t.map[t.row]?.[t.col]?.type === 'elite' ? 1.2 : 1));
  return { id, hp, max: hp, block: rule(t, 'echo') && first ? Math.round(5 * hpScale(t)) : 0, bold: (rule(t, 'moon') ? 1 : 0) + (has(t, 'capcrown') ? 2 : 0), charm: first && b.wish || 0, dizzy: first && b.dizzy || 0, tangle: 0, took: 0, dodge: F.flutter || 0, step: F.from || big || F.pop || !first || F.moves.some(m => m.wind || m.flee) ? 0 : between(0, F.moves.length - 1) };
}
function startFight(t, kind) {
  const F = FLOORS[t.floor], b = t.bonus, pool = kind === 'fight' ? (t.row < t.map.length / 4 ? F.easy : F.hard) : F[kind], fresh = pool.filter(x => String(x) !== t.last);
  const one = kind === 'boss' ? t.boss : pickOne(fresh.length ? fresh : pool), ids = kind === 'boss' && one === 'mother' ? ['gosling', 'mother', 'gosling'] : [].concat(one); t.last = String(one);
  t.fight = { kind, foes: ids.map(id => makeFoe(t, id, true)), draw: shuffle(t.deck.map(c => ({ ...c }))), hand: [], disc: [], energy: 0, block: 0, bold: (b.bold || 0) + (gift(t, 'horn') ? 2 : 0), dizzy: 0, wet: 0, dodge: b.dodge || 0, purr: (has(t, 'pebble') ? 3 : 0) + (gift(t, 'engine') ? 5 : 0), sneak: 0, habits: {}, turn: 0, n: 0, count: 0, sides: {}, wait: {}, still: chance(b.still) };
  if (rule(t, 'leaks')) addWet(t, 1); if (rule(t, 'dust')) giveCard(t.fight, 'hairball', 1); if (kind !== 'fight' && has(t, 'blanket')) healTrip(t, 12);
  t.phase = 'fight'; beginTurn(t);
}
const addWet = (t, n) => { if (!has(t, 'umbrella')) t.fight.wet += n; };
const giveCard = (f, id, n) => { while (n-- > 0) f.draw.splice(between(0, f.draw.length), 0, { id, up: 0 }); };
const HAND = 10;
// Every card gets a number when it comes into the hand, so the screen knows which ones are new. made: it did not come from the draw pile.
const toHand = (f, c, made = 0) => { c.u = f.dealt = (f.dealt || 0) + 1; if (made) c.made = 1; else delete c.made; f.hand.push(c); };
function drawCards(t, n) {
  const f = t.fight;
  while (n-- > 0 && f.hand.length < HAND) {
    if (!f.draw.length) { if (!f.disc.length) return; f.draw = shuffle(f.disc); f.disc = []; f.mixed = (f.mixed || 0) + 1; f.mixAt = f.dealt || 0; }
    const c = f.draw.pop(); if (CARDS[c.id].kind === 'junk' && has(t, 'brush')) { f.block += upBy(t, 'fluffUp', 5); n++; continue; } toHand(f, c);
  }
}
function beginTurn(t) {
  const f = t.fight, b = t.bonus, first = f.turn++ === 0;
  for (const id in f.wait) if (f.wait[id] > 0) f.wait[id]--;
  Object.assign(f, { energy: 3 + (first ? b.energy || 0 : 0) + (has(t, 'capcrown') ? 1 : 0) + (gift(t, 'clock') ? 1 : 0), block: first ? b.fluff || 0 : f.stay ? f.block : Math.floor(f.block * Math.min(100, (b.keep || 0) + (gift(t, 'fort') ? 100 : 0)) / 100), air: 0, stay: 0, free: 0, n: 0, sides: {}, full: 0, plotted: 0, rung: 0 }); if (gift(t, 'fort')) f.block += upBy(t, 'fluffUp', 4);
  for (const e of f.foes) { e.took = 0; e.dodge = FOES[e.id].flutter || 0; }
  if (!first && b.sun) healTrip(t, Math.ceil(t.max * b.sun / 100));
  if (f.habits.motor) f.purr += f.habits.motor; if (f.habits.yarns) for (const e of alive(f)) e.tangle += knot(t, f.habits.yarns);
  drawCards(t, 5 + chance(b.perch) + (first ? b.draw || 0 : 0) + (has(t, 'velvet') ? 1 : 0) + (f.habits.threeam || 0) - (gift(t, 'clock') ? 1 : 0) - (gift(t, 'shadow') ? 1 : 0));
  if (gift(t, 'beans')) for (let i = 0; i < 2 && f.hand.length < HAND; i++) toHand(f, { id: 'bean', up: 0 }, 1);
}
const alive = f => f.foes.filter(e => e.hp > 0);
const movesOf = e => e.raged && FOES[e.id].rage || FOES[e.id].moves;
const moveOf = e => { if (e.stun) return { stun: 1 }; const l = movesOf(e), from = e.raged ? 0 : FOES[e.id].from || 0; return l[e.step < l.length ? e.step : from + (e.step - from) % (l.length - from)]; };
const foeHit = (t, e, m = moveOf(e)) => Math.floor(((m.hit || 0) + e.bold) * hitScale(t) * (e.dizzy > 0 ? .75 : 1) * (gift(t, 'wild') ? 1.15 : 1));
const windAt = (t, e) => Math.round((moveOf(e).wind || 0) * hpScale(t));
const incoming = t => alive(t.fight).reduce((s, e) => { const m = moveOf(e); return s + (m.hit ? foeHit(t, e) * (m.times || 1) : 0); }, 0);
// Things at home make cards and healing stronger, in percent.
const upBy = (t, k, n) => Math.round(n * (1 + (t.bonus[k] || 0) / 100));
const healing = (t, n) => Math.round(upBy(t, 'healUp', n) * (1 + (t.bonus.bloom || 0) / 100));
const knot = (t, n) => n + (has(t, 'needle') ? 1 : 0);
const tangleHurt = (t, e) => upBy(t, 'hitUp', e.tangle);
function cardHit(t, c, e) {
  const k = cardOf(c), f = t.fight, soft = (e?.charm > 0 ? 1.5 : 1) * (f.dizzy > 0 ? .75 : 1) * (f.sneak ? 2 : 1) * (gift(t, 'wild') ? 1.6 : 1); if (k.flop) return Math.floor(f.block * soft);
  return Math.floor(upBy(t, 'hitUp', k.hit + (k.zoom || 0) * f.n + (k.knots && e ? e.tangle : 0) + f.bold + (has(t, 'plume') && k.kind === 'playful' ? 2 : 0) + (t.bonus[c.id] || 0)) * soft);
}
const cardTimes = (t, k) => (k.each ? t.fight.n + 1 : k.times || 1) + (has(t, 'twin') && !t.fight.rung ? 1 : 0);
const cardBlock = (t, k) => Math.floor((k.power ? k.block : upBy(t, 'fluffUp', k.block + (has(t, 'thimble') && k.kind === 'sweet' ? 2 : 0))) * (t.fight.wet > 0 ? .75 : 1));
const needsTarget = k => !k.all && !k.rnd && !!(k.hit || k.flop || k.charm || k.dizzy || k.tangle || k.after?.[1].tangle);
function costOf(t, c) {
  const k = cardOf(c), f = t.fight; if (k.stuck) return 99; if (!f) return k.cost; if (f.free || rule(t, 'moon') && !f.count || c.id === 'swat' && gift(t, 'gloves')) return 0;
  if (k.kind === 'devious' && f.habits.plot && !f.plotted) return 0; return Math.max(0, k.cost - (k.count ? f.count : 0));
}
const canPlay = (t, c) => costOf(t, c) <= t.fight.energy;

// Once per run, Balou gets up again: a cloud bed at home, or the spare life.
function getUp(t, log) { if (t.hp > 0) return; let up = t.bonus.revive || 0; if (up) t.bonus.revive = 0; else if (has(t, 'spare') && !t.spent) { up = 50; t.spent = 1; } if (up) { t.hp = Math.ceil(t.max * up / 100); log.add({ k: 'up', n: t.hp }); } }
// Every function below returns a list of things that happened, each with a copy of the state, so the screen can play them one by one.
const logger = t => { const list = []; return { list, add: e => list.push({ ...e, fight: JSON.parse(JSON.stringify(t.fight)), hp: t.hp }) }; };
function playCard(t, i, target) {
  const f = t.fight, c = f?.hand[i], k = c && cardOf(c); if (!k || t.phase !== 'fight' || !canPlay(t, c)) return null;
  let e = f.foes[target]; if (!(e?.hp > 0)) e = alive(f)[0];
  const log = logger(t), sneaky = f.sneak && (k.hit || k.flop); if (k.kind === 'devious' && f.habits.plot && !f.plotted && k.cost) f.plotted = 1;
  f.energy -= costOf(t, c); f.hand.splice(i, 1); f.count++; t.count++;
  const twice = has(t, 'number') && t.count % 9 === 0; const both = gift(t, 'shadow') && !f.n && !k.hab; if (twice) log.add({ k: 'charm', id: 'number' }); if (both) log.add({ k: 'gift', id: 'shadow' });
  for (let n = 1 + (twice ? 1 : 0) + (both ? 1 : 0); n > 0; n--) {
    if (k.hab) f.habits[c.id] = (f.habits[c.id] || 0) + k.hab;
    const now = k.after && f.sides[k.after[0]] ? Object.entries(k.after[1]).reduce((o, [x, v]) => ({ ...o, [x]: (o[x] || 0) + v }), { ...k }) : { ...k };
    doMove(t, now, k.all ? alive(f) : needsTarget(k) ? [e?.hp > 0 ? e : alive(f)[0]].filter(Boolean) : [], a => cardHit(t, c, a), log);
    if (gift(t, 'horn') && (k.hit || k.flop) && !k.all && !k.rnd && t.hp > 0) { const d = cardHit(t, c) * cardTimes(t, k); for (const a of alive(f)) if (a !== e) strike(t, a, d, log); }
  }
  if (k.kind === 'sweet') quest(t, 'sweet');
  if (sneaky) f.sneak = Math.max(0, f.sneak - 1); if (k.hit || k.flop) f.rung = 1;
  f.n++; f.sides[k.kind] = 1; if (!k.once && !k.hab) f.disc.push(c);
  if (f.habits.whirl && c.id !== 'whirl' && alive(f).length) { strike(t, pickOne(alive(f)), upBy(t, 'hitUp', f.habits.whirl), log); }
  if (!f.full && ['devious', 'playful', 'sweet'].filter(s => f.sides[s]).length >= (gift(t, 'mask') ? 2 : 3) && alive(f).length) fullBalou(t, log);
  log.add({ k: 'end' }); return log.list;
}
// All three sides in one turn.
function fullBalou(t, log) {
  const f = t.fight; f.full = 1; quest(t, 'full'); f.energy += 1 + (has(t, 'lantern') ? 1 : 0); drawCards(t, 1 + (has(t, 'candle') ? 1 : 0) + (rule(t, 'echo') ? 1 : 0));
  const b = (has(t, 'mirror') ? 6 : 0) + (f.habits.puddle || 0); if (b) f.block += upBy(t, 'fluffUp', b); if (f.habits.puddle) healTrip(t, healing(t, 2));
  log.add({ k: 'full' }); if (has(t, 'whistle')) for (const e of alive(f)) strike(t, e, upBy(t, 'hitUp', 6), log);
}
function useTreat(t, i) {
  const id = t.treats[i], k = TREATS[id], f = t.fight; if (!k) return null;
  if (!f) { if (!k.heal) return null; t.treats.splice(i, 1); healTrip(t, healing(t, k.heal + (has(t, 'gravy') ? 6 : 0))); return []; }
  if (t.phase !== 'fight') return null; const log = logger(t); t.treats.splice(i, 1);
  for (let n = gift(t, 'snacks') ? 2 : 1; n > 0; n--) doMove(t, { ...k, heal: (k.heal || 0) + (has(t, 'gravy') ? 6 : 0) }, alive(f), a => Math.floor(upBy(t, 'hitUp', k.hit) * (a.charm > 0 ? 1.5 : 1)), log); quest(t, 'treat'); return log.list;
}
// Gear powers. t.gear is a list of what gearPower() in catalog.js makes.
const powerReady = (t, slot) => !(t.fight.wait?.[slot] > 0);
function usePower(t, slot, target) {
  const f = t.fight, k = t.gear?.find(g => g.slot === slot); if (!k || t.phase !== 'fight' || !powerReady(t, slot)) return null;
  let e = f.foes[target]; if (!(e?.hp > 0)) e = alive(f)[0]; const log = logger(t); (f.wait ??= {})[slot] = k.wait;
  const n = alive(f).length, aims = slot === 'weapon' && !k.sweep ? [e] : alive(f);
  doMove(t, { ...k, to: e }, aims, a => Math.floor(k.hit * (a.charm > 0 ? 1.5 : 1) * (k.finish && a.hp < a.max / 2 || k.fresh && a.hp > a.max / 2 ? 2 : 1)), log);
  if (k.splash) for (const a of alive(f)) if (a !== e) strike(t, a, Math.floor(k.hit * k.splash), log);
  if (k.finish && alive(f).length < n) f.wait[slot] = 0;
  return log.list;
}

// Damage to one opponent, and everything that follows from it. touch: a hit by Balou himself, not yarn or tricks.
function strike(t, e, d, log, touch = false, pierce = 0) {
  const f = t.fight, F = FOES[e.id], foe = f.foes.indexOf(e); if (e.hp <= 0) return 0;
  if (touch && e.dodge > 0) { e.dodge--; log.add({ k: 'hit', foe, n: 0, miss: 1 }); return 0; }
  const stop = pierce ? 0 : Math.min(e.block, d); e.block -= stop; let n = d - stop; if (F.pop) n = Math.min(1, n); hurt(t, e, n, log, { k: 'hit', foe, n });
  if (e.hp > 0) {
    if (F.wakes && moveOf(e).sleep) e.step = F.from;
    if (F.bounce && touch) e.block += Math.round(F.bounce * hpScale(t));
  }
  if (F.spikes && touch) { const sp = Math.round(F.spikes * hitScale(t)), s = Math.min(f.block, sp); f.block -= s; if (sp > s) { f.hurt = 1; t.hp = Math.max(0, t.hp - sp + s); log.add({ k: 'ouch', n: sp - s }); getUp(t, log); } }
  return n;
}
function hurt(t, e, n, log, event) {
  const f = t.fight, F = FOES[e.id], foe = f.foes.indexOf(e); if (F.cap) { n = Math.min(n, Math.max(0, Math.ceil(e.max * F.cap) - e.took)); if ('n' in event) event.n = n; } e.hp = Math.max(0, e.hp - n); e.took += n;
  if (e.hp <= 0 && F.again && !e.used) { e.used = 1; e.hp = Math.ceil(e.max * .5); e.tangle = 0; log.add(event); log.add({ k: 'again', foe }); return; }
  log.add(event);
  if (e.hp > 0) {
    const m = moveOf(e); if (m.wind && e.took >= windAt(t, e)) { e.stun = 1; log.add({ k: 'stun', foe }); }
    if (F.rage && !e.raged && e.hp <= e.max / 2) { e.raged = 1; e.step = 0; e.stun = 0; log.add({ k: 'rage', foe }); }
    return;
  }
  quest(t, 'foe'); if (e.belly) { f.disc.push(...e.belly); e.belly = null; } if (e.stole) { t.fish += e.stole; e.stole = 0; }
  if (has(t, 'hook')) t.fish += 3; if (f.habits.hungry) { healTrip(t, healing(t, f.habits.hungry)); f.energy++; }
  log.add({ k: 'bye', foe });
}
// Everything a card, a treat or a piece of gear can do. hitOn gives the strength of one hit on someone.
function doMove(t, k, aims, hitOn, log) {
  const f = t.fight;
  if (k.befriend && k.to) { const a = k.to, n = FOES[a.id].big ? Math.min(a.hp, k.befriend) : a.hp; if (!FOES[a.id].big) a.used = 1; hurt(t, a, n, log, { k: 'hit', foe: f.foes.indexOf(a), n }); }
  if (k.storm) for (const a of aims) strike(t, a, k.storm * f.hand.length, log);
  if (k.royal) { drawCards(t, k.royal); f.energy += f.hand.reduce((s, c) => s + Math.min(3, cardOf(c).stuck ? 0 : cardOf(c).cost), 0); }
  if (k.copy) for (const c of f.hand.filter(c => !['junk', 'quest'].includes(CARDS[c.id].kind)).slice(0, HAND - f.hand.length)) toHand(f, { ...c }, 1);
  if (k.disarm) { let n = k.disarm; for (const a of aims) { n += a.block; a.block = 0; } f.block += n; log.add({ k: 'fluff', n }); }
  if (k.again) f.wait = { [k.slot]: k.wait };
  if (k.air) f.air = 1; if (k.free) f.free = 1;
  if (k.hit || k.flop) for (let n = k.power || !k.kind ? k.times || 1 : cardTimes(t, k); n > 0; n--) {
    const l = k.rnd ? alive(f).length ? [pickOne(alive(f))] : [] : aims;
    for (const a of l) if (a.hp > 0 && t.hp > 0) strike(t, a, hitOn(a), log, !k.all, k.pierce);
  }
  if (gift(t, 'loom') && k.kind && (k.hit || k.flop) && t.hp > 0) for (const a of k.rnd ? alive(f) : aims) if (a.hp > 0) { a.tangle += knot(t, 2); log.add({ k: 'tangle', foe: f.foes.indexOf(a), n: a.tangle }); }
  if (t.hp <= 0) return;
  for (const a of aims) if (a.hp > 0) { a.charm += k.charm || 0; a.dizzy += k.dizzy || 0; if (k.tangle) a.tangle += knot(t, k.tangle); if (k.knot) a.tangle *= k.knot; if (k.tangle) log.add({ k: 'tangle', foe: f.foes.indexOf(a), n: a.tangle }); }
  if (k.block) { const n = cardBlock(t, k); f.block += n; log.add({ k: 'fluff', n }); }
  if (k.heal) { const n = healTrip(t, healing(t, k.heal)); log.add({ k: 'heal', n }); }
  if (k.fish) { t.fish += k.fish; log.add({ k: 'coins', n: k.fish }); }
  if (k.dodge) f.dodge += k.dodge; if (k.stay) f.stay = 1; if (k.sneak) f.sneak += k.sneak; if (k.purr) { f.purr += k.purr; log.add({ k: 'purr', n: k.purr }); }
  if (k.bold) { f.bold += k.bold; log.add({ k: 'bold', n: k.bold }); }
  for (let i = k.beans || 0; i > 0 && f.hand.length < HAND; i--) toHand(f, { id: 'bean', up: 0 }, 1);
  f.energy += k.energy || 0; if (k.draw) drawCards(t, k.draw);
}

/* ---------- the opponents' turn ---------- */
function endTurn(t) {
  const f = t.fight, log = logger(t), fleas = f.hand.filter(c => c.id === 'flea').length;
  f.disc.push(...f.hand.filter(c => !CARDS[c.id].fades)); f.hand = [];
  if (f.purr) { const n = upBy(t, 'fluffUp', f.purr); f.block += n; log.add({ k: 'fluff', n }); }
  if (!f.block && has(t, 'slipper')) { f.block = upBy(t, 'fluffUp', 6); log.add({ k: 'fluff', n: f.block }); }
  if (fleas) { f.hurt = 1; t.hp = Math.max(0, t.hp - fleas * 2); log.add({ k: 'ouch', n: fleas * 2 }); getUp(t, log); if (t.hp <= 0) return log.list; }
  f.wet = Math.max(0, f.wet - 1); f.dizzy = Math.max(0, f.dizzy - 1); log.add({ k: 'end' });
  const still = f.still > 0; if (still) f.still--;
  for (const e of alive(f)) e.block = 0;
  for (const e of alive(f)) if (e.tangle > 0) { const n = tangleHurt(t, e); e.tangle--; hurt(t, e, n, log, { k: 'yarn', foe: f.foes.indexOf(e), n }); }
  for (const e of [...alive(f)]) { if (!still && e.hp > 0) foeTurn(t, e, log); if (t.hp <= 0) return log.list; e.dizzy = Math.max(0, e.dizzy - 1); e.charm = Math.max(0, e.charm - 1); }
  if (!alive(f).length) return log.list;
  beginTurn(t); log.add({ k: 'end' }); return log.list;
}
function foeTurn(t, e, log) {
  const f = t.fight, F = FOES[e.id], m = moveOf(e), foe = f.foes.indexOf(e), hp = hpScale(t);
  if (m.stun) { e.stun = 0; e.step += 2; return log.add({ k: 'act', foe }); }
  if (m.hit) for (let n = 0; n < (m.times || 1) && t.hp > 0; n++) {
    if (f.air || f.dodge > 0) { if (!f.air) f.dodge--; log.add({ k: 'attack', foe, n: 0, miss: 1 }); continue; }
    const d = foeHit(t, e, m), s = Math.min(f.block, d), n2 = d - s; f.block -= s; t.hp = Math.max(0, t.hp - n2);
    if (n2) { f.hurt = 1; if (f.purr && !gift(t, 'engine')) f.purr--; if (has(t, 'acorn') && !f.cracked) { f.cracked = 1; f.late = 2; } }
    log.add({ k: 'attack', foe, n: n2 }); getUp(t, log);
    if (gift(t, 'sweater') && t.hp > 0) { strike(t, e, upBy(t, 'hitUp', 9), log); if (e.hp <= 0) return; }
  }
  if (t.hp <= 0) return;
  if (f.late) { drawCards(t, f.late); f.late = 0; }
  if (m.steal) { const s = Math.min(m.steal, t.fish); t.fish -= s; e.stole = (e.stole || 0) + s; }
  if (m.guard) for (const a of m.all ? alive(f) : [e]) a.block += Math.round(m.guard * hp);
  if (m.drain) e.hp = Math.min(e.max, e.hp + Math.round(m.drain * hp));
  e.bold += (m.bold || 0) + (F.grow || 0); if (m.wet) addWet(t, m.wet + 1); if (m.dizzy) f.dizzy += m.dizzy + 1;   // one more, because one goes away at the end of this turn
  if (m.give) giveCard(f, ...m.give);
  if (m.eat) { const from = f.draw.length >= m.eat ? f.draw : f.disc; (e.belly ??= []).push(...from.splice(-m.eat, m.eat)); }
  if (m.call && alive(f).length < 3) { const n = makeFoe(t, m.call, false), dead = f.foes.findIndex(x => x.hp <= 0); if (dead >= 0) f.foes[dead] = n; else f.foes.push(n); }
  e.step++; if (m.flee) { e.hp = 0; e.fled = 1; log.add({ k: 'flee', foe }); } else if (!m.hit) log.add({ k: 'act', foe });
}

/* ---------- after a fight, and the way home ---------- */
const NEXT_LEVEL = 2, BOSS_GOLD = [36, 48, 64, 90], BOSS_FINDS = [[3, 0, 2], [3, 1, 3], [4, 4, 3], [5, 5, 3]];   // NEXT_LEVEL: beating the boss of this floor opens the next level. For every floor: how many pieces of one item, luck, lowest rarity
function winFight(t, home) {
  const { kind, hurt } = t.fight, last = t.floor === FLOORS.length - 1; if (!hurt) quest(t, 'clean'); if (kind !== 'fight') quest(t, 'big'); t.fight = null; t.won++; healTrip(t, healing(t, t.bonus.heal || 0));
  const boss = kind === 'boss', elite = kind === 'elite', d = { kind, last: boss && last, opens: boss && t.floor >= NEXT_LEVEL, fish: gainFish(t, boss ? BOSS_GOLD[t.floor] : elite ? between(17, 24) : between(7, 12)), finds: [], cards: boss && last ? [] : rollCards(t, 3, boss ? 2 : 0), charms: elite ? rollCharms(t, 1) : [], pick: boss && !last ? rollCharms(t, 3, true) : null };
  if (boss) { const [n, luck, min] = BOSS_FINDS[t.floor], f = rollFind(t, home, luck, min); for (let i = 0; i < n; i++) d.finds.push(f); } else if (elite) d.finds.push(rollFind(t, home, 2, 1)); else if (Math.random() < .6 || gift(t, 'nose')) d.finds.push(rollFind(t, home));
  if (kind !== 'fight') for (let i = chance(t.bonus.plunder); i > 0; i--) d.finds.push(rollFind(t, home, 2, 1));
  if (has(t, 'sack')) d.finds.push(rollFind(t, home)); if (elite && rule(t, 'crowd')) d.finds.push(rollFind(t, home, 2, 1));
  if (d.opens && t.depth >= DEPTH.godlike) for (let i = last ? 2 : 1; i > 0; i--) { const begun = FINDS.filter(i => i.r === 5 && i.slot !== 'food' && home.pieces[i.id] && !home.have[i.id]); d.finds.push(begun.length && Math.random() < .7 ? begun[0].id : pickItem(5, home)); if (Math.random() < DEPTH.salmon) d.finds.push('stardust'); }
  if (rule(t, 'party') || gift(t, 'snacks') || Math.random() < (elite ? .6 : .35)) d.treat = addTreats(t, [rollTreat()])[0];
  // Now and then somebody left a quest. The first one comes early, so everybody meets them.
  if (t.floor < FLOORS.length - 1 && (t.quests?.length || 0) < 2 && t.row < t.map.length - 4 && Math.random() < (t.asked ? .2 : t.row < 1 ? 0 : .6)) { const q = rollQuest(t); if (q) { t.asked = 1; d.quest = q; } }
  t.bag.push(...d.finds); d.charms.forEach(c => addCharm(t, c)); t.data = d; t.phase = 'reward';
}
// At a sunny spot and after a boss there is a cat flap: everything comes home. Before the first room there is nothing to lose.
const atFlap = t => t.row < 0 || ['rest', 'boss'].includes(t.map[t.row]?.[t.col]?.type) || has(t, 'zip');
// how: 'home' and 'boss' keep everything. 'slip' drops half on the way. 'sleepy' loses everything found on this run, or half with the zipped bag.
function endTrip(t, how) {
  let lost = []; const before = t.fish, half = how === 'slip' || how === 'sleepy' && has(t, 'zip');
  if (how === 'slip' || how === 'sleepy') { shuffle(t.bag); lost = t.bag.splice(0, half ? Math.floor(t.bag.length / 2) : t.bag.length); t.fish = half ? Math.ceil(t.fish / 2) : 0; }
  t.fight = null; t.phase = 'end'; t.data = { how, lost, fishLost: before - t.fish };
}
