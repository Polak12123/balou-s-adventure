// Achievements. Most of them read the save, so what a player did before counts too. The rest is counted from now on in S.tally.
// S.feats: when each one was reached. Each gives a little gold, once. In the iPhone app they also go to Game Center, as balou.<id>, see achievements.md in the folder app.
const topLv = S => Math.max(...Object.values(S.lv)), tasted = S => FINDS.filter(i => i.slot === 'food' && S.seen[i.id]).length, bestFlight = S => S.top[0]?.n || 0;
// [id, name, what to do, gold, how far (S, tally), how much is needed, secret]
const FEATS = {
  'In the air': [
    ['takeoff', 'Paper wings', 'Fly for the first time.', 10, S => S.flights, 1],
    ['next', 'New neighbours', 'Fly from one place into the next.', 20, S => +S.top.some(x => x.to !== x.p), 1],
    ['fly25', 'Above the fence', 'Fly through 25 gates in one flight.', 25, bestFlight, 25],
    ['fly50', 'Look, no paws!', 'Fly through 50 gates in one flight.', 60, bestFlight, 50],
    ['fly100', 'Frequent flyer', 'Fly through 100 gates in one flight.', 200, bestFlight, 100],
    ['flights', 'He knows the way', 'Fly 100 times.', 100, S => S.flights, 100],
    ['town', 'The whole town', 'Open every place on the map.', 150, S => S.open, ORDER.length],
  ],
  'In the kitchen': [
    ['cook', 'Better than kibble', 'Cook a dinner.', 10, (S, t) => Math.max(t.cook || 0, tasted(S)), 1],
    ['cook50', 'Head chef', 'Cook 50 dinners.', 75, (S, t) => t.cook || 0, 50],
    ['menu', 'The full menu', 'Have every dinner once, from common to godlike.', 150, tasted, 6],
    ['rainbow', 'Taste the rainbow', 'Give Balou a rainbow dinner.', 150, (S, t) => t.rainbow || 0, 1],
  ],
  'At home': [
    ['purr', 'Professional cuddler', 'Get 100 hearts by stroking Balou.', 40, (S, t) => t.hearts || 0, 100],
    ['toy', 'Got it!', 'Let him catch his dragonfly 100 times.', 40, (S, t) => t.caught || 0, 100],
    ['bed', 'Hard at work', 'Collect the best rewards from his bed.', 25, (S, t) => t.bed || 0, 1],
    ['dressed', 'Catwalk', 'Let him wear a collar, a hat, an outfit and boots together.', 25, S => ['collar', 'cape', 'wear', 'boots'].filter(k => S.decor[k]).length, 4],
    ['level10', 'Dressed up', 'Reach level 10.', 50, S => levelAt(S.xp).l, 10],
    ['level50', 'A cat of the world', 'Reach level 50.', 200, S => levelAt(S.xp).l, 50],
    ['rare', 'Something green', 'Make a piece of gear or furniture rare.', 30, S => Math.min(topLv(S), LEVELS + 1), LEVELS + 1],
    ['legend', 'Red carpet', 'Make a piece of gear or furniture legendary.', 200, topLv, LEVELS * 4 + 1],
    ['page', 'Glue on his paws', 'Fill a page of the scrapbook.', 75, S => S.sets.length, 1],
  ],
  'Nine Lives Below': [
    ['fight', 'First scratch', 'Win a fight.', 10, (S, t) => Math.max(t.won || 0, S.trinkets.length, S.bosses), 1],
    ['fight100', 'The terror of the cellar', 'Win 100 fights.', 100, (S, t) => t.won || 0, 100],
    ['full', 'Full Balou', 'Play a devious, a playful and a sweet card in one turn, 25 times.', 40, (S, t) => t.full || 0, 25],
    ['clean', 'Not a scratch', 'Win a fight without losing health.', 25, (S, t) => t.clean || 0, 1],
    ['boss', 'Pick on your own size', 'Beat a boss.', 50, S => Math.max(S.trinkets.length, S.bosses), 1],
    ['deep', 'Further down', 'Open level 6.', 150, S => S.bosses + 1, 6],
    ['first', 'Meet the family', 'Beat the First Cat.', 150, S => +S.trinkets.includes('firstcat'), 1],
    ['shelf', 'A full shelf', 'Bring home a souvenir from every boss.', 200, S => S.trinkets.length, Object.keys(TRINKETS).length],
  ],
  'Secret': [
    ['pot', 'It was like that already', 'See what happened to the pot.', 75, (S, t) => t.pot || 0, 1, true],
    ['close', 'One life left', 'Beat a boss with 5 health or less.', 100, (S, t) => t.close || 0, 1, true],
    ['sleepy', 'Nobody saw that', 'Lose a run in Nine Lives Below.', 10, (S, t) => t.lost || 0, 1, true],
    ['salad', 'Eat your greens', 'Let him eat as much of the plant as he can.', 25, (S, t) => t.salad || 0, 1, true],
    ['night', 'Three in the morning', 'Play between 3 and 4 at night.', 33, () => +(new Date().getHours() === 3), 1, true],
    ['cake', 'Cake!', "Visit Balou on his birthday.", 50, () => +(Year.day() === 'birthday'), 1, true],
  ],
};
const FEAT = Object.values(FEATS).flat();
const Feats = {
  G: null, queue: [], timer: 0, sending: false,
  load: raw => Object.fromEntries(FEAT.filter(f => Number.isFinite(raw?.[f[0]])).map(f => [f[0], raw[f[0]]])),
  loadTally: raw => Object.fromEntries(Object.entries(raw || {}).filter(([, n]) => Number.isFinite(n) && n > 0)),
  has: id => !!Feats.G.S.feats[id], done: () => FEAT.filter(f => Feats.has(f[0])).length,
  count(k, n = 1) { const t = this.G?.S?.tally; if (t) t[k] = (t[k] || 0) + n; Wishes.count(k, n); },
  // Waits for a quiet moment.
  say(text) { this.queue.push(text); this.timer ||= setInterval(() => { if (this.queue.length) { if (!this.G.free()) return; this.G.toast(this.queue.shift(), 4000); this.G.hud(); } if (!this.queue.length) { clearInterval(this.timer); this.timer = 0; } }, 600); },
  // After a fight that was won, while the fight is still there.
  won(t) { this.count('won'); if (!t.fight.hurt) this.count('clean'); if (t.fight.kind === 'boss' && t.hp <= 5) this.count('close'); },
  // Runs with every save. Only looks at what is still open.
  check() {
    const S = this.G?.S; if (!S) return; const l = FEAT.filter(f => !S.feats[f[0]] && f[4](S, S.tally) >= f[5]); if (!l.length) return;
    let gold = 0; for (const f of l) { S.feats[f[0]] = Date.now(); gold += f[3]; } S.fish += gold;
    this.say(l.length > 2 ? `${l.length} achievements for what you already did! +${gold} gold` : l.map(f => `Achievement: ${f[1]}! +${f[3]} gold`).join(' ')); this.send();
  },
  // Game Center gets the whole list: it knows itself which ones are new. Not when this save belongs to another player.
  async send() { const me = Cloud.who, S = this.G?.S; if (!me || !Cloud.api.achieve || S.cloud && S.cloud.p !== me.id) return; const ids = Object.keys(S.feats).map(x => 'balou.' + x); if (ids.length) try { await Cloud.api.achieve({ ids }); } catch {} },
  row([id, name, text, gold, far, need, secret]) {
    const S = this.G.S, at = S.feats[id], n = Math.min(need, far(S, S.tally)); if (secret && !at) return '<li class="no"><i>?</i><span><b>A secret</b><small>Balou is not telling.</small></span></li>';
    return `<li class="${at ? 'on' : 'no'}"><i>${pic(icon(at ? 'trophy' : 'lock'))}</i><span><b>${name}</b><small>${text}</small>${!at && need > 1 ? this.G.bar(n, need, `${Math.floor(n)} of ${need}`, '#4fa04a') : ''}</span><em>${gold}<small>${at ? 'got it' : 'gold'}</small></em></li>`;
  },
  page() { return `<p>${this.done()} of ${FEAT.length} done. Each one gives a little gold.</p>${Object.entries(FEATS).map(([k, l]) => `<div class="shead"><b>${k}</b><small>${l.filter(f => this.has(f[0])).length} of ${l.length}</small></div><ol class="ranks feats">${l.map(f => this.row(f)).join('')}</ol>`).join('')}`; },
};
