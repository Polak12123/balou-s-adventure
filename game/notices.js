// Messages on the iPhone while the game is closed. Inside the game nothing pops up.
// They need the iPhone app (folder app), built with Capacitor and its Local Notifications plugin. The phone keeps the plan itself, so there is no server
// and nothing leaves the device. later() in game.js tells what comes up and when. In a browser this file only keeps the settings.
const Notice = {
  // What can be switched off. id: name, explanation
  KINDS: { rewards: ['Rewards', 'His bed is full'], needs: ['Balou needs you', 'He is hungry, or wants to play or cuddle'], boosts: ['Boosts', 'The stall can show other boosts again'], days: ['Special days', 'Holidays and his birthday'], miss: ['Balou misses you', 'After 3 and 7 days without a visit'] },
  NIGHT: [22, 9], GAP: 30 * 6e4,   // no messages between these hours, and at least half an hour between two
  G: null, phone: null, perm: '', want: '', sent: '', busy: false,
  // on: the switch for all of them. off: kinds that are switched off. asked: he was asked once if the phone may show messages
  fresh: () => ({ on: true, night: true, off: [], asked: false }),
  load(raw) {
    const n = this.fresh(); if (!raw || typeof raw !== 'object') return n; if (Array.isArray(raw.off)) n.off = raw.off.filter(k => this.KINDS[k]);
    for (const k of ['on', 'night', 'asked']) if (typeof raw[k] === 'boolean') n[k] = raw[k]; return n;
  },
  get n() { return this.G.S.notes; },
  async init(G) {
    this.G = G; const c = window.Capacitor, p = c?.isNativePlatform?.() && c.Plugins?.LocalNotifications; if (!p) return;
    try { p.addListener('localNotificationActionPerformed', a => { this.want = a.notification?.extra?.go || 'home'; }); this.phone = p; await this.permission(); this.clear(); } catch { this.phone = null; return; }
    setInterval(() => this.check(), 2000); document.addEventListener('visibilitychange', () => { if (document.hidden) this.plan(); else this.clear(); });
  },
  // Keeps the plan up to date while he plays, goes to what a tapped message was about, and asks once if messages are welcome.
  check() {
    if (document.hidden) return; this.plan(); if (!this.G.free()) return; if (this.want) { const go = this.want; this.want = ''; return this.G.go(go); }
    if (this.perm === 'prompt' && !this.n.asked && this.G.known()) { this.n.asked = true; this.G.save(); this.G.ask(); }
  },
  async permission() { try { const s = (await this.phone.checkPermissions()).display; this.perm = s === 'prompt-with-rationale' ? 'prompt' : s; } catch { this.perm = 'denied'; } this.G.redraw(); },
  // The iPhone only asks once. After a no, it can only be changed in the settings of the phone.
  async allow() { this.n.asked = true; try { await this.phone.requestPermissions(); } catch {} await this.permission(); if (this.perm === 'granted') { this.n.on = true; this.sent = ''; this.plan(); } this.G.save(); this.G.done(this.perm === 'granted'); },
  // Messages that already arrived are no longer needed once the game is open.
  clear() { this.phone.removeAllDeliveredNotifications?.().catch(() => {}); this.permission(); },
  // Which messages come, and when, if the game is closed now. Never at night, never two at once.
  coming(now = Date.now()) {
    if (!this.n.on) return []; const [from, to] = this.NIGHT, out = []; let last = 0;
    const day = t => { if (!this.n.night) return t; const d = new Date(t), h = d.getHours(); if (h < from && h >= to) return t; if (h >= from) d.setDate(d.getDate() + 1); d.setHours(to, 0, 0, 0); return d.getTime(); };
    const l = this.G.later(now).filter(x => x.at > now && !this.n.off.includes(x.kind)).map(x => ({ ...x, moved: day(x.at) })).filter(x => !(x.soon && x.moved !== x.at)).sort((a, b) => a.moved - b.moved || a.id - b.id);
    for (const x of l) { const at = Math.max(x.moved, last + this.GAP); if (day(at) !== at) continue; last = at; out.push({ id: x.id, at: Math.ceil(at / 6e4) * 6e4, title: x.title, body: x.text, go: x.go }); } return out;
  },
  // Gives the plan to the phone, only when it changed.
  async plan() {
    if (!this.phone || this.busy || this.perm !== 'granted') return; const l = this.coming(), key = JSON.stringify(l); if (key === this.sent) return; this.busy = true;
    try {
      const old = (await this.phone.getPending()).notifications.map(x => ({ id: x.id })); if (old.length) await this.phone.cancel({ notifications: old });
      if (l.length) await this.phone.schedule({ notifications: l.map(x => ({ id: x.id, title: x.title, body: x.body, schedule: { at: new Date(x.at) }, sound: 'default', foreground: false, threadIdentifier: 'balou', extra: { go: x.go } })) }); this.sent = key;
    } catch { this.sent = ''; }
    this.busy = false;
  },
  tap(id) {
    if (id === 'allow') return this.allow(); if (id === 'on' || id === 'night') this.n[id] = !this.n[id]; else if (this.KINDS[id]) this.n.off = this.n.off.includes(id) ? this.n.off.filter(k => k !== id) : [...this.n.off, id];
    this.G.save(); this.G.redraw(); this.plan();
  },
  page(toggle) {
    if (this.phone && this.perm === 'denied') return '<p class="inset">Your iPhone does not allow messages from Balou. You can change that in the Settings app, under Notifications.</p>';
    if (this.phone && this.perm === 'prompt') return '<p>Balou can send you a message when the game is closed.</p><button class="btn go wide" data-do="notice-allow">Allow messages</button>';
    return `<p>Messages on your iPhone when the game is closed.</p>${toggle('notice-on', 'Messages from Balou', this.n.on)}${this.n.on ? `${toggle('notice-night', 'Quiet at night', this.n.night, `Nothing between ${this.NIGHT[0]}:00 and ${this.NIGHT[1]}:00`)}<div class="shead"><b>About what</b></div>${Object.entries(this.KINDS).map(([k, [name, note]]) => toggle('notice-' + k, name, !this.n.off.includes(k), note)).join('')}` : ''}${this.phone ? '' : '<p class="inset">They arrive once the game is on your iPhone as an app.</p>'}`;
  },
};
