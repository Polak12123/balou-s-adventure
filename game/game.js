// Ties everything together: the save, Balou at home, the menus, and what you tap.
{
const $ = id => document.getElementById(id);
const KEY = 'balou.save', HOUR = 36e5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
const NEEDS = [['food', 'Feed', '#e4574c'], ['fun', 'Play', '#9b59c4'], ['love', 'Cuddle', '#ec4f73']];
const FREE = ITEMS.filter(i => i.r < 0).map(i => i.id);

/* ================= the save ================= */
// Balou starts with every common thing, at common 1. The furniture stands in his room and he has the wooden sword with him; clothes wait in his wardrobe.
const START = Object.values(PATH).flatMap(l => l[0]), STARTED = { corner: PATH.corner[0][0], plant: PATH.plant[0][0], art: PATH.art[0][0], weapon: PATH.weapon[0][0] };
// fish: gold, the only money. It comes from Nine Lives Below and keeps its old name so that older saves still work. lv: the level of every kind of item.
const fresh = () => ({ at: Date.now(), fish: 20, xp: 0, needs: { food: 45, fun: 50, love: 45, rest: 90 }, slept: Date.now(), rested: 0, sound: true, music: true, volume: .8, still: matchMedia('(prefers-reduced-motion:reduce)').matches, advisor: 'both', turn: 'felix',
  have: Object.fromEntries([...FREE, ...START].map(i => [i, 1])), pieces: {}, seen: Object.fromEntries(START.map(i => [i, 1])), sets: [], fresh: [], decor: { wall: 'teal', rug: 'oval', bed: 'cushion', toy: 'ferret', collar: '', cape: '', wear: '', boots: '', ...STARTED }, armed: false,
  lv: Object.fromEntries(Object.keys(PATH).map(k => [k, 1])), depth: null, friends: {}, feast: 0, boost: {}, orders: {}, due: 0, redo: 0, lunch: [], open: 1, ing: {}, full: 0, calm: 0, gift: '', hot: 'garden', best: {}, top: [], week: { id: 0, n: 0, paid: false }, sky: 0, wind: 0, prize: 0, feats: {}, tally: {}, wish: Wishes.fresh(), stash: [], news: null, bday: '', flights: 0, bosses: 0, gifts: 1, box: null, view: 'home', trinkets: [], shiny: '', notes: Notice.fresh(), cloud: null, trip: null });
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const bdayText = () => { const [m, n] = S.bday.split('-'); return S.bday ? `${n} ${MONTHS[m - 1]}` : 'Set it'; };
function load(raw) {
  const s = fresh(); Year.bday = ''; if (!raw || typeof raw !== 'object') return s;
  const num = v => Number.isFinite(v) && v >= 0;
  for (const k of ['at', 'fish', 'xp', 'bosses', 'flights', 'feast', 'full', 'calm', 'rested', 'sky', 'wind', 'prize']) if (num(raw[k])) s[k] = raw[k];
  if (num(raw.volume)) s.volume = Math.min(1, raw.volume);
  for (const k of ['sound', 'music', 'still', 'armed']) if (typeof raw[k] === 'boolean') s[k] = raw[k];
  if (typeof raw.gift === 'string') s.gift = raw.gift; s.notes = Notice.load(raw.notes); s.cloud = Cloud.load(raw.cloud);
  s.slept = Math.min(Date.now(), num(raw.slept) && raw.slept || s.at); s.rested = Math.min(3, num(raw.restFrom) && s.rested ? 2 : s.rested);
  if (raw.advisor in ADVISORS) s.advisor = raw.advisor;
  for (const k in s.needs) if (num(raw.needs?.[k])) s.needs[k] = Math.min(100, raw.needs[k]);
  for (const i of FINDS) { if (raw.seen?.[i.id]) s.seen[i.id] = 1; if (raw.have?.[i.id] > 0) s.have[i.id] = raw.have[i.id]; if (raw.pieces?.[i.id] > 0) s.pieces[i.id] = raw.pieces[i.id]; }
  // Wearables used to share a place with the hats. The hat level stays, and pieces for the old cape count for the hat that took its place.
  const old = raw.lv && !('wear' in raw.lv); if (old && s.pieces.mooncape) { s.pieces.piratehat = (s.pieces.piratehat || 0) + s.pieces.mooncape; delete s.pieces.mooncape; }
  for (const slot in PATH) {
    const n = raw.lv?.[slot];
    s.lv[slot] = num(n) ? clamp(Math.floor(n), 1, topLevel(slot)) : 1;   // before there were levels, and before everything started at common 1
    if (slot === 'cape') for (let r = 0; r <= tierOf(s.lv.cape); r++) for (const id of PATH.cape[r]) { s.have[id] ||= 1; s.seen[id] = 1; }
    if (slot === 'weapon') continue;
    for (const l of PATH[slot]) for (const id of l.slice(1)) if (s.pieces[id]) { s.pieces[l[0]] = (s.pieces[l[0]] || 0) + s.pieces[id]; delete s.pieces[id]; }
  }
  for (const p in PLACES) if (num(raw.purse?.[p])) s.fish += raw.purse[p];   // every place used to have its own coins
  if (s.feast > DINNER.length) s.feast = 5;   // the birthday feast of older versions
  for (const id in BOOSTS) if (raw.boost?.[id]) s.boost[id] = raw.boost[id];
  if (Array.isArray(raw.lunch)) s.lunch = raw.lunch.filter(id => ITEM[id]?.slot === 'food' && ITEM[id].r >= 0).slice(0, LUNCH);
  for (const p of ORDER) if (num(raw.ing?.[p])) s.ing[p] = raw.ing[p];
  if (num(raw.depth)) s.depth = raw.depth;
  for (const i of ITEMS) if (i.friend && raw.have?.[i.id]) s.have[i.id] = 1;
  const lvl = levelAt(s.xp).l; for (const i of ITEMS) if (i.level <= lvl) s.have[i.id] = 1;
  if (num(raw.gifts)) s.gifts = clamp(Math.floor(raw.gifts), 1, lvl); if (raw.box && num(raw.box.l) && (raw.box.id === '' || ITEM[raw.box.id])) s.box = { l: raw.box.l, id: raw.box.id };   // an older save: the gifts of all his levels are waiting
  for (const id in FRIENDS) { const f = raw.friends?.[id]; if (num(f?.p) && num(f?.met)) s.friends[id] = { p: f.p, met: f.met }; }
  for (const k in s.decor) { const v = raw.decor?.[k]; if (v === '' && CAN_BE_EMPTY.includes(k) && (raw.lv?.[k] || !STARTED[k]) || ITEM[v]?.slot === k && s.have[v]) s.decor[k] = v; }
  if (ITEM[raw.decor?.cape]?.slot === 'wear' && s.have[raw.decor.cape]) s.decor.wear = raw.decor.cape;
  if (Array.isArray(raw.sets)) s.sets = raw.sets.filter(x => SLOTS.some(y => y[0] === x));
  if (Array.isArray(raw.fresh)) s.fresh = raw.fresh.filter(x => ITEM[x]);
  for (const p in PLACES) if ('flights' in raw && num(raw.best?.[p])) s.best[p] = raw.best[p];   // older saves have metres here
  s.top = Ranks.load(raw.top, s.best); s.week = Ranks.loadWeek(raw.week); s.feats = Feats.load(raw.feats); s.tally = Feats.loadTally(raw.tally); s.wish = Wishes.load(raw.wish); s.stash = Wishes.loadStash(raw.stash); s.news = Visits.load(raw.news); if (raw.have?.skyfish > 0) s.have.skyfish = raw.have.skyfish;
  if (num(raw.open)) s.open = clamp(Math.floor(raw.open), 1, ORDER.length);
  s.orders = goodOrders(raw.orders, s.open) && !(raw.due && !raw.trip) ? raw.orders : newOrders(s.open); s.due = raw.trip ? 1 : 0; if (num(raw.redo)) s.redo = Math.min(raw.redo, Date.now() + REFRESH * 6e4);
  if (ORDER.slice(0, s.open).includes(raw.hot)) s.hot = raw.hot;
  if (raw.walk && Array.isArray(raw.walk.bag)) { s.fish += raw.walk.fish || 0; s.left = raw.walk.bag.filter(x => ITEM[x]); }   // a walk from an older version: keep what he found
  if (Array.isArray(raw.trinkets)) s.trinkets = [...new Set(raw.trinkets)].filter(x => TRINKETS[x]); if (TRINKETS[raw.shiny]) s.shiny = raw.shiny;
  if (raw.trip?.v === 4 && Array.isArray(raw.trip.map)) s.trip = raw.trip;
  else if (raw.trip && Array.isArray(raw.trip.bag)) { s.fish += raw.trip.fish || 0; s.left = [...(s.left || []), ...raw.trip.bag.filter(x => ITEM[x])]; }   // a run in the old Nine Lives Below: Balou is home with everything he found
  if (/^\d+-\d+$/.test(raw.bday)) { const [m, n] = raw.bday.split('-').map(Number); if (m > 0 && m < 13 && n > 0 && n <= DAYS[m - 1]) s.bday = Year.bday = `${m}-${n}`; }
  s.view = s.trip ? 'dungeon' : raw.view === 'town' || raw.view === 'fly' ? 'town' : 'home'; return s;
}
let S, booted = false;
function save() { Feats.check(); const text = JSON.stringify(S); try { localStorage.setItem(KEY, text); } catch {} Keep.put(text); }

// Applies the time since the last call, so Balou also lives on while the game is closed.
function passTime() {
  const now = Date.now(), from = S.at; S.at = now;
  const hungry = Math.max(0, now - Math.max(from, S.full)) / HOUR, others = Math.max(0, now - Math.max(from, S.calm)) / HOUR;   // full: until when he stays full. calm: until when the rest stays up too
  for (const k in DECAY) S.needs[k] = Math.max(Math.min(S.needs[k], FLOOR), S.needs[k] - DECAY[k] * (k === 'food' ? hungry : others));
}
const fill = (k, n) => { S.needs[k] = clamp(S.needs[k] + n, 0, 100); };
const level = () => levelAt(S.xp);
// A new level: a gift that waits in his profile, and every ten levels a costume.
function addXp(n) {
  const a = level().l; S.xp += n; const b = level().l; if (b === a) return; Sound.good(); const c = COSTUMES.find(x => x.level > a && x.level <= b);
  if (c) { for (const [id] of [c.hat, c.wear]) S.have[id] = 1; } setTimeout(() => { toast(`Level ${b}! ${c ? `New costume: ${c.name}! ` : ''}A gift for Balou ${S.view === 'home' ? 'is waiting: tap his picture.' : 'is waiting at home.'}`, 4500); hud(); }, 400);
}
// gifts: the last level he opened the gift of. box: the piece that is in the next one, so it stays the same until it is opened.
const waiting = () => Math.max(0, level().l - S.gifts);
function giftNow() {
  const l = S.gifts + 1, ok = id => ITEM[id] && !S.have[id] && (S.pieces[id] || 0) < need(id); if (S.box?.l !== l || S.box.id && !ok(S.box.id)) { S.box = { l, id: giftPiece(l, S, nextArm) }; save(); }
  const id = S.box.id, p = ORDER[S.open - 1]; return { l, gold: giftGold(l), place: p, food: giftFood(l), id, n: id ? Math.min(giftTimes(l), need(id) - (S.pieces[id] || 0)) : 0 };
}
function openGift(kind) {
  if (!waiting()) return; const g = giftNow(); if (kind === 'piece' && !g.id) return;
  if (kind === 'gold') S.fish += g.gold; else if (kind === 'food') S.ing[g.place] = (S.ing[g.place] || 0) + g.food; else for (let i = 0; i < g.n; i++) addPiece(g.id);
  S.gifts++; S.box = null; Sound.good(); toast(kind === 'gold' ? `${g.gold} gold for Balou!` : kind === 'food' ? `${g.food} ${INGREDIENT[g.place][1]} for the kitchen!` : `${g.n > 1 ? `${g.n} pieces` : 'A piece'} of the ${ITEM[g.id].name}!`, 2600); hud(); drawSheet(); $('body').scrollTop = 0; save();
}
const inCostume = c => S.decor.cape === c.hat[0] && S.decor.wear === c.wear[0];

// Pieces wait until the item reaches the end of its rarity. Food is made as soon as it has all its pieces.
const need = id => id === 'stardust' ? 1 : RARITY[ITEM[id].r]?.pieces || 1;
const armReady = i => i.slot === 'weapon' && S.lv.weapon > i.r * LEVELS;   // his weapon level is far enough for this one
const done = id => ITEM[id].slot !== 'food' && (!!S.have[id] || !isLead(id));
function addPiece(id) {
  const i = ITEM[id]; S.pieces[id] = (S.pieces[id] || 0) + 1; if (armReady(i) && !S.have[id] && S.pieces[id] >= need(id)) { complete(id); return true; } if (i.slot !== 'food') return S.pieces[id] === need(id) && i.r > 0 && !done(id);
  if (S.pieces[id] < need(id)) return false; complete(id); return true;
}
function complete(id) {
  const i = ITEM[id]; delete S.pieces[id]; S.seen[id] = 1; if (!S.have[id] && i.slot !== 'food') S.fresh.push(id); S.have[id] = (S.have[id] || 0) + 1;
  if (!S.sets.includes(i.slot) && FINDS.filter(f => f.slot === i.slot && f.r <= TRADE_UP_TO).every(f => S.seen[f.id])) { S.sets.push(i.slot); S.fish += 500; setTimeout(() => toast(`Scrapbook page full: ${SLOTS.find(s => s[0] === i.slot)[1]}! You get 500 gold coins.`, 4000), 4300); }
}
/* ---------- upgrades ---------- */
const nextLead = slot => { const n = S.lv[slot]; return n < topLevel(slot) && n % LEVELS === 0 ? slot === 'weapon' && n ? nextArm(n / LEVELS) : PATH[slot][n / LEVELS][0] : ''; };   // the item at the next step up, when he is at the edge of one
// Any weapon of the next rarity is good enough to go on: the one that is furthest along, or else the kind he carries now.
const nextArm = r => { const kind = ITEM[S.decor.weapon]?.kind, far = id => S.have[id] ? 99 : (S.pieces[id] || 0) + (ITEM[id].kind === kind ? .5 : 0); return PATH.weapon[r].slice().sort((a, b) => far(b) - far(a))[0]; };
const lacks = slot => { const id = nextLead(slot); return id && ITEM[id].r > 0 && !S.have[id] ? Math.max(0, need(id) - (S.pieces[id] || 0)) : 0; };
function pay(n) { if (S.fish < n) { Sound.tap(); toast(`You need ${n - S.fish} more gold. Gold comes from Nine Lives Below.`, 3500); return false; } S.fish -= n; return true; }
// The easiest level is free when he can't pay, so there is always a way to earn gold again.
const feeFor = d => !d && S.fish < entryFee(0) ? 0 : entryFee(d);
let times = 1;   // how many levels one tap buys: 1, 10, or 0 for as many as he can pay
function plan(slot) {
  const n = S.lv[slot], room = n % LEVELS ? LEVELS - n % LEVELS : 1, most = times ? Math.min(times, room) : room; let levels = 0, cost = 0;
  while (levels < most) { const c = levelCost(n + levels); if (!times && levels && cost + c > S.fish) break; cost += c; levels++; } return { levels, cost };
}
// Pieces that are still missing for the next rarity can be bought, but only with gold. How many follows the x1, x10 and Max buttons.
const pieceCount = (id, miss) => times ? Math.min(times, miss) : clamp(Math.floor(S.fish / PIECE_PRICE[ITEM[id].r]), 1, miss);
function buyPieces(id, miss) {
  const i = ITEM[id], price = PIECE_PRICE[i.r]; if (!price) return toast(`${i.name} needs ${miss} more ${miss === 1 ? 'piece' : 'pieces'}. Godlike pieces can only be found in Nine Lives Below.`, 3500);
  const n = pieceCount(id, miss), cost = n * price; if (S.fish < cost) return toast(`You need ${cost - S.fish} more gold coins. Gold comes from Nine Lives Below.`, 3500);
  S.fish -= cost; S.pieces[id] = (S.pieces[id] || 0) + n; if (n === miss) { Sound.good(); toast(`${i.name} has all its pieces! Tap again for ${RARITY[i.r].name} 1.`, 3500); } else Sound.coin();
  hud(); drawSheet(); save();
}
function upgrade(slot) {
  const n = S.lv[slot]; if (n >= topLevel(slot)) return; const miss = lacks(slot), id = nextLead(slot);
  if (miss) return buyPieces(id, miss);
  const p = plan(slot); if (!pay(p.cost)) return; S.lv[slot] = n + p.levels; Wishes.count('up');
  if (id) { const tier = slot === 'weapon' && n ? PATH.weapon[n / LEVELS].filter(x => x === id || !S.have[x] && (S.pieces[x] || 0) >= need(x)) : PATH[slot][n / LEVELS]; if (S.pieces[id]) { S.pieces[id] -= Math.min(S.pieces[id], need(id)); if (!S.pieces[id]) delete S.pieces[id]; } const left = S.pieces[id]; for (const x of tier) if (!S.have[x]) complete(x); if (left) S.pieces[id] = left; S.fresh = S.fresh.filter(x => !tier.includes(x)); if (!(ITEM[S.decor[slot]]?.r > ITEM[id].r)) S.decor[slot] = id; wear(); addXp(10 + n / 10); Sound.good(); toast(`${ITEM[id].name}! ${RARITY[ITEM[id].r].name} 1.${effectText(id) ? ` ${effectText(id)}.` : ''}`, 4000); }
  else { Sound.coin(); if (S.lv[slot] % LEVELS === 0) { Sound.good(); toast(`${levelName(S.lv[slot])}! ${S.lv[slot] < topLevel(slot) ? 'The next step is a new rarity.' : 'This is as good as it gets.'}`, 3500); } }
  hud(); drawSheet(); save();
}
/* ---------- places, ingredients and cooking ---------- */
const rank = place => ORDER.indexOf(place), isOpen = place => rank(place) < S.open, ing = r => S.ing[ORDER[r]] || 0;
const ingTag = (r, n) => `<span class="price">${ic('ing-' + ORDER[r])}${n}</span>`;
const amount = (n, r) => `${n} ${n === 1 ? INGREDIENT[ORDER[r]][1].replace(/s$/, '') : INGREDIENT[ORDER[r]][1]}`;
const missing = r => meal(r).filter(([k, n]) => ing(k) < n), canCook = r => !missing(r).length;
const DINNERS = ITEMS.filter(i => i.slot === 'food' && i.r >= 0), canMake = i => i.sky ? S.sky >= SKY.dinner : canCook(i.r), windy = () => S.wind > Date.now();
function unlock() {
  if (S.open >= ORDER.length) return; const n = UNLOCK[S.open], from = ORDER[S.open - 1], p = ORDER[S.open]; if (ing(S.open - 1) < n) return toast(`You need ${n - ing(S.open - 1)} more ${INGREDIENT[from][1]}.`);
  S.ing[from] -= n; S.open++; Sound.good(); addXp(10); toast(`New place: ${PLACES[p].name}! Fly there for ${INGREDIENT[p][1]}.`, 4500); ui(); drawSheet(); save();
}
// Many ingredients of one place become one of the next, as long as that place is open.
function tradeUp(k) {
  if (ing(k) < TRADE_UP || k + 1 >= S.open) { Sound.tap(); return toast(`You need ${TRADE_UP - ing(k)} more ${INGREDIENT[ORDER[k]][1]} to trade.`); }
  S.ing[ORDER[k]] -= TRADE_UP; S.ing[ORDER[k + 1]] = ing(k + 1) + 1; Sound.coin(); toast(`${TRADE_UP} ${INGREDIENT[ORDER[k]][1]} traded for ${amount(1, k + 1)}.`); marks(); drawSheet(); save();
}
const tradeRows = () => `${S.open < 2 ? `<p>Open the rooftops first. Then ${TRADE_UP} catnip can become ${amount(1, 1)}.</p>` : ORDER.slice(0, S.open - 1).map((p, k) => `<button class="btn wide trade ${ing(k) < TRADE_UP ? 'short' : ''}" ${rar(k + 1)} data-trade="${k}" aria-label="Trade ${TRADE_UP} ${INGREDIENT[p][1]} for 1 ${INGREDIENT[ORDER[k + 1]][1]}">${ingTag(k, TRADE_UP)}<span>for</span>${ingTag(k + 1, 1)}<small>You have ${ing(k)}</small></button>`).join('')}`;
function cook(id) {
  const i = ITEM[id], less = i.sky ? [] : missing(i.r); if (i.sky && !canMake(i)) { Sound.tap(); return toast(`Still needed: ${SKY.dinner - S.sky} flying fish. You win them on the leaderboard.`, 4500); } if (less.length) { Sound.tap(); return toast(`Still needed: ${less.map(([k, n]) => amount(n - ing(k), k)).join(', ')}.`, 4500); }
  Feats.count('cook'); if (i.sky) S.sky -= SKY.dinner; else meal(i.r).forEach(([k, n]) => S.ing[ORDER[k]] -= n); const old = S.pieces[id]; complete(id); if (old) S.pieces[id] = old; addXp(2 + i.r * 2); Sound.good(); toast(`${i.name} is ready!`); hud(); marks(); drawSheet(); save();
}
function dinnerRow(i) {
  const have = S.have[i.id] || 0;
  return `<div class="opt up dish ${i.sky ? 'rainbow' : ''}" ${rar(i.r)}><i class="im">${itemPic(i.id)}</i><span><b>${i.name}</b><small><em>${i.r < 0 ? 'Always there' : i.sky ? 'Rainbow' : RARITY[i.r].name}</em>. Full for ${hours(fullHours(i))}</small>${i.r < 0 ? '' : `<small>In Nine Lives Below: ${bonusText(DINNER[dish(i)])}</small>`}${effectText(i.id) ? `<small>${cap(effectText(i.id))}</small>` : ''}${i.sky ? `<span class="takes"><span class="price ${canMake(i) ? '' : 'lack'}" title="Flying fish">${ic('sky')}${SKY.dinner}</span></span>` : i.r >= 0 && i.r < S.open ? `<span class="takes">${costTags(meal(i.r))}</span>` : ''}</span><span class="pay">${i.r < 0 || have ? `<button class="btn go" data-feed="${i.id}">Feed${have && i.r >= 0 ? ` (${have})` : ''}</button>` : ''}${i.sky || i.r >= 0 && i.r < S.open ? `<button class="btn ${canMake(i) ? '' : 'short'}" data-cook="${i.id}" aria-label="Cook ${i.name}">Cook</button>` : ''}</span></div>`;
}
const pantry = () => `<div class="purse">${ORDER.slice(0, S.open).map((p, r) => `<span title="${INGREDIENT[p][0]}">${ic('ing-' + p)}${ing(r)}</span>`).join('')}${S.sky ? `<span title="Flying fish">${ic('sky')}${S.sky}</span>` : ''}</div>`;
// What still has to be done to open the next place.
function goalText() {
  if (S.open >= ORDER.length) return ''; const from = ORDER[S.open - 1], n = UNLOCK[S.open];
  return `It costs <b>${n} ${INGREDIENT[from][1]}</b> (you have ${ing(S.open - 1)}).`;
}
function putAway(bag) {
  const made = [...new Set(bag.filter(addPiece))].filter(i => ITEM[i].r > 0); if (!made.length) return; Sound.good();
  toast(`Complete: ${made.map(i => ITEM[i].name).join(', ')}!`, 4000);
}
// What can be traded: loose pieces, spare food, and extra copies. A finished item is never touched.
const loose = id => (S.pieces[id] || 0) + Math.max(0, (S.have[id] || 0) - (ITEM[id].slot === 'food' ? 0 : 1));
const spare = id => loose(id) - offer.filter(x => x === id).length;
const takeOne = id => { if (S.pieces[id]) { if (!--S.pieces[id]) delete S.pieces[id]; } else S.have[id]--; };
let offer = [];
// Looks and bonuses are separate: whatever is on show, everything he has unlocked of that kind counts.
const owned = (slot, s = S) => ITEMS.filter(i => i.slot === slot && s.have[i.id] && (i.r > 3 || i.friend)).map(i => i.id);
const gearOf = s => GEAR.map(k => gearPower(k, s.lv[k], owned(k, s), s.decor[k])).filter(Boolean);
const specialBonus = slot => { const b = {}; for (const id of owned(slot)) addBonus(b, SPECIAL[id]?.[1]?.(grown(id, S.lv[slot])) || BONUS[id] || {}); return b; };
function dungeonBonus() {
  const b = {}; for (const k in PATH) { addBonus(b, levelBonus(k, S.lv[k])); addBonus(b, specialBonus(k)); }
  addBonus(b, { hp: (S.needs.food >= 60 ? 5 : 0) + (S.needs.love >= 60 ? 5 : 0) + (S.needs.fun >= 60 ? 5 : 0) + 5 + level().l - 1 }); addBonus(b, DINNER[S.feast - 1]); addBonus(b, restedBonus(S.lv.bed, S.rested)); return b;
}

/* ================= small helpers for the screen ================= */
const reduced = () => S.still;
let toastT; function toast(t, ms = 2600) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
const ic = id => pic(icon(id));
const chip = (id, v, more = '') => `<span class="chip" ${more}>${ic(id)}${v}</span>`;
const bar = (v, max, text, c) => `<span class="bar" ${c ? `style="--c:${c}"` : ''}><i style="width:${clamp(v / max * 100, 0, 100)}%"></i>${text ? `<span>${text}</span>` : ''}</span>`;
function itemPic(id) { return ITEM[id].slot === 'wall' ? `<div class="wall" style="background-image:url(${url(itemSprite(id))})"></div>` : pic(itemSprite(id)); }
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const rar = r => r < 0 ? '' : `style="--rc:${RARITY[r].color};--rt:${RARITY[r].text}"`;
// A box for finds in a bag: how many pieces, and how far the item will be with them.
function findBox(id, extra = '', n = 1, added = false) {
  const i = ITEM[id], all = need(id); if (all === 1) return `<div class="box" ${rar(i.r)}><div class="im">${itemPic(id)}</div>${i.name}${n > 1 ? ` x${n}` : ''}<small>${RARITY[i.r].name}</small>${extra}</div>`;
  if (done(id) && !(added && traded && justMade)) return `<div class="box" ${rar(i.r)}><div class="im">${pic(piecePic(id))}</div>${i.name}<small>${RARITY[i.r].name}</small><span>${n} to trade</span></div>`;
  const have = added && justMade ? all : Math.min(all, (S.pieces[id] || 0) + (added ? 0 : n));
  return `<div class="box" ${rar(i.r)}><div class="im">${pic(pieceSprite(id, have))}</div>${i.name}<small>${RARITY[i.r].name}</small><span>${have === all ? 'All pieces!' : `${have} of ${all} pieces`}</span>${extra}</div>`;
}
const findBoxes = bag => [...new Set(bag)].sort((a, b) => ITEM[b].r - ITEM[a].r).map(i => findBox(i, '', bag.filter(x => x === i).length)).join('');
// How an unfinished item looks in the room and the scrapbook.
const progress = i => `<span class="im">${need(i.id) > 1 ? pic(pieceSprite(i.id, Math.min(need(i.id), S.pieces[i.id] || 0))) : itemPic(i.id)}</span>`;
const countText = i => need(i.id) > 1 ? `<span>${S.pieces[i.id] || 0} of ${need(i.id)}</span>` : '';
const effectHtml = id => effectText(id) ? `<span class="${isSpecial(id) ? 'special' : ''}">${isSpecial(id) ? '<small>Special</small>' : ''}${effectText(id)}</span>` : '';
const hours = h => h < 1 ? `${Math.max(1, Math.round(h * 60))} minutes` : `${Math.round(h)} ${Math.round(h) === 1 ? 'hour' : 'hours'}`;
// He eats when there is room, or when the food keeps him full for longer than the last meal does.
const canEat = i => S.needs.food <= 93 || i.r >= 0 && Date.now() + fullHours(i) * HOUR > S.full + HOUR / 4;
const priceTag = n => `<span class="price">${ic('coin')}${n}</span>`;
const slotName = slot => SLOTS.find(s => s[0] === slot)[1];
const wornIn = slot => ITEM[S.decor[slot]]?.friend || ITEM[S.decor[slot]]?.level || !S.decor[slot] ? PATH[slot][Math.max(0, Math.ceil(S.lv[slot] / LEVELS) - 1)][0] : S.decor[slot];
const mainPower = (slot, n) => { const k = gearPower(slot, n, [], S.decor[slot]); if (slot === 'weapon') return weaponText(k); const x = Object.keys(GEAR_POWER[slot].base)[0], more = Object.keys(ADD_TEXT).filter(y => k[y]).length - 1; return ADD_TEXT[x](k[x]) + (more ? `, and ${more} more ${more === 1 ? 'effect' : 'effects'}` : ''); };
// One kind of item in the shop: its level, what the levels give, and the button for more.
function upgradeRow(slot) {
  const { n, full, id, miss, r, show, cost, gain, done } = offerOf(slot), now = n ? GEAR.includes(slot) ? mainPower(slot, n) : bonusText(levelBonus(slot, n)) : '';
  return `<button class="btn opt up" ${rar(r)} data-up="${slot}" ${full ? 'disabled' : ''}><i class="im">${warePic(slot, { id, miss, show })}</i><span><b>${slotName(slot)}</b>${n || slot !== 'weapon' ? ` ${levelName(n)}` : ''}<i class="lvl"><i style="width:${done}%"></i></i><small>${id ? `${n || slot !== 'weapon' ? `${n ? 'Next' : 'First'}: ${ITEM[id].name}, ` : 'One of every kind, '}<em>${RARITY[ITEM[id].r].name.toLowerCase()} 1</em>${miss ? `. ${need(id) - miss} of ${need(id)} pieces` : ''}` : now}</small></span><span class="pay">${full ? 'Best!' : cost ? `${priceTag(cost)}<small>+${gain}</small>` : '<small>Find the pieces</small>'}</span></button>`;
}
// The shop: a calm, plain wall so that everything is easy to read, his curtains, and wooden shelves. Tap a thing to put it on the counter, and pay there.
let picked = 'collar';
function offerOf(slot) {
  const n = S.lv[slot], full = n >= topLevel(slot), id = nextLead(slot), miss = lacks(slot), price = miss && PIECE_PRICE[ITEM[id].r], p = full || miss ? null : plan(slot), k = price ? pieceCount(id, miss) : 0;
  return { n, full, id, miss, r: full ? PATH[slot].length - 1 : Math.floor(n / LEVELS), show: id || wornIn(slot), cost: full || miss && !price ? 0 : miss ? k * price : p.cost, gain: miss ? `${k} ${k === 1 ? 'piece' : 'pieces'}` : p ? `${p.levels} ${p.levels === 1 ? 'level' : 'levels'}` : '', done: full ? 100 : n % LEVELS || (n && id ? 100 : 0) };
}
const warePic = (slot, o) => o.miss ? pic(pieceSprite(o.id, need(o.id) - o.miss)) : itemPic(o.show);
function shopItem(slot) {
  const o = offerOf(slot), name = slotName(slot);
  return `<button class="ware ${S.fish < o.cost ? 'dear' : ''}" ${rar(o.r)} data-pick="${slot}" aria-pressed="${picked === slot}" aria-label="${slotName(slot)}, ${levelName(o.n)}${o.cost ? `, ${o.cost} gold` : ''}"><i class="im">${warePic(slot, o)}</i><span class="tag2"><b>${name}</b><em>${levelName(o.n)}</em>${o.cost ? priceTag(o.cost) : `<span class="price">${o.full ? 'Best!' : 'Find it'}</span>`}</span></button>`;
}
// The weapons in the shop: only the common one of every kind. Better ones are earned in Nine Lives Below.
const shopArms = () => Object.keys(KINDS).map(k => ITEMS.find(i => i.kind === k && !i.r));
function armWare(i) {
  const on = carries() === i.id, name = KINDS[i.kind].name;
  return `<button class="ware ${on ? 'with' : ''}" ${rar(i.r)} data-pick="${i.id}" aria-pressed="${picked === i.id}" aria-label="${name}, ${i.name}, ${on ? 'with Balou' : 'yours'}"><i class="im">${itemPic(i.id)}</i><span class="tag2"><b>${name}</b><em>${i.name}</em><span class="price">${on ? 'With him' : 'Yours'}</span></span></button>`;
}
function armCounter(i) {
  const o = offerOf('weapon'), k = gearPower('weapon', S.lv.weapon, [], i.id), on = carries() === i.id;
  const next = o.miss ? `Next: ${RARITY[ITEM[o.id].r].name.toLowerCase()} 1. ${ITEM[o.id].name}, ${need(o.id) - o.miss} of ${need(o.id)} pieces` : 'Levels count for all weapons';
  return `<div class="counter"><div class="onit" ${rar(o.r)}><i class="im">${itemPic(i.id)}</i><div><b>${i.name}</b> <em>${levelName(o.n)}</em><i class="lvl"><i style="width:${o.done}%"></i></i><small>${cap(weaponText(k))}. Every ${k.wait > 1 ? `${k.wait} turns` : 'turn'}.</small><small>${next}</small></div></div>
    <div class="till"><button class="btn along" data-arm="${i.id}" aria-pressed="${on}" ${on ? 'disabled' : ''}>${on ? 'With him' : 'Take along'}</button>${!o.miss && !o.full ? [[1, 'x1'], [10, 'x10'], [0, 'Max']].map(([n, t]) => `<button class="btn" data-times="${n}" aria-pressed="${times === n}">${t}</button>`).join('') : ''}<button class="btn go" data-up="weapon" ${o.cost ? '' : 'disabled'}>${o.cost ? `<span>${o.miss ? 'Buy ' : ''}${o.gain}</span>${priceTag(o.cost)}` : o.full ? 'Best there is!' : 'Only found below'}</button></div></div>`;
}
function counter() {
  if (ITEM[picked]?.slot === 'weapon') return armCounter(ITEM[picked]);
  const slot = picked, o = offerOf(slot), now = o.n ? GEAR.includes(slot) ? mainPower(slot, o.n) : bonusText(levelBonus(slot, o.n)) : '', it = o.id && ITEM[o.id];
  return `<div class="counter"><div class="onit" ${rar(o.r)}><i class="im">${warePic(slot, o)}</i><div><b>${slotName(slot)}</b> <em>${levelName(o.n)}</em><i class="lvl"><i style="width:${o.done}%"></i></i>${now ? `<small>Now: ${now}</small>` : ''}${it ? `<small>${o.n ? 'Next' : 'First'}: ${it.name}, ${RARITY[it.r].name.toLowerCase()} 1${o.miss ? `. ${need(o.id) - o.miss} of ${need(o.id)} pieces` : ''}</small>` : ''}</div></div>
    <div class="till">${[[1, 'x1'], [10, 'x10'], [0, 'Max']].map(([n, t]) => `<button class="btn" data-times="${n}" aria-pressed="${times === n}">${t}</button>`).join('')}<button class="btn go" data-up="${slot}" ${o.cost ? '' : 'disabled'}>${o.cost ? `<span>${o.miss ? 'Buy' : 'Get'} ${o.gain}</span>${priceTag(o.cost)}` : o.full ? 'Best there is!' : 'Only found below'}</button></div></div>`;
}
const keeper = who => `<span class="keeper" aria-hidden="true">${pic(catSprite(who, 'sit'))}</span>`;
// Three kinds of things, each on a tab of its own.
const AISLES = {
  gear: { name: 'Gear', text: 'Balou wears it. Powers to use in a fight.', has: () => GEAR.filter(k => k !== 'weapon'), ware: shopItem, cols: 'two' },
  weapons: { name: 'Weapons', text: 'Better ones are earned in Nine Lives Below.', has: () => shopArms().map(i => i.id), ware: id => armWare(ITEM[id]), cols: 'three', cats: ['balou'] },
  furniture: { name: 'Furniture', text: 'For his room. Always helps, all by itself.', has: () => Object.keys(PATH).filter(k => !GEAR.includes(k)), ware: shopItem, cols: 'three low', cats: ['mickey', 'felix'] }
};
const aisleOf = x => Object.keys(AISLES).find(k => AISLES[k].has().includes(x)) || 'gear', lastPick = {};
const aisleTabs = on => `<div class="aisles">${Object.entries(AISLES).map(([k, a]) => { const l = a.has(), x = lastPick[k] || (l.includes(carries()) ? carries() : l[0]); return `<button data-pick="${x}" aria-pressed="${k === on}"><i class="im">${ITEM[x] ? itemPic(x) : warePic(x, offerOf(x))}</i>${a.name}</button>`; }).join('')}</div>`;
function shopPage() {
  const on = aisleOf(picked), a = AISLES[on], st = $('sheet').style;
  st.setProperty('--plank', `url(${url(plankSprite())})`); st.setProperty('--drape', `url(${url(drapeSprite())})`); st.setProperty('--p', V.css);
  const n = a.cols === 'two' ? 2 : 3, all = [...a.has().map(a.ware), ...(a.cats || []).map(keeper)], rows = []; while (all.length) rows.push(all.splice(0, n));
  return `${aisleTabs(on)}<div class="shelves"><p class="note">${a.text}</p>${rows.map(l => `<div class="shelf ${a.cols}">${l.join('')}</div>`).join('')}</div>${counter()}`;
}
// Earlier versions had test buttons, which put the real save aside. Who still plays with a test save can go back to it, in the menu.
const ASIDE = 'balou.before', aside = () => { try { return localStorage.getItem(ASIDE); } catch { return null; } };
// Everything a kind of item gives now, and what the next rarity adds.
function bonusBox(slot) {
  const n = S.lv[slot], gear = GEAR.includes(slot), k = gear && gearPower(slot, n, owned(slot), S.decor[slot]), next = PATH[slot][tierOf(n) + 1]?.[0]; if (!n) return '';
  const list = slot === 'weapon' ? [weaponText(k)] : gear ? Object.keys(ADD_TEXT).filter(x => k[x]).map(x => ADD_TEXT[x](k[x])) : [...bonusList(levelBonus(slot, n)), ...bonusList(specialBonus(slot))];
  return `<div class="active" ${rar(tierOf(n))}><b>${gear ? 'Power: tap it in a fight' : 'Always helps in Nine Lives Below'}</b><ul>${list.map(t => `<li>${t[0].toUpperCase() + t.slice(1)}</li>`).join('')}</ul><small>${gear ? `Ready again after ${k.wait} turns. ` : ''}Every level makes it stronger, whichever ${slot === 'weapon' ? 'weapon' : 'look'} you pick.</small>${next ? `<small>At <em ${rar(ITEM[next].r)}>${RARITY[ITEM[next].r].name} 1</em>: ${slot === 'weapon' ? 'new weapons of every kind, and a 10% leap.' : `${effectText(next) ? effectText(next)[0].toLowerCase() + effectText(next).slice(1) + ', and ' : ''}a 10% leap for the rest.`}</small>` : ''}</div>`;
}

/* ================= Mickey and Felix ================= */
let tipKey = '', tipText = '', tipWho = 'felix';
const speaker = () => S.advisor === 'both' ? S.turn : S.advisor;
function tip(key, b = '', again = false) {
  if (key + b === tipKey && !again) return; const lines = k => TIPS[key][k];
  if (S.advisor === 'both') S.turn = S.turn === 'mickey' ? 'felix' : 'mickey';
  tipKey = key + b; tipWho = speaker(); const options = lines(tipWho).filter(l => l.replace('{b}', b) !== tipText); tipText = pickOne(options.length ? options : lines(tipWho)).replace('{b}', b); drawTip();
}
const speech = (who, text) => { $('say').innerHTML = `${pic(portrait(who))}<span><b>${FRIENDS[who]?.name || ADVISORS[who] || 'Balou'}:</b> ${text}</span>`; };
function drawTip() { if (!talk.length) speech(tipWho, tipText); }
// Banter plays line by line in the same bubble. Tapping it skips ahead.
let talk = [], talkT = 0, chatAt = 25;
function chat(when, x = '') {
  if (talk.length) return; const ok = BANTER[when].filter(l => S.advisor === 'both' || l.every(([w]) => w === 'balou' || w === S.advisor)); if (!ok.length) return;
  talk = pickOne(ok).map(([w, t]) => [w, t.replace('{x}', x)]); talkT = clock + 2.8; speech(...talk[0]);
}
function nextLine() { talk.shift(); talkT = clock + 2.8; if (talk.length) speech(...talk[0]); else drawTip(); }
function autoTip(again) {
  const n = S.needs;
  if (S.view === 'fly') return tip(sheet ? 'flown' : 'fly', '', again);
  if (S.view === 'town') return tip('town', '', again);
  if (S.view === 'camp') return tip('camp', '', again);
  if (S.view === 'dungeon') return;   // below.js does its own talking
  if (napping) return tip('sleeping', '', again);
  const [k, v] = Object.entries(n).filter(q => q[0] in DECAY).sort((a, b) => a[1] - b[1])[0];
  if (S.fresh.length) return tip('fresh', '', again);
  tip(v < 50 ? k : Year.day() || 'ready', '', again);
}
/* ================= Balou at home ================= */
const cat = { x: 95, y: 300, dir: 1, pose: 'sit', job: null, busy: false, hop: 0 };
let clock = 0, idleAt = 3, happyUntil = 0, bowl = null, play = null, stroke = 0, pops = [];
const popUp = (id, x, y) => pops.push({ id, x, y, t: 0 });
// A job is a list of steps. Each step runs every frame and returns true once it is finished.
const run = (steps, busy = true) => { settle(); cat.job = steps; cat.busy = busy; };
// Back on his feet on the floor, whatever he was up to.
function settle() {
  const s = spot(); if (cat.on) cat.y = Math.max(s.y0, s.f + 30); if (cat.trick) { room.bird = room.dip = 0; if (room.pot === 'falling') { Feats.count('pot'); setTimeout(save, 4000); room.pot = 'broken'; room.mess = [potSpot()[0] + 10, s.f + 34]; } }
  $('stage').classList.remove('heist'); room.loot = null; if (cat.x < 0 || cat.x > V.w) cat.x = clamp(cat.x, 26, V.w - 26); Object.assign(cat, { on: '', eyes: '', trick: '', hop: 0, job: null, busy: false, pose: 'sit' });
}
const walkTo = (at, speed = 48) => dt => {
  const [x, y] = typeof at === 'function' ? at() : at, dx = x - cat.x, dy = y - cat.y, d = Math.hypot(dx, dy), st = speed * dt;
  if (d <= st) { cat.x = x; cat.y = y; cat.pose = 'sit'; return true; }
  cat.x += dx / d * st; cat.y += dy / d * st; cat.pose = 'walk'; if (Math.abs(dx) > 1) cat.dir = Math.sign(dx);
};
const act = fn => () => { fn(); return true; };
const wait = (sec, each) => { let t = 0; return dt => { t += dt; each?.(t); return t >= sec; }; };
// Every place has its own music.
const tune = () => { const t = S.trip; Music.play(S.view === 'fly' ? Fly.s?.at || placeId : S.view === 'camp' ? 'cave' : S.view === 'dungeon' ? t?.phase !== 'fight' ? 'cave' : t.fight.kind === 'boss' ? 'boss' : 'fight' : 'home'); };
function goHome() { closeSheet(); S.view = 'home'; invite(); newsAt = clock + 1.6; if (S.news) { talk = []; chatAt = clock + 40; } settle(); ui(); const s = spot(); Object.assign(cat, { x: s.c, y: s.y1, pose: 'sit', job: null, busy: false, hop: 0 }); ui(); save(); }

function feed(id) {
  if (bowl) return; const i = ITEM[id]; if (S.view !== 'home') goHome();
  if (!canEat(i)) { closeSheet(); Sound.meow(); return toast('Balou is full right now. Only better food could tempt him.'); }
  if (id !== 'kibble') { if (!S.have[id]) return; S.have[id]--; }
  const p = foodPower(i); bowl = id; closeSheet(); Sound.meow(); let bites = 0;
  run([walkTo(() => [spot().bowl[0] - 30, spot().bowl[1] + 1], 62), act(() => { cat.dir = 1; cat.pose = 'eat'; }), wait(2.8, t => { if (t > bites * .4) { bites++; Sound.munch(); } }),
    act(() => { bowl = null; Wishes.count('fed'); fill('food', p.food); fill('love', p.love); S.full = Math.max(S.full, Date.now() + fullHours(i) * HOUR); if (i.sky) { S.wind = S.full; Feats.count('rainbow'); } if (id === 'stardust' || i.sky) S.calm = Math.max(S.calm, S.full); if (i.r >= 0) { S.feast = Math.max(S.feast, dish(i) + 1); toast(`Next run below: ${bonusText(DINNER[S.feast - 1])}.`, 3500); } addXp(5 + i.r * 2); happyUntil = clock + 2.5; cat.pose = 'sit'; popUp('love', cat.x, cat.y - 52); ui(); chat('eaten'); save(); }), wait(1.5)]);
}
// While he is stroked a heart bar above him shows how far it is. petDone: he has said that it is enough, this time.
let petUntil = 0, petDone = false, petFull = -9;
function drawPet() {
  if (clock > petUntil || play || napping) return; const n = Math.min(100, S.needs.love + (petDone ? 0 : stroke / 28 * 4)), full = petDone, w = 44, x = Math.round(clamp(cat.x - w / 2 + 6, 20, V.w - w - 6)), y = Math.round(Math.max(V.top + 4, cat.y - 74)), flash = full && clock - petFull < .5 && Math.floor(clock * 12) % 2;
  box(x - 2, y - 2, w + 4, 10, '#6b2f1c'); box(x - 1, y - 1, w + 2, 8, '#ffeecb'); box(x, y, w, 6, '#5a3026'); const c = flash ? '#fff' : full ? '#ffc93c' : '#ec4f73', q = full ? w : Math.min(w - 1, Math.round(w * n / 100)); box(x, y, q, 6, c); box(x, y, q, 1, tone(c, 1.5)); box(x, y + 5, q, 1, tone(c, -1));
  const h = icon('love'); put(h, x - 5 - h.width / 2, y + 3 - h.height / 2);
}
function pet(p, dist) {
  if (cat.pose !== 'sit' || Math.abs(p[0] - cat.x) > 28 || p[1] > cat.y + 4 || p[1] < cat.y - 62) return false;
  happyUntil = clock + .9; idleAt = clock + 5; if (clock > petUntil) petDone = false; petUntil = clock + 2.5; stroke += dist; if (stroke < 28) return true;
  stroke = 0; Feats.count('hearts'); popUp('love', p[0] + rand(-8, 8), p[1] - 6); if (S.needs.love < 97) addXp(1); fill('love', 4);
  if (S.needs.love >= 99.9 && !petDone) {   // that was exactly what he wanted
    petDone = true; petFull = clock; happyUntil = clock + 2.6; Sound.meow(); for (let i = 0; i < 5; i++) popUp('love', cat.x - 24 + i * 12, cat.y - 40 - i % 2 * 10); toast('Meow! Balou is happy and satisfied.', 2500); save();
  } else Sound.purr();
  hud(); return true;
}
function startPlay() {
  const s = spot(); play = { left: 25, caught: 0, x: s.c + 40, y: s.y1 - 30, hx: s.c + 40, hy: s.y1 - 30, vx: 0, vy: 0, phase: 'chase', t: 0 }; run([chase]); ui(); toast('Swing the toy with your finger. Hold it still and Balou will pounce!', 3400);
}
function chase(dt) {
  const p = play; if (!p) return true; const s = spot(); p.left -= dt; p.t += dt;
  // The toy hangs on a springy wire, so it swings after your finger.
  p.vx += ((p.hx - p.x) * 90 - p.vx * 7) * dt; p.vy += ((p.hy - p.y) * 90 - p.vy * 7) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if ($('stop')) $('stop').textContent = `Stop playing (${Math.max(0, Math.ceil(p.left))} s, ${p.caught} caught)`;
  if (p.left <= 0) { endPlay(); return true; }
  const tx = clamp(p.x, 26, V.w - 26), ty = clamp(p.y + 20, s.f + 26, s.y1), d = Math.hypot(tx - cat.x, ty - cat.y);
  if (p.phase === 'chase') { if (d > 50) walkTo([tx, ty], 84)(dt); else { p.phase = 'crouch'; p.t = 0; } }
  if (p.phase === 'crouch') { cat.pose = 'crouch'; if (Math.abs(tx - cat.x) > 2) cat.dir = Math.sign(tx - cat.x); if (d > 72) p.phase = 'chase'; else if (p.t > .5) Object.assign(p, { phase: 'jump', t: 0, sx: cat.x, sy: cat.y, ex: tx, ey: ty, aim: [p.x, p.y] }); }
  if (p.phase === 'jump') {
    const u = Math.min(1, p.t / .42); cat.pose = 'jump'; cat.x = p.sx + (p.ex - p.sx) * u; cat.y = p.sy + (p.ey - p.sy) * u; cat.hop = Math.sin(u * Math.PI) * 28;
    if (u === 1) {
      cat.hop = 0; cat.pose = 'sit'; p.phase = 'land'; p.t = 0; fill('fun', 3);
      if (Math.hypot(p.x - p.aim[0], p.y - p.aim[1]) < 22) { p.caught++; Feats.count('caught'); if (S.needs.fun < 97) addXp(1); fill('fun', 4 + ITEM[S.decor.toy].r); S.fish++; Sound.coin(); happyUntil = clock + .8; popUp('coin', cat.x, cat.y - 50); if (!p.held) { p.hx = p.x > V.w / 2 ? rand(28, 66) : rand(V.w - 66, V.w - 28); p.hy = rand(s.f - 10, s.y1 - 20); } }
      hud();
    }
  }
  if (p.phase === 'land' && p.t > .5) p.phase = 'chase';
}
function endPlay() { if (!play) return; const n = play.caught; play = null; Object.assign(cat, { job: null, busy: false, hop: 0, pose: 'sit' }); toast(n ? `Balou caught it ${n} ${n === 1 ? 'time' : 'times'}!` : 'That was fun!'); ui(); save(); }
// Balou naps in his bed for a few minutes in every hour. It is only for show: it changes nothing, and anything you do with him gets him up.
let napping = false, napDone = 0;
const napSlot = () => { const n = Math.floor(Date.now() / HOUR), m = Date.now() / 60000 % 60, from = 4 + rnd(n % 9973) * 48; return m >= from && m < from + 6 ? n : 0; };
const napNow = () => { const n = napSlot(); return n && n !== napDone; };
function goNap() { run([walkTo(() => spot().bed, 40), act(() => { napping = true; Sound.purr(); autoTip(); })], false); }
function getUp() { if (!napping) return; napping = false; napDone = napSlot() || napDone; cat.y = Math.max(spot().y0, spot().bed[1] + 34); Object.assign(cat, { job: null, busy: false, pose: 'sit' }); idleAt = clock + 2; tipKey = ''; run([pose('stretch', 1.2)], false); }
/* ---------- what Balou gets up to by himself. Tapping a thing in the room makes him do it right away. ---------- */
// A jump from where he is to another spot. on: what he stands on afterwards, or nothing for the floor.
function jumpTo(at, on = '', high = 16, sec = .45) {
  let t = 0, from; return dt => {
    from ||= [cat.x, cat.y]; t += dt; const u = Math.min(1, t / sec), to = at(); cat.on ||= 'air'; cat.pose = 'jump'; if (Math.abs(to[0] - from[0]) > 3) cat.dir = Math.sign(to[0] - from[0]);
    cat.x = from[0] + (to[0] - from[0]) * u; cat.y = from[1] + (to[1] - from[1]) * u; cat.hop = Math.sin(u * Math.PI) * high; if (u < 1) return false; cat.hop = 0; cat.on = on; cat.pose = 'sit'; return true;
  };
}
const pose = (p, sec, eyes = '', dir = 0) => { let first = true; const w = wait(sec); return dt => { if (first) { first = false; cat.pose = p; cat.eyes = eyes; if (dir) cat.dir = dir; } const done = w(dt); if (done) { cat.pose = 'sit'; cat.eyes = ''; } return done; }; };
// Only his head comes in from the side of the screen, or goes out again.
const glide = (x, sec) => { let t = 0, from; return dt => { from ??= cat.x; t = Math.min(1, t + dt / sec); cat.pose = 'peek'; cat.dir = 1; cat.eyes = ''; cat.x = from + (x - from) * t; return t === 1; }; };
const every = (sec, fn) => { let n = 0; return t => { if (t > n * sec) fn(n++); }; };
const doing = (p, sec, gap, fn, dir = 1) => { const e = every(gap, fn); let first = true; const w = wait(sec, e); return dt => { if (first) { first = false; cat.pose = p; cat.dir = dir; } const done = w(dt); if (done) cat.pose = 'sit'; return done; }; };
const bits = (x, y, cols, n = 4) => { for (let i = 0; i < n; i++) room.bits.push({ x, y, vx: rand(-26, 26), vy: rand(-46, -12), c: pickOne(cols), t: 0 }); };
const floorAt = (x, down = 0) => () => [clamp(spot().c + x, 26, V.w - 26), spot().f + 26 + down];
const cornerX = () => spot().c + 58 - itemSprite(S.decor.corner).width / 2;
const PERCH = { shelf: [-3, 53], post: [0, 54], bridge: [0, 24], castle: [0, 60], tower: [6, 52] };   // where he sits on each climbing thing: sideways, and how high
const TRICKS = {
  bed: () => { const at = () => { const [x, y] = spot().bed; return [x, y - lie(S.decor.bed)[0]]; }, bump = act(() => { room.dip = 2; Sound.tone('sine', [[0, 150], [.12, 90]], .1); }), up = act(() => { room.dip = 0; });
    return [walkTo(floorAt(-14, 16), 60), pose('crouch', .6, '', -1), jumpTo(at, 'bed', 24), bump, wait(.1), ...[14, 18, 10].flatMap(h => [up, jumpTo(at, 'bed', h, .4), bump, wait(.09)]), up, act(() => { happyUntil = clock + 1; Sound.purr(); }), wait(1), pose('lick', 1.6), pose('sleep', 5), wait(.5), jumpTo(floorAt(-8, 22), '', 12), pose('stretch', 1.1, '', 1)]; },
  corner() {
    if (!S.decor.corner) return [walkTo(() => [Math.min(spot().c + 42, V.w - 44), spot().f + 14], 50), doing('scratch', 2, .3, n => { room.marks = Math.max(room.marks, Math.min(3, Math.ceil(n / 2))); room.marksAt = clock; Sound.tone('sawtooth', [[0, 900], [.1, 500]], .025); if (n) bits(cat.x + 17, cat.y - 34, ['#fff1d6', '#8ccbc8'], 2); }), act(() => chat('wallpaper')), pose('sit', 1.6, 'left'), pose('sit', 1, 'right')];
    const [px, h] = PERCH[S.decor.corner] || [0, 50], top = () => [spot().c + 58 + px, spot().f + 16 - h], roomFor = spot().f + 16 - h - 54 > V.top - 4;
    return [walkTo(() => [cornerX() - 14, spot().f + 20], 50), doing('scratch', 2.4, .28, n => { Sound.tone('sawtooth', [[0, 700 + n % 2 * 200], [.1, 420]], .025); if (n) bits(cat.x + 17, cat.y - 30, ['#e8c890', '#c99a5a'], 2); }), act(() => { happyUntil = clock + 1; }), wait(.6), ...roomFor ? [walkTo(floorAt(36, 10), 50), pose('crouch', .5, '', 1), jumpTo(top, 'top', 18, .55), wait(1.2), pose('sit', .8, 'left'), pose('sit', .8, 'right'), pose('lick', 1.8), wait(1), jumpTo(floorAt(24, 20), '', 10)] : []];
  },
  plant() {
    const id = S.decor.plant, s = itemSprite(id), low = s.height < 50, at = () => [spot().c + 6 - (id === 'grass' ? 8 : id === 'cactus' ? 9 : s.width * .28) - (low ? 17 : 12), spot().f + 13];
    if (id === 'cactus') return [walkTo(at, 40), pose('crouch', .8, '', 1), act(() => { cat.pose = 'eat'; }), wait(.35), act(() => { Sound.meow(); room.shake = .4; bits(cat.x + 18, cat.y - 22, ['#fff6e4', '#6db24a'], 5); chat('cactus'); }), jumpTo(() => [at()[0] - 24, spot().f + 24], '', 26, .4), pose('sit', .5, 'shut'), pose('lick', 2.4)];
    return [walkTo(at, 40), pose('sit', .9, 'left'), doing(low ? 'eat' : 'scratch', 2.8, .65, n => { if (!n) return; room.bites = Math.min(4, room.bites + 1); if (room.bites === 4) { Feats.count('salad'); setTimeout(save, 1500); } room.biteAt = clock; room.shake = .25; Sound.munch(); bits(cat.x + 20, cat.y - (low ? 20 : 34), id === 'cherry' ? ['#ff9fc0', '#ffd0e0'] : ['#6db24a', '#3f8a42', '#b0dc6a'], 5); }), act(() => { happyUntil = clock + 1.5; chat('plant'); }), wait(1.6)];
  },
  art() {
    const x = S.decor.art === 'lights' ? 10 : 30, swat = act(() => { room.tilt = room.tilt > 0 ? -5 : 7; room.tiltAt = clock; Sound.tap(); });
    return [walkTo(floorAt(x, 12), 50), pose('sit', .7), ...[34, 42].flatMap(h => [pose('crouch', .45), jumpTo(floorAt(x, 12), '', h, .5), swat]), wait(.8), act(() => chat('art')), pose('sit', 1.4, 'left')];
  },
  window: () => [walkTo(floorAt(-32, 12), 50), pose('crouch', .5), jumpTo(() => [spot().c - 38, spot().f - 28], 'sill', 14, .5), act(() => { room.bird = .01; cat.pose = 'back'; }), wait(5.2, every(1.3, n => n && Sound.tone('square', [[0, 700], [.05, 520], [.1, 700], [.15, 520]], .02))), act(() => { cat.pose = 'jump'; Sound.meow(); }), wait(.4), act(() => { cat.pose = 'back'; }), wait(1.4), jumpTo(floorAt(-20, 18), '', 10)],
  rug: () => [walkTo(() => { const [x, y] = spot().rug; return [x, y + 6]; }, 45), pose('crouch', .3), act(() => Sound.purr()), doing('roll', 3.4, 1.1, () => { Sound.purr(); popUp('love', cat.x + 6, cat.y - 34); }), wait(.6)],
  bowl: () => [walkTo(() => [spot().bowl[0] - 30, spot().bowl[1] + 1], 55), pose('eat', .9, '', 1), pose('sit', .7), doing('bat', 1.6, .4, n => { room.nudge = n % 2 ? 3 : -1; Sound.tone('triangle', [[0, 1300], [.12, 1200]], .05); }), act(() => { room.nudge = 0; Sound.meow(); chat('empty'); }), wait(2)],
  toy() {
    const steps = []; for (let i = 0; i < 3; i++) { let to; steps.push(walkTo(() => [Math.max(26, room.toy[0] - 25), room.toy[1] - 1], i ? 100 : 55), pose('crouch', .5, '', 1), act(() => { cat.pose = 'bat'; cat.dir = 1; Sound.tap(); const s = spot(), x = room.toy[0]; to = [x < s.c ? rand(s.c + 10, V.w - 44) : rand(44, s.c - 14), rand(s.y0 + 6, V.bot - 11)]; }), wait(.7, (() => { let a; return t => { a ||= [...room.toy]; const u = Math.min(1, t / .65); room.toy = [a[0] + (to[0] - a[0]) * u, a[1] + (to[1] - a[1]) * u, Math.abs(Math.sin(u * 9.42)) * 12 * (1 - u)]; }; })())); }
    return [...steps, walkTo(() => [Math.max(26, room.toy[0] - 34), room.toy[1] - 1], 90), pose('crouch', .5, '', 1), jumpTo(() => [room.toy[0], room.toy[1] - 3], '', 18, .35), act(() => { happyUntil = clock + 1.6; Sound.coin(); }), wait(1.6)];
  },
  // He goes and gets something from his stash, and shows it to everybody.
  loot() {
    const id = pickOne(S.stash); return [walkTo(() => [V.w + 40, spot().y1 - 12], 95), act(() => { cat.pose = 'none'; }), wait(1.1), act(() => { room.loot = { id, held: true }; }), walkTo(() => [spot().c - 8, spot().y1 - 4], 62), act(() => { room.loot = { id, x: cat.x - 27, y: cat.y + 2 }; happyUntil = clock + 1.6; Sound.coin(); popUp('love', cat.x, cat.y - 52); }), wait(1), act(() => chat('loot')), pose('sit', 1.6, 'left'), pose('sit', 1.2, 'happy'), pose('crouch', .6, '', -1), pose('sit', 7)];
  },
  tail: () => { const n = wait(2.6, t => { cat.pose = 'walk'; cat.dir = Math.floor(t * 7) % 2 ? 1 : -1; cat.hop = Math.abs(Math.sin(t * 11)) * 3; }); return [n, act(() => { cat.hop = 0; cat.pose = 'sit'; Sound.meow(); }), pose('sit', .5, 'left'), pose('sit', .5, 'right'), pose('sit', .4, 'shut')]; },
  zoomies: () => { const s = spot(), dash = i => [i % 2 ? 26 : V.w - 26, s.y0 + (s.y1 - s.y0) * [.1, .7, .3, 1, .5][i]]; return [pose('crouch', .7), act(() => Sound.meow()), ...[0, 1, 2, 3, 4].flatMap(i => [walkTo(dash(i), 210), act(() => { Sound.tap(); bits(cat.x, cat.y - 2, ['#fff1d6', '#e8c890'], 3); })]), walkTo([s.c, s.y1 - 6], 150), pose('sit', 1.2, 'happy')]; },
  wash: () => [walkTo(floorAt(-14, 30), 30), pose('lick', 3), wait(.5), pose('lick', 1.6)],
  // Very rare. He knocks a pot down, runs out of the room, and comes back five seconds later as if nothing happened.
  pot() {
    const high = roomyWall(), sill = () => [spot().c - 38, spot().f - 28], at = () => high ? [potSpot()[0] - 21, potSpot()[1]] : sill();
    return [act(() => $('stage').classList.add('heist')), walkTo(floorAt(-32, 12), 50), pose('sit', .7, 'left'), pose('sit', .7, 'right'), pose('crouch', .5), jumpTo(sill, 'sill', 14, .5), ...high ? [wait(.5), jumpTo(at, 'shelf', 12, .5)] : [], wait(.7), doing('bat', 1.7, .55, n => { room.shove = n * 2; Sound.tap(); }), pose('sit', .9),
      act(() => { cat.pose = 'bat'; cat.dir = 1; room.mess = potSpot(); room.pot = 'falling'; room.fall = 0; }), dt => { room.fall += dt; const [x, y] = potSpot(), end = spot().f + 34, u = Math.min(1, room.fall / (high ? .7 : .45)); room.mess = [x + 6 + u * 6, y + (end - y) * u * u]; if (u < 1) return false; room.pot = 'broken'; room.shove = 0; Sound.hurt(); Sound.tone('square', [[0, 1900], [.05, 900], [.12, 1500], [.2, 400]], .06); bits(room.mess[0], end - 4, ['#ea7a55', '#6b3a20', '#4fa04a'], 14); return true; },
      pose('sit', .7), jumpTo(floorAt(-40, 24), '', 10, .4), act(() => $('stage').classList.remove('heist')), walkTo(() => [-44, spot().f + 40], 230), act(() => { cat.pose = 'none'; }), wait(5), glide(5, .45), pose('peek', .8, 'right'), pose('peek', 1.5), pose('peek', .5, 'shut'), glide(-44, .3), act(() => { cat.pose = 'none'; }), wait(1.6), dt => { cat.eyes = Math.floor(clock * 1.2) % 2 ? 'left' : 'right'; return walkTo(() => [spot().c - 6, spot().y1 - 6], 26)(dt); }, act(() => { talk = []; chat('pot'); }), dt => { cat.eyes = Math.floor(clock * 1.1) % 2 ? 'left' : 'right'; return (cat.guilty = (cat.guilty || 0) + dt) > 6 && !(cat.guilty = 0); }, pose('lick', 2)];
  },
};
const canDo = { corner: () => S.decor.corner || !room.marks, plant: () => S.decor.plant && room.bites < 4, art: () => S.decor.art, bowl: () => S.needs.food < 60, toy: () => !!room.toy, pot: () => false, loot: () => S.stash.length };
const POT_CHANCE = .001; let recent = [];
function trick(id) { getUp(); run(TRICKS[id](), false); cat.trick = id; recent = [id, ...recent].slice(0, 3); idleAt = clock + 9e9; }
// Which thing in the room is under the finger.
function thingAt([x, y]) {
  const { f, c, rug, bowl: b } = spot(), hit = (s, sx, sy, m = 2) => s && Math.abs(x - sx) < s.width / 2 + m && y > sy - s.height - m && y < sy + m + 2, d = S.decor, q = room.toy;
  if (room.pot === 'broken' && hit(brokenPot(), ...room.mess, 4)) return 'mess'; if (q && hit(itemSprite(d.toy), q[0], q[1], 5)) return 'toy'; if (hit(bowlSprite(), ...b, 5)) return 'bowl';
  if (d.corner ? hit(itemSprite(d.corner), c + 58, f + 16) : x > c + 40 && y > f - 60 && y < f) return 'corner'; if (d.plant && hit(itemSprite(d.plant), c + 6, f + 9)) return 'plant'; if (d.art && (d.art === 'lights' ? y < V.top + 28 && y > V.top : hit(itemSprite(d.art), c + 34, f - 26))) return 'art';
  if (onTrinkets([x, y], d)) return 'trinkets'; if (x > c - 86 && x < c - 14 && y > f - 95 && y < f - 24) return 'window'; if (Math.hypot((x - rug[0]) / 56, (y - rug[1]) / 17) < 1) return 'rug';
}
function poke(p) {
  if (bowl || cat.busy) return; const id = thingAt(p); if (!id) return;
  if (id === 'trinkets') { Sound.tap(); return openSheet('trinkets'); }
  if (id === 'mess') return toast('Nobody knows how that happened. Balou was somewhere else.');
  if (cat.trick === 'pot' || cat.trick === id) return; if (id === 'plant' && room.bites > 3) return toast('He has had enough. The plant will grow back.'); Sound.tap(); Wishes.count('do-' + id); trick(id);
}
// Everything in the room that moves or mends itself.
function roomFrame(dt) {
  if (play) room.toy = null; else room.toy ||= toyHome(); if (room.toy) { room.toy[0] = clamp(room.toy[0], 14, V.w - 14); room.toy[1] = Math.min(room.toy[1], V.bot - 4); }
  const tag = $('bedtag'); if (tag) tag.style.visibility = cat.on ? 'hidden' : '';
  room.shake -= dt; if (room.bird) room.bird = room.bird > 6.5 ? 0 : room.bird + dt; if (room.bites && clock - room.biteAt > 60) { room.bites--; room.biteAt = clock; }
  if (room.tilt && clock - room.tiltAt > 60) room.tilt = 0; if (room.marks && clock - room.marksAt > 180) room.marks = 0;
}
function drawBits(dt) { for (const b of room.bits) { b.t += dt; b.vy += 120 * dt; b.x += b.vx * dt; b.y += b.vy * dt; box(b.x, b.y, 2, 2, b.c); } room.bits = room.bits.filter(b => b.t < .7); }
/* ---------- the bed: rewards for the time away ---------- */
const sleptHours = () => clamp((Date.now() - S.slept) / HOUR, 0, SLEEP.hours), slept = () => sleptHours() >= SLEEP.hours, restStage = () => SLEEP.stages.filter(h => sleptHours() >= h).length;
const timeText = h => { const m = Math.max(1, Math.ceil(h * 60 - .01)), a = Math.floor(m / 60), b = m % 60; return [a && `${a} ${a === 1 ? 'hour' : 'hours'}`, b && `${b} ${b === 1 ? 'minute' : 'minutes'}`].filter(Boolean).join(' and '); };
// What he dreamt of so far: ingredients from the places that are open. The first dreams are mostly common, the last ones are the rarest. The same moment always gives the same dreams, so waiting only adds to them.
function dreams() {
  const got = {}, all = dreamCount(S.lv.bed), n = dreamCount(S.lv.bed, sleptHours()), key = Math.floor(S.slept / 1000) % 9973;
  for (let i = 0; i < n; i++) { const p = ORDER[Math.min(S.open - 1, Math.floor(rnd(key, i) ** (2.6 - 2 * i / all) * S.open))]; got[p] = (got[p] || 0) + 1; } return got;
}
// Claiming takes everything at once and starts the day again.
function collectSleep() {
  const got = dreams(), list = ORDER.filter(p => got[p]), stage = restStage(); if (!list.length) return closeSheet(); for (const p of list) S.ing[p] = (S.ing[p] || 0) + got[p];
  if (slept()) Feats.count('bed'); Wishes.count('claim'); S.slept = Date.now(); S.rested = Math.max(S.rested, stage); addXp(1 + stage * 3); Sound.good(); closeSheet(); toast(`Balou got ${Object.values(got).reduce((a, b) => a + b)} ingredients.${stage ? ` ${RESTED[stage]} for the next run!` : ''}`, 3500); ui(); save();
}
const bedTag = () => slept() ? `${ic('rest')}Collect!` : `${ic('rest')}${sleptHours() > SLEEP.hours - 1 ? `${Math.max(1, Math.ceil((SLEEP.hours - sleptHours()) * 60))} min` : `${Math.ceil(SLEEP.hours - sleptHours())} h`}`;
const onBed = p => { const [x, y] = spot().bed, w = itemSprite(S.decor.bed); return Math.abs(p[0] - x) < w.width / 2 + 3 && p[1] > y + 6 - Math.max(24, w.height) && p[1] < y + 14; };

/* ================= top and bottom of the screen ================= */
let hudShown = '';
function hud() {
  if (S.view === 'dungeon') return;
  if (S.view === 'fly') { const w = Fly.s, here = Fly.here(); $('hud').innerHTML = hudShown = `<div class="me gates"><b>${w.n}</b><small>${Fly.worth() > 1 ? `Every find counts ${Fly.worth()} times` : 'Best: ' + (S.best[w.place] || 0)}</small></div>${chip('ing-' + here, w.bag[here] || 0)}${w.over ? '' : `<button class="chip menu pause" data-do="pause" aria-label="Pause">${ic('pause')}</button>`}`; return; }
  const l = level();
  const html = `<button class="me" data-do="look" aria-label="Balou's profile${waiting() ? ', a gift is waiting' : ''}"><span class="face">${pic(balouFace())}${waiting() ? `<i class="present">${ic('gift')}</i>` : ''}</span><span><b>Balou</b>${bar(l.x, l.n, `Level ${l.l}`, '#d98a00')}</span></button>${chip('coin', S.fish, 'aria-label="Gold"')}<button class="chip menu" data-do="menu" aria-label="Menu">${ic('menu')}</button>`;
  if (hudShown !== html) $('hud').innerHTML = hudShown = html;   // only when something changed, so that no tap gets lost
  for (const [k] of NEEDS) { const b = $('n-' + k); if (b) { b.querySelector('i').style.width = S.needs[k] + '%'; b.classList.toggle('low', S.needs[k] < 30); b.setAttribute('aria-label', `${b.innerText.trim()}, ${Math.round(S.needs[k])} percent`); } }
  const bed = $('bedtag'); if (bed && bed.dataset.t !== bedTag()) { bed.dataset.t = bed.innerHTML = bedTag(); bed.classList.toggle('full', slept()); }
  const care = $('n-care'); if (care) {   // Care shows what he needs most, and the cuddles while he is being stroked
    const [k, , c] = clock < petUntil ? NEEDS[2] : NEEDS.reduce((a, b) => S.needs[b[0]] < S.needs[a[0]] ? b : a), i = care.querySelector('i'), other = i.dataset.need !== k;
    if (other) { i.style.transition = 'none'; i.dataset.need = k; } i.style.width = S.needs[k] + '%'; care.querySelector('.bar').style.setProperty('--c', c); if (other) { i.offsetWidth; i.style.transition = ''; } care.classList.toggle('low', S.needs[k] < 30);
  }
}
// Feed, play and cuddle: they pop up above the bar.
function openCare(on) { const c = $('care'); if (!c) return; c.classList.toggle('open', on); c.inert = !on; $('n-care').setAttribute('aria-expanded', on); }
const careOpen = () => !!$('care')?.classList.contains('open');
function dock() {
  $('stage').classList.toggle('fly', S.view === 'fly'); $('stage').classList.toggle('in-dungeon', S.view === 'dungeon');
  const d = $('dock');
  if (S.view === 'home') Wishes.today(); if (S.view === 'home') d.innerHTML = play ? '<button class="btn go wide" id="stop" data-do="stop">Stop playing</button>'
    : `<div class="turn out"><button class="btn go" data-do="town">Go outside</button>${Wishes.button()}</div><div class="needs"><div id="care" class="care" inert>${NEEDS.map(([k, n, c]) => `<button id="n-${k}" data-do="${k}">${ic(k)}${bar(S.needs[k], 100, '', c)}<span>${n}</span></button>`).join('')}<button data-do="kitchen">${ic('kitchen')}<i></i><span>Kitchen</span></button></div><button id="n-care" data-do="care" aria-expanded="false">${ic('care')}${bar(0, 100, '')}<span>Care</span></button><button data-do="cave">${ic('cave')}<i></i><span>9 Lives</span></button><button data-do="room">${ic('room')}<i></i><span>Room</span></button><button data-do="book">${ic('book')}<i></i><span>Finds</span></button><button data-do="shop">${ic('shop')}<i></i><span>Shop</span></button></div>`;
  else if (S.view === 'town') d.innerHTML = `<div class="turn"><button class="btn go" data-do="shop" style="flex:1">Shop</button><button class="btn" data-do="kitchen" style="flex:1">Kitchen</button><button class="btn" data-do="home" style="flex:1">Home</button><button class="btn cup" data-do="open-ranks" aria-label="Leaderboard">${ic('trophy')}</button></div>`;
  else if (S.view === 'camp') d.innerHTML = '<button class="btn go wide" data-do="dive">Enter Nine Lives Below</button><div class="turn"><button class="btn" data-do="stall" style="flex:1">Boosts</button><button class="btn" data-do="arms" style="flex:1">Weapon</button><button class="btn" data-do="home" style="flex:1">Home</button></div>';
  else d.innerHTML = '';
}
// Works out how many big pixels fit, and where the free space between the menus is.
function measure() {
  const st = $('stage').getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (!st.width) return;
  V.k = Math.max(1, Math.floor(st.width * dpr / 176)); V.css = V.k / dpr; const w = Math.ceil(st.width / V.css), h = Math.ceil(st.height / V.css), c = $('scene');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w * V.css + 'px'; c.style.height = h * V.css + 'px'; } V.w = w; V.h = h; V.g = c.getContext('2d'); V.g.imageSmoothingEnabled = false;
  const top = $('top').offsetTop + $('top').offsetHeight; V.top = Math.round((top + 14) / V.css); $('stage').style.setProperty('--top', top + 30 + 'px');
  if (S.view !== 'dungeon') V.bot = Math.round(($('dock').innerHTML ? $('dock').offsetTop : st.height) / V.css);
}
// He carries his weapon in front of the cave and below, and at home only if the player likes that.
const arm = () => { WORN.weapon = S.view === 'dungeon' ? S.trip?.gear?.find(g => g.slot === 'weapon')?.id || '' : S.view === 'camp' || S.armed ? S.decor.weapon : ''; };
function ui() { tune(); arm(); hud(); dock(); autoTip(); hud(); measure(); marks(); }

