// Three small wishes every day: one from Balou, one from Felix and one from Mickey. Together they bring a present: gold, ingredients, and something Balou stole.
// S.wish: the day, the three wishes, what happened today, and presents that are still wrapped. Skipping a day costs nothing, and a present waits until it is opened. S.stash: the things he stole.
// [id, what to do, what it is about, how much is needed, where the button goes, when it can be asked, what they say]
const bestGates = S => Math.max(0, ...Object.values(S.best)), WISHES = {
  balou: [
    ['hearts', n => `Stroke Balou until he gives ${n} hearts.`, () => 10, 'love', () => 1, ["I have a spot. Behind the ear. It is urgent.", "I was good all night. Mostly. Cuddle me."]],
    ['caught', n => `Let him catch his dragonfly ${n} times.`, () => 6, 'fun', () => 1, ["The dragonfly looked at me. It knows what it did.", "My paws are bored. Bored paws do things."]],
    ['fed', () => 'Give Balou his dinner.', () => 1, 'food', S => S.full < Date.now() + 2 * 36e5, ["I would like to discuss dinner.", "I can hear the bowl calling."]],
    ['do-window', () => 'Tap the window and watch the birds with him.', () => 1, 'notnow', () => 1, ["There is a bird. It owes me money.", "Window time. Bring snacks."]],
    ['do-rug', () => 'Tap the rug and let him roll on it.', () => 1, 'notnow', () => 1, ["The rug has too little hair on it. I can fix that."]],
    ['do-toy', () => 'Tap his toy on the floor and let him hunt it.', () => 1, 'notnow', () => 1, ["It moved. I saw it move.", "I let it win yesterday. Never again."]],
    ['do-corner', () => 'Tap the climbing corner and let him scratch.', () => 1, 'notnow', () => 1, ["My claws have an appointment."]],
    ['dress', () => 'Give Balou another look: a hat, a collar or something else.', () => 1, 'looktab', S => GEAR.some(k => ITEMS.filter(i => i.slot === k && S.have[i.id]).length > 1), ["I want to look like somebody who gets extra dinner.", "Dress me. I have plans."]],
  ],
  felix: [
    ['flights', n => n > 1 ? `Fly ${n} times.` : 'Take Balou flying.', S => S.flights ? 3 : 1, 'town', () => 1, ["Outside! Outside! Outside!", "Again! And then again after that!"]],
    ['gates', n => `Fly through ${n} gates in one flight.`, S => Math.max(5, Math.min(40, Math.round(bestGates(S) * .5))), 'town', S => bestGates(S) > 5, ["Go FAR today! I'll run along underneath!", "I bet you can do it with your eyes closed! Don't, though!"]],
    ['found', (n) => `Find ${n} ingredients while flying.`, S => 12 + 4 * Math.min(5, S.open), 'town', S => S.flights > 4, ["Fill your cheeks! I mean your bag!", "Bring back SO much. I'll help carry. I'll help eat."]],
    ...ORDER.slice(1).map((p, k) => ['at-' + p, () => `Start a flight at the ${PLACES[p].name.toLowerCase().replace(/^the /, '')}.`, () => 1, 'town', S => S.open > k + 1, [`I dreamt about the ${PLACES[p].name.toLowerCase().replace(/^the /, '')}! Go look if it's still there!`]]),
  ],
  mickey: [
    ['cook', () => 'Cook a dinner in the kitchen.', () => 1, 'kitchen', () => 1, ["A proper meal. Not just licking the spoon.", "Cook something. The kitchen is getting dusty."]],
    ['claim', () => 'Collect what Balou dreamt of in his bed.', () => 1, 'bed', S => S.flights > 0, ["Check his bed. He hides things in his sleep.", "Somebody should empty that bed."]],
    ['up', () => 'Upgrade something in the shop.', () => 1, 'shop', (S, G) => G.canUp(), ["Gold does nothing in a jar. Spend some on the room.", "A better bed is never a mistake. I have tested many."]],
    ['won', n => `Win ${n} fights in Nine Lives Below.`, () => 3, 'cave', S => S.tally.won > 0 || S.bosses > 0, ["They are getting noisy below. Have a word with them.", "Three fights, then home. I will keep your place warm."]],
    ['full', n => `Play all three kinds of cards in one turn, ${n} times.`, () => 3, 'cave', S => S.tally.full > 2, ["Devious, playful and sweet, in one turn. That is the whole Balou."]],
  ],
};
const WISHED = Object.fromEntries(Object.entries(WISHES).flatMap(([who, l]) => l.map(w => [w[0], { who, w }])));

