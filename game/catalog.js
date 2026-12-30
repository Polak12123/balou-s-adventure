// The game's content and numbers. Change things here to rebalance the game or rewrite the texts.
// pieces: how many puzzle pieces it takes to go up to this rarity. cost: gold for level 1 and level 100 of this rarity.
// from: how far Balou must be before pieces show up at all. One step is one room in Nine Lives Below.
// color is for frames, text is the same colour made dark enough to read.
const RARITY = [
  { name: 'Common', color: '#8b9096', text: '#5d6268', cost: [3, 12], pieces: 1, from: 0 },
  { name: 'Rare', color: '#3aa04a', text: '#23752f', cost: [15, 30], pieces: 3, from: 0 },
  { name: 'Ultra rare', color: '#8f45cf', text: '#7a35b5', cost: [30, 50], pieces: 5, from: 0 },
  { name: 'Epic', color: '#e6a800', text: '#8a6200', cost: [50, 80], pieces: 8, from: 2 },
  { name: 'Legendary', color: '#d62828', text: '#b51d1d', cost: [200, 360], pieces: 12, from: 4 },
  { name: 'Godlike', color: '#ff63b8', text: '#c01873', cost: [450, 800], pieces: 20, from: 5 },
];
const PIECE_PRICE = [0, 150, 300, 600, 1200, 0];   // gold coins for one piece, by rarity. 0: not for sale, so godlike pieces can only be found
const TRADE_UP_TO = 4;   // three pieces of one rarity become one piece of the next, up to legendary. Godlike can only be found.
// Chance of each rarity, better the further Balou gets. Before luck. The numbers are weights and need not add up to 100.
const ODDS = [[62, 27, 8, 2.5, .5, .03], [54, 30, 11, 4, 1, .06], [45, 32, 15, 6, 2, .1], [36, 32, 20, 9, 3, .2], [26, 32, 24, 13, 5, .4], [18, 30, 26, 17, 8, .8]];

