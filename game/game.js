// Ties everything together: the save, Balou at home, the menus, and what you tap.
{
const $ = id => document.getElementById(id);
const KEY = 'balou.save', HOUR = 36e5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
const NEEDS = [['food', 'Feed', '#e4574c'], ['fun', 'Play', '#9b59c4'], ['love', 'Cuddle', '#ec4f73'], ['rest', 'Sleep', '#5b70d6']];
const FREE = ITEMS.filter(i => i.r < 0).map(i => i.id);

/* ================= the save ================= */
const fresh = () => ({ at: Date.now(), fish: 20, xp: 0, needs: { food: 45, fun: 50, love: 45, rest: 90 }, sleeping: false, sound: true, advisor: 'both', turn: 'felix',
  have: Object.fromEntries(FREE.map(i => [i, 1])), pieces: {}, seen: {}, sets: [], fresh: [], decor: { wall: 'teal', rug: 'oval', bed: 'cushion', corner: '', plant: '', art: '', toy: 'dragonfly', collar: '', cape: '', boots: '' },
  friends: {}, gift: '', hot: 'garden', best: {}, bosses: 0, view: 'home', walk: null, trip: null });
function load(raw) {
  const s = fresh(); if (!raw || typeof raw !== 'object') return s;
  const num = v => Number.isFinite(v) && v >= 0;
  for (const k of ['at', 'fish', 'xp', 'bosses']) if (num(raw[k])) s[k] = raw[k];
  for (const k of ['sleeping', 'sound']) if (typeof raw[k] === 'boolean') s[k] = raw[k];
  if (typeof raw.gift === 'string') s.gift = raw.gift;
  if (raw.advisor in ADVISORS) s.advisor = raw.advisor;
  if (PLACES[raw.hot]?.search) s.hot = raw.hot;
  for (const k in s.needs) if (num(raw.needs?.[k])) s.needs[k] = Math.min(100, raw.needs[k]);
  for (const i of FINDS) { if (raw.seen?.[i.id]) s.seen[i.id] = 1; if (raw.have?.[i.id] > 0) s.have[i.id] = raw.have[i.id]; if (raw.pieces?.[i.id] > 0) s.pieces[i.id] = raw.pieces[i.id]; }
  for (const i of ITEMS) if (i.friend && raw.have?.[i.id]) s.have[i.id] = 1;
  for (const id in FRIENDS) { const f = raw.friends?.[id]; if (num(f?.p) && num(f?.met)) s.friends[id] = { p: f.p, met: f.met }; }
  for (const k in s.decor) { const v = raw.decor?.[k]; if (v === '' && CAN_BE_EMPTY.includes(k) || ITEM[v]?.slot === k && s.have[v]) s.decor[k] = v; }
  if (Array.isArray(raw.sets)) s.sets = raw.sets.filter(x => SLOTS.some(y => y[0] === x));
  if (Array.isArray(raw.fresh)) s.fresh = raw.fresh.filter(x => ITEM[x]);
  for (const p in PLACES) if (num(raw.best?.[p])) s.best[p] = raw.best[p];
  if (raw.walk && Array.isArray(raw.walk.bag)) s.walk = { place: PLACES[raw.walk.place]?.search ? raw.walk.place : 'garden', bag: raw.walk.bag.filter(x => ITEM[x]), fish: raw.walk.fish || 0, m: raw.walk.m || 0 };
  if (raw.trip?.v === 3 && Array.isArray(raw.trip.map)) s.trip = raw.trip;
  s.view = s.trip ? 'dungeon' : raw.view === 'town' || s.walk ? 'town' : 'home'; return s;
}
let S, booted = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }

// Applies the time since the last call, so Balou also lives on while the game is closed.
function passTime() {
  const now = Date.now(), h = Math.max(0, now - S.at) / HOUR; S.at = now;
  for (const k in DECAY) if (!(S.sleeping && k === 'rest')) S.needs[k] = Math.max(Math.min(S.needs[k], FLOOR), S.needs[k] - DECAY[k] * h * (S.sleeping ? .5 : 1));
  if (S.sleeping) S.needs.rest = Math.min(100, S.needs.rest + h * 3600 * .9);   // under two minutes for a full nap
}
const fill = (k, n) => { S.needs[k] = clamp(S.needs[k] + n, 0, 100); };
const level = () => { let l = 1, x = S.xp, n = 30; while (x >= n) { x -= n; l++; n += 15; } return { l, x, n }; };
function addXp(n) { const a = level().l; S.xp += n; const b = level().l; if (b > a) { S.fish += 10; Sound.good(); toast(`Friend level ${b}! You get 10 fish, and Balou gets braver.`); } }

// Puts one piece in the house. Returns true when it completes the item.
const need = id => RARITY[ITEM[id].r]?.pieces || 1;
const done = id => ITEM[id].slot !== 'food' && !!S.have[id];
function addPiece(id) {
  const i = ITEM[id]; S.pieces[id] = (S.pieces[id] || 0) + 1;
  if (S.pieces[id] < need(id) || done(id) && i.r > 0) return false;   // pieces of finished items stay loose, to trade up
  delete S.pieces[id]; S.seen[id] = 1; if (!S.have[id] && i.slot !== 'food') S.fresh.push(id); S.have[id] = (S.have[id] || 0) + 1;
  if (!S.sets.includes(i.slot) && FINDS.filter(f => f.slot === i.slot && f.r <= TRADE_UP_TO).every(f => S.seen[f.id])) { S.sets.push(i.slot); S.fish += 60; setTimeout(() => toast(`Scrapbook page full: ${SLOTS.find(s => s[0] === i.slot)[1]}! You get 60 fish.`, 4000), 4300); }
  return true;
}
function putAway(bag) { const made = [...new Set(bag.filter(addPiece))].filter(i => ITEM[i].r > 0); if (made.length) { Sound.good(); toast(`Completed: ${made.map(i => ITEM[i].name).join(', ')}!`, 4000); } }
// What can be traded: loose pieces, spare food, and extra copies. A finished item is never touched.
const loose = id => (S.pieces[id] || 0) + Math.max(0, (S.have[id] || 0) - (ITEM[id].slot === 'food' ? 0 : 1));
const spare = id => loose(id) - offer.filter(x => x === id).length;
const takeOne = id => { if (S.pieces[id]) { if (!--S.pieces[id]) delete S.pieces[id]; } else S.have[id]--; };
let offer = [];
function dungeonBonus() {
  const b = {}; for (const k in S.decor) addBonus(b, BONUS[S.decor[k]] || {});
  addBonus(b, { hp: (S.needs.food >= 60 ? 5 : 0) + (S.needs.love >= 60 ? 5 : 0) + (S.needs.fun >= 60 ? 5 : 0) + level().l - 1 }); return b;
}

/* ================= small helpers for the screen ================= */
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
let toastT; function toast(t, ms = 2600) { $('toast').textContent = t; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms); }
const ic = id => pic(icon(id));
const chip = (id, v, more = '') => `<span class="chip" ${more}>${ic(id)}${v}</span>`;
const bar = (v, max, text, c) => `<span class="bar" ${c ? `style="--c:${c}"` : ''}><i style="width:${clamp(v / max * 100, 0, 100)}%"></i>${text ? `<span>${text}</span>` : ''}</span>`;
function itemPic(id) { return ITEM[id].slot === 'wall' ? `<div class="wall" style="background-image:url(${url(itemSprite(id))})"></div>` : pic(itemSprite(id)); }
const rar = r => r < 0 ? '' : `style="--rc:${RARITY[r].color};--rt:${RARITY[r].text}"`;
// A box for finds in a bag: how many pieces, and how far the item will be with them.
function findBox(id, extra = '', n = 1, added = false) {
  const i = ITEM[id], all = need(id); if (all === 1) return `<div class="box" ${rar(i.r)}><div class="im">${itemPic(id)}</div>${i.name}${n > 1 ? ` x${n}` : ''}<small>${RARITY[i.r].name}</small>${extra}</div>`;
  if (done(id) && !(added && traded && justMade)) return `<div class="box" ${rar(i.r)}><div class="im">${pic(piecePic(id))}</div>${i.name}<small>${RARITY[i.r].name}</small><span>${n} to trade</span></div>`;
  const have = added && justMade ? all : Math.min(all, (S.pieces[id] || 0) + (added ? 0 : n));
  return `<div class="box" ${rar(i.r)}><div class="im">${pic(pieceSprite(id, have))}</div>${i.name}<small>${RARITY[i.r].name}</small><span>${have === all ? 'Complete!' : `${have} of ${all} pieces`}</span>${extra}</div>`;
}
const findBoxes = bag => [...new Set(bag)].sort((a, b) => ITEM[b].r - ITEM[a].r).map(i => findBox(i, '', bag.filter(x => x === i).length)).join('');
// How an unfinished item looks in the room and the scrapbook.
const progress = i => `<span class="im">${need(i.id) > 1 ? pic(pieceSprite(i.id, Math.min(need(i.id), S.pieces[i.id] || 0))) : itemPic(i.id)}</span>`;
const countText = i => need(i.id) > 1 ? `<span>${S.pieces[i.id] || 0} of ${need(i.id)}</span>` : '';
const priceTag = n => `<span class="price">${ic('fish')}${n}</span>`;