function marks() {
  const m = $('marks');
  if (S.view === 'home') { const [x, y] = spot().bed; m.innerHTML = play ? '' : `<button id="bedtag" data-do="bed" aria-label="Balou's bed: rewards for the time away" style="left:${x * V.css}px;top:${(y + 2 - Math.max(38, itemSprite(S.decor.bed).height)) * V.css}px"></button>`; hud(); }
  else if (S.view === 'town') m.innerHTML = Object.entries(PLACES).map(([id, p]) => { const [x, y] = placeXY(id); return `<button class="place ${id === S.hot ? 'hot' : ''} ${id}" data-place="${id}" style="left:${x * V.css}px;top:${y * V.css}px;height:${(V.bot - V.top) * V.css * .25}px"><span ${p.fly ? rar(rank(id)) : ''}>${p.name}${p.fly ? isOpen(id) ? `<i>${ic('ing-' + id)}${S.ing[id] || 0}</i>` : '<i>Locked</i>' : ''}</span></button>`; }).join('');
  else if (S.view === 'camp') m.innerHTML = campSpots().map(([act, name, x, y, w, h]) => `<button class="spot" data-do="${act}" aria-label="${name}" style="left:${x * V.css}px;top:${y * V.css}px;width:${w * V.css}px;height:${h * V.css}px"></button>`).join('');
  else m.innerHTML = '';
}