/* ---------- what he stole ---------- */
const STASH = {
  spoon:   ['Soup spoon', 'There was soup on it. There was.', p => p.ell(5, 5, 4, 4.4, '#b9c4d4', '#8a95ac', '#fff').ell(5, 5, 2, 2.4, '#dfe6ef').line([[8, 8], [15, 15]], '#b9c4d4', 2).line([[8, 8], [14, 14]], '#f4f8fc')],
  key:     ["Somebody's key", 'It opens something. Balou hopes it is the fridge.', p => p.ell(5, 5, 4.4, 4.4, '#ffc93c', '#c98a1c', '#fff1a8').ell(5, 5, 1.6, 1.6, null).line([[8, 8], [15, 15]], '#e0a42a', 2).rect(13, 11, 3, 2, '#c98a1c').rect(10, 13, 2, 3, '#c98a1c')],
  button:  ['Big red button', 'He pressed it and nothing happened. He keeps pressing it.', p => p.rect(1, 10, 15, 5, '#8a93a8').rect(1, 10, 15, 1, '#dfe6ef').rect(1, 14, 15, 1, '#57607a').ell(8, 7, 5.4, 4.4, '#e8402f', '#a82030', '#ff9a86').rect(3, 8, 11, 2, '#c92c36')],
  glasses: ['Reading glasses', 'Now he looks clever. He still cannot read.', p => { for (const x of [4, 12]) p.ell(x, 9, 4, 4, '#5a3026').ell(x, 9, 2.7, 2.7, '#bfe8f4').rect(x - 2, 7, 2, 1, '#fff'); p.rect(7, 8, 3, 1, '#5a3026').line([[1, 7], [1, 3]], '#8a4f2a').line([[15, 7], [15, 3]], '#8a4f2a'); }],
  duck:    ['Rubber duck', 'It squeaked at him first.', p => p.ell(8, 11, 7, 4, '#ffd23c', '#dd9a1c', '#fff1a0').ell(6, 5, 3.8, 3.8, '#ffd23c', '#e0a42a', '#fff1a0').poly([[15, 6], [16, 11], [11, 10]], '#ffd23c').rect(0, 5, 3, 2, '#f07a2a').rect(5, 4, 1, 2, '#3a2038').ell(10, 11, 2.6, 1.6, '#e8b02a')],
  bell:    ['Bicycle bell', 'Somewhere, a bicycle is very quiet.', p => p.ell(8, 9, 6.6, 6, '#b9c4d4', '#7f8aa4', '#fff').rect(1, 11, 15, 5, null).rect(1, 10, 15, 2, '#8a95ac').rect(6, 12, 5, 3, '#4a5068').rect(12, 7, 4, 2, '#e8402f').ell(8, 3, 1.5, 1.2, '#dfe6ef')],
  wool:    ['Ball of wool', 'Half a sweater is still attached to it, somewhere.', p => { p.ell(8, 8, 6.6, 6.6, '#e0567c', '#a82f58', '#ff9ab4'); p.line([[3, 6], [9, 3]], '#ffb8c8').line([[2, 9], [12, 4]], '#c43f68').line([[4, 12], [14, 7]], '#ffb8c8').line([[8, 14], [14, 10]], '#c43f68').line([[11, 14], [16, 15]], '#e0567c'); }],
  pen:     ['The good pencil', 'There is always one that is sharp. It lives here now.', p => p.line([[3, 13], [13, 3]], '#3a6ac0', 3).line([[3, 12], [12, 3]], '#8ab4f0').line([[13, 4], [15, 2]], '#ffc93c', 2).poly([[1, 16], [2, 12], [5, 15]], '#fff1d6').set(1, 15, '#2a2038')],
  cookie:  ['Most of a cookie', 'It was a whole cookie when he found it.', p => { p.ell(8, 8, 7, 6.8, '#d99a52', '#a8652c', '#f4c888').ell(14, 3, 4, 4, null).ell(16, 8, 2.4, 2, null); for (const [x, y] of [[5, 5], [9, 7], [4, 10], [8, 12], [12, 11], [8, 3]]) p.rect(x, y, 2, 2, '#5a2f22'); }],
  remote:  ['Remote control', 'Nobody has changed the channel since.', p => { p.rect(4, 0, 9, 17, '#4a4560').rect(4, 0, 2, 17, '#6f6a8a').rect(7, 2, 3, 2, '#e8402f'); for (const y of [6, 9, 12]) for (const x of [6, 9]) p.rect(x, y, 2, 2, '#c5c0d8'); p.rect(7, 14, 3, 1, '#7ae06a'); }],
  lemon:   ['A lemon', 'He regrets this one.', p => p.ell(8, 9, 6.6, 5, '#ffe14a', '#d9aa1c', '#fffbb0').rect(0, 8, 2, 2, '#e8c02a').rect(15, 8, 2, 2, '#e8c02a').ell(11, 3, 3, 1.6, '#6db24a').set(5, 7, '#fff').set(6, 6, '#fff')],
  glove:   ['One glove', 'The other one is safe. For now.', p => { for (const x of [3, 6, 9]) p.rect(x, 1 + Math.abs(x - 6) / 3, 2, 7, '#4a9a8a').rect(x, 1 + Math.abs(x - 6) / 3, 1, 7, '#8ad4c0'); p.rect(3, 6, 9, 6, '#4a9a8a').rect(3, 6, 1, 6, '#8ad4c0').line([[12, 10], [15, 6]], '#4a9a8a', 2).rect(3, 12, 9, 4, '#f4e0c0').rect(5, 12, 1, 4, '#d0b48c').rect(8, 12, 1, 4, '#d0b48c'); }],
  horse:   ['Chess horse', 'The king gave up after this.', p => p.poly([[5, 13], [6, 9], [3, 9], [2, 7], [7, 2], [9, 1], [12, 4], [13, 9], [12, 13]], '#f0dcb8').poly([[10, 2], [12, 4], [13, 9], [12, 13], [10, 13], [11, 8]], '#c8a878').rect(3, 13, 11, 3, '#f0dcb8').rect(3, 15, 11, 1, '#b08c5c').rect(7, 5, 1, 2, '#3a2038')],
  peg:     ['Clothes peg', 'The only thing he stole that bites back.', p => p.line([[5, 1], [7, 15]], '#dca866', 3).line([[12, 1], [10, 15]], '#b87a3c', 3).line([[4, 1], [6, 14]], '#f8d8a0').rect(5, 6, 8, 3, '#9aa6ba').rect(5, 6, 8, 1, '#fff')],
  bulb:    ['A bright idea', 'It was not his idea, but he has it now.', p => p.ell(8, 6, 5.8, 5.8, '#ffe97a', '#f0b83a', '#fffde0').line([[6, 7], [8, 9], [10, 7]], '#d9822b').rect(6, 11, 5, 4, '#9aa6ba').rect(6, 12, 5, 1, '#5f6a84').rect(7, 15, 3, 1, '#4a4560')],
  puzzle:  ['Puzzle piece', 'The last one, of course.', p => p.rect(2, 5, 11, 11, '#4da3d9').rect(2, 5, 11, 1, '#a5dcf8').rect(2, 5, 1, 11, '#a5dcf8').ell(7, 3.4, 2.2, 2.4, '#4da3d9').ell(14, 10, 2.2, 2.2, '#4da3d9').ell(7, 15, 2, 2, null).rect(4, 11, 3, 1, '#2f7ab0').rect(9, 8, 3, 1, '#2f7ab0')],
  cup:     ['Tiny teacup', 'Pushed off the table, then adopted.', p => p.ell(13, 8, 3, 3, '#f7f2ea').ell(13, 8, 1.4, 1.4, null).poly([[2, 4], [13, 4], [12, 11], [9, 13], [5, 13], [3, 11]], '#f7f2ea').poly([[10, 4], [13, 4], [12, 11], [9, 13]], '#cfc6d6').rect(2, 4, 11, 1, '#a8623a').ell(6, 8, 1.6, 1.6, '#ff8fa3').rect(2, 14, 12, 2, '#9fc4e0')],
  sausage: ['Emergency sausage', 'Only for emergencies. He has about nine a day.', p => p.line([[3, 5], [5, 10], [9, 12], [13, 11]], '#c8523a', 5).line([[3, 4], [5, 8], [9, 10], [13, 9]], '#f08a66', 1).rect(1, 1, 2, 2, '#8a3424').rect(15, 11, 2, 2, '#8a3424')],
  mouse:   ["Felix's mouse", 'Felix gave it to him. Felix does not know that yet.', p => p.ell(8, 10, 6, 4, '#a9a4bc', '#7a7490', '#d8d4e6').ell(4, 6, 2.4, 2.4, '#a9a4bc').ell(4, 6, 1.2, 1.2, '#ff9fb4').rect(1, 10, 2, 1, '#ff7f9f').rect(4, 9, 1, 2, '#2a2038').line([[13, 11], [16, 8], [15, 4]], '#ff9fb4').rect(7, 12, 5, 1, '#e8402f')],
  blanket: ["Corner of Mickey's blanket", 'Mickey knows. Mickey says he can keep it.', p => { p.poly([[2, 3], [14, 1], [16, 13], [9, 15], [1, 13]], '#5b82c0').poly([[14, 1], [16, 13], [12, 14]], '#42649c'); p.line([[3, 7], [15, 5]], '#ffe0a0').line([[2, 11], [15, 10]], '#ffe0a0').line([[7, 3], [6, 14]], '#9ab8e4').line([[11, 2], [11, 14]], '#9ab8e4'); }],
  dice:    ['Lucky dice', 'It always lands on dinner.', p => p.poly([[2, 5], [9, 2], [15, 5], [8, 8]], '#fff').poly([[2, 5], [8, 8], [8, 15], [2, 12]], '#f0e6dc').poly([[15, 5], [8, 8], [8, 15], [15, 12]], '#c8bcc8').rect(8, 4, 2, 1, '#e8402f').rect(4, 8, 1, 2, '#3a2038').rect(5, 11, 1, 2, '#3a2038').rect(11, 9, 1, 2, '#3a2038').rect(13, 9, 1, 2, '#3a2038').rect(10, 12, 1, 1, '#3a2038')],
  ribbon:  ['Ribbon from a present', 'The present was fine too.', p => p.poly([[8, 7], [1, 2], [1, 11]], '#9a6ad0').poly([[8, 7], [15, 2], [15, 11]], '#8455bc').line([[2, 3], [7, 6]], '#cdaaf0').line([[14, 3], [9, 6]], '#b48ae0').poly([[7, 8], [3, 16], [6, 15]], '#8455bc').poly([[9, 8], [13, 16], [10, 15]], '#7246a8').rect(6, 5, 4, 4, '#b48ae0')],
  hairtie: ['Hair tie', 'Number 37. Nobody asks where the others are.', p => p.ell(8, 8, 7, 6, '#ff7fa8', '#c8487a', '#ffc0d4').ell(8, 8, 4, 3.2, null).rect(6, 1, 5, 3, '#ffd34a').rect(6, 1, 5, 1, '#fff3b0')],
  star:    ['Star from the tree', 'The tree was basically handing it to him.', p => p.poly([[8, 0], [10.5, 5.5], [16, 6], [12, 10], [13.5, 16], [8, 12.6], [2.5, 16], [4, 10], [0, 6], [5.5, 5.5]], '#ffc93c').poly([[8, 0], [8, 12], [2.5, 16], [4, 10], [0, 6], [5.5, 5.5]], '#ffe27a').rect(6, 7, 1, 2, '#5a3026').rect(9, 7, 1, 2, '#5a3026')],
};
const lootPic = id => catCache['ls' + id] ??= make(19, 19, p => { const q = new Px(17, 17); STASH[id][2](q); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) p.set(x + 1, y + 1, q.get(x, y)); });