/* ================= Mickey and Felix ================= */
let tipKey = '', tipText = '', tipWho = 'felix';
const speaker = () => S.advisor === 'both' ? S.turn : S.advisor;
function tip(key, b = '', again = false) {
  if (key + b === tipKey && !again) return; const lines = k => TIPS[key][k];
  if (S.advisor === 'both') S.turn = S.turn === 'mickey' ? 'felix' : 'mickey';
  tipKey = key + b; tipWho = speaker(); const options = lines(tipWho).filter(l => l.replace('{b}', b) !== tipText); tipText = pickOne(options.length ? options : lines(tipWho)).replace('{b}', b); drawTip();
}
const speech = (who, text) => { $('say').innerHTML = `${pic(FRIENDS[who] ? friendFace(who) : portrait(who))}<span><b>${FRIENDS[who]?.name || ADVISORS[who] || 'Balou'}:</b> ${text}</span>`; };
function drawTip() { if (!talk.length) speech(tipWho, tipText); }
// Banter plays line by line in the same bubble. Tapping it skips ahead.
let talk = [], talkT = 0, chatAt = 25;
function chat(when, x = '') {
  if (talk.length) return; const ok = BANTER[when].filter(l => S.advisor === 'both' || l.every(([w]) => w === 'balou' || w === S.advisor)); if (!ok.length) return;
  talk = pickOne(ok).map(([w, t]) => [w, t.replace('{x}', x)]); talkT = clock + 2.8; speech(...talk[0]);
}
function nextLine() { talk.shift(); talkT = clock + 2.8; if (talk.length) speech(...talk[0]); else drawTip(); }
const mark = () => `<span class="pickme">${pic(portrait(tipWho))}</span>`;
function autoTip(again) {
  const n = S.needs;
  if (S.view === 'walk') return tip(Walk.s.stop ? { fork: 'fork', sneak: 'sneak', friend: 'friend', chase: 'chase' }[Walk.s.stop.id] || 'game' : Walk.s.zoom > 0 ? 'zoom' : Walk.s.hearts === 1 ? 'walkHurt' : 'walk', '', again);
  if (S.view === 'town') return tip(n.rest < WALK.rest ? 'townTired' : 'town', '', again);
  if (S.view === 'dungeon') {
    const t = S.trip; if (t.phase === 'map') return t.hp < t.max * .35 ? tip('mapHurt', '', again) : t.bag.length > 1 ? tip('risk', t.bag.length, again) : tip('map', '', again);
    if (t.phase !== 'fight') return tip({ reward: 'card', end: t.data?.how === 'sleepy' ? 'lost' : 'won' }[t.phase] || t.phase, '', again);
    const f = t.fight, inc = Math.max(0, incoming(f) - f.block);
    if (t.row === 0 && f.turn === 1) return tip('tutorial', '', again);
    if (inc >= 9 || inc >= t.hp) return tip('block', inc, again);
    return tip(alive(f).some(e => e.hp <= 9) && f.foes.length > 1 ? 'finish' : 'attack', '', again);
  }
  if (S.sleeping) return tip('sleeping', '', again);
  const [k, v] = Object.entries(n).sort((a, b) => a[1] - b[1])[0];
  if (S.fresh.length) return tip('fresh', '', again);
  tip(v < 50 ? k === 'rest' ? 'tired' : k : 'ready', '', again);
}
// What the speaker would do. Felix likes adventure and big hits, Mickey likes safety and small decks.
const bold = () => tipWho === 'felix';
function bestCard(cards) { const v = c => { const k = cardOf(c), hit = (k.hit || 0) * (k.times || 1) * (k.all ? 1.4 : 1) / Math.max(1, k.cost), soft = ((k.block || 0) + (k.heal || 0) * 2) / Math.max(1, k.cost) + (k.draw || 0) * 3 + (k.dizzy || 0) * 3; return (bold() ? hit * 1.5 + (k.bold || 0) * 5 + soft * .4 : soft * 1.5 + hit * .4) + k.r * 2; }; return cards.reduce((a, c, i) => v(c) > v(cards[a]) ? i : a, 0); }
function bestNode(t, cols) { const low = t.hp < t.max * .45, w = low ? { rest: 9, event: 5, shop: 6, stash: 8, fight: 2, elite: 0, boss: 1 } : bold() ? { elite: 9, fight: 6, event: 5, stash: 8, shop: 3, rest: 1, boss: 9 } : { rest: 6, shop: 7, event: 8, stash: 9, fight: 4, elite: 1, boss: 9 }; return cols.reduce((a, c) => w[t.map[t.row + 1][c].type] > w[t.map[t.row + 1][a].type] ? c : a, cols[0]); }

/* ================= Balou at home ================= */
const cat = { x: 95, y: 300, dir: 1, pose: 'sit', job: null, busy: false, hop: 0 };
let clock = 0, idleAt = 3, happyUntil = 0, bowl = null, play = null, stroke = 0, pops = [];
const popUp = (id, x, y) => pops.push({ id, x, y, t: 0 });
// A job is a list of steps. Each step runs every frame and returns true once it is finished.
const run = (steps, busy = true) => { cat.job = steps; cat.busy = busy; cat.hop = 0; };
addEventListener('keyup', e => { if (e.key === ' ') Stops.up(); });
const walkTo = (at, speed = 48) => dt => {
  const [x, y] = typeof at === 'function' ? at() : at, dx = x - cat.x, dy = y - cat.y, d = Math.hypot(dx, dy), st = speed * dt;
  if (d <= st) { cat.x = x; cat.y = y; cat.pose = 'sit'; return true; }
  cat.x += dx / d * st; cat.y += dy / d * st; cat.pose = 'walk'; if (Math.abs(dx) > 1) cat.dir = Math.sign(dx);
};
const act = fn => () => { fn(); return true; };
const wait = (sec, each) => { let t = 0; return dt => { t += dt; each?.(t); return t >= sec; }; };
function goHome() { closeSheet(); S.view = 'home'; invite(); const s = spot(); Object.assign(cat, { x: s.c, y: s.y1, pose: 'sit', job: null, busy: false, hop: 0 }); ui(); save(); }

function feed(id) {
  if (bowl) return; const i = ITEM[id];
  if (S.needs.food > 93) { closeSheet(); Sound.meow(); return toast('Balou is full right now.'); }
  if (id !== 'kibble') { if (!S.have[id]) return; S.have[id]--; }
  const p = foodPower(i); bowl = id; closeSheet(); Sound.meow(); let bites = 0;
  run([walkTo(() => [spot().bowl[0] - 30, spot().bowl[1] + 1], 62), act(() => { cat.dir = 1; cat.pose = 'eat'; }), wait(2.8, t => { if (t > bites * .4) { bites++; Sound.munch(); } }),
    act(() => { bowl = null; fill('food', p.food); fill('love', p.love); addXp(5 + i.r * 2); happyUntil = clock + 2.5; cat.pose = 'sit'; popUp('love', cat.x, cat.y - 52); ui(); chat('eaten'); save(); }), wait(1.5)]);
}
function pet(p, dist) {
  if (cat.pose !== 'sit' || Math.abs(p[0] - cat.x) > 28 || p[1] > cat.y + 4 || p[1] < cat.y - 62) return false;
  happyUntil = clock + .9; idleAt = clock + 5; stroke += dist; if (stroke < 28) return true;
  stroke = 0; Sound.purr(); popUp('love', p[0] + rand(-8, 8), p[1] - 6); if (S.needs.love < 97) addXp(1); fill('love', 4); ui(); return true;
}
function startPlay() {
  if (S.needs.rest < 12) { Sound.meow(); return toast('Balou is too sleepy to play.'); }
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
      if (Math.hypot(p.x - p.aim[0], p.y - p.aim[1]) < 22) { p.caught++; fill('fun', 4 + ITEM[S.decor.toy].r); S.fish++; addXp(1); Sound.coin(); happyUntil = clock + .8; popUp('fish', cat.x, cat.y - 50); if (!p.held) { p.hx = p.x > V.w / 2 ? rand(28, 66) : rand(V.w - 66, V.w - 28); p.hy = rand(s.f - 10, s.y1 - 20); } }
      hud();
    }
  }
  if (p.phase === 'land' && p.t > .5) p.phase = 'chase';
}
function endPlay() { if (!play) return; const n = play.caught; play = null; Object.assign(cat, { job: null, busy: false, hop: 0, pose: 'sit' }); fill('rest', -4); toast(n ? `Balou caught it ${n} ${n === 1 ? 'time' : 'times'}!` : 'That was fun!'); ui(); save(); }
function toBed() {
  if (S.needs.rest > 96) { Sound.meow(); return toast('Balou is wide awake!'); }
  run([walkTo(() => spot().bed, 58), act(() => { S.sleeping = true; cat.pose = 'sleep'; Sound.purr(); ui(); save(); })]);
}
function wakeUp(t) { S.sleeping = false; Object.assign(cat, { job: null, busy: false, pose: 'sit' }); idleAt = clock + 2; Sound.meow(); toast(t); ui(); save(); }

