// What Mickey and Felix trade in front of the cave: a pool of 60 boosts, of which three are on offer at a time. A boost works for one run.
// [name, about how many ingredients they ask, what it does, picture, text]. More helpful costs more. The text is made from the bonus or the charm if it is left out.
// What it does: b are bonuses as in BONUS_TEXT. treats: which ones, or how many random ones. charm: which lucky charm, or 1 for a random one. learn: a card. good: how many random good cards. forget: cards that leave. fish: coins. find: a find, with this much luck.
const MOST_BOOSTS = 3, REFRESH = 10;   // how many fit in his bag, and the minutes before he can ask for other boosts again
const BOOSTS = Object.fromEntries(Object.entries({
  // health and healing
  soup:     ['Hearty soup', 13, { b: { hp: 10 } }, 'treat soup'],
  stew:     ['Pot of stew', 22, { b: { hp: 18 } }, 'charm gravy'],
  roast:    ['Sunday roast', 36, { b: { hp: 28 } }, 'sign health'],
  plasters: ['Box of plasters', 21, { b: { heal: 3 } }, 'sign heal'],
  firstaid: ['First aid kit', 44, { b: { heal: 6 } }, 'sign heal'],
  honey:    ['Jar of honey', 16, { b: { healUp: 30 } }, 'charm stone'],
  sunjar:   ['Sun in a jar', 37, { b: { sun: 2 } }, 'charm candle'],
  spare:    ['Spare life', 100, { charm: 'spare' }, 'charm spare'],
  // defense
  vest:     ['Padded blanket', 18, { b: { fluff: 6 } }, 'charm blanket'],
  pillow:   ['Pillow fort', 34, { b: { fluff: 12 } }, 'sign defense'],
  shampoo:  ['Fluffy shampoo', 24, { b: { fluffUp: 15 } }, 'charm brush'],
  sturdy:   ['Sturdy box', 31, { b: { keep: 30 } }, 'sign defense'],
  dust:     ['Magic dust', 46, { b: { dodge: 1 } }, 'sign dodge'],
  // attack
  polish:   ['Claw polish', 38, { b: { swat: 2 } }, 'sign attack'],
  cheddar:  ['Sharp cheddar', 28, { b: { hitUp: 10 } }, 'treat cheese'],
  chili:    ['Chili fish', 60, { b: { hitUp: 25 } }, 'treat jerky'],
  morning:  ['Morning exercise', 33, { b: { bold: 1 } }, 'sign strength'],
  lionmask: ['Lion mask', 62, { b: { bold: 2 } }, 'sign strength'],
  springs:  ['Spring shoes', 20, { b: { pounce: 4 }, learn: 'pounce' }, 'charm slipper', 'starts with the Pounce card, and it hits 4 harder'],
  // opponents
  jingle:   ['Jingle bell', 27, { b: { dizzy: 1 } }, 'charm bell'],
  torch:    ['Flashlight', 42, { b: { wish: 2 } }, 'sign exposed'],
  stopwatch: ['Stopwatch', 64, { b: { still: .5 } }, 'sign stun', 'in half of the fights, opponents skip their first turn'],
  // energy and cards
  milk:     ['Fresh milk', 23, { b: { energy: 1 } }, 'treat milk'],
  cream:    ['Double cream', 43, { b: { energy: 2 } }, 'treat cream'],
  splash:   ['Cold splash', 15, { b: { draw: 1 } }, 'sign wet'],
  alarm:    ['Alarm clock', 39, { b: { draw: 3 } }, 'charm bell', 'draw 3 more cards on turn 1'],
  sleeve:   ['Extra sleeve', 48, { b: { perch: .5 } }, 'sign draw', 'every turn, half a chance to draw 1 more card'],
  practice: ['Practice book', 19, { b: { train: 2 } }, 'sign cards', '2 of his cards start better'],
  diploma:  ['Cat school diploma', 47, { b: { train: 5 } }, 'sign cards', '5 of his cards start better'],
  comic:    ['Comic book', 40, { good: 1 }, 'sign draw', 'starts with a random strong card'],
  forgetea: ['Forgetful tea', 35, { forget: ['swat', 'swat'] }, 'sign give', 'forgets 2 Swats, so his better cards come up more often'],
  // loot
  luck:     ['Lucky button', 30, { b: { luck: 2 } }, 'charm button', 'better loot'],
  clover:   ['Four-leaf clover', 54, { b: { luck: 4 } }, 'treat leaf', 'much better loot'],
  purse:    ['Coin purse', 14, { b: { fishy: 25 } }, 'sign coins'],
  piggy:    ['Piggy bank', 32, { b: { fishy: 60 } }, 'sign coins'],
  pocket:   ['Pocket money', 12, { fish: 30 }, 'sign coins', 'starts with 30 coins'],
  headstart: ['Early find', 26, { find: 1 }, 'sign bag', 'starts with a find in his bag'],
  parcel:   ['Wrapped parcel', 52, { find: 5 }, 'sign bag', 'starts with a find, with a lot of extra luck'],
  treasure: ['Treasure map', 68, { b: { plunder: 1 } }, 'charm postcard'],
  // treats
  snacks:   ['Snack box', 10, { treats: 2 }, 'charm lunchbox', '2 surprise treats to use in a fight'],
  picnic:   ['Picnic basket', 20, { treats: 3 }, 'charm lunchbox', '3 surprise treats to use in a fight'],
  tunatogo: ['Tuna to go', 17, { treats: ['tuna', 'tuna'] }, 'treat tuna'],
  board:    ['Cheese board', 16, { treats: ['cheese', 'cheese'] }, 'treat cheese'],
  hotdogs:  ['Hot sausages', 25, { treats: ['sausage', 'sausage'] }, 'treat sausage'],
  fries:    ['Bag of shrimps', 18, { treats: ['shrimps', 'shrimps'] }, 'treat shrimps'],
  pouch:    ['Catnip pouch', 24, { treats: ['leaf', 'leaf'] }, 'treat leaf'],
  jar:      ['Cookie jar', 29, { treats: ['cookie'] }, 'treat cookie'],
  // lucky charms
  charm:    ['Mystery sack', 45, { charm: 1 }, 'charm sack', 'a surprise lucky charm'],
  umbrella: ['Doll umbrella', 11, { charm: 'umbrella' }],
  coupon:   ['Old coupon', 15, { charm: 'coupon' }],
  hook:     ['Fish hook', 14, { charm: 'hook' }],
  warm:     ['Tiny blanket', 21, { charm: 'blanket' }],
  pebble:   ['Smooth pebble', 25, { charm: 'pebble' }],
  needle:   ['Knitting needle', 22, { charm: 'needle' }],
  plume:    ['Grey feather', 36, { charm: 'plume' }],
  thimble:  ['Silver thimble', 30, { charm: 'thimble' }],
  mirror:   ['Pocket mirror', 34, { charm: 'mirror' }],
  whistle:  ['Tin whistle', 41, { charm: 'whistle' }],
  zip:      ['Zipped bag', 45, { charm: 'zip' }],
  number:   ['Number nine', 37, { charm: 'number' }],
}).map(([id, [name, want, does, pic, text]]) => [id, { name, want, ...does, pic: (pic || 'charm ' + does.charm).split(' '), text }]));
const TREAT_TEXT = { tuna: '2 energy', cheese: 'draw 3 cards', sausage: 'attack everyone for 14', shrimps: 'heal 14', leaf: '2 strength', cookie: 'the rest of the turn is free' };
function boostText(id) {
  const b = BOOSTS[id]; if (b.text) return b.text; if (b.charm) return charmText(b.charm);
  return b.treats ? `${b.treats.length} ${b.treats.length > 1 ? 'treats, each' : 'treat'}: ${TREAT_TEXT[b.treats[0]]}` : bonusText(b.b);
}