const Wishes = {
  G: null,
  fresh: () => ({ day: '', l: [], c: {}, done: 0, waiting: 0, opened: 0 }),
  load(raw) {
    const w = this.fresh(), n = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; if (!raw || typeof raw !== 'object') return w;
    w.waiting = n(raw.waiting); w.opened = n(raw.opened); if (typeof raw.day !== 'string' || !Array.isArray(raw.l) || raw.l.length !== 3 || !raw.l.every(x => WISHED[x?.id] && n(x.n) > 0)) return w;
    w.day = raw.day; w.l = raw.l.map(x => ({ id: x.id, n: n(x.n), ...x.ok ? { ok: 1 } : {} })); w.done = w.l.every(x => x.ok) ? 1 : 0; for (const k in raw.c || {}) if (n(raw.c[k])) w.c[k] = n(raw.c[k]); return w;
  },
  loadStash: raw => Array.isArray(raw) ? [...new Set(raw)].filter(x => STASH[x]) : [],
  date() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  // Three new ones on a new day, other ones than yesterday.
  today() {
    const S = this.G?.S; if (!S) return; const w = S.wish, day = this.date(); if (w.day === day) return; const old = w.l.map(x => x.id);
    w.l = Object.entries(WISHES).map(([who, l]) => { const can = S.flights || w.opened ? l.filter(x => x[4](S, this.G)) : l.slice(0, 1), other = can.filter(x => !old.includes(x[0])), x = pickOne(other.length ? other : can); return { id: x[0], n: x[2](S) }; });
    w.day = day; w.c = {}; w.done = 0; this.G.changed();
  },
  count(k, n = 1) { const w = this.G?.S?.wish; if (!w || !n) return; w.c[k] = (w.c[k] || 0) + n; this.check(); },
  most(k, n) { const w = this.G?.S?.wish; if (!w || !(n > (w.c[k] || 0))) return; w.c[k] = n; this.check(); },
  far: x => Math.min(x.n, Wishes.G.S.wish.c[x.id] || 0),
  check() {
    const S = this.G.S, w = S.wish, l = w.l.filter(x => !x.ok && this.far(x) >= x.n); if (!l.length) return;
    for (const x of l) { x.ok = 1; S.fish += 10; } const all = w.l.every(x => x.ok); if (all && !w.done) { w.done = 1; w.waiting++; this.hush(); }
    const who = { balou: "Balou's", felix: "Felix's", mickey: "Mickey's" }; Feats.say(all ? 'All three wishes came true! There is a present for Balou at home.' : `${l.map(x => who[WISHED[x.id].who]).join(' and ')} wish came true! +${l.length * 10} gold`); this.G.changed();
  },
  hush: () => { Feats.queue = Feats.queue.filter(t => !/wish(es)? came true/.test(t)); },   // news that is old by now
  left() { return this.G.S.wish.l.filter(x => !x.ok).length; },
  gold: l => 20 + 2 * l, food: l => 8 + Math.floor(l / 3),
  // Opens one present, and tells what was in it.
  open() {
    const S = this.G.S, w = S.wish; if (!w.waiting) return null; w.waiting--; w.opened++; this.hush(); const l = levelAt(S.xp).l, left = Object.keys(STASH).filter(x => !S.stash.includes(x)), id = left.length ? pickOne(left) : '';
    const got = { gold: this.gold(l) * (id ? 1 : 2), place: pickOne(ORDER.slice(0, S.open)), n: this.food(l), id }; S.fish += got.gold; S.ing[got.place] = (S.ing[got.place] || 0) + got.n; if (id) S.stash.push(id); return this.got = got;
  },
  button() { const w = this.G.S.wish, n = w.l.length - this.left(); return `<button class="btn cup wish ${w.waiting ? 'full' : ''}" data-do="open-wishes" aria-label="Wishes of today, ${n} of 3 came true${w.waiting ? ', a present is waiting' : ''}"><span class="${w.waiting ? 'hop' : ''}">${pic(icon(w.waiting ? 'gift' : 'wish'))}</span><i>${w.l.map(x => `<u class="${x.ok ? 'on' : ''}"></u>`).join('')}</i></button>`; },
  page() {
    const S = this.G.S, w = S.wish, done = !this.left();
    return `<p>${done ? 'Everybody is happy today. Tomorrow there are three new wishes.' : 'Make all three come true for a present. Inside is also something that Balou stole.'}</p>${w.waiting ? `<button class="btn go wide big" data-do="unwrap">${pic(icon('gift'))}${w.waiting > 1 ? `Open a present (${w.waiting})` : 'Open the present'}</button>` : ''}
      <div class="wishes">${w.l.map(x => { const { who, w: d } = WISHED[x.id], say = d[5][(w.day.length + x.id.length + +w.day.split('-')[2]) % d[5].length]; return `<button class="${x.ok ? 'on' : ''}" ${x.ok ? 'disabled' : `data-wish="${d[3] === 'notnow' ? d[0] : d[3]}"`}>${pic(portrait(who))}<span><b>${d[1](x.n)}</b><small>${say}</small>${x.n > 1 && !x.ok ? this.G.bar(this.far(x), x.n, `${this.far(x)} of ${x.n}`, '#4fa04a') : ''}</span><em>${x.ok ? pic(icon('tick')) : '&gt;'}</em></button>`; }).join('')}</div>
      <button class="btn wide" data-do="open-stash">${S.stash.length ? pic(lootPic(S.stash.at(-1))) : ''}What Balou stole: ${S.stash.length} of ${Object.keys(STASH).length}</button>`;
  },
  gotPage() {
    const g = this.got, d = STASH[g.id], n = `<div class="purse"><span>${pic(icon('coin'))}+${g.gold}</span><span>${pic(icon('ing-' + g.place))}+${g.n}</span></div>`;
    return `${d ? `<div class="loot"><i class="pop">${pic(lootPic(g.id), 'big')}</i><b>${d[0]}</b><small>${d[1]}</small></div><p class="mid">Straight into Balou's secret stash.</p>` : '<p class="mid">His stash is complete, so there was twice the gold in it.</p>'}${n}<button class="btn go wide" data-do="notnow">Thank you!</button><button class="btn wide" data-do="open-stash">His secret stash</button>`;
  },
  stashPage() { const S = this.G.S; return `<p>Balou finds things. Sometimes they were not lost. Every present of the day hides one more.</p><div class="grid two stash">${Object.entries(STASH).map(([id, d]) => S.stash.includes(id) ? `<div class="box"><span class="im">${pic(lootPic(id))}</span>${d[0]}<small>${d[1]}</small></div>` : '<div class="box no"><span class="im">?</span></div>').join('')}</div>`; },
};
ICON.wish = () => make(17, 17, p => p.poly([[8, 0], [10.5, 5.5], [16, 6], [12, 10], [13.5, 16], [8, 12.6], [2.5, 16], [4, 10], [0, 6], [5.5, 5.5]], '#ffc93c').poly([[8, 1], [8, 12], [3, 15], [4, 10], [1, 6], [6, 6]], '#ffe27a').rect(6, 5, 1, 2, '#fff'));
ICON.tick ??= () => make(14, 13, p => p.line([[2, 6], [5, 10], [11, 2]], '#4fa04a', 3).line([[2, 5], [5, 9], [11, 1]], '#a8e08a', 1));