/* ================= top and bottom of the screen ================= */
function hud() {
  if (S.view === 'dungeon') {
    const t = S.trip, hp = shown ? shown.hp : t.hp;
    $('hud').innerHTML = `<div class="me"><b style="font-size:23px">${t.row < 0 ? 'Nine Lives Below' : AREA_NAMES[areaOf(t.row)]}</b>${bar(hp, t.max, `${hp}/${t.max}`)}</div>${chip('fish', t.fish)}${chip('bag', t.bag.length)}<button class="chip" data-do="deck" aria-label="Your ${t.deck.length} cards">${ic('cards')}${t.deck.length}</button>`; return;
  }
  if (S.view === 'walk') { const w = Walk.s; $('hud').innerHTML = `<div class="me"><b id="metres">${Walk.metres()} m</b><span aria-label="${w.hearts} hearts" style="display:flex;--k:1.1;gap:1px;margin-top:4px">${Array.from({ length: Math.max(5, w.hearts) }, (_, i) => ic(i < w.hearts ? 'love' : 'lost')).join('')}</span>${bar(w.zoom > 0 ? 1 : w.streak, w.zoom > 0 ? 1 : WALK.zoom.streak, w.zoom > 0 ? 'ZOOMIES!' : 'Zoomies', '#8f45cf')}</div>${chip('fish', w.fish)}${chip('bag', w.bag.length)}`; return; }
  const l = level();
  $('hud').innerHTML = `<div class="me"><b>Balou</b>${bar(l.x, l.n, `Friend level ${l.l}`, '#d98a00')}</div><button class="chip" data-do="sound" aria-label="Sound ${S.sound ? 'on' : 'off'}">${ic(S.sound ? 'on' : 'off')}</button>${chip('fish', S.fish, 'aria-label="Fish"')}`;
  for (const [k] of NEEDS) { const b = $('n-' + k); if (b) { b.querySelector('i').style.width = S.needs[k] + '%'; b.classList.toggle('low', S.needs[k] < 30 && !S.sleeping); b.setAttribute('aria-label', `${b.innerText.trim()}, ${Math.round(S.needs[k])} percent`); } }
}
const walkHint = () => { const id = Walk.s?.stop?.id; return id === 'fork' ? 'Which way should Balou go? Tap a sign.' : id ? GAMES[id].hint : 'Tap things to search. Tap an empty spot to jump, swipe down to slide.'; };
function dock() {
  const d = $('dock');
  if (S.view === 'home') d.innerHTML = play ? '<button class="btn go wide" id="stop" data-do="stop">Stop playing</button>'
    : `<button class="btn go wide" data-do="town">Go outside</button><div class="needs">${NEEDS.map(([k, n, c]) => `<button id="n-${k}" data-do="${k}">${ic(k)}${bar(0, 100, '', c)}<span>${k === 'rest' && S.sleeping ? 'Wake' : n}</span></button>`).join('')}<button data-do="room">${ic('room')}<i></i><span>Room</span></button><button data-do="book">${ic('book')}<i></i><span>Finds</span></button></div>`;
  else if (S.view === 'town') d.innerHTML = `<div class="turn"><span class="energy" id="restnow" style="flex:1">Rest: ${Math.round(S.needs.rest)} of 100</span><button class="btn" data-do="home">Back home</button></div>`;
  else if (S.view === 'walk') d.innerHTML = `<div class="turn"><span id="hint">${walkHint()}</span><button class="btn" data-do="walkhome">Go home</button></div>`;
  else if (S.trip?.phase === 'fight') fightDock(); else d.innerHTML = '';
}
// Works out how many big pixels fit, and where the free space between the menus is.
function measure() {
  const st = $('stage').getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (!st.width) return;
  V.k = Math.max(1, Math.floor(st.width * dpr / 176)); V.css = V.k / dpr; const w = Math.ceil(st.width / V.css), h = Math.ceil(st.height / V.css), c = $('scene');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w * V.css + 'px'; c.style.height = h * V.css + 'px'; } V.w = w; V.h = h; V.g = c.getContext('2d'); V.g.imageSmoothingEnabled = false;
  const top = $('top').getBoundingClientRect().bottom - st.top; V.top = Math.round((top + 14) / V.css); $('stage').style.setProperty('--top', top + 22 + 'px');
  V.bot = Math.round(($('dock').innerHTML ? $('dock').getBoundingClientRect().top - st.top : st.height) / V.css);
}
function ui() { hud(); dock(); autoTip(); hud(); measure(); marks(); }

function marks() {
  const m = $('marks');
  if (S.view === 'town') m.innerHTML = Object.entries(PLACES).map(([id, p]) => { const [x, y] = placeXY(id); return `<button class="place ${id === S.hot ? 'hot' : ''}" data-place="${id}" style="left:${x * V.css}px;top:${y * V.css}px;height:${(V.bot - V.top) * V.css * .25}px"><span>${p.name}</span></button>`; }).join('');
  else if (S.view === 'dungeon' && S.trip.phase === 'fight') foeMarks();
  else if (S.view === 'walk' && Walk.s?.stop?.routes) m.innerHTML = `<div class="signs">${Walk.s.stop.routes.map((r, i) => { const who = ['mickey', 'felix'][i], says = S.advisor === 'both' || S.advisor === who; return `<button class="btn sign" data-route="${i}"><span><b>${r.name}</b><small>${r.text}</small></span>${says ? `<i aria-label="${ADVISORS[who]}'s pick">${pic(portrait(who))}</i>` : ''}</button>`; }).join('')}</div>`;
  else m.innerHTML = '';
}

