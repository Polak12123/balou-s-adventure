// All pixel art is drawn by code, pixel by pixel. To change a cat's coat, edit COATS.
const COATS = {
  // Sleek and black, with big green-gold eyes and a white tuft. rim is the light outline that keeps him visible in the dark.
  balou:  { a: '#2d2933', d: '#19161e', l: '#4d4658', w: '#3b3643', eye: '#d2c838', ear: '#7a5560', nose: '#110f14', mouth: '#a79db8', rim: '#a99fbd', tuft: '#f4f1f8', plain: true },
  // A grey tabby with thick black stripes, a nearly black back, crown and tail, and a little tan around the nose and eyes. No collar.
  mickey: { a: '#5d5850', d: '#2b2825', l: '#7f786c', w: '#a99a7e', eye: '#a9c48a', ear: '#96685f', nose: '#b06a62', mouth: '#1f1614', bridge: '#b08d62', tan: '#c4a97c', tabby: true },
  // Black and white: a narrow white blaze, a white muzzle, scarf, chest and socks, pale green eyes and a pink nose with a dark mark. No collar.
  felix:  { a: '#35333a', d: '#232127', l: '#57545e', w: '#f3f0ea', eye: '#9ed6b4', ear: '#a5838a', nose: '#ee9aa4', mouth: '#6b5258', tux: true },
};
/* ---------- the big cats ---------- */
// Each coat as five colours from dark to light, for the round shading.
const FUR = { balou: ['#0f0d14', '#18151f', '#221e2a', '#302a3b', '#494157'], mickey: ['#25221f', '#3b3731', '#575147', '#777060', '#9a9079'], felix: ['#121115', '#1b1a1f', '#26252b', '#36343d', '#514e5a'] };
const LINES = { balou: '#0d0a14', mickey: '#0f0d0d', felix: '#0c0b10' };
const mane = k => k.plain ? FUR.balou : k.tabby ? FUR.mickey : k.tux ? FUR.felix : [tone(k.d, -1), k.d, k.a, k.l, tone(k.l, 1)];
const BLACK = '#161413';   // Mickey's stripes
const stripe = (p, pts, k, t = 1) => { if (!k.plain && !k.tux) p.line(pts, k.tabby ? BLACK : k.d, t); };
// White fur with a soft shade at the lower edge, and a white sock on a leg.
const white = (p, x, y, rx, ry) => p.ell(x, y, rx, ry, COATS.felix.w, '#cfcad0').ell(x, y - 1, rx - .5, ry - 1, COATS.felix.w);
const sock = (p, x, y, w, h) => p.rect(x, y, w, h, '#dcd7da').rect(x, y, w - 2, h, COATS.felix.w).set(x + 1, y - 1, COATS.felix.w).set(x + w - 2, y - 1, '#dcd7da');
function catHead(p, x, y, k, eyes) {
  const f = mane(k), pink = k.ear || '#e58a8a', nose = k.nose || '#d9626a', mouth = k.mouth || '#5a2a34';
  for (const s of [-1, 1]) {   // big ears, a little outward, with a soft inside
    p.poly([[x + s * 15, y - 2], [x + s * 15, y - 12], [x + s * 13, y - 18], [x + s * 7, y - 13], [x + s * 2, y - 8]], s < 0 ? f[2] : f[1]);
    p.line([[x + s * 13, y - 17], [x + s * 15, y - 11]], s < 0 ? f[4] : f[2]);
    p.poly([[x + s * 12, y - 7], [x + s * 12, y - 14], [x + s * 6, y - 9]], pink).line([[x + s * 12, y - 13], [x + s * 12, y - 8]], tone(pink, -1.5)).line([[x + s * 9, y - 8], [x + s * 8, y - 10]], f[3]);
  }
  if (k.tabby) for (const s of [-1, 1]) p.line([[x + s * 13, y - 17], [x + s * 15, y - 11], [x + s * 15, y - 5]], k.w).line([[x + s * 12, y - 16], [x + s * 5, y - 10]], f[4]).line([[x + s * 7, y - 8], [x + s * 9, y - 11]], k.w);
  p.ball(x, y - .5, 15.5, 11, f, .06).ball(x - 7, y + 4, 8, 6, f, .02).ball(x + 7, y + 4, 8, 6, f, -.05).ball(x, y + 1, 12, 9, f, .05);
  if (k.tabby) {   // a black crown that runs down in an M, light patches above the eyes, swooping lines over the cheeks
    p.poly([[x - 9, y - 10], [x - 6, y - 12], [x + 6, y - 12], [x + 9, y - 10], [x + 9, y - 8], [x - 9, y - 8]], BLACK).rect(x, y - 8, 1, 4, BLACK);
    for (const s of [-1, 1]) {
      p.ell(x + s * 5, y - 5.5, 2.4, 1.7, k.tan).line([[x + s * 3, y - 8], [x + s * 2, y - 5]], BLACK).line([[x + s * 6, y - 8], [x + s * 6, y - 7]], BLACK).line([[x + s * 9, y - 8], [x + s * 10, y - 6]], BLACK, 2);
      p.line([[x + s * 11, y - 3], [x + s * 15, y - 4]], f[4]).line([[x + s * 11, y - 1], [x + s * 15, y]], BLACK, 2).line([[x + s * 10, y + 4], [x + s * 13, y + 5], [x + s * 14, y + 3]], BLACK, 2).line([[x + s * 11, y + 2], [x + s * 14, y + 2]], f[4]).line([[x + s * 8, y + 8], [x + s * 11, y + 8]], BLACK);
      p.set(x + s * 13, y - 19, BLACK);
    }
    p.rect(x - 1, y - 4, 3, 4, f[2]).rect(x - 1, y - 1, 3, 4, k.bridge).rect(x - 1, y - 1, 1, 3, tone(k.bridge, .8));
  } else if (k.tux) {   // the blaze starts between the eyes and widens into the muzzle, the white runs on under the cheeks
    p.poly([[x, y - 9], [x + 1, y - 7], [x + 2, y - 3], [x + 2, y + 1], [x + 5, y + 4], [x + 13, y + 6], [x + 11, y + 9], [x + 6, y + 10], [x - 6, y + 10], [x - 11, y + 9], [x - 13, y + 6], [x - 5, y + 4], [x - 2, y + 1], [x - 1, y - 4]], k.w).line([[x + 7, y + 10], [x + 11, y + 8]], '#cfcad0');
    for (const s of [-1, 1]) p.line([[x + s * 11, y - 8], [x + s * 10, y - 13]], '#b9b1b8').line([[x + s * 9, y - 8], [x + s * 8, y - 10]], '#b9b1b8');
  } else if (!k.plain) { for (const s of [-1, 0, 1]) stripe(p, [[x + s * 4, y - 6 - (s ? 0 : 1)], [x + s * 4, y - 9]], k, s ? 1 : 2); for (const s of [-1, 1]) { stripe(p, [[x + s * 12, y + 1], [x + s * 15, y + 1]], k); stripe(p, [[x + s * 11, y + 5], [x + s * 14, y + 5]], k); } }
  const m = k.tux ? 5.2 : 4.2; p.ell(x - 3, y + 6, m, 3.4, k.w).ell(x + 3, y + 6, m, 3.4, k.w).ell(x, y + 8, 3.6, 2.4, tone(k.w, -.5));
  if (!k.plain) p.ell(x - 4, y + 5, 2, 1, tone(k.w, 1)); if (k.tabby) p.ell(x, y + 9, 3, 1.6, '#efe7da').dots([[x - 4, y + 7], [x - 6, y + 6], [x + 4, y + 7], [x + 6, y + 6]], '#5a5044');
  for (const s of [-1, 1]) {
    const e = x + s * 7, dark = k.plain || k.tux ? '#0b0810' : LINES[k.tabby ? 'mickey' : 'felix'];
    if (eyes === 'left' || eyes === 'right') {   // half shut, looking away: he knows nothing about any pot
      const q = eyes === 'left' ? -2 : 2; p.ell(e, y, 4.6, 3.6, dark).ell(e, y + .5, 3.7, 2.6, k.eye).rect(e - 4, y - 3, 9, 2, f[2]).rect(e - 4, y - 1, 9, 1, dark).rect(e + q - 1, y, 3, 3, '#120c16').set(e + q, y, '#fff');
    } else if (eyes === 'open') {   // round eyes: darker on top, glowing below, a big and a small light
      p.ell(e, y - 1, 4.6, 4.6, dark).ell(e, y - .5, 3.7, 3.7, k.eye).rect(e - 2, y - 4, 5, 1, tone(k.eye, -1.6)).rect(e - 3, y - 3, 7, 1, tone(k.eye, -.8)).rect(e - 2, y + 2, 5, 1, tone(k.eye, 1.6));
      if (k.tabby) p.line([[e - 3, y + 3], [e - 1, y + 4], [e + 1, y + 4], [e + 3, y + 3]], k.tan).rect(e - 4, y - 6, 9, 2, f[2]).rect(e - 3, y - 4, 7, 1, dark).rect(e + s * 4 - (s < 0 ? 1 : 0), y - 3, 2, 1, dark).line([[x + s * 4, y - 5], [x + s * 6, y - 5]], k.tan).line([[x + s * 5, y - 6], [x + s * 8, y - 6]], k.tan).line([[x + s * 7, y - 7], [x + s * 8, y - 7]], k.tan).rect(x + s * 3 - (s < 0 ? 0 : 0), y - 7, 1, 3, BLACK).rect(x + s * 10, y - 7, 1, 2, BLACK);
      if (k.tux) p.rect(e - 3, y - 6, 7, 1, f[3]).rect(e - 3, y - 5, 7, 1, dark).line([[x + s * 6, y - 7], [x + s * 8, y - 10]], '#8f8b98');   // calm lids and a hair above each eye
      p.rect(e - 1, y - 3, 3, 5, '#120c16').rect(e, y - 4, 1, 7, '#120c16').rect(e - 2, y - 3, 2, 2, '#fff').set(e + 1, y + 1, '#fff');
    } else if (eyes === 'happy') p.line([[e - 3, y + 1], [e, y - 2], [e + 3, y + 1]], k.plain || k.tux ? k.eye : dark, 1).line([[e - 3, y + 2], [e, y - 1], [e + 3, y + 2]], k.plain || k.tux ? tone(k.eye, -1) : dark, 1);
    else p.line([[e - 3, y], [e - 1, y + 2], [e + 1, y + 2], [e + 3, y]], k.plain ? '#8d80a3' : k.tux ? '#a8a4b0' : dark, 1);
    if (!k.plain && !k.tabby && !k.tux) p.rect(x + s * 11 - 1, y + 4, 3, 1, mix(f[3], '#e87f86', .55));
  }
  p.rect(x - 1, y + 3, 3, 1, k.plain ? '#4d3d4c' : nose).set(x, y + 4, k.plain ? '#4d3d4c' : tone(nose, -1)).set(x, y + 5, mouth).dots([[x - 1, y + 6], [x - 2, y + 6], [x + 1, y + 6], [x + 2, y + 6], [x - 3, y + 5], [x + 3, y + 5]], mouth);
  if (k.tabby) for (const s of [-1, 1]) { p.line([[x + s * 5, y + 5], [x + s * 10, y + 4], [x + s * 15, y + 5]], '#e6dfd0').line([[x + s * 6, y + 7], [x + s * 10, y + 7], [x + s * 13, y + 8]], '#cfc6b4'); }
  if (k.tux) { p.rect(x - 1, y + 2, 3, 1, k.nose).set(x + 1, y + 2, '#5b3a40'); for (const s of [-1, 1]) p.line([[x + s * 9, y + 5], [x + s * 12, y + 4], [x + s * 15, y + 3]], '#fff').line([[x + s * 8, y + 7], [x + s * 12, y + 6], [x + s * 15, y + 6]], '#fff'); }
}
// What Balou wears. The game fills this in from the save.
const WORN = { collar: '', cape: '', wear: '', boots: '', weapon: '' };
const COLLAR_COLOR = { oldcollar: '#8a5a34', bellcollar: '#3aa04a', fishbone: '#e8eef2', starcollar: '#3b4fc4', heartcollar: '#ffc93c' };
const BOOT_COLOR = { moonboots: '#e8e6f5', socks: '#d84f6a', rainboots: '#ffd23c', booties: '#7d4a27', thunder: '#5ad1f0', cloudboots: '#ffd9ef' };
const dressed = who => who !== 'balou' ? COATS[who] : { ...COATS.balou, collar: COLLAR_COLOR[WORN.collar], boot: BOOT_COLOR[WORN.boots], hat: WORN.cape, wear: WORN.wear };
const HATS = {};   // the hats of his costumes, see levels.js
function hatOn(p, x, y, hat) {
  HATS[hat]?.(p, x, y);
  if (hat === 'strawhat') p.ell(x, y - 10, 14, 3, '#e8c15a', '#c4952f').rect(x - 6, y - 16, 13, 6, '#f2d27a').rect(x - 6, y - 12, 13, 2, '#c93a4c');
  if (hat === 'crown') p.poly([[x - 8, y - 9], [x - 9, y - 18], [x - 4, y - 13], [x, y - 20], [x + 4, y - 13], [x + 9, y - 18], [x + 8, y - 9]], '#ffc93c').rect(x - 8, y - 11, 17, 2, '#d39a22').rect(x - 1, y - 14, 2, 2, '#d62828');
  if (hat === 'wizard') p.ell(x, y - 10, 13, 2.5, '#5a3a9c').poly([[x - 7, y - 10], [x + 2, y - 23], [x + 8, y - 10]], '#6d49b8').rect(x - 6, y - 12, 13, 2, '#ffc93c').set(x + 1, y - 16, '#ffe28a');
  if (hat === 'halo') p.ell(x, y - 18, 9, 2.5, '#ffd9ef').ell(x, y - 18, 6, 1, '#ff63b8');
  if (hat === 'partyhat') p.poly([[x - 7, y - 9], [x + 1, y - 22], [x + 7, y - 9]], '#3aa6a0').line([[x - 5, y - 12], [x + 5, y - 11]], '#ffd23c', 1).line([[x - 3, y - 16], [x + 3, y - 15]], '#ff8fb5', 1).ell(x + 1, y - 22, 2.4, 2.2, '#ffd23c', '#e0952a', '#fff3b0').rect(x - 7, y - 9, 15, 1, '#fff6e4');
  if (hat === 'piratehat') { p.poly([[x - 16, y - 8], [x - 12, y - 14], [x - 5, y - 19], [x + 5, y - 19], [x + 12, y - 14], [x + 16, y - 8], [x + 6, y - 10], [x - 6, y - 10]], '#5a3550').line([[x - 15, y - 9], [x - 11, y - 14], [x - 5, y - 18], [x + 5, y - 18], [x + 11, y - 14], [x + 15, y - 9]], '#ffc93c', 1); p.ell(x, y - 14, 2.6, 2.2, '#fff6e4').rect(x - 1, y - 12, 3, 1, '#fff6e4').set(x - 1, y - 14, '#3d1a20').set(x + 1, y - 14, '#3d1a20'); }
}
const collar = (p, x, y, k) => !k.collar ? p : p.rect(x - 8, y, 17, 3, k.collar).rect(x - 8, y, 17, 1, tone(k.collar, 1)).rect(x + 4, y + 1, 5, 2, tone(k.collar, -1)).rect(x - 1, y + 2, 3, 3, '#ffc93c').set(x - 1, y + 2, '#fff0b0').set(x + 1, y + 4, '#c98a1f');
// Clothes: the fur in one part of the body is dyed, light and shadow stay. where(x, y) says which part.
const CLOTHES = {
  sweater: ['#c22f3d', (x, y) => { const r = y % 9; return r === 2 ? x % 4 < 2 ? '#fff6e4' : 0 : r === 3 ? '#fff6e4' : r === 4 ? x % 4 < 2 ? 0 : '#fff6e4' : r === 7 ? x % 3 ? '#3f9a55' : 0 : 0; }],
  raincoat: ['#ffce34', (x, y) => y % 13 === 12 ? '#fff3b0' : 0],
  armour: ['#b9c6d8', (x, y) => y % 6 === 5 ? '#7f8da6' : y % 6 === 0 && x % 6 === 2 ? '#ffc93c' : 0],
};
function dress(p, k, where) {
  const cloth = CLOTHES[k.wear]; if (!cloth) return; const m = mane(k), ramp = [-1.9, -1.1, -.2, .5, 1.3].map(n => tone(cloth[0], n));
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.get(x, y); if (!c || !where(x, y)) continue; const i = m.indexOf(c), s = i < 0 ? 3 : i, q = cloth[1](x, y); p.set(x, y, q ? tone(q, (s - 3) * .6) : ramp[s]); }
}
// Every hair of a tabby has light and dark parts, so the coat is speckled.
function speckle(p) { const m = [BLACK, ...FUR.mickey]; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = m.indexOf(p.get(x, y)), q = rnd(x * 7 + 3, y * 13 + 5); if (i >= 0 && (q < .13 || i > 1 && q > .9)) p.set(x, y, m[q > .5 ? i - 1 : Math.min(5, i + (i ? 1 : 2))]); } }
const inEll = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
// A bandana is a cloth around the neck, tied at the back.
const neckerchief = (p, k, pts) => k.wear !== 'bandana' ? p : p.poly(pts, '#d8333f').line([pts[0], pts[1]], '#a81f2e', 1).dots([[(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 + 3], [(pts[0][0] * 2 + pts[1][0]) / 3, (pts[0][1] + pts[1][1]) / 2 + 2], [(pts[0][0] + pts[1][0] * 2) / 3, (pts[0][1] + pts[1][1]) / 2 + 2]], '#fff');
// Feathered wings. s: -1 to the left, 1 to the right.
function wingOn(p, x, y, s, big = 1) { for (const [i, c] of ['#ff9fd2', '#ffc4e4', '#ffe6f4', '#fff'].entries()) p.poly([[x, y + 4 - i], [x + s * (15 - i * 3) * big, y - (13 - i * 3) * big], [x + s * (17 - i * 3.4) * big, y - (4 - i) * big], [x + s * (12 - i * 2) * big, y + (5 - i) * big]], c); }
const capeOn = (p, pts, stars) => p.poly(pts, '#3b3f8f').line([pts[0], pts[pts.length - 1]], '#5a60b8', 1).line([pts[2], pts[3]], '#262a66', 2).dots(stars, '#ffe28a');
const toes = (p, x, y, w, c) => p.ell(x, y, w, 3, c, tone(c, -1)).rect(x - w + 2, y - 2, w, 1, tone(c, 1)).set(x - 1, y + 2, tone(c, -2)).set(x + 2, y + 2, tone(c, -2));
// A tail that gets thinner to the tip, dark-ringed for the tabbies.
function tailOn(p, pts, k, w = 6) {
  const f = mane(k), all = []; for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < 8; j++) all.push(pts[i].map((v, q) => v + (pts[i + 1][q] - v) * j / 8)); all.push(pts[pts.length - 1]);
  all.forEach(([x, y], i) => { const r = (w - i / all.length * 1.5) / 2; p.ell(x, y, r, r, k.tabby ? i % 9 < 6 || i > all.length - 9 ? BLACK : f[2] : !k.plain && !k.tux && (i % 9 < 3 || i > all.length - 6) ? f[0] : f[1]); });
  all.forEach(([x, y], i) => { if (k.tabby ? i % 9 > 5 && i < all.length - 8 : i % 9 > 2 || k.plain || k.tux) p.set(x - 1, y - 1, f[3]); });
}
const catCache = {};
function catSprite(who, pose, eyes = 'open', f = 0) {
  return catCache[[who, pose, eyes, f, who === 'balou' ? Object.values(WORN) : '']] ??= make(64, 60, p => {
    const k = dressed(who), m = mane(k), foot = k.boot || (k.plain ? m[2] : k.tabby ? '#a08f70' : k.w), cape = k.wear === 'mooncape', wings = k.wear === 'wings';
    if (['sit', 'lick', 'bat'].includes(pose)) {
      const t = [0, 1, 2, 1][f % 4], b = f % 4 === 2 ? 1 : 0;
      tailOn(p, [[41, 54], [48, 54], [52, 49], [51 + t / 2, 42], [52 + t, 36]], k);
      if (cape) capeOn(p, [[24, 32], [40, 32], [48, 55], [16, 55]], [[19, 50], [45, 48], [21, 44]]);
      if (wings) { wingOn(p, 25, 41, -1); wingOn(p, 39, 41, 1); }
      p.ball(32, 47, 13.5, 10.5, m, -.02).ball(32, 40, 9.5, 9, m, .04).ball(23.5, 50, 6, 6.5, m, .06).ball(40.5, 50, 6, 6.5, m, -.08);   // back, shoulders and haunches
      if (!k.plain) { for (const s of [-1, 1]) { stripe(p, [[32 + s * 13, 46], [32 + s * 9, 45]], k); stripe(p, [[32 + s * 13, 50], [32 + s * 9, 49]], k); stripe(p, [[32 + s * 9, 40], [32 + s * 6, 41]], k); } if (!k.tabby && !k.tux) p.ell(32, 43, 5, 7, k.w, tone(k.w, -1)); }
      p.rect(27, 42, 4, 13, m[2]).rect(33, 42, 4, 13, m[2]).rect(27, 42, 1, 12, m[3]).rect(33, 42, 1, 12, m[3]).rect(31, 45, 2, 11, m[0]).rect(36, 44, 1, 11, m[1]);
      if (k.tux) { white(p, 32, 37, 7, 6); p.rect(24, 34, 17, 2, k.w).poly([[27, 40], [28, 44], [30, 43], [32, 47], [34, 43], [36, 44], [37, 40]], k.w); sock(p, 27, 52, 4, 3); sock(p, 33, 52, 4, 3); } else if (!k.plain && !k.tabby) p.ell(32, 41, 5, 5, k.w).rect(29, 45, 7, 1, tone(k.w, -1));
      if (k.tabby) {   // necklaces on the chest, bars on the legs and thick stripes on the sides
        p.ell(32, 40, 4, 5, m[3]); for (const [y, q] of [[36, 7], [40, 7], [44, 4]]) stripe(p, [[32 - q, y - 1], [32, y + 1], [32 + q, y - 1]], k, 2);
        for (const y of [46, 50]) { p.rect(27, y, 4, 2, BLACK).rect(33, y, 4, 2, BLACK); } for (const s of [-1, 1]) for (const [y, a, b] of [[39, 10, 6], [43, 12, 7], [47, 13, 7], [52, 13, 8]]) stripe(p, [[32 + s * a, y - 1], [32 + s * b, y]], k, 2);
      }
      if (k.tuft) p.rect(31, 38, 3, 2, k.tuft).set(32, 40, k.tuft).set(33, 39, '#c9bfd6');
      if (who === 'balou') { dress(p, k, (x, y) => y > 32 && y < 52 && inEll(32, 43, 12.5, 12)(x, y)); CLOTHES[k.wear]?.[2]?.(p); } if (k.wear === 'raincoat') p.rect(32, 41, 1, 1, '#3b5b8f').rect(32, 46, 1, 1, '#3b5b8f');
      toes(p, 28, 55, 4.5, foot); toes(p, 36, 55, 4.5, foot);
      if (pose === 'lick') { neckerchief(p, k, [[22, 36], [42, 36], [32, 46]]); collar(p, 32, 36, k); catHead(p, 31, 26, k, 'shut'); hatOn(p, 31, 26, k.hat); p.line([[37, 47], [41, 41], [36, 35 + f % 2 * 2]], m[2], 5).line([[36, 46], [39, 40]], m[3], 1); toes(p, 35, 34 + f % 2 * 2, 4, foot); if (f % 2) p.rect(31, 33, 3, 2, '#e8798a'); }
      else { if (cape) p.poly([[21, 34], [43, 34], [46, 42], [39, 39], [32, 37], [25, 39], [18, 42]], '#3b3f8f').line([[19, 41], [25, 38], [32, 36], [39, 38], [45, 41]], '#6a70d0', 1).ell(32, 37, 2, 1.8, '#ffe28a'); neckerchief(p, k, [[22, 34], [42, 34], [32, 45]]); collar(p, 32, 34, k); catHead(p, 32, 23 + b, k, eyes); hatOn(p, 32, 23 + b, k.hat); }
      if (pose === 'bat') { const h = f % 2 ? 38 : 46; p.line([[37, 43], [46, (43 + h) / 2 - 2], [54, h]], m[2], 5).line([[38, 41], [46, (43 + h) / 2 - 4]], m[3], 1); toes(p, 55, h, 4, foot); }
    } else if (pose === 'sleep') {   // a curled up loaf that breathes
      const up = (f % 2) * .8; p.ball(35, 46.5 - up / 2, 19, 10.5 + up, m, .03).ball(43, 48, 11, 8.5, m, 0);
      if (k.tabby) p.ell(37, 38 - up, 11, 2, BLACK); if (!k.plain) for (const x of k.tabby ? [30, 35, 40, 45, 50] : [31, 36, 41, 46]) stripe(p, [[x, 37 + Math.abs(x - 36) / 4], [x + 2, (k.tabby ? 47 : 42) + Math.abs(x - 36) / 4]], k, k.tabby ? 2 : 1); if (k.tux) { white(p, 27, 52, 7, 3.4); toes(p, 34, 55, 4, foot); }
      if (who === 'balou') dress(p, k, (x, y) => x > 30 && x < 47 - (y - 44) / 3); if (cape) capeOn(p, [[32, 37], [46, 38], [52, 50], [33, 52]], [[38, 42], [45, 46]]); if (wings) wingOn(p, 40, 40, 1, .8);
      tailOn(p, [[53, 49], [50, 55], [41, 56], [31, 55]], k); neckerchief(p, k, [[28, 50], [38, 45], [37, 55]]); catHead(p, 22, 44, k, 'shut');
    } else if (pose === 'scratch') {   // on his hind legs, front paws up against something on the right
      const a = f % 2 ? 4 : -4; tailOn(p, [[21, 52], [13, 55], [7, 51], [6, 43 + a / 2]], k, 5);
      if (cape) capeOn(p, [[25, 30], [34, 32], [28, 54], [13, 52]], [[21, 44], [24, 38]]); if (wings) wingOn(p, 25, 38, -1);
      p.line([[34, 32], [42, 28 + a / 2], [48, 22 + a]], m[1], 5); toes(p, 49, 21 + a, 3.5, foot);
      p.ball(27, 48, 10, 8, m, .03).ball(30, 39, 9, 13, m, .04); toes(p, 25, 56, 4.5, foot); toes(p, 34, 56, 4.5, foot);
      if (k.tux) white(p, 36, 40, 4.5, 9); if (k.tuft) p.rect(36, 34, 3, 2, k.tuft); if (who === 'balou') dress(p, k, (x, y) => y < 50 && y > 24 && x < 44 && x > 17); neckerchief(p, k, [[24, 33], [42, 33], [35, 42]]); collar(p, 33, 33, k); catHead(p, 33, 22, k, eyes); hatOn(p, 33, 22, k.hat);
      const arm = CLOTHES[k.wear]?.[0]; p.line([[32, 38], [41, 35 - a / 2], [48, 29 - a]], arm || m[2], 5).line([[32, 36], [41, 33 - a / 2]], arm ? tone(arm, 1) : m[3], 1); toes(p, 49, 28 - a, 3.5, foot);
    } else if (pose === 'roll') {   // on his back, paws in the air
      const w = f % 2 ? 2 : -2; tailOn(p, [[52, 51], [59, 48], [60, 41 + w]], k, 5);
      for (const [x, y, d] of [[31, 42, -w], [47, 43, w]]) { p.line([[x, y], [x + d, y - 10]], m[1], 4); toes(p, x + d, y - 11, 3, foot); }
      p.ball(37, 48, 18, 9, m, .03).ell(39, 45, 10, 5, k.tux ? k.w : m[3], k.tux ? '#cfcad0' : m[2]); for (const [x, y, d] of [[27, 45, w], [43, 45, -w]]) { p.line([[x, y], [x + d, y - 10]], m[2], 5); toes(p, x + d, y - 11, 3.5, foot); }
      if (who === 'balou') dress(p, k, (x, y) => x > 25 && x < 49 && y > 37); if (cape) p.poly([[24, 53], [52, 53], [56, 57], [26, 57]], '#3b3f8f'); if (wings) p.ell(36, 55, 15, 3, '#ffe6f4', '#ff9fd2'); neckerchief(p, k, [[27, 41], [33, 53], [36, 45]]);
      catHead(p, 17, 45, k, eyes);
    } else if (pose === 'stretch') {   // front low, tail up
      tailOn(p, [[13, 36], [8, 28], [8, 19], [13, 12]], k, 5); p.line([[21, 42], [21, 54]], m[1], 5); p.line([[37, 50], [52, 55]], m[1], 4);
      p.ball(18, 40, 9, 9, m, .04).ball(29, 45, 13, 7, m, .03); if (k.tabby) for (const x of [14, 19, 24, 29]) stripe(p, [[x, 33 + (x - 14) / 3], [x + 2, 41 + (x - 14) / 4]], k, 2); p.line([[15, 44], [15, 54]], m[2], 5).line([[36, 52], [55, 56]], m[2], 4); toes(p, 16, 55, 4, foot); toes(p, 56, 56, 4, foot); if (who === 'balou') dress(p, k, (x, y) => x > 15 && x < 41 && y > 30 && y < 50); if (cape) capeOn(p, [[37, 40], [38, 47], [12, 46], [12, 34]], [[18, 40], [26, 43]]); if (wings) wingOn(p, 28, 40, -1, .9); catHead(p, 43, 42, k, 'shut'); hatOn(p, 43, 42, k.hat);
    } else if (pose === 'back') {   // from behind, looking out
      const t = f % 2 * 3, fm = mane(k); tailOn(p, [[36, 55], [46, 55], [52, 50], [50 + t, 43]], k);
      if (cape) capeOn(p, [[24, 32], [40, 32], [48, 55], [16, 55]], [[19, 50], [45, 48], [32, 44]]);
      p.ball(32, 47, 14, 10.5, m, 0).ball(32, 40, 10, 9, m, .02); if (who === 'balou') dress(p, k, (x, y) => y > 32 && y < 51 && inEll(32, 43, 13, 13)(x, y)); if (cape) capeOn(p, [[23, 33], [41, 33], [48, 55], [16, 55]], [[22, 46], [36, 42], [40, 50], [29, 51]]); if (wings) { wingOn(p, 30, 40, -1); wingOn(p, 34, 40, 1); } if (k.tux) p.rect(23, 34, 19, 2, k.w); if (k.wear === 'bandana') p.rect(22, 33, 20, 3, '#d8333f').poly([[30, 35], [34, 35], [36, 41], [32, 38], [28, 41]], '#d8333f'); collar(p, 32, 34, k);
      for (const s of [-1, 1]) p.poly([[32 + s * 15, 23], [32 + s * 15, 12], [32 + s * 13, 6], [32 + s * 7, 11], [32 + s * 2, 16]], s < 0 ? fm[2] : fm[1]);
      p.ball(32, 24, 15.5, 11, fm, .02); if (k.tabby) for (const q of [-8, -4, 0, 4, 8]) { stripe(p, [[32 + q, 14 + Math.abs(q) / 4], [32 + q, 24]], k, 2); stripe(p, [[32 + q, 38], [32 + q * 1.3, 50]], k, 2); } hatOn(p, 32, 23, k.hat);
    } else {   // walk, crouch, jump, eat: seen from the side, facing right
      const low = pose === 'crouch' ? 4 : pose === 'slide' ? 8 : 0, s = pose === 'walk' ? [3, 0, -3, 0][f % 4] : 0, j = pose === 'jump' ? 6 : 0, lift = pose === 'walk' && f % 2 ? -1 : 0, y = low + lift;
      tailOn(p, [[13, 38 + low], [7, 34 + low], [5, 26 + low], [7 + (f % 2) * 2, 19 + low]], k, 5);
      const leg = (x, dx, c, l) => { p.line([[x, 42 + low], [x + dx, 54 - (j ? 3 : 0)]], c, 5).line([[x - 2, 43 + low], [x + dx - 2, 53 - (j ? 3 : 0)]], l, 1); if (k.tabby) stripe(p, [[x + dx / 2 - 1, 48 + low / 2], [x + dx / 2 + 2, 48 + low / 2]], k, 2); if (k.tux) sock(p, Math.round(x + dx) - 2, 50 - (j ? 3 : 0), 5, 4); toes(p, x + dx + 1, 55 - (j ? 3 : 0), 4, foot); };
      leg(20, -s - j, m[1], m[1]); leg(41, s + j, m[1], m[1]);
      p.ball(28, 39 + y, 17, 8, m, .03).ball(17, 40 + y, 8.5, 8, m, .03).ball(38, 39 + y, 8, 8, m, 0);
      if (k.tabby) p.rect(13, 32 + y, 25, 1, BLACK); for (const x of k.tabby ? [13, 18, 23, 28, 33] : [15, 20, 25, 30]) stripe(p, [[x, 32 + y], [x + (k.tabby ? 3 : 1), (k.tabby ? 41 - x % 2 * 2 : 38) + y]], k, k.tabby ? 2 : 1); if (k.tux) white(p, 28, 45.5 + y, 10, 2); else if (!k.plain) p.rect(20, 46 + y, 16, 1, mix(k.w, m[2], .4));
      if (cape) capeOn(p, [[37, 31 + y], [40, 40 + y], [12, 46 + y], [9, 34 + y]], [[16, 40 + low], [24, 37 + low], [30, 41 + low]]);
      leg(15, s - j, m[2], m[3]); leg(36, -s + j, m[2], m[3]); if (k.tux) white(p, 42, 38 + y, 4.5, 6);
      if (who === 'balou') dress(p, k, (x, y0) => x > 14 && x < 47 && y0 > 27 + y && y0 < 48 + low / 2 && (x > 18 || y0 > 34 + y)); if (wings) wingOn(p, 28, 35 + y, -1, 1.05); if (pose !== 'eat' && pose !== 'slide') neckerchief(p, k, [[34, 33 + y], [48, 34 + y], [43, 45 + y]]); else neckerchief(p, k, [[31, 33 + y], [38, 32 + y], [37, 46 + y]]);
      if (pose === 'eat') catHead(p, 45, 40 + f % 2, k, eyes); else if (pose === 'slide') { catHead(p, 46, 43, k, eyes); } else { if (k.tuft) p.rect(43, 37 + y, 3, 1, k.tuft).rect(43, 38 + y, 2, 1, k.tuft).set(44, 39 + y, '#c9bfd6'); collar(p, 41, 34 + y, k); catHead(p, 43, 24 + y, k, eyes); hatOn(p, 43, 24 + y, k.hat); }
    }
    if (k.tabby) speckle(p);
  }, LINES[who], RIMS[who]);
}
// Weapons, lying flat: x, y is where he holds them, and they reach about 40 pixels to the right. The same drawing is used in his mouth and on its stand.
const ARMS = {
  woodsword: (p, x, y) => { p.rect(x - 11, y - 2, 4, 5, '#c98a4c').rect(x - 11, y - 2, 4, 1, '#f0bd7a').rect(x - 7, y - 1, 11, 3, '#c23a4e'); for (let i = 0; i < 4; i++) p.rect(x - 6 + i * 3, y - 1, 1, 3, '#8a2438'); p.rect(x + 4, y - 6, 4, 13, '#a5622f').rect(x + 4, y - 6, 1, 13, '#dc9a4e').rect(x + 7, y - 6, 1, 13, '#7a4426'); p.poly([[x + 8, y - 4], [x + 32, y - 4], [x + 39, y], [x + 32, y + 4], [x + 8, y + 4]], '#dcae6c').rect(x + 8, y - 4, 25, 2, '#f7dfa8').rect(x + 8, y + 3, 25, 2, '#ad7a40').line([[x + 11, y], [x + 21, y + 1], [x + 33, y]], '#c4914f').set(x + 25, y - 1, '#ad7a40').set(x + 26, y - 1, '#ad7a40'); },
  rod: (p, x, y) => { p.line([[x - 11, y + 1], [x + 14, y - 1]], '#b0703c', 4).line([[x - 10, y], [x + 13, y - 2]], '#e0a860', 1).line([[x + 14, y - 1], [x + 40, y - 6]], '#d9b060', 2).line([[x + 15, y - 2], [x + 39, y - 7]], '#fbe6a8', 1); for (const i of [4, 14, 24, 33]) p.rect(x + i, y - 2 - Math.floor(i / 9), 1, 3, '#7a4426'); p.rect(x - 11, y - 1, 6, 4, '#3f5a8a').rect(x - 11, y - 1, 6, 1, '#7f9fd0'); p.ell(x + 7, y + 5, 4, 4, '#c9d3dd', '#8494a8', '#fff').ell(x + 7, y + 5, 1.5, 1.5, '#d9483b').rect(x + 11, y + 5, 3, 1, '#5a4a52'); p.line([[x + 40, y - 6], [x + 41, y + 5]], '#dfe8f0', 1).rect(x + 39, y + 5, 4, 3, '#e2404f').rect(x + 39, y + 5, 4, 1, '#fff').line([[x + 41, y + 8], [x + 41, y + 11], [x + 39, y + 11]], '#b9c6d8', 1); },
  pan: (p, x, y) => { p.rect(x - 11, y - 1, 15, 4, '#a5622f').rect(x - 11, y - 1, 15, 1, '#dc9a4e').rect(x - 11, y + 2, 15, 1, '#7a4426').rect(x - 9, y, 2, 2, '#4a2a2a').rect(x + 4, y, 9, 3, '#6d7088').rect(x + 4, y, 9, 1, '#a9adc4'); p.ell(x + 26, y + 1, 15, 9.5, '#4f5268', '#33344a', '#8a8ea8').ell(x + 26, y, 12.5, 7.2, '#2f3044').ell(x + 26, y + 1, 11, 5.8, '#3c3e55'); p.ell(x + 25, y + 1, 8, 4.4, '#fffaf0').ell(x + 30, y + 2, 4.4, 2.6, '#fffaf0').ell(x + 25, y, 3.4, 2.6, '#ffc93c', '#f0962a', '#fff0a0'); },
  rapier: (p, x, y) => { p.rect(x + 7, y - 1, 30, 3, '#c9d6e6').rect(x + 7, y - 1, 32, 1, '#ffffff').rect(x + 7, y + 1, 28, 1, '#8a9cb8').rect(x + 37, y, 3, 1, '#c9d6e6'); p.rect(x - 8, y - 1, 13, 3, '#3a4f9a').rect(x - 8, y - 1, 13, 1, '#7f95e0'); for (let i = 0; i < 4; i++) p.rect(x - 6 + i * 3, y - 1, 1, 3, '#ffc93c'); p.ell(x - 10, y + .5, 2.4, 2.4, '#ffc93c', '#c98a1f', '#fff3b0'); p.ell(x + 5, y, 2.6, 7, '#ffc93c', '#c98a1f', '#fff3b0').line([[x + 4, y + 6], [x - 2, y + 8], [x - 8, y + 5], [x - 10, y + 2]], '#ffc93c', 2).line([[x + 3, y + 6], [x - 2, y + 7]], '#fff3b0', 1); p.rect(x + 4, y - 1, 2, 3, '#e2404f').set(x + 4, y - 1, '#ffb0b0'); },
  trident: (p, x, y) => { p.rect(x - 13, y - 1, 36, 4, '#2f8f9f').rect(x - 13, y - 1, 36, 1, '#8ff0e8').rect(x - 13, y + 2, 36, 1, '#1f5a74').ell(x - 13, y + .5, 2.6, 2.6, '#ffc93c', '#c98a1f', '#fff3b0'); for (const i of [-5, 12]) p.rect(x + i, y - 2, 3, 6, '#ffc93c').rect(x + i, y - 2, 3, 1, '#fff3b0'); p.rect(x + 22, y - 8, 4, 18, '#ffc93c').rect(x + 22, y - 8, 1, 18, '#fff3b0'); for (const [dy, l] of [[-8, 11], [0, 14], [8, 11]]) p.rect(x + 25, y + dy - (dy > 0 ? 1 : 0), l, 3, '#ffd24a').rect(x + 25, y + dy - (dy > 0 ? 1 : 0), l, 1, '#fff3b0').poly([[x + 24 + l, y + dy - 3], [x + 30 + l, y + dy + .5], [x + 24 + l, y + dy + 4]], '#ffc93c'); p.ell(x + 23.5, y + .5, 3.4, 3.4, '#5fd6ff', '#2f86c4', '#fff'); p.line([[x + 28, y - 4], [x + 31, y - 3], [x + 33, y - 5], [x + 37, y - 4]], '#b8f4ff', 1).line([[x + 28, y + 5], [x + 31, y + 4], [x + 34, y + 6], [x + 37, y + 5]], '#b8f4ff', 1); },
  fang: (p, x, y) => { p.poly([[x + 7, y - 4], [x + 18, y - 7], [x + 30, y - 7], [x + 42, y - 3], [x + 33, y + 1], [x + 20, y + 4], [x + 7, y + 5]], '#ffc4e4').poly([[x + 8, y - 4], [x + 18, y - 7], [x + 30, y - 7], [x + 41, y - 3], [x + 29, y - 4], [x + 18, y - 3], [x + 8, y - 1]], '#fff6fb').line([[x + 8, y + 5], [x + 20, y + 4], [x + 33, y + 1], [x + 41, y - 2]], '#ff63b8', 2).line([[x + 10, y + 1], [x + 19, y], [x + 28, y - 3]], '#ffc93c', 1); for (const i of [13, 19, 25]) p.rect(x + i, y - (i > 20 ? 3 : 1), 2, 2, '#ffc93c'); p.rect(x - 9, y - 1, 13, 4, '#6d3fa0').rect(x - 9, y - 1, 13, 1, '#b98af0'); for (let i = 0; i < 3; i++) p.rect(x - 6 + i * 4, y - 1, 1, 4, '#ffc93c'); p.poly([[x + 3, y - 3], [x + 1, y - 9], [x + 7, y - 6], [x + 8, y + 7], [x + 1, y + 10], [x + 3, y + 5]], '#ffc93c').line([[x + 2, y - 8], [x + 5, y - 5], [x + 5, y + 4]], '#fff3b0', 1).ell(x + 5, y + .5, 2.4, 2.4, '#5fe8ff', '#2f9fc0', '#fff'); p.ell(x - 11, y + .5, 3, 3, '#ffc93c', '#c98a1f', '#fff3b0'); if (!p.s) for (const [a, b] of [[34, -11], [21, -11], [38, 5]]) p.rect(x + a - 1, y + b, 3, 1, '#fff0f8').rect(x + a, y + b - 1, 1, 3, '#fff0f8'); },
};
const armStand = p => { p.rect(4, 29, 54, 4, '#a5622f').rect(4, 29, 54, 1, '#dc9a4e').rect(4, 32, 54, 1, '#7a4426'); for (const x of [10, 47]) p.rect(x, 17, 4, 12, '#8a4f2a').rect(x, 17, 1, 12, '#c98a4c').rect(x - 2, 14, 2, 6, '#8a4f2a').rect(x + 4, 14, 2, 6, '#8a4f2a').rect(x - 2, 14, 2, 1, '#dc9a4e').rect(x + 4, 14, 2, 1, '#dc9a4e'); };
// Where his mouth is, per pose. In other poses he has put the weapon down.
const MOUTH = { sit: f => [32, 29 + (f % 4 === 2 ? 1 : 0)], bat: () => [32, 29], walk: f => [43, 30 - f % 2], jump: () => [43, 30], crouch: () => [43, 34] };
// Draws the same shapes smaller around one point, pixel by pixel, so a weapon that fits his mouth still has the same pixel size as he has.
class SmallPx {
  constructor(p, x, y, s) { Object.assign(this, { p, x, y, s }); }
  at(v, o) { return o + Math.round((v - o) * this.s); }
  set(x, y, c) { this.p.set(this.at(x, this.x), this.at(y, this.y), c); return this; }
  rect(x, y, w, h, c) { const a = this.at(x, this.x), b = this.at(y, this.y); this.p.rect(a, b, Math.max(1, this.at(x + w, this.x) - a), Math.max(1, this.at(y + h, this.y) - b), c); return this; }
  ell(x, y, rx, ry, ...c) { this.p.ell(this.x + (x - this.x) * this.s, this.y + (y - this.y) * this.s, Math.max(1, rx * this.s), Math.max(1, ry * this.s), ...c); return this; }
  poly(l, c) { this.p.poly(l.map(([x, y]) => [this.x + (x - this.x) * this.s, this.y + (y - this.y) * this.s]), c); return this; }
  line(l, c, w = 1) { this.p.line(l.map(([x, y]) => [this.at(x, this.x), this.at(y, this.y)]), c, Math.max(1, Math.round(w * this.s))); return this; }
}
const HELD = { sword: .62, dagger: .7, bow: .66, gun: .62, odd: .62 };   // how large each kind is in his mouth
// Balou with his weapon in his mouth, tilted up a little. The canvas is wider on both sides, so he stands in the same place.
function balouSprite(pose, eyes = 'open', f = 0) {
  const cat = catSprite('balou', pose, eyes, f), at = MOUTH[pose]?.(f), id = WORN.weapon; if (!at || !ARMS[id]) return cat; const [ox, oy] = { gun: [5, 4], bow: [4, 1], sword: [2, 0], dagger: [2, 0], odd: [2, 0] }[ITEM[id].kind] || [0, 0];   // guns and bows sit a little further forward, clear of his eyes
  return catCache[['arm', pose, eyes, f, Object.values(WORN)]] ??= (() => {
    const c = document.createElement('canvas'); c.width = 104; c.height = 64; const g = c.getContext('2d'); g.drawImage(cat, 20, 4);
    g.drawImage(catCache['held' + id] ??= make(66, 40, p => { const q = new Px(66, 40); ARMS[id](new SmallPx(q, 16, 24, HELD[ITEM[id].kind]), 16, 24); for (let y = 0; y < 40; y++) for (let x = 0; x < 66; x++) { const v = q.get(x, y); if (v) p.set(x, y - Math.round((x - 16) / 8), v); } }), 20 + at[0] - 16 + ox, 4 + at[1] - 24 + oy);
    g.fillStyle = '#fff'; g.fillRect(18 + at[0] + ox, 3 + at[1], 1, 2); g.fillRect(22 + at[0] + ox, 3 + at[1], 1, 2); return c;   // his teeth, holding on
  })();
}
// The lit edge. It keeps black Balou visible in the dark.
const RIMS = { balou: '#8f83ad', mickey: '#7d776c', felix: '#94919e' };
// The pot he should stay away from, whole and in pieces, and a bird outside the window.
const shelfPot = () => catCache.shelfpot ??= make(20, 24, p => { p.rect(4, 13, 11, 9, '#ea7a55').rect(3, 12, 13, 3, '#f7a27a'); leaves(p, 9, 7, 7, 5, '#4fa04a', '#2f7a4a', '#a8d65a'); p.line([[15, 9], [17, 14], [16, 20]], '#4fa04a', 1); });
const brokenPot = () => catCache.brokenpot ??= make(44, 18, p => { p.ell(22, 13, 16, 3, '#6b3a20', '#4a2616').ell(17, 11, 7, 3, '#7a4326'); for (const q of [[[4, 14], [9, 7], [12, 14]], [[27, 14], [33, 6], [37, 13]], [[15, 15], [20, 11], [23, 16]]]) p.poly(q, '#ea7a55'); p.line([[33, 7], [36, 12]], '#f7a27a', 1).line([[5, 13], [9, 8]], '#f7a27a', 1); leaves(p, 24, 8, 7, 4, '#4fa04a', '#2f7a4a', '#a8d65a'); });
const birdSprite = f => catCache['bird' + f] ??= make(18, 15, p => { p.poly([[1, 6], [6, 7], [6, 10], [1, 9]], '#b83a4a').ell(8, 9, 4.5, 3.6, '#e4574c', '#b83a4a', '#ff9a8a').ell(12, 5.5, 3, 3, '#e4574c', '#b83a4a', '#ff9a8a').ell(9.5, 10.5, 2.6, 1.8, '#ffe3c4').rect(15, 5, 2, 2, '#ffc93c').set(13, 5, '#120c16'); if (f) p.poly([[6, 8], [10, 8], [5, 1]], '#8f2f42'); else p.poly([[4, 8], [9, 7], [5, 11]], '#8f2f42').rect(7, 12, 1, 2, '#8a4f2a').rect(10, 12, 1, 2, '#8a4f2a'); });
// A plant with n bites out of it, on the side where he stands.
function bitten(id, n) {
  const s = itemSprite(id); if (!n) return s; return catCache['bite' + id + n] ??= (() => {
    const c = document.createElement('canvas'), w = c.width = s.width, h = c.height = s.height, g = c.getContext('2d'); g.drawImage(s, 0, 0); const top = id === 'grass' ? .12 : .16, d = g.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < n; i++) { const y0 = Math.round(h * (top + [.12, .24, .02, .33][i])); let x0 = 0; while (x0 < w && !a[(y0 * w + x0) * 4 + 3]) x0++; x0 += 1; const r = Math.max(3, w * .075);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.hypot(x - x0, y - y0), o = (y * w + x) * 4; if (q < r) a[o + 3] = 0; else if (q < r + 1.1 && a[o + 3]) { a[o] = 30; a[o + 1] = 60; a[o + 2] = 50; } } }
    g.putImageData(d, 0, 0); return c; })();
}
// Balou's own portrait, with what he wears now.
const balouFace = () => catCache['face' + Object.values(WORN)] ??= make(38, 42, p => { const k = dressed('balou'), body = CLOTHES[k.wear]?.[0] || { bandana: '#d8333f', mooncape: '#3b3f8f', wings: '#ffc4e4' }[k.wear]; if (body) p.ell(19, 42, 13, 7, body, tone(body, -1)); collar(p, 19, 38, k); catHead(p, 19, 27, k, 'open'); hatOn(p, 19, 27, k.hat); }, LINES.balou, RIMS.balou);
const portrait = who => catCache['p' + who] ??= make(36, 34, p => { catHead(p, 18, 20, COATS[who], 'open'); if (COATS[who].tabby) speckle(p); }, LINES[who], RIMS[who]);

