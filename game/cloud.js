// The save in Game Center. In the iPhone app the player signs in with Game Center, and Apple keeps the save in the player's own iCloud:
// a new iPhone goes on where the old one was. It talks to app/ios/App/App/GameCenterPlugin.swift. In a browser this file does nothing.
// Every save that is kept has a name of its own (id) and knows the ones before it (past). S.cloud remembers the last one this phone sent or got,
// so it is always clear if the save in Game Center is newer, older, or if two phones both went on by themselves. Only then the player has to choose.
const Cloud = {
  EVERY: 18e4, G: null, api: null, state: 'none', who: null, kept: 0, failed: false, ready: false, many: false, busy: false, next: 0, options: null,
  // What makes two saves different. Time that passes by itself does not count.
  FIELDS: ['xp', 'fish', 'lv', 'have', 'pieces', 'ing', 'open', 'bosses', 'flights', 'gifts', 'slept', 'trinkets', 'bday', 'boost', 'lunch', 'decor', 'friends', 'sets', 'trip', 'top', 'week', 'sky', 'wind', 'prize', 'feats', 'stash'],
  sig(s) { let a = 5381, b = 52711; const t = JSON.stringify(this.FIELDS.map(k => s[k] ?? null)); for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
  blank: s => !s.flights && !s.bosses && !s.trip && s.xp < 10,   // nothing to lose yet
  load(raw) { return raw && typeof raw.p === 'string' && typeof raw.id === 'string' && typeof raw.sig === 'string' ? { p: raw.p, id: raw.id, sig: raw.sig, past: Array.isArray(raw.past) ? raw.past.filter(x => typeof x === 'string').slice(0, 12) : [] } : null; },
  get seen() { const c = this.G.S.cloud; return c && c.p === this.who?.id ? c : null; },
  changed() { return this.seen ? this.sig(this.G.S) !== this.seen.sig : !this.blank(this.G.S); },

  init(G) {
    this.G = G; const c = window.Capacitor; this.api = c?.isNativePlatform?.() && c.Plugins?.GameCenter || null; if (!this.api) return; this.state = 'wait';
    try { this.api.addListener('player', p => this.signed(p)); } catch {} this.api.signIn().then(p => this.signed(p)).catch(() => this.signed({}));
    setInterval(() => this.check(), 2000); document.addEventListener('visibilitychange', () => { if (document.hidden) this.push(); else this.next = 0; });
  },
  signed(p) {
    if (p?.signedIn && this.who?.id === p.id) return; this.who = p?.signedIn ? { id: String(p.id), name: String(p.name || '') } : null; this.state = this.who ? 'in' : 'out';
    this.ready = this.failed = false; this.options = null; this.kept = this.next = 0; this.G.redraw(); Ranks.signed(); Feats.send(); if (this.who) this.check();
  },
  check() {
    if (document.hidden || this.state !== 'in') return; Ranks.prize(); if (this.options) { if (this.G.free()) this.settle(); return; }
    if (Date.now() >= this.next) { this.next = Date.now() + this.EVERY; this.sync(); }
  },
  // Looks what is in Game Center, and then sends the save if this phone has something new.
  async sync() {
    if (this.busy || !this.who) return; this.busy = true; const me = this.who;
    try {
      let l = await this.read(); if (!l.length) { await new Promise(r => setTimeout(r, 1500)); l = await this.read(); }   // right after signing in, the first answer can be empty although there is a save
      if (this.who !== me) { this.busy = false; return; } this.failed = false; this.many = l.length > 1; const seen = this.seen, old = new Set([...(seen ? [seen.id, ...seen.past] : []), ...l.flatMap(x => x.past)]);
      let news = l.filter((x, i) => !old.has(x.id) && l.findIndex(y => y.sig === x.sig) === i); const same = news.find(x => x.sig === this.sig(this.G.S));
      if (same) { this.note(same); news = news.filter(x => x !== same); if (!news.length) this.kept = Date.now(); }
      this.ready = true; this.options = news.length ? news : null;
    } catch { this.failed = true; }
    this.busy = false; this.G.redraw(); if (this.options) { if (this.G.free()) this.settle(); } else if (!this.failed) await this.push();
  },
  async read() {
    return (await this.api.load()).saves.map(x => { try { const d = JSON.parse(x.data), save = Keep.valid(d.save); return save && typeof d.id === 'string' ? { id: d.id, at: +d.at || 0, sig: String(d.sig), past: Array.isArray(d.past) ? d.past : [], device: String(x.device || ''), save } : null; } catch { return null; } }).filter(Boolean).sort((a, b) => b.at - a.at);
  },
  note(x) { this.G.S.cloud = { p: this.who.id, id: x.id, sig: this.sig(this.G.S), past: [x.id, ...x.past].slice(0, 12) }; this.G.save(); },
  async push(force = false) {
    if (this.busy || !this.ready || !this.who || this.options || !force && !this.changed()) return; this.busy = true; const S = this.G.S, me = this.who, past = this.seen?.past || [], x = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), at: Date.now(), sig: this.sig(S), past };
    try {
      const { cloud, ...save } = S; await this.api.save({ data: JSON.stringify({ v: 1, ...x, save }), resolve: this.many }); this.failed = false; this.kept = Date.now(); this.many = false;
      if (this.who === me) { this.G.S.cloud = { p: me.id, id: x.id, sig: x.sig, past: [x.id, ...past].slice(0, 12) }; this.G.save(); }
    } catch { this.failed = true; }
    this.busy = false; this.G.redraw();
  },
  // There is something new in Game Center: take it when nothing gets lost here, and otherwise let the player choose.
  settle() { if (this.options.length === 1 && !this.changed()) this.take(0); else this.G.ask(); },
  take(i) {
    const l = this.options, x = l[i]; if (!l) return; this.options = null; const c = this.seen, past = [...new Set([...l.flatMap(y => [y.id, ...y.past]), ...(c ? [c.id, ...c.past] : [])])].filter(id => id !== x?.id);
    if (x) { this.G.adopt(x.save, this.changed()); this.note({ id: x.id, past }); this.kept = Date.now(); if (this.many) this.push(true); }
    else { this.G.aside(l[0].save); this.G.S.cloud = { p: this.who.id, id: l[0].id, sig: '', past: [l[0].id, ...past].slice(0, 12) }; this.G.save(); this.push(true); }   // this phone wins
  },
  status() { return { none: '', wait: '', out: 'Not signed in', in: this.failed ? 'Check it' : 'On' }[this.state]; },
  ago(t) { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} ${m === 1 ? 'minute' : 'minutes'} ago` : new Date(t).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); },
  esc: t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  page() {
    if (this.state === 'none' && window.Capacitor?.isNativePlatform?.()) return '<p>This version of the app has no Game Center. Your save is only on this phone. Copy the code below now and then, and keep it somewhere safe.</p>';
    if (this.state === 'none') return '<p>In the iPhone app, Game Center keeps your save. Get a new iPhone, sign in, and Balou goes on where you were.</p>';
    if (this.state === 'wait') return '<p>Signing in...</p>';
    if (this.state === 'out') return '<p>You are not signed in, so your save is only on this iPhone.</p><p class="inset">Open the Settings app of your iPhone, tap Game Center and sign in. Then come back here.</p>';
    return `<p>Signed in as <b>${this.esc(this.who.name)}</b>. Your save is kept by itself, and a new iPhone goes on where you were.</p>${this.failed ? '<p class="inset">Your save could not reach Game Center. Check your internet, and that iCloud Drive is on in the Settings app, under your name. The game tries again by itself.</p>' : `<p>Last kept: ${this.kept ? this.ago(this.kept) : 'not yet'}.</p>`}<button class="btn go wide" data-do="cloudnow">Keep it now</button>`;
  },
  choice(card) { return `<p>Balou played on two devices. Which game do you go on with?</p>${card('here', 'This iPhone', this.G.S, this.G.S.at)}${(this.options || []).map((x, i) => card(i, x.device || 'Game Center', x.save, x.at)).join('')}<p class="small">You can still get the other one back in the menu, under Game Center.</p>`; },
};
