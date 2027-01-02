// The screens of Nine Lives Below: the way in, the map, the fights and the quiet rooms. It has its own layer (#below) on top of the scene.
// The rules are in trip.js, the drawings in below-art.js, the look of the menus in below.css. game.js hands over what it needs in Below.init.
const Below = (() => {
  let G, root, clock = 0, shown = null, locked = false, chosen = -1, view = '', sub = null, note = '', drag = null, says = '', look = '';
  const S = () => G.S, T = () => G.S.trip, F = () => shown?.fight || T().fight, HP = () => shown ? shown.hp : T().hp;
  const $ = q => root.querySelector(q), sg = id => pic(sign(id), 'sg'), plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
  const btn = (act, label, cls = '', off = false) => `<button class="btn ${cls}" data-b="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const cap = s => s && s[0].toUpperCase() + s.slice(1);

  /* ---------- cards ---------- */
  const STATS = [['tangle', 'tangle'], ['purr', 'purr'], ['charm', 'exposed'], ['dizzy', 'dizzy'], ['bold', 'strength'], ['heal', 'heal'], ['draw', 'draw'], ['energy', 'energy'], ['fish', 'coins'], ['beans', 'purr'], ['sneak', 'sneak']];
  // What a card does in full sentences, and what its special words mean.
  const describe = c => { const { lines, words } = reading(c); return [...lines, ...words.filter(w => w !== 'defense').map(w => `<span class="why"><i>${WORDS[w][0]}:</i> ${why(w)}</span>`)]; };
  // The text on the card itself: short, but in words. It goes on from the line above it, so "6 damage" is followed by "to everyone".
  function brief(c) {
    const k = cardOf(c), t = T(), live = !!t.fight, out = [], K = (id, x) => `<i class="k ${id}">${x}</i>`, tan = n => `${live ? knot(t, n) : n} ${K('tangle', 'tangle')}`, turns = n => plural(n, 'turn'), both = k.charm && k.dizzy;
    if (k.q) { const { task, left } = questTask(t, k.q); return `${task}. ${left > 1 ? `${left}&nbsp;rooms&nbsp;left` : left ? '1&nbsp;room&nbsp;left' : '<i class="k exposed">Last room!</i>'}`; }
    if (k.hit && k.block) return 'damage and defense'; if (k.text) return k.text.replace('{n}', k.hab) + '.';
    if (k.hit) { if (k.all) out.push('to everyone'); if (k.rnd) out.push('Hits random opponents'); else if (k.times && !k.all) out.push(`Hits ${k.times} times`); if (k.each) out.push('for every card played this turn'); if (k.knots) out.push(`+ the ${K('tangle', 'tangle')} on that opponent`); if (k.zoom) out.push(`+${k.zoom} for every card played before it`); }
    if (k.flop) out.push(`${live ? 'as' : 'As'} much as your defense`); if (k.stay) out.push('It stays for the next turn');
    if (k.tangle) out.push(k.knot ? `Give ${tan(k.tangle)}, then double it` : `${k.all ? 'Everyone gets' : 'Give'} ${tan(k.tangle)}: hurts every turn`);
    const who = k.hit ? '' : k.all ? 'Everyone is ' : 'The opponent is ', E = K('exposed', who ? 'exposed' : 'Exposed'), Z = K('dizzy', who ? 'dizzy' : 'Dizzy'); if (both) out.push(k.charm === k.dizzy ? `${who}${E} and ${K('dizzy', 'dizzy')} for ${turns(k.charm)}` : `${who}${E} for ${turns(k.charm)}, ${K('dizzy', 'dizzy')} for ${k.dizzy}`); else if (k.charm) out.push(`${who}${E} for ${turns(k.charm)}`); else if (k.dizzy) out.push(`${who}${Z} for ${turns(k.dizzy)}`);
    if (k.bold) out.push(k.block ? `Get ${k.bold} ${K('strength', 'strength')}` : `Get ${k.bold} ${K('strength', 'strength')}: +${k.bold} damage with every hit`); if (k.purr) out.push(k.block ? `Get ${k.purr} ${K('purr', 'purr')}` : `Get ${k.purr} ${K('purr', 'purr')}: defense after every turn`);
    if (k.heal) out.push(`Heal ${live ? healing(t, k.heal) : k.heal}`); if (k.sneak) out.push('Next attack does double damage'); if (k.beans) out.push(`Get ${k.beans} toe beans: free cards that do 4 damage`);
    if (k.free) out.push('All cards are free this turn'); if (k.fish) out.push(`Find ${k.fish} coins`); if (k.energy) out.push(`Get ${k.energy} energy`); if (k.draw) out.push(`Draw ${plural(k.draw, 'card')}`);
    if (k.after) out.push(`After a <i class="k ${k.after[0]}">${k.after[0]}</i> card: ${Object.entries(k.after[1]).map(([a, n]) => ({ tangle: `${tan(n)}`, block: `${n} more`, draw: `draw ${plural(n, 'card')}` })[a])}`); if (k.count) out.push('Costs 1 less per card you play');
    return out.length ? out.join('. ') + '.' : '';
  }
  const coin = (n, less) => `<span class="cost ${less ? 'less' : ''}">${pic(CardArt.coin(!!less))}<i>${n}</i></span>`;
  function card(c, attr = '', extra = '', off = false, cls = '', style = '') {
    const k = cardOf(c), t = T(), live = !!t.fight, cost = k.stuck ? '-' : live ? costOf(t, c) : k.cost, times = live ? cardTimes(t, k) : k.times || 1;
    const main = `${k.hit ? `<em class="atk">${sg('attack')}${live ? cardHit(t, c) : k.hit}${times > 1 ? `<u>x${times}</u>` : ''}</em>` : ''}${k.flop ? `<em class="atk">${sg('attack')}${live ? cardHit(t, c) : '='}</em>` : ''}${k.block ? `<em class="def">${sg('defense')}${live ? cardBlock(t, k) : k.block}</em>` : ''}${k.hit && k.block ? '' : k.hit || k.flop ? '<s>damage</s>' : k.block ? '<s>defense</s>' : ''}`;
    const size = String(k.hit || k.flop ? live ? cardHit(t, c) : k.hit || '=' : k.block ? live ? cardBlock(t, k) : k.block : '').length + (times > 1 && k.hit ? 1 + String(times).length : 0) + (k.hit && k.block ? 1 : 0), say = brief(c), long = say.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').length, rest = STATS.filter(([x]) => k[x]).map(([x, i]) => `<em>${sg(i)}${k[x]}</em>`).join(''), kind = ['junk', 'quest'].includes(k.kind) ? cap(k.kind).replace('Junk', 'Trouble') : k.hab ? 'Habit' : k.hit || k.flop ? 'Attack' : k.block ? 'Defense' : 'Trick';
    return `<${attr ? 'button' : 'div'} class="bc ${k.kind} r${Math.max(-1, k.r)} ${off ? 'off' : ''} ${cls}" data-c="${c.id}:${c.up || 0}" ${attr} ${style ? `style="${style}"` : ''} aria-label="${k.name}, costs ${cost}. ${describe(c).join(' ').replace(/<[^>]+>/g, '')}">${pic(CardArt.face(c.id), 'cface')}${coin(cost, live && cost < k.cost)}<b class="${c.up ? 'better' : ''}" style="--len:${(k.name.length * .47).toFixed(2)}">${k.name}</b><span class="kind">${kind}</span><span class="page"><span class="main ${size > 3 ? 'w2' : size > 2 ? 'w1' : ''}">${main}</span><span class="rest">${rest}</span><span class="txt ${long > (main ? 24 : 48) ? 'tiny' : long > (main ? 13 : 30) ? 'mid' : ''}">${say}</span></span>${k.once && k.kind !== 'junk' ? '<i class="once">once</i>' : ''}${extra}</${attr ? 'button' : 'div'}>`;
  }

  /* ---------- reading a card: point at it, or hold a finger on it ---------- */
  const WORDS = {
    exposed: ['Exposed', 'Takes 50% more damage. 1 less every turn.'], dizzy: ['Dizzy', 'Deals 25% less damage. 1 less every turn.'], tangle: ['Tangle', 'Loses that much Health every turn. Then it goes down by&nbsp;1.'],
    strength: ['Strength', 'That much more damage with every hit.'], purr: ['Purr', 'That much Defense after every turn. Getting hurt takes 1 off.'], defense: ['Defense', 'Stops that much damage until your next turn.'],
    habit: ['Habit', 'Play it once and it works for the whole fight.'], once: ['Once', 'Can be played once per fight.'], bean: ['Toe bean', 'A card that costs nothing and does 4 damage.'], kinds: ['Full Balou', 'Play a devious, a playful and a sweet card in one turn: 1 energy and 1 card.'],
  };
  // Some big gifts change what a word means.
  const why = w => w === 'kinds' && gift(T(), 'mask') ? 'Play cards of 2 different kinds in one turn: 1 energy and 1 card.' : w === 'purr' && gift(T(), 'engine') ? 'That much Defense after every turn.' : WORDS[w][1];
  // The full text of a card in short lines, and the words that need explaining. Numbers that are better or worse than usual get a colour.
  function reading(c) {
    const k = cardOf(c), t = T(), live = !!t.fight, out = [], w = [], num = (n, was) => `<b class="${n > was ? 'more' : n < was ? 'less' : ''}">${n}</b>`, word = id => { if (!w.includes(id)) w.push(id); return `<i>${WORDS[id][0]}</i>`; };
    if (k.q) { const { task, left } = questTask(t, k.q), to = { id: QUESTS[k.q].into, up: 0 }, r = reading(to); return { lines: [`${task}${left ? ` within ${plural(left, 'room')}` : ' <b class="less">in this room</b>'}.`, `Then this card turns into <b>${CARDS[to.id].name}</b> for the rest of the run: ${r.lines.join(' ')}`], words: r.words.filter(x => x !== 'defense') }; }
    const who = k.all ? ' to everyone' : k.rnd ? ' to a random opponent' : '', times = live ? cardTimes(t, k) : k.times || 1;
    if (k.hit) out.push(`Deal ${num(live ? cardHit(t, c) : k.hit, k.hit)} damage${who}${times > 1 ? ` ${times} times` : ''}.`); if (k.each) out.push('Hits once more for every card you played before it this turn.');
    if (k.flop) out.push(`Deal as much damage as Balou has ${word('defense')}${live ? `, now ${num(cardHit(t, c), 0)}` : ''}.`); if (k.zoom) out.push(`<b>${k.zoom}</b> more damage for every card you played before it this turn.`); if (k.knots) out.push(`The ${word('tangle')} on the opponent counts as extra damage.`);
    if (k.block) out.push(`Get ${num(live ? cardBlock(t, k) : k.block, k.block)} ${word('defense')}.`.replace('</b> ', '</b>&nbsp;')); if (k.stay) out.push('It stays for the next turn too.');
    if (k.tangle) out.push(`${k.all ? 'Give everyone' : 'Give'} ${num(live ? knot(t, k.tangle) : k.tangle, k.tangle)}&nbsp;${word('tangle')}.`); if (k.knot) out.push('Then double all the tangle on that opponent.');
    const to = k.all ? 'Everyone is' : 'The opponent is'; if (k.charm && k.dizzy) out.push(`${to} ${word('exposed')} for ${plural(k.charm, 'turn')} and ${word('dizzy')} for ${k.dizzy}.`); else if (k.charm) out.push(`${to} ${word('exposed')} for ${plural(k.charm, 'turn')}.`); else if (k.dizzy) out.push(`${to} ${word('dizzy')} for ${plural(k.dizzy, 'turn')}.`);
    if (k.bold) out.push(`Get <b>${k.bold}</b> ${word('strength')}.`); if (k.purr) out.push(`Get <b>${k.purr}</b> ${word('purr')}.`); if (k.heal) out.push(`Heal ${num(live ? healing(t, k.heal) : k.heal, k.heal)}.`); if (k.sneak) out.push('The next attack does double damage.');
    if (k.beans) out.push(`Get <b>${k.beans}</b> ${word('bean')} cards.`); if (k.draw) out.push(`Draw <b>${plural(k.draw, '</b>card', '</b>cards').replace(' </b>', '</b> ')}.`); if (k.energy) out.push(`Get <b>${k.energy}</b> energy.`); if (k.fish) out.push(`Find <b>${k.fish}</b> coins.`); if (k.free) out.push('All cards are free this turn.');
    if (k.after) out.push(`If you played a <b class="${k.after[0]}">${k.after[0]}</b> card this turn: ${Object.entries(k.after[1]).map(([a, n]) => a === 'tangle' ? `${n}&nbsp;${word('tangle')}` : a === 'block' ? `${n} more Defense` : `draw ${plural(n, 'card')}`).join(', ')}.`);
    if (k.text) { out.push(cap(k.text.replace('{n}', k.hab)) + '.'); for (const x of ['tangle', 'purr']) if (k.text.toLowerCase().includes(x)) word(x); if (k.text.includes('Full Balou')) word('kinds'); } if (k.count) out.push('Costs 1 less for every card you play this fight.');
    if (k.hab) w.unshift('habit'); else if (k.once && k.kind !== 'junk') word('once'); return { lines: out, words: w.slice(0, 4) };
  }
  // at: the middle of the small card. low: where the bottom of the large one goes; without it, the large one sits over the small one.
  let peek = null, seen = '', mouse = null, still = false;
  function showPeek(p) {
    const key = p ? `${p.i ?? ''}|${p.c.id}:${p.c.up || 0}|${Math.round(p.x)}` : ''; peek = p; $('.peek')?.remove(); for (const e of root.querySelectorAll('.reading')) e.classList.remove('reading'); root.classList.toggle('peeking', !!p);
    for (const e of root.querySelectorAll('.hand .bc')) { const d = p?.i >= 0 && !p.held ? +e.dataset.hand - p.i : 0; e.style.setProperty('--push', d ? `${Math.sign(d) * Math.max(6, 44 - Math.abs(d) * 10)}px` : '0px'); }
    if (!p) { seen = ''; return; } p.el?.classList.add('reading');
    const k = cardOf(p.c), t = T(), live = !!t.fight, cost = k.stuck ? '-' : live ? costOf(t, p.c) : k.cost, { lines, words } = reading(p.c), W = root.clientWidth, H = root.clientHeight, cw = CardArt.CW * 2, tw = Math.min(170, W - cw - 30), box = document.createElement('div');
    const type = ['junk', 'quest'].includes(k.kind) ? cap(k.kind).replace('Junk', 'Trouble') : `${cap(k.kind)} ${k.hab ? 'habit' : k.hit || k.flop ? 'attack' : k.block ? 'defense' : 'trick'}`, many = p.i >= 0 && needsTarget(k) && alive(t.fight).length > 1, tap = p.held ? 'Tap' : 'Click';
    const hint = !(p.i >= 0) ? '' : k.stuck ? 'Can not be played' : !canPlay(t, p.c) ? 'Not enough energy' : p.held ? 'Slide up to play' : p.i !== chosen ? `${tap} to choose` : many ? `Now ${tap.toLowerCase()} an opponent` : `${tap} again to play`;
    box.className = `peek ${seen === key ? '' : 'new'}`; box.innerHTML = `<div class="bc large ${k.kind} r${Math.max(-1, k.r)}" style="--s:2">${coin(cost, live && cost < k.cost)}<b class="${p.c.up ? 'better' : ''}" style="--len:${(k.name.length * .47).toFixed(2)}">${k.name}</b><span class="kind">${type}</span><div class="says">${lines.map(x => `<p>${x}</p>`).join('')}</div>${hint ? `<span class="hint ${k.stuck || !canPlay(t, p.c) ? 'no' : ''}">${hint}</span>` : ''}</div>${words.length ? `<div class="words" style="width:${tw}px">${words.map(x => `<p><b>${WORDS[x][0]}</b>${why(x)}</p>`).join('')}</div>` : ''}`;
    root.append(box); seen = key; const big = box.firstChild, side = box.children[1], h = Math.ceil(big.offsetHeight / 2) * 2, room = tw + 16, left = Math.max(15, Math.min(W - cw - 10, p.x - cw / 2)), right = left + cw + room <= W - 2 || left + cw / 2 <= W / 2;
    let x = left; if (side) x = right ? Math.min(left, W - cw - room - 4) : Math.max(left, room + 4); x = Math.max(15, x); const top = Math.max(62, Math.min(H - h - 12, p.low ? p.low - h : p.y - h / 2)); big.style.left = x + 'px'; big.style.top = top + 'px';
    big.style.height = h + 'px'; big.insertAdjacentHTML('afterbegin', pic(CardArt.face(p.c.id, h / 2), 'cface'));
    if (side) { side.style.left = (right ? x + cw + 12 : x - tw - 12) + 'px'; side.style.top = Math.max(62, Math.min(top + 2, H - side.offsetHeight - 10)) + 'px'; }
  }
  // Which card of the hand is at this spot. It goes by where the cards lie at rest, so nothing jumps when they move aside.
  function slotAt(x, y) {
    const h = $('.hand'); if (!h || locked) return -1; const r = h.getBoundingClientRect(), l = [...h.children]; if (y < r.top || y > r.bottom || !l.length) return -1; x -= r.left; let i = -1; l.forEach((e, n) => { if (x >= parseFloat(e.style.left)) i = n; });
    return i < 0 || x > parseFloat(l[i].style.left) + l[i].offsetWidth + 4 ? -1 : i;
  }
  function peekHand(i, held) {
    const e = root.querySelector(`[data-hand="${i}"]`), h = $('.hand'); if (!e) return showPeek(null); const s = root.getBoundingClientRect(), r = h.getBoundingClientRect();
    showPeek({ i, held, el: held ? null : e, c: T().fight.hand[i], x: r.left - s.left + parseFloat(e.style.left) + e.offsetWidth / 2, low: held ? r.top - s.top - 4 : s.height - 8 });
  }
  function peekCard(e, held) { const [id, up] = e.dataset.c.split(':'), s = root.getBoundingClientRect(), r = e.getBoundingClientRect(); showPeek({ held, el: null, c: { id, up: +up }, x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }); }
  /* ---------- what gear does ---------- */
  const POWER_SIGN = { disarm: 'defense', again: 'energy', tangle: 'tangle', block: 'defense', heal: 'heal', hit: 'attack', dizzy: 'dizzy', charm: 'exposed', draw: 'draw', energy: 'energy', bold: 'strength', dodge: 'dodge', befriend: 'health', royal: 'energy', storm: 'attack', copy: 'cards', air: 'dodge', purr: 'purr' };
  const POWER_ORDER = ['hit', 'block', 'heal', 'storm', 'befriend', 'disarm', 'tangle', 'energy', 'draw', 'bold', 'purr', 'charm', 'dizzy', 'dodge', 'air', 'royal', 'copy', 'again'], ONLY_SIGN = ['charm', 'dizzy', 'dodge', 'air', 'royal', 'copy', 'again'];
  // Its effects, the most important one first.
  const effects = g => { const main = g.slot === 'weapon' ? 'hit' : Object.keys(GEAR_POWER[g.slot].base)[0]; return POWER_ORDER.filter(x => g[x]).sort((a, b) => (b === main) - (a === main)); };
  // On the button: the first two, as a sign and a number.
  const chips = g => { const l = effects(g); return l.slice(0, 2).map((x, i) => `<span>${sg(POWER_SIGN[x])}${ONLY_SIGN.includes(x) ? '' : g[x]}${x === 'hit' && g.times ? `x${g.times}` : ''}${i && l.length > 2 ? '<u>+</u>' : ''}</span>`).join(''); };
  // In words, one line for every effect.
  function effectText(g, x) {
    const n = g[x], arm = g.slot === 'weapon', one = arm && !g.sweep, who = one ? 'The opponent is' : 'All opponents are', it = (a, b) => one ? a : b;
    return { hit: `${n} damage${g.times ? `, ${g.times} times,` : ''} to ${one ? 'one opponent' : 'all opponents'}${g.pierce ? ', straight past defense' : ''}`, block: `${n} defense`, heal: `Heal ${n}`, storm: `${n} damage to all opponents for each card in your hand`, befriend: `An ordinary opponent leaves, a big one takes ${n} damage`, disarm: `Take all their defense, and ${n} more`, tangle: `${one ? `Give ${n}` : `All opponents get ${n}`} tangle: hurts every turn`, energy: `${n} energy`, draw: `Draw ${plural(n, 'card')}`, bold: `${n} strength: +${n} damage with every hit`, purr: `${n} purr: defense after every turn`, charm: `${who} exposed: ${it('takes', 'they take')} 50% more damage`, dizzy: `${who} dizzy: ${it('does', 'they do')} 25% less damage`, dodge: 'The next hit misses Balou', air: 'Nothing can hit Balou until your next turn', royal: `Draw ${n} more and get energy for your whole hand`, copy: 'Copy your whole hand', again: 'All his other gear is ready again' }[x];
  }
  const gearText = g => effects(g).map(x => `<span class="does">${sg(POWER_SIGN[x])}<span>${effectText(g, x)}</span></span>`).join('') + [g.splash && 'The others take half', g.finish && 'Double damage below half health, and ready again if it defeats someone', g.fresh && 'Double damage above half health'].filter(Boolean).map(x => `<span class="does">${sg('attack')}<span>${x}</span></span>`).join('');
  function tellGear(e) {
    showPeek(null); const t = T(), g = t.gear?.find(x => x.slot === e.dataset.power); if (!g) return; const s = root.getBoundingClientRect(), r = e.getBoundingClientRect(), box = document.createElement('div'), w = t.fight?.wait?.[g.slot] || 0;
    box.className = 'peek'; box.innerHTML = `<div class="words" style="width:${Math.min(286, s.width - 24)}px"><p><b>${g.name}</b>${gearText(g)}<small>${w ? `Ready in ${plural(w, 'turn')}.` : `Costs no energy. Ready again ${plural(g.wait, 'turn')} after you use it.`}</small></p></div>`; root.append(box);
    const q = box.firstChild; q.style.left = Math.max(12, Math.min(s.width - q.offsetWidth - 12, r.left - s.left + r.width / 2 - q.offsetWidth / 2)) + 'px'; q.style.top = r.top - s.top - q.offsetHeight - 12 + 'px'; root.classList.add('peeking'); peek = { gear: e.dataset.power };
  }
  // Looks again at what is under the mouse, also after the screen was drawn anew.
  function hover() {
    if (root.hidden || drag) return; if (!mouse || locked) return peek && !peek.held ? showPeek(null) : 0; const i = slotAt(mouse.x, mouse.y); if (i >= 0) { if ((peek?.i !== i || !$('.peek')) && !dealing()) peekHand(i); return; }
    const e = document.elementFromPoint(mouse.x, mouse.y)?.closest('#below .bcards .bc'); if (!e) { const p = document.elementFromPoint(mouse.x, mouse.y)?.closest('#below [data-power]'); if (p) return peek?.gear === p.dataset.power && $('.peek') ? 0 : tellGear(p); return peek ? showPeek(null) : 0; } if (peek?.from !== e) { peekCard(e); peek.from = e; }
  }

  /* ---------- the top bar ---------- */
  function top() {
    const t = T(); if (!t) return `<div class="btitle"><b>Nine Lives Below</b></div>${btn('leave', 'Back', 'small')}`;
    const pips = Array.from({ length: t.map.length }, (_, i) => `<i class="${i < t.row ? 'done' : i === t.row ? 'now' : ''} ${i === t.map.length - 1 ? 'last' : ''}"></i>`).join('');
    return `<div class="btitle"><b>${FLOORS[t.floor].name}</b><span class="pips" aria-label="Room ${Math.max(0, t.row + 1)} of ${t.map.length}">${pips}</span></div>
      <span class="stat hpstat" aria-label="Health">${sg('health')}${HP()}<small>/${t.max}</small></span><span class="stat" aria-label="Coins">${sg('coins')}${t.fish}</span><button class="stat" data-b="deck" aria-label="Balou's bag: cards, charms and finds">${sg('bag')}${t.bag.length}</button>`;
  }

  /* ---------- advice ---------- */
  function tell(key, b = '') {
    const who = G.speaker(), l = TIPS[key]?.[who]; if (!l) return; says = `<button class="bsay" data-b="hush">${pic(portrait(who))}<span><b>${ADVISORS[who]}:</b> ${pickOne(l).replace('{b}', b)}</span></button>`;
  }
  const bold = () => G.speaker() === 'felix';
  const mark = () => `<span class="pickme" title="${ADVISORS[G.speaker()]} would take this one">${pic(portrait(G.speaker()))}</span>`;
  // What the speaker would do. Felix likes adventure and big hits, Mickey likes safety and small decks.
  function bestCard(cards) { const v = c => { const k = cardOf(c), hit = ((k.hit || 0) * (k.times || 1) * (k.all ? 1.4 : 1) + (k.tangle || 0) * 2.5) / Math.max(1, k.cost), soft = ((k.block || 0) + (k.heal || 0) * 2 + (k.purr || 0) * 3) / Math.max(1, k.cost) + (k.draw || 0) * 3 + (k.dizzy || 0) * 3; return (bold() ? hit * 1.5 + (k.bold || 0) * 5 + soft * .4 : soft * 1.5 + hit * .4) + k.r * 2 + (k.hab ? 6 : 0); }; return cards.reduce((a, c, i) => v(c) > v(cards[a]) ? i : a, 0); }
  function bestNode(t, cols) { const low = t.hp < t.max * .45, w = low ? { rest: 9, event: 5, shop: 6, stash: 8, fight: 2, elite: 0, boss: 1 } : bold() ? { elite: 9, fight: 6, event: 5, stash: 8, shop: 3, rest: 1, boss: 9 } : { rest: 6, shop: 7, event: 8, stash: 9, fight: 4, elite: 1, boss: 9 }; return cols.reduce((a, c) => w[t.map[t.row + 1][c].type] > w[t.map[t.row + 1][a].type] ? c : a, cols[0]); }

  /* ---------- the map: a cut through the ground, from the stairs at the top down to the boss ---------- */
  let mapCv = null, mapAt = -1, walk = null;
  function mapView() {
    const t = T(), can = reachable(t), best = bestNode(t, can), w = V.w, px = V.css, flap = atFlap(t), cv = mapCv = document.createElement('canvas'); cv.width = w; const high = cv.height = BelowMap.look(t); BelowMap.paint(cv, t, can, clock, walk); mapAt = -1;
    const nodes = walk ? '' : can.map(k => { const n = t.map[t.row + 1][k], bs = n.type === 'boss', x = BelowMap.X(t.row + 1, k, w) * px, y = BelowMap.Y(t.row + 1, k) * px; return `<button class="mnode ${bs ? 'big' : ''}" data-node="${k}" style="left:${x}px;top:${y}px" aria-label="${NAMES[n.type]}">${k === best && can.length > 1 ? mark() : ''}<span>${bs ? FOES[t.boss].name : NAMES[n.type]}</span></button>`; }).join('');
    const loot = t.bag.length || t.fish, kinds = t.row < 0 ? 'Pick a way down.' : loot ? `At risk: ${plural(t.bag.length, 'find')}, ${plural(t.fish, 'coin')}` : 'Nothing to lose yet.';
    return { html: `<div class="bmap"><div class="mapin" style="height:${high * px}px">${nodes}</div></div><div class="mapbar">${says || `<p>${kinds}</p>`}<div class="row"><span class="risk">${says ? kinds : ''}</span>${t.row < 0 && !t.floor ? btn('undo', 'Leave') : btn('gohome', flap ? 'Go home' : 'Slip out')}</div></div>`, after: () => { cv.style.width = w * px + 'px'; $('.mapin').prepend(cv); const m = $('.bmap'); m.style.bottom = $('.mapbar').offsetHeight + 'px'; m.scrollTop = t.row < 0 ? 0 : BelowMap.Y(t.row) * px - m.clientHeight * .3; } };
  }
  // Balou walks to the room first, then it opens.
  function walkTo(c) {
    const t = T(), m = $('.bmap'), y0 = m.scrollTop, y1 = Math.max(0, Math.min(m.scrollHeight - m.clientHeight, BelowMap.Y(t.row + 1, c) * V.css - m.clientHeight * .45)); locked = true; walk = { c, u: 0 }; for (const b of root.querySelectorAll('.mnode')) b.remove(); Sound.tap(); const from = clock;
    walk.step = () => { walk.u = Math.min(1, (clock - from) / .75); m.scrollTop = y0 + (y1 - y0) * walk.u; if (walk.u < 1) return; walk = null; locked = false; if (T() !== t) return; (t.way ??= [])[t.row + 1] = c; enterNode(t, c, S()); show(); };
  }
  const NAMES = { fight: 'Fight', elite: 'Big trouble', rest: 'Sunny spot', stash: 'Treasure', shop: 'Trader', event: 'Surprise', boss: 'Boss' };

  /* ---------- the quiet rooms ---------- */
  const panel = (title, html, cls = '') => ({ html: `${says}<div class="bpanel ${cls}"><h2>${title}</h2><div class="bbody">${html}</div></div>` });
  const opt = (attr, icon, title, text, right = '', off = false) => `<button class="btn bopt" ${attr} ${off ? 'disabled' : ''}>${icon ? `<i>${icon}</i>` : ''}<span>${title}<small>${text}</small></span>${right}</button>`;
  const price = n => `<span class="price">${sg('coins')}${n}</span>`;
  const treatLine = id => { const k = TREATS[id]; return Object.entries({ energy: n => `${n} energy`, heal: n => `Heal ${n}`, draw: n => `Draw ${n} cards`, bold: n => `${n} Strength`, tangle: n => `Tangle everyone ${n}`, block: n => `${n} Defense`, hit: n => `${n} damage to everyone`, charm: n => `Everyone is Exposed for ${n} turns`, sneak: () => 'The next attack does double damage', purr: n => `${n} Purr`, free: () => 'All cards are free this turn' }).filter(([x]) => k[x]).map(([x, f]) => f(k[x])).join('. '); };
  // A quest card and what becomes of it, next to each other.
  const questPair = id => `<div class="bcards pair">${card({ id: 'q' + id, up: 0 })}<i class="into"></i>${card(newCard(T(), QUESTS[id].into))}</div>`;
  const VIEWS = {
    pack: t => panel('Before you go down', `<p>Everybody packed something. Balou can take one thing.</p>${t.data.packs.map((p, i) => { const o = PACKS[p.who][p.i]; return opt(`data-pack="${i}"`, pic(portrait(p.who)), `${{ mickey: 'Mickey', felix: 'Felix', balou: 'Balou' }[p.who]}: ${o.label}`, o.note); }).join('')}`),
    map: mapView,
    reward: t => {
      const d = t.data, loot = (d.trinket ? `<p class="got souvenir">${pic(trinketPic(d.trinket), 'big')}<span><b>New souvenir: ${TRINKETS[d.trinket].name}!</b> ${TRINKETS[d.trinket].text} It goes on the shelf at home, for good.</span></p>` : '') + (d.finds.length ? `<div class="grid">${G.findBoxes(d.finds)}</div>` : ''), got = [`${sg('coins')} ${d.fish} coins`, d.treat && `${pic(treatPic(d.treat))} ${TREATS[d.treat].name}`, ...d.charms.map(c => `${pic(charmPic(c))} ${CHARMS[c].name}: ${charmText(c)}`), d.opened && `${sg('strength')} <b>Level ${d.opened} is open!</b>`].filter(Boolean).map(x => `<p class="got">${x}</p>`).join('');
      if (d.pick && !d.picked) return panel('The boss is beaten!', `${got}${loot}<p><b>Take one big charm:</b></p>${d.pick.map(c => opt(`data-big="${c}"`, pic(charmPic(c)), CHARMS[c].name, charmText(c))).join('')}`);
      if (d.last) return panel('Nine Lives Below is beaten!', `${got}${loot}${btn('won', 'Go home as a hero', 'go wide')}`);
      const best = bestCard(d.cards); return panel(d.pick ? 'And a new card' : 'You won!', `${d.pick ? '' : got + loot}<p><b>Pick a card for this run:</b></p><div class="bcards">${d.cards.map((c, i) => card(c, `data-learn="${i}"`, i === best ? mark() : '', false, look === `learn:${i}` ? 'on' : '')).join('')}</div>${aboutAny('learn', d.cards, 'Take this card')}${btn('skip', 'Take no card', 'wide')}`);
    },
    gift: t => { const l = t.data.gifts, best = l.findIndex(g => GIFTS[g].who === (bold() ? 'f' : 'm')); return panel('Three presents!', `<p>They wait at the bottom of the stairs. Balou can only carry one, and it works for the rest of the run.</p>${l.map((g, i) => opt(`data-present="${g}"`, pic(giftPic(g)), GIFTS[g].name, GIFTS[g].text, i === best ? mark() : '')).join('')}`); },
    quest: t => { const id = t.data.quest, q = QUESTS[id]; return panel('Somebody lost something', `<p>A quest: <b>${q.task(q.n)}</b> within ${q.rooms} rooms. Until then the card is useless. In time, it turns into <b>${CARDS[q.into].name}</b>. Too late, and it is gone.</p>${questPair(id)}${btn('takequest', 'Take the quest', 'go wide')}${btn('next', 'Leave it', 'wide')}`); },
    stairs: t => panel(`Down to ${FLOORS[t.floor + 1].name.replace(/^The/, "the")}?`, `<p>In the bag: <b>${plural(t.bag.length, 'find')}</b> and <b>${plural(t.fish, 'coin')}</b>. Balou has ${t.hp} of ${t.max} Health.</p>${opt('data-b="deeper"', pic(thing('stairs')), 'Go deeper', `${t.floor + 2 === FLOORS.length ? 'Short and very dangerous: the First Cat waits here, with the best loot of all.' : 'Better loot and tougher opponents.'}${t.hp < t.max ? ` Heals ${Math.min(t.max - t.hp, Math.ceil(t.max * STAIRS_HEAL))} on the way` : ''}`)}${opt('data-b="gohome"', pic(thing('flap')), 'Go home', 'Everything in the bag is safe')}`),
    rest: t => { const n = Math.min(t.max - t.hp, napOf(t)), low = t.hp < t.max * (bold() ? .5 : .7); return panel('A sunny spot', `${opt('data-b="nap"', sg('heal'), 'Nap', n ? `Heal ${n} (now ${t.hp} of ${t.max})` : 'He is not tired at all', low ? mark() : '')}${opt('data-b="train"', sg('strength'), 'Practise', 'Make one card better for this run', low ? '' : mark())}${opt('data-b="gohome"', pic(thing('flap')), 'Go home through the cat flap', `Keep ${plural(t.bag.length, 'find')} and ${plural(t.fish, 'coin')}`)}`); },
    stash: t => { const d = t.data; return panel('Treasure!', `<div class="grid">${G.findBox(d.find)}</div><p><b>Take one lucky charm:</b></p>${d.charms.map(c => opt(`data-charm="${c}"`, pic(charmPic(c)), CHARMS[c].name, charmText(c))).join('')}`); },
    shop: t => { const d = t.data, no = p => p > t.fish, it = ITEM[d.find.id]; return panel('The mole trader', `<p>"Everything half price. The price is just twice as high." You have ${t.fish} coins.</p><div class="bcards four">${d.cards.map((c, i) => c.sold ? '' : `<div class="priced">${card(c, `data-buy="${i}"`, '', no(c.price), look === `buy:${i}` ? 'on' : '')}${price(c.price)}</div>`).join('')}</div>${aboutAny('buy', d.cards, 'Buy this card')}
      ${d.charms.map((c, i) => c.sold ? '' : opt(`data-buycharm="${i}"`, pic(charmPic(c.id)), CHARMS[c.id].name, charmText(c.id), price(c.price), no(c.price))).join('')}${d.treats.map((c, i) => c.sold ? '' : opt(`data-buytreat="${i}"`, pic(treatPic(c.id)), TREATS[c.id].name, treatLine(c.id), price(c.price), no(c.price) || treatRoom(t) < 1)).join('')}
      ${d.find.sold ? '' : opt('data-b="buyfind"', it.r ? pic(piecePic(it.id)) : G.itemPic(it.id), it.name, `${RARITY[it.r].name} ${it.r ? 'piece' : 'find'}, to take home`, price(d.find.price), no(d.find.price))}${d.forgot ? '' : opt('data-b="forget"', sg('give'), 'Forget a card', 'Take it out of your cards', price(d.forget), no(d.forget))}${btn('next', 'Move on', 'go wide')}`); },
    event: t => {
      if (t.data.meet) return meetView(t); const e = EVENTS[t.data.id], d = t.data; if (d.done) return panel(e.title, `<p>${d.done}</p>${d.find ? `<div class="grid">${G.findBox(d.find)}</div>` : ''}${d.quest ? `<p>${QUESTS[d.quest].task(QUESTS[d.quest].n)} within ${QUESTS[d.quest].rooms} rooms, and the card turns into <b>${CARDS[QUESTS[d.quest].into].name}</b>.</p>${questPair(d.quest)}` : ''}${btn('next', 'Move on', 'go wide')}`);
      return panel(e.title, `<p>${e.text}</p>${e.options.map((o, i) => opt(`data-event="${i}"`, '', o.label, o.note, i === (bold() ? 0 : 1) ? mark() : '', o.fish < 0 && t.fish < -o.fish || o.hp < 0 && t.hp <= -o.hp)).join('')}`);
    },
    end: t => { const d = t.data, gone = d.lost.length || d.fishLost; return panel({ boss: 'Balou did it!', home: 'Home with the loot', slip: 'Out through a gap', sleepy: 'Balou lost this one' }[d.how], `<p>${d.how === 'boss' && t.depth === S().bosses - 1 ? `Level ${S().bosses + 1} is open now! ` : ''}${gone ? d.how === 'slip' ? `He dropped ${plural(d.lost.length, 'find')} and ${plural(d.fishLost, 'coin')} on the way out. ` : `He ran home to his bed. The loot is gone: ${plural(d.lost.length, 'find')} and ${plural(d.fishLost, 'coin')}. ` : d.how === 'sleepy' ? 'He had not found anything yet. ' : ''}${t.fish || t.bag.length ? `He brings home ${plural(t.fish, 'gold coin')}${t.bag.length ? ' and:' : '.'}` : ''}</p>${t.bag.length ? `<div class="grid">${G.findBoxes(t.bag)}</div>` : ''}${btn('done', t.bag.length ? 'Put it all away' : 'Back home', 'go wide')}`); },
  };
  const sorted = t => [...t.deck].sort((a, b) => CARDS[a.id].kind.localeCompare(CARDS[b.id].kind) || a.id.localeCompare(b.id));
  const napOf = t => Math.ceil(t.max * NAP * (rule(t, 'market') ? .75 : 1));
  // The first tap on a card explains it, the second one takes it.
  const about = (key, c, label) => look === key ? `<div class="about"><b>${cardOf(c).name}</b> ${describe(c).join(' ')}${label ? btn(key, label, 'go wide') : ''}</div>` : '';
  const aboutAny = (kind, list, label) => list.map((c, i) => c.sold ? '' : about(`${kind}:${i}`, c, label)).join('');
  // Pages that open over a room.
  const PAGES = {
    train: t => panel('Practise which card?', `<div class="bcards">${t.deck.map((c, i) => c.up || !CARDS[c.id].up ? '' : card({ ...c, up: 1 }, `data-train="${i}"`, '', false, look === `train:${i}` ? 'on' : '')).join('')}</div><p class="small">The cards show what they become.</p>${aboutAny('train', t.deck.map(c => ({ ...c, up: 1 })), 'Practise this one')}${btn('close', 'Back', 'wide')}`, 'tall'),
    forget: t => panel('Forget which card?', `<div class="bcards">${t.deck.map((c, i) => card(c, `data-forget="${i}"`, '', false, look === `forget:${i}` ? 'on' : '')).join('')}</div>${aboutAny('forget', t.deck, 'Forget this one')}${btn('close', 'Back', 'wide')}`, 'tall'),
    slip: t => panel('Slip out now?', `<p>Balou can only leave with everything at a sunny spot or after a boss. If he slips out here, he drops half of it: he keeps about ${plural(Math.ceil(t.bag.length / 2), 'find')} and ${plural(Math.ceil(t.fish / 2), 'coin')}.</p>${btn('slip', 'Slip out with half', 'wide')}${btn('close', 'Stay', 'go wide')}`),
    pile: () => { const f = T().fight, l = sub.which === 'draw' ? [...f.draw].sort((a, b) => a.id.localeCompare(b.id)) : f.disc; return panel(sub.which === 'draw' ? 'Cards still to draw' : 'Played cards', `${l.length ? `<div class="bcards">${l.map(c => card(c)).join('')}</div>` : '<p>No cards here now.</p>'}${sub.which === 'draw' ? '<p class="small">Not in the order they will come.</p>' : ''}${btn('close', 'Back', 'go wide')}`, 'tall'); },
    foe: () => { const e = F().foes[sub.i], k = FOES[e.id], m = moveOf(e); return panel(k.name, `<p>${k.about ? k.about + '. ' : ''}Next: ${moveText(e, m)}.</p>${[['charm', 'exposed', 'Exposed', 'takes 50% more damage'], ['dizzy', 'dizzy', 'Dizzy', 'deals 25% less damage'], ['tangle', 'tangle', 'Tangle', 'takes that much damage at its turn'], ['bold', 'strength', 'Strength', 'more damage with every hit'], ['block', 'defense', 'Defense', 'stops that much damage']].filter(([x]) => e[x] > 0).map(([x, i, n, d]) => `<p class="got">${sg(i)} ${n} ${e[x]}: ${d}</p>`).join('')}${btn('close', 'Back', 'go wide')}`); },
    treat: () => { const t = T(), id = t.treats[sub.i]; return panel(TREATS[id].name, `<p class="got">${pic(treatPic(id))} ${treatLine(id)}. Eating costs no energy.</p>${btn('eat', 'Eat it', 'go wide', !t.fight && !TREATS[id].heal)}${btn('toss', 'Throw it away', 'wide')}${btn('close', 'Keep it', 'wide')}`); },
    deck: t => panel("Balou's bag", `${t.gifts?.length ? `<p><b>Big presents</b></p>${t.gifts.map(g => `<p class="got">${pic(giftPic(g))} <span><b>${GIFTS[g].name}.</b> ${GIFTS[g].text}</span></p>`).join('')}` : ''}${t.quests?.length ? `<p><b>Quests</b></p>${t.quests.map(q => { const { task, left } = questTask(t, q.id); return `<p class="got">${sg('cards')} <span><b>${QUESTS[q.id].name}.</b> ${task}. ${left ? plural(left, 'room') + ' left' : 'This is the last room'}. Turns into ${CARDS[QUESTS[q.id].into].name}</span></p>`; }).join('')}` : ''}${t.charms.length ? `<p><b>Lucky charms</b></p>${t.charms.map(c => `<p class="got">${pic(charmPic(c))} <span><b>${CHARMS[c].name}.</b> ${charmText(c)}${c === 'number' ? `. Next: ${9 - t.count % 9}` : ''}</span></p>`).join('')}` : ''}${t.treats.length ? `<p><b>Treats</b></p><div class="treats inbag">${treatButtons(t)}</div>` : ''}${t.rules.length ? `<p><b>House rules</b></p>${RULES.filter(r => t.rules.includes(r.id)).map(r => `<p>${r.name}. ${r.text}.</p>`).join('')}` : ''}${t.bag.length ? `<p><b>Finds, at risk until he is home</b></p><div class="grid">${G.findBoxes(t.bag)}</div>` : ''}<p><b>${t.deck.length} cards</b></p><div class="bcards">${sorted(t).map((c, i) => card(c, `data-see="${i}"`, '', false, look === `see:${i}` ? 'on' : '')).join('')}</div>${aboutAny('see', sorted(t))}<p class="small">Play a <b class="devious">devious</b>, a <b class="playful">playful</b> and a <b class="sweet">sweet</b> card in one turn for a Full Balou: 1 energy and 1 card.</p>${btn('close', 'Back', 'go wide')}`, 'tall'),
  };
  function moveText(e, m) {
    if (m.stun) return 'stunned, does nothing'; const t = T(), hp = hpScale(t);
    return [m.hit && `attack for ${foeHit(t, e, m)}${m.times ? `, ${m.times} times` : ''}`, m.guard && `${Math.round(m.guard * hp)} Defense${m.all ? ' for everyone' : ''}`, m.bold && `${m.bold} Strength`, m.wet && 'make Balou wet, so he gets 25% less Defense', m.dizzy && 'make Balou dizzy, so he deals 25% less damage', m.steal && 'steal coins', m.give && `put ${plural(m.give[1], CARDS[m.give[0]].name.toLowerCase())} in his cards`, m.eat && `take ${m.eat} of his cards until it is defeated`, m.call && `call a ${FOES[m.call].name.toLowerCase()}`, m.drain && 'heal itself', m.flee && 'get away', m.sleep && 'sleep', m.wind && `get ready for something big. Deal ${Math.max(0, windAt(t, e) - e.took)} more damage this turn to stop it`].filter(Boolean).join(', ');
  }
  function meetView(t) {
    const m = t.data, id = m.meet, f = FRIENDS[id], me = S().friends[id] || { p: 0, met: 0 }; m.story ??= me.met < f.stories.length ? me.met : f.stories.length + between(0, f.later.length - 1); const s = [...f.stories, ...f.later][m.story];
    const hearts = `<p class="got">${Array.from({ length: GIFT_AT }, (_, i) => `<span class="${i < friendHearts(me.p) ? '' : 'dim'}">${sg('health')}</span>`).join('')} Friendship</p>`;
    if (m.done) return panel(f.name, `<p>${m.done}</p>${m.got ? `<p><b>${m.got}</b></p>` : ''}${m.find ? `<div class="grid">${G.findBox(m.find)}</div>` : ''}${m.gift ? `<p><b>${f.name} is now your best friend and gives you something special: ${ITEM[m.gift].name}!</b></p>` : ''}${hearts}${btn('next', `Bye ${f.name}!`, 'go wide')}`);
    const say = o => [o.risk && 'A gamble', o.kind && 'Kind', o.coins && `Get ${o.coins} coins`, o.hp && `Heal ${o.hp}`, o.find && 'Get a find', o.lose && `or lose ${-o.lose.hp} Health`].filter(Boolean).map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(', ').replace(', or', ' or');
    return panel(me.met ? f.name : 'Who is that?', `<p>${s.text}</p>${s.options.map((o, i) => opt(`data-say="${i}"`, '', o.say, say(o))).join('')}`);
  }
  function choose(i) {
    const w = T(), m = w.data; if (!m?.meet || m.done) return; const id = m.meet, f = FRIENDS[id], o = [...f.stories, ...f.later][m.story].options[i], bad = o.risk && Math.random() < o.risk, r = bad ? o.lose : o;
    const g = gain(w, { hp: r.hp, fish: r.coins, find: r.find }, S()), me = S().friends[id] ??= { p: 0, met: 0 }, gift = f.gift[1]; me.met++; me.p += o.kind ? 2 : 1; m.find = g.find; m.got = g.text; m.done = r.then;
    if (friendHearts(me.p) >= GIFT_AT && !S().have[gift]) { S().have[gift] = 1; S().fresh.push(gift); m.gift = gift; } bad ? Sound.hurt() : Sound.good(); G.addXp(3); draw();
  }

  /* ---------- the fight ---------- */
  const treatButtons = t => t.treats.map((id, i) => `<button data-treat="${i}" aria-label="${TREATS[id].name}: ${treatLine(id)}">${pic(treatPic(id))}</button>`).join('');
  // Where everybody stands, in scene pixels.
  function layout(f) {
    const w = V.w, l = f.foes.map(e => foeSprite(e.id).width), n = l.length, all = l.reduce((a, b) => a + b, 0), from = 62, room = w - 2 - from;
    if (n < 2 || all <= room) { const gap = Math.min(12, (room - all) / (n + 1)); let x = from + Math.max(0, (room - all - gap * (n - 1)) / 2); if (all > room) x = w - 1 - all; return l.map(q => { const c = x + q / 2; x += q + gap; return c; }); }
    const a = meX() + 25 + Math.max(22, l[0] / 2 - 6), b = w - Math.max(20, l[n - 1] / 2 - 4); if (n === 2) return [a, b];   // a crowd stands closer together, but nobody loses a health bar
    const mid = (a + l[0] / 2 + b - l[2] / 2) / 2; return [a, Math.max(a + 42, Math.min(b - 42, mid)), b];
  }
  const meX = () => F()?.foes.length > 2 ? 27 : 34, gy = () => V.bot - (T()?.phase === 'fight' && !sub ? Math.max(32, Math.min(56, V.bot - 170)) : 11);
  const ST = [['charm', 'exposed'], ['dizzy', 'dizzy'], ['tangle', 'tangle'], ['bold', 'strength'], ['purr', 'purr'], ['wet', 'wet'], ['sneak', 'sneak'], ['dodge', 'dodge']];
  const meHalf = () => F()?.foes.length > 2 ? 22 : 26;
  const states = e => ST.map(([k, i]) => e[k] > 0 ? `<span>${sg(i)}${e[k]}</span>` : '').join('');
  const lifeBar = (hp, max, block) => `<div class="life ${block ? 'guarded' : ''}"><i style="width:${Math.max(0, hp / max * 100)}%"></i><b>${hp}<small>/${max}</small></b>${block ? `<span class="shield">${pic(sign('defense'))}<em>${block}</em></span>` : ''}</div>`;
  function marks() {
    const t = T(), f = F(), xs = layout(f), y = gy(), c = f.hand[chosen], aim = swing || c && needsTarget(cardOf(c));
    return f.foes.map((e, i) => {
      if (e.hp <= 0) return ''; const m = moveOf(e), sp = foeSprite(e.id), parts = [], near = Math.min(...f.foes.map((q, j) => j !== i && q.hp > 0 ? Math.abs(xs[j] - xs[i]) : 999), 2 * (xs[i] - meX()) - 2 * meHalf() - 4), w = Math.max(44, Math.min(120, sp.width * V.css, near * V.css - 8)), topY = Math.max(t.treats.length ? 104 : 54, (y - sp.height - (FOES[e.id].flutter ? 18 : 0)) * V.css - 34);
      if (m.hit) parts.push(`<em class="hit">${sg('attack')}${foeHit(t, e, m)}${m.times ? `<u>x${m.times}</u>` : ''}</em>`); if (m.wind) parts.push(`<em class="hit">${sg('wind')}${Math.max(0, windAt(t, e) - e.took)}</em>`); for (const [k, s] of [['guard', 'defense'], ['bold', 'strength'], ['wet', 'wet'], ['dizzy', 'dizzy'], ['steal', 'steal'], ['give', 'give'], ['eat', 'eat'], ['call', 'call'], ['drain', 'heal'], ['sleep', 'sleep'], ['flee', 'flee'], ['stun', 'stun']]) if (m[k]) parts.push(sg(s));
      return `<button class="foe2 ${aim ? 'aim' : ''}" data-foe="${i}" aria-label="${FOES[e.id].name}, ${e.hp} Health. Next: ${moveText(e, m)}" style="left:${xs[i] * V.css}px;top:${topY}px;width:${w}px;height:${y * V.css - topY + 50}px"><span class="intent2 ${m.hit ? 'red' : ''}">${parts.join('')}</span><span class="under">${lifeBar(e.hp, e.max, e.block)}<span class="states">${states(e)}</span></span></button>`;
    }).join('') + `<div class="me2" style="width:${meHalf() * 2 * V.css}px;left:${meX() * V.css}px;top:${y * V.css + 10}px">${lifeBar(HP(), t.max, f.block)}<span class="states">${states(f)}${Object.entries(f.habits || {}).map(([id, n]) => `<span class="hab" title="${CARDS[id].name}">${CARDS[id].name.slice(0, 2)}${n > 1 ? n : ''}</span>`).join('')}</span></div>`;
  }
  // The weapon goes for one opponent. With more than one around, the player picks who.
  let swing = false, blade = ''; const arms = () => T().gear?.find(g => g.slot === 'weapon');
  function use(slot, target) { swing = false; const t = T(), l = usePower(t, slot, target); if (!l) return draw(); root.querySelector('.tell')?.remove(); root.querySelectorAll('.aim').forEach(e => e.classList.remove('aim')); blade = slot === 'weapon' ? arms().id : ''; banner(t.gear.find(g => g.slot === slot).name); Sound.good(); playback(l, afterMove); }
  function fightView() {
    const t = T(), f = F(), n = f.hand.length, wide = root.clientWidth - 22, cw = root.clientHeight < 720 ? 84 : CardArt.CW, stepX = n > 1 ? Math.min(cw + 5, (wide - cw) / (n - 1)) : 0, x0 = 9 + (wide - cw - stepX * (n - 1)) / 2, k = f.hand[chosen] && cardOf(f.hand[chosen]);
    const sides = ['devious', 'playful', 'sweet'].map(s => `<i class="${s} ${f.sides?.[s] ? 'on' : ''}"></i>`).join('');
    return `<div class="marks2">${marks()}</div>${t.treats.length ? `<div class="treats">${treatButtons(t)}</div>` : ''}${says}
      <div class="fdock">
        ${swing ? `<div class="tell"><b>${arms().name}</b>${gearText(arms())}<em>Now ${mouse ? 'click' : 'tap'} an opponent.</em></div>` : k ? `<div class="tell"><b>${k.name}</b> ${describe(f.hand[chosen]).join(' ')} <em>${!canPlay({ ...t, fight: f }, f.hand[chosen]) ? k.stuck ? '' : 'Not enough energy.' : needsTarget(k) && alive(f).length > 1 ? `Now ${mouse ? 'click' : 'tap'} an opponent.` : `${mouse ? 'Click' : 'Tap'} again to play.`}</em></div>` : ''}
        <div class="frow"><div class="orb" aria-label="${f.energy} energy"><b>${f.energy}</b><span class="sides ${f.full ? 'full' : ''}" title="Devious, playful and sweet in one turn: Full Balou">${sides}</span></div>
          <div class="gear ${!locked && !f.hand.some(c => canPlay(t, c)) ? 'last' : ''}">${(t.gear || []).map(g => { const w = f.wait?.[g.slot] || 0, look = g.slot !== 'weapon' && ITEM[S().decor[g.slot]] ? S().decor[g.slot] : g.id; return `<button data-power="${g.slot}" class="${w || locked ? 'off' : 'ready'} ${swing && g.slot === 'weapon' ? 'on' : ''}" aria-disabled="${!!w}" aria-label="${g.name}: ${addsText(g)}${w ? `. Ready in ${w}` : ''}"><i>${pic(itemSprite(look))}</i>${w ? `<b>${w}</b>` : ''}${chips(g)}</button>`; }).join('')}</div>
          <button class="btn go endbtn" data-b="endturn" ${locked ? 'disabled' : ''}>End<br>turn</button></div>
        <div class="hand" style="height:${Math.round(cw * 1.46) + 18}px">${f.hand.map((c, i) => { const mid = (n - 1) / 2, arc = Math.round(Math.pow(Math.abs(i - mid), 1.6) * 1.6), ov = i === chosen || i === n - 1 ? 0 : Math.max(0, cw - stepX - 4); return card(c, `data-hand="${i}" data-u="${c.u}"`, '', !canPlay({ ...t, fight: f }, c), `${i === chosen ? 'sel' : ''} ${ov > 30 ? 'thin' : ov > 6 ? 'snug' : ''}`, `--s:${cw / CardArt.CW};left:${x0 + stepX * i}px;top:${10 + arc}px;z-index:${i === chosen ? 30 : i + 1};--n:${i};--ov:${ov}px`); }).join('')}</div>
        <div class="piles"><button data-pile="draw">${pic(CardArt.pile(Math.min(3, Math.ceil(f.draw.length / 4)), 0))}<span><b>${f.draw.length}</b> to draw</span></button><button data-pile="disc"><span><b>${f.disc.length}</b> played</span>${pic(CardArt.pile(Math.min(3, Math.ceil(f.disc.length / 4)), 1))}</button></div>
      </div>`;
  }

  /* ---------- putting it on the screen ---------- */
  function draw() {
    const t = T(); if (!t) return; root.hidden = false; const fight = t?.phase === 'fight' && !sub, name = sub ? 'page' : t.phase;
    let v; if (fight) v = { html: fightView() }; else if (sub) v = PAGES[sub.id](t); else v = VIEWS[t.phase](t);
    const same = view === name + (t?.row ?? '') + (sub?.id || ''), y = same ? $('.bbody')?.scrollTop : 0; view = name + (t?.row ?? '') + (sub?.id || ''); const was = fight && lay();
    root.className = `in-${name}`; root.innerHTML = `<div class="btop">${top()}</div>${v.html}`; if (y) $('.bbody').scrollTop = y;
    const d = $('.fdock') || $('.bpanel') || $('.mapbar'); V.bot = Math.round(d.offsetTop / V.css); if (fight) { const m = $('.marks2'); m.innerHTML = marks(); settle(was); } else moves.clear(); v.after?.(); peek = null; hover(); G.save();
  }
  function show() {
    const t = T(); G.measure(); G.nextSpeaker(); shown = null; locked = false; chosen = -1; swing = false; sub = null; says = ''; look = ''; drag = null; fx = []; if (t?.fight) { for (const c of t.fight.hand) c.u ??= t.fight.dealt = (t.fight.dealt || 0) + 1; known = { u: 0, mixed: t.fight.mixed || 0 }; } moves.clear(); air.innerHTML = ''; flying = { draw: 0, disc: 0 }; ghosts = []; me.dx = 0;
    if (!t) return draw();
    if (t.phase === 'map') { if (t.hp < t.max * .35) tell('mapHurt'); else if (t.bag.length > 1 && Math.random() < .5) tell('risk', t.bag.length); else if (t.row < 0 || Math.random() < .4) tell('map'); }
    if (['rest', 'stash', 'shop', 'event', 'gift', 'quest'].includes(t.phase) && !t.data?.meet && Math.random() < (t.phase === 'gift' ? 1 : .4)) tell(t.phase); if (t.phase === 'end') tell(t.data.how === 'sleepy' ? 'lost' : 'won');
    if (t.phase === 'fight' && t.fight.turn === 1) { if (t.floor + t.row === 0) tell('tutorial'); else if (t.gear?.length && t.row === 0) tell('power'); fadeTip(); if (t.fight.kind !== 'fight') banner(t.fight.kind === 'boss' ? FOES[t.boss].name : 'Big trouble!', 'red'); }
    draw(); news(); G.tune();
  }
  const fadeTip = () => { const mine = says; if (mine) setTimeout(() => { if (says === mine) { says = ''; $('.bsay')?.remove(); } }, 5000); };
  // A word of advice at the start of a turn, each kind once in a fight.
  function advise() {
    const t = T(), f = t.fight, told = f.told ??= {}, n = Math.max(0, incoming(t) - f.block), key = n >= Math.max(9, t.hp * .22) ? 'block' : !n ? 'attack' : alive(f).length > 1 && alive(f).some(e => e.hp <= 9) ? 'finish' : '';
    if (key && !told[key]) { told[key] = 1; G.nextSpeaker(); tell(key, n); fadeTip(); }
  }
  function hide() { root.hidden = true; root.innerHTML = ''; view = ''; shown = null; locked = false; }
  function banner(text, cls = '') { const e = document.createElement('div'); e.className = `banner ${cls}`; e.innerHTML = `<span>${text}</span>`; $id('stage').append(e); setTimeout(() => e.remove(), 1500); }
  const $id = id => document.getElementById(id);
  function float(text, x, y, cls = '') { const e = document.createElement('span'); e.className = `num ${cls}`; e.innerHTML = text; e.style.cssText = `left:${x * V.css + (Math.random() * 16 - 8)}px;top:${y * V.css}px`; $id('stage').append(e); setTimeout(() => e.remove(), 1000); }

  /* ---------- cards that fly: out of the draw pile, to the discard pile, and back again ---------- */
  // The screen is built again after every move, so what a card is doing is kept here under its number, and picked up again where it was.
  const air = document.createElement('div'), moves = new Map(); air.className = 'air'; let known = { u: 0, mixed: 0 }, played = null, swept = 0;
  const centre = e => { const r = e.getBoundingClientRect(), s = root.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; }, pileAt = id => centre(root.querySelector(`[data-pile=${id}] .px`)), dealing = () => [...moves.values()].some(m => m.deal && performance.now() < m.t + m.time);
  const lay = () => new Map([...root.querySelectorAll('.hand [data-u]')].map(e => [+e.dataset.u, { e, r: e.getBoundingClientRect(), x: parseFloat(e.style.left), y: parseFloat(e.style.top) }]));
  // The number on a pile goes along with the cards in the air.
  let flying = { draw: 0, disc: 0 };
  function count(id, hop) { const b = root.querySelector(`[data-pile=${id}] b`), f = F(); if (!b || !f) return; b.textContent = Math.max(0, f[id].length + (id === 'draw' ? 1 : -1) * flying[id]); if (hop) b.closest('button').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 130 }); }
  function glint(x, y, n, cols, far = 26) { for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.random() * 6.3, d = far * (.4 + Math.random() * .8), z = 3 + Math.round(Math.random() * 3); e.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;background:${pickOne(cols)}`; air.append(e); e.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d * 1.2 + 10}px)`, opacity: 0 }], { duration: 300 + Math.random() * 250, easing: 'ease-out' }).onfinish = () => e.remove(); } }
  function settle(was) {
    const f = F(), now = performance.now(), hand = [...root.querySelectorAll('.hand [data-u]')]; root.append(air);
    if (S().still) { known = { u: f.dealt || 0, mixed: f.mixed || 0 }; played = null; return; }
    // Cards that left the hand.
    const left = [...was].filter(([u]) => !hand.some(e => +e.dataset.u === u)).reverse(), out = left.filter(([u]) => played?.u !== u); left.forEach(([u, o]) => { moves.delete(u); played?.u === u ? spend(o, played.how) : discard(o, out.findIndex(q => q[0] === u)); }); if (left.length) played = null; if (out.length) swept = 1;
    // The discard pile goes back first, if it had to be shuffled.
    let late = 0; if (!locked && (f.mixed || 0) > known.mixed) { late = mix(f.draw.length + hand.filter(e => +e.dataset.u > f.mixAt).length); known.mixed = f.mixed; }
    let n = 0; const list = f.hand; for (const [i, e] of hand.entries()) {
      const u = +e.dataset.u, c = list[i], o = was.get(u);
      if (u > known.u) { if (locked) { e.style.visibility = 'hidden'; continue; } const t = now + n++ * 70 + (u > (f.mixAt ?? 1e9) ? late : 0); moves.set(u, { deal: 1, made: c.made, t, time: 430 }); if (!c.made) { flying.draw++; const way = flying; setTimeout(() => { way.draw--; count('draw', 1); Sound.card(1 + Math.random() * .3); }, t - now); } }
      else if (o && !moves.has(u)) { const from = o.e.style.transform || (Math.abs(o.x - parseFloat(e.style.left)) > 1 ? `translate(${o.x - parseFloat(e.style.left)}px,${o.y - parseFloat(e.style.top)}px)` : ''); if (from) moves.set(u, { from, t: now, time: 200 }); }
      const m = moves.get(u); if (m) { if (now > m.t + m.time) moves.delete(u); else m.deal ? deal(e, m, now) : e.animate([{ transform: m.from }, { transform: 'none' }], { duration: m.time, easing: 'cubic-bezier(.2,.8,.3,1)' }).currentTime = now - m.t; }
    }
    if (!locked) known.u = f.dealt || 0; count('draw'); count('disc'); if (n) setTimeout(() => { if (!dealing()) hover(); }, n * 70 + late + 450);
  }
  // From the pile in a small arc, back side up, and it turns over on the way. Cards Balou makes himself come from him.
  function deal(e, m, now) {
    const r = e.parentNode.getBoundingClientRect(), s = root.getBoundingClientRect(), x = r.left - s.left + parseFloat(e.style.left) + e.offsetWidth / 2, y = r.top - s.top + parseFloat(e.style.top) + e.offsetHeight / 2, [px, py] = m.made ? [meX() * V.css, (gy() - 24) * V.css] : pileAt('draw'), dx = px - x, dy = py - y, up = m.made ? 0 : 74, at = { duration: m.time, fill: 'backwards' };
    e.insertAdjacentHTML('beforeend', pic(CardArt.back(), 'cface cback')); const b = e.lastElementChild, z = getComputedStyle(e).zIndex; e.style.pointerEvents = 'none';
    const go = [e.animate([{ transform: `translate(${dx}px,${dy}px) scale(.2) rotate(-40deg)`, opacity: 0, easing: 'ease-out' }, { transform: `translate(${dx * .88}px,${dy * .8 - up * .3}px) scale(.34) rotate(-30deg)`, opacity: 1, offset: .12, easing: 'ease-out' }, { transform: `translate(${dx * .42}px,${dy * .3 - up}px) scale(.86) rotate(-9deg)`, offset: .46 }, { transform: `translate(${dx * .27}px,${dy * .18 - up * .92}px) scale(0,.96) rotate(-4deg)`, offset: .58 }, { transform: `translate(${dx * .12}px,${dy * .06 - up * .6}px) scale(1.02) rotate(2deg)`, offset: .72, easing: 'ease-in' }, { transform: 'translate(0,3px) scale(1.03,.97)', offset: .92 }, { transform: 'none', opacity: 1 }], at), b.animate([{ opacity: 1 }, { opacity: 1, offset: .58 }, { opacity: 0, offset: .581 }, { opacity: 0 }], { ...at, fill: 'both' }), ...[...e.children].slice(0, -1).map(q => q.animate([{ opacity: 0 }, { opacity: 0, offset: .58 }, { opacity: 1, offset: .581 }, { opacity: 1 }], at))];
    for (const a of go) a.currentTime = now - m.t; go[0].onfinish = () => { b.remove(); e.style.pointerEvents = ''; };
  }
  // Lifts a card out of the hand so it can fly by itself.
  function lift({ e, r }) { const s = root.getBoundingClientRect(), w = e.offsetWidth || r.width; e.getAnimations().forEach(a => a.cancel()); e.querySelector('.cback')?.remove(); for (const k of ['data-hand', 'data-u']) e.removeAttribute(k); e.tabIndex = -1; e.classList.remove('off', 'thin', 'sel', 'reading'); const h = r.width ? CardArt.CH / CardArt.CW * w : r.height, x = r.left - s.left + r.width / 2, y = r.top - s.top + r.height / 2; e.style.cssText = `--s:${w / CardArt.CW};left:${x - w / 2}px;top:${y - h / 2}px;visibility:visible`; air.append(e); return [x, y, r.width / w || 1]; }
  // Into the discard pile, one after the other, from right to left.
  function discard(o, i) {
    const [id] = o.e.dataset.c.split(':'), [x, y, k] = lift(o), wait = i * 48; if (CARDS[id].fades) return fade(o.e, x, y, k, wait); const [px, py] = pileAt('disc'), dx = px - x, dy = py - y; const way = flying; way.disc++;
    o.e.animate([{ transform: `scale(${k})`, easing: 'ease-out' }, { transform: `translate(${dx * .06}px,-20px) scale(${k * .98}) rotate(4deg)`, offset: .26, easing: 'ease-in' }, { transform: `translate(${dx * .6}px,${dy * .25 - 18}px) scale(.55) rotate(24deg)`, offset: .7 }, { transform: `translate(${dx}px,${dy}px) scale(.18) rotate(52deg)` }], { duration: 360, delay: wait, fill: 'both' }).onfinish = () => { o.e.remove(); way.disc--; count('disc', 1); }; setTimeout(() => Sound.card(.7 + Math.random() * .2), wait + 60);
  }
  // Played: it shows itself in the middle first. Then it goes to the discard pile, or into Balou as a habit, or it is used up.
  function spend(o, how) {
    const side = SIDES[CARDS[o.e.dataset.c.split(':')[0]].kind] || '#fff', [x, y, k] = lift(o), W = root.clientWidth, mx = W / 2, my = $('.fdock').offsetTop - 12, dx = mx - x, dy = my - y; Sound.card(1.3); o.e.style.zIndex = 90; const way = flying; if (!how) way.disc++;
    const a = o.e.animate([{ transform: `scale(${k})` }, { transform: `translate(${dx}px,${dy}px) scale(1.14)`, offset: .62, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) scale(1.08)` }], { duration: 250, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'both' });
    a.onfinish = () => {
      if (!air.isConnected || !$('.piles')) { o.e.remove(); if (!how) way.disc--; return; }   // the fight is over, or he looks at something else
      if (how === 'gone') { glint(mx, my, 26, [side, '#fff6c8', '#ffffff'], 74); return fade(o.e, 0, 0, 1.08, 0, dx, dy); }
      const [px, py] = how ? [meX() * V.css, (gy() - 26) * V.css] : pileAt('disc'), u = px - x, v = py - y; glint(mx, my, 8, [side, '#fff6c8'], 50);
      o.e.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.08)` }, { transform: `translate(${dx + (u - dx) * .45}px,${dy + (v - dy) * .3 - (how ? 30 : 10)}px) scale(.6) rotate(${how ? -16 : 24}deg)`, offset: .5 }, { transform: `translate(${u}px,${v}px) scale(.16) rotate(${how ? -30 : 60}deg)` }], { duration: 270, easing: 'ease-in', fill: 'both' }).onfinish = () => { o.e.remove(); if (how) return glint(px, py, 16, [side, '#fff6c8'], 46); way.disc--; count('disc', 1); };
    };
  }
  function fade(e, x, y, k, wait, dx = 0, dy = 0) { e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})`, filter: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy - 6}px) scale(${k * 1.06})`, filter: 'brightness(2.2) saturate(.4)', opacity: .9, offset: .35 }, { transform: `translate(${dx}px,${dy - 34}px) scale(${k * 1.16},${k * 1.02})`, filter: 'brightness(2.6) saturate(0)', opacity: 0 }], { duration: 380, delay: wait, fill: 'both' }).onfinish = () => e.remove(); }
  // The discard pile, back to the draw pile. Gives how long the first card has to wait for it.
  function mix(n) {
    const [ax, ay] = pileAt('disc'), [bx, by] = pileAt('draw'), k = Math.min(9, n), way = flying; way.draw -= n; way.disc -= n; for (let i = 0; i < k; i++) {
      const part = Math.floor(n * (i + 1) / k) - Math.floor(n * i / k);
      const e = document.createElement('div'); e.className = 'mini'; e.innerHTML = pic(CardArt.back()); e.style.cssText = `left:${ax}px;top:${ay}px`; air.append(e); const h = 70 + (i % 3) * 22, dx = bx - ax, dy = by - ay, P = u => `translate(${dx * u}px,${dy * u - h * 4 * u * (1 - u)}px) rotate(${-360 * u - i * 9}deg) scale(${.7 + 1.2 * u * (1 - u)})`;
      e.animate([0, .15, .3, .45, .6, .75, .9, 1].map(u => ({ transform: P(u), offset: u })), { duration: 440, delay: i * 42, fill: 'both', easing: 'ease-in-out' }).onfinish = () => { e.remove(); way.draw += part; count('draw', 1); }; setTimeout(() => { way.disc += part; count('disc'); Sound.card(.9 + i * .06); }, i * 42 + 30);
    } return k * 42 + 300;
  }

  /* ---------- movement ---------- */
  let fx = [], ghosts = [], shake = 0; const me = { dx: 0, to: 0, flash: 0, pose: 'sit', hold: 0 }, foe = [];
  const add = (kind, x, y, life = .4, more = {}) => fx.push({ kind, x, y, t: 0, life, ...more });
  const burst = (x, y, n, cols, speedy = 60, life = .6) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = speedy * (.4 + Math.random()); add('bit', x, y, life * (.6 + Math.random() * .6), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, c: pickOne(cols) }); } };
  function white(c) { return c.white ??= (() => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const g = q.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffbe8'; g.fillRect(0, 0, q.width, q.height); return q; })(); }
  // Shows the list of events from trip.js one after another, then carries on.
  function playback(list, done) {
    if (!list) return; locked = true; chosen = -1; swing = false; const trip = T(); let i = 0;
    const step = () => {
      if (T() !== trip) return; const e = list[i++]; if (!e) { shown = null; locked = false; blade = ''; return done(); }
      // Arrows and shots fly over first, and hit when they get there.
      if (e.k === 'hit' && blade && KINDS[ITEM[blade]?.kind]?.far && !e.flown) { e.flown = 1; i--; const x = layout(e.fight)[e.foe], h = foeSprite(e.fight.foes[e.foe].id).height, gun = ITEM[blade].kind === 'gun', at = [meX() + (gun ? 28 : 25), gy() - (gun ? 27 : 30)]; me.pose = 'sit'; add('shot', at[0], at[1], .15, { c: ARM_COLOR[blade], tx: x - 6, ty: gy() - h / 2, gun }); if (gun) burst(at[0], at[1], 7, ['#fff', '#ffe06a', '#ff9a4a'], 45); me.kick = .12; Sound.tap(); return setTimeout(step, 140); }
      const old = shown?.fight || (i > 1 ? shown?.fight : null); shown = { fight: e.fight, hp: e.hp }; const xs = layout(e.fight), y = gy(), sp = e.foe >= 0 && e.fight.foes[e.foe] ? foeSprite(e.fight.foes[e.foe].id) : null, fxx = xs[e.foe], mid = sp ? y - sp.height / 2 : y - 25, ME = meX(); let wait = 0;
      if (e.k === 'hit') { if (!e.flown) { me.to = Math.max(20, fxx - ME - sp.width / 2 - 14); me.hold = .2; me.pose = 'jump'; } if (e.miss) float('Miss', fxx, mid - 20, 'dim'); else { float(e.n || `${sg('defense')}`, fxx, mid - 22, e.n ? 'dmg' : ''); if (e.n) { foe[e.foe] = { ...foe[e.foe], flash: .14, dx: 5 }; burst(fxx, mid, 6, ['#fff', '#ffe06a', '#ff9a4a']); } blade && !e.flown ? add('arc', fxx, mid, .3, { c: ARM_COLOR[blade], r: Math.max(24, sp.height * .55), up: i % 2 ? 1 : -1 }) : add('slash', fxx, mid, .22); Sound.hit(); if (e.n >= 18) shake = .25; } wait = 230; }
      if (e.k === 'yarn') { float(e.n, fxx, mid - 22, 'yarn'); foe[e.foe] = { ...foe[e.foe], flash: .14 }; burst(fxx, mid, 8, ['#e05a8a', '#ff9ab8']); Sound.hit(); wait = 260; }
      if (e.k === 'attack') { foe[e.foe] = { ...foe[e.foe], dx: -14 }; if (e.miss) { float('Miss', ME, y - 60, 'dim'); } else if (e.n) { float('-' + e.n, ME, y - 62, 'ouch'); me.flash = .16; shake = Math.min(.35, .1 + e.n / 60); burst(ME, y - 28, 8, ['#ff6a6a', '#fff']); Sound.hurt(); } else { float(sg('defense'), ME, y - 62); add('ring', ME, y - 28, .35, { c: '#9ad0ff' }); Sound.tap(); } wait = 330; }
      if (e.k === 'ouch') { float('-' + e.n, ME, y - 62, 'ouch'); me.flash = .16; wait = 220; }
      if (e.k === 'fluff') { float(`${sg('defense')}+${e.n}`, ME, y - 62, 'def'); add('ring', ME, y - 28, .45, { c: '#9ad0ff' }); Sound.tap(); wait = 200; }
      if (e.k === 'heal' && e.n || e.k === 'up') { float(`+${e.n}`, ME, y - 62, 'heal'); burst(ME, y - 24, 10, ['#8fe07a', '#e0ffc0'], 40); if (e.k === 'up') { banner('Balou gets up again!'); Sound.meow(); wait = 900; } else { Sound.tap(); wait = 200; } }
      if (e.k === 'bold') { float(`${sg('strength')}+${e.n}`, ME, y - 62); burst(ME, y - 20, 10, ['#ff8f3c', '#ffd34a'], 45); Sound.tap(); wait = 200; } if (e.k === 'purr') { float(`${sg('purr')}+${e.n}`, ME, y - 62); Sound.purr?.(); wait = 200; } if (e.k === 'coins') { float(`${sg('coins')}+${e.n}`, ME, y - 62); Sound.coin(); wait = 160; }
      if (e.k === 'tangle') { float(sg('tangle'), fxx, mid - 22); burst(fxx, mid, 8, ['#e05a8a', '#ff9ab8'], 40); Sound.tap(); wait = 170; }
      if (e.k === 'full') { Feats.count('full'); banner('Full Balou!', 'full'); for (const [k, c] of ['devious', 'playful', 'sweet'].entries()) add('ring', ME, y - 28, .5 + k * .14, { c: SIDES[c] }); burst(ME, y - 28, 22, Object.values(SIDES).slice(0, 3), 90, .8); Sound.good(); wait = 420; }
      if (e.k === 'stun') { float('Stopped!', fxx, mid - 26, 'dmg'); add('stars', fxx, y - sp.height, .9); Sound.good(); shake = .2; wait = 420; } if (e.k === 'rage') { banner(`${FOES[e.fight.foes[e.foe].id].name} is furious!`, 'red'); shake = .4; Sound.hurt(); wait = 700; } if (e.k === 'again') { float('Not yet!', fxx, mid - 20); wait = 500; }
      if (e.k === 'bye' || e.k === 'flee') { const id = e.fight.foes[e.foe].id; ghosts.push({ id, x: fxx, t: 0, away: e.k === 'flee' }); burst(fxx, mid, 16, ['#fff', '#e8dcf0', '#c5b5d8'], 55, .7); if (e.k === 'bye') Sound.coin(); wait = 240; }
      if (e.k === 'charm') { float(pic(charmPic(e.id)), ME, y - 66); wait = 150; } if (e.k === 'gift') { float(pic(giftPic(e.id)), ME, y - 66); wait = 150; } if (e.k === 'act') { foe[e.foe] = { ...foe[e.foe], hop: .25 }; Sound.tap(); wait = 300; }
      draw(); if (swept) { wait = Math.max(wait, 300); swept = 0; } wait ? setTimeout(step, wait) : step();
    }; step();
  }
  // Quests that were done or ran out since the last time: the old card turns over and the new one is there.
  function news() {
    const t = T(), l = t?.news; if (!l?.length) return; t.news = [];
    l.forEach((q, i) => setTimeout(() => {
      const Q = QUESTS[q.id]; if (!q.done) return G.toast(`${Q.name}: too late. The quest card is gone.`); Sound.good(); banner('Quest done!', 'full');
      const e = document.createElement('div'), a = CardArt.face('q' + q.id), b = CardArt.face(Q.into); e.className = `turned ${S().still ? 'calm' : ''}`; e.innerHTML = `<div class="flip"><div class="was">${pic(a, 'cface')}</div><div class="is">${pic(b, 'cface')}<b>${CARDS[Q.into].name}</b></div></div>`; $id('stage').append(e); if (!S().still) setTimeout(() => glint(root.clientWidth / 2, root.clientHeight * .42, 26, ['#ffd34a', '#fff6c4', '#ff9ac0', '#8fe0ff'], 120), 650); setTimeout(() => e.remove(), 2300);
    }, i * 2300));
  }
  function afterMove() {
    const t = T(); if (t.hp <= 0) { Feats.count('lost'); const foe = alive(t.fight)[0]?.id || ''; endTrip(t, 'sleepy'); S().news = Visits.run('sleepy', foe); Sound.meow(); G.save(); return show(); }
    if (!alive(t.fight).length) { const boss = t.fight.kind === 'boss'; locked = true; G.save(); return setTimeout(() => { if (T() !== t) return; Feats.won(t); winFight(t, S()); if (boss) { t.beat = t.boss; t.data.trinket = bringTrinket(t.boss); } if (t.data.opens) openNext(t); G.addXp(boss ? 12 : 4); Sound.good(); show(); }, 450); }
    draw(); news();
  }
  function play(i, target) {
    const t = T(), c = t.fight?.hand[i]; if (locked || !c) return; if (!canPlay(t, c)) { chosen = -1; G.toast(cardOf(c).q ? `A quest. ${questTask(t, cardOf(c).q).task}, and it turns into a strong card.` : cardOf(c).stuck ? `${cardOf(c).name}: ${cardOf(c).text.toLowerCase()}.` : 'Not enough energy. End your turn to get more.'); return draw(); }
    played = { u: c.u, how: CARDS[c.id].hab ? 'habit' : cardOf(c).once || CARDS[c.id].fades ? 'gone' : '' };
    if (!cardOf(c).hit && !cardOf(c).flop) { me.pose = cardOf(c).block ? 'crouch' : 'sit'; me.hold = .3; } playback(playCard(t, i, target), afterMove);
  }
  function pick(i) {
    if (locked) return; swing = false; const t = T(), f = t.fight, k = cardOf(f.hand[i]); if (chosen === i && canPlay(t, f.hand[i]) && !(needsTarget(k) && alive(f).length > 1)) return play(i, f.foes.indexOf(alive(f)[0])); chosen = chosen === i ? -1 : i; Sound.tap(); draw();
  }

  /* ---------- everything you can press ---------- */
  const toMap = () => { const t = T(); t.phase = 'map'; t.data = null; show(); };
  const open = (id, more = {}) => { sub = { id, ...more }; chosen = -1; look = ''; Sound.tap(); draw(); }, close = () => { sub = null; look = ''; draw(); };
  const leave = how => { if (T().row >= 0 || T().floor) S().news = Visits.run(how, '', T().beat); endTrip(T(), how); Sound.good(); show(); };
  const DO = {
    leave: () => G.leave(), undo() { G.undoRun(); G.leave(); },
    hush() { says = ''; draw(); }, close, deck: () => sub?.id === 'deck' ? close() : !locked && open('deck'),
    takequest() { const t = T(); takeQuest(t, t.data.quest); Sound.good(); toMap(); }, skip: () => afterReward(), next: toMap, nap() { const n = healTrip(T(), napOf(T())); Sound.purr(); G.toast(`Healed ${n}.`); toMap(); }, train: () => open('train'), forget: () => open('forget'),
    buyfind() { const t = T(), f = t.data.find; if (t.fish < f.price) return; t.fish -= f.price; f.sold = 1; t.bag.push(f.id); Sound.coin(); draw(); },
    gohome() { const t = T(); if (t.phase === 'map' && !atFlap(t)) return open('slip'); leave('home'); }, slip: () => leave('slip'), deeper() { nextFloor(T()); Sound.good(); banner(FLOORS[T().floor].name); show(); },
    won() { openNext(T()); G.addXp(25); leave('boss'); },
    done() { const s = S(), t = T(); s.fish += t.fish; G.putAway(t.bag); G.fill('fun', 20); s.trip = null; G.leave(); },
    endturn() { if (locked) return; says = ''; playback(endTurn(T()), () => { const t = T(); if (t.hp > 0 && alive(t.fight).length) advise(); afterMove(); }); },
    eat() { const i = sub.i; sub = null; if (!T().fight) { useTreat(T(), i); Sound.good(); return draw(); } Sound.good(); playback(useTreat(T(), i), afterMove); }, toss() { T().treats.splice(sub.i, 1); close(); },
  };
  // A boss far enough down opens the next level.
  function openNext(t) { const s = S(); if (t.depth < s.bosses) return; s.bosses = t.depth + 1; s.depth = null; if (t.data) t.data.opened = Math.min(s.bosses, DEPTH.max) + 1; }
  function afterReward() { const t = T(); if (t.data.quest && t.data.kind !== 'boss') { t.phase = 'quest'; t.data = { quest: t.data.quest }; return show(); } if (t.data.kind === 'boss') { t.phase = 'stairs'; t.data = null; return show(); } toMap(); }
  function press(b) {
    let d = b.dataset; const t = T(); if (b.disabled) return; if (d.b?.includes(':')) { const [k, i] = d.b.split(':'); d = { [k]: i }; } else if (d.b) return DO[d.b]?.(); if (!t) return;
    for (const k of ['learn', 'buy', 'train', 'forget', 'see']) if (d[k]) { const key = `${k}:${d[k]}`; if (look !== key) { look = key; Sound.tap(); draw(); const bb = $('.bbody'), ab = $('.about'); if (ab) bb.scrollTop = Math.max(bb.scrollTop, ab.offsetTop + ab.offsetHeight - bb.clientHeight); return; } look = ''; if (k === 'see') return draw(); }
    if (d.node) { if (!locked && root.querySelector(`[data-node="${d.node}"]`)) walkTo(+d.node); return; }
    if (d.pack) { const r = takePack(t, +d.pack, S()); Sound.good(); show(); says = `<button class="bsay" data-b="hush">${pic(portrait(r.who))}<span><b>${cap(r.who)}:</b> ${r.say}${r.text ? `<small>${(r.text + '.').replaceAll('..', '.')}</small>` : ''}</span></button>`; return draw(); }
    if (d.learn) { t.deck.push(t.data.cards[d.learn]); Sound.coin(); return afterReward(); } if (d.present) { const was = t.deck.filter(c => c.up).length; takeGift(t, d.present); Sound.good(); show(); banner(GIFTS[d.present].name + '!', 'full'); const n = t.deck.filter(c => c.up).length - was; if (n) G.toast(`${plural(n, 'card')} got better.`); return; } if (d.big) { addCharm(t, d.big); t.data.picked = 1; Sound.good(); return draw(); } if (d.charm) { t.bag.push(t.data.find); addCharm(t, d.charm); Sound.good(); return toMap(); }
    if (d.train) { t.deck[d.train].up = 1; Sound.good(); G.toast(`${CARDS[t.deck[d.train].id].name} got better!`); return toMap(); } if (d.forget) { const c = t.deck.splice(+d.forget, 1)[0]; t.fish -= t.data.forget; t.data.forgot = 1; Sound.coin(); G.toast(`Forgot ${CARDS[c.id].name}.`); return close(); }
    if (d.buy || d.buycharm || d.buytreat) { const [l, i] = d.buy ? ['cards', d.buy] : d.buycharm ? ['charms', d.buycharm] : ['treats', d.buytreat], c = t.data[l][i]; if (c.sold) return; if (t.fish < c.price) return G.toast(`You need ${c.price - t.fish} more coins.`); if (d.buytreat && treatRoom(t) < 1) return; t.fish -= c.price; c.sold = 1; if (d.buy) t.deck.push(newCard(t, c.id)); else if (d.buycharm) addCharm(t, c.id); else addTreats(t, [c.id]); Sound.coin(); return draw(); }
    if (d.event) { if (t.data.done) return; chooseEvent(t, +d.event, S()) ? Sound.hurt() : Sound.good(); return draw(); } if (d.say) return choose(+d.say);
    if (d.treat) return locked ? 0 : open('treat', { i: +d.treat }); if (d.pile) return locked ? 0 : open('pile', { which: d.pile });
    if (d.power) { if (locked) return; const f = t.fight; if (!powerReady(t, d.power)) return G.toast(`${t.gear.find(g => g.slot === d.power).name}: ready in ${plural(f.wait[d.power], 'turn')}.`); if (d.power === 'weapon' && alive(f).length > 1 && !arms().sweep) { swing = !swing; chosen = -1; Sound.tap(); return draw(); } return use(d.power, f.foes.indexOf(alive(f).sort((a, b) => a.hp - b.hp)[0])); }
    if (d.foe) { if (locked) return; if (swing) return use('weapon', +d.foe); if (chosen >= 0) return play(chosen, +d.foe); return open('foe', { i: +d.foe }); }
  }
  // Cards: tap to pick and tap again to play, or drag up onto someone. Pointing at one, or holding a finger on it, shows it large.
  function listen() {
    root.addEventListener('click', e => { if (still) { still = false; return; } const b = e.target.closest('button'); if (!b) { if (swing && !e.target.closest('.fdock')) { swing = false; return draw(); } if (chosen >= 0 && !e.target.closest('.fdock')) { const k = cardOf(T().fight.hand[chosen]); if (!needsTarget(k)) return play(chosen, 0); chosen = -1; draw(); } return; } Sound.wake(); if (b.dataset.hand) { if (e.detail === 0) pick(+b.dataset.hand); return; } press(b); });
    root.addEventListener('pointerdown', e => {
      still = false; const finger = e.pointerType === 'touch', i = slotAt(e.clientX, e.clientY); if (finger) mouse = null; if (i >= 0) { Sound.wake(); drag = { i, x: e.clientX, y: e.clientY, id: e.pointerId, finger }; if (finger) { const d = drag; d.wait = setTimeout(() => { if (drag === d && !d.far) { d.read = true; peekHand(d.i, true); } }, 160); } return; }
      const p = finger && !locked && e.target.closest('[data-power]'); if (p) { const d = drag = { card: p, x: e.clientX, y: e.clientY, id: e.pointerId }; d.wait = setTimeout(() => { if (drag === d && p.isConnected) { still = true; tellGear(p); peek.held = true; } }, 320); return; }
      const c = finger && !locked && e.target.closest('.bcards .bc'); if (c) { const d = drag = { card: c, x: e.clientX, y: e.clientY, id: e.pointerId }; d.wait = setTimeout(() => { if (drag === d && c.isConnected) { still = true; peekCard(c, true); } }, 260); }
    });
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch') mouse = { x: e.clientX, y: e.clientY }; if (!drag) return e.pointerType !== 'touch' ? hover() : 0; if (e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (drag.card) return;
      // Sideways goes along the cards, upwards takes the card out of the hand.
      if (!drag.far && drag.finger && Math.abs(dx) > 9 && dy > -26) { const i = slotAt(e.clientX, drag.y); if (i >= 0 && (i !== drag.i || !drag.read)) { drag.i = i; drag.read = true; peekHand(i, true); } }
      if (!drag.far && (drag.finger ? dy < -26 : Math.hypot(dx, dy) > 9)) { drag.far = true; showPeek(null); if (drag.finger) drag.x = e.clientX; }
      const el = drag.far && root.querySelector(`[data-hand="${drag.i}"]`); if (el) { el.style.transform = `translate(${e.clientX - drag.x}px,${dy}px)`; el.style.transition = 'none'; el.style.zIndex = 50; }
    });
    const drop = () => { if (!drag) return null; const d = drag; clearTimeout(d.wait); drag = null; if (peek?.held) showPeek(null); return d; };
    addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.id) return; const { i, y, far, read, card } = drop(); if (card || locked || T()?.phase !== 'fight') return; if (read && !far) { chosen = i; return draw(); } if (!far) return pick(i);
      if (y - e.clientY > 70) { const f = T().fight, r = root.getBoundingClientRect(), x = (e.clientX - r.left) / V.css, xs = layout(f), near = f.foes.map((q, j) => [j, q.hp > 0 ? Math.abs(xs[j] - x) : 1e4]).sort((a, b) => a[1] - b[1])[0][0]; play(i, near); } else draw();
    });
    addEventListener('pointercancel', () => { const d = drop(); if (d && !d.card && T()?.phase === 'fight') draw(); });
    root.addEventListener('dragstart', e => e.preventDefault());   // or the browser drags the picture instead of the card
    document.addEventListener('pointerleave', () => { mouse = null; hover(); }); root.addEventListener('scroll', () => { if (mouse) { if (peek) peek.from = null; hover(); } }, true); root.addEventListener('contextmenu', e => { if (e.target.closest('.bc')) e.preventDefault(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden) { if (sub) close(); else if (chosen >= 0 || swing) { chosen = -1; swing = false; draw(); } } });
  }

  /* ---------- the scene, every frame ---------- */
  const STAGE = { rest: 'sunny', stash: 'chest', shop: 'trader', stairs: 'stairs', gift: 'parcels', quest: 'e14' };
  function frame(dt) {
    clock += dt; const t = T(), w = V.w, h = V.h, y = t && t.phase === 'map' && !sub ? h - 60 : gy(), floor = t?.floor || 0, f = t?.fight ? F() : null, g = V.g; if (t?.phase === 'map' && !sub) { box(0, 0, w, h, '#1a1030'); if (walk) walk.step(); const now = Math.floor(clock * (walk ? 30 : 8)); if (mapCv?.isConnected && now !== mapAt && T()?.phase === 'map') { mapAt = now; BelowMap.paint(mapCv, t, reachable(t), clock, walk); } return; }
    const room = !t || t.phase === 'pack' ? 0 : t.fight?.kind === 'boss' || t.phase === 'stairs' ? 3 : Math.max(0, t.row) * 2 % 3; shake = Math.max(0, shake - dt); g.save(); if (shake) g.translate(Math.round(Math.sin(clock * 70) * shake * 9), Math.round(Math.cos(clock * 90) * shake * 5));
    drawRoom(floor, room, w, h, y, clock);
    const two = Math.floor(clock * 2.5) % 2; me.hold = Math.max(0, me.hold - dt); if (!me.hold) { me.to = 0; me.pose = 'sit'; } me.dx += (me.to - me.dx) * Math.min(1, dt * 16); me.flash = Math.max(0, me.flash - dt);
    let things = null; if (t && !f) { const m = t.data?.meet; things = t.phase === 'event' ? m ? friendSprite(m, two) : thing('e' + t.data.id, two) : STAGE[t.phase] ? thing(STAGE[t.phase], t.phase === 'stash' || t.phase === 'shop' || t.phase === 'gift' ? t.phase === 'stash' ? 1 : two : 0) : null; }
    if (t?.phase === 'rest') { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < y; j++) box(w * .5 + (y - j) * .22 - 14 - j * .1, j, 30 + j * .2, 1, '#ffe9a016'); g.globalCompositeOperation = 'source-over'; }
    if (things) { const x = t.phase === 'rest' ? w * .5 : w * .66; if (t.phase !== 'event' || !['e5', 'e0'].includes('e' + t.data.id)) shadow(x, y, things.width / 2 - 3); stand(things, x, y + 2); if (t.phase === 'stash') glow(x, y - 26, 30, '#ffd34a', .4); }
    const crowd = () => {
      if (!f) return; const xs = layout(f); f.foes.forEach((e, i) => {
        const a = foe[i] ??= {}; a.dx = (a.dx || 0) * Math.max(0, 1 - dt * 9); a.flash = Math.max(0, (a.flash || 0) - dt); a.hop = Math.max(0, (a.hop || 0) - dt); if (e.hp <= 0) return; const s = foeSprite(e.id, Math.floor(clock * (FOES[e.id].flutter ? 6 : 2) + i * .6) % 2), air = FOES[e.id].flutter ? 14 + Math.round(Math.sin(clock * 3 + i) * 4) : e.id === 'cloud' || e.id === 'bubble' ? 6 + Math.round(Math.sin(clock * 2 + i) * 2) : 0;
        shadow(xs[i], y, s.width / 2 - 4); if (i === sub?.i) glow(xs[i], y - s.height / 2, 40, '#ffe06a', .4); stand(a.flash ? white(s) : s, xs[i] + Math.round(a.dx), y + 2 - air - (a.hop ? 4 : 0)); if (e.stun) stars(xs[i], y - s.height - 2); if (e.raged && two) box(xs[i] - s.width / 2 + 4, y - s.height - 4, 2, 3, '#ff5a4a');
      });
    };
    // While he waits, his weapon stays behind the opponents, so it never hides a face. When he attacks he is in front.
    const waits = me.pose !== 'jump' && !blade; if (!waits) crowd();
    for (const q of ghosts) { q.t += dt; const s = foeSprite(q.id, 0); if (q.t < .7) { g.globalAlpha = Math.max(0, 1 - q.t / .7); stand(q.t < .1 && !q.away ? white(s) : s, q.x + q.t * (q.away ? 120 : 26), y + 2 - (q.away ? q.t * 130 : Math.sin(q.t * 9) * 5), true); g.globalAlpha = 1; } } ghosts = ghosts.filter(q => q.t < .7);
    const lost = t?.phase === 'end' && t.data.how === 'sleepy', x = things && t.phase === 'rest' ? w * .5 : things ? w * .24 : !t || !f ? w * .3 : meX(), up = t?.phase === 'rest' ? 12 : 0, pose = lost ? 'sleep' : t?.phase === 'rest' ? 'sleep' : me.pose, blink = clock % 4.3 < .13, happy = t && ['reward', 'stash', 'stairs', 'gift'].includes(t.phase) || t?.phase === 'end' && !lost;
    const cat = balouSprite(pose, me.flash ? 'shut' : happy ? 'happy' : blink ? 'shut' : 'open', pose === 'sit' ? Math.floor(clock * 2.5) % 4 : pose === 'sleep' ? Math.floor(clock) % 2 : 0);
    if (!up) shadow(x + me.dx, y, 15); stand(me.flash ? white(cat) : cat, x + Math.round(me.dx), y + 2 - up - (me.pose === 'jump' ? Math.round(Math.sin(Math.min(1, me.dx / (me.to || 1)) * 3.1) * 10) : 0));
    if (waits) crowd();
    if (f?.block > 0) { const p = Math.floor(clock * 3) % 2; for (let a = -2.4; a < -.6; a += .12) box(x + Math.cos(a) * (25 + p), y - 24 + Math.sin(a) * (30 + p), 2, 2, '#9ad0ff90'); }
    if (t?.phase === 'pack') { stand(catSprite('mickey', 'sit', 'open', two), w * .62, y - 3); stand(catSprite('felix', 'sit', 'open', two * 2), w * .86, y); }
    for (const p of fx) { p.t += dt; const u = p.t / p.life; if (u > 1) continue; if (p.kind === 'bit') { p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = u < .5 ? 3 : 2; box(p.x, p.y, s, s, p.c); } else if (p.kind === 'ring') { const r = 10 + u * 26; for (let a = 0; a < 6.28; a += .16) box(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, u < .5 ? 3 : 2, 2, p.c); } else if (p.kind === 'slash') for (let k = -1; k < 2; k++) { const n = Math.floor(u * 26) + 4; for (let j = Math.max(0, n - 16); j < n && j < 26; j++) box(p.x + 12 - j * .9 + k * 8, p.y - 13 + j, 3 - Math.abs(j - n + 8) / 6, 2, '#fffbe8'); } else if (p.kind === 'shot') { const x = p.x + (p.tx - p.x) * u, y = p.y + (p.ty - p.y) * u - (p.gun ? 0 : Math.sin(u * 3.14) * 8), a = Math.atan2(p.ty - p.y, p.tx - p.x), l = p.gun ? 5 : 13; for (let k = 0; k < l; k++) box(x - Math.cos(a) * k * 2, y - Math.sin(a) * k * 2, k ? 2 : 5, k ? 2 : 4, k ? p.gun ? '#fff3b0' : p.c : p.c); if (p.gun) box(x, y, 3, 2, '#fff'); } else if (p.kind === 'arc') for (let k = 0; k < 26; k++) { const v = k / 25, on = u * 1.7 - v; if (on < 0 || on > .75) continue; const a = -1.9 + v * 3.1, w = Math.round(6 * Math.sin(v * 3.14) * (1 - on)) + 1; for (let j = 0; j < w; j++) box(p.x - 6 + Math.cos(a) * (p.r - j * 2), p.y + p.up * Math.sin(a) * (p.r - j * 2), 3, 3, j < 1 ? '#fffbe8' : p.c); } else if (p.kind === 'stars') stars(p.x, p.y); } fx = fx.filter(p => p.t < p.life);
    g.restore();
  }
  const stars = (x, y) => { for (let i = 0; i < 3; i++) { const a = clock * 4 + i * 2.1; box(x + Math.cos(a) * 14 - 1, y + Math.sin(a) * 4, 3, 1, '#ffe06a'); box(x + Math.cos(a) * 14, y + Math.sin(a) * 4 - 1, 1, 3, '#ffe06a'); } };
  return { init(g) { G = g; root = document.getElementById('below'); listen(); }, show, hide, frame, resize() { if (root && !root.hidden) draw(); }, get busy() { return locked; } };
})();