/* ---------- the neighbourhood ---------- */
const treeAt = (p, x, y, c = '#4a9a3f', d = '#2a6c42', l = '#93c94f') => leaves(p.rect(x - 1, y - 8, 3, 8, '#7d5130').rect(x - 1, y - 8, 1, 8, '#a5703a'), x, y - 14, 7, 8, c, d, l);
const PLACE_ART = {
  home: p => {
    p.rect(43, 3, 6, 13, '#a86a5a').rect(43, 3, 2, 13, '#c98a76').rect(42, 2, 8, 2, '#7d4540');
    p.rect(11, 20, 38, 24, '#ffe9bd').rect(40, 20, 9, 24, '#e6c08c').rect(11, 40, 38, 4, '#9087a0').rect(11, 40, 38, 1, '#b4abc2');
    for (const x of [11, 24, 37, 47]) p.rect(x, 20, 2, 20, '#a5622f'); roofOn(p, [[4, 23], [18, 6], [42, 6], [56, 23]], '#d9483b'); p.rect(4, 23, 53, 2, '#8a3030').rect(16, 5, 28, 2, '#f0805f');
    p.poly([[23, 22], [31, 11], [39, 22]], '#ffe9bd').line([[22, 23], [31, 10], [40, 23]], '#a5622f', 2).ell(31, 18, 3, 3, '#8a4f2a').ell(31, 18, 2, 2, '#ffe08a');
    p.rect(26, 27, 10, 17, '#6b3a20').rect(27, 28, 8, 16, '#a5622f').rect(27, 28, 2, 16, '#c98a4a').rect(33, 35, 1, 2, '#ffd23c').rect(24, 44, 14, 2, '#b4abc2');
    win(p, 15, 28, 7, 7); win(p, 39, 28, 7, 7); flowers(p, 14, 37, 9); flowers(p, 38, 37, 9); leaves(p, 8, 41, 6, 5, '#4fa04a', '#2f7a4a', '#93c94f'); leaves(p, 53, 42, 5, 4, '#4fa04a', '#2f7a4a', '#93c94f');
  },
  roofs: p => {
    const wall = (x, y, w, h, c) => p.rect(x, y, w, h, c).rect(x, y, 2, h, tone(c, .8)).rect(x + w - 4, y, 4, h, tone(c, -.9)).tex(c, 'brick', .7);
    wall(5, 20, 22, 26, '#b0636a'); wall(26, 11, 27, 35, '#c98a5e'); roofOn(p, [[2, 21], [9, 11], [24, 11], [30, 21]], '#5b6fa8'); roofOn(p, [[23, 12], [31, 2], [48, 2], [56, 12]], '#7a4a8c');
    p.rect(13, 5, 5, 8, '#a86a5a').rect(12, 4, 7, 2, '#7d4540').rect(46, 0, 4, 6, '#a86a5a');
    for (const [x, y, on] of [[9, 25, 1], [18, 25, 0], [9, 36, 0], [18, 36, 1], [30, 17, 1], [38, 17, 1], [30, 28, 0], [38, 28, 1]]) win(p, x, y, 5, 6, on ? '#ffe08a' : '#6d7fb0'); p.rect(33, 38, 8, 8, '#6b3a20').rect(34, 39, 6, 7, '#3f8a7a'); flowers(p, 29, 36, 7);
    p.line([[1, 14], [1, 20]], '#5b5068', 1);
  },
  garden: p => {
    leaves(p, 14, 26, 12, 10, '#4fa04a', '#2f7a4a', '#a8d65a'); leaves(p, 46, 27, 11, 9, '#4fa04a', '#2f7a4a', '#a8d65a');
    p.line([[22, 42], [22, 16], [26, 10], [34, 10], [38, 16], [38, 42]], '#b87333', 3).line([[21, 42], [21, 16], [25, 9]], '#e8b26a', 1); leaves(p, 30, 10, 12, 4, '#5aa84a', '#2f7a4a', '#a8d65a');
    for (const [x, y, c] of [[20, 9, '#ff8fa3'], [26, 7, '#fff'], [33, 11, '#ff8fa3'], [39, 9, '#ffb3c6'], [10, 21, '#ffd23c'], [17, 28, '#ff8fa3'], [7, 28, '#fff'], [45, 23, '#c795e4'], [52, 28, '#ffd23c'], [41, 30, '#ff8fa3']]) p.ell(x, y, 1.5, 1.5, c).set(x, y, '#ffe08a');
    p.rect(26, 28, 9, 15, '#e6cf9c').rect(26, 32, 9, 1, '#c4a36a').rect(26, 38, 9, 1, '#c4a36a');
    for (let x = 1; x < 58; x += 5) if (x < 20 || x > 38) p.rect(x, 32, 4, 13, '#fff6e4').rect(x + 1, 31, 2, 1, '#fff6e4').rect(x + 3, 33, 1, 12, '#d9c3b0'); p.rect(1, 36, 20, 2, '#e8d5bd').rect(39, 36, 21, 2, '#e8d5bd'); flowers(p, 1, 45, 20); flowers(p, 39, 45, 20);
  },
  market: p => {
    p.rect(7, 12, 3, 32, '#8a4f2a').rect(50, 12, 3, 32, '#8a4f2a').rect(10, 14, 40, 14, '#7a4a3a').rect(12, 16, 36, 1, '#a5622f');
    crate(p, 6, 28, 48, 16); p.tex('#b87333', 'plank'); p.rect(6, 27, 48, 3, '#dc9a4e');
    p.ell(16, 26, 8, 3.5, '#e6f3f8', '#b4cfdd'); fishShape(p, 14, 23); fishShape(p, 27, 24, '#f08a6a', '#c95a4a', '#ffc4a0'); p.ell(42, 25, 4, 3, '#d9483b', '#a8323f', '#ff9a7a').ell(48, 26, 3, 2.5, '#ffb52e');
    for (let i = 0; i < 9; i++) { const c = i % 2 ? '#fff6e4' : '#d9483b', x = 3 + i * 6; p.rect(x, 4, 6, 9, c).rect(x, 4, 6, 2, tone(c, 1)).rect(x, 10, 6, 2, tone(c, -.7)).ell(x + 2.5, 13, 2.6, 2.4, tone(c, -.3)); } p.rect(3, 3, 54, 1, '#8a4f2a');
    p.rect(22, 33, 16, 8, '#6b3a20').rect(23, 34, 14, 6, '#ffe9bd'); p.ell(29, 37, 3, 1.5, '#2f86c4').poly([[32, 37], [35, 35], [35, 39]], '#2f86c4'); barrel(p, 0, 34); crate(p, 52, 36, 8, 9);
  },
  park: p => {
    p.ell(40, 39, 18, 6, '#e6cf9c').ell(40, 38.5, 16, 5, '#4fa8d8', '#2f86c4', '#8fd8ee').rect(34, 37, 6, 1, '#d8f4fb').rect(44, 40, 5, 1, '#d8f4fb'); p.ell(48, 37, 2.5, 1.2, '#6db24a').set(48, 36, '#ff9fc0');
    treeAt(p, 43, 27, '#4fa04a', '#2f7a4a', '#a8d65a'); p.rect(27, 24, 4, 10, '#7a4326').rect(27, 24, 1, 10, '#b87333'); leaves(p, 28, 15, 11, 12, '#e8862e', '#b0481f', '#ffc04a'); p.rect(11, 34, 4, 11, '#7a4326').rect(11, 34, 1, 11, '#b87333'); leaves(p, 12, 26, 10, 11, '#4fa04a', '#2f7a4a', '#a8d65a');
    flowers(p, 16, 44, 9); p.rect(3, 44, 6, 1, '#6db24a').dots([[34, 31], [21, 42], [36, 45]], '#ffb03c');
  },
  alley: p => {
    p.rect(4, 6, 52, 34, '#b0604e').tex('#b0604e', 'brick').rect(3, 4, 54, 3, '#8a8198').rect(3, 4, 54, 1, '#b4abc2'); win(p, 10, 11, 9, 9); win(p, 41, 11, 9, 9, '#6d7fb0'); flowers(p, 9, 22, 12);
    p.rect(25, 18, 11, 22, '#5a3020').rect(26, 19, 9, 21, '#3f7a6e').rect(26, 19, 2, 21, '#5fa08e').rect(33, 30, 1, 2, '#ffd23c').rect(23, 16, 15, 2, '#8a8198'); p.ell(39, 15, 2, 2, '#ffe9a0').set(39, 12, '#4a3a4a');
    p.rect(1, 40, 58, 5, '#9087a0').rect(1, 40, 58, 1, '#b4abc2'); for (let x = 6; x < 58; x += 8) p.rect(x, 41, 1, 4, '#6d6580');
    p.rect(8, 28, 12, 15, '#8fa0b4').rect(8, 28, 3, 15, '#c3d0da').rect(17, 28, 3, 15, '#66738a').rect(10, 32, 8, 1, '#66738a').rect(10, 37, 8, 1, '#66738a').rect(6, 25, 16, 3, '#a5b3c2').rect(12, 23, 4, 2, '#8492a6'); crate(p, 40, 31, 14, 13); crate(p, 44, 24, 9, 8);
  },
  cellar: p => {
    p.ell(30, 28, 27, 25, '#7f7892', '#575068', '#a9a1b8').rect(3, 30, 54, 15, '#7f7892').rect(44, 30, 13, 15, '#575068');
    for (let y = 5; y < 46; y += 6) for (let x = (y % 4) * 3; x < 60; x += 11) if (p.get(x, y) && p.get(x + 6, y)) p.rect(x, y, 8, 1, '#5a5370').rect(x, y, 1, 5, '#5a5370').rect(x + 1, y + 1, 5, 1, '#aaa2ba');
    p.ell(30, 29, 17, 18, '#4a3f5e').rect(13, 29, 35, 16, '#4a3f5e').ell(30, 30, 14, 15, '#1a1028').rect(16, 30, 29, 15, '#1a1028').rect(19, 39, 23, 2, '#3a2f50').rect(17, 42, 27, 3, '#574a70');
    p.rect(24, 27, 4, 3, '#ffd23c').rect(33, 27, 4, 3, '#ffd23c').rect(26, 27, 1, 3, INK).rect(35, 27, 1, 3, INK);
    for (const x of [9, 50]) p.rect(x, 26, 2, 7, '#8a4f2a').ell(x + .5, 23, 2.5, 3, '#ff8f3c').ell(x + .5, 24, 1.4, 1.8, '#ffe08a'); leaves(p, 12, 9, 8, 4, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 5, 41, 5, 4, '#4f9a4a', '#2f6a4a', '#93c94f'); leaves(p, 47, 10, 6, 4, '#4f9a4a', '#2f6a4a', '#93c94f'); p.line([[8, 11], [6, 19]], '#4f9a4a').line([[51, 12], [53, 18]], '#4f9a4a');
  },
  harbour: p => {
    p.rect(0, 30, 60, 15, '#2f86c4'); for (let i = 0; i < 16; i++) p.rect(i * 17 % 56, 32 + i * 5 % 13, 4 + i % 3, 1, i % 3 ? '#5fb4dc' : '#c3ecf6');
    p.rect(41, 27, 19, 3, '#dc9a4e').rect(41, 30, 19, 2, '#8a4f2a').rect(44, 32, 3, 12, '#7a4326').rect(55, 32, 3, 12, '#7a4326'); barrel(p, 49, 17);
    p.rect(22, 2, 2, 26, '#8a4f2a').poly([[25, 4], [40, 23], [25, 23]], '#fff6e4').line([[27, 12], [32, 12]], '#e6cfae').line([[27, 17], [36, 17]], '#e6cfae').poly([[20, 7], [8, 23], [20, 23]], '#ffc04a').line([[17, 13], [19, 13]], '#d9902e').rect(23, 0, 6, 3, '#d9483b');
    p.poly([[4, 26], [44, 26], [38, 37], [11, 37]], '#c94a3b').rect(4, 25, 41, 2, '#fff6e4').line([[8, 31], [41, 31]], '#8f2f36').rect(8, 36, 34, 1, '#c3ecf6'); for (const x of [16, 24, 32]) p.ell(x, 29, 1.6, 1.6, '#ffe08a');
  },
};
const placeSprite = id => catCache['l' + id] ??= make(60, 47, PLACE_ART[id]);