/* ================= sheets ================= */
let sheet = null, tab = 'wall', opener = null;
function openSheet(kind, must = false) { if (!$('stage').classList.contains('open')) opener = document.activeElement; sheet = kind; $('sheet').inert = false; $('stage').classList.add('open'); $('stage').classList.toggle('must', must); drawSheet(); $('body').scrollTop = 0; }
function closeSheet() { if (!sheet) return; sheet = null; $('stage').classList.remove('open', 'must'); $('sheet').inert = true; if (opener?.isConnected) opener.focus({ preventScroll: true }); }
const SHEETS = {
  feed: () => ["What's for dinner?", `<div class="grid">${ITEMS.filter(i => i.slot === 'food' && (i.r < 0 || S.have[i.id])).map(i => `<button class="box" ${rar(i.r)} data-feed="${i.id}"><span class="im">${itemPic(i.id)}</span>${i.name}<small>${i.r < 0 ? 'Always there' : `You have ${S.have[i.id]}`}</small></button>`).join('')}</div><p>Balou finds tastier food outside.</p>`],
  room: () => [GEAR.includes(tab) ? "Balou's gear" : "Balou's room", `<div class="tabs">${SLOTS.filter(s => s[0] !== 'food').map(([id, n]) => `<button class="btn" data-tab="${id}" aria-pressed="${id === tab}">${n}</button>`).join('')}</div><div class="grid">${(CAN_BE_EMPTY.includes(tab) ? [`<button class="box" data-put="" aria-pressed="${!S.decor[tab]}"><span class="im"></span>Nothing</button>`] : []).concat(ITEMS.filter(i => i.slot === tab && (!i.friend || S.have[i.id])).map(i => {
    const own = S.have[i.id], price = i.r >= 0 && RARITY[i.r].price, what = `${i.name}${i.friend ? '<small>A gift</small>' : i.r >= 0 ? `<small>${RARITY[i.r].name}</small>` : ''}`;
    if (own) return `<button class="box" ${rar(i.r)} data-put="${i.id}" aria-pressed="${S.decor[tab] === i.id}"><span class="im">${itemPic(i.id)}</span>${what}${BONUS[i.id] ? `<span>${bonusText(BONUS[i.id])}</span>` : ''}</button>`;
    return price ? `<button class="box ${i.r ? '' : 'un'}" ${rar(i.r)} data-buy="${i.id}">${progress(i)}${what}${countText(i)}<span class="price">${i.r ? 'Piece' : ''}${ic('fish')}${price}</span></button>` : `<div class="box" ${rar(i.r)}>${progress(i)}${what}${countText(i)}</div>`;
  })).join('')}</div>`],
  book: () => { const n = FINDS.filter(i => S.seen[i.id]).length; return ['Scrapbook', `<p>${n} of ${FINDS.length} complete. Rare things come in pieces: 3 for rare, 5 for ultra rare, 8 for epic, 12 for legendary and 20 for godlike. A full page gives 60 fish, and godlike finds do not count for that.</p><div class="row" style="margin-bottom:14px"><button class="btn go" data-do="trade">Trade up pieces</button><button class="btn go" data-do="friends">Friends</button></div>${SLOTS.map(([id, name]) => { const l = FINDS.filter(i => i.slot === id); return `<p><b>${name}</b>, ${l.filter(i => S.seen[i.id]).length} of ${l.length}</p><div class="grid">${l.map(i => S.seen[i.id] ? `<div class="box" ${rar(i.r)}><span class="im">${itemPic(i.id)}</span>${i.name}<small>${RARITY[i.r].name}</small>${BONUS[i.id] ? `<span>${bonusText(BONUS[i.id])}</span>` : ''}</div>` : `<div class="box ${i.r ? '' : 'un'}" ${rar(i.r)}>${progress(i)}${S.pieces[i.id] ? i.name : '?'}<small>${RARITY[i.r].name}</small>${countText(i)}</div>`).join('')}</div>`; }).join('')}`]; },
  trade: () => {
    const r = offer.length ? ITEM[offer[0]].r : -1, list = FINDS.filter(i => i.r < TRADE_UP_TO && spare(i.id) > 0 && (r < 0 || i.r === r)).sort((a, b) => a.r - b.r);
    return ['Trade up', `<p>Give three pieces of one rarity and get one piece of the next. Common finds count as a piece. Godlike pieces can only be found.</p><div class="grid">${[0, 1, 2].map(n => offer[n] ? `<button class="box" ${rar(r)} data-unoffer="${n}"><span class="im">${ITEM[offer[n]].r ? pic(piecePic(offer[n])) : itemPic(offer[n])}</span>${ITEM[offer[n]].name}<small>Take back</small></button>` : '<div class="box"><span class="im" style="opacity:.4">?</span>Empty</div>').join('')}</div>
    <button class="btn go wide" data-do="dotrade" ${offer.length < 3 ? 'disabled' : ''}>${r < 0 ? 'Pick three' : `Trade for one ${RARITY[r + 1].name.toLowerCase()} piece`}</button><p style="margin-top:12px"><b>What you can trade</b></p>${list.length ? `<div class="grid">${list.map(i => `<button class="box" ${rar(i.r)} data-offer="${i.id}" ${offer.length > 2 ? 'disabled' : ''}><span class="im">${i.r ? pic(piecePic(i.id)) : itemPic(i.id)}</span>${i.name}<small>${RARITY[i.r].name}, ${spare(i.id)} ${i.r ? (spare(i.id) === 1 ? "piece" : "pieces") : "spare"}</small></button>`).join('')}</div>` : '<p>Nothing here yet. Loose pieces, spare food and extra copies can be traded.</p>'}`];
  },
  traded: () => [justMade ? 'Item complete!' : 'A new piece!', `<div class="grid">${findBox(traded, justMade && BONUS[traded] ? `<span>${bonusText(BONUS[traded])}</span>` : '', 1, true)}</div><button class="btn go wide" data-do="trade">Trade again</button>`],
  advisor: () => ['Who gives advice?', `<div class="grid">${[['mickey', 'Mickey', 'Wise, dry, cuddly'], ['felix', 'Felix', 'Bouncy and brave'], ['both', 'Both', 'They take turns']].map(([id, n, t]) => `<button class="box" data-advisor="${id}" aria-pressed="${S.advisor === id}"><span class="im">${id === 'both' ? `<span style="display:flex;--k:.9">${pic(portrait('mickey'))}${pic(portrait('felix'))}</span>` : pic(portrait(id))}</span>${n}<small>${t}</small></button>`).join('')}</div>`],
  place: () => { const p = PLACES[placeId]; return [p.name, `<p>${placeId === S.hot ? 'This is the lucky place right now! Rare finds are more likely. ' : ''}Balou walks by himself. Tap things to search them. Tap an empty spot to jump, and swipe down to slide under things. On a computer the arrow keys work too. He has ${WALK.hearts} hearts and keeps everything he finds. ${WALK.zoom.streak} good moves in a row without getting hurt give him the Zoomies!</p>${S.best[placeId] ? `<p>Best walk here: ${S.best[placeId]} m</p>` : ''}<button class="btn go wide" data-do="walk" ${S.needs.rest < WALK.rest ? 'disabled' : ''}>${S.needs.rest < WALK.rest ? `Too tired, needs ${WALK.rest} rest` : `Start walking (${WALK.rest} rest)`}</button>`]; },
  walkend: () => { const w = S.walk; return [`Balou walked ${w.m} m`, `<p>${w.record ? 'That is a new record here! ' : ''}He keeps it all: ${w.fish} fish${w.bag.length ? ' and these finds.' : '.'}</p><div class="grid">${findBoxes(w.bag)}</div><button class="btn go wide" data-do="walkdone">Nice!</button>`]; },
  cellar: () => { const b = dungeonBonus(), ok = S.needs.rest >= DUNGEON_REST; return ['Nine Lives Below', `<p>Play cat moves as cards and choose your route down to the boss. Between rooms you can go home with your loot, or risk it for better loot. If Balou runs out of courage, he loses everything he found on that run. Things at home are always safe.</p><p><b>Gear and home bonuses:</b> ${bonusText(b) || 'none yet. Feed and cuddle Balou, or put some finds to use.'}</p><button class="btn wide" data-do="gear" style="margin-bottom:12px">Change gear</button><button class="btn go wide" data-do="enter" ${ok ? '' : 'disabled'}>${ok ? `Go in (${DUNGEON_REST} rest)` : `Too tired, needs ${DUNGEON_REST} rest`}</button>`]; },
  deck: () => ['Your cards', `<div class="cards">${S.trip.deck.map(c => cardHtml(c)).join('')}</div>${S.trip.charms.length ? `<p><b>Lucky charms:</b> ${S.trip.charms.map(c => `${CHARMS[c].name} (${charmText(c)})`).join(', ')}</p>` : ''}<p><b>Purple</b> cards are Balou being devious, <b>green</b> ones playful and <b>pink</b> ones sweet.</p><p><b>Calm</b> lowers grump. <b>Fluff</b> stops hits until your next turn. <b>Charm</b>: takes 50% more. <b>Dizzy</b>: hits 25% softer. <b>Wet</b>: 25% less fluff. <b>Bold</b>: +1 on every hit.</p>`],
  map: () => mapSheet(),
  reward: () => { const d = S.trip.data, best = bestCard(d.cards); return [d.kind === 'boss' ? 'The boss is calm!' : 'All calm again!', `<p>You get ${d.fish} fish${d.finds.length ? d.finds.length > 1 ? ` and ${d.finds.length} pieces.` : ' and a find.' : '.'}${d.charms.length ? ` Lucky charm: ${CHARMS[d.charms[0]].name} (${charmText(d.charms[0])}).` : ''}</p>${d.finds.length ? `<div class="grid">${findBoxes(d.finds)}</div>` : ''}${d.kind === 'boss' ? '<button class="btn go wide" data-do="won">Go home as a hero</button>' : `<p><b>Learn a new move for this trip:</b></p><div class="cards">${d.cards.map((c, i) => cardHtml(c, `data-learn="${i}"`, i === best ? mark() : '')).join('')}</div><button class="btn wide" data-do="next">Learn nothing</button>`}`]; },
  rest: () => { const t = S.trip, n = Math.ceil(t.max * .35), low = t.hp < t.max * .5 || !bold() && t.hp < t.max * .7; return ['A sunny spot', `<button class="btn opt" data-do="nap"><span>Nap<small>Get ${Math.min(n, t.max - t.hp)} courage back (now ${t.hp}/${t.max})</small></span>${low ? mark() : ''}</button><button class="btn opt" data-do="train"><span>Practise<small>Make one card better for this trip</small></span>${low ? '' : mark()}</button>`]; },
  train: () => ['Practise which card?', `<div class="cards">${S.trip.deck.map((c, i) => c.up ? '' : cardHtml({ ...c, up: 1 }, `data-train="${i}"`)).join('')}</div><p>The cards show what they become.</p>`],
  forget: () => ['Forget which card?', `<div class="cards">${S.trip.deck.map((c, i) => cardHtml(c, `data-forget="${i}"`)).join('')}</div>`],
  stash: () => { const d = S.trip.data, best = d.charms.indexOf(d.charms.find(c => (bold() ? ['ribbon', 'tin', 'marble'] : ['scarf', 'stone', 'sock', 'bell', 'zip']).includes(c)) ?? d.charms[0]); return ['A hidden stash!', `<div class="grid">${findBox(d.find)}</div><p><b>Take one lucky charm:</b></p>${d.charms.map((c, i) => `<button class="btn opt" data-charm="${c}"><span>${CHARMS[c].name}<small>${charmText(c)}</small></span>${i === best ? mark() : ''}</button>`).join('')}`]; },
  shop: () => { const t = S.trip, d = t.data; return ['The stray trader', `<p>"Psst. Fish for goods?" You have ${t.fish} fish from this trip.</p><div class="cards">${d.cards.map((c, i) => c.sold ? '' : `<div class="shopcard">${cardHtml(c, `data-shop="${i}"`, '', c.price > t.fish)}${priceTag(c.price)}</div>`).join('')}</div>${d.find.sold ? '' : `<button class="btn opt" data-do="buyfind" ${d.find.price > t.fish ? 'disabled' : ''}><span>${ITEM[d.find.id].name}<small>${RARITY[ITEM[d.find.id].r].name} ${ITEM[d.find.id].r ? 'piece' : 'find'}</small></span>${priceTag(d.find.price)}</button>`}${d.forgot ? '' : `<button class="btn opt" data-do="forget" ${d.forget > t.fish ? 'disabled' : ''}><span>Forget a card<small>Take it out of your deck</small></span>${priceTag(d.forget)}</button>`}<button class="btn go wide" data-do="next">Move on</button>`]; },
  friends: () => ['Friends', `<p>Balou meets them on his walks, and one of them far below. Kind choices help the most. Good friends come to visit, and best friends give something special.</p>${Object.entries(FRIENDS).map(([id, f]) => { const m = S.friends[id], n = friendHearts(m?.p), g = ITEM[f.gift[1]]; return `<div class="btn opt friend ${m ? '' : 'un'}"><i>${pic(friendSprite(id))}</i><span>${m ? f.name : '?'}<small>${m ? f.about[0].toUpperCase() + f.about.slice(1) : f.below ? 'Somewhere in Nine Lives Below' : `Try the ${f.places.map(p => PLACES[p].name.toLowerCase()).join(', ')}`}</small>${m ? friendRow(n) : ''}${S.have[g.id] ? `<small>Gave you: ${g.name}. ${bonusText(BONUS[g.id])}</small>` : ''}</span></div>`; }).join('')}`],
  friend: () => meetSheet(),
  event: () => { if (S.trip.data.meet) return meetSheet(); const t = S.trip, e = EVENTS[t.data.id]; if (t.data.done) return [e.title, `<p>${t.data.done}</p>${t.data.find ? `<div class="grid">${findBox(t.data.find)}</div>` : ''}<button class="btn go wide" data-do="next">Move on</button>`]; return [e.title, `<p>${e.text}</p>${e.options.map((o, i) => `<button class="btn opt" data-event="${i}" ${o.fish < 0 && t.fish < -o.fish || o.hp < 0 && t.hp <= -o.hp ? 'disabled' : ''}><span>${o.label}<small>${o.note}</small></span>${i === (bold() ? 0 : 1) ? mark() : ''}</button>`).join('')}`]; },
  end: () => { const t = S.trip, d = t.data; return [{ boss: 'Balou did it!', home: 'Home with the loot', sleepy: 'Balou ran home, sleepy' }[d.how], `<p>${d.how === 'sleepy' ? d.lost.length || d.fishLost ? `The loot from this run is gone: ${d.lost.length} ${d.lost.length === 1 ? 'find' : 'finds'} and ${d.fishLost} fish. ` : 'He had not found anything yet. ' : ''}${t.fish || t.bag.length ? `He brings home ${t.fish} fish${t.bag.length ? ' and these finds.' : '.'}` : ''}</p><div class="grid">${findBoxes(t.bag)}</div><button class="btn go wide" data-do="tripdone">${d.how === 'sleepy' && !t.bag.length ? 'Back home' : 'Put it all away'}</button>`]; },
};
/* ================= meeting someone ================= */
const friendRow = n => `<span class="hearts" aria-label="${n} of ${GIFT_AT} hearts">${Array.from({ length: GIFT_AT }, (_, i) => ic(i < n ? 'love' : 'lost')).join('')}</span>`;
const meeting = () => S.view === 'dungeon' ? S.trip.data : Walk.s.stop;
const purse = () => S.view === 'dungeon' ? S.trip.fish : S.fish + Walk.s.fish;
// Who is around in this place today? Someone new comes first.
function pickFriend(place) {
  const l = Object.keys(FRIENDS).filter(id => FRIENDS[id].places?.includes(place)), fresh = l.filter(id => !S.friends[id]), any = Object.keys(S.friends).length;
  return any && Math.random() < .3 ? '' : pickOne(fresh.length && Math.random() < .7 ? fresh : l);
}
// Madame Plume's trade: one loose piece you do not need for one that you do, of the same rarity.
function swapPlan() {
  const list = FINDS.filter(i => S.pieces[i.id] && i.r > 0 && i.r <= TRADE_UP_TO), left = i => need(i.id) - S.pieces[i.id];
  for (const r of [4, 3, 2, 1]) {
    const here = list.filter(i => i.r === r), want = here.filter(i => !done(i.id)).sort((a, b) => left(a) - left(b))[0], give = here.filter(i => i !== want).sort((a, b) => done(b.id) - done(a.id) || left(b) - left(a))[0];
    if (want && give) return { give: give.id, want: want.id };
  } return null;
}
function meetSheet() {
  const m = meeting(), id = m.meet || m.who, f = FRIENDS[id], me = S.friends[id] || { p: 0, met: 0 }; m.story ??= me.met < f.stories.length ? me.met : f.stories.length + between(0, f.later.length - 1);
  const s = [...f.stories, ...f.later][m.story], top = `<div class="meet ${f.below ? 'dark' : ''}">${pic(catSprite('balou', 'sit', m.done ? 'happy' : 'open'))}${pic(friendSprite(id))}</div>`, plan = swapPlan();
  if (m.done) return [f.name, `${top}<p>${m.done}</p>${m.got ? `<p><b>${m.got}</b></p>` : ''}${m.find ? `<div class="grid">${findBox(m.find)}</div>` : ''}${m.gift ? `<p><b>${f.name} is now your best friend and gives you something special!</b></p><div class="grid"><div class="box"><span class="im">${itemPic(m.gift)}</span>${ITEM[m.gift].name}<small>${bonusText(BONUS[m.gift])}</small></div></div>` : ''}<p>Friendship ${friendRow(friendHearts(me.p))}</p><button class="btn go wide" data-do="bye">Bye ${f.name}!</button>`];
  const note = o => [o.risk && 'A gamble', o.kind && 'Kind', o.fish && (o.fish < 0 ? `Costs ${-o.fish} fish` : `Get ${o.fish} fish`), o.heart && `Get ${o.heart} ${o.heart > 1 ? 'hearts' : 'heart'}`, o.hp && `Get ${o.hp} courage`, o.find && 'Get a find', o.swap && (plan ? `Give a piece of ${ITEM[plan.give].name}, get one of ${ITEM[plan.want].name}` : 'You need pieces of two items of one rarity'), o.lose && `or lose ${-o.lose.hp} courage`].filter(Boolean).map((x, i) => i && !x.startsWith('or') ? x[0].toLowerCase() + x.slice(1) : x).join(', ').replace(', or', ' or');
  return [me.met ? f.name : 'Who is that?', `${top}<p>${s.text}</p>${s.options.map((o, i) => `<button class="btn opt" data-say="${i}" ${o.fish < 0 && purse() < -o.fish || o.swap && !plan ? 'disabled' : ''}><span>${o.say}<small>${note(o) || 'Just walk on'}</small></span></button>`).join('')}`];
}
function choose(i) {
  const m = meeting(); if (!m || m.done) return; const id = m.meet || m.who, f = FRIENDS[id], o = [...f.stories, ...f.later][m.story].options[i], below = S.view === 'dungeon', w = below ? S.trip : Walk.s, bad = o.risk && Math.random() < o.risk, r = bad ? o.lose : o, got = [];
  if (r.fish) { w.fish += r.fish; if (w.fish < 0) { S.fish += w.fish; w.fish = 0; } if (r.fish > 0) got.push(`+${r.fish} fish`); }
  if (r.heart) { w.hearts = Math.min(WALK.maxHearts, w.hearts + r.heart); got.push(`+${r.heart} ${r.heart > 1 ? 'hearts' : 'heart'}`); }
  if (r.hp) { const n = healTrip(w, Math.max(r.hp, 1 - w.hp)); if (n) got.push(`${n < 0 ? '' : '+'}${n} courage`); }
  if (r.find) { m.find = rollFind(w, S, r.find, id === 'shadow' ? 1 : 0); w.bag.push(m.find); }
  if (r.swap) { const p = swapPlan(); if (p) { takeOne(p.give); got.push(addPiece(p.want) ? `${ITEM[p.want].name} is complete!` : `+1 piece of ${ITEM[p.want].name}`); } }
  const me = S.friends[id] ??= { p: 0, met: 0 }; me.met++; me.p += o.kind ? 2 : 1; const gift = f.gift[1];
  if (friendHearts(me.p) >= GIFT_AT && !S.have[gift]) { S.have[gift] = 1; S.fresh.push(gift); m.gift = gift; }
  m.done = r.then; m.got = got.join(', '); bad ? Sound.hurt() : Sound.good(); addXp(3); if (!below) { S.walk = { place: w.place, bag: [...w.bag], fish: w.fish, m: Walk.metres() }; } hud(); drawSheet(); $('body').scrollTop = 0; save();
}
// Good friends sometimes drop by at home.
let guest = null;
function invite() { const l = Object.keys(S.friends).filter(id => friendHearts(S.friends[id].p) >= 3); guest = l.length && Math.random() < .5 ? { id: pickOne(l), said: 0 } : null; }
const guestAt = () => { const s = spot(); return [V.w - 30, s.y0 + 8]; };
function greet() { const f = FRIENDS[guest.id]; talk = []; talk.push([guest.id, f.home[guest.said % f.home.length]]); talkT = clock + 4; speech(...talk[0]); Sound.tone('triangle', [[0, f.voice[0]], [.16, f.voice[1]]], .07); const [x, y] = guestAt(); popUp(guest.said ? 'love' : 'fish', x, y - 50); if (!guest.said++) { S.fish += 3; hud(); save(); toast(`${f.name} came to visit and brought 3 fish!`); } }
function drawSheet() { if (!sheet) return; const [title, html] = SHEETS[sheet](); $('sheetTitle').textContent = title; $('body').innerHTML = html; }

