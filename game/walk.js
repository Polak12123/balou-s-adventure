// A walk: Balou strolls on by himself. Tap things to search them, tap anywhere else to hop.
// It goes on until the hearts are gone, and everything he found is his to keep.
const Walk = {
  s: null, onEvent: () => {},
  start(place, luck, home) { this.s = { place, luck, home, bonus: {}, bag: [], stop: null, route: '', time: 0, forkAt: WALK.fork, off: 0, streak: 0, zoom: 0, meet: '', meetAt: 0, eventAt: 0, event: '', forks: 0, games: Math.random() < .5 ? 1 : 0, baseLuck: luck, row: 0, px: 0, hearts: WALK.hearts, fish: 0, objs: [], next: 60, sinceBlock: 0, hop: -1, slide: 0, dry: 0, early: 0, land: 0, safe: 0, blocks: 0, pops: [] }; },
  metres() { return Math.floor(this.s.px / 12); },
  ground: () => Math.round(V.top + (V.bot - V.top) * .8),
  catX: () => Math.round(V.w * .24),
  hopHeight() { const s = this.s; return s.hop < 0 ? 0 : Math.sin(s.hop / WALK.hop.time * Math.PI) * WALK.hop.high; },
  speed() { return (WALK.speed[0] + (WALK.speed[1] - WALK.speed[0]) * Math.min(1, this.metres() / WALK.fullSpeedAt)) * (this.s.zoom > 0 ? WALK.zoom.speed : 1); },
  // A good move. Enough of them in a row, without getting hurt, and Balou gets the Zoomies.
  good() { const s = this.s; if (s.zoom > 0) return; if (++s.streak >= WALK.zoom.streak) { s.streak = 0; s.zoom = WALK.zoom.time; s.hop = -1; this.onEvent('zoom'); } else this.onEvent('streak'); },
  // Only the middle of an obstacle hurts, so brushing past the edge is fine.
  half: o => walkSprite(o.id).width * .22 + 3,
  hop() { const s = this.s; if (s.stop) return; if (s.slide > 0 && s.slide > WALK.slide - .12) return; s.slide = 0; if (s.hop >= 0) { s.early = WALK.hop.buffer; return; } s.hop = 0; s.early = 0; for (const o of s.objs) o.late && o.kind === 'block' && (o.late = 0, o.hit = true); this.onEvent('hop'); },
  // Sliding also works in mid-air: Balou drops straight down.
  slide() { const s = this.s; if (!s || s.over || s.stop) return; s.hop = -1; s.early = 0; s.slide = WALK.slide; for (const o of s.objs) if (o.late && o.kind === 'over') { o.late = 0; o.hit = true; } this.onEvent('slide'); },
  nextTrouble() { return this.s.objs.filter(o => (o.kind === 'block' || o.kind === 'over') && !o.hit && o.x > this.catX()).sort((a, b) => a.x - b.x)[0]; },
  spawn() {
    const s = this.s, p = PLACES[s.place], chance = { ...WALK.spawn };
    const v = this.speed();   // always leave time to land and jump again
    if (s.sinceBlock < v * 1.75) chance.block = chance.over = 0;
    if (s.sinceBlock > v * 4.5) chance.search = chance.quick = 0;
    if (s.hearts < 3) chance.heart *= 1.8;
    if (s.route === 'calm') { chance.block *= .4; chance.over *= .4; } if (s.route === 'busy') { chance.block *= 1.4; chance.over *= 1.4; chance.sparkle *= 2; }
    let x = Math.random() * Object.values(chance).reduce((a, b) => a + b), kind; for (kind in chance) if ((x -= chance[kind]) < 0) break;
    const o = { kind, x: V.w + 24, y: 0, t: 0, id: kind === 'block' ? pickOne(p.block) : kind === 'over' ? pickOne(p.over) : kind === 'search' ? pickOne(p.search) : kind === 'quick' ? p.quick[0] : 'heart' };
    if (kind === 'block' || kind === 'over') { s.sinceBlock = 0; s.blocks++; o.n = s.blocks; }
    if (kind === 'quick') { o.move = p.quick[1]; o.v = .25 + Math.random() * .35; if (o.move === 'fall') o.x = V.w * (.55 + Math.random() * .4); }
    if (kind === 'search' && Math.random() < WALK.find.search) o.item = rollFind(s, s.home, s.luck);
    if (kind === 'sparkle') { o.x = V.w * (.45 + Math.random() * .45); o.h = 30 + Math.random() * 45; }
    s.objs.push(o); s.next = (kind === 'block' || kind === 'over' ? 62 : 48) + Math.random() * 42;
  },
  height(o) {   // how far above the path something floats
    if (o.kind === 'sparkle') return o.h;
    if (o.kind === 'heart') return 48 + Math.sin(o.t * 3) * 7;
    if (o.move === 'flutter' || o.move === 'fly') return 50 + Math.sin(o.t * (o.move === 'fly' ? 2 : 4)) * 20;
    if (o.move === 'fall') return 112 - o.t * 48;
    if (o.move === 'leap') return Math.abs(Math.sin(o.t * 2.6)) * 62;
    return o.move === 'scurry' ? 2 : 0;
  },
  goOn() { const s = this.s; s.stop = null; s.route = ''; s.luck = s.baseLuck; s.eventAt = 0; s.forkAt = s.time + WALK.fork; s.next = 70; s.sinceBlock = 0; s.safe = Math.max(s.safe, .8); },
  // Balou has reached the end of a game: hand out the reward and stroll on.
  finish(score) {
    const s = this.s, x = this.catX(), y = this.ground() - 70, id = s.stop.id; this.goOn();
    if (score >= 2) { const f = rollFind(s, s.home, s.luck + (score > 2 ? 1 : 0), score > 2 ? 1 : 0); s.bag.push(f); s.pops.push({ x, y, t: 0, item: f }); this.onEvent('find', f); }
    if (score) { const n = score * 2 + between(0, 2); s.fish += n; this.onEvent('fish', n); } else if (id === 'sneak' || id === 'chase') { s.streak = 0; s.hearts--; s.safe = 1.3; this.onEvent('hurt'); if (s.hearts <= 0) { s.over = true; this.onEvent('over'); } }
    this.onEvent('stopped', [id, score]);
  },
  update(dt) {
    const s = this.s; if (!s || s.over) return;
    for (const p of s.pops) p.t += dt; s.pops = s.pops.filter(p => p.t < 1.5);
    if (s.stop) return Stops.update(dt);
    // Before a stop nothing new appears, and Balou first gets past what is still ahead.
    s.time += dt; const due = s.eventAt && s.time >= s.eventAt ? s.event : s.time >= s.forkAt ? s.meet && s.forks >= s.meetAt ? 'friend' : 'fork' : '';
    if (s.zoom > 0) { s.zoom -= dt; s.next -= this.speed() * dt * .5; if (s.zoom <= 0) { s.safe = 1; this.onEvent('streak'); } }
    if (due && s.zoom <= 0 && s.hop < 0 && s.slide <= 0 && !s.objs.some(o => (o.kind === 'block' || o.kind === 'over') && o.x > this.catX() - 30)) { s.objs = []; return Stops.begin(due); }
    const m = this.metres(), dx = this.speed() * dt;
    s.px += dx; s.next -= dx; s.sinceBlock += dx; s.safe = Math.max(0, s.safe - dt); s.row = Math.min(7, m / 70);
    s.early = Math.max(0, s.early - dt); s.land = Math.max(0, s.land - dt); s.slide = Math.max(0, s.slide - dt);
    if (s.hop >= 0 && (s.hop += dt) >= WALK.hop.time) { s.hop = -1; s.land = .15; if (s.early > 0) this.hop(); }
    if (s.next <= 0 && !due) this.spawn();
    for (const o of s.objs) {
      o.t += dt; if (o.kind !== 'sparkle') o.x -= dx * (o.move === 'fall' ? .4 : 1) + (o.v || 0) * 55 * dt * (o.move === 'fall' ? 0 : 1);
      if (o.kind === 'sparkle' && o.t > 1.7 || o.move === 'fall' && this.height(o) < -4 || o.x < -30) o.gone = true;
      // Touching starts a short countdown. A hop within that time still counts.
      if (s.zoom > 0) { if (o.kind === 'block' || o.kind === 'over') { if (o.x < this.catX() + 30) o.hit = o.fine = true; } else if (!o.done && Math.abs(o.x - this.catX()) < 45) this.collect(o); continue; }
      if ((o.kind === 'block' || o.kind === 'over') && !o.fine && !o.hurt && o.x < this.catX() - this.half(o)) { o.fine = true; if (!o.late) this.good(); }
      if ((o.kind === 'block' && this.hopHeight() < 5 || o.kind === 'over' && s.slide <= 0) && !o.hit && !o.late && Math.abs(o.x - this.catX()) < this.half(o)) o.late = WALK.hop.late;
      if (o.late && (o.late -= dt) <= 0) {
        o.late = 0; o.hit = o.hurt = true; if (!s.safe) { s.streak = 0; s.hearts--; s.safe = 1.3; this.onEvent('hurt'); if (s.hearts <= 0) { s.over = true; this.onEvent('over'); return; } }
      }
    }
    s.objs = s.objs.filter(o => !o.gone);
  },
  tap(x, y) {
    const s = this.s; if (!s || s.over || s.stop) return;
    // Low taps always hop, and so does any tap while an obstacle is right in front of him.
    const g = this.ground(), soon = s.objs.some(o => o.kind === 'block' && !o.hit && o.x > this.catX() - 5 && o.x - this.catX() - this.half(o) < this.speed() * .45), next = this.nextTrouble();
    // With something to slide under coming up, wait and see if this becomes a swipe.
    const jump = () => { if (next?.kind === 'over' && next.x - this.catX() < this.speed() * 1.2) return 'wait'; this.hop(); };
    if (y > g + 4 || soon && x < V.w * .55) return jump();
    let best = null, dist = 1e9;
    for (const o of s.objs) if (o.kind !== 'block' && o.kind !== 'over' && !o.done) {
      const h = o.kind === 'search' ? walkSprite(o.id).height / 2 + 8 : this.height(o) + 8, d = Math.hypot(o.x - x, g - h - y), reach = o.kind === 'search' ? 21 : 25; if (d < reach && d < dist) { best = o; dist = d; }
    }
    if (best) return this.collect(best);
    return jump();
  },
  collect(o) {
    const s = this.s, y = this.ground() - (o.kind === 'search' ? 30 : this.height(o) + 14); o.done = true; if (o.kind !== 'search') o.gone = true; this.good();
    if (o.kind === 'heart') { s.hearts = Math.min(WALK.maxHearts, s.hearts + 1); s.pops.push({ x: o.x, y, t: 0, icon: 'love' }); return this.onEvent('heart'); }
    if (o.kind === 'sparkle' || o.item || s.dry >= WALK.dry || o.kind === 'quick' && Math.random() < WALK.find.quick) {
      s.dry = 0;
      const id = o.item || rollFind(s, s.home, s.luck + (o.kind === 'quick' ? .5 : 0), o.kind === 'sparkle' ? 1 : 0); s.bag.push(id); s.pops.push({ x: o.x, y, t: 0, item: id }); return this.onEvent('find', id);
    }
    s.dry++;
    if (o.kind === 'search' && Math.random() < .3) { s.pops.push({ x: o.x, y, t: 0, text: 'Empty' }); return this.onEvent('empty'); }
    const n = o.kind === 'quick' ? between(2, 4) : between(1, 3); s.fish += n; s.pops.push({ x: o.x, y, t: 0, icon: 'fish', text: '+' + n }); this.onEvent('fish', n);
  },
  draw(t) {
    const s = this.s, g = this.ground(), cx = this.catX(); if (s.stop) return Stops.draw(t); this.back(s.place, s.px + s.off, g, t); if (s.zoom > 0) for (let i = 0; i < 9; i++) box(V.w - (t * 420 + i * 53) % (V.w + 60), g - 12 - i * 23 % 110, 26, 2, ['#ffb3d1', '#ffe28a', '#a8e6a3', '#9fd3f5', '#fff'][i % 5]);
    for (const o of s.objs) if (o.kind === 'search') { const sp = walkSprite(o.id), wob = o.done && o.t && Math.floor(t * 14) % 2 && s.pops.some(p => Math.abs(p.x - o.x) < 40) ? 1 : 0; shadow(o.x, g - 7, sp.width / 2 - 2); V.g.globalAlpha = o.done ? .6 : 1; stand(sp, o.x + wob, g - 6); V.g.globalAlpha = 1; }
    for (const o of s.objs) if (o.kind === 'block') { const sp = walkSprite(o.id); stand(sp, o.x, o.id === 'gap' ? g + 13 : o.id === 'puddle' ? g + 6 : g + 5); const eta = (o.x - cx - this.half(o)) / this.speed(); if (!o.hit && s.hop < 0 && eta > -.05 && eta < .38) this.arrow(cx, g - 62, -1); }
    for (const o of s.objs) if (o.kind === 'over') { const eta = (o.x - cx - this.half(o)) / this.speed(); this.frame(o, g); stand(walkSprite(o.id), o.x, g - 17); if (!o.hit && s.slide <= 0 && eta > -.05 && eta < .38) this.arrow(cx, g - 62, 1); }
    const h = this.hopHeight(); shadow(cx, g + 2, 15 - h / 7); if (s.land > 0) { const d = Math.round((.15 - s.land) * 50); box(cx - 17 - d, g, 4, 2, '#ffffffc0'); box(cx + 14 + d, g, 4, 2, '#ffffffc0'); }
    if (s.zoom > 0) for (let i = 3; i; i--) { V.g.globalAlpha = .45 - i * .11; stand(catSprite('balou', 'jump', 'happy', 0), cx - i * 11, g + 6 - Math.abs(Math.sin((t - i * .05) * 14)) * 7); } V.g.globalAlpha = 1;
    if (s.zoom > 0) stand(catSprite('balou', 'jump', 'happy', 0), cx, g + 6 - Math.abs(Math.sin(t * 14)) * 7);
    else if (!s.safe || Math.floor(t * 12) % 2) stand(catSprite('balou', h ? 'jump' : s.slide > 0 ? 'slide' : 'walk', h ? 'happy' : 'open', Math.floor(s.px / 9) % 4), cx, g + 6 - h);
    // His tummy rumbles when there is food hidden in sight.
    if (s.objs.some(o => o.item && !o.done && ITEM[o.item].slot === 'food' && o.x > cx - 20 && o.x < V.w)) { const j = Math.floor(t * 10) % 2; box(cx + 9, g - 86 - h + j, 33, 25, INK); box(cx + 10, g - 85 - h + j, 31, 23, '#fff6e4'); box(cx + 14, g - 61 - h + j, 5, 4, INK); box(cx + 15, g - 62 - h + j, 3, 3, '#fff6e4'); stand(icon('food'), cx + 25, g - 64 - h + j); }
    for (const o of s.objs) {
      const y = g - this.height(o);
      if (o.kind === 'quick') { const sp = walkSprite(o.id); stand(sp, o.x, y - (o.move === 'flutter' ? Math.floor(o.t * 8) % 2 * 2 : 0)); }
      if (o.kind === 'heart') stand(icon('love'), o.x, y);
      if (o.kind === 'sparkle') { const r = 4 + Math.floor(o.t * 8) % 3 * 3; box(o.x - r, y - 9, r * 2 + 2, 2, '#fff6b8'); box(o.x, y - 9 - r, 2, r * 2 + 2, '#fff6b8'); box(o.x - 2, y - 11, 6, 6, '#ffc93c'); box(o.x - 1, y - 10, 4, 4, '#fff'); for (let i = 0; i < 5; i++) { const a = i * 1.26 + o.t * 3; box(o.x + Math.cos(a) * 14, y - 8 + Math.sin(a) * 14, 2, 2, '#ffe28a'); } }
    }
    for (const p of s.pops) { const y = p.y - p.t * 20; if (p.item) { const c = RARITY[ITEM[p.item].r].color, sp = ITEM[p.item].r ? piecePic(p.item) : itemSprite(p.item), w = Math.min(40, sp.width), h = Math.round(sp.height * w / sp.width); box(p.x - w / 2 - 5, y - h - 5, w + 10, h + 10, INK); box(p.x - w / 2 - 4, y - h - 4, w + 8, h + 8, c); box(p.x - w / 2 - 2, y - h - 2, w + 4, h + 4, '#fff6e4'); V.g.drawImage(sp, Math.round(p.x - w / 2), Math.round(y - h), w, h); } else if (p.icon) stand(icon(p.icon), p.x, y); else for (let i = 0; i < 4; i++) box(p.x - 9 + i * 6, y - p.t * 6 * (i % 2), 3, 2, '#c9b89a'); }
  },
  // Yellow arrow above Balou at the right moment: up is jump, down is slide.
  arrow(x, y, dir) { for (const [grow, c] of [[1, INK], [0, '#ffc93c']]) { for (let i = 0; i < 6; i++) box(x - i - grow, y + dir * -i - grow, i * 2 + 1 + grow * 2, 1 + grow * 2, c); box(x - 2 - grow, dir > 0 ? y - 11 - grow : y + 6 - grow, 5 + grow * 2, 6 + grow * 2, c); } },
  // What an overhead obstacle hangs from: a tree for the branch, two posts and a bar for the rest.
  frame(o, g) {
    const post = (x, w, y, c, d) => { box(x - 1, y - 1, w + 2, g - y + 1, INK); box(x, y, w, g - y, c); box(x + w - 1, y, 1, g - y, d); };
    if (o.id === 'branch') { post(o.x + 18, 8, g - 96, '#7d5130', '#5e3a20'); for (const [x, y, w, h] of [[-2, 118, 46, 18], [4, 126, 34, 10], [6, 102, 32, 8]]) { box(o.x + x - 1, g - y - 1, w + 2, h + 2, INK); } for (const [x, y, w, h, c] of [[-2, 118, 46, 18, '#4fa653'], [4, 126, 34, 10, '#7cc863'], [6, 102, 32, 8, '#33803f']]) box(o.x + x, g - y, w, h, c); return; }
    post(o.x - 25, 3, g - 82, '#a5703a', '#7d5130'); post(o.x + 23, 3, g - 82, '#a5703a', '#7d5130');
    box(o.x - 28, g - 80, 57, 5, INK); box(o.x - 27, g - 79, 55, 3, '#d9a566');
  },
  back(place, px, g, t) {
    const W = V.w, H = V.h, loop = (rate, gap, fn) => { const off = Math.floor(px * rate); for (let i = Math.floor(off / gap) - 1; i * gap - off < W + gap; i++) fn(i * gap - off, Math.abs(i)); };
    const sky = (...c) => c.forEach((k, i) => box(0, i * g / c.length, W, g / c.length + 1, k));
    const cloud = c => loop(.08, 110, (x, i) => { const y = V.top + 14 + i % 3 * 18; box(x, y, 34, 7, c); box(x + 7, y - 5, 18, 6, c); });
    const ground = (a, b, c) => { box(0, g - 8, W, H, a); box(0, g - 8, W, 2, INK); box(0, g + 16, W, H, b); loop(1, 26, (x, i) => { box(x, g + 1 + i * 7 % 12, 5, 1, c); box(x + 12, g + 22 + i * 11 % 40, 7, 2, c); }); };
    if (place === 'garden' || place === 'park') {
      const fall = place === 'park'; sky('#69b9e8', '#8fcdf0', '#bfe5f7'); cloud('#fff');
      loop(.25, 70, (x, i) => { const k = 26 + i % 3 * 10; V.g.fillStyle = fall ? '#c9b25a' : '#8fce7a'; for (let j = 0; j < 90; j += 2) { const y = Math.sin(j / 90 * Math.PI) * k; V.g.fillRect(x + j, Math.round(g - 34 - y), 2, y + 34); } });
      if (fall) loop(.55, 62, (x, i) => { box(x + 12, g - 46, 6, 40, '#7d5130'); const c = ['#e07b2e', '#d9a02e', '#3f9250'][i % 3]; box(x - 2, g - 84, 34, 34, INK); box(x - 1, g - 83, 32, 32, c); box(x + 4, g - 91, 22, 8, INK); box(x + 5, g - 90, 20, 8, c); box(x + 4, g - 78, 8, 6, '#ffffff40'); });
      else { loop(.55, 90, (x, i) => { box(x + 8, g - 70, 52, 62, INK); box(x + 9, g - 60, 50, 52, ['#fff1dc', '#f3c6b4', '#cfe3ea'][i % 3]); box(x + 4, g - 72, 60, 13, ['#e4574c', '#8656a8', '#2c6b78'][i % 3]); box(x + 18, g - 48, 12, 14, '#8fd3ee'); box(x + 40, g - 36, 12, 28, '#8a5a34'); }); loop(1, 11, x => { box(x, g - 27, 8, 19, '#fff'); box(x + 2, g - 29, 4, 2, '#fff'); box(x + 7, g - 27, 1, 19, '#d8cfc0'); }); box(0, g - 20, W, 3, '#efe6d8'); }
      ground('#e6cf9c', '#6bae4e', fall ? '#d9702f' : '#93d06f');
    } else if (place === 'roofs') {
      sky('#4a3f8c', '#8a5a9c', '#d97f8a', '#f6b27a'); box(W * .7, V.top + 12, 20, 20, '#fff0c0'); cloud('#ffffff50');
      loop(.2, 44, (x, i) => { const h = 50 + i * 37 % 60; box(x, g - h, 38, h, '#5a4470'); for (let j = 0; j < h - 14; j += 12) for (const k of [6, 16, 26]) if ((i + j + k) % 5) box(x + k, g - h + 7 + j, 5, 6, '#ffd27a'); });
      loop(.55, 95, (x, i) => { box(x, g - 40, 20, 34, INK); box(x + 1, g - 39, 18, 33, '#9d4a44'); box(x - 2, g - 46, 24, 7, '#c96a5c'); box(x + 5, g - 58 - Math.floor(t * 4 + i) % 5, 7, 6, '#ffffff50'); });
      ground('#c96a5c', '#a4503f', '#8a3f38'); loop(1, 14, x => box(x, g - 6, 1, 22, '#a4503f'));
    } else if (place === 'market') {
      sky('#8fcdf0', '#bfe5f7', '#f7e8c4'); cloud('#fff'); loop(.3, 60, (x, i) => { const h = 80 + i % 3 * 16; box(x, g - h, 56, h, ['#e8c9a0', '#d9a98a', '#c9b8d4'][i % 3]); for (let j = 10; j < h - 40; j += 20) { box(x + 10, g - h + j, 11, 12, '#6b8fa5'); box(x + 34, g - h + j, 11, 12, '#6b8fa5'); } });
      loop(.6, 84, (x, i) => { box(x + 3, g - 50, 3, 44, '#8a5a34'); box(x + 62, g - 50, 3, 44, '#8a5a34'); for (let j = 0; j < 8; j++) box(x - 1 + j * 9, g - 60, 9, 15 + j % 2 * 2, j % 2 ? '#fff' : ['#e4574c', '#2f7fb8', '#46a35c'][i % 3]); box(x + 2, g - 26, 65, 20, '#b98246'); box(x + 2, g - 26, 65, 3, '#d9a566'); put(icon('fish'), x + 10, g - 38); put(icon('fish'), x + 36, g - 38); });
      ground('#c4bcc9', '#9a90a5', '#847a92');
    } else if (place === 'alley') {
      box(0, 0, W, g, '#8f4d44'); loop(.6, 24, (x, i) => { for (let y = 4, j = 0; y < g; y += 9, j++) { box(x, y, 24, 1, '#6d3835'); box(x + (j % 2) * 12, y, 1, 9, '#6d3835'); } });
      loop(.6, 88, (x, i) => { box(x + 14, g - 104, 34, 42, INK); box(x + 16, g - 102, 30, 38, i % 3 ? '#ffd27a' : '#41506b'); box(x + 30, g - 102, 2, 38, INK); box(x + 12, g - 62, 38, 4, '#d9c3a5'); if (i % 2) { box(x + 48, g - 130, 50, 1, '#fff'); box(x + 56, g - 129, 12, 15, '#63aebf'); box(x + 74, g - 129, 14, 11, '#fff1dc'); } });
      ground('#8b8fa3', '#6d7086', '#5a5c72');
    } else {
      sky('#5fb4e4', '#8fcdf0', '#d3effa'); cloud('#fff'); box(0, g - 58, W, 52, '#3a94c9'); loop(.3, 30, (x, i) => box(x, g - 52 + i * 13 % 40, 12, 2, '#7cc6ea'));
      loop(.4, 120, (x, i) => { const y = g - 34 + Math.round(Math.sin(t * 2 + i)); box(x + 4, y, 56, 16, INK); box(x + 6, y + 1, 52, 13, ['#e4574c', '#fff', '#2c6b78'][i % 3]); box(x + 6, y + 1, 52, 3, '#ffe9b0'); box(x + 30, y - 52, 3, 52, '#8a5a34'); for (let j = 0; j < 40; j += 2) box(x + 34, y - 48 + j, j * .6, 2, '#fff1dc'); });
      ground('#c9965c', '#2f7fb8', '#a5713c'); loop(1, 20, x => box(x, g - 6, 1, 22, '#a5713c'));
    }
  },
};
