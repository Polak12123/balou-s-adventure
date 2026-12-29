// Little souvenirs on a shelf in Balou's room: one for every boss of Nine Lives Below, brought home the first time he beats it. S.trinkets is the list of bosses, in the order he beat them.
const TRINKETS = {
  bulldog:  { name: 'Spiked collar', text: 'The old bulldog gave it up. It is far too big, and Balou loves it.' },
  mother:   { name: 'Grey goose feather', text: 'Mother goose lost it while she was shouting.' },
  ratking:  { name: 'Tiny crown', text: 'The rat king has eleven more, but this was his favourite.' },
  washer:   { name: 'Long lost sock', text: 'So that is where they all go.' },
  croc:     { name: 'Crocodile tooth', text: 'He has plenty left. He smiled when he gave it.' },
  drain:    { name: 'Golden plug', text: 'As long as it is on the shelf, nothing comes out of the drain.' },
  vacuum:   { name: 'Jar of dust', text: 'All the dust the vacuum cleaner ever ate. Balou looks at it when he feels brave.' },
  boiler:   { name: 'Pressure gauge', text: 'It always points to red. The boiler is much calmer without it.' },
  dragon:   { name: 'Bottled spark', text: 'The last spark of the pipe dragon. It is a very good night light.' },
  firstcat: { name: 'Golden whisker', text: 'From the First Cat, to the bravest one since.' },
};
const TRINKET_ART = {
  bulldog: p => { p.ell(8, 9, 6.5, 5, '#c8323a').ell(8, 8, 4.4, 2.8, null).rect(3, 11, 10, 1, '#8a1f2a'); for (const [x, y] of [[1, 8], [4, 12], [8, 13], [12, 12], [15, 8]]) p.rect(x - 1, y, 2, 2, '#e8edf5').set(x - 1, y, '#fff'); p.rect(3, 4, 10, 1, '#ff7a70'); },
  mother: p => { p.poly([[2, 14], [4, 7], [11, 1], [14, 2], [13, 8], [7, 12]], '#c3cbd8').poly([[4, 8], [11, 1], [13, 2], [5, 11]], '#eef2f8').line([[1, 15], [12, 3]], '#8a93a8').line([[10, 9], [8, 7]], '#8a93a8').line([[7, 11], [6, 9]], '#8a93a8'); },
  ratking: p => { p.poly([[1, 13], [1, 4], [5, 8], [8, 2], [11, 8], [15, 4], [15, 13]], '#ffc93c').rect(1, 11, 14, 3, '#e09a2a').rect(1, 11, 14, 1, '#fff1a8'); for (const [x, y, c] of [[1, 3, '#ff6a8a'], [8, 1, '#5fd6d0'], [14, 3, '#ff6a8a']]) p.rect(x, y, 2, 2, c); p.rect(7, 12, 2, 1, '#d9304a'); },
  washer: p => { p.poly([[4, 1], [10, 1], [10, 8], [15, 11], [14, 14], [8, 14], [4, 10]], '#5fb4e4').rect(4, 1, 6, 2, '#fff').rect(4, 5, 6, 2, '#ffe06a').ell(13, 12, 2, 1.8, '#ffe06a').rect(4, 3, 1, 7, '#a5dcf8'); p.set(12, 3, '#fff').set(13, 5, '#d5f2ff').set(14, 2, '#d5f2ff'); },
  croc: p => { p.poly([[4, 2], [12, 2], [11, 9], [7, 15], [5, 9]], '#fff6e0').poly([[9, 2], [12, 2], [11, 9], [7, 15], [9, 8]], '#e0cfa8').rect(4, 1, 8, 3, '#7ab05a').rect(4, 1, 8, 1, '#a8d880'); },
  drain: p => { p.ell(9, 11, 6, 3.6, '#d39a22').ell(9, 9, 6, 3.4, '#ffc93c').ell(8, 8, 3.6, 1.6, '#fff1a8'); for (const [x, y] of [[9, 6], [7, 4], [5, 3], [3, 4], [2, 6]]) p.rect(x, y - 1, 2, 2, '#b9c4d4').set(x, y - 1, '#fff'); },
  vacuum: p => { p.rect(3, 4, 10, 11, '#c5e4f0').rect(4, 1, 8, 3, '#d9693b').rect(4, 1, 8, 1, '#ffa070').ell(8, 11, 4.4, 3.4, '#8f8799').ell(7, 9.6, 2.6, 2, '#b8b0c2').set(6, 11, '#2a2038').set(9, 11, '#2a2038').rect(4, 5, 1, 7, '#fff'); },
  boiler: p => { p.ell(8, 8, 7, 7, '#c98a3a').ell(8, 8, 5.4, 5.4, '#fff8e6').line([[4, 6], [6, 4]], '#6fc46a').line([[7, 3], [9, 3]], '#ffc93c').line([[11, 5], [12, 8]], '#e8402f', 2).line([[8, 9], [11, 6]], '#2a1530').rect(7, 8, 2, 2, '#2a1530').rect(6, 14, 4, 2, '#8a5a2a').line([[3, 5], [5, 2]], '#ffe0a0'); },
  dragon: p => { p.rect(6, 1, 4, 3, '#a8703f').rect(6, 1, 4, 1, '#dca866').ell(8, 10, 6, 5.4, '#7a5ac0').ell(8, 10, 4.6, 4.2, '#3a2470').poly([[8, 4], [11, 9], [10, 13], [6, 13], [5, 9]], '#ff7a2a').poly([[8, 7], [10, 10], [9, 13], [7, 13], [6, 10]], '#ffe06a').rect(4, 7, 1, 3, '#c5b0ff'); },
  firstcat: p => { p.rect(3, 13, 10, 2, '#5a3a8a').rect(3, 13, 10, 1, '#9a7ad0').ell(8, 9, 5, 4.4, '#ffd34a').poly([[3, 8], [3, 2], [7, 5]], '#ffd34a').poly([[13, 8], [13, 2], [9, 5]], '#f0b030').rect(5, 8, 2, 2, '#3a2060').rect(9, 8, 2, 2, '#3a2060').set(5, 8, '#8ff0ff').set(9, 8, '#8ff0ff').rect(7, 11, 2, 1, '#d9688a'); p.line([[1, 10], [4, 10]], '#fff').line([[12, 10], [15, 10]], '#fff'); },
};
const trinketPic = id => catCache['tk' + id] ??= make(17, 17, TRINKET_ART[id]);
// The dark shape of one he does not have yet.
const trinketShade = id => catCache['tks' + id] ??= make(17, 17, p => { TRINKET_ART[id](p); p.d.forEach((c, i) => { if (c) p.d[i] = '#b89a78'; }); });
let trinketSave = () => ({});   // game.js puts the real save here
const trinketList = () => (trinketSave().trinkets || []).filter(id => TRINKETS[id]);
// The shelf hangs over the picture, to the right of the window. The second board comes when the first one is full.
const trinketShelf = d => { const { f, c } = spot(), a = d.art && d.art !== 'lights' ? itemSprite(d.art).height + 30 : 60; return { x: c - 5, y: f - Math.max(68, a), n: Math.min(5, Math.floor((V.w - c + 3) / 18)) }; };
const trinketRows = d => { const l = trinketList(), { x, y, n } = trinketShelf(d); return Array.from({ length: Math.ceil(l.length / n) }, (_, r) => ({ x, y: y - r * 21, w: n * 18 + 2, ids: l.slice(r * n, r * n + n) })).filter(r => r.y - 18 > V.top - 40); };
function drawTrinkets(d, t) {
  for (const { x, y, w, ids } of trinketRows(d)) {
    box(x + 2, y + 4, w - 2, 2, '#24123f30'); box(x, y, w, 4, '#5a2f22'); box(x, y, w, 3, '#b87333'); box(x, y, w, 1, '#e8b26a'); for (const q of [x + 7, x + w - 10]) { box(q, y + 3, 3, 4, '#5a2f22'); box(q, y + 3, 2, 3, '#8a4f2a'); }
    ids.forEach((id, i) => { const X = x + 10 + i * 18; stand(trinketPic(id), X, y + 1); if (id === 'dragon') glow(X, y - 7, 9 + Math.floor(t * 5) % 2, '#ffb04a', .35); if (id === trinketSave().shiny) for (let k = 0; k < 3; k++) if (Math.floor(t * 3 + k * 1.3) % 3 === 0) { const a = X - 7 + k * 7, b = y - 14 + k * 5 % 9; box(a, b - 1, 1, 3, '#fff6b8'); box(a - 1, b, 3, 1, '#fff6b8'); } });
  }
}
const onTrinkets = ([x, y], d) => trinketRows(d).some(r => x > r.x - 2 && x < r.x + r.w && y > r.y - 18 && y < r.y + 6);
// The first win over a boss. Gives the souvenir, or nothing if it is already on the shelf.
function bringTrinket(id) { const S = trinketSave(); S.trinkets ??= []; if (!TRINKETS[id] || S.trinkets.includes(id)) return null; S.trinkets.push(id); S.shiny = id; return id; }
const trinketPage = () => { const own = trinketList(); return `<p>Balou brings home a souvenir the first time he beats a boss in Nine Lives Below. He keeps it, whatever happens later in that run.</p><div class="trinkets">${FLOORS.flatMap(F => F.boss.map(id => own.includes(id) ? `<div class="has">${pic(trinketPic(id), 'big')}<span><b>${TRINKETS[id].name}</b><small>${TRINKETS[id].text}</small></span></div>` : `<div>${pic(trinketShade(id), 'big')}<span><b>Not found yet</b><small>Beat ${FOES[id].name.replace(/^The /, 'the ').replace(/^Old /, 'the old ').replace(/^Bath/, 'the bath')}, a boss of ${F.name.replace(/^The/, 'the')}.</small></span></div>`)).join('')}</div>`; };