/* ================= sheets ================= */
let toldLook = false, sheet = null, tab = 'wall', opener = null;
function openSheet(kind, must = false) { if (!$('stage').classList.contains('open')) opener = document.activeElement; sheet = kind; $('sheet').inert = false; $('stage').classList.add('open'); $('stage').classList.toggle('must', must); drawSheet(); $('body').scrollTop = 0; }
function closeSheet() { if (!sheet) return; sheet = null; $('stage').classList.remove('open', 'must'); $('sheet').inert = true; if (opener?.isConnected) opener.focus({ preventScroll: true }); }
// Balou's own menu: how he looks, and how his room looks.
const profileTabs = on => `<div class="row two three">${[['level', 'Level'], ['look', 'His look'], ['room', 'His room']].map(([id, n]) => `<button class="btn" data-do="${id === 'room' ? 'roomtab' : id === 'look' ? 'looktab' : id}" aria-pressed="${id === on}">${n}${id === 'level' && waiting() ? `<i class="count">${waiting()}</i>` : ''}</button>`).join('')}</div>`;
const looks = slot => `<div class="grid">${(CAN_BE_EMPTY.includes(slot) ? [`<button class="box" data-put="" data-slot="${slot}" aria-pressed="${!S.decor[slot]}"><span class="im"></span>Nothing</button>`] : []).concat(ITEMS.filter(i => i.slot === slot && S.have[i.id]).map(i => `<button class="box" ${rar(i.r)} data-put="${i.id}" data-slot="${slot}" aria-pressed="${S.decor[slot] === i.id}"><span class="im">${itemPic(i.id)}</span>${i.name}${i.friend ? '<small>A gift</small>' : i.level ? `<small>Level ${i.level}</small>` : i.r >= 0 ? `<small>${RARITY[i.r].name}</small>` : ''}</button>`)).join('')}</div>`;
// The weapons he has, with what each does now. Picking one is free.
const carries = () => ITEM[S.decor.weapon]?.slot === 'weapon' ? S.decor.weapon : '';
let armKind = 'sword';
const armTabs = () => `<div class="row kinds">${Object.entries(KINDS).map(([k, d]) => { const mine = ITEMS.filter(i => i.kind === k && S.have[i.id]); return `<button class="btn" data-armkind="${k}" aria-pressed="${armKind === k}"><i class="im">${itemPic((mine.find(i => i.id === carries()) || mine.at(-1) || ITEMS.find(i => i.kind === k)).id)}</i>${d.name}</button>`; }).join('')}</div>`;
function weaponRows() {
  return `<p>${KINDS[armKind].text}</p>` + ITEMS.filter(i => i.kind === armKind).map(i => {
    const has = S.have[i.id], on = has && carries() === i.id, k = has && gearPower('weapon', S.lv.weapon, [], i.id), left = need(i.id) - (S.pieces[i.id] || 0), open = S.lv.weapon && S.lv.weapon >= i.r * LEVELS, price = PIECE_PRICE[i.r];
    const pay = on ? '<b class="inbag">With him</b>' : has ? '' : !open || !i.r ? '' : left < 1 ? '<small>All pieces!</small>' : price ? `${priceTag(price)}<small>+1 piece</small>` : '<small>Find the pieces</small>';
    return `<button class="btn opt up arm ${on ? 'on' : ''} ${has ? '' : 'no'}" ${rar(i.r)} data-arm="${i.id}" aria-pressed="${!!on}"><i class="im">${has ? itemPic(i.id) : progress(i)}</i><span><b>${i.name}</b> <em>${RARITY[i.r].name}</em><small>${has ? `${cap(weaponText(k))}. Every ${k.wait > 1 ? `${k.wait} turns` : 'turn'}` : `${TRICK_TEXT[i.id]}${i.r ? `. ${S.pieces[i.id] || 0} of ${need(i.id)} pieces` : ''}`}</small></span>${pay ? `<span class="pay">${pay}</span>` : ''}</button>`;
  }).join('');
}
// A tap on a weapon he has: take it along. On one he is still collecting: buy a piece.
function pickArm(id) {
  const i = ITEM[id]; if (S.have[id]) { S.decor.weapon = id; wear(); Sound.tap(); hud(); drawSheet(); return save(); }
  const left = need(id) - (S.pieces[id] || 0), price = PIECE_PRICE[i.r];
  if (S.lv.weapon < i.r * LEVELS) return toast(`For this one, his weapons must be ${RARITY[i.r - 1].name.toLowerCase()} 100 first.`, 3500);
  if (left < 1) return toast(`All pieces are there! Now make his weapons ${RARITY[i.r].name.toLowerCase()} 1, at the top.`, 3500);
  if (!price) return toast(`Godlike pieces can only be found in Nine Lives Below. ${left} to go.`, 3500);
  if (!pay(price)) return; if (addPiece(id) && S.have[id]) { S.decor.weapon = id; S.fresh = S.fresh.filter(x => x !== id); wear(); Sound.good(); toast(`${i.name}! ${cap(TRICK_TEXT[id])}.`, 4000); } else Sound.coin(); hud(); drawSheet(); save();
}
const armSwitch = () => toggle('armed', 'Carry it in his room too', S.armed, 'He always has it in Nine Lives Below');
const kitchenTabs = on => `<div class="row two">${[['kitchen', 'Cook'], ['tradeup', 'Trade up']].map(([id, n]) => `<button class="btn" data-do="${id}" aria-pressed="${id === on}">${n}</button>`).join('')}</div>`;
// The menu with the settings.
const VERSION = '0.9', back = '<button class="btn wide" data-do="menu">Back to the menu</button>';
const toggle = (id, name, on, note = '') => `<button class="set" role="switch" aria-checked="${on}" data-do="${id}"><span>${name}${note ? `<small>${note}</small>` : ''}</span><i class="switch"></i></button>`;
const setting = (id, name, value = '') => `<button class="set" data-do="open-${id}"><span>${name}</span><em>${value}</em><i class="go-on">&gt;</i></button>`;
const EARLIER = 'balou.earlier', earlier = () => { try { return JSON.parse(localStorage.getItem(EARLIER)); } catch { return null; } };
const keepEarlier = (s = S) => { try { localStorage.setItem(EARLIER, JSON.stringify(s)); } catch {} };
const toCode = s => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))));
const fromCode = t => { try { const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)))); return s?.needs && s.lv ? s : null; } catch { return null; } };
const applySettings = () => { Sound.on = S.sound; Sound.level(S.volume); Music.set(S.music, S.volume); $('stage').classList.toggle('still', S.still); };
// Puts another game in place of the one that is open.
function adopt(raw) { settle(); napping = false; bowl = null; room.pot = 'shelf'; room.bites = room.marks = room.tilt = 0; talk = []; const { gift, cloud, prize, week } = S; S = load(raw); S.gift = gift; S.cloud = cloud; S.prize = Math.max(S.prize, prize); if (week.paid && S.week.id <= week.id) S.week = week; applySettings(); wear(); passTime(); if (S.trip) goBelow(); else goHome(); save(); }
const SHEETS = {
  sleep: () => {
    const h = sleptHours(), full = slept(), got = dreams(), list = ORDER.filter(p => got[p]), stage = restStage(), bag = list.length ? `<div class="purse">${list.map(p => `<span title="${INGREDIENT[p][0]}">${ic('ing-' + p)}+${got[p]}</span>`).join('')}</div>` : '<p>Nothing yet. Give him a little time.</p>';
    return ["Balou's bed", `${full ? '<p class="come"><b>The best rewards are ready!</b></p>' : `<p class="come">Come back in <b>${timeText(SLEEP.hours - h)}</b> to collect the best rewards.</p>`}<div class="day">${bar(h, SLEEP.hours, '', '#5b70d6')}${SLEEP.stages.slice(0, -1).map(x => `<i style="left:${x / SLEEP.hours * 100}%"></i>`).join('')}</div><p style="margin-top:12px">Balou dreams of food, also when the app is closed. Wait longer for more and rarer finds: up to <b>${dreamCount(S.lv.bed)} ingredients</b> a day, and more with a better bed.</p><div class="shead"><b>Rewards now</b></div>${bag}
      <div class="shead"><b>Boost for the next run below</b></div><ul class="rest">${SLEEP.stages.map((x, k) => `<li class="${stage > k ? 'on' : ''}"><b>${x} hours</b><span>${bonusText(restedBonus(S.lv.bed, k + 1))}</span></li>`).join('')}</ul><button class="btn ${list.length ? 'go' : ''} wide" data-do="collect" ${list.length ? '' : 'disabled'}>${full || !list.length ? 'Claim' : 'Claim now'}</button><p class="small">${full ? 'They stay here until you claim them. Then the 24 hours start again.' : 'Claiming starts the 24 hours again.'}</p>`];
  },
  stall: () => ["Mickey and Felix's stall", `<p>Help for the next run. ${MOST_BOOSTS} boosts fit in his bag, and after every run there are others.</p>${pantry()}${Object.keys(S.orders).map(boostRow).join('')}${Object.keys(S.boost).some(id => !S.orders[id]) ? `<p><b>In his bag:</b> ${Object.keys(S.boost).map(id => BOOSTS[id].name).join(', ')}.</p>` : ''}<button class="btn wide" id="redo" data-do="redo" ${S.redo > Date.now() ? 'disabled' : ''}>${redoText()}</button><button class="btn go wide" data-do="dive">Ready to go in</button>`],
  arms: () => ['Weapons', `<p>One weapon comes along. Tap it in a fight, then it hits for free.</p>${upgradeRow('weapon')}<div class="shead"><b>Which one comes along?</b></div>${armTabs()}${weaponRows()}${S.lv.weapon ? armSwitch() : ''}${S.view === 'camp' ? '<button class="btn go wide" data-do="dive" style="margin-top:10px">Ready to go in</button>' : ''}`],
  dive: () => {
    const d = pickedDepth(), rules = rulesAt(d), food = DINNERS.filter(i => lunchLeft(i.id) > 0), b = Object.keys(S.boost), gear = gearOf(S);
    return ['Nine Lives Below', `${S.bosses ? `<div class="lvrow"><button class="btn" data-do="shallower" aria-label="Easier" ${d ? '' : 'disabled'}>-</button><b>Level ${d + 1}</b><button class="btn" data-do="deeper" aria-label="Harder" ${d >= Math.min(DEPTH.max, S.bosses) ? 'disabled' : ''}>+</button></div>` : ''}<p>Three long floors and a short, dangerous last one, each with a boss. After each boss: go home with your loot, or go deeper for better loot. If Balou loses, the loot of this run is gone.${S.bosses >= DEPTH.max ? '' : ' The third boss opens the next level.'}</p>${rules.length ? `<div class="rules">${rules.map(r => `<p><b>${r.name}.</b> ${r.text}.</p>`).join('')}</div>` : ''}
      <div class="shead"><b>Weapon</b></div>${carries() ? `<button class="btn opt up arm" ${rar(ITEM[carries()].r)} data-do="arms"><i class="im">${itemPic(carries())}</i><span><b>${ITEM[carries()].name}</b><small>${cap(weaponText(gearPower('weapon', S.lv.weapon, [], carries())))}</small></span><span class="pay">Change</span></button>` : '<button class="btn wide" data-do="arms">Get his first weapon</button>'}
      <div class="shead"><b>Lunch bag</b><small>${S.lunch.length} of ${LUNCH}</small></div>${S.lunch.length || food.length ? `<div class="lunch">${S.lunch.map(id => `<button class="btn on" data-lunch="${id}" data-out="1" aria-label="Take out ${ITEM[id].name}" ${rar(ITEM[id].r)}>${itemPic(id)}<span>Packed<small>${bonusText(DINNER[dish(ITEM[id])])}</small></span></button>`).join('')}${S.lunch.length < LUNCH ? food.map(i => `<button class="btn" data-lunch="${i.id}" ${rar(i.r)}>${itemPic(i.id)}<span>${i.name} (${lunchLeft(i.id)})<small>${bonusText(DINNER[dish(i)])}</small></span></button>`).join('') : ''}</div>` : '<p>Cooked dinners can come along. Every one makes him stronger. Cook some at home first.</p>'}
      ${S.feast ? `<p><b>Eaten at home:</b> ${bonusText(DINNER[S.feast - 1])}.</p>` : ''}${S.rested ? `<p><b>${RESTED[S.rested]}:</b> ${bonusText(restedBonus(S.lv.bed, S.rested))}.</p>` : ''}${b.length ? `<p><b>Boosts:</b> ${b.map(id => BOOSTS[id].name).join(', ')}.</p>` : ''}
      <details><summary>Everything that helps him</summary><p>${cap(bonusText(runBonus())) || 'Nothing yet. Feed and cuddle Balou, or upgrade furniture.'}</p>${gear.map(g => `<p><b>${g.name}:</b> ${addsText(g)}</p>`).join('')}</details>
      <button class="btn go wide" data-do="startrun">${feeFor(d) ? `Go in for ${priceTag(feeFor(d))}` : 'Go in for free'}</button><p class="small">${feeFor(d) ? `You have ${S.fish} gold.` : 'Not enough gold? Then Mickey and Felix let him in for free.'}</p>`];
  },
  feed: () => ['Dinner time', `<p>${S.full > Date.now() ? `<b>Balou is full for ${hours((S.full - Date.now()) / HOUR)} more.</b> Only better food can tempt him.` : 'What will Balou have?'}</p><div class="grid">${[ITEM.kibble, ...DINNERS.filter(i => S.have[i.id] > 0)].map(i => `<button class="box ${i.sky ? 'rainbow' : ''}" ${rar(i.r)} data-feed="${i.id}"><span class="im">${itemPic(i.id)}</span>${i.name}${i.r < 0 ? '' : ` x${S.have[i.id]}`}<small>Full for ${hours(fullHours(i))}</small></button>`).join('')}</div>${DINNERS.some(i => S.have[i.id] > 0) ? '' : '<p>Nothing cooked yet. Cook him something better than kibble in the kitchen.</p>'}<button class="btn wide" data-do="kitchen">Go to the kitchen</button>`],
  kitchen: () => ["Balou's kitchen", `${kitchenTabs('kitchen')}<div class="stove">${ic('pot')}<p>${S.full > Date.now() ? `<b>Balou is full for ${hours((S.full - Date.now()) / HOUR)} more.</b> ` : ''}Cook with what he finds while flying. Better dinners last longer and make him stronger in Nine Lives Below.</p></div>${pantry()}${[...DINNERS.filter(i => i.sky && (S.sky || S.have[i.id])), ITEM.kibble, ...DINNERS.filter(i => !i.sky && (i.r < S.open || S.have[i.id]))].map(dinnerRow).join('')}${S.open < ORDER.length ? `<p>Better ingredients: open the <b>${PLACES[ORDER[S.open]].name.toLowerCase()}</b>. ${goalText()}</p>` : ''}`],
  tradeup: () => ["Balou's kitchen", `${kitchenTabs('tradeup')}<p>Swap ${TRADE_UP} ingredients for 1 of the next rarity.</p>${pantry()}${tradeRows()}`],
  level: () => {
    const { l, x, n } = level(), w = waiting(), g = w && giftNow(), gift = (kind, im, name, text, r = -1) => `<button class="btn opt up" ${rar(r)} data-gift="${kind}"><i class="im">${im}</i><span><b>${name}</b><small>${text}</small></span></button>`;
    return ['Balou', `${profileTabs('level')}<div class="lvhead"><b>Level ${l}</b>${bar(x, n, `${x} of ${n}`, '#d98a00')}<small>He learns from fights, flying, cooking, dinner, playing and cuddles.</small></div>
      ${w ? `<div class="shead"><b>${ic('gift')} Gift for level ${g.l}</b><small>${w > 1 ? `${w} waiting. ` : ''}Pick one</small></div>${gift('gold', ic('coin'), `${g.gold} gold`, 'For upgrades and Nine Lives Below')}${gift('food', ic('ing-' + g.place), `${g.food} ${INGREDIENT[g.place][1]}`, 'For the kitchen, boosts and new places')}${g.id ? gift('piece', pic(pieceSprite(g.id, Math.min(need(g.id), (S.pieces[g.id] || 0) + g.n))), `${ITEM[g.id].name}: ${g.n > 1 ? `${g.n} pieces` : '1 piece'}`, `${RARITY[ITEM[g.id].r].name}. He has ${S.pieces[g.id] || 0} of ${need(g.id)}`, ITEM[g.id].r) : ''}`
        : `<p>Next gift at level ${l + 1}: gold, ingredients or a puzzle piece. You pick!</p>`}
      <div class="shead"><b>Costumes</b><small>One every 10 levels</small></div><p>Just for looks: his gear stays as strong. Tap one to dress him, and tap again to take it off.</p>
      <div class="grid">${COSTUMES.map(c => { const has = l >= c.level; return `<button class="box costume ${has ? '' : 'no'}" data-costume="${c.level}" aria-pressed="${inCostume(c)}"><span class="im">${pic(costumePic(c))}</span>${c.name}<small>Level ${c.level}</small></button>`; }).join('')}</div>`];
  },
  look: () => ['Balou', `${profileTabs('look')}<div class="mirror ${WORN.weapon ? "armed" : ""}">${pic(balouSprite('sit', 'happy'))}${pic(balouSprite('walk'))}</div>${GEAR.map(k => `<div class="shead"><b>${slotName(k)}</b><small>${levelName(S.lv[k])}</small></div>${ITEMS.some(i => i.slot === k && S.have[i.id]) ? looks(k) + (k === 'weapon' ? armSwitch() : '') : `<p>Nothing unlocked yet. The first one costs ${levelCost(0)} gold in the shop.</p>`}`).join('')}<button class="btn wide" data-do="shop" style="margin-bottom:12px">To the shop</button>${GEAR.some(k => S.lv[k]) ? `<details><summary>What his gear does in a fight</summary>${GEAR.map(k => S.lv[k] ? `<p>${slotName(k)}</p>${bonusBox(k)}` : '').join('')}</details>` : ''}`],
  room: () => { if (GEAR.includes(tab)) tab = 'wall'; return ['Balou', `${profileTabs('room')}<canvas id="peek" role="img" aria-label="His room as it looks now"></canvas><div class="tabs">${SLOTS.filter(s => s[0] !== 'food' && !GEAR.includes(s[0])).map(([id, n]) => `<button class="btn" data-tab="${id}" aria-pressed="${id === tab}">${n}</button>`).join('')}</div>${looks(tab)}${upgradeRow(tab)}${bonusBox(tab)}`]; },
  menu: () => ['Menu', `<div class="shead"><b>Sound</b></div>${Object.keys(Music.PLACES).length ? toggle('music', 'Music', S.music) : ''}${toggle('sound', 'Sounds', S.sound)}<label class="set"><span>Volume</span><input id="volume" type="range" min="0" max="100" value="${Math.round(S.volume * 100)}" ${S.sound || S.music ? '' : 'disabled'}></label>
    <div class="shead"><b>Game</b></div>${toggle('still', 'Reduce motion', S.still, 'Fewer screen effects')}${setting('advisor', 'Advice', { mickey: 'Mickey', felix: 'Felix', both: 'Both' }[S.advisor])}${setting('notify', 'Notifications')}${setting('bday', "Balou's birthday", bdayText())}${setting('help', 'How to play')}
    <div class="shead"><b>Your save</b></div>${aside() ? '<button class="set" data-do="realback"><span>Back to my real save<small>You are playing with the test buttons\' save</small></span><i class="go-on">&gt;</i></button>' : ''}${setting('center', 'Game Center', Cloud.status())}${setting('reset', 'Start over')}
    <div class="shead"><b>About</b></div>${setting('privacy', 'Privacy')}${setting('about', 'About the game', VERSION)}`],
  ask: () => ['May Balou write to you?', `<div class="quiet">${pic(balouSprite('sit', 'happy'))}<p>He can send a message to your phone when his bed is full of rewards, when he is hungry, or when the stall has other boosts. Never at night.</p></div><button class="btn go wide" data-do="notice-allow">Yes, please</button><button class="btn wide" data-do="notnow">Not now</button><p class="small">You choose which messages come, in the menu under Notifications.</p>`],
  notify: () => ['Notifications', Notice.page(toggle) + back],
  bday: () => { const [m, n] = (S.bday || '1-1').split('-').map(Number); return ["Balou's birthday", `<p>On this day there is cake in his room, every year.</p><div class="pick"><label>Day<select id="bday-d">${Array.from({ length: DAYS[m - 1] }, (_, i) => `<option ${i + 1 === n ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label><label>Month<select id="bday-m">${MONTHS.map((x, i) => `<option value="${i + 1}" ${i + 1 === m ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div><button class="btn go wide" data-do="setbday">Save</button>${back}`]; },
  help: () => ['How to play', `<p><b>Care for Balou.</b> Feed him, play with him and stroke him with your finger. Tap the things in his room to see what he does with them.</p><p><b>Levels.</b> Everything you do together gives him experience. Every level brings a gift, and every ten levels a costume: tap his picture at the top left.</p><p><b>Go outside</b> to fly. Tap to flap, go through the gates and collect ingredients. Every ${FLY.leg} gates he reaches the next place. Cook them in the kitchen. The cup on the map shows the leaderboard and the goal of the week.</p><p><b>9 Lives</b> is where the adventure is. Play attack and defense cards, beat the bosses and bring home gold and pieces.</p><p><b>Shop:</b> gold makes his gear and furniture better. That helps him get further.</p><p><b>His bed</b> collects rewards, also when the game is closed. They are best after ${SLEEP.hours} hours.</p>${back}`],
  privacy: () => ['Privacy', `<p>The game has no ads and no tracking, and it doesn't collect anything about you. Your progress is on this device. If you sign in with Game Center, Apple also keeps your save in your own iCloud. Nobody else can see that save. Your achievements and your best flight of the week then go to Game Center, where other players see them with your Game Center name.</p>${back}`],
  about: () => ['About the game', `<p style="text-align:center"><b>Balou's adventure</b><br>Version ${VERSION}</p><p>Starring Balou, Mickey and Felix.</p><p>Lettering: Jersey, by The Soft Type Project Authors, under the SIL Open Font License 1.1.</p><p>Music: written for this game, played with the MuseScore General instruments by S. Christian Collins, Frank Wen and others (MIT license).</p>${back}`],
  reset: () => ['Start over?', `<p>Balou begins again with an empty room: all gold, items, ingredients and records are gone.</p><p>Until you start over another time, you can get this game back in the menu, under "Game Center".</p><button class="btn wide danger" data-do="resetnow">Yes, start over</button><button class="btn go wide" data-do="menu">No, keep my game</button>`],
  center: () => ['Game Center', `${Cloud.page()}${earlier() ? '<button class="btn wide" data-do="undoreset">Bring back my earlier game</button>' : ''}
    <details class="move"><summary>${Cloud.api ? 'Bring your game from the browser' : window.Capacitor?.isNativePlatform?.() ? 'The code of your game' : 'Move this game to the phone app'}</summary>${Cloud.api ? '' : `<p>Copy this code, and paste it here in the phone app.</p><textarea id="code" readonly aria-label="The code of your game">${toCode(S)}</textarea><button class="btn wide" data-do="copycode">Copy the code</button>`}<p>Paste a code here. It replaces the game you have now.</p><textarea id="paste" aria-label="Paste the code of a game" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="btn wide" data-do="usecode">Use this code</button></details>${back}`],
  which: () => ['Which game?', Cloud.choice((id, name, x, at) => { const l = levelAt(x.xp || 0).l; return `<button class="btn opt up" data-cloud="${id}"><i class="im">${ic(id === 'here' ? 'room' : 'rest')}</i><span><b>${Cloud.esc(name)}</b><small>Level ${l}, ${Math.floor(+x.fish || 0)} gold, ${Math.floor(+x.flights || 0)} flights</small><small>Last played: ${Cloud.ago(+at || 0)}</small></span></button>`; })],
  wishes: () => ["Today's wishes", Wishes.page()], unwrapped: () => ['A present!', Wishes.gotPage()], stash: () => ["Balou's secret stash", Wishes.stashPage()],
  feats: () => ['Achievements', Feats.page()],
  store: () => ['Shop', shopPage()],
  trinkets: () => { S.shiny = ''; return ['Souvenirs', trinketPage()]; },
  book: () => { const n = FINDS.filter(i => S.seen[i.id]).length; return ['Scrapbook', `<p>${n} of ${FINDS.length} complete. Every item has 100 levels in each rarity. After level 100 it needs pieces for the next rarity: find them in Nine Lives Below, or buy them with gold in the shop. A full page gives 500 gold coins, and godlike finds do not count for that.</p><button class="btn go wide" data-do="trade" style="margin-bottom:14px">Trade up pieces</button><button class="btn wide" data-do="trinkets" style="margin-bottom:14px">Souvenirs from the bosses: ${trinketList().length} of ${Object.keys(TRINKETS).length}</button><button class="btn wide" data-do="open-feats" style="margin-bottom:14px">Achievements: ${Feats.done()} of ${FEAT.length}</button>${SLOTS.map(([id, name]) => { const l = FINDS.filter(i => i.slot === id); return `<p><b>${name}</b>, ${l.filter(i => S.seen[i.id]).length} of ${l.length}</p><div class="grid">${l.map(i => S.seen[i.id] ? `<div class="box" ${rar(i.r)}><span class="im">${itemPic(i.id)}</span>${i.name}<small>${RARITY[i.r].name}</small>${effectHtml(i.id)}</div>` : `<div class="box ${i.r ? '' : 'un'}" ${rar(i.r)}>${progress(i)}${S.pieces[i.id] ? i.name : '?'}<small>${RARITY[i.r].name}</small>${countText(i)}</div>`).join('')}</div>`; }).join('')}`]; },
  trade: () => {
    const r = offer.length ? ITEM[offer[0]].r : -1, list = FINDS.filter(i => i.r < TRADE_UP_TO && spare(i.id) > 0 && (r < 0 || i.r === r)).sort((a, b) => a.r - b.r);
    return ['Trade up', `<p>Give three pieces of one rarity and get one piece of the next. Common finds count as a piece. Godlike pieces can only be found.</p><div class="grid">${[0, 1, 2].map(n => offer[n] ? `<button class="box" ${rar(r)} data-unoffer="${n}"><span class="im">${ITEM[offer[n]].r ? pic(piecePic(offer[n])) : itemPic(offer[n])}</span>${ITEM[offer[n]].name}<small>Take back</small></button>` : '<div class="box"><span class="im" style="opacity:.4">?</span>Empty</div>').join('')}</div>
    <button class="btn go wide" data-do="dotrade" ${offer.length < 3 ? 'disabled' : ''}>${r < 0 ? 'Pick three' : `Trade for one ${RARITY[r + 1].name.toLowerCase()} piece`}</button><p style="margin-top:12px"><b>What you can trade</b></p>${list.length ? `<div class="grid">${list.map(i => `<button class="box" ${rar(i.r)} data-offer="${i.id}" ${offer.length > 2 ? 'disabled' : ''}><span class="im">${i.r ? pic(piecePic(i.id)) : itemPic(i.id)}</span>${i.name}<small>${RARITY[i.r].name}, ${spare(i.id)} ${i.r ? (spare(i.id) === 1 ? "piece" : "pieces") : "spare"}</small></button>`).join('')}</div>` : '<p>Nothing here yet. Loose pieces, spare food and extra copies can be traded.</p>'}`];
  },
  traded: () => [justMade ? ITEM[traded].slot === 'food' ? 'Dinner!' : 'All pieces found!' : 'A new piece!', `<div class="grid">${findBox(traded, justMade && effectText(traded) ? `<span>${effectText(traded)}</span>` : '', 1, true)}</div><button class="btn go wide" data-do="trade">Trade again</button>`],
  advisor: () => ['Who gives advice?', `<div class="grid">${[['mickey', 'Mickey', 'Wise, dry, cuddly'], ['felix', 'Felix', 'Bouncy and brave'], ['both', 'Both', 'They take turns']].map(([id, n, t]) => `<button class="box" data-advisor="${id}" aria-pressed="${S.advisor === id}"><span class="im">${id === 'both' ? `<span style="display:flex;--k:.9">${pic(portrait('mickey'))}${pic(portrait('felix'))}</span>` : pic(portrait(id))}</span>${n}<small>${t}</small></button>`).join('')}</div>`],
  place: () => {
    const p = PLACES[placeId], r = rank(placeId), what = `<div class="stove">${ic('ing-' + placeId)}<p><b ${rar(r)} class="rare">${RARITY[r].name}</b> ingredient: ${INGREDIENT[placeId][1]}. Cooks ${RARITY[r].name.toLowerCase()} dinners.</p></div>`, asks = Object.keys(S.orders).flatMap(id => S.boost[id] ? [] : S.orders[id].filter(o => o[0] === r).map(o => [id, o[1]]));
    if (!isOpen(placeId)) return [p.name, `${what}${r === S.open ? `<p>${goalText()}</p><button class="btn go wide" data-do="unlock" ${ing(r - 1) < UNLOCK[r] ? 'disabled' : ''}>Unlock ${ingTag(r - 1, UNLOCK[r])}</button>` : `<p>Locked. First open the ${PLACES[ORDER[S.open]].name.toLowerCase()}.</p>`}`];
    return [p.name, `${what}<p>${placeId === S.hot ? '<b>Lucky place: ingredients count double on this flight!</b> ' : windy() ? '<b>After his rainbow dinner, every find counts double today!</b> ' : ''}Every ${FLY.step} gates, an ingredient counts once more. ${r < ORDER.length - 1 ? `Every ${FLY.leg} gates he reaches the next place. ` : ''}One bump and the flight is over, but he keeps everything.</p><div class="purse"><span>${ic('ing-' + placeId)}${ing(r)}</span>${S.best[placeId] ? `<span>Best: ${S.best[placeId]} gates</span>` : ''}</div>${asks.length ? `<p class="asks"><b>The stall asks for:</b> ${asks.map(([id, n]) => `${n} for ${BOOSTS[id].name.toLowerCase()}`).join(', ')}.</p>` : ''}<button class="btn go wide" data-do="fly">Fly!</button>`];
  },
  flown: () => {
    const w = Fly.s, far = Fly.over() !== w.place && Fly.over(), cooks = DINNERS.filter(canMake).pop();
    return [w.n === 1 ? '1 gate' : `${w.n} gates`, `${w.wish ? `<div class="goal"><i>${ic(S.wish.waiting ? 'gift' : 'wish')}</i><span><b>A wish came true!</b><small>${Wishes.left() ? `${3 - Wishes.left()} of 3 today.` : 'That was the last one. A present is waiting at home.'}</small></span></div>` : ''}${w.sky ? `<div class="goal"><i>${ic('sky')}</i><span><b>Goal of the week reached!</b><small>${w.sky} flying fish for the kitchen. Only the leaderboard has them.</small></span></div>` : ''}<p>${w.record ? '<b>New record!</b> ' : `Best: ${S.best[w.place] || 0}. `}${w.nr ? `Number ${w.nr} of your best flights. ` : ''}Balou brought home:</p><div class="purse">${(Object.keys(w.bag).length ? ORDER.filter(p => w.bag[p]) : [w.place]).map(p => `<span>${ic('ing-' + p)}+${w.bag[p] || 0}<small>of ${S.ing[p] || 0}</small></span>`).join('')}</div>${far ? `<p>He flew all the way to the ${PLACES[far].name.toLowerCase()}!</p>` : ''}${S.open < ORDER.length && (w.place === ORDER[S.open - 1] || w.bag[ORDER[S.open - 1]]) ? ing(S.open - 1) >= UNLOCK[S.open] ? `<button class="btn wide" data-do="unlock">Open the ${PLACES[ORDER[S.open]].name.toLowerCase()} for ${ingTag(S.open - 1, UNLOCK[S.open])}</button>` : `<p><b>Next place: ${PLACES[ORDER[S.open]].name.toLowerCase()}.</b> ${goalText()}</p>` : ''}${cooks ? `<p>He has enough to cook <b>${cooks.name.toLowerCase()}</b>.</p>` : ''}<button class="btn go wide" data-do="fly">Fly again</button><div class="row"><button class="btn" data-do="kitchen">Kitchen</button><button class="btn" data-do="town">Map</button><button class="btn" data-do="myranks">Leaderboard</button></div>`];
  },
  prize: () => ['You won!', `${Ranks.prizePage()}<button class="btn go wide" data-do="kitchen">To the kitchen</button><button class="btn wide" data-do="myranks">Leaderboard</button>`],
  paused: () => { const w = Fly.s, got = ORDER.filter(p => w.bag[p]); return ['Paused', `<p>${w.n === 1 ? '1 gate' : `${w.n} gates`} so far.${got.length ? ' Balou found:' : ''}</p>${got.length ? `<div class="purse">${got.map(p => `<span>${ic('ing-' + p)}${w.bag[p]}</span>`).join('')}</div>` : ''}<button class="btn go wide" data-do="goon">Go on</button><button class="btn wide" data-do="stopfly">${w.on ? 'Stop this flight' : 'Back to the map'}</button>${w.on ? '<p class="small">When he stops, he keeps everything he found.</p>' : ''}`]; },
  ranks: () => ['Leaderboard', `${Ranks.page()}${S.view === 'fly' ? '<button class="btn wide" data-do="open-flown">Back to this flight</button>' : ''}`],
};
/* ================= meeting someone ================= */
// Good friends sometimes drop by at home.
let guest = null;
// Mickey and Felix come over, above all when there is news. A boss looks in for a moment.
let newsAt = 3;
function invite() {
  const l = Object.keys(S.friends).filter(id => friendHearts(S.friends[id].p) >= 3), q = Math.random(), cats = S.advisor === 'both' ? ['mickey', 'felix'] : [S.advisor], beaten = S.trinkets.filter(id => CALLERS[id]);
  guest = S.news || q < .3 ? { id: pickOne(cats), kind: 'cat', said: 0 } : q < .45 && beaten.length ? { id: pickOne(beaten), kind: 'boss', said: 0, in: 0, at: clock + rand(4, 9) } : q < .8 && l.length ? { id: pickOne(l), said: 0 } : null;
}
function tellNews() { const t = Visits.talk(S.news, S.advisor), who = t.find(x => x[0] !== 'balou')[0]; S.news = null; if (guest?.kind === 'cat') guest.id = who; talk = t; talkT = clock + 3.2; speech(...talk[0]); chatAt = clock + rand(45, 80); save(); }
const say = (who, text, face) => { talk = [[who, text]]; talkT = clock + 4.5; if (!face) speech(...talk[0]); else $('say').innerHTML = `${pic(face)}<span><b>${FOES[who].name}:</b> ${text}</span>`; };
// A boss slides in from the right, says something, and goes again when he is tapped or after a while.
function bossFrame(dt) {
  const s = foeSprite(guest.id, Math.floor(clock * 2) % 2), { show, say: lines } = CALLERS[guest.id]; if (clock < guest.at || play || bowl) return;
  if (!guest.seen && !sheet && !talk.length) { guest.seen = clock; Sound.tone('triangle', [[0, 150], [.2, 110]], .08); say(guest.id, lines[0], bossFace(guest.id)); }
  if (!guest.seen) return; guest.in = clamp(guest.in + (guest.gone || clock - guest.seen > 16 ? -dt : dt) * 1.6, 0, 1); if (!guest.in && clock - guest.seen > 1) { guest = null; return; }
  const e = 1 - (1 - guest.in) ** 2, y = spot().y0 + 14, x = V.w - Math.round(Math.min(show, V.w * .56) * e); guest.x = x; shadow(x + s.width / 2, y - 1, s.width / 2.6); put(s, x, y + 2 - s.height);
}
const bossFace = id => catCache['bf' + id] ??= (() => { const s = foeSprite(id), c = document.createElement('canvas'), k = Math.min(1, 36 / Math.min(CALLERS[id].show + 8, s.width)); c.width = 36; c.height = 34; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.width * k, s.height * k); return c; })();
function greetCat() {
  const l = CALLS[guest.id], [x, y] = guestAt(); guest.from ??= Math.floor(Math.random() * l.length); say(guest.id, l[(guest.from + guest.said) % l.length]); Sound.purr(); popUp('love', x, y - 46); if (!guest.said++) { fill('love', 5); hud(); save(); }
}
function greetBoss() { if (guest.gone || !guest.seen) return; if (!guest.said++) { say(guest.id, CALLERS[guest.id].say[1], bossFace(guest.id)); S.fish += 3; popUp('coin', guest.x + 24, spot().y0 - 50); Sound.coin(); hud(); save(); return; } guest.gone = 1; }
const guestAt = () => { const s = spot(); return guest?.kind === 'cat' ? [32, s.y0 + 14] : [V.w - 30, s.y0 + 8]; };
function greet() { const f = FRIENDS[guest.id]; talk = []; talk.push([guest.id, f.home[guest.said % f.home.length]]); talkT = clock + 4; speech(...talk[0]); Sound.tone('triangle', [[0, f.voice[0]], [.16, f.voice[1]]], .07); const [x, y] = guestAt(); popUp(guest.said ? 'love' : 'coin', x, y - 50); if (!guest.said++) { S.fish += 3; hud(); save(); toast(`${f.name} came to visit and brought 3 coins!`); } }
function drawSheet() { if (!sheet) return; const [title, html] = SHEETS[sheet](), y = $('body').querySelector('.shelves')?.scrollTop || 0; $('sheet').className = sheet === 'store' ? 'shop' : ''; $('sheetTitle').textContent = title; $('body').innerHTML = html; if (sheet === 'store') $('body').querySelector('.shelves').scrollTop = y; if (sheet === 'sleep') sleepShown = title + ',' + html; }   // the clock only redraws the sleep page when something on it changed, so that no tap gets lost
let sleepShown = '';

let placeId = 'garden', traded = 'post', justMade = false;
/* ================= everything you can press ================= */
// Nine Lives Below has its own screens, in below.js.
function goBelow() { closeSheet(); talk = []; S.view = 'dungeon'; ui(); Below.show(); save(); }
// Between home and the cave the screen closes like an eye, shows where he is going, and opens again.
let travelling = false;
function travel(title, text, then) {
  if (travelling) return; travelling = true; closeSheet(); talk = []; const v = document.createElement('div'), quick = reduced(); v.className = 'veil'; v.innerHTML = `<i></i><div><span class="walker">${pic(balouSprite('walk', 'open', 0))}</span><b>${title}</b><small>${text}</small></div>`; $('stage').append(v); Sound.tone('triangle', [[0, 330], [.18, 262], [.36, 196]], .07);
  let f = 0; const w = v.querySelector('.walker'), walk = setInterval(() => { w.innerHTML = pic(balouSprite('walk', 'open', ++f % 4)); }, 130);
  setTimeout(() => { v.classList.add('shut'); then(); }, quick ? 0 : 480); setTimeout(() => v.classList.add('open'), quick ? 700 : 1500); setTimeout(() => { clearInterval(walk); v.remove(); travelling = false; }, quick ? 750 : 1980);
}
const toCamp = () => { closeSheet(); S.view = 'camp'; tipKey = ''; ui(); save(); };
function goCave() { if (bowl || play) return; if (S.trip) return travel(FLOORS[S.trip.floor || 0]?.name || 'Nine Lives Below', 'Back to where you were...', () => { settle(); goBelow(); }); travel('Nine Lives Below', 'Down the old path...', () => { settle(); toCamp(); }); }
function buyBoost(id) {
  if (S.boost[id] || !S.orders[id]) return; if (Object.keys(S.boost).length >= MOST_BOOSTS) { Sound.tap(); return toast(`His bag is full. ${MOST_BOOSTS} boosts for each run.`); } const less = S.orders[id].filter(([r, n]) => ing(r) < n); if (less.length) { Sound.tap(); return toast(`Still needed: ${less.map(([r, n]) => amount(n - ing(r), r)).join(', ')}.`, 4500); }
  for (const [r, n] of S.orders[id]) S.ing[ORDER[r]] -= n; S.boost[id] = packBoost(id); Sound.coin(); hud(); drawSheet(); save();
}
const redoText = () => { const w = Math.ceil((S.redo - Date.now()) / 1000); return w > 0 ? `New boosts in ${Math.floor(w / 60)}:${String(w % 60).padStart(2, '0')}` : 'Refresh boosts'; };
const DAY_TEXT = { birthday: "It's Balou's birthday!", newyear: 'Happy New Year!', xmas: 'Christmas time!', hearts: "Valentine's Day!", easter: 'Happy Easter!', pumpkins: 'Pumpkin time!', halloween: 'Happy Halloween!' };
// What comes up later, for messages on the phone while the game is closed. soon: skip it if it would come at night. go: what a tap on the message opens, see goNotice().
function later(now) {
  const l = [], add = (id, kind, at, title, text, go, soon) => l.push({ id, kind, at, title, text, go, soon }), full = S.slept + SLEEP.hours * HOUR, evening = days => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(18, 0, 0, 0); return d.getTime(); };
  add(1, 'rewards', full, "Balou's bed is full", 'He dreamt a whole day. The best rewards are ready to collect!', 'bed');
  const [k, at] = Object.keys(DECAY).map(k => [k, S.needs[k] < 30 ? 0 : Math.max(now, k === 'food' ? S.full : S.calm) + (S.needs[k] - 30) / DECAY[k] * HOUR]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0] || [];   // only the first of the three
  if (k) add(2, 'needs', Math.round(at / 3e5) * 3e5, ...{ food: ['Balou is hungry', 'He keeps looking at his empty bowl. Is it dinner time?'], fun: ['Balou is bored', 'He is looking everywhere for his dragonfly. Come and play!'], love: ['Balou wants a cuddle', 'He is sitting ready. All that is missing is your hand.'] }[k], k);
  if (S.redo > now) add(3, 'boosts', S.redo, 'Other boosts at the stall', 'Mickey and Felix can show you new ones for the next run.', 'boosts', true);
  add(4, 'miss', evening(3), 'Balou misses you', 'He is sitting at the window, looking out for you.', 'home'); add(5, 'miss', evening(7), 'Where are you?', 'Balou, Mickey and Felix saved you a warm spot.', 'home');
  for (let i = 1, was = Year.day(new Date(now)); i < 60; i++) { const d = new Date(now); d.setDate(d.getDate() + i); d.setHours(10, 0, 0, 0); const x = Year.day(d); if (x && x !== was) { add(6, 'days', d.getTime(), DAY_TEXT[x], "Look what changed in Balou's room!", 'home'); break; } was = x; }
  return l;
}
function goNotice(go) { closeSheet(); if (go === 'boosts') return openSheet('stall'); goHome(); if (go === 'bed') openSheet('sleep'); if (go === 'food') DO.food(); if (go === 'fun' || go === 'love') openCare(true); }
function redoClock() { const b = $('redo'); if (b) { b.textContent = redoText(); b.disabled = S.redo > Date.now(); } }
function redoOrders() { if (S.redo > Date.now()) return; S.orders = newOrders(S.open, [...Object.keys(S.orders), ...Object.keys(S.boost)]); S.redo = Date.now() + REFRESH * 6e4; Sound.good(); toast('Mickey and Felix have other boosts for you.'); drawSheet(); save(); }
const costTags = list => list.map(([r, n]) => `<span class="price ${ing(r) < n ? 'lack' : ''}" title="${INGREDIENT[ORDER[r]][0]}">${ic('ing-' + ORDER[r])}${n}</span>`).join('');
function boostRow(id) {
  const full = Object.keys(S.boost).length >= MOST_BOOSTS, lack = S.orders[id].some(([r, n]) => ing(r) < n);
  return `<div class="opt up dish"><i class="im">${boostPic(id)}</i><span><b>${BOOSTS[id].name}</b><small>${cap(boostText(id))}</small>${S.boost[id] ? '' : `<span class="takes">${costTags(S.orders[id])}</span>`}</span><span class="pay">${S.boost[id] ? '<b class="inbag">Packed!</b>' : `<button class="btn ${lack || full ? 'short' : 'go'}" data-boost="${id}" aria-label="Trade for ${BOOSTS[id].name}">Trade</button>`}</span></div>`;
}
const boostPic = id => { const [kind, key] = BOOSTS[id].pic; return pic(kind === 'treat' ? treatPic(key) : kind === 'charm' ? charmPic(key) : sign(key)); };
const lunchLeft = id => (S.have[id] || 0) - S.lunch.filter(x => x === id).length;
// Everything that counts for the next run: home, dinners and boosts.
function runBonus() { const b = dungeonBonus(); for (const id of S.lunch) addBonus(b, DINNER[dish(ITEM[id])]); for (const id in S.boost) addBonus(b, BOOSTS[id].b || {}); return b; }
function startRun() {
  if (travelling) return; S.lunch = S.lunch.filter((id, i) => S.lunch.slice(0, i + 1).filter(x => x === id).length <= (S.have[id] || 0)); const d = pickedDepth(), paid = feeFor(d); if (!pay(paid)) return;
  const t = newTrip(runBonus(), gearOf(S), d); useBoosts(t, S.boost, S);
  Object.assign(t, { paid, feast: S.feast, rested: S.rested, boost: S.boost, lunch: S.lunch }); for (const id of S.lunch) S.have[id]--; Object.assign(S, { trip: t, feast: 0, rested: 0, boost: {}, lunch: [], due: 1 }); fill('food', -8); save(); travel(FLOORS[0].name, `Level ${d + 1}`, goBelow);
}
// Back out before the first room: everything he paid and packed comes back.
function undoRun() {
  const t = S.trip; S.fish += typeof t.paid === 'number' ? t.paid : Object.values(t.paid || {}).reduce((a, b) => a + b, 0); for (const id of t.lunch || []) S.have[id] = (S.have[id] || 0) + 1;
  Object.assign(S, { feast: t.feast || S.feast, rested: t.rested || S.rested, boost: t.boost || {}, lunch: t.lunch || [], trip: null, due: 0 }); fill('food', 8);
}
const pickedDepth = () => Math.min(S.depth ?? S.bosses, S.bosses, DEPTH.max);
const DO = {
  notnow: () => closeSheet(), care() { openCare(!careOpen()); Sound.tap(); },
  realback() { const old = Keep.valid(aside()); if (!old) return; keepEarlier(); try { localStorage.removeItem(ASIDE); } catch {} old.at = Math.max(old.at || 0, Date.now() - 6e4); adopt(old); Sound.good(); toast('Your real save is back.', 3500); },
  look() { Sound.tap(); openSheet(waiting() ? 'level' : 'look'); }, looktab() { Sound.tap(); openSheet('look'); }, level() { Sound.tap(); openSheet('level'); }, roomtab() { Sound.tap(); openSheet('room'); }, menu() { Sound.tap(); openSheet('menu'); },
  arms() { armKind = ITEM[carries()]?.kind || armKind; Sound.tap(); openSheet('arms'); }, armed() { S.armed = !S.armed; arm(); Sound.tap(); hud(); drawSheet(); save(); }, music() { S.music = !S.music; applySettings(); Sound.tap(); drawSheet(); save(); }, sound() { S.sound = !S.sound; applySettings(); Sound.tap(); drawSheet(); save(); }, still() { S.still = !S.still; applySettings(); Sound.tap(); drawSheet(); save(); },
  setbday() { S.bday = Year.bday = `${$('bday-m').value}-${$('bday-d').value}`; Sound.good(); save(); openSheet('menu'); toast(Year.day() === 'birthday' ? 'Happy birthday, Balou! There is cake in his room.' : `Balou's birthday is on ${bdayText()}.`, 3000); },
  resetnow() { keepEarlier(); adopt(null); toast('A new beginning! Stroke Balou to say hello.', 4000); }, undoreset() { const old = earlier(); keepEarlier(); adopt(old); toast('Your earlier game is back.'); },
  async cloudnow() { Cloud.next = Date.now() + Cloud.EVERY; await Cloud.sync(); if (!Cloud.failed && !Cloud.options) { toast('Your save is in Game Center.'); Cloud.kept = Date.now(); drawSheet(); } }, copycode() { const c = $('code'); c.select(); const done = () => toast('Copied! Keep it somewhere safe.'), old = () => { let ok = false; try { ok = document.execCommand('copy'); } catch {} ok ? done() : toast('Copying is not allowed here. Hold your finger on the code to copy it.', 4000); }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(c.value).then(done, old) : old(); },
  usecode() { const s = fromCode($('paste').value); if (!s) return toast('That is not a complete code.'); keepEarlier(); adopt(s); toast('Your game is restored!'); }, stop: () => endPlay(), home: goHome,
  food: () => !bowl && openSheet('feed'), fun: startPlay, love: () => run([walkTo(() => spot().front, 62), act(() => toast('Stroke Balou with your finger.')), wait(9)]),
  room() { if (S.fresh.length) { const i = ITEM[S.fresh.at(-1)]; S.fresh = []; if (GEAR.includes(i.slot)) return openSheet('look'); if (i.slot !== 'food') tab = i.slot; } openSheet('room'); }, book: () => openSheet('book'), trinkets() { Sound.tap(); openSheet('trinkets'); },
  gear() { openSheet('look'); }, trade() { offer = []; openSheet('trade'); },
  dotrade() { if (offer.length < 3) return; const r = ITEM[offer[0]].r + 1; offer.forEach(takeOne); offer = []; traded = pickItem(r, S); justMade = addPiece(traded); addXp(3); Sound.good(); save(); openSheet('traded'); },
  town() { closeSheet(); talk = []; if (bowl) return; settle(); S.view = 'town'; ui(); save(); },
  fly() { closeSheet(); Fly.start(placeId, placeId === S.hot || windy(), S.open); if (S.view !== 'fly') fill('fun', 6); S.view = 'fly'; talk = []; $('toast').classList.remove('show'); dock(); hud(); measure(); Fly.start(placeId, placeId === S.hot || windy(), S.open); ui(); save(); },
  pause() { if (S.view !== 'fly' || sheet || Fly.s.over) return; Sound.tap(); openSheet('paused', true); }, goon() { Sound.tap(); closeSheet(); Fly.resume(); },
  stopfly() { const w = Fly.s; if (!w.on) return DO.town(); closeSheet(); w.over = true; Fly.onEvent('over'); },
  unwrap() { const got = Wishes.open(); if (!got) return; if (got.id) { S.news = { k: 'loot', x: got.id }; newsAt = clock + 1; } Sound.good(); save(); ui(); openSheet('unwrapped'); },
  myranks() { Ranks.tab = 'mine'; Sound.tap(); openSheet('ranks', S.view === 'fly'); }, ranksagain() { Ranks.state = ''; Sound.tap(); drawSheet(); },
  unlock, collect: collectSleep, bed: () => openSheet('sleep'), cave: goCave, stall: () => openSheet('stall'), redo: redoOrders, dive() { if (!S.trip) return openSheet('dive'); closeSheet(); goCave(); }, startrun: startRun,
  shallower() { S.depth = Math.max(0, pickedDepth() - 1); Sound.tap(); drawSheet(); }, deeper() { S.depth = Math.min(S.bosses, DEPTH.max, pickedDepth() + 1); Sound.tap(); drawSheet(); },
  kitchen() { if (S.view === 'fly') { S.view = 'town'; ui(); } openSheet('kitchen'); }, tradeup() { Sound.tap(); openSheet('tradeup'); },
  shop() { if (S.view === 'fly') { S.view = 'town'; ui(); } openSheet('store'); },
};
const IN_HOME = ['food', 'fun', 'love'];
$('stage').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || !booted) return; const d = b.dataset; Music.wake(); if (b.closest('#below')) return; Sound.wake();
  if (b.id === 'close') { return closeSheet(); }
  if (b.id === 'who') { if (S.view === 'fly') return; return sheet === 'advisor' ? leaveAdvisor() : openSheet('advisor'); }
  if (b.id === 'say') { if (talk.length) return nextLine(); Sound.tap(); autoTip(true); return; }
  if (d.do !== 'care' && careOpen()) openCare(false);
  if (d.do) { if ([...IN_HOME, 'town', 'cave'].includes(d.do)) getUp(); if (IN_HOME.includes(d.do) && S.view === 'home') { if (bowl) return toast('Balou is having dinner.'); } if (d.do.startsWith('notice-')) { Sound.tap(); return Notice.tap(d.do.slice(7)); } if (d.do.startsWith('ranks-')) { Ranks.tab = d.do.slice(6); Sound.tap(); if (Ranks.state !== 'busy') Ranks.state = ''; return drawSheet(); } if (d.do === 'open-flown') { Sound.tap(); return openSheet('flown', true); } if (d.do.startsWith('open-')) { Sound.tap(); return openSheet(d.do.slice(5)); } return DO[d.do]?.(); }
  if (d.wish) { Sound.tap(); closeSheet(); if (d.wish.startsWith('do-')) { if (bowl || cat.busy || S.view !== 'home') return; Wishes.count(d.wish); return trick(d.wish.slice(3)); } if (IN_HOME.includes(d.wish)) { if (bowl) return toast('Balou is having dinner.'); getUp(); } if (['town', 'cave'].includes(d.wish)) getUp(); return DO[d.wish](); }
  if (d.cloud) { Sound.good(); closeSheet(); return Cloud.take(d.cloud === 'here' ? -1 : +d.cloud); }
  if (d.place) { Sound.tap(); if (d.place === 'home') return goHome(); placeId = d.place; return openSheet('place'); }
  if (d.advisor) { S.advisor = d.advisor; tipKey = ''; leaveAdvisor(); return save(); }
  if (d.feed) return feed(d.feed);
  if (d.tab) { const x = b.parentElement.scrollLeft; tab = d.tab; drawSheet(); const n = $('body').querySelector('.tabs'); n.scrollLeft = x; const q = n.querySelector('[aria-pressed=true]'); q.scrollIntoView({ block: 'nearest', inline: 'nearest' }); q.focus({ preventScroll: true }); return Sound.tap(); }
  if (d.offer) { if (offer.length < 3) offer.push(d.offer); Sound.tap(); return drawSheet(); }
  if (d.unoffer) { offer.splice(d.unoffer, 1); Sound.tap(); return drawSheet(); }
  if (d.gift) return openGift(d.gift); if (d.costume) return putCostume(+d.costume); if (d.arm) return pickArm(d.arm); if (d.armkind) { armKind = d.armkind; Sound.tap(); return drawSheet(); }
  if ('put' in d) { if (GEAR.includes(d.slot) && S.decor[d.slot] !== d.put) Wishes.count('dress'); S.decor[d.slot] = d.put; wear(); if (!toldLook) { toldLook = true; toast('Looks good! All his bonuses stay on.'); } Sound.tap(); hud(); drawSheet(); return save(); }
  if (d.cook) return cook(d.cook);
  if (d.trade) return tradeUp(+d.trade);
  if (d.boost) return buyBoost(d.boost);
  if (d.lunch) { const i = S.lunch.indexOf(d.lunch); if (d.out) S.lunch.splice(i, 1); else S.lunch.push(d.lunch); Sound.tap(); drawSheet(); return save(); }
  if (d.pick) { const was = aisleOf(picked), to = aisleOf(d.pick); picked = lastPick[to] = d.pick; Sound.tap(); drawSheet(); if (to !== was) $('body').querySelector('.shelves').scrollTop = 0; return $('body').querySelector(`${to === was ? '.ware' : '.aisles '}[data-pick=${picked}]`).focus({ preventScroll: true }); }
  if (d.up) return upgrade(d.up);
  if (d.times) { times = +d.times; Sound.tap(); return drawSheet(); }
});
function leaveAdvisor() { closeSheet(); autoTip(true); }