/* ================= the dungeon ================= */
let shown = null, chosen = -1, locked = false, placeId = 'garden', traded = 'post', justMade = false, anim = { foe: -1, me: 0, t: 0 };
const NODE_NAMES = { fight: 'Trouble', elite: 'Big trouble', rest: 'Sunny spot', stash: 'Stash', shop: 'Trader', event: 'Surprise', boss: 'Boss' };
function mapSheet() {
  const t = S.trip, rh = 62, h = ROWS * rh + 6, can = reachable(t), best = bestNode(t, can), X = (r, c) => r === ROWS - 1 ? 50 : 14 + c * 24 + (r * 7 + c * 5) % 5 - 2, Y = r => h - 32 - r * rh; let lines = '', nodes = '';
  t.map.forEach((row, r) => row.forEach((n, c) => { if (!n) return;
    for (const k of n.next) { const live = r === t.row && c === t.col; lines += `<line x1="${X(r, c)}%" y1="${Y(r)}" x2="${X(r + 1, k)}%" y2="${Y(r + 1)}" stroke="${live ? '#c93a4c' : '#a58d72'}" stroke-width="4" stroke-dasharray="7 6"/>`; }
    const go = r === t.row + 1 && can.includes(c), at = r === t.row && c === t.col;
    nodes += `<${go ? 'button' : 'span'} class="node ${go ? 'can' : at ? 'at' : ''}" ${go ? `data-node="${c}"` : ''} aria-label="${NODE_NAMES[n.type]}" title="${NODE_NAMES[n.type]}" style="left:${X(r, c)}%;top:${Y(r)}px">${pic(nodeSprite(n.type))}${go && c === best && can.length > 1 ? mark() : ''}</${go ? 'button' : 'span'}>`; }));
  const kinds = [...new Set(can.map(c => t.map[t.row + 1][c].type))].map(k => NODE_NAMES[k]).join(' or ');
  return [t.row < 0 ? 'Where to first?' : 'Go deeper, or go home?', `<div class="map" style="height:${h}px"><svg>${lines}</svg>${nodes}</div><div class="turn" style="position:sticky;bottom:-14px;background:var(--paper);margin:0 -14px;padding:4px 14px"><span style="flex:1;font-size:19px">${t.row < 0 ? `Next: ${kinds}` : `At risk: ${t.bag.length} ${t.bag.length === 1 ? 'find' : 'finds'}, ${t.fish} fish`}</span><button class="btn" data-do="takehome">${t.row < 0 ? 'Leave' : 'Go home'}</button></div>`];
}
function showTrip() {
  const t = S.trip; chosen = -1; shown = null; locked = false; save();
  if (t.phase === 'fight') { talk = []; closeSheet(); ui(); if (t.fight.kind === 'boss' && t.fight.turn === 1) chat('boss'); return; }
  tipKey = ''; ui(); openSheet(t.phase, true); if (t.phase === 'end' && t.data.how !== 'sleepy' && t.bag.length) chat('won'); else if (t.phase === 'map' && Math.random() < .25) chat('below');
  if (t.phase === 'map') { const b = $('body'), n = b.querySelector('.can'); if (n) b.scrollTop = Math.max(0, n.offsetTop + n.parentElement.offsetTop - b.offsetTop - b.clientHeight * .62); }
}
const toMap = () => { S.trip.phase = 'map'; S.trip.data = null; showTrip(); };

