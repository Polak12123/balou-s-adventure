// Plays Nine Lives Below thousands of times with players of different strength, playstyle and choices, and shows how far they get.
//   node tools/playtest.js [runs per player] [levels:depths ...]     for example: node tools/playtest.js 100 0:0 100:4,8
// Set anything in DEPTH for a try with D='{"hp":0.2}', numbers of opponents with F='{"boss":1.1}'. SHOW=rooms also lists every opponent, SHOW=weapons every weapon.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');

// The players. atk, def and yarn: how much they like attacks, defense and tangles. err: how often they just do something. gear: how often they think of their powers.
// risk: 1 looks for big trouble, -1 avoids it. nap: rests below this part of his health. buys: spends coins. pick: skips cards that do not fit (0 takes anything).
const STYLES = {
  steady:   { atk: 1, def: 1, yarn: 1, err: 0, gear: 1, risk: 0, nap: .65, buys: 1, pick: 1 },
  bold:     { atk: 1.5, def: .55, yarn: .9, err: 0, gear: 1, risk: 1, nap: .35, buys: 1, pick: 1 },
  careful:  { atk: .85, def: 1.6, yarn: 1, err: 0, gear: 1, risk: -1, nap: .8, buys: 1, pick: 1 },
  yarn:     { atk: .8, def: 1.1, yarn: 2, err: 0, gear: 1, risk: 0, nap: .65, buys: 1, pick: 1 },
  forgetful:{ atk: 1, def: 1, yarn: 1, err: .08, gear: .15, risk: 0, nap: .5, buys: 0, pick: 1 },
  careless: { atk: 1.1, def: .8, yarn: 1, err: .3, gear: .6, risk: .4, nap: .4, buys: .5, pick: 0 },
};
// How he got his levels: the same everywhere, mostly gear, or mostly furniture.
const BUILDS = { even: [1, 1], gear: [1.7, .45], home: [.35, 1.35] };
// What he takes along, besides furniture and gear. FOOD=1 compares the dinners instead: none, one eaten at home, and that one plus two in the lunch bag. FOOD=3 leaves out the single dinners.
const EXTRAS = process.env.FOOD ? Object.fromEntries([['0 none', {}], ...(process.env.FOOD === '3' ? [3] : [1, 3]).flatMap(n => [0, 1, 2, 3, 4, 5, 6].map(food => [`${n} of rarity ${food}`, { dinners: n, food }]))]) : { nothing: {}, dinner: { dinners: 1 }, packed: { dinners: 3, rested: 2, boosts: 2 } };

if (isMainThread) {
  const N = +process.argv[2] || 60, plan = process.argv.slice(3).length ? process.argv.slice(3) : ['0:0', '10:0,1', '30:1,2', '60:2,4', '100:5,8', '200:12,18', '300:22,30', '400:36,46', '500:55,70', '600:80,110'];
  const jobs = plan.flatMap(x => { const [l, d] = x.split(':'); return d.split(',').flatMap(depth => Object.keys(STYLES).map(style => ({ level: +l, depth: +depth, style, N }))); }), out = []; const n = Math.min(jobs.length, os.cpus().length); let open = n, i = 0;
  for (let k = 0; k < n; k++) { const w = new Worker(__filename, { workerData: 1 }); const next = () => i < jobs.length ? w.postMessage(jobs[i++]) : (w.postMessage(null), --open || report(out)); w.on('message', r => { out.push(...r); next(); }); next(); }
} else {
  const dir = path.join(__dirname, '..', 'game') + '/'; let src = ['catalog', 'below-data', 'boosts', 'trip'].map(f => fs.readFileSync(dir + f + '.js', 'utf8')).join('\n').replace(/const logger = .*/, 'const logger = t => ({ list: [], add() {} });');
  const box = { ALLARMS: process.env.SHOW === 'weapons', STYLES, BUILDS, EXTRAS, Math, JSON, console, D: JSON.parse(process.env.D || '{}'), FF: JSON.parse(process.env.F || '{}') }; vm.createContext(box); vm.runInContext(src + '\n(' + player + ')(this)', box);
  parentPort.on('message', j => j ? parentPort.postMessage(box.play(j)) : process.exit(0));
}