let last = null; const scene = $('scene'), point = e => { const r = scene.getBoundingClientRect(); return [(e.clientX - r.left) / V.css, (e.clientY - r.top) / V.css]; };
const moveToy = p => { play.hx = clamp(p[0], 12, V.w - 12); play.hy = clamp(p[1], V.top + 20, V.bot - 14); };
scene.addEventListener('pointerdown', e => {
  if (!booted) return; Sound.wake(); Music.wake(); const p = point(e);
  if (S.view === 'fly') return sheet ? undefined : Fly.tap();
  if (careOpen()) return openCare(false);
  if (sheet && !$('stage').classList.contains('must')) return closeSheet();
  if (S.view === 'home' && guest?.kind === 'boss' && guest.in > .4 && !play && p[0] > guest.x + 4 && p[1] > spot().y0 - 80 && p[1] < spot().y0 + 16) return greetBoss();
  if (S.view === 'home' && guest && guest.kind !== 'boss' && !play && !napping) { const [x, y] = guestAt(); if (Math.abs(p[0] - x) < 28 && p[1] < y + 6 && p[1] > y - 60 && Math.hypot(p[0] - cat.x, p[1] - cat.y + 25) > 30) return guest.kind === 'cat' ? greetCat() : greet(); }
  if (S.view !== 'home') return; scene.setPointerCapture(e.pointerId); last = p;
  if (play) { play.held = true; moveToy(p); } else if (onBed(p) && (napping || cat.pose === 'walk' || Math.abs(p[0] - cat.x) > 20 || p[1] < cat.y - 52)) { last = null; Sound.tap(); openSheet('sleep'); } else if (!pet(p, 12)) poke(p);
});
scene.addEventListener('pointermove', e => { if (!last) return; const p = point(e); if (play) moveToy(p); else if (S.view === 'home') pet(p, Math.hypot(p[0] - last[0], p[1] - last[1])); last = p; });
for (const n of ['pointerup', 'pointercancel']) scene.addEventListener(n, () => { last = null; if (play) play.held = false; });
$('sheet').addEventListener('input', e => { if (e.target.id === 'volume') { S.volume = e.target.value / 100; applySettings(); } });
$('sheet').addEventListener('change', e => { if (e.target.id === 'volume') { Sound.meow(); save(); } if (e.target.id === 'bday-m') { const d = $('bday-d'), n = DAYS[e.target.value - 1], old = +d.value; d.innerHTML = Array.from({ length: n }, (_, i) => `<option>${i + 1}</option>`).join(''); d.value = Math.min(old, n); } });
addEventListener('keydown', e => {
  if (e.key === 'Escape') openCare(false);
  if (e.key === 'Escape' && sheet && !$('stage').classList.contains('must')) closeSheet();
  if ((e.key === 'Escape' || e.key === 'p') && !e.repeat && S?.view === 'fly') return sheet === 'paused' ? DO.goon() : DO.pause();
  if ((e.key === ' ' || e.key === 'ArrowUp') && S?.view === 'fly' && !sheet) { e.preventDefault(); if (!e.repeat) Fly.tap(); }
});