const KIND = k => [k.hit ? 'jump' : k.block ? 'sit' : k.heal ? 'sleep' : k.bold ? 'crouch' : k.charm ? 'sit' : 'walk', { devious: '#b79be0', playful: '#8fd07a', sweet: '#f7a8c4' }[k.kind]];
function cardText(c) {
  const k = cardOf(c), t = S.trip, f = shown?.fight || t.fight, out = [];
  if (k.hit) out.push(`Calm ${f ? cardHit({ fight: f, bonus: t.bonus }, c) : k.hit + (c.id === 'swat' ? t.bonus.swat || 0 : 0)}${k.times ? ` x${k.times}` : ''}${k.all ? ', all' : ''}`);
  if (k.block) out.push(`Fluff ${f ? cardBlock(f, k) : k.block}`);
  for (const [a, b] of [['fish', 'Fish +'], ['charm', 'Charm'], ['dizzy', 'Dizzy'], ['bold', 'Bold'], ['heal', 'Courage +'], ['draw', 'Draw'], ['energy', 'Energy +']]) if (k[a]) out.push(b.endsWith('+') ? b + k[a] : `${b} ${k[a]}`);
  if (k.once) out.push('Once'); return out;
}
function cardHtml(c, attr = '', extra = '', no = false) {
  const k = cardOf(c), [pose, col] = KIND(k); return `<${attr ? 'button' : 'div'} class="card ${no ? 'no' : ''}" ${attr} style="--rc:${k.r < 0 ? INK : RARITY[k.r].color};--rt:${INK};--pc:${col}"><span class="cost">${k.cost}</span><span class="pic">${pic(catSprite('balou', pose, k.heal || k.bold ? 'happy' : 'open', 0))}</span><b>${k.name}</b><span class="txt">${cardText(c).join('<br>')}</span>${extra}</${attr ? 'button' : 'div'}>`;
}
function fightDock() {
  const t = S.trip, f = shown?.fight || t.fight, n = f.hand.length, wide = $('stage').clientWidth - 14, cw = clamp(Math.floor(wide / Math.max(n, 1)) - 9, 68, 96), over = n > 1 ? Math.min(2, (wide - (cw + 6) * n) / (n - 1)) : 0, sel = f.hand[chosen], k = sel && cardOf(sel);
  $('dock').innerHTML = `<div class="turn"><span class="energy" aria-label="Energy">${f.energy} energy</span><span id="hint">${k ? k.cost > f.energy ? 'Not enough energy' : needsTarget(k) && alive(f).length > 1 ? 'Now tap an animal' : 'Tap again to play' : `${f.draw.length} cards left to draw`}</span><button class="btn go" data-do="endturn" ${locked ? 'disabled' : ''}>End turn</button></div>
  <div id="hand">${f.hand.map((c, i) => cardHtml(c, `data-hand="${i}"`, '', cardOf(c).cost > f.energy).replace('class="card', `class="${i === chosen ? 'sel ' : ''}card`).replace('style="', `style="--cw:${cw}px;margin-left:${i ? 3 + over : 3}px;`)).join('')}</div>`;
}
const status = e => ['fluff', 'charm', 'dizzy', 'bold', 'wet'].map(k => { const v = e[k === 'fluff' ? 'block' : k]; return v > 0 ? `<span title="${k}">${ic(k)}${v}</span>` : ''; }).join('');
function foeMarks() {
  const t = S.trip, f = shown?.fight || t.fight, gy = groundY(), xs = foeXs(f.foes.length), hp = shown ? shown.hp : t.hp, c = f.hand[chosen], aiming = c && needsTarget(cardOf(c));
  $('marks').innerHTML = f.foes.map((e, i) => {
    if (e.hp <= 0) return ''; const m = moveOf(e), sp = foeSprite(e.id), w = f.foes.length === 1 ? 140 : f.foes.length === 2 ? 104 : 72, parts = [];
    if (m.hit) parts.push(ic('hit') + foeHit(f, e) + (m.times ? `x${m.times}` : '')); for (const k of ['guard', 'bold', 'wet', 'dizzy', 'steal', 'sleep']) if (m[k]) parts.push(ic(k === 'guard' ? 'fluff' : k)); 
    const top = (gy - sp.height - 5) * V.css - 30;
    return `<button class="foe ${aiming ? 'aim' : ''}" data-foe="${i}" aria-label="${FOES[e.id].name}, ${e.hp} grump" style="left:${xs[i] * V.w * V.css}px;top:${top}px;width:${w}px;height:${gy * V.css - top + 56}px"><span class="intent">${parts.join('')}</span><span style="width:100%;display:grid;justify-items:center">${bar(e.hp, e.max, `${e.hp}/${e.max}`, '#c8602a')}<span class="name">${FOES[e.id].name}</span><span class="st">${status(e)}</span></span></button>`;
  }).join('') + `<div class="self" style="left:${V.w * .19 * V.css}px;top:${gy * V.css + 8}px;width:120px"><div class="st">${status(f)}</div></div>`;
}
function floatText(text, x, y, c) { const e = document.createElement('span'); e.className = 'float'; e.textContent = text; e.style.cssText = `left:${x * V.css}px;top:${y * V.css}px;color:${c}`; $('stage').append(e); setTimeout(() => e.remove(), 900); }
// Shows the list of events from trip.js one after another, then carries on.
function playback(list, done) {
  if (!list) return; locked = true; const id = S.trip; let i = 0;
  const step = () => {
    if (S.trip !== id) return; const e = list[i++]; if (!e) { shown = null; locked = false; return done(); }
    shown = { fight: e.fight, hp: e.hp }; const xs = foeXs(e.fight.foes.length), gy = groundY(), fx = xs[e.foe] * V.w; let wait = 0;
    if (e.k === 'hit') { floatText(e.n || 'Fluff', fx, gy - 44, '#ffc93c'); Sound.hit(); anim = { foe: e.foe, me: 1, t: .22 }; wait = 230; }
    if (e.k === 'attack') { floatText(e.n ? '-' + e.n : 'Fluff!', V.w * .19, gy - 60, e.n ? '#ff8b8b' : '#dff2f7'); e.n ? Sound.hurt() : Sound.tap(); anim = { foe: e.foe, me: -1, t: .22 }; wait = 360; }
    if (e.k === 'ouch' && e.n) { floatText('-' + e.n, V.w * .19, gy - 60, '#ff8b8b'); wait = 200; }
    if (e.k === 'fluff' || e.k === 'heal' || e.k === 'bold') { floatText('+' + e.n, V.w * .19, gy - 60, { fluff: '#dff2f7', heal: '#ffb3c3', bold: '#ffc27a' }[e.k]); Sound.tap(); wait = 160; }
    if (e.k === 'act') { Sound.tap(); anim = { foe: e.foe, me: 0, t: .22 }; wait = 300; }
    hud(); fightDock(); foeMarks(); wait ? setTimeout(step, wait) : step();
  }; step();
}
function afterMove() {
  const t = S.trip;
  if (t.hp <= 0) { endTrip(t, 'sleepy'); Sound.meow(); return showTrip(); }
  if (!alive(t.fight).length) { winFight(t, S); addXp(4); Sound.good(); return showTrip(); }
  save(); autoTip(); ui();
}
function playHand(i, target) { if (locked) return; const c = S.trip.fight.hand[i]; if (!c) return; if (cardOf(c).cost > S.trip.fight.energy) return toast('Not enough energy. End your turn to get more.'); const list = playCard(S.trip, i, target); chosen = -1; save(); playback(list, afterMove); }
function pickCard(i) { if (locked) return; const f = S.trip.fight, k = cardOf(f.hand[i]); if (chosen === i && k.cost <= f.energy && !(needsTarget(k) && alive(f).length > 1)) return playHand(i, f.foes.indexOf(alive(f)[0])); chosen = chosen === i ? -1 : i; Sound.tap(); fightDock(); foeMarks(); }