/* ---------- Balou with his paper wings, facing right. f: 0 wings up, 1 halfway, 2 down ---------- */
const flySprite = (f, eyes = 'open') => catCache[['fly', f, eyes, Object.values(WORN)]] ??= make(56, 48, p => {
  const k = dressed('balou'), m = FUR.balou, foot = k.boot || m[2], X = 38, Y = 22;
  const wing = (dx, c) => {   // folded paper feathers on a little wooden strut
    const y = [5, 19, 38][f], d = tone(c, -1), n = f === 2 ? 1 : -1, tip = [[4, 0], [9, -2 * n], [14, -3 * n], [20, -2 * n]];
    tip.forEach(([x, q], i) => p.poly([[15 + dx + i * 3, 26], [x + dx, y - q * n], [x + dx + 6, y - q * n + n], [19 + dx + i * 3, 26]], i % 2 ? d : c).line([[15 + dx + i * 3, 25], [x + dx, y - q * n]], tone(c, -2)));
    p.line([[15 + dx, 26], [28 + dx, 26]], '#a5703a', 2);
  };
  wing(4, '#d9cdb8');
  tailOn(p, [[10, 30], [5, 28], [2, 22], [3, 17]], k, 4);
  p.line([[12, 34], [6, 38]], m[1], 4).line([[30, 35], [37, 39]], m[1], 4); p.ball(20, 30, 13, 7.5, m, .04).ball(12, 31, 6, 6, m, .03);
  p.line([[14, 35], [9, 39]], m[2], 4).line([[28, 36], [34, 40]], m[2], 4); toes(p, 7, 40, 3, foot); toes(p, 36, 41, 3, foot);
  dress(p, k, (x, y) => x > 9 && x < 33 && y > 20 && y < 37); if (k.wear === 'bandana') p.poly([[28, 27], [34, 34], [20, 30]], '#d8333f').dots([[27, 29], [30, 31]], '#fff'); if (k.wear === 'wings') wingOn(p, 20, 25, -1, .9);
  if (k.wear === 'mooncape') capeOn(p, [[27, 23], [28, 31], [3, 35], [4, 25]], [[10, 29], [18, 27]]);
  for (const s of [-1, 1]) p.poly([[X + s * 11, Y - 1], [X + s * 11, Y - 9], [X + s * 9, Y - 14], [X + s * 2, Y - 7]], s < 0 ? m[2] : m[1]).line([[X + s * 9, Y - 13], [X + s * 11, Y - 8]], s < 0 ? m[4] : m[2]).poly([[X + s * 9, Y - 5], [X + s * 9, Y - 10], [X + s * 5, Y - 7]], k.ear);
  p.rect(33, 32, 3, 1, k.tuft).rect(33, 33, 2, 1, k.tuft); p.ball(X, Y, 12, 9, m, .06).ball(X + 1, Y + 3, 9, 6, m, .02); if (k.collar) p.rect(30, 31, 11, 2, k.collar).rect(30, 31, 11, 1, tone(k.collar, 1));
  for (const x of [33, 43]) {
    if (eyes === 'open') p.ell(x, Y - 1, 3.6, 3.6, '#0b0810').ell(x, Y - 1, 2.8, 2.8, k.eye).rect(x - 2, Y - 3, 5, 1, tone(k.eye, -1)).rect(x, Y - 3, 2, 5, '#120c16').set(x - 1, Y - 2, '#fff');
    else if (eyes === 'happy') p.line([[x - 2, Y], [x, Y - 2], [x + 2, Y]], k.eye).line([[x - 2, Y + 1], [x, Y - 1], [x + 2, Y + 1]], tone(k.eye, -1));
    else p.line([[x - 2, Y - 3], [x + 2, Y + 1]], k.eye).line([[x + 2, Y - 3], [x - 2, Y + 1]], k.eye);
  }
  p.rect(38, Y + 3, 2, 1, '#6b5060').rect(37, Y + 5, 4, 1, k.mouth);
  if (k.hat === 'spacehelm') HATS.spacehelm(p, X, Y - 2, 15); else if (k.hat) hatOn(p, X, Y + 3, k.hat);
  wing(0, '#fff6e4');
}, LINES.balou, RIMS.balou);


