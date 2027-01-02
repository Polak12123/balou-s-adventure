// The leaderboard for flying. "My flights" are the ten best flights in this save. "Everyone" is the ranking in Game Center, which only the iPhone app can read,
// see app/ios/App/App/GameCenterPlugin.swift. One number counts: the most gates in one flight, wherever he took off. Both start again every Monday at 0:00 UTC.
// Flying fish can only be won here: once a week for SKY.goal gates in one flight, and once for each of the SKY.best best players of the week. SKY.dinner of them cook the rainbow dinner, the best there is.
const SKY = { goal: 100, gives: 1, best: 5, dinner: 3 };
ITEMS.push(ITEM.skyfish = { slot: 'food', id: 'skyfish', name: 'Rainbow dinner', r: 5, sky: true });   // added after the finds were listed, so it is never found, traded or asked for in the scrapbook
const Ranks = {
  WEEK: 6048e5, MONDAY: 3456e5,   // the first Monday after 1 January 1970
  SIZE: 10, G: null, tab: 'mine', last: 0, state: '', all: null, sent: 0, sentIn: 0, asked: 0, again: 0, won: null,
  // A flight: n gates, from place p to place to, at a moment (0 when it was not written down).
  valid: x => x && Number.isFinite(x.n) && x.n > 0 && x.p in PLACES ? { n: Math.floor(x.n), p: x.p, to: x.to in PLACES ? x.to : x.p, at: Number.isFinite(x.at) ? x.at : 0 } : null,
  sort: l => l.sort((a, b) => b.n - a.n || a.at - b.at).slice(0, Ranks.SIZE),
  // Older saves only know the best flight from each place.
  load(raw, best) { return this.sort((Array.isArray(raw) ? raw : Object.entries(best).map(([p, n]) => ({ n, p }))).map(this.valid).filter(Boolean)); },
  now: () => Math.floor((Date.now() - Ranks.MONDAY) / Ranks.WEEK),   // the number of this week
  ends: () => (Ranks.now() + 1) * Ranks.WEEK + Ranks.MONDAY,
  // His week: the best flight in it, and if the goal is paid out.
  loadWeek: raw => raw && Number.isFinite(raw.id) && Number.isFinite(raw.n) ? { id: raw.id, n: raw.n, paid: !!raw.paid } : { id: 0, n: 0, paid: false },
  week() { const S = this.G.S; if (S.week.id < this.now()) S.week = { id: this.now(), n: 0, paid: false }; return S.week; },   // a clock that is set back does not give a second goal
  // Writes a flight down. Gives its number in the list, or 0 when it is not in there.
  add(n, p, to) { const S = this.G.S, x = this.valid({ n, p, to, at: Date.now() }); this.last = 0; if (!x) return 0; S.top = this.sort([...S.top, x]); const i = S.top.indexOf(x) + 1; if (i) this.last = x.at; const w = this.week(); if (x.n > w.n) { w.n = x.n; this.send(); } return i; },
  // Pays the goal of this week, once. Gives the number of flying fish.
  goal() { const w = this.week(); if (w.paid || w.n < SKY.goal) return 0; w.paid = true; this.G.S.sky += SKY.gives; return SKY.gives; },
  // Sends his best flight of this week. Not when this save belongs to another player of Game Center.
  async send() {
    const me = Cloud.who, S = this.G?.S; if (!me || !S) return; const { id, n } = this.week(); if (this.sentIn !== id) { this.sentIn = id; this.sent = 0; } if (n <= this.sent || S.cloud && S.cloud.p !== me.id) return;
    this.sent = n; try { await Cloud.api.score({ gates: n }); if (Cloud.who === me) this.all = null; } catch { if (Cloud.who === me) this.sent = 0; }
  },
  signed() { this.sent = this.asked = this.again = 0; this.all = this.won = null; this.state = ''; this.send(); },
  // Looks once a week if he was one of the best five of last week, an hour after it ended. First the save has to be the right one, see cloud.js.
  async prize() {
    const me = Cloud.who, S = this.G.S; if (!me || !Cloud.ready || Cloud.busy || Cloud.options || S.cloud && S.cloud.p !== me.id) return;
    if (this.won) { if (this.G.free()) this.pay(); return; }
    const id = this.now(); if (this.asked === id || S.prize >= id - 1 || Date.now() < this.again || Date.now() < this.ends() - this.WEEK + 36e5) return; this.asked = id;
    try { const r = await Cloud.api.lastweek(); if (Cloud.who === me && r.rank > 0 && r.rank <= SKY.best && Math.round((r.start - this.MONDAY) / this.WEEK) === id - 1) this.won = { id: id - 1, rank: r.rank, gates: r.gates }; }
    catch { if (Cloud.who === me) { this.asked = 0; this.again = Date.now() + 3e5; } }
  },
  pay() { const S = this.G.S, w = this.won; this.won = null; if (S.prize >= w.id) return; S.prize = w.id; S.sky += SKY.gives; this.paid = w; this.G.save(); this.G.prize(); },
  prizePage() { const w = this.paid; return `<div class="goal"><i>${pic(icon(w.rank < 4 ? 'medal' + w.rank : 'trophy'))}</i><span><b>Number ${w.rank} of all players!</b><small>With ${w.gates} gates in one flight, Balou was one of the five best flyers of last week.</small></span></div><div class="purse"><span>${pic(icon('sky'))}+${SKY.gives}<small>flying fish</small></span></div><p>${SKY.dinner} flying fish make a rainbow dinner, the best dinner there is.</p>`; },
  async read() {
    const me = Cloud.who; if (!me || this.state === 'busy') return; this.state = 'busy'; await this.send();
    try { const r = await Cloud.api.ranking({ count: this.SIZE }); if (Cloud.who !== me) return; this.all = r; this.state = ''; } catch { if (Cloud.who !== me) return; this.state = 'failed'; } this.G.redraw();
  },
  row: (nr, name, small, n, on) => `<li class="${on ? 'on' : ''}"><i>${nr < 4 ? pic(icon('medal' + nr)) : nr}</i><span><b>${name}</b>${small ? `<small>${small}</small>` : ''}</span><em>${n}<small>${n === 1 ? 'gate' : 'gates'}</small></em></li>`,
  mine() {
    const l = this.G.S.top; if (!l.length) return '<p>No flights yet. Go outside and fly through a gate, and it is written down here.</p>';
    return `<ol class="ranks">${l.map((x, i) => { const now = x.at && x.at === this.last; return this.row(i + 1, x.to === x.p ? PLACES[x.p].name : `${PLACES[x.p].name} to ${PLACES[x.to].name.toLowerCase()}`, now ? 'Your last flight' : x.at ? new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '', x.n, now); }).join('')}</ol>`;
  },
  everyone() { return `<p>The ${SKY.best} best players of the week each win ${SKY.gives} flying fish.</p>${this.others()}`; },
  others() {
    if (Cloud.state === 'none') return '<p>This opens when the game is in the App Store: then you see the best flyers of all players here, through Game Center.</p>';
    if (Cloud.state !== 'in') return `<p>${Cloud.state === 'wait' ? 'Signing in...' : 'Sign in with Game Center to see the best flyers: open the Settings app of your iPhone and tap Game Center.'}</p>`;
    if (this.state === 'failed') return '<p>The leaderboard could not be reached. Check your internet.</p><button class="btn wide" data-do="ranksagain">Try again</button>';
    const r = this.all; if (!r) return '<p>Looking who flies the furthest...</p>'; if (!r.list?.length) return '<p>Nobody has flown this week yet. The first place is free!</p>';
    const row = x => this.row(+x.rank, Cloud.esc(x.name), [x.me && 'That is you', x.rank <= SKY.best && `Wins ${SKY.gives} flying fish`].filter(Boolean).join('. '), Math.floor(+x.gates) || 0, x.me);
    return `<ol class="ranks">${r.list.map(row).join('')}${r.me && !r.list.some(x => x.me) ? `<li class="gap">...</li>${row({ ...r.me, me: true })}` : ''}</ol>`;
  },
  goalBox() {
    const w = this.week(), left = Math.ceil((this.ends() - Date.now()) / 36e5), time = left > 24 ? `${Math.floor(left / 24)} ${left < 48 ? 'day' : 'days'}` : `${left} ${left === 1 ? 'hour' : 'hours'}`;
    return `<div class="goal"><i>${pic(icon('sky'))}</i><span><b>${w.paid ? 'Goal reached!' : `Goal of the week: ${SKY.goal} gates`}</b><small>${w.paid ? `You got ${SKY.gives} flying fish. ${SKY.dinner} make a rainbow dinner.` : `Fly them in one flight and get ${SKY.gives} flying fish. ${SKY.dinner} make a rainbow dinner, better than any other.`}</small>${this.G.bar(Math.min(w.n, SKY.goal), SKY.goal, '', '#5b9fd6')}<small>Best of this week: ${w.n}. New week in ${time}.</small></span></div>`;
  },
  page() {
    if (this.tab === 'all' && Cloud.state === 'in' && !this.all && !this.state) this.read();
    return `<div class="tabs">${[['mine', 'My flights'], ['all', 'Everyone']].map(([id, n]) => `<button class="btn" data-do="ranks-${id}" aria-pressed="${id === this.tab}">${n}</button>`).join('')}</div>${this.goalBox()}<div class="shead"><b>${this.tab === 'all' ? 'The best flights of this week' : 'Your best flights ever'}</b></div>${this.tab === 'all' ? this.everyone() : this.mine()}`;
  },
};
ICON.trophy = () => make(22, 21, p => { p.line([[4, 3], [1, 4], [2, 8], [6, 10]], '#d39a22', 2).line([[17, 3], [20, 4], [19, 8], [15, 10]], '#d39a22', 2).poly([[5, 1], [16, 1], [15, 9], [12, 12], [9, 12], [6, 9]], '#ffc93c').rect(5, 1, 12, 2, '#ffe9a0').rect(7, 4, 2, 5, '#fff3c4').rect(14, 4, 1, 5, '#d39a22').rect(10, 12, 2, 4, '#d39a22').rect(7, 15, 8, 2, '#ffc93c').rect(5, 17, 12, 3, '#8a4f2a').rect(5, 17, 12, 1, '#c98a4a'); });
for (const [n, c] of [[1, '#ffc93c'], [2, '#c9d3dd'], [3, '#d98d54']]) ICON['medal' + n] = () => make(17, 21, p => { p.poly([[3, 0], [7, 0], [9, 8], [6, 9]], '#d8333f').poly([[13, 0], [9, 0], [7, 8], [10, 9]], '#3b5b9f').ell(8, 13, 6.5, 6.5, c, tone(c, -1), tone(c, 1)); for (const [x, y, w, h] of { 1: [[8, 10, 1, 7], [7, 11, 1, 1], [7, 16, 3, 1]], 2: [[6, 10, 4, 1], [9, 11, 1, 2], [7, 13, 2, 1], [6, 14, 1, 2], [6, 16, 4, 1]], 3: [[6, 10, 4, 1], [9, 11, 1, 5], [7, 13, 2, 1], [6, 16, 4, 1]] }[n]) p.rect(x, y, w, h, tone(c, -3)); });
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
// A small fish with wings, with a band of every colour.
function skyFish(p, x, y) {
  p.poly([[x - 6, y], [x - 11, y - 5], [x - 11, y + 5]], RAINBOW[5]).line([[x - 11, y - 5], [x - 11, y + 5]], '#c4b0ff').ell(x, y, 7.5, 4.6, '#fff');
  for (let i = -8; i <= 8; i++) for (let j = -5; j <= 5; j++) if (p.get(x + i, y + j) === '#fff') p.set(x + i, y + j, tone(RAINBOW[Math.max(0, Math.min(5, Math.floor((7.5 - i) / 2.6)))], j < -2 ? 1 : j > 2 ? -1 : 0));
  p.poly([[x + 1, y - 1], [x - 5, y - 9], [x - 4, y - 1]], '#eaf6ff').line([[x + 1, y - 2], [x - 5, y - 9]], '#fff').line([[x - 1, y - 2], [x - 4, y - 5]], '#a9cdea').rect(x + 4, y - 2, 2, 2, '#fff').set(x + 5, y - 1, INK);
}
ICON.sky = () => make(25, 21, p => { skyFish(p, 14, 11); p.dots([[21, 3], [20, 4], [21, 4], [22, 4], [21, 5], [3, 18], [22, 18]], '#fff3a8'); });
ART.skyfish = [36, 28, p => { for (const [i, c] of RAINBOW.entries()) for (let a = 0; a <= 60; a++) { const q = Math.PI * a / 60, r = 15 - i; p.set(18 - Math.cos(q) * r, 17 - Math.sin(q) * r, c); } p.ell(18, 23, 16, 4, '#fff', '#d5cbea'); skyFish(p, 18, 18); p.ell(8, 23, 2.4, 1.6, '#6db24a', '#3f8a42').ell(28, 23, 2.4, 1.6, '#ff8fb5', '#c65a86').dots([[4, 4], [31, 5], [18, 8]], '#ffe28a'); }];