/* ================= everything you can press ================= */
const DO = {
  sound() { S.sound = Sound.on = !S.sound; Sound.tap(); hud(); save(); }, stop: () => endPlay(), home: goHome,
  food: () => !bowl && openSheet('feed'), fun: startPlay, love: () => run([walkTo(() => spot().front, 62), act(() => toast('Stroke Balou with your finger.')), wait(9)]), rest: toBed,
  room() { if (S.fresh.length) { const i = ITEM[S.fresh.at(-1)]; if (i.slot !== 'food') tab = i.slot; S.fresh = []; } openSheet('room'); }, book: () => openSheet('book'),
  gear() { tab = 'collar'; openSheet('room'); }, trade() { offer = []; openSheet('trade'); },
  dotrade() { if (offer.length < 3) return; const r = ITEM[offer[0]].r + 1; offer.forEach(takeOne); offer = []; traded = pickItem(r, S); justMade = addPiece(traded); addXp(3); Sound.good(); save(); openSheet('traded'); },
  town() { talk = []; if (S.sleeping) wakeUp('Balou woke up.'); if (bowl) return; Object.assign(cat, { job: null, busy: false }); S.view = 'town'; ui(); save(); },
  walk() { closeSheet(); fill('rest', -WALK.rest); fill('fun', 12); Walk.start(placeId, placeId === S.hot ? 2 : 0, S); Walk.s.meet = pickFriend(placeId); Walk.s.meetAt = Object.keys(S.friends).length && Math.random() < .6 ? 1 : 0; S.view = 'walk'; S.walk = { place: placeId, bag: [], fish: 0, m: 0 }; ui(); if (Math.random() < .5) chat('walk'); save(); },
  friends: () => openSheet('friends'), bye() { closeSheet(); if (S.view === 'dungeon') return toMap(); Walk.goOn(); ui(); }, walkhome: () => endWalk(), walkdone() { const w = S.walk; S.fish += w.fish; putAway(w.bag); addXp(3 + Math.floor(w.m / 40)); S.walk = null; S.hot = pickOne(Object.keys(PLACES).filter(p => PLACES[p].search && p !== S.hot)); S.view = 'town'; closeSheet(); ui(); save(); },
  enter() { closeSheet(); S.trip = newTrip(dungeonBonus()); fill('rest', -DUNGEON_REST); fill('food', -8); S.view = 'dungeon'; showTrip(); },
  deck: () => { if (sheet === 'deck') return S.trip.phase === 'fight' ? closeSheet() : showTrip(); if (!locked) openSheet('deck'); },
  next: toMap, nap() { healTrip(S.trip, Math.ceil(S.trip.max * .35)); Sound.purr(); toMap(); }, train: () => openSheet('train', true), forget: () => openSheet('forget', true),
  buyfind() { const t = S.trip, f = t.data.find; if (t.fish < f.price) return; t.fish -= f.price; f.sold = 1; t.bag.push(f.id); Sound.coin(); hud(); drawSheet(); save(); },
  takehome() { if (S.trip.row < 0) { fill('rest', DUNGEON_REST); S.trip = null; S.view = 'town'; closeSheet(); ui(); return save(); } endTrip(S.trip, 'home'); showTrip(); },
  won() { S.bosses++; addXp(25); endTrip(S.trip, 'boss'); showTrip(); },
  tripdone() { const t = S.trip; S.fish += t.fish; putAway(t.bag); fill('fun', 20); S.trip = null; goHome(); },
  endturn() { if (locked || S.trip?.phase !== 'fight') return; chosen = -1; const l = endTurn(S.trip); save(); playback(l, afterMove); },
};
function endWalk() { const w = Walk.s; if (!w || S.view !== 'walk') return; const m = Walk.metres(); w.over = true; S.walk = { place: w.place, bag: w.bag, fish: w.fish, m, record: m > (S.best[w.place] || 0) }; if (S.walk.record) S.best[w.place] = m; save(); openSheet('walkend', true); }
const IN_HOME = ['food', 'fun', 'love', 'rest'];
$('stage').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || !booted) return; const d = b.dataset, t = S.trip; Sound.wake();
  if (b.id === 'close') { return sheet === 'deck' && t && t.phase !== 'fight' ? showTrip() : closeSheet(); }
  if (b.id === 'who') { if (S.view === 'walk') return toast('Pick another adviser after the walk.'); return sheet === 'advisor' ? leaveAdvisor() : openSheet('advisor'); }
  if (b.id === 'say') { if (talk.length) return nextLine(); if (S.view !== 'walk') Sound.tap(); autoTip(true); if (sheet && S.view === 'dungeon') drawSheet(); return; }
  if (d.do) { if (IN_HOME.includes(d.do) && S.view === 'home') { if (S.sleeping) return wakeUp(d.do === 'rest' ? 'Good morning, Balou!' : 'Balou woke up.'); if (bowl) return toast('Balou is having dinner.'); } if (S.view === 'home' && S.sleeping && ['room'].includes(d.do)) wakeUp('Balou woke up.'); return DO[d.do]?.(); }
  if (d.place) { Sound.tap(); if (d.place === 'home') return goHome(); placeId = d.place; return openSheet(d.place === 'cellar' ? 'cellar' : 'place'); }
  if (d.route) { Sound.tap(); return Stops.pick(+d.route); }
  if (d.say) return choose(+d.say);
  if (d.advisor) { S.advisor = d.advisor; tipKey = ''; leaveAdvisor(); return save(); }
  if (d.feed) return feed(d.feed);
  if (d.tab) { const x = b.parentElement.scrollLeft; tab = d.tab; drawSheet(); const n = $('body').querySelector('.tabs'); n.scrollLeft = x; const q = n.querySelector('[aria-pressed=true]'); q.scrollIntoView({ block: 'nearest', inline: 'nearest' }); q.focus({ preventScroll: true }); return Sound.tap(); }
  if (d.offer) { if (offer.length < 3) offer.push(d.offer); Sound.tap(); return drawSheet(); }
  if (d.unoffer) { offer.splice(d.unoffer, 1); Sound.tap(); return drawSheet(); }
  if ('put' in d) { S.decor[tab] = d.put; wear(); if (ITEM[d.put]) toast(BONUS[d.put] ? `In use! Nine Lives Below: ${bonusText(BONUS[d.put])}.` : 'In use!'); Sound.tap(); drawSheet(); return save(); }
  if (d.buy) {
    const i = ITEM[d.buy], p = RARITY[i.r].price; if (S.fish < p) return toast(`You need ${p - S.fish} more fish.`); S.fish -= p;
    if (addPiece(d.buy)) { S.fresh = S.fresh.filter(x => x !== d.buy); S.decor[tab] = d.buy; wear(); Sound.good(); if (i.r) toast(`${i.name} is complete!`); } else Sound.coin(); hud(); drawSheet(); return save();
  }
  if (!t) return;
  if (d.node) { closeSheet(); enterNode(t, +d.node, S); return showTrip(); }
  if (d.learn) { t.deck.push(t.data.cards[d.learn]); Sound.coin(); return toMap(); }
  if (d.train) { t.deck[d.train].up = 1; Sound.good(); return toMap(); }
  if (d.forget) { t.deck.splice(d.forget, 1); t.fish -= t.data.forget; t.data.forgot = 1; hud(); save(); return openSheet('shop', true); }
  if (d.charm) { t.bag.push(t.data.find); addCharm(t, d.charm); Sound.good(); return toMap(); }
  if (d.shop) { const c = t.data.cards[d.shop]; if (t.fish < c.price) return toast(`You need ${c.price - t.fish} more fish.`); t.fish -= c.price; c.sold = 1; t.deck.push({ id: c.id, up: 0 }); Sound.coin(); hud(); drawSheet(); return save(); }
  if (d.event) {
    const o = EVENTS[t.data.id].options[d.event]; let text = o.note + '.'; if (o.fish) t.fish += o.fish; if (o.hp) healTrip(t, o.hp); if (o.find) { t.data.find = rollFind(t, S, o.find); t.bag.push(t.data.find); } if (o.card) t.deck.push({ id: o.card, up: 0 });
    if (o.improve) { const l = t.deck.filter(c => !c.up); if (l.length) { const c = pickOne(l); c.up = 1; text = `${cardOf(c).name.replace('+', '')} got better!`; } } if (o.forget) { const i = t.deck.findIndex(c => c.id === o.forget); if (i >= 0) t.deck.splice(i, 1); }
    t.data.done = text; Sound.tap(); hud(); drawSheet(); return save();
  }
  if (d.foe && t.phase === 'fight') { if (chosen >= 0) playHand(chosen, +d.foe); else { const m = FOES[t.fight.foes[d.foe].id]; toast(m.spikes ? `${m.name}: every touch costs ${m.spikes} courage.` : `${m.name}: the sign above shows the next move.`); } return; }
  if (d.hand && e.detail === 0) pickCard(+d.hand);   // keyboard; fingers are handled below
});
function leaveAdvisor() { closeSheet(); if (S.view === 'dungeon') { if (S.trip.phase === 'fight') autoTip(true); else return showTrip(); } else autoTip(true); }

// Cards: tap to pick and tap again to play, or drag up onto someone.
let drag = null;
$('dock').addEventListener('pointerdown', e => { const c = e.target.closest('[data-hand]'); if (c && !locked) { drag = { i: +c.dataset.hand, x: e.clientX, y: e.clientY, el: c }; c.setPointerCapture(e.pointerId); } });
$('dock').addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.far = true; if (drag.far) drag.el.style.transform = `translate(${dx}px,${dy}px)`, drag.el.style.zIndex = 9; } });
$('dock').addEventListener('pointerup', e => {
  if (!drag) return; const { i, y, far } = drag; drag = null; if (!far) return pickCard(i);
  if (e.clientY - y < -70) { const f = S.trip.fight, st = $('stage').getBoundingClientRect(), xs = foeXs(f.foes.length), at = (e.clientX - st.left) / st.width; const near = f.foes.map((q, j) => [j, q.hp > 0 ? Math.abs(xs[j] - at) : 9]).sort((a, b) => a[1] - b[1])[0][0]; playHand(i, near); } if (!locked) fightDock();
});
$('dock').addEventListener('pointercancel', () => { drag = null; if (S.trip?.phase === 'fight') fightDock(); });