/* ---------- things you find ---------- */
const fishShape = (p, x, y, a = '#3a94c9', d = '#256d9c', l = '#7cc6ea') => p.poly([[x + 6, y], [x + 11, y - 5], [x + 11, y + 5]], d).ell(x, y, 7.5, 4.5, a, d, l).rect(x - 5, y - 2, 2, 2, '#fff').set(x - 5, y - 1, INK);
const pots = (p, x, y, w, a, d) => p.rect(x, y, w, 3, a).poly([[x + 1, y + 3], [x + w - 2, y + 3], [x + w - 4, y + 12], [x + 3, y + 12]], d);
Px.prototype.leaf = function (...a) { return leaves(this, ...a); };
const WALLPAPER = {
  palace: p => p.rect(0, 0, 16, 16, '#8f1f3f').rect(0, 0, 16, 1, '#a62d50').poly([[8, 1], [13, 7], [8, 13], [3, 7]], '#f0b92c').poly([[8, 4], [10, 7], [8, 10], [6, 7]], '#8f1f3f').set(8, 7, '#ffe48a').set(0, 14, '#f0b92c').set(15, 14, '#f0b92c').set(8, 15, '#c9892a').set(0, 1, '#c9892a'),
  teal: p => p.rect(0, 0, 16, 16, '#4a93a0').rect(0, 0, 8, 16, '#468c99').rect(0, 0, 1, 16, '#3f818f').rect(8, 0, 1, 16, '#57a2ad').dots([[4, 4], [3, 5], [5, 5], [4, 6], [12, 12], [11, 13], [13, 13], [12, 14]], '#8ccbc8').dots([[4, 5], [12, 13]], '#ffe08a').dots([[4, 7], [12, 15], [5, 8], [12, 0]], '#3a7a80'),
  berry: p => p.rect(0, 0, 16, 16, '#b0436a').rect(0, 0, 8, 16, '#a83c63').dots([[4, 6], [12, 14], [5, 7], [13, 15]], '#6fae5a').rect(3, 2, 2, 4, '#d9708f').rect(2, 3, 4, 2, '#d9708f').rect(11, 10, 2, 4, '#d9708f').rect(10, 11, 4, 2, '#d9708f'),
  honey: p => p.rect(0, 0, 16, 16, '#dd9c30').rect(0, 0, 8, 16, '#eab14a').rect(8, 0, 1, 16, '#c4851f').rect(0, 0, 1, 16, '#f7cb70').poly([[4, 5], [6, 8], [4, 11], [2, 8]], '#f7cb70').dots([[12, 3], [12, 0], [11, 1], [13, 1]], '#f0b95a'),
  stars: p => p.rect(0, 0, 16, 16, '#2f4a92').rect(4, 2, 1, 5, '#ffd86b').rect(2, 4, 5, 1, '#ffd86b').set(12, 11, '#a9c0f2').set(9, 14, '#6f8bd0').set(13, 2, '#6f8bd0'),
  galaxy: p => p.rect(0, 0, 16, 16, '#2a1244').ell(5, 6, 4, 2.5, '#7a2f8f').ell(12, 12, 3, 2, '#b8407f').set(4, 5, '#ffb3e0').set(12, 3, '#fff').rect(9, 8, 1, 3, '#ffe28a').rect(8, 9, 3, 1, '#ffe28a').set(2, 13, '#fff').set(14, 7, '#c9a0ff'),
  forest: p => p.rect(0, 0, 16, 16, '#2f6b4f').poly([[4, 2], [8, 10], [0, 10]], '#3f8a62').rect(4, 10, 1, 3, '#7d5130').poly([[12, 6], [15, 13], [9, 13]], '#4a9d6e').rect(12, 13, 1, 2, '#7d5130'),
  aurora: p => { p.rect(0, 0, 16, 16, '#182a5c'); for (let x = 0; x < 16; x++) { const y = Math.round(5 + Math.sin(x / 16 * 6.283) * 2.5); p.rect(x, y, 1, 3, '#3fd0a4').rect(x, y + 3, 1, 2, '#2a8f96').set(x, y - 1, '#a6f5cf'); } p.set(3, 13, '#fff').set(11, 12, '#cfd9ff'); },
};
const ringArt = (p, a, d) => { p.ell(15, 9, 13, 7.5, a, d).ell(15, 8, 9, 4, '#000'); p.d.forEach((c, i) => { if (c === '#000') p.d[i] = null; }); return p; };
const shoesArt = (p, a, l, d) => { for (const x of [3, 16]) p.rect(x, 3, 8, 14, a).rect(x, 3, 8, 3, l).ell(x + 5, 19, 7, 4.5, a, d).rect(x - 1, 22, 13, 2, d); return p; };
const ART = {
  woodsword: [62, 34, p => { armStand(p); ARMS.woodsword(p, 17, 17); }],
  rod: [62, 34, p => { armStand(p); ARMS.rod(p, 17, 16); }],
  pan: [62, 34, p => { armStand(p); ARMS.pan(p, 17, 16); }],
  rapier: [62, 34, p => { armStand(p); ARMS.rapier(p, 17, 17); }],
  trident: [62, 34, p => { armStand(p); ARMS.trident(p, 17, 16); }],
  fang: [62, 34, p => { armStand(p); ARMS.fang(p, 17, 17); }],
  mat: [84, 26, p => { p.rect(4, 4, 76, 18, '#b98a56').rect(4, 20, 76, 2, '#936a3d').rect(8, 7, 68, 1, '#936a3d').rect(8, 18, 68, 1, '#936a3d'); for (let y = 5; y < 22; y += 3) p.rect(1, y, 3, 1, '#d9b283').rect(80, y, 3, 1, '#d9b283'); p.ell(42, 14, 5, 2.6, '#6b4425').dots([[36, 11], [37, 11], [40, 9], [41, 9], [44, 9], [45, 9], [48, 11], [49, 11]], '#6b4425'); }],
  shelf: [44, 62, p => { p.rect(6, 34, 34, 24, '#cf9d62').rect(34, 34, 6, 24, '#ad7d47').rect(6, 34, 34, 2, '#e8c08a').ell(20, 47, 7, 7, '#5a3a20').rect(10, 8, 26, 24, '#dcb27c').rect(31, 8, 5, 24, '#ba8a52').rect(10, 8, 26, 2, '#f0d3a4').rect(21, 8, 3, 12, '#efe2c6').rect(3, 30, 40, 4, '#c08c50').rect(14, 19, 11, 10, '#5a3a20').dots([[17, 23], [18, 23], [21, 23], [22, 23]], '#d2c838'); }],
  bridge: [66, 70, p => { for (const x of [4, 52]) { p.rect(x, 14, 9, 52, '#8a5a34').rect(x + 6, 14, 3, 52, '#6b4425').rect(x, 14, 3, 52, '#a5703a'); p.ell(x + 4.5, 12, 7, 3.5, '#5fb35a', '#3f8a42', '#9be08a'); } p.line([[12, 22], [33, 30], [53, 22]], '#e6cf9c', 1).line([[12, 38], [33, 46], [53, 38]], '#e6cf9c', 1); for (let i = 0; i < 9; i++) { const y = Math.round(Math.sin((i + .5) / 9 * Math.PI) * 8); p.rect(13 + i * 4.5, 37 + y, 4, 4, i % 2 ? '#c9965c' : '#dcb27c').rect(14 + i * 4.5, 22 + y, 1, 16, '#c9ae78'); } p.ell(32, 65, 32, 4, '#5fb35a', '#3f8a42'); }],
  lifetree: [66, 84, p => { p.line([[33, 70], [32, 50], [35, 36]], '#8a5a34', 7).line([[33, 52], [18, 38]], '#8a5a34', 4).line([[34, 48], [50, 36]], '#8a5a34', 4).leaf(17, 30, 15, 12, '#3fb39a', '#2a8a7a', '#8fe8cf').leaf(49, 30, 15, 12, '#3fb39a', '#2a8a7a', '#8fe8cf').leaf(33, 17, 19, 14, '#4fc9ab', '#2f9b86', '#a8f5dd'); for (const [x, y, c] of [[14, 30, '#ffc93c'], [24, 38, '#ff8fa3'], [28, 14, '#ff8fa3'], [40, 20, '#ffc93c'], [48, 34, '#ff8fa3'], [56, 27, '#ffc93c'], [34, 28, '#b48cff']]) p.ell(x, y, 2.6, 2.6, c).set(x - 1, y - 1, '#fff'); pots(p, 18, 69, 30, '#e6a800', '#b07a10'); }],
  moonboots: [30, 26, p => shoesArt(p, '#e8e6f5', '#ffe28a', '#8f8ac4').dots([[7, 10], [8, 9], [21, 10], [22, 9], [7, 12], [21, 12]], '#4a4fa0')],
  oval: [112, 32, p => p.ell(56, 16, 54, 14.5, '#a83246', '#8c2438').ell(56, 16, 48, 12, '#f3b8a5').ell(56, 16, 46, 11, '#c4475a').ell(56, 16, 30, 6.5, '#d9667a')],
  fishrug: [116, 34, p => p.poly([[80, 17], [112, 2], [106, 17], [112, 32]], '#256d9c').ell(48, 17, 45, 14.5, '#3a94c9', '#256d9c', '#7cc6ea').line([[32, 5], [36, 17], [32, 29]], '#a5dcf4', 2).line([[52, 4], [57, 17], [52, 30]], '#a5dcf4', 2).ell(17, 13, 4, 3, '#fff').rect(16, 12, 2, 3, INK)],
  paw: [112, 34, p => p.ell(56, 17, 54, 15, '#eadcf2', '#cdb7da').ell(56, 22, 15, 7, '#8e58ad').ell(37, 14, 6, 4, '#8e58ad').ell(49, 9, 6, 4, '#8e58ad').ell(63, 9, 6, 4, '#8e58ad').ell(75, 14, 6, 4, '#8e58ad')],
  moon: [112, 34, p => p.ell(56, 17, 54, 15, '#27306e', '#1b2252').ell(50, 17, 26, 11, '#ffe28a', '#eebf4e').ell(60, 14, 22, 9, '#27306e').dots([[14, 16], [22, 22], [80, 10], [88, 20], [96, 14], [74, 24]], '#fff').rect(85, 12, 1, 5, '#ffe28a').rect(83, 14, 5, 1, '#ffe28a')],
  rainbow: [112, 32, p => { ['#d62828', '#f39a3c', '#ffd23c', '#4aa85a', '#3a7fd0', '#8f45cf'].forEach((c, i) => p.ell(56, 16, 54 - i * 8, 14.5 - i * 2.2, c)); p.ell(56, 16, 7, 2, '#fff'); }],
  sunrug: [116, 34, p => { p.ell(58, 17, 55, 15, '#f28a2e', '#c9641a'); for (let i = 0; i < 12; i++) p.line([[58, 17], [58 + Math.cos(i * .524) * 48, 17 + Math.sin(i * .524) * 12.5]], '#ffd23c', 2); p.ell(58, 17, 24, 8, '#ffe48a', '#ffc93c').rect(50, 14, 3, 3, INK).rect(63, 14, 3, 3, INK).line([[52, 20], [58, 22], [64, 20]], INK); }],
  ship: [80, 62, p => p.poly([[3, 34], [76, 34], [64, 56], [16, 56]], '#8a5a34').rect(3, 34, 74, 4, '#c98a55').rect(12, 44, 54, 2, '#6b4425').rect(24, 48, 5, 5, '#ffc93c').rect(38, 48, 5, 5, '#ffc93c').rect(52, 48, 5, 5, '#ffc93c').rect(39, 3, 3, 32, '#6b4425').poly([[20, 8], [61, 8], [66, 29], [15, 29]], '#fff1dc').ell(40, 18, 5, 4, INK).rect(33, 11, 3, 3, INK).rect(38, 9, 4, 3, INK).rect(44, 11, 3, 3, INK).rect(42, 1, 12, 5, '#d62828').rect(20, 56, 40, 4, '#6b4425')],
  cushion: [66, 26, p => p.ell(33, 15, 31, 10, '#8656a8', '#5f3a7d', '#a878c8').ell(33, 11, 22, 5, '#b58ad2')],
  box: [70, 34, p => p.poly([[7, 8], [1, 16], [5, 18], [9, 12]], '#dcae78').poly([[62, 8], [68, 16], [64, 18], [60, 12]], '#dcae78').rect(7, 8, 56, 24, '#c99459').rect(9, 5, 52, 5, '#80552b').rect(7, 28, 56, 4, '#ab793f').ell(46, 23, 4, 3, '#80552b').rect(41, 17, 2, 3, '#80552b').rect(45, 16, 2, 3, '#80552b').rect(49, 17, 2, 3, '#80552b')],
  basket: [70, 32, p => { p.poly([[2, 9], [67, 9], [60, 30], [9, 30]], '#b5793d'); for (let y = 12; y < 30; y += 4) for (let x = 5 + y % 8; x < 64; x += 8) p.rect(x, y, 4, 2, '#8b5626').rect(x, y - 1, 4, 1, '#d69a58'); p.ell(35, 9, 33, 6, '#d69a58', '#b5793d').ell(35, 9, 28, 4, '#d84f52', '#a8323f').tex('#d69a58', 'weave').tex('#d84f52', 'knit'); for (let x = 14; x < 58; x += 9) p.rect(x, 8, 2, 2, '#fff3e2'); }],
  royal: [76, 50, p => p.rect(10, 6, 56, 28, '#c7304c').rect(10, 6, 56, 3, '#ffc93c').rect(30, 2, 16, 5, '#ffc93c').rect(36, 0, 4, 4, '#ff8f7a').dots([[20, 16], [30, 22], [40, 16], [50, 22], [58, 14], [16, 26]], '#ffc93c').ell(38, 36, 35, 9, '#e8506a', '#a3223c', '#ff8b9c').rect(3, 38, 70, 5, '#ffc93c').rect(3, 42, 70, 2, '#c98a10').rect(6, 44, 5, 5, '#c98a10').rect(65, 44, 5, 5, '#c98a10')],
  laundry: [72, 40, p => { p.ell(20, 9, 11, 6, '#e8eef2', '#b4c1cb').ell(50, 8, 12, 6, '#6fc3b0', '#4a9d8c').ell(36, 7, 10, 5, '#ec4f73', '#b82f52').poly([[2, 11], [69, 11], [61, 38], [10, 38]], '#3a3f4d').rect(1, 9, 70, 4, '#59606e'); for (let y = 17; y < 34; y += 7) for (let x = 10 + y % 2 * 3; x < 62; x += 6) p.rect(x, y, 2, 4, '#c9b8a0'); }],
  hammock: [72, 40, p => p.rect(3, 4, 4, 34, '#8a5a34').rect(65, 4, 4, 34, '#8a5a34').rect(0, 36, 11, 3, '#7d4a27').rect(61, 36, 11, 3, '#7d4a27').poly([[6, 10], [20, 20], [52, 20], [66, 10], [58, 29], [36, 34], [14, 29]], '#6fc3b0').line([[7, 10], [20, 20], [52, 20], [65, 10]], '#d8f5ec', 2).line([[18, 25], [36, 29], [54, 25]], '#4a9d8c', 2)],
  cloudbed: [78, 38, p => p.ell(16, 24, 14, 11, '#ffd9ef', '#f2a6d2', '#fff').ell(61, 24, 14, 11, '#ffd9ef', '#f2a6d2', '#fff').ell(38, 26, 26, 11, '#ffeaf6', '#f5b8da', '#fff').ell(30, 17, 12, 8, '#fff', '#ffeaf6').ell(48, 17, 12, 8, '#fff', '#ffeaf6').dots([[10, 18], [68, 18], [39, 12]], '#ff63b8')],
  oldcollar: [30, 24, p => ringArt(p, '#8a5a34', '#6b4425').rect(12, 16, 6, 5, '#b4c1cb')],
  bellcollar: [30, 24, p => ringArt(p, '#3aa04a', '#23752f').ell(15, 19, 3.5, 3.5, '#ffc93c').rect(14, 20, 2, 2, INK)],
  fishbone: [30, 24, p => ringArt(p, '#e8eef2', '#b4c1cb').line([[8, 19], [21, 19]], '#fff', 1).rect(10, 17, 1, 5, '#fff').rect(13, 17, 1, 5, '#fff').rect(16, 17, 1, 5, '#fff').ell(22, 19, 2.5, 2.5, '#fff')],
  starcollar: [30, 24, p => ringArt(p, '#3b4fc4', '#28378f').poly([[15, 13], [17, 17], [21, 17], [18, 19], [19, 22], [15, 20], [11, 22], [12, 19], [9, 17], [13, 17]], '#ffd23c')],
  heartcollar: [30, 24, p => ringArt(p, '#ffc93c', '#c98a10').ell(12, 18, 3, 3, '#d62828').ell(18, 18, 3, 3, '#d62828').poly([[9, 19], [21, 19], [15, 23]], '#d62828').set(11, 17, '#fff')],
  wizard: [36, 32, p => p.ell(18, 26, 16, 4, '#5a3a9c', '#3f2673').poly([[9, 25], [20, 2], [27, 25]], '#6d49b8').rect(10, 21, 17, 3, '#ffc93c').dots([[18, 12], [22, 17], [15, 18]], '#ffe28a').rect(20, 8, 1, 3, '#ffe28a').rect(19, 9, 3, 1, '#ffe28a')],
  cloudboots: [32, 28, p => { shoesArt(p, '#ffeaf6', '#fff', '#f2a6d2'); p.ell(5, 21, 4, 3, '#fff').ell(26, 21, 4, 3, '#fff').ell(15, 22, 3, 2.5, '#fff').dots([[7, 9], [20, 9]], '#ff63b8'); }],
  partyhat: [30, 34, p => { p.poly([[4, 30], [15, 5], [26, 30]], '#3aa6a0').line([[7, 25], [23, 25]], '#ffd23c', 2).line([[10, 18], [20, 18]], '#ff8fb5', 2).line([[12, 12], [18, 12]], '#ffd23c', 1).ell(15, 30, 11, 2, '#fff6e4').ell(15, 5, 4, 4, '#ffd23c', '#e0952a', '#fff3b0'); }],
  piratehat: [40, 28, p => { p.poly([[2, 22], [8, 11], [15, 4], [25, 4], [32, 11], [38, 22], [27, 18], [13, 18]], '#5a3550').line([[3, 21], [9, 11], [15, 5], [25, 5], [31, 11], [37, 21]], '#ffc93c', 1).line([[3, 22], [13, 18], [27, 18], [37, 22]], '#ffc93c', 1).ell(20, 11, 4, 3.4, '#fff6e4').rect(18, 14, 5, 2, '#fff6e4').rect(18, 11, 2, 2, '#3d1a20').rect(21, 11, 2, 2, '#3d1a20'); }],
  sweater: [38, 32, p => { p.poly([[2, 12], [10, 4], [28, 4], [36, 12], [31, 19], [28, 16], [28, 29], [10, 29], [10, 16], [7, 19]], '#c22f3d').rect(10, 27, 19, 3, '#8f2030').rect(14, 3, 11, 3, '#8f2030').rect(16, 3, 7, 1, '#5a1420').rect(10, 9, 19, 1, '#fff6e4').rect(10, 20, 19, 1, '#fff6e4'); for (let x = 10; x < 28; x += 3) p.set(x, 8, '#fff6e4').set(x + 1, 10, '#fff6e4').set(x, 19, '#fff6e4').set(x + 1, 21, '#fff6e4').rect(x, 24, 2, 1, '#3f9a55'); p.poly([[19, 11], [23, 18], [15, 18]], '#3f9a55').set(19, 11, '#ffd23c').rect(19, 18, 1, 1, '#ffd23c'); }],
  raincoat: [38, 34, p => { p.poly([[2, 16], [10, 7], [28, 7], [36, 16], [31, 22], [28, 19], [30, 32], [8, 32], [10, 19], [7, 22]], '#ffce34').ell(19, 7, 8, 5.5, '#ffce34', '#d99a1c', '#fff3b0').ell(19, 8, 5, 3.5, '#a8741a').rect(19, 12, 1, 20, '#d99a1c').rect(8, 30, 23, 2, '#e0a522'); for (const y of [15, 20, 25]) p.rect(21, y, 2, 2, '#3b5b8f'); p.rect(11, 24, 6, 1, '#d99a1c').rect(24, 24, 5, 1, '#d99a1c'); }],
  armour: [38, 34, p => { p.ell(7, 11, 6, 5, '#b9c6d8', '#7f8da6', '#eef4fb').ell(31, 11, 6, 5, '#b9c6d8', '#7f8da6', '#eef4fb').poly([[8, 6], [30, 6], [30, 20], [19, 32], [8, 20]], '#b9c6d8').line([[9, 7], [9, 20], [18, 30]], '#eef4fb', 1).line([[29, 7], [29, 20], [20, 30]], '#7f8da6', 2).line([[19, 7], [19, 30]], '#8d9bb3', 1).rect(12, 4, 14, 3, '#ffc93c').ell(19, 16, 4.5, 3.8, '#ffc93c', '#d39a22', '#fff0a0').rect(14, 10, 3, 3, '#ffc93c').rect(18, 9, 3, 3, '#ffc93c').rect(22, 10, 3, 3, '#ffc93c'); }],
  wings: [44, 34, p => { wingOn(p, 20, 22, -1, 1.15); wingOn(p, 24, 22, 1, 1.15); p.ell(22, 22, 3, 4, '#ffc93c', '#d39a22', '#fff0a0').dots([[4, 27], [40, 27], [22, 4]], '#ffc93c').dots([[10, 30], [34, 30]], '#ff9fd2'); }],
  bandana: [34, 22, p => p.poly([[2, 4], [31, 4], [17, 20]], '#d62828').rect(2, 3, 30, 3, '#a81c1c').dots([[10, 9], [17, 8], [24, 9], [14, 13], [20, 13], [17, 17]], '#fff')],
  strawhat: [38, 20, p => p.ell(19, 14, 17, 4, '#e8c15a', '#c4952f').ell(19, 9, 9, 7, '#f2d27a').rect(10, 10, 19, 3, '#c93a4c')],
  mooncape: [34, 32, p => p.poly([[11, 2], [22, 2], [32, 29], [1, 29]], '#3b3f8f').rect(11, 1, 12, 3, '#ffe28a').ell(17, 17, 5, 5, '#ffe28a').ell(19, 15, 4, 4, '#3b3f8f').dots([[9, 23], [25, 24], [14, 9], [26, 18]], '#fff')],
  crown: [34, 26, p => p.poly([[3, 22], [1, 5], [9, 12], [17, 2], [25, 12], [32, 5], [30, 22]], '#ffc93c').rect(3, 18, 28, 5, '#d39a22').rect(15, 13, 4, 4, '#d62828').rect(7, 19, 3, 3, '#5ad1f0').rect(24, 19, 3, 3, '#5ad1f0')],
  halo: [36, 26, p => { p.ell(18, 13, 15, 7, '#ffd9ef', '#ff9fd2').ell(18, 13, 10, 3.5, '#ff63b8'); for (let y = 11; y < 16; y++) for (let x = 11; x < 26; x++) p.set(x, y, null); p.dots([[4, 4], [31, 3], [33, 21]], '#fff'); }],
  socks: [30, 26, p => shoesArt(p, '#d84f6a', '#fff', '#a83050')],
  rainboots: [30, 26, p => shoesArt(p, '#ffd23c', '#fff1a8', '#c98a10')],
  booties: [30, 26, p => shoesArt(p, '#9c6235', '#d9a566', '#6b4020')],
  thunder: [30, 26, p => shoesArt(p, '#5ad1f0', '#fff6b8', '#2c86b8').line([[8, 8], [6, 13], [9, 13], [7, 18]], '#ffd23c', 1).line([[21, 8], [19, 13], [22, 13], [20, 18]], '#ffd23c', 1)],
  post: [36, 60, p => { p.ell(18, 55, 16, 4, '#8f64a6', '#6d4a80').rect(13, 8, 10, 46, '#dcb27c').rect(20, 8, 3, 46, '#c1935a'); for (let y = 11; y < 53; y += 4) p.rect(13, y, 10, 1, '#b58850'); p.ell(18, 6, 14, 4, '#a878c8', '#8f64a6').rect(29, 8, 1, 10, '#fff').ell(29.5, 20, 3, 3, '#ffc93c'); }],
  tower: [54, 92, p => { p.ell(27, 86, 25, 4.5, '#e6a800', '#b07a10'); for (const [x, y] of [[9, 8], [37, 40]]) { p.rect(x, y, 8, 86 - y, '#dcb27c').rect(x + 6, y, 2, 86 - y, '#c1935a'); for (let j = y + 3; j < 84; j += 4) p.rect(x, j, 8, 1, '#b58850'); } p.rect(5, 60, 44, 22, '#f0b92c').rect(5, 60, 44, 3, '#ffe48a').ell(27, 72, 8, 8, '#6b4300').rect(4, 36, 46, 6, '#ffd24a').rect(2, 4, 30, 6, '#ffd24a').rect(46, 42, 1, 9, '#fff').ell(46.5, 53, 3, 3, '#ec4f73'); }],
  castle: [62, 96, p => { p.rect(7, 40, 48, 52, '#b9a7d6').rect(47, 40, 8, 52, '#9682ba'); for (let x = 7; x < 52; x += 10) p.rect(x, 34, 6, 7, '#b9a7d6'); p.rect(3, 24, 14, 68, '#cfc0e6').rect(45, 24, 14, 68, '#cfc0e6').rect(55, 24, 4, 68, '#a996cb').poly([[1, 25], [10, 6], [19, 25]], '#e4574c').poly([[43, 25], [52, 6], [61, 25]], '#e4574c').rect(10, 2, 1, 6, INK).rect(11, 2, 6, 3, '#ffc93c').rect(52, 2, 1, 6, INK).rect(53, 2, 6, 3, '#ffc93c').ell(31, 80, 9, 12, '#3c2b57').rect(22, 80, 18, 12, '#3c2b57').rect(8, 36, 4, 7, '#3c2b57').rect(50, 36, 4, 7, '#3c2b57').ell(31, 54, 4, 4, '#ffd86b'); }],
  grass: [30, 34, p => { for (const [x, a, c] of [[8, -4, '#58a846'], [12, -2, '#86c95e'], [15, 0, '#58a846'], [18, 2, '#86c95e'], [22, 4, '#58a846']]) p.line([[x, 22], [x + a, 4 + Math.abs(a)]], c, 2); pots(p, 4, 20, 22, '#fff', '#ddd6cc'); p.rect(7, 26, 16, 2, '#e4574c'); }],
  cactus: [32, 44, p => { p.ell(16, 18, 7, 16, '#4a9d4e', '#2f7d45', '#8fd06a').line([[9, 20], [4, 20], [4, 13]], '#4a9d4e', 4).line([[23, 16], [27, 16], [27, 9]], '#4a9d4e', 4).ell(16, 3, 3, 2, '#ff8fa3').dots([[13, 10], [18, 13], [14, 18], [19, 22], [13, 26]], '#fff'); pots(p, 5, 30, 22, '#ea7a55', '#d6603f'); }],
  bonsai: [60, 56, p => p.line([[30, 44], [24, 34], [34, 26], [26, 16]], '#6b4425', 5).line([[33, 27], [44, 22]], '#6b4425', 3).leaf(23, 12, 16, 8, '#3f9250', '#2a6c42', '#7cc863').leaf(46, 20, 12, 6, '#3f9250', '#2a6c42', '#7cc863').leaf(12, 26, 10, 5, '#3f9250', '#2a6c42', '#7cc863').line([[22, 34], [13, 29]], '#6b4425', 2).rect(10, 44, 40, 8, '#2f5fa5').rect(8, 42, 44, 4, '#5a86c4').rect(13, 52, 5, 2, '#2f5fa5').rect(42, 52, 5, 2, '#2f5fa5')],
  palm: [46, 74, p => { p.line([[23, 60], [22, 40], [24, 26]], '#8a5a34', 4); for (const q of [[2, 34], [44, 34], [5, 18], [41, 18], [14, 5], [32, 5]]) p.line([[23, 26], [(23 + q[0]) / 2, Math.min(24, q[1]) - 2], q], '#3f9250', 5).line([[23, 25], [(23 + q[0]) / 2, Math.min(24, q[1]) - 3], q], '#6dbd5d', 1); pots(p, 10, 58, 26, '#ea7a55', '#d6603f'); }],
  cherry: [52, 76, p => { p.line([[26, 62], [25, 48], [28, 36]], '#7d5130', 4).line([[26, 46], [16, 34]], '#7d5130', 3).leaf(16, 26, 13, 11, '#f7a8c4', '#e07fa5', '#ffd3e2').leaf(36, 26, 13, 11, '#f7a8c4', '#e07fa5', '#ffd3e2').leaf(26, 15, 15, 12, '#f7a8c4', '#e88cb0', '#ffd3e2').dots([[14, 24], [22, 12], [32, 18], [38, 28], [26, 26], [18, 32]], '#fff'); pots(p, 13, 61, 26, '#5a86c4', '#3f679f'); }],
  picture: [48, 38, p => { p.rect(1, 1, 46, 36, '#f7c64c').rect(1, 34, 46, 3, '#d39a22').rect(5, 5, 38, 28, '#dff2f7'); fishShape(p, 22, 19); p.dots([[11, 11], [13, 9], [36, 27]], '#3a94c9'); }],
  clock: [36, 50, p => { p.poly([[5, 12], [6, 1], [14, 7]], '#2d2933').poly([[30, 12], [29, 1], [21, 7]], '#2d2933').ell(17.5, 19, 15, 15, '#2d2933').ell(17.5, 19, 11, 11, '#fff6e4').rect(17, 11, 2, 9, INK).rect(17, 19, 7, 2, INK).dots([[17, 9], [17, 28], [8, 19], [27, 19]], '#c93a4c').line([[18, 34], [16, 41], [22, 47]], '#2d2933', 3); }],
  moonlamp: [40, 48, p => { p.rect(19, 0, 1, 10, '#59606e').ell(20, 27, 17, 17, '#ffe9a8', '#f0c95a', '#fffbe6'); p.ell(14, 23, 4, 3, '#f0c95a').ell(26, 32, 5, 4, '#f0c95a').ell(25, 19, 2, 2, '#f0c95a').rect(12, 29, 2, 1, INK).rect(18, 29, 2, 1, INK).rect(15, 32, 2, 1, INK); }],
  golden: [48, 52, p => { p.rect(1, 1, 46, 50, '#ffd95a').rect(1, 47, 46, 4, '#c98a10').rect(4, 4, 40, 42, '#b36b00').rect(6, 6, 36, 38, '#5a2a63'); catHead(p, 24, 28, { a: '#ffd24a', d: '#d39a22', l: '#ffeea0', w: '#fff3c0', eye: '#fff', collar: '#fff' }, 'happy'); p.dots([[9, 9], [38, 10], [10, 38]], '#fff'); }],
  lights: [48, 24, p => { p.line([[1, 3], [12, 9], [24, 11], [36, 9], [46, 3]], '#1b3138', 1); [[7, 9, '#ffd257'], [18, 14, '#ff8f7a'], [30, 14, '#9be0ef'], [41, 9, '#ffd257']].forEach(([x, y, c]) => p.ell(x, y + 1, 2.6, 3.6, c)); }],
  // A plush ferret: long, floppy, with a mask and a stitched seam. It is the toy he starts with.
  ferret: [48, 26, p => {
  const B = '#c99a63', D = '#6b442c', L = '#fff0d2';
  p.line([[12, 19], [6, 18], [3, 13], [5, 8]], D, 5).line([[12, 18], [7, 17], [4, 13]], '#8a5c3c', 1);
  p.ell(18, 17, 10, 6, B, '#a3743f', '#e8c28c').ell(27, 16, 8, 5.5, B, '#a3743f', '#e8c28c').ell(22, 20, 10, 2.4, L);
  for (const x of [13, 18, 29, 33]) p.rect(x, 20, 4, 4, D).rect(x, 20, 4, 1, '#8a5c3c');
  for (const x of [14, 18, 22, 26]) p.rect(x, 13, 2, 1, '#8a5c2f');
  p.ell(33, 6, 2.6, 2.6, B, '#a3743f').ell(41, 6, 2.6, 2.6, B, '#a3743f').ell(33, 6, 1.2, 1.2, '#f0a3a0').ell(41, 6, 1.2, 1.2, '#f0a3a0');
  p.ell(37, 11, 7.5, 6.5, L, '#e0c79c', '#fffaf0').ell(34, 10.5, 2.8, 2.4, D).ell(40.5, 10.5, 2.8, 2.4, D).rect(33, 7, 8, 1, B).rect(34, 6, 6, 1, B);
  p.rect(33, 10, 2, 2, '#120c16').rect(40, 10, 2, 2, '#120c16').set(33, 10, '#fff').set(40, 10, '#fff').rect(36, 13, 3, 2, '#e07a84').rect(37, 15, 1, 1, D);
  p.rect(30, 17, 5, 3, '#4fa0b0').rect(30, 17, 5, 1, '#8ccbd0');
}],
  dragonfly: [34, 26, p => p.ell(8, 9, 7, 5, '#bfe0f5', '#f3b6d6', '#e3f3fc').ell(25, 9, 7, 5, '#bfe0f5', '#f3b6d6', '#e3f3fc').dots([[5, 7], [9, 10], [7, 11], [24, 7], [28, 10], [26, 12]], '#a5785a').line([[14, 16], [11, 19]], '#5a3a2a').line([[19, 16], [22, 19]], '#5a3a2a').ell(16.5, 13, 3, 9, '#2fa3b8', '#1f7389', '#6fd3e0').rect(14, 4, 2, 2, INK).rect(18, 4, 2, 2, INK).rect(14, 13, 5, 1, '#1f7389').rect(14, 16, 5, 1, '#1f7389')],
  feather: [18, 34, p => p.ell(9, 13, 6, 12, '#9b59c4', '#7a3fa3', '#c795e4').rect(9, 3, 1, 25, '#f0dcfa').ell(9, 30, 2.5, 2.5, '#ffc93c')],
  yarn: [22, 22, p => p.ell(11, 11, 9, 9, '#ec4f73', '#b82f52', '#ff8ba3').line([[4, 9], [11, 5], [18, 9]], '#ffb3c3').line([[4, 14], [12, 9], [19, 13]], '#ffb3c3').line([[8, 18], [14, 13], [18, 16]], '#ffb3c3')],
  mouse: [28, 18, p => p.line([[20, 13], [25, 10], [26, 5]], '#e58a8a', 1).ell(12, 11, 10, 5.5, '#a9b4bf', '#7a8794', '#cbd5dc').ell(9, 5, 3, 3, '#e58a8a').rect(5, 9, 2, 2, INK).rect(1, 11, 2, 2, '#e58a8a')],
  butterfly: [26, 22, p => p.ell(7, 7, 6, 5.5, '#3fc1b0', '#1f8d80', '#a0efe2').ell(19, 7, 6, 5.5, '#3fc1b0', '#1f8d80', '#a0efe2').ell(8, 16, 4.5, 4, '#ffc93c').ell(18, 16, 4.5, 4, '#ffc93c').rect(12, 4, 2, 15, INK)],
  ufo: [30, 20, p => p.ell(15, 8, 7, 6.5, '#a6f0e4', '#5cc4b8', '#fff').ell(15, 13, 13.5, 4.5, '#a37ad6', '#6d46a3', '#cdb1ee').rect(5, 13, 2, 2, '#ffe066').rect(14, 14, 2, 2, '#ffe066').rect(23, 13, 2, 2, '#ffe066')],
  star: [28, 26, p => p.poly([[14, 1], [17, 9], [26, 9], [19, 15], [22, 24], [14, 18], [6, 24], [9, 15], [2, 9], [11, 9]], '#ffd23c').poly([[14, 6], [16, 11], [14, 13], [12, 11]], '#fff6b8')],
  kibble: [28, 16, p => { for (const [x, y] of [[7, 11], [13, 12], [20, 11], [10, 7], [17, 7], [14, 4]]) p.ell(x, y, 3, 2.6, '#a8623a', '#7d4425', '#cf8a5c'); }],
  sardine: [28, 16, p => fishShape(p, 12, 8, '#a9c3d3', '#6f8fa5', '#e2f0f7')],
  tuna: [28, 16, p => p.ell(14, 9, 12, 6, '#ee8f86', '#cc6a66', '#ffc0b5').line([[6, 9], [11, 6], [15, 9], [20, 6]], '#ffd9d0')],
  chicken: [30, 20, p => p.rect(20, 5, 7, 3, '#fff1dc').ell(27, 4, 2, 2, '#fff1dc').ell(27, 8, 2, 2, '#fff1dc').ell(12, 11, 11, 7.5, '#dc9440', '#a8622a', '#f8c47c')],
  shrimp: [30, 20, p => { p.ell(15, 15, 13.5, 3.5, '#fff', '#c9d3dc'); for (const x of [8, 15, 22]) p.line([[x - 3, 12], [x - 3, 7], [x, 4], [x + 3, 6]], '#ff8a5c', 3).set(x + 3, 5, INK).set(x - 2, 9, '#ffd0b8'); }],
  stardust: [32, 24, p => { p.ell(16, 19, 15, 4, '#fff', '#e3cfe6'); fishShape(p, 15, 11, '#ff8fcb', '#c65aa6', '#ffd6ee'); p.rect(4, 3, 1, 5, '#ffe28a').rect(2, 5, 5, 1, '#ffe28a').rect(27, 2, 1, 5, '#b48cff').rect(25, 4, 5, 1, '#b48cff').dots([[14, 2], [20, 5], [9, 16], [23, 17]], '#ffe28a'); }],
  cake: [30, 26, p => { p.rect(3, 12, 24, 12, '#ffc93c').rect(3, 20, 24, 4, '#d39a22').rect(3, 10, 24, 4, '#fff6dc').rect(6, 14, 2, 2, '#fff6dc').rect(14, 14, 2, 3, '#fff6dc').rect(22, 14, 2, 2, '#fff6dc'); fishShape(p, 13, 6, '#ffb52e', '#d3801a', '#ffe79a'); }],
};
// The material of each thing: which colour is wood, wool, cloth or brick.
const CLOTH = {
  mat: [['#b98a56','weave',.8]],
  shelf: [['#cf9d62','plank',.6],['#dcb27c','plank',.6],['#c08c50','plank']],
  bridge: [['#8a5a34','trunk'],['#5fb35a','speck']],
  lifetree: [['#8a5a34','trunk']],
  cherry: [['#7d5130','trunk']],
  bonsai: [['#6b4425','trunk']],
  palm: [['#8a5a34','trunk']],
  oval: [['#c4475a','knit'],['#d9667a','knit'],['#a83246','knit']],
  fishrug: [['#3a94c9','knit',.8],['#256d9c','knit',.8]],
  paw: [['#eadcf2','knit',.7],['#8e58ad','knit',.8]],
  moon: [['#27306e','knit',.8],['#ffe28a','knit',.6]],
  rainbow: [['#d62828','knit',.8],['#f39a3c','knit',.8],['#ffd23c','knit',.8],['#4aa85a','knit',.8],['#3a7fd0','knit',.8],['#8f45cf','knit',.8]],
  sunrug: [['#f28a2e','knit',.8]],
  ship: [['#8a5a34','plank'],['#fff1dc','fold',.6]],
  cushion: [['#8656a8','knit',.6],['#b58ad2','knit',.5]],
  box: [['#c99459','plank',.35]],
  royal: [['#c7304c','fold',.6]],
  hammock: [['#8a5a34','trunk'],['#6fc3b0','weave',.6]],
  post: [['#dcb27c','trunk',.6],['#a878c8','speck'],['#8f64a6','speck']],
  tower: [['#dcb27c','trunk',.6],['#f0b92c','speck',.8],['#ffd24a','speck',.6]],
  castle: [['#b9a7d6','brick'],['#cfc0e6','brick',.8],['#9682ba','brick'],['#a996cb','brick',.8],['#e4574c','weave',.8]],
  strawhat: [['#e8c15a','weave',.7],['#f2d27a','weave',.7]],
  wizard: [['#6d49b8','fold',.6]],
  mooncape: [['#3b3f8f','fold',.6]],
  sweater: [['#c22f3d','knit',.6]],
  raincoat: [['#ffce34','fold',.35]],
  picture: [['#f7c64c','plank',.6]],
  booties: [['#9c6235','speck',.6]],
  socks: [['#d84f6a','knit',.7]],
};
// The dragonfly is only for playing: it hangs on the stick as long as he has no other toy.
const stickToy = id => itemSprite(id === 'ferret' ? 'dragonfly' : id);
function itemSprite(id) { return catCache['i' + id] ??= WALLPAPER[id] ? make(16, 16, WALLPAPER[id], null) : make(ART[id][0], ART[id][1], p => { ART[id][2](p); for (const t of CLOTH[id] || []) p.tex(...t); }); }

