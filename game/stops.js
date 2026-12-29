// Moments when Balou stops on a walk: forks in the road, a small game for every place, and sneaking past a dog.
// A game scores 0 to 3. Walk.finish(score) hands out the reward and he strolls on.
const ROUTES = {   // calm and bold decide who recommends it: Mickey likes the calm one, Felix the bold one
  calm: { name: 'Quiet street', text: 'A heart, and less trouble' },
  game: {},        // the name and text come from the game itself
  sneak: { name: 'Past the dog', text: 'Good loot, if he stays asleep' },
  busy: { name: 'Busy street', text: 'Better finds, but a goose lives there' },
};
const FORKS = [['game', 'sneak'], ['calm', 'game'], ['game', 'busy'], ['calm', 'sneak'], ['calm', 'busy']];
const PLACE_GAMES = { garden: ['dig', 'pounce'], park: ['dig', 'fish'], market: ['catch', 'cups'], harbour: ['fish', 'catch'], roofs: ['pounce', 'cups'], alley: ['cups', 'dig'] };

const Stops = {
  held: false,
  begin(id) {
    const s = Walk.s, st = s.stop = { id, t: 0, round: 0, won: [], phase: 'ready', wait: 0, at: Walk.catX() }; this.held = false; s.slide = 0; s.hop = -1;
    if (id === 'fork') {
      const seen = s.pair ?? -1; s.pair = s.forks++ ? (seen + 1 + Math.floor(Math.random() * (FORKS.length - 1))) % FORKS.length : 0;
      const list = PLACE_GAMES[s.place], game = list[s.games % list.length]; st.routes = FORKS[s.pair].map(r => ({ id: r, game: r === 'game' ? game : '', ...(r === 'game' ? { name: GAMES[game].name, text: GAMES[game].text } : ROUTES[r]) }));
    } else GAMES[id].start(st);
    Walk.onEvent('stop', id);
  },
  pick(i) {
    const s = Walk.s, r = s.stop?.routes?.[i]; if (!r) return; s.stop = null; s.route = r.id; s.luck = s.baseLuck + (r.id === 'busy' ? 1 : 0); s.eventAt = 0; s.next = 50;
    if (r.id === 'game') s.games++;
    if (r.id === 'game' || r.id === 'sneak') { s.event = r.game || 'sneak'; s.eventAt = s.time + 4; s.forkAt = 1e9; } else if (r.id === 'busy') { s.event = 'chase'; s.eventAt = s.time + 9; s.forkAt = 1e9; } else s.forkAt = s.time + 16;
    if (r.id === 'calm') s.objs.push({ kind: 'heart', id: 'heart', x: V.w + 24, y: 0, t: 0 });
    Walk.onEvent('go', r.id);
  },
  update(dt) {
    const st = Walk.s.stop; st.t += dt; if (st.id === 'fork') return;
    if (st.phase === 'done') { if ((st.wait -= dt) <= 0) Walk.finish(st.score); return; }
    if (st.phase === 'ready') { if (st.t > 1) { st.phase = 'play'; st.t = 0; GAMES[st.id].round?.(st); } return; }
    GAMES[st.id].update(st, dt);
  },
  // One round is over. After the last one the game ends by itself.
  next(st, ok) { st.won.push(ok); st.round++; Walk.onEvent(ok ? 'win' : 'miss'); if (st.round >= 3) this.end(st, st.won.filter(Boolean).length); else GAMES[st.id].round(st); },
  end(st, score) { st.score = score; st.phase = 'done'; st.wait = .9; },
  down(x, y) { const st = Walk.s.stop; this.held = true; if (st.phase === 'play') GAMES[st.id].down?.(st, x, y); },
  move(x, y) { const st = Walk.s.stop; if (st?.phase === 'play' && this.held) GAMES[st.id].move?.(st, x, y); },
  up() { const st = Walk.s?.stop; if (this.held && st?.phase === 'play') GAMES[st.id].up?.(st); this.held = false; },
  draw(t) {
    const s = Walk.s, st = s.stop, g = Walk.ground(); Walk.back(s.place, s.px + s.off, g, t);
    if (st.id === 'fork') {
      const x = Math.round(V.w * .5); box(x - 4, V.top + 6, 8, g - V.top, INK); box(x - 3, V.top + 7, 6, g - V.top - 2, '#a5703a'); box(x + 1, V.top + 7, 2, g - V.top - 2, '#7d5130'); shadow(x, g + 6, 10);
      shadow(st.at, g + 2, 15); stand(catSprite('balou', 'sit', 'open', Math.floor(t * 2.5) % 4), st.at, g + 6); return;
    }
    GAMES[st.id].draw(st, t, g);
    if (GAMES[st.id].round) for (let i = 0; i < 3; i++) { const x = V.w / 2 - 20 + i * 15, y = V.top + 4; box(x - 1, y - 1, 12, 12, INK); box(x, y, 10, 10, i < st.won.length ? st.won[i] ? '#7fe06a' : '#c93a4c' : '#fff6e4'); if (st.won[i]) { box(x + 2, y + 5, 2, 2, INK); box(x + 4, y + 6, 2, 2, INK); box(x + 6, y + 3, 2, 3, INK); } }
  },
  // Balou during a game.
  cat(x, y, pose, eyes = 'open', f = 0, lift = 0) { shadow(x, y - 4, 15 - lift / 7); stand(catSprite('balou', pose, eyes, f), x, y - lift); },
  // Small signs over heads: '!', '?' and 'z'.
  sign(ch, x, y, c = '#ffc93c') {
    const art = { '!': ['11', '11', '11', '00', '11'], '?': ['111', '001', '011', '000', '010'], z: ['111', '001', '010', '111'] }[ch], n = ch === 'z' ? 2 : 3;
    for (const [d, k] of [[1, INK], [0, c]]) art.forEach((r, j) => [...r].forEach((v, i) => +v && box(x + (i - r.length / 2) * n - d, y + j * n - d, n + d * 2, n + d * 2, k)));
  },
};