const SLOTS = [['wall', 'Walls'], ['rug', 'Rugs'], ['bed', 'Beds'], ['corner', 'Climbing'], ['plant', 'Plants'], ['art', 'Wall decor'], ['toy', 'Toys'], ['collar', 'Collars'], ['cape', 'Hats'], ['wear', 'Wearables'], ['boots', 'Boots'], ['weapon', 'Weapons'], ['food', 'Food']];
// The slot 'cape' holds the hats. It keeps its old name so that older saves still work.
const CAN_BE_EMPTY = ['corner', 'plant', 'art', 'collar', 'cape', 'wear', 'boots'];
const GEAR = ['collar', 'cape', 'wear', 'boots', 'weapon'];
// Items with r: -1 belong to Balou from the start.
const ITEMS = [
  ['wall', 'teal', 'Teal', -1], ['wall', 'berry', 'Berry dots', 0], ['wall', 'honey', 'Honey stripes', 1], ['wall', 'forest', 'Forest', 1], ['wall', 'stars', 'Starry night', 2], ['wall', 'aurora', 'Northern lights', 3], ['wall', 'palace', 'Golden palace', 4], ['wall', 'galaxy', 'Galaxy', 5],
  ['rug', 'oval', 'Red rug', -1], ['rug', 'mat', 'Door mat', 0], ['rug', 'fishrug', 'Big fish', 1], ['rug', 'paw', 'Paw print', 2], ['rug', 'rainbow', 'Rainbow rug', 2], ['rug', 'moon', 'Moon rug', 3], ['rug', 'sunrug', 'Sun rug', 4],
  ['bed', 'cushion', 'Cushion', -1], ['bed', 'box', 'Cardboard box', 0], ['bed', 'basket', 'Basket', 1], ['bed', 'laundry', 'Laundry basket', 1], ['bed', 'hammock', 'Hammock', 2], ['bed', 'royal', 'Royal cat bed', 3], ['bed', 'ship', 'Pirate ship', 4], ['bed', 'cloudbed', 'Cloud bed', 5],
  ['corner', 'shelf', 'Box tower', 0], ['corner', 'post', 'Scratching post', 1], ['corner', 'bridge', 'Rope bridge', 2], ['corner', 'castle', 'Cat castle', 3], ['corner', 'tower', 'Golden cat tree', 4],
  ['plant', 'grass', 'Cat grass', 0], ['plant', 'palm', 'Palm', 1], ['plant', 'cactus', 'Cactus', 0], ['plant', 'cherry', 'Cherry tree', 2], ['plant', 'bonsai', 'Old bonsai', 3], ['plant', 'lifetree', 'Tree of wonder', 4],
  ['art', 'picture', 'Fish picture', 0], ['art', 'lights', 'Fairy lights', 1], ['art', 'clock', 'Cat clock', 2], ['art', 'moonlamp', 'Moon lamp', 3], ['art', 'golden', 'Golden Balou', 4],
  ['toy', 'ferret', 'Ferret plush', -1], ['toy', 'feather', 'Feather', 0], ['toy', 'yarn', 'Yarn ball', 0], ['toy', 'mouse', 'Toy mouse', 1], ['toy', 'butterfly', 'Butterfly', 2], ['toy', 'ufo', 'Tiny UFO', 3], ['toy', 'star', 'Shooting star', 4],
  ['collar', 'oldcollar', 'Old collar', 0], ['collar', 'bellcollar', 'Bell collar', 1], ['collar', 'fishbone', 'Fishbone collar', 2], ['collar', 'starcollar', 'Star collar', 3], ['collar', 'heartcollar', 'Heart of gold', 4],
  ['cape', 'partyhat', 'Party hat', 0], ['cape', 'strawhat', 'Straw hat', 1], ['cape', 'wizard', 'Wizard hat', 2], ['cape', 'piratehat', 'Pirate hat', 3], ['cape', 'crown', 'Crown of Nine Lives', 4], ['cape', 'halo', 'Halo of the First Cat', 5],
  ['wear', 'bandana', 'Red bandana', 0], ['wear', 'sweater', 'Christmas sweater', 1], ['wear', 'raincoat', 'Yellow raincoat', 2], ['wear', 'mooncape', 'Moonlight cape', 3], ['wear', 'armour', "Knight's armour", 4], ['wear', 'wings', 'Wings of the First Cat', 5],
  ['boots', 'socks', 'Woolly socks', 0], ['boots', 'rainboots', 'Rain boots', 1], ['boots', 'booties', 'Leather booties', 2], ['boots', 'moonboots', 'Moon boots', 3], ['boots', 'thunder', 'Thunder paws', 4], ['boots', 'cloudboots', 'Cloud steps', 5],
  // Weapons: five kinds, each from common to godlike. The kind is the last word.
  ['weapon', 'woodsword', 'Wooden sword', 0, 'sword'], ['weapon', 'cutlass', 'Pirate cutlass', 1, 'sword'], ['weapon', 'knight', "Knight's sword", 2, 'sword'], ['weapon', 'rapier', 'Silver rapier', 3, 'sword'], ['weapon', 'flame', 'Flaming sword', 4, 'sword'], ['weapon', 'fang', 'Blade of the First Cat', 5, 'sword'],
  ['weapon', 'opener', 'Letter opener', 0, 'dagger'], ['weapon', 'claw', 'Claw knife', 1, 'dagger'], ['weapon', 'shade', 'Shadow dagger', 2, 'dagger'], ['weapon', 'twins', 'Twin daggers', 3, 'dagger'], ['weapon', 'viper', 'Viper tooth', 4, 'dagger'], ['weapon', 'midnight', 'Midnight claw', 5, 'dagger'],
  ['weapon', 'toybow', 'Toy bow', 0, 'bow'], ['weapon', 'huntbow', 'Hunting bow', 1, 'bow'], ['weapon', 'yarnbow', 'Yarn bow', 2, 'bow'], ['weapon', 'moonbow', 'Moon bow', 3, 'bow'], ['weapon', 'stormbow', 'Storm bow', 4, 'bow'], ['weapon', 'starbow', 'Bow of the First Star', 5, 'bow'],
  ['weapon', 'popgun', 'Popgun', 0, 'gun'], ['weapon', 'squirt', 'Water pistol', 1, 'gun'], ['weapon', 'flintlock', 'Flintlock pistol', 2, 'gun'], ['weapon', 'blunder', 'Blunderbuss', 3, 'gun'], ['weapon', 'sixer', 'Golden six-shooter', 4, 'gun'], ['weapon', 'blaster', 'Star blaster', 5, 'gun'],
  ['weapon', 'duster', 'Feather duster', 0, 'odd'], ['weapon', 'rod', 'Fishing rod', 1, 'odd'], ['weapon', 'pan', 'Frying pan', 2, 'odd'], ['weapon', 'umbrella', 'Umbrella', 3, 'odd'], ['weapon', 'trident', 'Storm trident', 4, 'odd'], ['weapon', 'wand', 'Rainbow wand', 5, 'odd'],
  ['food', 'kibble', 'Kibble', -1], ['food', 'sardine', 'Sardine', 0], ['food', 'tuna', 'Tuna steak', 1], ['food', 'chicken', 'Roast chicken', 2], ['food', 'shrimp', 'Shrimp feast', 3], ['food', 'cake', 'Golden fish cake', 4], ['food', 'stardust', 'Stardust salmon', 5],
].map(([slot, id, name, r, kind]) => ({ slot, id, name, r, kind }));
// ---------- What upgrades do in Nine Lives Below. The numbers grow with every level, and nothing is ever lost on the way up. ----------
// Furniture is passive. Every kind has one bonus: [name, how much per level]. Every new rarity makes all of it LEAP stronger.
const LEAP = .1;
const SLOT_BONUS = { wall: ['hp', .6], rug: ['healUp', 1], bed: ['fluffUp', 1], corner: ['hitUp', 1], plant: ['heal', .15], art: ['fishy', .3], toy: ['luckUp', 1] };
// Gear is active: one power for every kind, tapped during a fight, for free. str is how much stronger each level makes its numbers.
// adds: what comes on top at each rarity. The legendary and godlike ones exist nowhere else. wait: turns before it can be used again, by rarity.
const GEAR_POWER = {
  collar: { base: { block: 5 }, adds: [{}, { dizzy: 1 }, { draw: 1 }, { energy: 1 }, { befriend: 22 }] },
  cape: { base: { heal: 4 }, adds: [{}, { bold: 1 }, { draw: 1 }, { dodge: 1 }, { royal: 2 }, { copy: 1, energy: 2 }] },
  wear: { base: { tangle: 3 }, adds: [{}, { purr: 2 }, { block: 4 }, { dodge: 1 }, { disarm: 4 }, { again: 1 }] },
  boots: { base: { hit: 4 }, adds: [{}, { charm: 1 }, { block: 3 }, { draw: 1 }, { storm: 2 }, { air: 1 }] },
};
// The weapon hits one opponent, harder with every level of the slot. Any weapon he has can be picked, and every one does its own thing on top:
// part: how much of the damage each hit does. quick: ready that many turns sooner, or later when below 0. times: hits that often. sweep: hits everyone. pierce: goes past defense.
// splash: the others get that part of it too. finish: double damage below half health, and ready again at once if it defeats somebody. fresh: double damage above half health.
// block, tangle, dizzy, charm, draw, energy, bold: as on the cards. better: what every rarity of the weapon itself adds to its damage.
const WEAPON = {
  hit: 9, wait: [5, 4, 4, 3, 3, 3], better: [1, 1.15, 1.3, 1.5, 1.8, 2.2],
  woodsword: { block: 3 }, cutlass: { sweep: 1, part: .9, block: 2 }, knight: { block: 6 }, rapier: { times: 3, part: .5, block: 4 }, flame: { bold: 2, block: 5 }, fang: { finish: 1, bold: 2, block: 8 },
  opener: { quick: 2, part: .7 }, claw: { quick: 2, part: .6, charm: 1 }, shade: { quick: 2, part: .5, dizzy: 1 }, twins: { quick: 1, times: 2, part: .5, block: 3 }, viper: { quick: 1, part: .6, tangle: 4, dizzy: 1 }, midnight: { quick: 2, part: .7, draw: 1, dizzy: 1, block: 4 },
  toybow: { pierce: 1 }, huntbow: { pierce: 1, charm: 1 }, yarnbow: { pierce: 1, tangle: 3 }, moonbow: { pierce: 1, times: 2, part: .7, charm: 1 }, stormbow: { pierce: 1, sweep: 1, times: 2, part: .6, dizzy: 1 }, starbow: { pierce: 1, fresh: 1, tangle: 4, dizzy: 1 },
  popgun: { quick: -1, part: 1.6 }, squirt: { quick: -1, part: 1.35, dizzy: 1 }, flintlock: { quick: -1, part: 1.6, charm: 1 }, blunder: { quick: -1, part: 1.6, sweep: 1, block: 7 }, sixer: { quick: -1, times: 6, part: .4, block: 8 }, blaster: { quick: -1, part: 1.8, splash: .5, energy: 1, dizzy: 1, block: 8 },
  duster: { part: .7, dizzy: 1 }, rod: { tangle: 4 }, pan: { part: .9, block: 4, dizzy: 1 }, umbrella: { part: .8, block: 10 }, trident: { sweep: 1, energy: 1, block: 6 }, wand: { part: .9, sweep: 1, charm: 1, dizzy: 1, draw: 2, block: 5 },
};
// The kinds, with what they are good at. far: he shoots from where he stands.
const KINDS = {
  sword: { name: 'Swords', text: 'A good hit, and some defense with it.' }, dagger: { name: 'Daggers', text: 'Small and quick: ready again sooner.' }, bow: { name: 'Bows', text: 'Arrows fly past all defense.', far: 1 },
  gun: { name: 'Guns', text: 'One big bang, but slow to load.', far: 1 }, odd: { name: 'Others', text: 'Not made for fighting, so nobody expects it.' },
};
const GEAR_STR = .017, GEAR_WAIT = [6, 5, 5, 4, 4, 4];
const ADD_TEXT = { tangle: n => `tangle everyone for ${n}`, block: n => `${n} defense`, heal: n => `heal ${n}`, hit: n => `attack everyone for ${n}`, dizzy: () => 'everyone gets dizzy (25% less damage)', charm: () => 'everyone is exposed (takes 50% more damage)', draw: n => `draw ${n}`, energy: n => `${n} energy`, bold: n => `${n} strength`, dodge: () => 'the next hit misses', purr: n => `${n} purr`, disarm: n => `take all their defense, and ${n} on top`, again: () => 'all his other gear is ready again',
  befriend: n => `one ordinary opponent leaves, a big one takes ${n} damage`, royal: n => `draw ${n} and get energy for your whole hand`, storm: n => `attack everyone for ${n} per card in your hand`, copy: () => 'copy your whole hand', air: () => 'nothing can hit Balou until his next turn' };