// An item as a jigsaw: a dark outline in which the first n pieces have been filled in.
const GRID = { 1: [1, 1], 3: [3, 1], 5: [5, 1], 8: [4, 2], 12: [4, 3], 20: [5, 4] };
function pieceSprite(id, n) {
  const total = RARITY[ITEM[id].r].pieces; return catCache['j' + id + n] ??= (() => {
    let src = itemSprite(id); if (WALLPAPER[id]) { const c = document.createElement('canvas'); c.width = 48; c.height = 32; const g = c.getContext('2d'); for (let i = 0; i < 6; i++) g.drawImage(src, i % 3 * 16, i > 2 ? 16 : 0); src = c; }
    const c = document.createElement('canvas'), w = c.width = src.width, h = c.height = src.height, g = c.getContext('2d'), [cols, rows] = GRID[total], step = { 1: 1, 3: 2, 5: 2, 8: 3, 12: 5, 20: 7 }[total];
    g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, w, h), open = new Set(Array.from({ length: n }, (_, i) => (i * step + 1) % total)), at = (x, y) => Math.min(rows - 1, Math.floor(y * rows / h)) * cols + Math.min(cols - 1, Math.floor(x * cols / w));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d.data[i + 3]) continue; const k = at(x, y), edge = x && at(x - 1, y) !== k || y && at(x, y - 1) !== k; if (!open.has(k)) d.data.set(edge ? [139, 127, 142, 255] : [84, 70, 88, 255], i); else if (edge && n < total) d.data.set([255, 246, 228, 255], i); }
    g.putImageData(d, 0, 0); return c;
  })();
}
// A single loose piece, in the colour of its rarity.
const piecePic = id => catCache['q' + ITEM[id].r] ??= make(22, 22, p => { const c = RARITY[ITEM[id].r].color; p.rect(3, 6, 13, 13, c).ell(9, 4, 2.5, 2.5, c).ell(18, 12, 2.5, 2.5, c).rect(4, 7, 11, 1, '#ffffff80'); p.d.forEach((v, i) => { const x = i % 22, y = Math.floor(i / 22); if ((x - 9) ** 2 + (y - 18) ** 2 < 5 || (x - 4) ** 2 + (y - 12) ** 2 < 5) p.d[i] = null; }); });