const GAMES = {
  /* Someone comes walking up. The talking happens in a sheet, see game.js. */
  friend: {
    hint: 'Someone is coming your way!',
    start(st) { st.who = Walk.s.meet; Walk.s.meet = ''; st.phase = 'play'; },
    update(st) { if (st.t > 1.5 && !st.open) { st.open = true; Walk.onEvent('meet', st.who); } },
    draw(st, t, g) {
      const k = Math.min(1, st.t / 1.2), x = V.w * .68 + (1 - k) * V.w * .5, sp = friendSprite(st.who, Math.floor(t * (k < 1 ? 7 : 2)) % 2);
      Stops.cat(st.at, g + 6, 'sit', st.open ? 'happy' : 'open', Math.floor(t * 2.5) % 4); shadow(x, g + 2, sp.width / 3); stand(sp, x, g + 6 - (k < 1 ? Math.floor(t * 7) % 2 * 3 : 0));
    },
  },
  /* Tap when the float goes under. Small wobbles are only nibbles. */
  fish: {
    name: 'Fishing spot', text: 'Hook a fish at the right moment', hint: 'Tap when the float goes under. Not at a little nibble!',
    start() {},
    round(st) { st.t = 0; st.nib = Array.from({ length: between(0, 2) }, (_, i) => 1.3 + i * .9 + Math.random() * .3); st.bite = 1.6 + st.nib.length * .95 + Math.random() * .8; st.step = 'wait'; st.x0 = V.w + 20; },
    update(st) {
      if (st.step === 'wait' && st.t > st.bite) { st.step = 'bite'; Walk.onEvent('alert'); }
      if (st.step === 'bite' && st.t > st.bite + .75) { st.step = 'gone'; st.t = 0; }
      if (st.step === 'got' && st.t > .8) Stops.next(st, true); else if (st.step === 'gone' && st.t > .8) Stops.next(st, false);
    },
    down(st) { if (st.step === 'bite') { st.step = 'got'; st.t = 0; } else if (st.step === 'wait' && st.t > .5) { st.step = 'gone'; st.t = 0; } },
    draw(st, t, g) {
      const x0 = Math.round(V.w * .46), fx = Math.round(V.w * .7), nib = st.step === 'wait' && st.nib?.some(n => st.t > n && st.t < n + .22), y = g + 14 + (st.step === 'bite' ? 7 : nib ? 2 : Math.floor(t * 2) % 2);
      box(x0 - 2, g - 6, V.w, V.h, INK); box(x0, g - 4, V.w, V.h, '#3a94c9'); for (let i = 0; i < 9; i++) box(x0 + 8 + (i * 31 + Math.floor(t * 5)) % (V.w - x0), g + 4 + i * 13 % 60, 9, 1, '#a5dcf4');
      Stops.cat(st.at, g + 6, 'sit', st.step === 'got' ? 'happy' : 'open', Math.floor(t * 2.5) % 4);
      const tip = [st.at + 40, g - 44 + (st.step === 'got' ? -6 : 0)], ln = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 0; i <= n; i++) box(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 1, 1, c); };
      ln([st.at + 14, g - 6], tip, '#8a5a34'); ln([st.at + 14, g - 7], [tip[0], tip[1] - 1], '#8a5a34');
      if (st.step === 'got') { const k = Math.min(1, st.t / .5), x = fx + (st.at + 16 - fx) * k, h = Math.sin(k * Math.PI) * 60; stand(icon('fish'), x, g + 10 - 20 * k - h); ln(tip, [x, g - 4 - 20 * k - h], '#fff'); return; }
      ln(tip, [fx, y - 8], '#ffffffb0');
      if (st.step === 'wait' && st.phase === 'play') { const k = Math.min(1, st.t / st.bite), x = fx + 6 + (1 - k) * 60 + Math.sin(st.t * 3) * 5; box(x - 8, g + 28, 16, 5, '#1f5f8a'); box(x + 8, g + 26, 4, 9, '#1f5f8a'); }
      box(fx - 3, y - 9, 7, 9, INK); box(fx - 2, y - 8, 5, 4, '#fff'); box(fx - 2, y - 5, 5, 4, '#e4574c'); box(fx - 9, g + 15, 19, 1, '#a5dcf4'); if (st.step === 'bite') { box(fx - 6, g + 14, 13, 8, '#3a94c9'); box(fx - 11, g + 13, 23, 2, '#fff'); Stops.sign('!', fx, g - 18); }
      if (st.step === 'gone') { box(fx - 14 + st.t * 60, g + 30, 14, 4, '#1f5f8a'); Stops.sign('?', st.at, g - 78, '#fff'); }
    },
  },
  /* Slide a finger left and right; Balou runs under the falling snacks. */
  catch: {
    name: 'Wobbly stall', text: 'Catch the falling snacks', hint: 'Slide your finger left and right. Balou follows it.', total: 10,
    start(st) { st.to = st.at; st.drops = []; st.n = 0; st.got = 0; st.due = 0; st.last = .5; st.f = 0; },
    update(st, dt) {
      const v = 165 * dt, d = st.to - st.at; st.run = Math.abs(d) > 2; if (st.run) { st.at += Math.max(-v, Math.min(v, d)); st.dir = d < 0; st.f += dt * 10; }
      if (st.n < this.total && (st.due -= dt) <= 0) { let x; do x = .14 + Math.random() * .72; while (Math.abs(x - st.last) < .15 || Math.abs(x - st.last) * V.w > 110); st.last = x; st.drops.push({ x: x * V.w, y: V.top + 26, id: pickOne(['fish', 'kibble', 'sardine']) }); st.n++; st.due = .95; }
      const g = Walk.ground(), fall = (g - V.top) / 2 * dt;
      for (const o of st.drops) { o.y += fall; if (o.y > g - 42 && o.y < g - 4 && Math.abs(o.x - st.at) < 24) { o.gone = true; st.got++; Walk.onEvent('bite'); } else if (o.y > g + 14) { o.gone = true; } }
      st.drops = st.drops.filter(o => !o.gone); if (st.n >= this.total && !st.drops.length) Stops.end(st, st.got >= 8 ? 3 : st.got >= 6 ? 2 : st.got >= 3 ? 1 : 0);
    },
    down(st, x) { st.to = Math.max(20, Math.min(V.w - 20, x)); }, move(st, x) { this.down(st, x); },
    draw(st, t, g) {
      const y = V.top + 18; box(6, y - 8, V.w - 12, 14, INK); for (let i = 0; i * 12 < V.w - 16; i++) box(8 + i * 12, y - 6, 12, 10 + i % 2 * 3, i % 2 ? '#fff' : '#e4574c');
      for (const o of st.drops) { const sp = o.id === 'fish' ? icon('fish') : itemSprite(o.id); const w = Math.min(24, sp.width), h = Math.round(sp.height * w / sp.width); V.g.drawImage(sp, Math.round(o.x - w / 2), Math.round(o.y - h), w, h); }
      shadow(st.at, g + 2, 15); stand(catSprite('balou', st.run ? 'walk' : 'sit', st.phase === 'done' && st.score ? 'happy' : 'open', Math.floor(st.f) % 4), st.at, g + 6, st.dir);
      for (let i = 0; i < this.total; i++) { const x = V.w / 2 - this.total * 4 + i * 8; box(x - 1, g + 22, 7, 7, INK); box(x, g + 23, 5, 5, i < st.got ? '#7fe06a' : '#fff6e4'); }
    },
  },
  /* Nine heaps, one treasure. Every wrong heap shows how close the smell is. */
  dig: {
    name: 'Good smell', text: 'Follow the scent and dig', hint: 'Tap a heap to dig. More red waves mean it is closer.',
    start(st) { st.goal = between(0, 8); st.dug = {}; st.n = 0; },
    spot(i) { const g = Walk.ground(); return [V.w * (.2 + i % 3 * .3), g - 40 + Math.floor(i / 3) * 37]; },
    update(st) { if (st.found && st.t > .7) Stops.end(st, st.n <= 3 ? 3 : st.n === 4 ? 2 : 1); else if (st.n >= 5 && !st.found && st.t > .9) Stops.end(st, 0); },
    down(st, x, y) {
      if (st.found || st.n >= 5) return;
      let i = -1, best = 28; for (let k = 0; k < 9; k++) { const [a, b] = this.spot(k), d = Math.hypot(a - x, b - 8 - y); if (d < best) { best = d; i = k; } } if (i < 0 || i in st.dug) return;
      st.dug[i] = Math.abs(i % 3 - st.goal % 3) + Math.abs(Math.floor(i / 3) - Math.floor(st.goal / 3)); st.last = i; st.n++; st.t = 0; if (i === st.goal) { st.found = true; Walk.onEvent('win'); } else Walk.onEvent('dig');
    },
    draw(st, t, g) {
      box(0, g - 66, V.w, V.h, INK); box(0, g - 64, V.w, V.h, '#6bae4e'); for (let i = 0; i < 30; i++) box((i * 71 + i * i * 13) % V.w, g - 60 + i * 4, 6, 1, '#93d06f');
      const [cx, cy] = st.last === undefined ? [V.w * .2, g - 76] : this.spot(st.last);
      for (let i = 0; i < 9; i++) {
        const [x, y] = this.spot(i), d = st.dug[i], c = ['', '#e4574c', '#ff9a3c', '#8fd3e0', '#8fd3e0'][d];
        if (d === undefined) stand(walkSprite('heap'), x, y + 5);
        else { box(x - 15, y - 6, 30, 9, INK); box(x - 13, y - 5, 26, 7, '#5e3a20'); if (d === 0) stand(walkSprite('gift'), x, y - Math.min(12, st.t * 40)); else for (let k = 0; k < Math.max(1, 4 - d); k++) for (let j = 0; j < 9; j++) { const wx = x - 8 + k * 7 - (3 - d) * 2, wy = y - 10 - j * 2, o = Math.round(Math.sin(j * .9 + t * 4) * 1.5); box(wx + o - 1, wy - 1, 4, 4, INK); } }
        if (d) for (let k = 0; k < Math.max(1, 4 - d); k++) for (let j = 0; j < 9; j++) { const o = Math.round(Math.sin(j * .9 + t * 4) * 1.5); box(x - 8 + k * 7 - (3 - d) * 2 + o, y - 10 - j * 2, 2, 2, c); }
      }
      if (st.last === undefined) Stops.cat(cx, cy + 6, 'sit', 'open', Math.floor(t * 2.5) % 4); else stand(portrait('balou'), V.w - 22, g - 70);
      for (let i = 0; i < 5; i++) { box(V.w / 2 - 26 + i * 11, V.top + 4, 9, 9, INK); box(V.w / 2 - 25 + i * 11, V.top + 5, 7, 7, i < st.n ? '#8a7a70' : '#ffc93c'); }
    },
  },
  /* Hold to wind up, let go to leap. The dots show where he lands. */
  pounce: {
    name: 'The big leap', text: 'Pounce on a wobbly shelf', hint: 'Hold to wind up. Let go when the paw is over the shelf.',
    start() {},
    round(st) { st.t = 0; st.step = 'aim'; st.pow = 0; st.up = 1; st.aim = false; let x; do x = .5 + Math.random() * .36; while (Math.abs(x - (st.goal ?? 0)) < .08); st.goal = x; },
    land(st) { return st.at + 30 + st.pow * (V.w - 16 - st.at - 30); },
    update(st, dt) {
      if (st.step === 'aim' && st.aim) { st.pow += st.up * dt * (.62 + st.round * .1); if (st.pow > 1) { st.pow = 1; st.up = -1; } else if (st.pow < 0) { st.pow = 0; st.up = 1; } }
      if (st.step === 'fly' && st.t > .55) { st.ok = Math.abs(this.land(st) - st.goal * V.w) < 17; st.step = 'end'; st.t = 0; }
      if (st.step === 'end' && st.t > .6) Stops.next(st, st.ok);
    },
    down(st) { if (st.step === 'aim') st.aim = true; }, up(st) { if (st.step === 'aim' && st.aim) { st.aim = false; st.step = 'fly'; st.t = 0; Walk.onEvent('hop'); } },
    draw(st, t, g) {
      const gx = Math.round((st.goal ?? .7) * V.w), top = g - 26, to = this.land(st), arc = k => [st.at + (to - st.at) * k, g + 6 + (top - g - 6) * k - Math.sin(k * Math.PI) * 54];
      box(gx - 17, top, 34, 6, INK); box(gx - 16, top + 1, 32, 4, '#d9a566'); box(gx - 2, top + 6, 4, g - top + 2, INK); box(gx - 1, top + 6, 2, g - top + 1, '#a5703a'); if (st.phase !== 'ready' && !(st.step === 'end' && st.ok)) stand(icon('fish'), gx, top - 1);
      if (st.step === 'aim' && st.aim) { for (let k = .15; k < .95; k += .12) { const [x, y] = arc(k); box(x - 2, y - 2, 4, 4, INK); box(x - 1, y - 1, 2, 2, '#fff'); } box(to - 6, top - 5, 13, 5, INK); box(to - 5, top - 4, 11, 3, Math.abs(to - gx) < 17 ? '#7fe06a' : '#ffc93c'); }
      if (st.step === 'fly') { const [x, y] = arc(Math.min(1, st.t / .55)); stand(catSprite('balou', 'jump', 'happy', 0), x, y); }
      else if (st.step === 'end') stand(catSprite('balou', st.ok ? 'sit' : 'crouch', st.ok ? 'happy' : 'open', 0), to, st.ok ? top + 1 : g + 6);
      else Stops.cat(st.at, g + 6, st.aim ? 'crouch' : 'sit', 'open', st.aim ? Math.floor(t * 10) % 2 : Math.floor(t * 2.5) % 4);
    },
  },
  /* A mouse hides under one of three pots, and the pots change places. */
  cups: {
    name: 'Sneaky mouse', text: 'Keep your eyes on the right pot', hint: 'Watch where the mouse hides, then tap that one.',
    start() {},
    round(st) { st.t = 0; st.step = 'show'; st.order = [0, 1, 2]; st.goal = between(0, 2); st.left = 3 + st.round * 2; st.swap = null; st.pick = -1; },
    x: i => V.w * (.2 + i * .3),
    update(st) {
      const dur = .5 - st.round * .09;
      if (st.step === 'show' && st.t > 1.5) { st.step = 'mix'; st.t = dur; }
      if (st.step === 'mix' && st.t >= dur) { if (st.swap) { const [a, b] = st.swap; [st.order[a], st.order[b]] = [st.order[b], st.order[a]]; } st.t = 0; if (st.left-- <= 0) { st.step = 'ask'; st.swap = null; } else { const a = between(0, 2), b = (a + between(1, 2)) % 3; st.swap = [a, b]; Walk.onEvent('swap'); } }
      if (st.step === 'end' && st.t > 1) Stops.next(st, st.order[st.pick] === st.goal);
    },
    down(st, x, y) { if (st.step !== 'ask' || y < Walk.ground() - 50) return; const i = [0, 1, 2].find(k => Math.abs(this.x(k) - x) < V.w * .15); if (i === undefined) return; st.pick = i; st.step = 'end'; st.t = 0; Walk.onEvent('empty'); },
    draw(st, t, g) {
      Stops.cat(V.w / 2, g - 12, 'sit', st.step === 'end' && st.order[st.pick] === st.goal ? 'happy' : 'open', Math.floor(t * 2.5) % 4);
      const sp = walkSprite({ alley: 'bin', market: 'crate' }[Walk.s.place] || 'pot'), k = st.swap ? Math.min(1, st.t / (.5 - st.round * .09)) : 0, base = g + 32;
      const list = (st.order || [0, 1, 2]).map((c, i) => { let x = this.x(i), y = base; if (st.swap?.includes(i)) { const j = st.swap[0] === i ? st.swap[1] : st.swap[0]; x += (this.x(j) - x) * k; y += Math.sin(k * Math.PI) * (st.swap[0] === i ? 9 : -9); } return [c, i, x, y]; }).sort((a, b) => a[3] - b[3]);
      for (const [c, i, x, y] of list) { const open = st.step === 'show' ? c === st.goal && st.t < 1.1 : st.step === 'end' && (i === st.pick || c === st.goal && st.t > .4); shadow(x, y + 1, 14); if (open && c === st.goal) stand(walkSprite('mouse'), x, y + 2); stand(sp, x, y - (open ? 22 : 0)); }
      if (st.step === 'ask') for (let i = 0; i < 3; i++) Walk.arrow(this.x(i), base - 40 + Math.floor(t * 3) % 2 * 2, 1);
    },
  },
  /* Run! Swipe the way the sign points before the goose catches up. */
  chase: {
    name: 'Goose!', text: '', hint: 'Swipe the way the arrow points. Quick!', total: 8,
    start(st) { st.n = 0; st.lead = 3; st.miss = 0; st.gap = 3; st.dir = ''; st.due = .5; st.did = ''; st.didT = 0; },
    ask(st) { let d; do d = pickOne(['up', 'down', 'right']); while (d === st.dir && Math.random() < .7); st.dir = d; st.asked = true; st.all = st.due = 1.45 - st.n * .06; },
    answer(st, ok) { st.asked = false; st.n++; if (!ok) { st.miss++; st.lead--; } st.due = .4; Walk.onEvent(ok ? 'swap' : 'miss'); },
    update(st, dt) {
      Walk.s.off += 190 * dt; st.gap += (st.lead - st.gap) * Math.min(1, dt * 4); st.didT = Math.max(0, st.didT - dt);
      if (st.lead <= 0) return Stops.end(st, 0);
      if ((st.due -= dt) > 0) return;
      if (st.asked) return this.answer(st, false);
      if (st.n >= this.total) return Stops.end(st, st.miss ? 2 : 3); this.ask(st);
    },
    swipe(st, d) { if (st.phase !== 'play' || st.didT > .25) return; st.did = d; st.didT = .4; if (st.asked) this.answer(st, d === st.dir); },
    down(st, x, y) { st.from = [x, y]; },
    move(st, x, y) { if (!st.from) return; const dx = x - st.from[0], dy = y - st.from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 11) return; st.from = null; this.swipe(st, Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy < 0 ? 'up' : 'down'); },
    draw(st, t, g) {
      const x = V.w * .56 + (st.did === 'right' ? Math.sin(st.didT / .4 * Math.PI) * 14 : 0), lift = st.did === 'up' && st.didT ? Math.sin(st.didT / .4 * Math.PI) * 30 : 0, low = st.did === 'down' && st.didT, bx = x - 38 - Math.max(0, st.gap ?? 3) * 19;
      const run = st.phase === 'play'; shadow(bx, g + 2, 14); stand(foeSprite('goose', Math.floor(t * 10) % 2), bx, g + 6 - (run ? Math.abs(Math.sin(t * 13)) * 6 : 0), true); Stops.sign('!', bx, g - 62, '#ff5a4d');
      Stops.cat(x, g + 6, lift ? 'jump' : low ? 'slide' : run ? 'walk' : 'crouch', st.score ? 'happy' : 'open', Math.floor(t * 12) % 4, lift);
      if (st.asked) { const c = V.w / 2, y = V.top + (g - V.top) * .36; box(c - 25, y - 25, 50, 50, INK); box(c - 23, y - 23, 46, 46, '#fff6e4'); this.big(st.dir, c, y); box(c - 25, y + 29, 50, 7, INK); box(c - 23, y + 31, 46 * Math.max(0, st.due / st.all), 3, '#e4574c'); }
      for (let i = 0; i < this.total; i++) { const a = V.w / 2 - this.total * 4 + i * 8; box(a - 1, V.top + 4, 7, 7, INK); box(a, V.top + 5, 5, 5, i < st.n ? '#7fe06a' : '#fff6e4'); }
    },
    big(d, x, y) { for (let i = 0; i < 15; i++) { const w = i < 9 ? i * 2 + 2 : 8, k = i * 2 - 14; d === 'right' ? box(x - k - 2, y - w, 2, w * 2, '#2c6b78') : box(x - w, d === 'up' ? y + k : y - k - 2, w * 2, 2, '#2c6b78'); } },
  },
  /* Hold to tiptoe, let go when the dog stirs. */
  sneak: {
    name: 'Past the dog', text: '', hint: 'Hold to tiptoe. Let go when the dog stirs!',
    start(st) { st.dog = 'z'; st.due = 1.8; st.f = 0; st.x0 = st.at; },
    update(st, dt) {
      if (st.caught !== undefined) { if ((st.caught -= dt) <= 0) Stops.end(st, 0); return; }
      if ((st.due -= dt) <= 0) { [st.dog, st.due] = st.dog === 'z' ? ['?', .75] : st.dog === '?' ? ['!', 1 + Math.random() * .6] : ['z', 1.3 + Math.random() * 1.6]; if (st.dog === '?') Walk.onEvent('alert'); }
      if (!Stops.held) return;
      if (st.dog === '!') { st.caught = .8; Walk.onEvent('woof'); return; }
      st.at += 19 * dt; st.f += dt * 5; if (st.at > V.w * .86) Stops.end(st, 3);
    },
    draw(st, t, g) {
      const x = V.w * .58, y = g - 1, up = st.dog === '!' || st.caught !== undefined; shadow(x, y - 3, 24); stand(up ? foeSprite('dog', Math.floor(t * 4) % 2) : walkSprite(st.dog === '?' ? 'stirrer' : 'dozer'), x, y);
      if (up) Stops.sign('!', x - 14, y - 66, '#ff5a4d'); else if (st.dog === '?') Stops.sign('?', x - 14, y - 54); else for (let i = 0; i < 3; i++) Stops.sign('z', x - 20 - i * 7, y - 46 - i * 10 - Math.floor(t * 2) % 2 * 2, '#fff');
      if (st.score !== 3) stand(walkSprite('gift'), V.w * .9, g + 4);
      Stops.cat(st.at, g + 14, st.caught !== undefined ? 'jump' : 'crouch', st.score === 3 ? 'happy' : 'open', Math.floor(st.f) % 2, st.caught !== undefined ? Math.sin(st.caught / .8 * Math.PI) * 24 : 0);
    },
  },
};