const andList = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
function weaponText(k) {
  const it = k.sweep ? 'them' : 'it', does = [k.dizzy && `make ${it} dizzy`, k.charm && `expose ${it}`, k.tangle && `tangle ${it} for ${k.tangle}`].filter(Boolean), gets = [k.block && `${k.block} defense`, k.bold && `${k.bold} strength`, k.energy && `${k.energy} energy`, k.draw && `draw ${k.draw}`].filter(Boolean);
  return `attack ${k.sweep ? 'everyone' : 'one opponent'} for ${k.hit}${k.times ? `, ${k.times} times` : ''}${k.pierce ? ', past defense' : ''}${does.length ? `. ${does[0][0].toUpperCase() + andList(does).slice(1)}` : ''}${gets.length ? `. Also ${andList(gets)}` : ''}${k.splash ? '. The others take half' : ''}${k.finish ? '. Double below half health, and ready again if it defeats somebody' : ''}${k.fresh ? '. Double above half health' : ''}`;
}
// What makes a weapon different from the others, in words.
const TRICK_TEXT = {
  woodsword: 'Attacks and gives defense', cutlass: 'Swings at everyone', knight: 'Attacks and gives a lot of defense', rapier: 'Hits 3 times and gives defense', flame: 'Fire: gives 2 strength for the whole fight, and defense', fang: 'Last pounce: double damage below half health, ready again at once if it defeats somebody, and gives strength and defense',
  opener: 'Ready again 2 turns sooner', claw: 'Quick, and exposes the opponent', shade: 'Quick, and makes the opponent dizzy', twins: 'Quick, hits twice and gives defense', viper: 'Venom: quick, and makes the opponent tangled and dizzy', midnight: 'Midnight: ready again almost at once, draws a card, makes dizzy and gives defense',
  toybow: 'Shoots past defense', huntbow: 'Shoots past defense and exposes the opponent', yarnbow: 'Shoots past defense and tangles the opponent', moonbow: 'Shoots 2 arrows past defense and exposes the opponent', stormbow: 'Rain of arrows: 2 for everyone, past defense, and everyone gets dizzy', starbow: 'First star: past defense, double damage above half health, and makes the opponent tangled and dizzy',
  popgun: 'A big hit, but slow to load', squirt: 'A big splash that makes the opponent dizzy', flintlock: 'A big hit that exposes the opponent', blunder: 'A big hit for everyone, and defense', sixer: 'Six shots: hits 6 times and gives a lot of defense', blaster: 'Supernova: a big hit that makes dizzy, half of it for the others, 1 energy and defense',
  duster: 'Tickles the opponent until it is dizzy', rod: 'Tangles the opponent', pan: 'Gives defense and makes the opponent dizzy', umbrella: 'Attacks and gives very much defense', trident: 'Storm: hits everyone, gives 1 energy and defense', wand: 'Rainbow: hits everyone, makes them exposed and dizzy, draws 2 cards and gives defense',
};
const addsText = k => k.slot === 'weapon' ? weaponText(k) : Object.keys(ADD_TEXT).filter(x => k[x]).map(x => ADD_TEXT[x](k[x])).join(', ');
// Legendary and godlike items each have a power that nothing else in the game has, and it grows too. p goes from 0 at level 1 to 1 at level 100.
const SPECIAL = {
  palace: ['Thick walls', p => ({ keep: 40 + 30 * p })], sunrug: ['Sunbeam', p => ({ sun: 2 + 2 * p })], ship: ['Treasure hunt', p => ({ plunder: 1 + p })], tower: ['High ground', p => ({ perch: 1 + .75 * p })], lifetree: ['Full bloom', p => ({ bloom: 60 + 60 * p })],
  golden: ['Golden touch', p => ({ gold: 60 + 90 * p })], star: ['Wish', p => ({ wish: 2 + Math.floor(p * 2) })], galaxy: ['Time stands still', p => ({ still: 1 + .5 * p })], cloudbed: ['Nine lives', p => ({ revive: 40 + 60 * p })],
  heartcollar: ['Make a friend'], crown: ['Royal order'], armour: ['Disarm'], wings: ['Second wind'], thunder: ['Thunder'], halo: ['The First Cat'], cloudboots: ['Walk on air'], flame: ['Fire'], fang: ['Last pounce'], viper: ['Venom'], midnight: ['Midnight'], stormbow: ['Rain of arrows'], starbow: ['First star'], sixer: ['Six shots'], blaster: ['Supernova'], trident: ['Storm'], wand: ['Rainbow'], stardust: ['Perfect day'],
};
const BONUS = {};   // gifts from friends, see friends.js
const round = n => Math.round(n * 10) / 10, orMore = (n, one, two) => n % 1 > .004 ? `${one} (${Math.round(n % 1 * 100)}% chance of ${two})` : one;
const BONUS_TEXT = {
  hp: n => `+${n} health`, hitUp: n => `+${n}% attack`, fluffUp: n => `+${n}% defense`, healUp: n => `+${n}% healing`, heal: n => `heal ${n} after a win`, fishy: n => `+${n}% gold`, luckUp: n => `+${n} luck`, luck: n => `+${n * 65} luck`,
  keep: n => `${Math.round(n)}% of his defense stays for the next turn`, sun: n => `heal ${round(n)}% at the start of every turn`, plunder: n => orMore(n, 'big trouble and bosses give 1 more piece', 'another one'), perch: n => orMore(n, 'draw 1 more card every turn', 'another one'), bloom: n => `all healing works ${Math.round(n)}% better`,
  gold: n => `${Math.round(n)}% extra gold on top`, wish: n => `everyone starts exposed for ${n} turns`, still: n => orMore(n, 'opponents skip their first turn', 'another one'), revive: n => `get up once after failing, with ${Math.round(n)}% health`,
  feast: n => `+${n} health`, swat: n => `Swat +${n}`, pounce: n => `Pounce +${n}`, draw: n => `+${n} card on turn 1`, fluff: n => `start with ${n} defense`, bold: n => `start with ${n} strength`, dizzy: () => 'opponents start dizzy', energy: n => `+${n} energy on turn 1`, train: n => `${n} card starts better`, dodge: () => 'first hit misses',
};
const bonusList = b => Object.entries(b || {}).filter(([k, n]) => n && BONUS_TEXT[k]).map(([k, n]) => BONUS_TEXT[k](n)), bonusText = b => bonusList(b).join(', ');
const isSpecial = id => !!SPECIAL[id];
// What an item brings when it is unlocked, in words.
const effectText = id => {
  const i = ITEM[id], g = GEAR_POWER[i.slot], sp = SPECIAL[id]; if (i.slot === 'weapon') return TRICK_TEXT[id];
  const t = id === 'skyfish' ? 'as long as he is full, play and cuddles stay up, and every find in the air counts double' : id === 'stardust' ? 'play and cuddles stay up as long as he is full' : i.slot === 'food' ? '' : g && i.r >= 0 ? addsText(i.r ? g.adds[i.r] : g.base) : sp ? bonusText(sp[1](0)) : bonusText(BONUS[id]);
  return sp ? `${sp[0]}: ${t}` : t && t[0].toUpperCase() + t.slice(1);
};
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const FINDS = ITEMS.filter(i => i.r >= 0);
// Upgrades. Every kind of item has one level: 1 to 100 is common, 101 to 200 rare, and so on. Level 0 is what Balou starts with.
// PATH[slot][rarity] lists the items of that step. The first one is the one that needs pieces, the others are extra looks.
const LEVELS = 100;
const PATH = Object.fromEntries(SLOTS.filter(s => s[0] !== 'food').map(([slot]) => [slot, RARITY.map((_, r) => FINDS.filter(i => i.slot === slot && i.r === r).map(i => i.id)).filter(l => l.length)]));
// Every weapon is collected with its own pieces, so each of them is one.
const isLead = id => ['food', 'weapon'].includes(ITEM[id].slot) || PATH[ITEM[id].slot][ITEM[id].r]?.[0] === id;
const topLevel = slot => PATH[slot].length * LEVELS;
const levelName = n => n ? `${RARITY[Math.ceil(n / LEVELS) - 1].name} ${(n - 1) % LEVELS + 1}` : 'Not upgraded yet';
const levelCost = n => { const [a, b] = RARITY[Math.floor(n / LEVELS)].cost; return Math.round(a + (b - a) * (n % LEVELS) / (LEVELS - 1)); };   // from level n to n + 1
const tierOf = n => Math.ceil(n / LEVELS) - 1, leap = n => n * (1 + LEAP * Math.max(0, tierOf(n)));
const levelBonus = (slot, n) => { const [k, per] = SLOT_BONUS[slot] || []; if (!k || !n) return {}; const v = leap(n) * per; return { [k]: ['hp', 'heal'].includes(k) ? Math.max(1, Math.floor(v)) : round(v) }; };
// How far an item is on its way from level 1 to 100 of its own rarity.
const grown = (id, n) => Math.max(0, Math.min(1, (n - ITEM[id].r * LEVELS - 1) / (LEVELS - 1)));
// The power of a kind of gear at level n. owned: legendary and godlike items he already has from before there were levels.
// pick: the weapon he takes along.
function gearPower(slot, n, owned = [], pick = '') {
  if (!n) return null; if (slot === 'weapon') return weaponPower(n, pick); const { base, adds } = GEAR_POWER[slot], tier = tierOf(n), up = 1 + leap(n) * GEAR_STR, k = { slot, id: PATH[slot][tier][0], power: 1, all: 1, wait: GEAR_WAIT[tier] };
  for (const part of [base, ...adds.filter((_, r) => r <= tier || r > 3 && owned.includes(PATH[slot][r][0]))]) for (const x in part) k[x] = (k[x] || 0) + part[x];
  for (const x of ['block', 'heal', 'hit', 'befriend', 'storm', 'disarm']) if (k[x]) k[x] = Math.round(k[x] * up);
  if (k.tangle) k.tangle = Math.round(k.tangle * Math.sqrt(up));   // tangle hurts again every turn, so it grows more slowly
  k.name = ITEM[k.id].name; return k;
}
function weaponPower(n, pick) {
  const tier = tierOf(n), up = (1 + leap(n) * GEAR_STR), id = ITEM[pick]?.slot === 'weapon' ? pick : PATH.weapon[tier][0], trick = WEAPON[id], rare = WEAPON.better[ITEM[id].r], k = { slot: 'weapon', id, name: ITEM[id].name, power: 1, all: 1, trick, ...trick };
  k.hit = Math.round(WEAPON.hit * up * (trick.part || 1) * rare); if (k.block) k.block = Math.round(k.block * up * rare); if (k.tangle) k.tangle = Math.round(k.tangle * Math.sqrt(up * rare)); k.wait = Math.max(1, WEAPON.wait[tier] - (trick.quick || 0)); return k;
}
// How many hours Balou stays full after a meal, from kibble (r: -1) up to godlike. His food does not go down in that time.
const FULL_HOURS = [.5, 1, 2, 3, 6, 12, 24, 48];
const dish = i => i.sky ? 6 : i.r;   // how good a dinner is. The rainbow dinner from the leaderboard is better than all others
const fullHours = i => FULL_HOURS[dish(i) + 1];
// A cooked dinner makes Balou stronger on his next run in Nine Lives Below, by rarity. The best dinner he ate since the last run counts, and so does every dinner in his lunch bag.
const DINNER = [{ hp: 4 }, { hp: 6, fluff: 2 }, { hp: 8, fluff: 3 }, { hp: 10, fluff: 5 }, { hp: 12, fluff: 6 }, { hp: 15, swat: 1, fluff: 7 }, { hp: 20, swat: 2, fluff: 9 }];
const MEAL = [10, 15, 20, 30, 40, 50];   // how many ingredients a dinner takes, by rarity. Only ingredients of its own rarity
const meal = r => [[r, MEAL[r]]];
const LUNCH = 2;   // how many dinners fit in the lunch bag
const foodPower = i => ({ food: 25 + (dish(i) + 1) * 15, love: (dish(i) + 1) * 6 });