const coinArt = (c, d, l, paw) => make(16, 16, p => p.ell(8, 8, 6, 6, c, d, l).ell(8, 9.5, 2.5, 2, paw).dots([[5, 6], [7, 5], [9, 5], [11, 6]], paw));
const ICON = {
  fish: () => make(22, 14, p => fishShape(p, 9, 7)),
  coin: () => coinArt('#ffc93c', '#d39a22', '#fff1a8', '#a36a00'),
  food: () => make(24, 20, p => p.ell(8, 8, 3, 3, '#a8623a').ell(15, 8, 3, 3, '#a8623a').ell(12, 5, 3, 3, '#cf8a5c').poly([[3, 9], [20, 9], [22, 18], [1, 18]], '#e4574c').rect(9, 13, 6, 2, '#fff')),
  fun: () => itemSprite('dragonfly'),
  love: () => make(20, 18, p => p.ell(5.5, 6, 4.5, 4.5, '#ec4f73').ell(13.5, 6, 4.5, 4.5, '#ec4f73').poly([[1, 7], [18, 7], [10, 16], [9, 16]], '#ec4f73').rect(4, 4, 2, 2, '#ffc4d1')),
  lost: () => make(20, 18, p => p.ell(5.5, 6, 4.5, 4.5, '#8b7f8e').ell(13.5, 6, 4.5, 4.5, '#8b7f8e').poly([[1, 7], [18, 7], [10, 16], [9, 16]], '#8b7f8e')),
  rest: () => make(20, 20, p => { p.ell(9.5, 10, 8, 8, '#7d8fe8'); for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (((x - 13) / 7) ** 2 + ((y - 7.5) / 7) ** 2 < 1) p.set(x, y, null); }),
  energy: () => make(14, 16, p => p.poly([[8, 1], [2, 9], [6, 9], [5, 15], [12, 6], [8, 6]], '#ffc93c')),
  friend: () => make(18, 16, p => p.ell(9, 10, 6, 5, '#f7a8c4', '#d9789c').poly([[3, 8], [4, 2], [8, 6]], '#f7a8c4').poly([[15, 8], [14, 2], [10, 6]], '#f7a8c4').rect(6, 9, 2, 2, INK).rect(11, 9, 2, 2, INK)),
  crown: () => make(18, 14, p => p.poly([[1, 3], [5, 7], [9, 1], [13, 7], [17, 3], [15, 12], [3, 12]], '#ffc93c').rect(3, 10, 12, 2, '#d39a22')),
  storm: () => make(18, 16, p => p.ell(6, 6, 5, 4, '#a9bccb').ell(12, 6, 5, 4, '#c9d6e0').poly([[9, 8], [6, 12], [9, 12], [8, 15], [13, 10], [10, 10]], '#ffc93c')),
  copy: () => make(18, 18, p => p.rect(2, 2, 10, 12, '#ffb3dc').rect(6, 5, 10, 12, '#fff6e4').rect(7, 6, 8, 10, '#ffd9ef')),
  air: () => make(20, 14, p => p.poly([[9, 11], [1, 2], [8, 5]], '#fff').poly([[10, 11], [18, 2], [11, 5]], '#fff').ell(9.5, 10, 2, 2, '#ffd9ef')),
  care: () => make(22, 20, p => p.ell(11, 13, 6, 5, '#ec4f73', '#c23457').ell(4, 9, 2.4, 3, '#ec4f73').ell(8.5, 4.5, 2.4, 3, '#ec4f73').ell(14.5, 4.5, 2.4, 3, '#ec4f73').ell(19, 9, 2.4, 3, '#ec4f73').rect(8, 11, 2, 2, '#ffc4d1')),
  shop: () => make(22, 20, p => { p.rect(3, 8, 16, 11, '#fff1dc').rect(5, 11, 5, 8, '#8a5a34').rect(12, 11, 5, 4, '#6fc3e0'); for (let i = 0; i < 5; i++) p.rect(1 + i * 4, 2, 4, 6, i % 2 ? '#fff' : '#e4574c').rect(2 + i * 4, 8, 2, 1, i % 2 ? '#fff' : '#e4574c'); }),
  room: () => make(22, 20, p => p.rect(4, 10, 14, 9, '#fff1dc').poly([[1, 11], [11, 1], [21, 11]], '#e4574c').rect(9, 13, 4, 6, '#8a5a34')),
  on: () => make(18, 16, p => p.rect(2, 6, 4, 5, INK).poly([[5, 6], [10, 1], [10, 15], [5, 10]], INK).rect(12, 6, 1, 5, INK).rect(15, 4, 1, 9, INK), null),
  off: () => make(18, 16, p => p.rect(2, 6, 4, 5, INK).poly([[5, 6], [10, 1], [10, 15], [5, 10]], INK).line([[12, 6], [16, 10]], INK).line([[16, 6], [12, 10]], INK), null),
  hit: () => make(16, 16, p => p.line([[3, 13], [7, 3]], '#fff', 2).line([[7, 14], [11, 4]], '#fff', 2).line([[11, 14], [14, 7]], '#fff', 2)),
  fluff: () => make(18, 16, p => p.ell(5, 9, 4, 4, '#dff2f7', '#a9cfe0').ell(12, 9, 4, 4, '#dff2f7', '#a9cfe0').ell(8.5, 6, 5, 5, '#fff', '#dff2f7').rect(4, 10, 10, 4, '#dff2f7')),
  bold: () => make(16, 16, p => p.poly([[8, 1], [14, 8], [10, 8], [10, 14], [6, 14], [6, 8], [2, 8]], '#ff8f3c')),
  dizzy: () => make(16, 16, p => p.line([[8, 8], [10, 8], [10, 5], [6, 4], [4, 7], [5, 11], [9, 13], [13, 10], [13, 5]], '#c795e4', 2)),
  charm: () => icon('love'),
  dodge: () => make(16, 14, p => p.poly([[14, 2], [2, 4], [6, 11]], '#fff6e4').line([[8, 5], [12, 3]], '#b9ae9c')),
  wet: () => make(14, 16, p => p.poly([[7, 1], [12, 9], [2, 9]], '#3a94c9').ell(7, 10, 5, 4.5, '#3a94c9', '#256d9c')),
  steal: () => icon('coin'),
  sleep: () => make(16, 14, p => p.rect(2, 2, 9, 2, '#fff').line([[10, 3], [3, 11]], '#fff', 2).rect(2, 10, 10, 2, '#fff')),
  cards: () => make(18, 20, p => p.rect(5, 1, 11, 15, '#3d8593').rect(2, 4, 11, 15, '#fff6e4').ell(7.5, 12, 3, 2.5, '#e4574c').rect(4, 7, 2, 2, '#e4574c').rect(7, 6, 2, 2, '#e4574c').rect(10, 7, 2, 2, '#e4574c')),
  book: () => make(20, 20, p => p.rect(3, 2, 14, 16, '#8e58ad').rect(3, 2, 3, 16, '#623a7d').rect(5, 16, 12, 2, '#fff').ell(11, 10, 3, 2.5, '#ffc93c').rect(8, 6, 2, 2, '#ffc93c').rect(13, 6, 2, 2, '#ffc93c')),
  bag: () => make(20, 20, p => p.rect(6, 1, 8, 3, '#8a5a34').rect(3, 4, 14, 15, '#d9873c').rect(14, 4, 3, 15, '#b0652a').rect(3, 9, 14, 2, '#8a5a34').rect(8, 9, 4, 4, '#ffc93c')),
};
// What Balou finds while flying, to cook with.
const FRESH = {
  garden: p => { p.line([[10, 19], [10, 6]], '#3f8a42', 2); for (const [x, y, s] of [[6, 14, -1], [15, 13, 1], [6, 8, -1], [15, 8, 1]]) p.ell(x, y, 4, 2.6, '#6db24a', '#3f8a42', '#b0dc6a').set(x + s, y, '#3f8a42'); p.ell(10.5, 3.5, 2.4, 2.6, '#c79af0', '#8f5fc4', '#ecd6ff'); },
  market: p => { fishShape(p, 9, 7, '#7cb8d8', '#4a86b0', '#d4eef8'); fishShape(p, 11, 14, '#f0a07a', '#c4684a', '#ffd8bc'); },
  park: p => p.rect(8, 10, 5, 9, '#fbe6c4').rect(12, 10, 1, 9, '#d9b98f').ell(10.5, 8, 8.5, 6, '#ffc23c', '#c4801e', '#ffe99a').rect(3, 11, 15, 2, '#f3d9b0').ell(7, 6, 1.6, 1.4, '#fff3dc').ell(13, 8, 1.8, 1.4, '#fff3dc').ell(11, 4, 1.1, 1, '#fff3dc').ell(3, 17, 2.4, 2, '#ffc23c').rect(3, 18, 1, 2, '#fbe6c4'),
  harbour: p => { p.line([[5, 6], [10, 3], [15, 6], [16, 11], [12, 15], [8, 15]], '#ff8fc4', 5).line([[6, 5], [10, 2], [15, 5]], '#ffd6ec', 1).line([[13, 5], [16, 4]], '#c94f92').line([[16, 9], [18, 9]], '#c94f92').line([[13, 13], [15, 16]], '#c94f92').poly([[7, 13], [2, 11], [3, 18], [8, 17]], '#c94f92'); p.rect(5, 5, 2, 2, INK).line([[4, 5], [1, 1]], '#c94f92').line([[5, 4], [5, 0]], '#c94f92').dots([[18, 1], [17, 2], [18, 2], [19, 2], [18, 3], [2, 8]], '#fff3a8'); },
  alley: p => p.rect(7, 1, 7, 3, '#5b8fd0').rect(8, 4, 5, 3, '#fff').rect(5, 7, 11, 12, '#fffdf4').rect(14, 7, 2, 12, '#d3cfe0').rect(6, 8, 1, 9, '#fff').rect(5, 11, 11, 5, '#ffd9a0').ell(10.5, 13.5, 2, 1.6, '#c98a4a').dots([[8, 11], [10, 11], [12, 11]], '#c98a4a'),
  roofs: p => { p.ell(7, 10, 4, 5.4, '#bfe6e0', '#7db8b8', '#eafff8').ell(14, 10, 4, 5.4, '#ffe6c4', '#d9a878', '#fff8ea').dots([[6, 7], [8, 9], [5, 10], [13, 7], [15, 9], [12, 10]], '#9a6a4a'); p.poly([[1, 12], [20, 12], [17, 19], [4, 19]], '#b07a42').line([[2, 13], [19, 15]], '#e0b070').line([[3, 16], [18, 13]], '#7a4a28').line([[5, 18], [16, 17]], '#e0b070').line([[1, 12], [0, 10]], '#b07a42').line([[19, 12], [20, 9]], '#b07a42'); },
};
for (const p in FRESH) ICON['ing-' + p] = () => make(21, 21, FRESH[p]);
ICON.lock = () => make(16, 18, p => p.line([[4, 8], [4, 4], [6, 2], [9, 2], [11, 4], [11, 8]], '#c3d0da', 2).rect(2, 8, 12, 9, '#ffc93c').rect(2, 8, 12, 2, '#ffe9a0').rect(2, 15, 12, 2, '#d3902e').rect(7, 11, 2, 4, '#6b3a20'));
ICON.cave = () => make(24, 19, p => { p.ell(12, 12, 11, 11, '#8a83a0', '#575068', '#b4abc2').rect(1, 12, 22, 7, '#7f7892').ell(12, 13, 7, 8, '#1a1028').rect(5, 13, 14, 6, '#1a1028').rect(8, 12, 2, 2, '#ffd23c').rect(14, 12, 2, 2, '#ffd23c').rect(3, 17, 3, 2, '#5aa84a').ell(18, 4, 3, 1.6, '#5aa84a'); });
ICON.pot = () => make(64, 50, p => { p.rect(6, 40, 52, 8, '#8a4f2a').rect(6, 40, 52, 2, '#c98a4a'); for (const [x, h] of [[18, 9], [26, 12], [34, 10], [42, 12]]) p.poly([[x, 42], [x + 7, 42], [x + 3, 42 - h]], '#ff8f3c').poly([[x + 2, 42], [x + 5, 42], [x + 3, 42 - h / 2]], '#ffe08a'); p.poly([[10, 12], [53, 12], [48, 36], [15, 36]], '#5b6484').rect(47, 13, 4, 14, '#454c6b').line([[14, 16], [17, 33]], '#a5b3c8', 2).ell(31.5, 12, 23, 5, '#8492a6', '#5b6484').ell(31.5, 12, 19, 3.4, '#e8a04a', '#c4702e').rect(3, 14, 6, 4, '#454c6b').rect(55, 14, 6, 4, '#454c6b').ell(24, 11, 2.4, 1.4, '#ffd98a').ell(37, 12, 3, 1.5, '#ffd98a'); });
ICON.kitchen = () => make(24, 21, p => p.line([[8, 1], [7, 3], [9, 5]], '#fff6e4').line([[14, 0], [13, 2], [15, 4]], '#fff6e4').rect(0, 9, 24, 3, '#574a70').rect(3, 7, 18, 12, '#7f7892').ell(12, 18, 8, 2.5, '#575068').rect(3, 7, 3, 10, '#b4abc2').rect(3, 6, 18, 2, '#f0a04a').rect(3, 6, 18, 1, '#ffe08a').ell(12, 13, 3, 2.4, '#ffc93c').rect(9, 10, 2, 2, '#ffc93c').rect(13, 10, 2, 2, '#ffc93c'));
// The shop: a shelf board on brackets, and the top of the curtains from his window.
const plankSprite = () => catCache.plank ??= make(48, 13, p => { p.rect(0, 0, 48, 6, '#b87333').rect(0, 0, 48, 1, '#efc080').rect(0, 1, 48, 1, '#d08d48').rect(0, 5, 48, 1, '#6b3a20').rect(0, 6, 48, 2, '#24123f50'); for (const [x, w] of [[3, 11], [20, 15], [39, 6]]) p.rect(x, 3, w, 1, '#9a5c2a'); for (const x of [6, 38]) p.poly([[x, 6], [x + 4, 6], [x + 4, 7], [x + 1, 12], [x, 12]], '#8a4f2a').rect(x, 6, 1, 6, '#c98a4a'); }, null);
const drapeSprite = () => catCache.drape ??= make(10, 15, p => { for (let x = 0; x < 10; x++) { const y = Math.round(Math.sin(x / 10 * Math.PI) * 3); p.rect(x, 0, 1, 9 + y, tone('#e8873a', x === 0 ? -1.2 : x < 4 ? .6 : x > 7 ? -.6 : 0)).rect(x, 9 + y, 1, 1, '#fff1c4').rect(x, 10 + y, 1, 1, '#7a3418').rect(x, 11 + y, 1, 1, '#24123f40'); } p.rect(0, 0, 10, 2, '#a34e1c'); }, null);
ICON.pause = () => make(20, 18, p => { for (const x of [4, 12]) p.rect(x, 2, 5, 14, '#a5622f').rect(x, 2, 2, 14, '#dc9a4e'); });
ICON.menu = () => make(20, 18, p => { for (const y of [2, 8, 14]) p.rect(2, y, 16, 3, '#a5622f').rect(2, y, 16, 1, '#dc9a4e'); });
const icon = id => catCache['c' + id] ??= ICON[id]();
const url = c => c.url ??= c.toDataURL();
const pic = (c, cls = '') => `<img class="px ${cls}" src="${url(c)}" alt="" style="--w:${c.width};--h:${c.height}">`;
