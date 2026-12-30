// Notifications. The bell at home lists everything that is ready, and a message slides in when something new comes up while playing.
// In the iPhone app (built with Capacitor and its Local Notifications plugin) the phone also shows messages while the game is closed.
// They are planned on the phone itself, so there is no server and nothing leaves the device. game.js tells what is ready and when, see readyNow() and later().
const Notice = {
  // What can be switched off. id: name, explanation
  KINDS: { rewards: ['Rewards', 'His bed is full, or a level gift is waiting'], needs: ['Balou needs you', 'He is hungry, or wants to play or cuddle'], open: ['New things to get', 'All pieces of an item, or a new place'], boosts: ['Boosts', 'The stall can show other boosts again'], days: ['Special days', 'Holidays and his birthday'], miss: ['Balou misses you', 'After 3 and 7 days without a visit'] },
  NIGHT: [22, 9], GAP: 30 * 6e4,   // no messages between these hours, and at least half an hour between two
  G: null, phone: null, perm: '', want: '', up: null, gone: 0, sent: '', busy: false,
  // told: what a message was shown for. read: what was seen under the bell. off: kinds that are switched off. asked: he was asked once if the phone may show messages
  fresh: () => ({ told: {}, read: {}, off: [], slide: true, phone: true, night: true, asked: false }),
  load(raw) {
    const n = this.fresh(); if (!raw || typeof raw !== 'object') return n; for (const k of ['told', 'read']) for (const [id, key] of Object.entries(raw[k] || {})) if (typeof key === 'string') n[k][id] = key;
    if (Array.isArray(raw.off)) n.off = raw.off.filter(k => this.KINDS[k]); for (const k of ['slide', 'phone', 'night', 'asked']) if (typeof raw[k] === 'boolean') n[k] = raw[k]; return n;
  },
  get n() { return this.G.S.notes; },
  list() { return this.G.ready().filter(x => !this.n.off.includes(x.kind) && !(x.once && this.n.read[x.id] === x.key)); },
  unread() { return this.list().filter(x => this.n.read[x.id] !== x.key).length; },
  readAll() { for (const x of this.G.ready()) this.n.told[x.id] = this.n.read[x.id] = x.key; this.hide(); },
  init(G) {
    this.G = G; this.check(true); this.findPhone(); setInterval(() => this.check(), 2000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.plan(); else this.clear(); });
  },
  // Looks for something new. quiet: at the start of the game the bell is enough.
  check(quiet = false) {
    if (document.hidden) return; const ready = this.G.ready(), now = new Set(ready.map(x => x.id)), all = this.list(); for (const k of ['told', 'read']) for (const id in this.n[k]) if (!now.has(id)) delete this.n[k][id];
    if (this.up && this.up !== 'example' && !all.some(x => x.id === this.up)) this.hide();
    const news = all.filter(x => this.n.told[x.id] !== x.key && this.n.read[x.id] !== x.key); if (quiet) { for (const x of news) this.n.told[x.id] = x.key; return; }
    this.plan(); if (!this.G.free()) return; if (this.want) { const id = this.want; this.want = ''; return this.G.go(id); }
    if (this.phone && this.perm === 'prompt' && !this.n.asked && this.G.known()) { this.n.asked = true; this.G.save(); return this.G.ask(); }
    const x = news[0]; if (!x || this.up) return; this.n.told[x.id] = x.key; if (this.n.slide) this.show(x);
  },

  /* the phone */
  async findPhone() {
    const c = window.Capacitor, p = c?.isNativePlatform?.() && c.Plugins?.LocalNotifications; if (!p) return;
    try { p.addListener('localNotificationActionPerformed', a => { this.want = a.notification?.extra?.go || 'home'; }); this.phone = p; await this.permission(); this.clear(); } catch { this.phone = null; }
  },
  async permission() { try { const s = (await this.phone.checkPermissions()).display; this.perm = s === 'prompt-with-rationale' ? 'prompt' : s; } catch { this.perm = 'denied'; } this.G.redraw(); },
  // The iPhone only asks once. After a no, it can only be changed in the settings of the phone.
  async allow() { this.n.asked = true; try { await this.phone.requestPermissions(); } catch {} await this.permission(); if (this.perm === 'granted') { this.n.phone = true; this.sent = ''; this.plan(); } this.G.save(); return this.perm === 'granted'; },
  // Messages that already arrived are no longer needed once the game is open.
  clear() { if (!this.phone) return; this.phone.removeAllDeliveredNotifications?.().catch(() => {}); this.permission(); },
  // Which messages come, and when, if the game is closed now. Never at night, never two at once.
  coming(now = Date.now()) {
    const [from, to] = this.NIGHT, out = []; let last = 0;
    const day = t => { if (!this.n.night) return t; const d = new Date(t), h = d.getHours(); if (h < from && h >= to) return t; if (h >= from) d.setDate(d.getDate() + 1); d.setHours(to, 0, 0, 0); return d.getTime(); };
    const l = this.G.later(now).filter(x => x.at > now && !this.n.off.includes(x.kind)).map(x => ({ ...x, moved: day(x.at) })).filter(x => !(x.soon && x.moved !== x.at)).sort((a, b) => a.moved - b.moved || a.id - b.id);
    for (const x of l) { const at = Math.max(x.moved, last + this.GAP); if (day(at) !== at) continue; last = at; out.push({ id: x.id, at: Math.ceil(at / 6e4) * 6e4, title: x.title, body: x.text, go: x.go }); } return out;
  },
  // Gives the plan to the phone, only when it changed.
  async plan() {
    if (!this.phone || this.busy || this.perm !== 'granted') return; const l = this.n.phone ? this.coming() : [], key = JSON.stringify(l); if (key === this.sent) return; this.busy = true;
    try {
      const old = (await this.phone.getPending()).notifications.map(x => ({ id: x.id })); if (old.length) await this.phone.cancel({ notifications: old });
      if (l.length) await this.phone.schedule({ notifications: l.map(x => ({ id: x.id, title: x.title, body: x.body, schedule: { at: new Date(x.at), allowWhileIdle: true }, sound: 'default', foreground: false, isExactNotification: false, threadIdentifier: 'balou', extra: { go: x.go } })) }); this.sent = key;
    } catch { this.sent = ''; }
    this.busy = false;
  },

  /* the message that slides in */
  show(x) {
    let b = document.getElementById('note'); if (!b) { b = document.createElement('div'); b.id = 'note'; b.setAttribute('role', 'status'); document.getElementById('stage').append(b); }
    b.innerHTML = `<button class="body" data-note="${x.id}"><i class="im">${x.icon}</i><span><b>${x.title}</b><small>${x.text}</small></span></button><button class="shut" data-note="shut" aria-label="Close this message">x</button>`;
    b.offsetWidth; b.classList.add('in'); this.up = x.id; clearTimeout(this.gone); this.gone = setTimeout(() => this.hide(), 7000); this.G.sound();
  },
  hide() { this.up = null; clearTimeout(this.gone); document.getElementById('note')?.classList.remove('in'); },

  example() { this.show({ id: 'example', icon: this.G.ic('bell'), title: 'Meow!', text: 'This is how a message from Balou looks.' }); },
  async tap(id) {
    if (id === 'example') return this.example(); if (id === 'allow') { const ok = await this.allow(); this.G.done(ok); return; }
    if (['slide', 'phone', 'night'].includes(id)) this.n[id] = !this.n[id]; else if (this.KINDS[id]) this.n.off = this.n.off.includes(id) ? this.n.off.filter(k => k !== id) : [...this.n.off, id]; this.G.save(); this.G.redraw(); this.plan();
  },

  /* the pages */
  page() {
    const l = this.list();
    return `${l.length ? l.map(x => `<button class="btn opt up notice" data-note="${x.id}"><i class="im">${x.icon}</i><span><b>${x.title}</b><small>${x.text}</small></span><i class="go-on">&gt;</i></button>`).join('') : `<div class="quiet">${this.G.cat()}<p>All quiet. Balou has everything he needs.</p></div>`}<button class="btn wide" data-do="open-notify">Choose your notifications</button>`;
  },
  settings(toggle) {
    const no = this.phone && this.perm === 'denied', ask = this.phone && this.perm === 'prompt';
    const phone = no ? '<p class="inset">Your iPhone does not allow messages from Balou. You can change that in the Settings app, under Notifications.</p>' : ask ? '<button class="btn go wide" data-do="notice-allow">Allow messages on this iPhone</button>'
      : `${toggle('notice-phone', 'On your iPhone', this.n.phone, 'When the game is closed')}${toggle('notice-night', 'Quiet at night', this.n.night, `Between ${this.NIGHT[0]}:00 and ${this.NIGHT[1]}:00 nothing comes in`)}${this.phone ? '' : '<p class="inset">Messages on the phone start working in the iPhone app.</p>'}`;
    return `<div class="shead"><b>Where</b></div>${toggle('notice-slide', 'In the game', this.n.slide, 'A message slides in at the top')}${phone}<div class="shead"><b>About what</b></div>${Object.entries(this.KINDS).map(([k, [name, note]]) => toggle('notice-' + k, name, !this.n.off.includes(k), note)).join('')}<button class="btn wide" data-do="notice-example">Show an example</button>`;
  },
};
ICON.bell = () => make(28, 28, p => {
  p.rect(12, 2, 4, 4, '#ffd34a').ell(14, 14, 8, 9, '#ffc93c', '#c97a1c', '#fff0a8').poly([[6, 14], [22, 14], [25, 22], [3, 22]], '#ffc93c').rect(3, 21, 22, 2, '#d98a24').rect(8, 9, 2, 10, '#fff0a8').rect(19, 10, 2, 11, '#e09a28').ell(14, 25, 3, 2, '#c97a1c');
});
