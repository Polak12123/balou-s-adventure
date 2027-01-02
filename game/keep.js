// A second copy of the save in the iPhone's own storage. iOS may clear the storage of web pages when a phone is short of space, and this copy stays.
// It also keeps the save of the last day he played before today, for when a save is damaged. In a browser this does nothing.
const Keep = {
  EVERY: 1e4, store: null, ready: false, found: {}, key: '', next: 0, busy: null, day: '',
  valid(s) { try { const x = typeof s === 'string' ? JSON.parse(s) : s; return x && typeof x === 'object' && x.needs && typeof x.needs === 'object' ? x : null; } catch { return null; } },
  // Reads the copies before the game starts. When that fails, nothing is written either, so that a good copy is never lost.
  async open(key) {
    const c = window.Capacitor; this.key = key; this.store = c?.isNativePlatform?.() && c.Plugins?.Preferences || null; if (!this.store) return;
    const get = async k => (await this.store.get({ key: k })).value;
    for (let i = 0; i < 3 && !this.ready; i++) try { this.found = { now: await get(key), old: await get(key + '.day'), day: await get(key + '.date') }; this.day = this.found.day || ''; this.ready = true; } catch { await new Promise(r => setTimeout(r, 200)); }
  },
  // The newest good save of the two, and otherwise the one from an earlier day. unsure: the last time there was no save here and the copy could not be read, so the game that began then does not count.
  best(local) {
    const flag = this.key + '.unsure', copy = this.valid(this.found.now); try { if (this.store && !this.ready && !this.valid(local)) localStorage.setItem(flag, '1'); else if (this.ready && localStorage.getItem(flag)) { localStorage.removeItem(flag); if (copy) local = null; } } catch {}
    const l = [local, this.found.now].map(s => this.valid(s)).filter(Boolean).sort((a, b) => (b.at || 0) - (a.at || 0)); return l[0] || this.valid(this.found.old);
  },
  // Writes now and then, and always when the game goes to the background.
  put(text) {
    if (!this.ready || !document.hidden && Date.now() < this.next) return; this.next = Date.now() + this.EVERY; const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, set = (key, value) => this.store.set({ key, value });
    const before = this.day !== day && this.valid(this.found.now) ? this.found.now : null; this.day = day; this.found.now = text;
    this.busy = Promise.resolve(this.busy).then(async () => { if (before) await set(this.key + '.day', before); await set(this.key, text); await set(this.key + '.date', day); }).catch(() => {});
  },
};