// He flies into the next place.
function arrive(p) { Sound.good(); toast(isOpen(p) ? `${PLACES[p].name}! Now he finds ${INGREDIENT[p][1]}.` : `${PLACES[p].name}! Not open yet, so he still finds ${INGREDIENT[Fly.yields(p)][1]}.`, 2600); Music.play(p); }
Fly.onEvent = (k, v) => {
  const w = Fly.s; if (k === 'place') arrive(v);
  if (k === 'flap') Sound.flap(); if (k === 'food') Sound.munch(); if (k === 'gate') { Sound.tap(); if (w.n % FLY.step === 0) { toast(w.n === SKY.goal && !Ranks.week().paid ? `${w.n} gates! The flying fish are yours!` : `${w.n} gates! Every find now counts ${Fly.worth()} times.`, 1500); Sound.good(); } } if (k === 'bump') { Sound.hurt(); Sound.meow(); }
  if (k !== 'over') return k !== 'flap' && hud();
  S.flights++; w.nr = Ranks.add(w.n, w.place, Fly.over()); w.sky = Ranks.goal(); if (w.sky) Sound.good(); w.record = w.n > (S.best[w.place] || 0); if (w.record) S.best[w.place] = w.n; addXp(1 + Math.floor(w.n / 5));
  for (const p in w.bag) S.ing[p] = (S.ing[p] || 0) + w.bag[p];
  const others = ORDER.slice(0, S.open).filter(p => p !== S.hot); if (S.flights % 5 === 0 && others.length) S.hot = pickOne(others);
  if (w.record && w.n >= 10) S.news = { k: 'record', n: w.n }; else if (w.n < 3 && S.flights > 1) S.news = { k: 'bump' };
  const was = S.wish.l.filter(x => x.ok).length; Wishes.count('flights'); Wishes.most('gates', w.n); Wishes.count('found', Object.values(w.bag).reduce((a, b) => a + b, 0)); Wishes.count('at-' + w.place); w.wish = S.wish.l.filter(x => x.ok).length > was;
  save(); openSheet('flown', true); $('stage').classList.remove('fly'); tipKey = ''; autoTip(true); measure();
};