// Points lost per hour at home. Needs stop at FLOOR: Balou can get grumpy but never sick.
const DECAY = { food: 12, fun: 11, love: 8 };
// The bed: rewards for the time away. They grow for a whole day, faster and rarer towards the end, and claiming starts the day again.
const SLEEP = { hours: 24, dreams: 40, bed: 10, grow: 1.5, stages: [8, 16, 24] };   // ingredients for a whole day, and how many more for every 100 levels of the bed. stages: from how many hours on he is better rested
const dreamCount = (bed, h = SLEEP.hours) => Math.floor((SLEEP.dreams + Math.floor(bed / 100 * SLEEP.bed)) * (h / SLEEP.hours) ** SLEEP.grow + 1e-6);
const RESTED = ['', 'Rested', 'Well rested', 'Fully rested'];
const restedBonus = (bed, stage) => stage ? { hp: [0, 5, 10, 20][stage] + 3 * Math.max(0, tierOf(bed)), ...stage > 1 && { draw: 1 }, ...stage > 2 && { energy: 1 } } : {};
const FLOOR = 8;

// The neighbourhood. x and y are places on the map, from 0 to 1.
const PLACES = {
  home: { name: 'Home', x: .5, y: .1 },
  garden: { name: 'Garden', x: .24, y: .36, fly: true },
  roofs: { name: 'Rooftops', x: .76, y: .36, fly: true },
  market: { name: 'Fish market', x: .24, y: .61, fly: true },
  alley: { name: 'Alley', x: .76, y: .61, fly: true },
  park: { name: 'Park', x: .24, y: .865, fly: true },
  harbour: { name: 'Harbour', x: .76, y: .865, fly: true },
};
// The order in which places unlock. The first is common, the last godlike, and each has its own ingredient: [name, one of it].
const ORDER = ['garden', 'roofs', 'market', 'alley', 'park', 'harbour'];
const INGREDIENT = { garden: ['Catnip', 'catnip'], roofs: ['Nest eggs', 'nest eggs'], market: ['Little fish', 'little fish'], alley: ['Sweet cream', 'sweet cream'], park: ['Golden mushrooms', 'golden mushrooms'], harbour: ['Star shrimp', 'star shrimp'] };
const UNLOCK = [null, 30, 80, 160, 300, 500];   // how many ingredients of the place before it opens a place
const TRADE_UP = 100;   // this many ingredients can be traded for one of the next rarity
const FLY = {
  gravity: 560, flap: 178, fall: 235,             // pixels per second
  speed: [64, 104], gap: [104, 74], hardAt: 40,   // from the first gate to gate 40
  apart: 108, shift: [55, 105], swayAt: 20,             // distance between gates, how far the opening may move, gates that sway
  leg: 20,                                        // after so many gates he reaches the next place
  step: 25, food: .45, far: .05,                  // every 25 gates, an ingredient counts once more. food: the chance of an ingredient at a gate. far: how much harder every next place is
  body: [9, 8],                                   // half the size of what can bump
};
// Every boss Balou has calmed makes Nine Lives Below one level deeper: tougher animals and more coins.
const DEPTH = { max: 199, tough: 1.08, sharp: 1.12, luck: .4, hp: .175, more: .0015, hit: .13, coins: .05, godlike: 2, salmon: .35 };   // tough and sharp: how much stronger everybody is, in health and in attack. godlike: from this many bosses on, every boss gives a godlike piece. salmon: the chance that the boss also has godlike food
const entryFee = depth => 30 + 10 * depth;   // gold