// Everything below runs next to the rules of the game.
function player(self) {
  Object.assign(DEPTH, self.D); ['hp', 'hit'].forEach(k => (FF[k] || []).forEach((n, i) => { FLOORS[i][k] = n; })); for (const id in FOES) { const F = FOES[id], q = FLOORS.findIndex(f => f.boss.includes(id)), e = FLOORS.findIndex(f => f.elite.includes(id)), k = (q >= 0 ? (FF.boss || 1) * (FF['boss' + q] || 1) : e >= 0 ? (FF.elite || 1) * (FF['elite' + e] || 1) : FF.fight || 1) * (FF[id] || 1); if (!F.pop) F.hp = F.hp.map(x => Math.round(x * k)); }
  let S;   // the style of this player
  const dmg = (t, a) => { const m = moveOf(a); return m.hit ? foeHit(t, a, m) * (m.times || 1) : 0; };
  function worth(t, c, e) {
    const f = t.fight, k = cardOf(c), inc = Math.max(0, incoming(t) - f.block - upBy(t, 'fluffUp', f.purr)), hs = 1 + (t.bonus.hitUp || 0) / 100, fs = 1 + (t.bonus.fluffUp || 0) / 100, dis = hitScale(t); let v = 0;
    if (k.kind === 'junk') return k.stuck ? -9 : .5;
    if (k.hit || k.flop) for (const a of k.all ? alive(f) : [e]) {
      const F = FOES[a.id], n = cardTimes(t, k), d = F.pop ? n * a.hp / 3 * 8 : cardHit(t, c, a) * n, left = a.hp + a.block, m = moveOf(a); v += Math.min(d, left) / hs * S.atk; if (d >= left) v += 6 + Math.min(25, dmg(t, a) / dis * .8); else if (m.wind && a.took + d >= windAt(t, a)) v += 25;
      if (F.spikes && !k.all) v -= 2 * n; if (F.wakes && m.sleep) v -= 4;
    }
    if (k.block) v += Math.min(cardBlock(t, k), inc) / Math.min(dis, fs * 1.6) * 1.15 * S.def * (inc >= t.hp * .5 ? 1.6 : 1);
    if (k.after && f.sides[k.after[0]]) v += 3; if (k.tangle) v += (k.all ? alive(f).length : 1) * Math.min(k.tangle * 3, e.hp / hs) * S.yarn; if (k.knot) v += e.tangle * 2;
    v += (k.charm ? 4 : 0) * (k.all ? alive(f).length : 1) + (k.dizzy ? incoming(t) * .2 / dis : 0) + (k.draw || 0) * 3 + (k.energy || 0) * 5 + (k.bold || 0) * 7 + (k.purr || 0) * 4 * S.def + (k.beans || 0) * 5 + (k.heal ? Math.min(healing(t, k.heal), t.max - t.hp) * 60 / t.max : 0) + (k.free ? 12 : 0) + (k.fish || 0) * .4;
    if (k.sneak) v += 5; if (k.hab) v += f.turn < 4 ? 14 : 5; if (!f.full && !f.sides[k.kind]) v += 2.5; return v / Math.max(.6, costOf(t, c));
  }
  const over = t => t.hp <= 0 || !alive(t.fight).length;
  function powers(t) {
    for (const g of t.gear) { if (over(t) || !powerReady(t, g.slot) || Math.random() > S.gear) continue; const l = alive(t.fight), hit = a => g.hit * (g.times || 1) * (g.finish && a.hp < a.max / 2 || g.fresh && a.hp > a.max / 2 ? 2 : 1); let e = l.filter(a => g.slot === 'weapon' && hit(a) >= a.hp + a.block).sort((a, b) => b.hp - a.hp)[0] || l.slice().sort((a, b) => dmg(t, b) / b.hp - dmg(t, a) / a.hp)[0]; usePower(t, g.slot, t.fight.foes.indexOf(e)); }
  }
  function fight(t) {
    let n = 0; const hard = t.fight.kind !== 'fight';
    while (!over(t) && n++ < 60) {
      powers(t); if ((hard || t.hp < t.max * .4) && t.treats.length && !over(t)) useTreat(t, 0);
      for (let x = 0; x < 40 && !over(t); x++) { const f = t.fight, all = []; f.hand.forEach((c, i) => { if (canPlay(t, c)) for (const e of needsTarget(cardOf(c)) ? alive(f) : [alive(f)[0]]) all.push([worth(t, c, e), i, f.foes.indexOf(e)]); }); if (!all.length) break;
        const best = Math.random() < S.err ? pickOne(all) : all.reduce((a, b) => b[0] > a[0] ? b : a); if (best[0] <= .2) break; playCard(t, best[1], best[2]); if (S.gear === 1) powers(t); }
      if (!over(t)) endTurn(t);
    }
    return n;
  }
  function likes(t, c) { const k = cardOf(c), same = t.deck.filter(x => CARDS[x.id].kind === k.kind).length; return k.r * 3 + ((k.hit || 0) * (k.times || 1) * (k.all ? 1.3 : 1) * S.atk + (k.block || 0) * .9 * S.def + (k.tangle || 0) * 2.5 * (k.all ? 1.6 : 1) * S.yarn + (k.purr || 0) * 3 * S.def) / Math.max(.7, k.cost) + (k.draw || 0) * 2 + (k.energy || 0) * 3 + (k.bold || 0) * 3 + (k.hab ? 6 : 0) - t.deck.length * .3 - same * .3; }
  const home = level => ({ have: {}, pieces: {}, lv: Object.fromEntries(Object.keys(PATH).map(k => [k, level])) });
  function run(t, rec) {
    const h = home(0); takePack(t, between(0, 2), h); t.data = null;
    for (;;) {
      const cols = reachable(t), hp = t.hp / t.max, w = c => { const x = t.map[t.row + 1][c].type; return Math.random() * 2 + ({ rest: hp < .5 ? 9 : 3, shop: t.fish > 40 && S.buys ? 5 : 2, event: 4, stash: 9, fight: hp < .5 ? 2 : 4, elite: hp < .5 ? -1 + S.risk * 2 : 2 + S.risk * 5 })[x] || 0; }, col = cols.map(c => [w(c), c]).sort((a, b) => b[0] - a[0])[0][1]; enterNode(t, col, h);
      if (t.phase === 'fight') {
        const hp0 = t.hp, ids = t.floor + 1 + ' ' + t.fight.kind + ' ' + t.fight.foes.map(e => e.id).join('+'), kind = t.fight.kind, n = fight(t), dead = t.hp <= 0 || n > 60, R = rec.rooms[ids] ??= { n: 0, loss: 0, die: 0, turns: 0 }; R.n++; R.loss += (hp0 - t.hp) / t.max; R.turns += n; rec.turns[kind][0] += n; rec.turns[kind][1]++; if (n > 60) rec.stuck++; if (dead) { R.die++; rec.die[t.floor + kind[0]] = (rec.die[t.floor + kind[0]] || 0) + 1; return; }
        rec.fights++; winFight(t, h); const d = t.data; for (const q of t.news || []) if (q.done) (rec.quests[q.id] ??= [0, 0])[1]++; t.news = []; if (d.quest) { takeQuest(t, d.quest); (rec.quests[d.quest] ??= [0, 0])[0]++; } if (d.pick) addCharm(t, S.err ? pickOne(d.pick) : d.pick.find(x => x !== 'sack')); if (d.cards.length) { const b = S.pick ? d.cards.reduce((a, c) => likes(t, c) > likes(t, a) ? c : a) : pickOne(d.cards); if (!S.pick || likes(t, b) > 5) t.deck.push(b); }
        if (d.kind === 'boss') { rec.floor[t.floor]++; if (t.floor && t.floor < 3) rec.gift[t.first][t.floor]++; rec.fish[t.floor] += t.fish; rec.bag[t.floor] += t.bag.length; if (d.last) return; nextFloor(t); const g = pickOne(t.data.gifts); if (g) { takeGift(t, g); if (t.floor === 1) { t.first = g; (rec.gift[g] ??= [0, 0, 0])[0]++; } } else { t.data = null; t.phase = 'map'; } continue; }
      } else if (t.phase === 'rest') { if (t.hp < t.max * S.nap) healTrip(t, Math.ceil(t.max * NAP * (rule(t, 'market') ? .7 : 1))); else improve(t); }
      else if (t.phase === 'stash') { t.bag.push(t.data.find); addCharm(t, pickOne(t.data.charms)); }
      else if (t.phase === 'event') { if (!t.data.meet) chooseEvent(t, S.risk > 0 ? 0 : S.risk < 0 ? 1 : between(0, 1), h); }
      else if (t.phase === 'shop' && Math.random() < S.buys) { const s = t.data; if (t.fish >= s.forget) { t.fish -= s.forget; forget(t, 'swat'); } for (const c of s.charms) if (t.fish >= c.price) { t.fish -= c.price; addCharm(t, c.id); } for (const c of s.cards) if (t.fish >= c.price && likes(t, c) > 8) { t.fish -= c.price; t.deck.push({ id: c.id, up: 0 }); } for (const c of s.treats) if (t.fish >= c.price && treatRoom(t) > 0) { t.fish -= c.price; addTreats(t, [c.id]); } }
      if (t.hp <= 0) return; t.data = null; t.phase = 'map'; 
    }
  }
  // Home, gear and what he brings, for an average level.
  function strength(level, build, extra, weapon) {
    const [g, f] = BUILDS[build], top = s => topLevel(s), b = {}, gear = [], own = n => Math.floor(Math.max(1, Math.min(n, 600)));
    for (const s in SLOT_BONUS) { const n = Math.min(top(s), own(level * f)); addBonus(b, levelBonus(s, n)); for (const id of PATH[s].flat()) if (ITEM[id].r > 3 && n > ITEM[id].r * LEVELS && SPECIAL[id][1]) addBonus(b, SPECIAL[id][1](grown(id, n))); }
    for (const s of GEAR) { const n = Math.min(top(s), own(level * g)); if (n) gear.push(gearPower(s, n, [], s === 'weapon' ? weapon : '')); }
    addBonus(b, { hp: (level ? 20 : 5) + Math.floor(Math.sqrt(level)) }); const r = extra.food ?? Math.min(5, Math.floor(level / 100)); for (let i = extra.dinners || 0; i > 0; i--) addBonus(b, DINNER[r]); if (extra.rested) addBonus(b, restedBonus(Math.max(1, level), extra.rested));
    return { b, gear };
  }
  self.play = ({ level, depth, style, N }) => {
    S = STYLES[style]; const out = {};
    for (let i = 0; i < N; i++) {
      const build = level ? Object.keys(BUILDS)[i % 3] : 'even', extra = Object.keys(EXTRAS)[Math.floor(i / 3) % Object.keys(EXTRAS).length], arms = PATH.weapon.flat().filter(id => ALLARMS || ITEM[id].r <= Math.max(0, tierOf(Math.max(1, Math.min(600, level * BUILDS[build][0]))))), weapon = pickOne(arms), { b, gear } = strength(level, build, EXTRAS[extra], weapon);
      const t = newTrip(b, gear, depth); if (EXTRAS[extra].boosts) for (const id of shuffle(Object.keys(BOOSTS)).slice(0, EXTRAS[extra].boosts)) { addBonus(t.bonus, BOOSTS[id].b || {}); if (BOOSTS[id].b?.hp) growMax(t, BOOSTS[id].b.hp); if (BOOSTS[id].charm) addCharm(t, BOOSTS[id].charm === 1 ? rollCharms(t, 1)[0] : BOOSTS[id].charm); }
      const key = [level, depth, style, build, extra, gear.length ? `${ITEM[weapon].kind} ${ITEM[weapon].r} ${weapon}` : '-'].join('|'), rec = out[key] ??= { key, n: 0, floor: [0, 0, 0, 0], fish: [0, 0, 0, 0], bag: [0, 0, 0, 0], fights: 0, gift: {}, quests: {}, turns: { fight: [0, 0], elite: [0, 0], boss: [0, 0] }, stuck: 0, die: {}, rooms: {} }; rec.n++; run(t, rec);
    }
    return Object.values(out);
  };
}
function report(all) {
  const add = (a, b) => { for (const k in b) if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k]; else if (b[k] && typeof b[k] === 'object') a[k] = add(a[k] || (Array.isArray(b[k]) ? [] : {}), b[k]); return a; };
  const table = (name, at) => { const g = {}; for (const r of all) { const k = at(r.key.split('|')); if (k != null) add(g[k] ??= {}, r); } console.log(`\n${name.padEnd(26)}   runs   floor 1   2    3    4 | turns: fight  trouble  boss | gold after 1 / 3 / 4`); for (const [k, r] of Object.entries(g)) { const p = i => (Math.round(100 * r.floor[i] / r.n) + '%').padStart(5), t = x => r.turns[x][1] ? (r.turns[x][0] / r.turns[x][1]).toFixed(1).padStart(6) : '     -', q = i => r.floor[i] ? Math.round(r.fish[i] / r.floor[i]) : '-'; console.log(k.padEnd(26), String(r.n).padStart(6), '  ', p(0), p(1), p(2), p(3), ' |     ', t('fight'), t('elite'), t('boss'), ' |', q(0), q(2), q(3), r.stuck ? `STUCK ${r.stuck}` : ''); } };
  all.sort((a, b) => { const x = a.key.split('|'), y = b.key.split('|'); return x[0] - y[0] || x[1] - y[1]; });
  table('average level and depth', k => `level ${k[0]}, depth ${+k[1] + 1}`); if (process.env.SHOW !== 'short') { table('playstyle', k => k[2]); table('build', k => +k[0] ? k[3] : null); table('brings along', k => k[4]); table('kind of weapon', k => k[5] === '-' ? null : k[5].split(' ')[0]); }
  if (process.env.SHOW === 'weapons') { all.sort((a, b) => a.key.split('|')[5] < b.key.split('|')[5] ? -1 : 1); table('weapon', k => k[5] === '-' ? null : k[5]); }
  if (process.env.SHOW === 'gifts') {
    const g = {}, q = {}; for (const r of all) { add(g, r.gift); add(q, r.quests); }
    console.log('\nfirst gift    runs  floor 2   floor 3'); for (const [k, [n, a, b]] of Object.entries(g).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0])) console.log(k.padEnd(10), String(n).padStart(7), (100 * a / n).toFixed(0).padStart(7) + '%', (100 * b / n).toFixed(0).padStart(8) + '%');
    console.log('\nquest      taken    done'); for (const [k, [n, a]] of Object.entries(q)) console.log(k.padEnd(10), String(n).padStart(5), (100 * a / n).toFixed(0).padStart(6) + '%');
  }
  if (process.env.SHOW === 'rooms') { const g = {}; for (const r of all) add(g, r.rooms); for (const [k, r] of Object.entries(g).sort()) console.log(k.padEnd(40), String(r.n).padStart(6), 'loses', (100 * r.loss / r.n).toFixed(0) + '%', ' fails', (100 * r.die / r.n).toFixed(0) + '%', ' turns', (r.turns / r.n).toFixed(1)); }
  console.log('\nruns in all:', all.reduce((s, r) => s + r.n, 0));
}