// Three boosts on offer, a cheap, a middle and a strong one, with for each a list of [rarity of the ingredient, how many]. not: which ones may not come up now.
// Every open place is asked for, so the old places stay worth a visit.
function newOrders(open, not = []) {
  const all = Object.keys(BOOSTS).sort((a, b) => BOOSTS[a].want - BOOSTS[b].want), third = all.length / 3, ids = [0, 1, 2].map(k => pickOne(all.slice(k * third, (k + 1) * third).filter(id => !not.includes(id))));
  const queue = [], next = has => { if (!queue.some(r => !has.includes(r))) queue.push(...shuffle(Array.from({ length: open }, (_, k) => k))); return queue.splice(queue.findIndex(r => !has.includes(r)), 1)[0]; };
  return Object.fromEntries(ids.map(id => {
    const want = BOOSTS[id].want, kinds = []; while (kinds.length < Math.min(want < 20 ? 2 : want < 40 ? 3 : want < 70 ? 4 : 5, open)) kinds.push(next(kinds));
    const part = kinds.map(() => .6 + Math.random()), sum = part.reduce((x, y) => x + y), total = Math.round(want * (.9 + Math.random() * .2)), n = part.map(x => Math.max(1, Math.round(total * x / sum)));
    n[0] = Math.max(1, n[0] + total - n.reduce((x, y) => x + y)); return [id, kinds.map((r, k) => [r, n[k]]).sort((x, y) => x[0] - y[0])];
  }));
}
const goodOrders = (o, open) => !!o && Object.keys(o).length === 3 && Object.entries(o).every(([id, l]) => BOOSTS[id] && Array.isArray(l) && l.length > 0 && l.every(x => Array.isArray(x) && x[0] >= 0 && x[0] < open && x[1] > 0));

// Surprises are decided when he packs the boost, so that leaving and coming back does not change them.
function packBoost(id) {
  const b = BOOSTS[id], got = {};
  if (typeof b.treats === 'number') got.treats = Array.from({ length: b.treats }, rollTreat); if (b.charm === 1) got.charm = rollCharms({ charms: [] }, 1)[0];
  if (b.good) got.learn = pickOne(CARD_POOL.filter(k => CARDS[k].r === 2 || CARDS[k].r === 3)); return got;
}
// Puts everything from the packed boosts into a run that starts. The bonuses are already in it. Older saves have a list of treats or the name of a charm.
function useBoosts(t, packed, home) {
  for (const id in packed) {
    const v = packed[id], got = Array.isArray(v) ? { treats: v } : typeof v === 'string' ? { charm: v } : v, o = { ...BOOSTS[id], ...(typeof got === 'object' ? got : {}) };
    if (Array.isArray(o.treats)) t.treats.push(...o.treats.filter(x => TREATS[x]));
    if (o.charm) { const c = CHARMS[o.charm] && !has(t, o.charm) ? o.charm : rollCharms(t, 1)[0]; if (c) addCharm(t, c); }
    if (o.learn) t.deck.push({ id: o.learn, up: 0 }); for (const c of o.forget || []) forget(t, c);
    if (o.fish) t.fish += o.fish; if (o.find) t.bag.push(rollFind(t, home, o.find));
  }
}