// Advice. Mickey is the wise eldest: dry, sensible, and secretly a big cuddler. Felix is bouncy and brave (placeholder). {b} is filled in by the game.
const ADVISORS = { mickey: 'Mickey', felix: 'Felix' };
const TIPS = {
  sleeping: { felix: ["Shh. Can I curl up next to him?", "He's dreaming about food! I can tell by the drool!"], mickey: ["Let him sleep. I'll lie down next to him. For warmth, of course.", "The bed keeps his dreams. Wait a day and they are much better.", "The better the bed, the better the dreams."] },
  food: { felix: ["His tummy is louder than a dog! Fill that bowl, then we play."], mickey: ["Feed him, or we'll never hear the end of it. Above 60 food he gets 5 extra health below.", "Cook him a proper dinner. He fights better on a full stomach, and complains less.", "Kibble lasts half an hour. If that. Fly for ingredients and cook something."] },
  love: { felix: ["Cuddle time! Behind the ears, that's the best spot. Then do me!"], mickey: ["A cuddle helps. Above 60 love he gets 5 extra health below. I'm next, by the way."] },
  fun: { felix: ["Play play play! Wave a toy, hold it still, then BAM!"], mickey: ["Play with him. Above 60 play he gets 5 extra health below, and I get some peace."] },
  fresh: { felix: ["New stuff! Put it up, I want to climb on it!"], mickey: ["There is something new. Tap Room to put it to use."] },
  ready: { felix: ["Balou looks ready. Race you to Nine Lives Below!", "Let's go outside! We need ingredients!", "Legendary things exist. I chased one once!"],
    mickey: ["Everything looks good. Fly for dinner, or try the cave.", "Below, he can go home from any sunny spot. No shame in that.", "Furniture always helps below. Gear only helps if you tap it.", "Every level counts. Even the small ones."] },
  town: { felix: ["Pick a place and FLY! The sparkly one pays double!", "Further means more dinner. Go go go!", "Fly far enough and the garden turns into ROOFTOPS!", "New place, new ingredient! Unlock them ALL!"], mickey: ["The sparkle marks a lucky place. Ingredients count double on that flight.", "Every 25 gates, an ingredient counts once more.", "Every place has its own ingredient. Rarer ones make better dinners.", "Save up ingredients to open the next place. Then stop eating them."] },
  camp: { felix: ["Welcome to our stall! Everything is great! I tasted some of it!", "Claw polish! So shiny! So slashy!", "I need the ingredients for work! What work? Eating work!", "Is it scary in there? It is. Go go go!"], mickey: ["We trade help for ingredients. Gold tastes of nothing.", "Our orders change after every run. Felix gets bored.", "More dinner, more floors. Pack a good lunch.", "After a boss he can go home with everything. Think about it.", "I will be right here. Felix too, unfortunately."] },
  fly: { felix: ["Flap!"], mickey: ["Small taps."] },
  flown: { felix: ["AGAIN! AGAIN!", "You were so close! Closer than last time! Probably!", "I would have flown into the first one. On purpose."], mickey: ["Calm taps. It is not a race.", "Look at the next gate, not at Balou.", "Gear first, wallpaper later. That is my advice.", "Missing a piece? Find it in Nine Lives Below, or buy it with gold."] },
  map: { felix: ["That way! It has the best loot.", "Big trouble means big loot. My favourite."], mickey: ["I marked the path I would take.", "A sunny spot heals Balou. Plan for one."] },
  mapHurt: { felix: ["Ouch. Come here, Balou. Let's find a sunny spot first."], mickey: ["Balou is low on health. If he fails, this loot is gone. Look for a sunny spot, to rest or to go home."] },
  risk: { felix: ["Go deeper! {b} finds is nice, but the good stuff is below!"], mickey: ["Go home at the next sunny spot. If he fails, all {b} finds are gone."] },
  won: { felix: ["Look at that pile! I'm going to roll in it."], mickey: ["Safe and sound. Everything is yours to keep now."] },
  lost: { felix: ["Aw, come here. Cuddle first, then we try again!"], mickey: ["It happens to the best of us. What was at home is still safe. Come here, sit with me."] },
  attack: { felix: ["They're not even looking! Give them everything!"], mickey: ["No attack is coming. Use this turn to attack."] },
  block: { felix: ["Big one coming! Puff up a bit, then swat."], mickey: ["{b} is coming at Balou. Get some defense first."] },
  power: { felix: ["Your gear is ready! Press it! PRESS IT!"], mickey: ["Your gear is ready. It costs no energy, so use it."] },
  finish: { felix: ["Almost there. Finish it!"], mickey: ["One is nearly beaten. Do that first, then it can't act."] },
  tutorial: { felix: ["Tap a card, then tap who gets it. Bring their health to zero!"], mickey: ["Cards cost energy. The mark above them shows what they do next."] },
  card: { felix: ["Take the one with my face on it. It looks the most fun!"], mickey: ["I marked my pick. Skipping is fine too, a small deck is a good deck."] },
  rest: { felix: ["Practise! It's basically playing."], mickey: ["Rest if he is below half. Otherwise, practise."] },
  stash: { felix: ["Ooh, a stash! Finders keepers."], mickey: ["A lucky charm works until you go home. Choose well."] },
  shop: { felix: ["Ooh, shiny! Can we keep it?"], mickey: ["Forgetting a Swat makes the rest of your cards come up more."] },
  gift: { felix: ["Presents! Shake them! Which one rattles?", "Take the one that makes everything go boom!"], mickey: ["Pick the one that fits the cards you have. You keep it until the end.", "Read all three first. The box is not the present, whatever Balou says."] },
  quest: { felix: ["A mission! Say yes! I love missions!"], mickey: ["It takes up space in your cards until it is done. Only take it if it is on your way."] },
  event: { felix: ["Do the risky one. Do it!"], mickey: ["Think about how much health he has left."] },
};