// Balou in a costume, for the list. He keeps on what he wears now.
const costumePic = c => { const old = { ...WORN }; Object.assign(WORN, { cape: c.hat[0], wear: c.wear[0], weapon: '', collar: '', boots: '' }); try { return catSprite('balou', 'sit', 'open', 0); } finally { Object.assign(WORN, old); } };
function putCostume(l) {
  const c = COSTUMES.find(x => x.level === l); if (level().l < l) return toast(`${c.name}: yours at level ${l}.`); const off = inCostume(c);
  Object.assign(S.decor, { cape: off ? '' : c.hat[0], wear: off ? '' : c.wear[0] }); wear(); Sound.tap(); if (!off) toast(`Balou the ${c.name.toLowerCase()}!`, 1800); hud(); drawSheet(); save();
}
const wear = () => { GEAR.forEach(k => { WORN[k] = S.decor[k]; }); arm(); };

/* ================= the main loop ================= */
// The framed picture of his room in his own menu. It follows the kind of thing that is being changed.
let peekAt = 0;
function drawPeek() {
  const c = $('peek'); if (!c || !c.clientWidth || clock < peekAt && c.dataset.on) return; peekAt = clock + .08; c.dataset.on = 1;
  const w = Math.min(V.w, Math.round(c.clientWidth / V.css)), h = Math.round(c.clientHeight / V.css), f = floorY(), low = ['rug', 'toy'].includes(tab), y = low ? V.bot - h + 2 : S.decor.art === 'lights' && tab === 'art' ? V.top - 3 : f + 27 - h;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const old = V.g, g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, Math.round((w - V.w) / 2), -y); V.g = g; if (!room.toy) room.toy = toyHome();
  try { drawHome(S.decor, clock); } finally { V.g = old; }
}
let prev = 0, tick = 0, popAt = 0;
function idle() {
  if (idleAt > clock + 60) idleAt = clock + rand(3, 7); if (clock < idleAt || last) return; idleAt = clock + rand(4, 8); if (guest && Math.random() < .4) return;
  if (room.pot === 'shelf' && Math.random() < POT_CHANCE) return trick('pot');
  if (Math.random() < .25) { const s = spot(), to = [rand(34, V.w - 34), rand(s.y0, s.y1)]; return run([walkTo(to, 30)], false); }
  trick(pickOne(Object.keys(TRICKS).filter(k => !recent.includes(k) && (!canDo[k] || canDo[k]()))));
}
function homeFrame(dt) {
  if (cat.job) { if (cat.job[0]?.(dt)) cat.job?.shift(); if (cat.job && !cat.job.length) { cat.job = null; cat.busy = false; } } else if (napping) { if (!napNow()) getUp(); else { [cat.x, cat.y] = spot().bed; cat.y -= lie(S.decor.bed)[0]; cat.pose = 'sleep'; } } else if (!sheet && !play && !bowl && napNow()) goNap(); else if (!sheet) idle();
  roomFrame(dt); drawHome(S.decor, clock); if (S.news && !sheet && !play && !bowl && !napping && !talk.length && clock > newsAt) tellNews(); if (guest?.kind === 'boss') bossFrame(dt); else if (guest) { const [x, y] = guestAt(), g = friendSprite(guest.id, Math.floor(clock * 2) % 2); shadow(x, y - 1, g.width / 3); stand(g, x, y + 2); }
  const flip = cat.dir < 0 && !['sit', 'sleep', 'lick', 'back', 'roll'].includes(cat.pose), blink = clock % 4.3 < .13, eyes = cat.eyes ? cat.eyes : clock < happyUntil ? 'happy' : blink ? 'shut' : 'open';
  const f = cat.pose === 'walk' ? Math.floor(clock * 8) % 4 : cat.pose === 'eat' ? Math.floor(clock * 6) % 2 : cat.pose === 'sleep' ? Math.floor(clock) % 2 : cat.pose === 'sit' ? Math.floor(clock * 2.5) % 4 : cat.pose === 'back' ? Math.floor(clock * 1.5) % 2 : ['lick', 'bat', 'roll'].includes(cat.pose) ? Math.floor(clock * 4) % 2 : Math.floor(clock * 8) % 2;
  if (cat.pose !== 'none') { if (cat.pose !== 'sleep' && !cat.on) shadow(cat.x, cat.y - 1, 15); stand(balouSprite(cat.pose, eyes, f), cat.x, cat.y + 1 - cat.hop + (cat.on === 'bed' ? room.dip : 0), flip); }
  if (room.loot && (room.loot.held ? cat.pose === 'walk' : 1)) { const q = room.loot, s = lootPic(q.id); if (q.held) stand(s, cat.x + cat.dir * 23, cat.y - 13); else { shadow(q.x, q.y, 9); stand(s, q.x, q.y); } }
  if (napping && !cat.job || cat.on === 'bed' || cat.on === 'air' && cat.trick === 'bed' && cat.y < spot().bed[1] + 4) drawBedFront(S.decor.bed); if (room.pot === 'falling') stand(shelfPot(), ...room.mess); drawBowl(bowl); drawBits(dt); drawPet();
  if (play) { const s = stickToy(S.decor.toy), y = play.y + Math.sin(clock * 6) * 2; const tx = play.hx + 26, ty = play.hy - 62, y0 = y - s.height / 2;
    for (let i = 0; i <= 40; i++) { const u = i / 40; box(play.x + (tx - play.x) * u, y0 + (ty - y0) * u + Math.sin(u * Math.PI) * 9, 1, 2, '#dfe3ea'); }
    for (let i = -2; i < 46; i++) { box(tx + i * .8 - 1, ty + i * 1.5 - 1, 5, 4, INK); } for (let i = 0; i < 44; i++) box(tx + i * .8, ty + i * 1.5, 3, 2, ['#ffb3d1', '#ffe28a', '#a8e6a3', '#9fd3f5'][Math.floor(i / 11)]);
    put(s, play.x - s.width / 2, y - s.height / 2); }
  if (napping && clock > popAt) { popAt = clock + 1.8; popUp('sleep', cat.x + 12, cat.y - 34); }
  for (const p of pops) { p.t += dt; stand(icon(p.id), p.x + Math.round(Math.sin(p.t * 5) * 2), p.y - p.t * 22); } pops = pops.filter(p => p.t < 1.3);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; clock += dt; tick += dt; if (!V.g) return; if (Title.on) return Title.draw(clock);
  if (talk.length && clock > talkT) nextLine();
  if (S.view === 'home' && !napping && !sheet && !play && !bowl && cat.trick !== 'pot' && clock > chatAt) { chatAt = clock + rand(45, 80); chat('home'); }
  if (S.view === 'home') homeFrame(dt); else if (S.view === 'town') { drawTown(clock, S.hot, S.open); const [x, y] = placeXY('home'); shadow(x + 27, y + 25, 13); stand(catSprite('balou', 'sit', clock % 4.3 < .13 ? 'shut' : 'open', Math.floor(clock * 2.5) % 4), x + 27, y + 27); }
  else if (S.view === 'camp') drawCamp(clock, Object.keys(S.boost).length); else if (S.view === 'fly') { if (!sheet) Fly.update(dt); Fly.draw(clock); } else if (S.view === 'dungeon') Below.frame(dt);
  if (sheet === 'room') drawPeek();
  if (tick > 1) { tick = 0; passTime(); if (sheet === 'stall') redoClock(); if (S.view === 'home') { Wishes.today(); if (sheet === 'sleep' && SHEETS.sleep().join() !== sleepShown) drawSheet(); hud(); if (!play && !sheet) autoTip(); } if (S.view !== 'fly') save(); }
}
// The title screen, on every start of the game. then() runs after the tap.
function showTitle(then) {
  const b = $('title'); Title.on = true; b.hidden = false; $('stage').classList.add('title'); b.focus({ preventScroll: true });
  b.onclick = () => { Title.on = false; b.hidden = true; b.onclick = null; $('stage').classList.remove('title'); Sound.meow(); chatAt = clock + rand(10, 20); ui(); Below.resize(); then(); };
}
function start(kept) {
  if (booted) return; let raw = kept?.needs ? kept : null; if (!raw) { let local = null; try { local = localStorage.getItem(KEY); } catch {} raw = Keep.best(local); }
  S = load(raw); if (!kept?.needs) S.view = 'home';   // after the title screen you are always in his room; a run below waits for him
  Wishes.G = { get S() { return S; }, bar, changed: () => { if (booted && S.view === 'home' && !play) { dock(); hud(); } }, canUp: () => Object.keys(PATH).some(k => S.lv[k] < topLevel(k) && !lacks(k) && levelCost(S.lv[k]) <= S.fish) };
  const away = raw ? (Date.now() - S.at) / HOUR : 0; passTime(); applySettings(); wear(); booted = true; if (away > 20 && !S.news && !S.trip) S.news = { k: 'away' }; newsAt = 6; if (S.view === 'home') invite(); ui(); const s = spot(); cat.x = s.c; cat.y = s.y1;
  trinketSave = () => S; Below.init({ tune, get S() { return S; }, save, toast, ic, undoRun, fill, addXp, putAway, gearOf, dungeonBonus, pickedDepth, findBox, findBoxes, itemPic, measure, speaker: () => S.advisor === 'both' ? S.turn : S.advisor, nextSpeaker() { if (S.advisor === 'both') S.turn = S.turn === 'mickey' ? 'felix' : 'mickey'; }, leave() { if (S.due && !S.trip) { S.orders = newOrders(S.open, Object.keys(S.orders)); S.due = 0; save(); } Below.hide(); toCamp(); } });
  if (S.trip && kept?.needs) goBelow(); if (S.left) { putAway(S.left); delete S.left; }
  const d = new Date(), today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hello = () => { if (!raw) toast('This is Balou! Stroke him with your finger to say hello.', 5000); else if (S.gift !== today) { S.fish += 25; toast(`${Year.wish()}Balou missed you and saved you 25 gold coins!`, 4000); } else if (away > 1) toast('Welcome back! Balou is happy to see you.'); if (raw && S.trip) setTimeout(() => { if (S.trip && S.view === 'home') toast('Your run in Nine Lives Below is waiting. Tap 9 Lives to go on.', 5000); }, S.gift !== today ? 4200 : away > 1 ? 3000 : 300); S.gift = today; save(); };
  if (kept?.needs) hello(); else showTitle(hello);
  Notice.init({ get S() { return S; }, save, later, known: () => level().l > 1, go: goNotice, ask: () => openSheet('ask'), free: () => !Title.on && !travelling && !play && !bowl && !sheet && ['home', 'town', 'camp'].includes(S.view),
    redraw: () => { if (sheet === 'notify') drawSheet(); }, done: ok => { if (sheet === 'ask') closeSheet(); toast(ok ? 'Balou will let you know!' : 'That is fine. You can change it in the menu.', 3000); } });
  Feats.G = { get S() { return S; }, bar, toast, hud, free: () => !Title.on && !travelling && S.view !== 'fly' && !$('toast').classList.contains('show') };
  Ranks.G = { get S() { return S; }, save, bar, prize: () => { Sound.good(); hud(); openSheet('prize'); }, free: () => !Title.on && !travelling && !play && !bowl && !sheet && ['home', 'town', 'camp'].includes(S.view), redraw: () => { if (sheet === 'ranks') drawSheet(); } };
  Cloud.init({ get S() { return S; }, save, free: () => !Title.on && !travelling && !play && !bowl && !sheet && ['home', 'town', 'camp'].includes(S.view), redraw: () => { if (sheet === 'center' && !$('body').querySelector('.move[open]')) drawSheet(); },
    ask: () => openSheet('which', true), aside: keepEarlier, adopt: (raw, lose) => { if (lose) keepEarlier(); adopt(raw); toast('Balou goes on with your game from Game Center.', 3500); } });
  save(); requestAnimationFrame(frame);
  document.fonts?.ready.then(() => { measure(); marks(); Below.resize(); }); addEventListener('resize', () => { measure(); marks(); Below.resize(); });
}
document.addEventListener('visibilitychange', () => { if (booted && document.hidden) { if (Fly.s?.on) DO.pause(); passTime(); save(); } });
// The numbers at the top are drawn again at every gate, and a click that is halfway would get lost. So pause works as soon as it is touched.
$('hud').addEventListener('pointerdown', e => { if (e.target.closest('.pause')) { e.preventDefault(); DO.pause(); } });
const hot = window.claude?.hot; hot?.snapshot?.(() => S); if (hot?.ready) hot.ready(start); else if (window.Capacitor) Keep.open(KEY).then(() => start()); else start(hot?.data);
}