let last = null, swipe = null; const scene = $('scene'), point = e => { const r = scene.getBoundingClientRect(); return [(e.clientX - r.left) / V.css, (e.clientY - r.top) / V.css]; };
const moveToy = p => { play.hx = clamp(p[0], 12, V.w - 12); play.hy = clamp(p[1], V.top + 20, V.bot - 14); };
scene.addEventListener('pointerdown', e => {
  if (!booted) return; Sound.wake(); const p = point(e);
  if (S.view === 'walk') { if (sheet) return; scene.setPointerCapture(e.pointerId); if (Walk.s.stop) return Stops.down(...p); swipe = { x: e.clientX, y: e.clientY, wait: Walk.tap(...p) === 'wait' }; return; } if (sheet && !$('stage').classList.contains('must')) return closeSheet();
  if (S.view === 'dungeon' && chosen >= 0) { const f = S.trip.fight; if (!needsTarget(cardOf(f.hand[chosen]))) return playHand(chosen, 0); chosen = -1; fightDock(); return foeMarks(); }
  if (S.view === 'home' && guest && !play && !S.sleeping) { const [x, y] = guestAt(); if (Math.abs(p[0] - x) < 28 && p[1] < y + 6 && p[1] > y - 60 && Math.hypot(p[0] - cat.x, p[1] - cat.y + 25) > 30) return greet(); }
  if (S.view !== 'home') return; scene.setPointerCapture(e.pointerId); last = p;
  if (play) { play.held = true; moveToy(p); } else if (S.sleeping) toast('Shh, Balou is sleeping.'); else pet(p, 12);
});
scene.addEventListener('pointermove', e => { if (S?.view === 'walk' && Walk.s?.stop) return Stops.move(...point(e)); if (swipe) { const dy = e.clientY - swipe.y; if (Math.abs(dy) > 22 && Math.abs(dy) > Math.abs(e.clientX - swipe.x)) { swipe = null; dy > 0 ? Walk.slide() : Walk.s.hop < 0 && Walk.hop(); } return; } if (!last) return; const p = point(e); if (play) moveToy(p); else if (S.view === 'home') pet(p, Math.hypot(p[0] - last[0], p[1] - last[1])); last = p; });
for (const n of ['pointerup', 'pointercancel']) scene.addEventListener(n, () => { Stops.up(); if (swipe?.wait && n === 'pointerup' && S.view === 'walk') Walk.hop(); swipe = null; last = null; if (play) play.held = false; });
addEventListener('keydown', e => { const go = { ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right', ArrowLeft: 'left' }[e.key]; if (go && !e.repeat && S?.view === 'walk' && !sheet && Walk.s?.stop?.id === 'chase') { e.preventDefault(); return GAMES.chase.swipe(Walk.s.stop, go); } if (e.key === 'Escape' && sheet && !$('stage').classList.contains('must')) closeSheet(); if ((e.key === ' ' || e.key === 'ArrowUp') && S?.view === 'walk' && !sheet) { e.preventDefault(); if (!e.repeat && Walk.s && !Walk.s.over) Walk.hop(); } if (e.key === ' ' && !e.repeat && S?.view === 'walk' && !sheet && Walk.s?.stop && Walk.s.stop.id !== 'fork') Stops.down(-99, -99); if (e.key === 'ArrowDown' && S?.view === 'walk' && !sheet) { e.preventDefault(); if (!e.repeat) Walk.slide(); } });

Walk.onEvent = (k, v) => {
  const w = Walk.s; ({ hurt: () => Sound.hurt(), hop: () => Sound.hop(), slide: () => Sound.slide(), heart: () => Sound.good(), fish: () => Sound.coin(), empty: () => Sound.tap(), find: () => { ITEM[v].r > 1 ? Sound.good() : Sound.coin(); toast(`${RARITY[ITEM[v].r].name}${ITEM[v].r ? ' piece' : ''}: ${ITEM[v].name}!`, 1700); if (ITEM[v].slot === 'food') chat('foodfind'); else if (ITEM[v].r > 1) chat('rare', RARITY[ITEM[v].r].name.toLowerCase()); }, over: () => Sound.meow(), zoom: () => { Sound.good(); Sound.meow(); toast('ZOOMIES!', 1600); }, alert: () => Sound.tone('square', [[0, 900], [.1, 1200]], .04), win: () => Sound.good(), miss: () => Sound.hurt(), dig: () => Sound.munch(), bite: () => Sound.munch(), swap: () => Sound.tap(), woof: () => Sound.tone('sawtooth', [[0, 300], [.18, 90]], .12, 1300),
    stop: () => { Sound.tap(); if (v === 'fork' || v === 'friend') $('toast').classList.remove('show'); else toast(`${GAMES[v].name}!`, 1500); }, meet: () => { const [a, b] = FRIENDS[v].voice; Sound.tone('triangle', [[0, a], [.16, b]], .09); openSheet('friend', true); }, stopped: () => { if (!v[1]) toast({ sneak: 'The dog woke up! Run!', chase: 'The goose caught up! HONK!' }[v[0]] || 'Nothing this time. Off we go!', 1700); } })[k]?.();
  S.walk = { place: w.place, bag: [...w.bag], fish: w.fish, m: Walk.metres() }; if (['stop', 'go', 'stopped'].includes(k)) { if ($('hint')) $('hint').textContent = walkHint(); marks(); } if (['hurt', 'heart', 'fish', 'empty', 'find', 'zoom', 'streak', 'stop', 'go', 'stopped'].includes(k)) { save(); hud(); autoTip(); } if (k === 'over') setTimeout(endWalk, 700);
};

const wear = () => GEAR.forEach(k => { WORN[k] = S.decor[k]; });

/* ================= the main loop ================= */
let prev = 0, tick = 0, popAt = 0;
function idle() { if (clock < idleAt || last) return; idleAt = clock + rand(6, 11); if (Math.random() < .7) { const s = spot(), to = [rand(34, V.w - 34), rand(s.y0, s.y1)]; run([walkTo(to, 30)], false); } }
function homeFrame(dt) {
  if (cat.job) { if (cat.job[0]?.(dt)) cat.job?.shift(); if (cat.job && !cat.job.length) { cat.job = null; cat.busy = false; } } else if (S.sleeping) { [cat.x, cat.y] = spot().bed; cat.pose = 'sleep'; } else if (!sheet) idle();
  drawHome(S.decor, clock); if (guest) { const [x, y] = guestAt(), g = friendSprite(guest.id, Math.floor(clock * 2) % 2); shadow(x, y - 1, g.width / 3); stand(g, x, y + 2); }
  const flip = cat.dir < 0 && !['sit', 'sleep'].includes(cat.pose), blink = clock % 4.3 < .13, eyes = clock < happyUntil ? 'happy' : blink ? 'shut' : 'open';
  const f = cat.pose === 'walk' ? Math.floor(clock * 8) % 4 : cat.pose === 'eat' ? Math.floor(clock * 6) % 2 : cat.pose === 'sleep' ? Math.floor(clock) % 2 : cat.pose === 'sit' ? Math.floor(clock * 2.5) % 4 : Math.floor(clock * 8) % 2;
  if (cat.pose !== 'sleep') shadow(cat.x, cat.y - 1, 15); stand(catSprite('balou', cat.pose, eyes, f), cat.x, cat.y + 1 - cat.hop, flip); drawBowl(bowl);
  if (play) { const s = itemSprite(S.decor.toy), y = play.y + Math.sin(clock * 6) * 2; const tx = play.hx + 26, ty = play.hy - 62, y0 = y - s.height / 2;
    for (let i = 0; i <= 40; i++) { const u = i / 40; box(play.x + (tx - play.x) * u, y0 + (ty - y0) * u + Math.sin(u * Math.PI) * 9, 1, 2, '#dfe3ea'); }
    for (let i = -2; i < 46; i++) { box(tx + i * .8 - 1, ty + i * 1.5 - 1, 5, 4, INK); } for (let i = 0; i < 44; i++) box(tx + i * .8, ty + i * 1.5, 3, 2, ['#ffb3d1', '#ffe28a', '#a8e6a3', '#9fd3f5'][Math.floor(i / 11)]);
    put(s, play.x - s.width / 2, y - s.height / 2); }
  if (S.sleeping) { box(0, 0, V.w, V.h, '#101a4590'); if (clock > popAt) { popAt = clock + 1.8; popUp('sleep', cat.x + 12, cat.y - 34); } }
  for (const p of pops) { p.t += dt; stand(icon(p.id), p.x + Math.round(Math.sin(p.t * 5) * 2), p.y - p.t * 22); } pops = pops.filter(p => p.t < 1.3);
}
function dungeonFrame(dt) {
  const t = S.trip; drawDungeon(t.row, clock); const f = shown?.fight || t.fight, gy = groundY(); anim.t = Math.max(0, anim.t - dt); const kick = anim.t > 0 ? 7 : 0, x = V.w * .19;
  shadow(x, gy, 15); stand(catSprite('balou', kick && anim.me === 1 ? 'jump' : 'sit', kick && anim.me === -1 ? 'shut' : 'open', Math.floor(clock * 2.5) % 4), x + (anim.me === 1 ? kick : anim.me === -1 ? -kick / 2 : 0), gy + 2);
  if (!f) return; const xs = foeXs(f.foes.length); f.foes.forEach((e, i) => { if (e.hp <= 0) return; const s = foeSprite(e.id, Math.floor(clock * 2 + i) % 2), fx = xs[i] * V.w, mine = anim.foe === i && kick; shadow(fx, gy, s.width / 2 - 4); stand(s, fx + (mine ? anim.me === 1 ? 4 : -kick : 0), gy + (e.id === 'cloud' ? -6 : 2)); });
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; clock += dt; tick += dt; if (!V.g) return;
  if (talk.length && clock > talkT) nextLine();
  if (S.view === 'home' && !S.sleeping && !sheet && !play && !bowl && clock > chatAt) { chatAt = clock + rand(45, 80); chat('home'); }
  if (S.view === 'home') homeFrame(dt); else if (S.view === 'town') { drawTown(clock, S.hot); const y = placeXY('home')[1]; put(portrait('balou'), V.w / 2 - 18, y - 8); }
  else if (S.view === 'walk') { if (!sheet) Walk.update(dt); Walk.draw(clock); if ($('metres')) $('metres').textContent = Walk.metres() + ' m'; } else if (S.trip) dungeonFrame(dt);
  if (tick > 1) { tick = 0; passTime(); if (S.view === 'home') { if (S.sleeping && S.needs.rest >= 100) wakeUp('Balou slept well!'); hud(); if (!play && !sheet) autoTip(); } if (S.view === 'town' && !sheet && $('restnow')) $('restnow').textContent = `Rest: ${Math.round(S.needs.rest)} of 100`; if (S.view !== 'walk') save(); }
}
function start(kept) {
  if (booted) return; let raw = kept?.needs ? kept : null; if (!raw) try { raw = JSON.parse(localStorage.getItem(KEY)); } catch {}
  S = load(raw); const away = raw ? (Date.now() - S.at) / HOUR : 0; passTime(); Sound.on = S.sound; wear(); booted = true; if (S.view === 'home') invite(); ui(); const s = spot(); cat.x = s.c; cat.y = s.y1;
  if (S.trip) showTrip(); else if (S.walk) openSheet('walkend', true);
  const d = new Date(), today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  if (!raw) toast('This is Balou! Stroke him with your finger to say hello.', 5000); else if (S.gift !== today) { S.fish += 8; toast('Balou missed you and saved you 8 fish!', 4000); } else if (away > 1) toast('Welcome back! Balou is happy to see you.'); S.gift = today;
  save(); requestAnimationFrame(frame);
  document.fonts?.ready.then(() => { measure(); marks(); }); addEventListener('resize', () => { measure(); marks(); if (S.trip?.phase === 'fight') { fightDock(); foeMarks(); } });
}
document.addEventListener('visibilitychange', () => { if (booted && document.hidden) { passTime(); save(); } });
const hot = window.claude?.hot; hot?.snapshot?.(() => S); if (hot?.ready) hot.ready(start); else start(hot?.data);
}