// Little conversations. One is picked at random when something happens: [who, text], and {x} is filled in by the game.
const BANTER = {
  home: [
    [['balou', "Is it dinner yet?"], ['mickey', "You just had dinner."], ['balou', "That was a rehearsal."]],
    [['felix', "Balou! Want to play?"], ['balou', "Is it a food game?"], ['felix', "Every game is a food game if you're quick!"]],
    [['mickey', "Who opened the treat drawer?"], ['balou', "The wind."], ['felix', "Strong wind. It has crumbs on its chin."]],
    [['felix', "Make room, I'm coming to cuddle!"], ['balou', "Only if you bring snacks."], ['felix', "I AM the snack. Of cuddles."]],
  ],
  below: [
    [['felix', "Left or right? Which way, Balou?"], ['balou', "Whichever smells like chicken."], ['mickey', "That is not a strategy."]],
    [['mickey', "You ate four minutes ago."], ['balou', "Exactly. FOUR."]],
  ],
  boss: [
    [['mickey', "Something big is behind that door."], ['balou', "A big dinner?"], ['felix', "Think happy thoughts, buddy!"]],
  ],
  won: [
    [['felix', "You did it! Group cuddle!"], ['balou', "Group dinner."], ['mickey', "Both. In that order."]],
  ],
  plant: [
    [['mickey', "That plant is not a salad."], ['balou', "Then why is it green?"]],
    [['balou', "Needs salt."], ['felix', "I think it needs water!"]],
  ],
  cactus: [
    [['balou', "It bit me back!"], ['mickey', "Good for the cactus."]],
    [['balou', "Spicy."], ['felix', "Those are the spikes, buddy."]],
  ],
  wallpaper: [
    [['mickey', "A scratching post is cheaper than wallpaper."], ['balou', "But it doesn't make that sound."]],
    [['balou', "I'm decorating."], ['felix', "I love the stripes!"]],
  ],
  art: [
    [['mickey', "It was straight a minute ago."], ['balou', "Now it's art."]],
  ],
  empty: [
    [['balou', "I can see the bottom."], ['mickey', "That is the pattern on the bowl."]],
    [['balou', "Testing the bowl. It works. Fill it."], ['felix', "Very scientific!"]],
  ],
  pot: [
    [['mickey', "What was that noise?"], ['balou', "What noise?"], ['mickey', "The pot, Balou."], ['balou', "The wind. Terrible wind today."]],
    [['felix', "The pot fell down!"], ['balou', "I just got here."], ['felix', "You have leaves on your nose."]],
  ],
  eaten: [
    [['balou', "Delicious. What's next?"], ['mickey', "Next is tomorrow."]],
    [['balou', "I left some for you."], ['felix', "The bowl is empty."], ['balou', "It's the thought that counts."]],
  ],
};
