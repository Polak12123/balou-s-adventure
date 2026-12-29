// The content of Nine Lives Below: cards, animals, charms, treats, surprises and house rules. Change names and numbers here.

/* ---------- cards ---------- */
// Balou has three sides: devious (yarn, tricks and theft), playful (many cards, many hits) and sweet (fluff, purring and healing).
// Playing all three in one turn is a "Full Balou": 1 energy and 1 card, once per turn.
// hit: Attack, damage. times: how often. all: everyone. rnd: at random animals. block: Defense. charm: Exposed, takes 50% more. dizzy: deals 25% less.
// tangle: that much damage at its turn, then 1 less. bold: Strength, +1 per hit. purr: Defense at the end of every turn. sneak: the next card hits double.
// zoom: this much more for every card played before it this turn. knots: the target's tangle counts as extra calm. knot: tangle times this.
// flop: damage equal to his Defense. beans: Toe beans in the hand. stay: Defense stays until the next turn. after: extra, if that kind was played this turn.
// hab: a habit, which works for the whole fight. once: gone for this fight. up: what changes after practising.
const CARDS = {
  swat:     { name: 'Swat', kind: 'devious', r: -1, cost: 1, hit: 6, up: { hit: 9 } },
  puff:     { name: 'Puff up', kind: 'sweet', r: -1, cost: 1, block: 5, up: { block: 8 } },
  blink:    { name: 'Slow blink', kind: 'sweet', r: -1, cost: 1, hit: 5, charm: 2, up: { hit: 7, charm: 3 } },
  skitter:  { name: 'Skitter', kind: 'playful', r: -1, cost: 1, hit: 4, draw: 1, up: { hit: 7 } },

  hiss:     { name: 'Hiss', kind: 'devious', r: 0, cost: 1, hit: 6, dizzy: 1, up: { hit: 8, dizzy: 2 } },
  hide:     { name: 'In the box', kind: 'devious', r: 0, cost: 2, block: 13, up: { block: 17 } },
  knock:    { name: 'Knock it over', kind: 'devious', r: 0, cost: 1, hit: 6, all: true, up: { hit: 9 } },
  thread:   { name: 'Loose thread', kind: 'devious', r: 0, cost: 1, tangle: 4, up: { tangle: 6 } },
  sorry:    { name: 'Not sorry', kind: 'devious', r: 0, cost: 1, hit: 6, after: ['sweet', { tangle: 3 }], up: { hit: 8, after: ['sweet', { tangle: 5 }] } },
  trip:     { name: 'Under your feet', kind: 'devious', r: 0, cost: 0, hit: 3, dizzy: 1, up: { hit: 6 } },
  stare:    { name: 'Long stare', kind: 'devious', r: 1, cost: 1, charm: 2, dizzy: 2, draw: 1, up: { cost: 0 } },
  theft:    { name: 'Snack theft', kind: 'devious', r: 1, cost: 1, hit: 6, fish: 3, draw: 1, up: { hit: 9, fish: 5 } },
  cradle:   { name: "Cat's cradle", kind: 'devious', r: 1, cost: 2, tangle: 5, all: true, up: { tangle: 7 } },
  shadows:  { name: 'Into the dark', kind: 'devious', r: 1, cost: 1, block: 4, sneak: 1, up: { block: 8 } },
  ankles:   { name: 'Ankle attack', kind: 'devious', r: 1, cost: 1, hit: 6, knots: 1, up: { hit: 10 } },
  innocent: { name: 'Innocent face', kind: 'devious', r: 2, cost: 1, block: 9, charm: 2, up: { block: 13 } },
  knot:     { name: 'Big knot', kind: 'devious', r: 2, cost: 1, tangle: 2, knot: 2, once: true, up: { tangle: 5 } },
  plot:     { name: 'Evil plan', kind: 'devious', r: 2, cost: 1, hab: 1, text: 'Your first devious card every turn is free', up: { cost: 0 } },
  heist:    { name: 'Fridge heist', kind: 'devious', r: 3, cost: 2, hit: 14, fish: 12, draw: 2, once: true, up: { hit: 20, fish: 18 } },
  yarns:    { name: 'Endless yarn', kind: 'devious', r: 3, cost: 2, hab: 3, text: 'Give everyone {n} tangle every turn', up: { hab: 4 } },
  king:     { name: 'King of the block', kind: 'devious', r: 4, cost: 3, hit: 42, once: true, up: { hit: 56 } },
  master:   { name: 'Master plan', kind: 'devious', r: 5, cost: 2, free: 1, draw: 3, once: true, up: { cost: 1 } },

  pounce:   { name: 'Pounce', kind: 'playful', r: 0, cost: 2, hit: 15, up: { hit: 20 } },
  double:   { name: 'Double swat', kind: 'playful', r: 0, cost: 1, hit: 4, times: 2, up: { hit: 6 } },
  zoomies:  { name: 'Zoomies', kind: 'playful', r: 0, cost: 0, draw: 2, once: true, up: { draw: 3 } },
  tail:     { name: 'Tail chase', kind: 'playful', r: 0, cost: 1, hit: 4, zoom: 3, up: { zoom: 5 } },
  sofa:     { name: 'Over the sofa', kind: 'playful', r: 0, cost: 1, block: 6, after: ['devious', { draw: 1 }], up: { block: 9 } },
  catnip:   { name: 'Catnip', kind: 'playful', r: 1, cost: 1, bold: 2, once: true, up: { bold: 3 } },
  yowl:     { name: 'Yowl', kind: 'playful', r: 1, cost: 2, hit: 10, all: true, dizzy: 1, up: { hit: 14 } },
  stretch:  { name: 'Big stretch', kind: 'playful', r: 1, cost: 0, energy: 2, once: true, up: { draw: 1 } },
  beans:    { name: 'Toe beans', kind: 'playful', r: 1, cost: 1, beans: 3, up: { beans: 4 } },
  wallrun:  { name: 'Wall run', kind: 'playful', r: 1, cost: 2, hit: 6, times: 3, rnd: true, up: { hit: 8 } },
  hungry:   { name: 'Always hungry', kind: 'playful', r: 1, cost: 1, hab: 4, text: 'Every time you defeat someone: heal {n} and get 1 energy', up: { hab: 7 } },
  kicks:    { name: 'Bunny kicks', kind: 'playful', r: 2, cost: 2, hit: 5, times: 4, up: { hit: 7 } },
  midnight: { name: 'Midnight run', kind: 'playful', r: 2, cost: 1, draw: 3, energy: 1, once: true, up: { cost: 0 } },
  threeam:  { name: 'Three a.m.', kind: 'playful', r: 2, cost: 1, hab: 1, text: 'Draw {n} extra card every turn', up: { cost: 0 } },
  lion:     { name: 'Inner lion', kind: 'playful', r: 3, cost: 2, bold: 3, block: 8, once: true, up: { bold: 4, block: 12 } },
  storm:    { name: 'Zoomie storm', kind: 'playful', r: 3, cost: 2, hit: 7, times: 2, all: true, up: { hit: 10 } },
  whirl:    { name: 'Whirly tail', kind: 'playful', r: 3, cost: 2, hab: 3, text: 'Every card you play also does {n} damage to a random opponent', up: { hab: 4 } },
  frenzy:   { name: 'Total chaos', kind: 'playful', r: 4, cost: 2, hit: 7, each: 1, up: { hit: 9 } },
  ninth:    { name: 'The ninth life', kind: 'playful', r: 5, cost: 9, count: 1, hit: 60, all: true, up: { hit: 80 } },

  bump:     { name: 'Head bump', kind: 'sweet', r: 0, cost: 1, hit: 5, block: 5, up: { hit: 7, block: 7 } },
  treat:    { name: 'Treat time', kind: 'sweet', r: 0, cost: 0, heal: 3, draw: 1, once: true, up: { heal: 6 } },
  biscuits: { name: 'Make biscuits', kind: 'sweet', r: 0, cost: 1, purr: 3, once: true, up: { purr: 4 } },
  whoops:   { name: 'Say sorry', kind: 'sweet', r: 0, cost: 1, block: 6, after: ['devious', { block: 5 }], up: { block: 8, after: ['devious', { block: 7 }] } },
  flop:     { name: 'Belly flop', kind: 'sweet', r: 1, cost: 1, flop: 1, up: { cost: 0 } },
  purr:     { name: 'Purr', kind: 'sweet', r: 1, cost: 1, block: 6, heal: 3, once: true, up: { block: 9, heal: 5 } },
  nap:      { name: 'Cat nap', kind: 'sweet', r: 1, cost: 1, block: 8, draw: 1, up: { block: 11 } },
  lap:      { name: 'Lap time', kind: 'sweet', r: 1, cost: 1, block: 7, stay: 1, up: { block: 10 } },
  loaf:     { name: 'Loaf mode', kind: 'sweet', r: 2, cost: 2, block: 20, up: { block: 27 } },
  motor:    { name: 'Purr motor', kind: 'sweet', r: 2, cost: 1, hab: 1, text: 'Get {n} purr every turn', up: { hab: 2 } },
  puddle:   { name: 'Cuddle puddle', kind: 'sweet', r: 2, cost: 1, hab: 6, text: 'A Full Balou also gives {n} defense and heals 2', up: { hab: 9 } },
  nine:     { name: 'Nine lives', kind: 'sweet', r: 3, cost: 2, heal: 9, block: 9, once: true, up: { heal: 13, block: 12 } },
  eyes:     { name: 'Biggest eyes', kind: 'sweet', r: 3, cost: 1, all: true, charm: 3, dizzy: 2, draw: 1, once: true, up: { cost: 0 } },
  sunbeam:  { name: 'Sunbeam', kind: 'sweet', r: 4, cost: 0, energy: 2, draw: 2, once: true, up: { draw: 3 } },
  home:     { name: 'Home sweet home', kind: 'sweet', r: 5, cost: 2, block: 25, heal: 12, purr: 5, once: true, up: { block: 35, heal: 18 } },

  // What quest cards turn into. quest: they never turn up anywhere else.
  pairsock: { name: 'Pair of socks', kind: 'sweet', r: 3, quest: 1, cost: 1, block: 14, draw: 2, up: { block: 19 } },
  hunter:   { name: 'Master hunter', kind: 'devious', r: 3, quest: 1, cost: 1, hit: 20, charm: 2, up: { hit: 27 } },
  concert:  { name: 'Midnight concert', kind: 'playful', r: 3, quest: 1, cost: 1, hit: 11, all: true, dizzy: 1, up: { hit: 15 } },
  landing:  { name: 'Perfect landing', kind: 'playful', r: 3, quest: 1, cost: 0, block: 9, draw: 1, up: { block: 13 } },
  trophy:   { name: 'Big trophy', kind: 'devious', r: 3, quest: 1, cost: 0, bold: 3, draw: 1, once: true, up: { bold: 4 } },
  dinner2:  { name: 'Second dinner', kind: 'sweet', r: 3, quest: 1, cost: 0, heal: 8, energy: 2, once: true, up: { heal: 12 } },
  valentine:{ name: 'Love letter', kind: 'sweet', r: 3, quest: 1, cost: 1, purr: 5, block: 8, once: true, up: { purr: 7 } },

  bean:     { name: 'Toe bean', kind: 'playful', r: -2, cost: 0, hit: 4, once: true },
  hairball: { name: 'Hairball', kind: 'junk', r: -2, cost: 1, once: true, text: 'Does nothing. Play it to get rid of it' },
  cobweb:   { name: 'Cobweb', kind: 'junk', r: -2, cost: 9, stuck: 1, fades: 1, text: "Can't be played. Gone after this turn" },
  flea:     { name: 'Flea', kind: 'junk', r: -2, cost: 9, stuck: 1, text: "Can't be played. Does 2 damage to Balou at the end of your turn" },
};
// Quests. The card is useless, until its task is done in time; then it turns into the card in `into`. on: what counts (see quest() in trip.js). n: how often. rooms: how much time there is.
const QUESTS = {
  sock:   { name: 'Missing sock', into: 'pairsock', on: 'event', n: 2, rooms: 9, task: n => `Walk into ${n} surprise${n > 1 ? 's' : ''}` },
  mice:   { name: 'Mouse tracks', into: 'hunter', on: 'foe', n: 5, rooms: 6, task: n => `Defeat ${n} opponent${n > 1 ? 's' : ''}` },
  bell:   { name: 'Silent bell', into: 'concert', on: 'full', n: 3, rooms: 6, task: n => `Make ${n} Full Balou${n > 1 ? 's' : ''}` },
  vase:   { name: 'Priceless vase', into: 'landing', on: 'clean', n: 1, rooms: 7, task: () => 'Win a fight without losing Health' },
  wanted: { name: 'Wanted poster', into: 'trophy', on: 'big', n: 1, rooms: 9, task: () => 'Beat big trouble or a boss' },
  lunch:  { name: 'Empty lunchbox', into: 'dinner2', on: 'treat', n: 2, rooms: 7, task: n => `Eat ${n} treat${n > 1 ? 's' : ''} in a fight` },
  heart:  { name: 'Unsent letter', into: 'valentine', on: 'sweet', n: 9, rooms: 6, task: n => `Play ${n} sweet card${n > 1 ? 's' : ''}` },
};
for (const id in QUESTS) CARDS['q' + id] = { name: QUESTS[id].name, kind: 'quest', r: -2, cost: 9, stuck: 1, q: id };
const CARD_POOL = Object.keys(CARDS).filter(k => CARDS[k].r >= 0 && !CARDS[k].quest);
const STARTER = ['swat', 'swat', 'swat', 'swat', 'puff', 'puff', 'puff', 'puff', 'skitter', 'blink'];
const SIDES = { devious: '#b79be0', playful: '#8fd07a', sweet: '#f7a8c4', junk: '#b9ae9c', quest: '#6fb8c8' };

/* ---------- opponents ---------- */
// They repeat their moves in order. from: where the list starts again. rage: a second list, below half Health.
// Moves: hit, times, guard (Defense), all (guard for everyone), bold, wet, dizzy, steal, give [card, how many], eat (cards from your deck, until it is defeated),
//   call (a helper), drain (heals itself), flee, sleep, wind (gets ready; deal that much damage this turn and it stumbles).
// Traits: spikes, flutter (the first hit every turn misses), bounce (Defense after every hit), wakes, again (gets up once), cap (loses at most this part of its Health in a turn), grow (stronger every turn), pop (always loses 1).
const FOES = {
  mouse:    { name: 'Cellar mouse', hp: [9, 11], moves: [{ hit: 3 }, { hit: 2, bold: 1 }] },
  goose:    { name: 'Goose', hp: [24, 28], moves: [{ hit: 6 }, { hit: 3, times: 2 }, { hit: 5, guard: 5 }] },
  squirrel: { name: 'Squirrel', hp: [13, 16], moves: [{ hit: 5 }, { hit: 2, times: 2 }, { guard: 6 }] },
  magpie:   { name: 'Magpie', hp: [22, 25], moves: [{ hit: 4, steal: 6 }, { hit: 4, steal: 6 }, { guard: 8 }, { flee: 1 }], about: 'Flies off with your coins on turn 4' },
  sleeper:  { name: 'Sleepy dog', hp: [36, 40], wakes: 1, moves: [{ sleep: 1 }, { sleep: 1 }, { sleep: 1 }, { hit: 13 }, { hit: 9, dizzy: 1 }], from: 3, about: 'Wakes up when you touch him, or after 3 turns' },
  hedgehog: { name: 'Hedgehog', hp: [26, 30], spikes: 2, moves: [{ guard: 8 }, { hit: 8 }, { hit: 6, guard: 5 }], about: 'Every hit hurts Balou too. Yarn and attacking everyone is safe' },
  moth:     { name: 'Lamp moth', hp: [16, 19], flutter: 1, moves: [{ hit: 5, dizzy: 1 }, { hit: 7 }], about: 'The first hit every turn misses' },
  spider:   { name: 'Spider', hp: [28, 32], moves: [{ give: ['cobweb', 2], hit: 4 }, { hit: 9 }, { hit: 6, guard: 5 }], about: 'Puts cobwebs in your cards' },
  dog:      { name: 'Barky dog', hp: [38, 42], moves: [{ hit: 7, dizzy: 1 }, { hit: 11 }, { hit: 5, times: 2 }] },

  cloud:    { name: 'Steam cloud', hp: [40, 45], moves: [{ wet: 2, hit: 7 }, { hit: 13 }, { hit: 5, times: 3 }] },
  frog:     { name: 'Bath frog', hp: [44, 49], moves: [{ eat: 2, hit: 6 }, { hit: 14 }, { hit: 8, guard: 8 }], about: 'Swallows cards. Defeat him to get them back' },
  duck:     { name: 'Rubber duck', hp: [34, 38], bounce: 2, moves: [{ hit: 10 }, { hit: 4, times: 2, wet: 1 }, { bold: 2 }], about: 'Gets 2 Defense after every hit' },
  crab:     { name: 'Pipe crab', hp: [42, 47], moves: [{ guard: 14 }, { hit: 7, times: 2 }, { hit: 15 }] },
  bubble:   { name: 'Soap bubble', hp: [3, 3], pop: 1, moves: [{ guard: 7, all: 1 }, { hit: 6 }], about: 'Loses only 1 with every hit' },
  bat:      { name: 'Towel bat', hp: [32, 36], flutter: 1, moves: [{ hit: 8, drain: 8 }, { hit: 5, times: 2 }], about: 'The first hit every turn misses' },

  eel:      { name: 'Electric eel', hp: [38, 42], moves: [{ hit: 9, dizzy: 1 }, { hit: 4, times: 3 }, { hit: 7, guard: 7 }] },
  sponge:   { name: 'Grumpy sponge', hp: [44, 50], moves: [{ hit: 6, drain: 10 }, { hit: 13, wet: 1 }, { guard: 12, bold: 1 }], about: 'Soaks itself full of Health again' },
  shark:    { name: 'Wind-up shark', hp: [42, 46], moves: [{ wind: 15 }, { hit: 21 }, { hit: 6, times: 2 }], about: 'Deal enough damage while it winds up, and it stops' },

  toaster:  { name: 'Angry toaster', hp: [56, 62], moves: [{ wind: 18, guard: 6 }, { hit: 13, times: 2 }, { hit: 10 }], about: 'Deal enough damage while it heats up, and the toast burns' },
  alarm:    { name: 'Alarm clock', hp: [60, 66], moves: [{ hit: 6 }, { wind: 22 }, { hit: 28, dizzy: 2 }], about: 'Deal enough damage before it rings, and it forgets to' },
  ember:    { name: 'Ember', hp: [30, 34], grow: 2, moves: [{ hit: 7 }, { hit: 3, times: 2 }], about: 'Gets stronger every turn. Be quick' },
  dryer:    { name: 'Hair dryer', hp: [58, 64], moves: [{ hit: 6, times: 2, give: ['hairball', 1] }, { hit: 16, dizzy: 1 }, { guard: 14, bold: 2 }] },
  tick:     { name: 'Flea circus', hp: [46, 50], moves: [{ give: ['flea', 1], hit: 8 }, { hit: 3, times: 5 }, { hit: 10, guard: 8 }], about: 'Fleas stay in your cards for the rest of the fight' },

  iron:     { name: 'Flat iron', hp: [58, 64], moves: [{ hit: 15 }, { guard: 12, bold: 2 }, { hit: 8, times: 2 }] },
  kettle:   { name: 'Whistling kettle', hp: [54, 60], moves: [{ hit: 9, guard: 8 }, { wind: 20 }, { hit: 25, wet: 2 }], about: 'Deal enough damage before it boils, and it cools down' },
  fan:      { name: 'Old fan', hp: [50, 56], flutter: 1, moves: [{ eat: 2, hit: 9 }, { hit: 4, times: 4 }, { hit: 15 }], about: 'Blows your cards away and the first hit every turn misses' },
  bulb:     { name: 'Hot bulb', hp: [36, 40], grow: 1, moves: [{ hit: 8, dizzy: 1 }, { hit: 11 }], about: 'Glows brighter and stronger every turn' },

  raccoon:  { name: 'Raccoon', hp: [76, 83], big: true, moves: [{ hit: 10, steal: 8 }, { bold: 2, guard: 9 }, { hit: 6, times: 3 }] },
  gander:   { name: 'Angry gander', hp: [72, 78], big: true, moves: [{ bold: 2 }, { hit: 14 }, { hit: 4, times: 3 }] },
  possum:   { name: 'Possum', hp: [49, 54], big: true, again: 1, moves: [{ hit: 12 }, { hit: 7, guard: 8 }, { hit: 8, times: 2 }], about: 'Plays dead, then gets up once more' },
  swan:     { name: 'The swan', hp: [125, 134], big: true, moves: [{ hit: 9, times: 2 }, { bold: 3, guard: 12 }, { hit: 21, dizzy: 1 }] },
  octopus:  { name: 'Plumbing octopus', hp: [132, 141], big: true, moves: [{ hit: 3, times: 6 }, { wet: 2, give: ['cobweb', 2], hit: 9 }, { guard: 14, bold: 1 }, { hit: 23 }], about: 'Has more arms than is fair' },
  robovac:  { name: 'Robot vacuum', hp: [180, 192], big: true, moves: [{ hit: 19 }, { eat: 3, guard: 14 }, { hit: 8, times: 3 }, { bold: 2, guard: 10 }], about: 'Sucks up cards. Defeat it to get them back' },
  mecha:    { name: 'Wind-up mouse', hp: [168, 180], big: true, grow: 1, moves: [{ hit: 14 }, { hit: 6, times: 3 }, { wind: 36, guard: 10 }, { hit: 36 }], about: 'Gets stronger every turn. Hit it hard while it winds up' },

  turtle:   { name: 'Snapping turtle', hp: [118, 126], big: true, spikes: 2, moves: [{ guard: 18, bold: 1 }, { hit: 18 }, { hit: 7, times: 2 }, { wind: 24, guard: 10 }, { hit: 28 }], about: 'Every hit on his shell hurts Balou too' },
  sewing:   { name: 'The sewing machine', hp: [175, 187], big: true, moves: [{ hit: 4, times: 5 }, { give: ['cobweb', 3], guard: 14 }, { hit: 23 }, { hit: 11, bold: 2 }], about: 'Leaves threads all over your cards' },
  sphinx:   { name: 'The stone guardian', hp: [240, 250], big: true, moves: [{ guard: 24, bold: 2 }, { hit: 24 }, { hit: 9, times: 3 }, { wind: 50, guard: 10 }, { hit: 50 }], about: 'Has not moved in a thousand years. Until now' },
  twin:     { name: 'The shadow twin', hp: [205, 215], big: true, flutter: 1, moves: [{ hit: 11, times: 2 }, { hit: 7, times: 4 }, { dizzy: 2, guard: 18 }, { hit: 30 }], about: 'Moves just like Balou. The first hit every turn misses' },

  gosling:  { name: 'Gosling', hp: [12, 14], moves: [{ hit: 3 }, { guard: 4, all: 1 }] },
  bulldog:  { name: 'Old bulldog', hp: [125, 125], big: true, moves: [{ hit: 10, dizzy: 1 }, { guard: 14, bold: 2 }, { hit: 6, times: 3 }, { wind: 24 }, { hit: 24 }], about: 'When he crouches, hit him hard enough and he falls over' },
  mother:   { name: 'Mother goose', hp: [98, 98], big: true, moves: [{ hit: 11 }, { call: 'gosling', guard: 8 }, { hit: 5, times: 3 }], rage: [{ hit: 16 }, { hit: 6, times: 3 }, { bold: 2, call: 'gosling' }], about: 'Calls her goslings. Very cross below half Health' },
  washer:   { name: 'The washing machine', hp: [215, 215], big: true, moves: [{ eat: 4, wet: 2 }, { hit: 6, times: 3 }, { hit: 12, give: ['hairball', 2] }, { wind: 34, guard: 12 }, { hit: 9, times: 4 }], about: 'Washes your cards. The spin comes after the wind-up' },
  croc:     { name: 'Bathtub crocodile', hp: [225, 225], big: true, moves: [{ hit: 15 }, { hit: 8, times: 2, wet: 2 }, { wind: 32 }, { hit: 38 }], rage: [{ hit: 10, times: 2, drain: 10 }, { wind: 32, guard: 12 }, { hit: 40 }], about: 'Do not let that mouth close' },
  vacuum:   { name: 'The vacuum cleaner', hp: [330, 330], big: true, moves: [{ eat: 3, hit: 11 }, { hit: 6, times: 4 }, { wind: 45, guard: 16 }, { hit: 40 }, { give: ['hairball', 2], bold: 2 }], rage: [{ hit: 9, times: 3 }, { eat: 4, bold: 2 }, { wind: 50, guard: 16 }, { hit: 43 }], about: 'The loudest thing in the world' },
  boiler:   { name: 'The old boiler', hp: [295, 295], big: true, grow: 1, moves: [{ hit: 15 }, { call: 'ember', guard: 14 }, { hit: 5, times: 4 }, { wind: 45 }, { hit: 32, wet: 2 }], about: 'The pressure rises every turn' },
  ratking:  { name: 'The rat king', hp: [118, 118], big: true, moves: [{ hit: 9, steal: 10 }, { call: 'mouse', guard: 8 }, { hit: 4, times: 4 }, { bold: 3, guard: 10 }, { hit: 16 }], about: 'Taxes everybody, and his mice always come when he calls' },
  drain:    { name: 'The thing in the drain', hp: [203, 203], big: true, moves: [{ give: ['hairball', 2], hit: 10 }, { hit: 6, times: 3 }, { eat: 3, guard: 16 }, { hit: 24, dizzy: 1 }], rage: [{ hit: 9, times: 3 }, { give: ['hairball', 2], bold: 2 }, { hit: 28, drain: 14 }], about: 'Nobody ever cleaned the drain. It grew' },
  dragon:   { name: 'The pipe dragon', hp: [299, 299], big: true, moves: [{ hit: 16 }, { hit: 6, times: 4 }, { wind: 45, guard: 14 }, { hit: 40, wet: 1 }, { guard: 20, bold: 2 }], rage: [{ hit: 8, times: 4 }, { wind: 50, guard: 14 }, { hit: 45 }], about: 'All the pipes of the house, and they are angry' },
  firstcat: { name: 'The First Cat', hp: [468, 468], big: true, again: 1, cap: .3, moves: [{ hit: 20, dizzy: 1 }, { hit: 7, times: 4 }, { bold: 2, guard: 24 }, { wind: 65, guard: 14 }, { hit: 58 }], rage: [{ hit: 10, times: 3 }, { hit: 20, drain: 30 }, { give: ['cobweb', 3], bold: 2 }, { hit: 36 }], about: 'Loses at most 30% of its Health a turn, and gets up once more' },
};
// Three long floors and a short last one, as in the great card dungeons. rooms: how many, and the last one is the boss. hp and hit: how much stronger everybody is there than in the list above. deep: how much more on every next level. path: a floor without choices.
// The third boss opens the next level. The last floor is for those who dare.
const FLOORS = [
  { name: 'The cellar', hp: 1.3, hit: 1.27, deep: .004, rooms: 16, easy: [['goose'], ['squirrel', 'squirrel'], ['mouse', 'mouse', 'mouse'], ['magpie'], ['moth']], hard: [['sleeper'], ['hedgehog'], ['dog'], ['spider'], ['magpie', 'squirrel'], ['goose', 'mouse'], ['moth', 'moth'], ['squirrel', 'mouse', 'mouse'], ['hedgehog', 'mouse']], elite: ['raccoon', 'gander', 'possum'], boss: ['bulldog', 'mother', 'ratking'] },
  { name: 'The old baths', hp: 1.52, hit: 1.35, deep: .004, rooms: 16, easy: [['cloud'], ['duck'], ['frog'], ['bat'], ['crab'], ['eel'], ['shark']], hard: [['duck', 'bubble'], ['crab', 'bubble'], ['cloud', 'spider'], ['frog', 'moth'], ['bat', 'bat'], ['duck', 'duck'], ['sponge', 'bubble'], ['eel', 'duck'], ['shark', 'bat'], ['sponge', 'eel']], elite: ['swan', 'octopus', 'turtle'], boss: ['washer', 'croc', 'drain'] },
  { name: 'The boiler room', hp: 2.06, hit: 1.69, rooms: 16, easy: [['toaster'], ['alarm'], ['dryer'], ['ember', 'ember'], ['iron'], ['kettle'], ['fan']], hard: [['toaster', 'ember'], ['alarm', 'bat'], ['tick', 'ember'], ['dryer', 'cloud'], ['ember', 'ember', 'ember'], ['toaster', 'bubble'], ['iron', 'bulb'], ['fan', 'tick'], ['kettle', 'ember'], ['bulb', 'bulb']], elite: ['robovac', 'mecha', 'sewing'], boss: ['vacuum', 'boiler', 'dragon'] },
  { name: 'The First Temple', hp: 1.66, hit: 1.45, deep: .008, path: ['rest', 'shop', 'elite', 'boss'], elite: ['sphinx', 'twin'], boss: ['firstcat'] },
];

/* ---------- lucky charms: they work until the end of the run ---------- */
// b: a bonus, the same as from things at home. Everything else is built into trip.js. boss: only from a boss.
const CHARMS = {
  scarf: { name: 'Red scarf', b: { hp: 8 } }, bell: { name: 'Shiny bell', b: { dizzy: 1 } }, sock: { name: 'Lost sock', b: { fluff: 5 } },
  button: { name: 'Lucky button', b: { luck: 2 } }, stone: { name: 'Warm stone', b: { heal: 4 } }, tin: { name: 'Tuna tin', b: { energy: 1 } },
  ribbon: { name: 'Gold ribbon', b: { bold: 1 } }, marble: { name: 'Glass marble', b: { draw: 2 } }, magnet: { name: 'Coin magnet', b: { fishy: 40 } },
  zip: { name: 'Zipped bag', text: 'Keep half of the loot if Balou fails, and all of it if he slips out' },
  acorn: { name: 'Hollow acorn', text: 'The first time a fight hurts him, draw 2 cards' },
  needle: { name: 'Knitting needle', text: 'Every tangle is 1 stronger' },
  plume: { name: 'Grey feather', text: 'Playful cards deal 2 more damage' },
  thimble: { name: 'Silver thimble', text: 'Sweet cards give 2 more Defense' },
  number: { name: 'Number nine', text: 'Every ninth card counts twice' },
  candle: { name: 'Candle stub', text: 'A Full Balou draws 1 more card' },
  mirror: { name: 'Pocket mirror', text: 'A Full Balou gives 6 Defense' },
  whistle: { name: 'Tin whistle', text: 'A Full Balou deals 6 damage to everyone' },
  umbrella: { name: 'Doll umbrella', text: 'Balou never gets wet' },
  lunchbox: { name: 'Lunchbox', text: 'Carry 2 more treats. Comes with 2' },
  gravy: { name: 'Gravy boat', text: 'Every treat also heals 6' },
  coupon: { name: 'Old coupon', text: 'The trader is 30% cheaper' },
  slipper: { name: 'Left slipper', text: 'No Defense at the end of a turn? Get 6' },
  pebble: { name: 'Smooth pebble', text: 'Start every fight with 3 purr' },
  blanket: { name: 'Tiny blanket', text: 'Heal 12 before big trouble and bosses' },
  hook: { name: 'Fish hook', text: '3 coins for everyone you defeat' },
  postcard: { name: 'Postcard', text: 'A sunny spot also makes a random card better' },
  brush: { name: 'Soft brush', text: 'Hairballs, cobwebs and fleas turn into Defense: 5 for each' },
  capcrown: { name: 'Bottle cap crown', boss: 1, text: '1 more energy every turn. Opponents start with 2 Strength' },
  velvet: { name: 'Velvet cushion', boss: 1, text: 'Draw 1 more card every turn' },
  sack: { name: 'Giant sack', boss: 1, text: '1 more find after every fight. 10 less Health' },
  spare: { name: 'Spare life', boss: 1, text: 'Get up once with half Health' },
  biscuit: { name: 'Golden biscuit', boss: 1, text: '20 more Health, and heal everything' },
  twin: { name: 'Twin bell', boss: 1, text: 'The first attack every turn hits once more' },
  lantern: { name: 'Moon lantern', boss: 1, text: 'A Full Balou gives 1 more energy' },
};

/* ---------- treats: eaten during a fight, for free ---------- */
const TREATS = {
  tuna:    { name: 'Tuna chunk', energy: 2 },
  shrimps: { name: 'Fried shrimp', heal: 14 },
  cheese:  { name: 'Cheese cube', draw: 3 },
  leaf:    { name: 'Catnip leaf', bold: 2 },
  noodle:  { name: 'Long noodle', tangle: 6, all: true },
  milk:    { name: 'Saucer of milk', block: 15 },
  sausage: { name: 'Hot sausage', hit: 14, all: true },
  cream:   { name: 'Whipped cream', charm: 3, all: true },
  jerky:   { name: 'Smoked jerky', sneak: 1, draw: 1 },
  soup:    { name: 'Hot soup', purr: 5 },
  cookie:  { name: 'Star cookie', free: 1, rare: 1 },
};

/* ---------- surprises ---------- */
// What an option can do: hp, max (courage for the run), fish, find (its luck), treat, card, rare (a good card), junk, improve, forget, charm.
// quest: a quest card. risk: the chance that `lose` happens instead.
const EVENTS = [
  { title: 'A leaking pipe', text: 'Something shiny lies on the other side of the spray.', options: [
    { label: 'Dash through the water', note: 'Lose 6 Health, get a find', hp: -6, find: 1 }, { label: 'Wait on a dry ledge', note: 'Heal 8', hp: 8 }] },
  { title: 'A hidden market', text: 'A stall full of odd little things. The owner likes cats.', options: [
    { label: 'Pay 15 coins', note: 'Get a find, with extra luck', fish: -15, find: 3 }, { label: 'Look cute', note: 'Get 8 coins and a treat', fish: 8, treat: 1 }] },
  { title: 'A cardboard box', text: 'It is empty. It is perfect.', options: [
    { label: 'Climb in', note: 'Learn In the box', card: 'hide' }, { label: 'Nap in it', note: 'Heal 10', hp: 10 }] },
  { title: 'The night guard', text: 'On a break, with a sandwich and a free hand.', options: [
    { label: 'Accept the pats', note: 'Heal 12', hp: 12 }, { label: 'Take the sandwich', note: 'Get 18 coins, lose 4 Health', fish: 18, hp: -4 }] },
  { title: 'An open lunchbox', text: 'It smells of chicken. Balou is already drooling.', options: [
    { label: 'Eat all of it', note: 'Heal 16', hp: 16 }, { label: 'Save some for later', note: 'Get 2 treats. Balou sighs', treat: 2 }] },
  { title: 'A cat in the puddle', text: 'It looks just like Balou. It copies everything he does!', options: [
    { label: 'Practise together', note: 'Two random cards get better', improve: 2 }, { label: 'Swat it', note: 'Forget one Swat', forget: 'swat' }] },
  { title: 'A very long curtain', text: 'It goes all the way up. Nobody is looking.', options: [
    { label: 'Climb it', note: 'A good card, or lose 8 Health', risk: .35, rare: 1, lose: { hp: -8, then: 'Rrrrrip. Balou came down with the curtain.' } }, { label: 'Hide behind it', note: 'Learn Into the dark', card: 'shadows' }] },
  { title: 'Someone left the tap on', text: 'Drip. Drip. Drip. Balou can not look away.', options: [
    { label: 'Fight the drip', note: 'Learn Tail chase', card: 'tail' }, { label: 'Drink from it', note: 'Get 6 more Health for this run', max: 6 }] },
  { title: 'A glass on the edge', text: 'It stands right on the edge of the table. It is asking for it.', options: [
    { label: 'Push it off', note: 'Learn Knock it over, and get 6 coins', card: 'knock', fish: 6 }, { label: 'Walk away', note: 'Get 5 more Health. That is growth', max: 5 }] },
  { title: 'The wool shop', text: 'Baskets and baskets of yarn. Is this heaven?', options: [
    { label: 'Roll in it', note: "Learn Cat's cradle, and get a hairball", card: 'cradle', junk: 'hairball' }, { label: 'Take one thread', note: 'Learn Loose thread', card: 'thread' }] },
  { title: 'A strange button', text: 'It is big and red. A sign says "Please do not".', options: [
    { label: 'Press it', note: 'A lucky charm, or lose 9 Health', risk: .4, charm: 1, lose: { hp: -9, then: 'An alarm! Balou hides under a shelf until it stops.' } }, { label: 'Sit on it', note: 'Nothing happens. Get 10 coins', fish: 10 }] },
  { title: 'The lost kitten', text: 'It is very small and it can not find the stairs.', options: [
    { label: 'Show it the way', note: 'Lose 5 Health, a card gets better', hp: -5, improve: 1, then: 'It waves with a tiny paw. Balou feels three metres tall.' }, { label: 'Give it a cuddle', note: 'Learn Make biscuits', card: 'biscuits' }] },
  { title: 'An unguarded fish', text: 'One whole fish on a plate. This is a trap. It is a delicious trap.', options: [
    { label: 'Eat the trap', note: 'Heal 20, or get a flea', risk: .5, hp: 20, lose: { hp: 8, junk: 'flea', then: 'Tasty! But now something itches.' } }, { label: 'Take only the plate', note: 'Get 14 coins', fish: 14 }] },
  { title: 'The scratching wall', text: 'Generations of cats have left their marks here.', options: [
    { label: 'Sharpen the claws', note: 'Lose 4 Health, a card gets better', hp: -4, improve: 1 }, { label: 'Read the marks', note: 'Forget one Puff up', forget: 'puff' }] },
  { title: 'A notice board', text: 'Lost, found, wanted, for sale. One note smells of fish.', options: [
    { label: 'Take a note', note: 'Get a quest card and a treat', quest: 1, treat: 1 }, { label: 'Eat the fishy one', note: 'Heal 9', hp: 9, then: 'It was only paper. It was still delicious.' }] },
];

/* ---------- what everybody packs before the way down ---------- */
const PACKS = {
  mickey: [
    { label: 'A Red scarf', note: '8 more Health for this run', charm: 'scarf', say: 'It is cold down there. Wear it.' },
    { label: 'A bit of practice', note: 'Two random cards get better', improve: 2, say: 'Again. And now with your claws in.' },
    { label: 'Less luggage', note: 'Forget a Swat and a Puff up', forget: ['swat', 'puff'], say: 'You do not need all of that.' },
    { label: 'A warm meal to go', note: 'Get 2 Fried shrimps', treats: ['shrimps', 'shrimps'], say: 'For later. LATER, Balou.' }],
  felix: [
    { label: 'Something shiny!', note: 'A good card, and a hairball', rare: 1, junk: 'hairball', say: 'I found it! I also may have licked it!' },
    { label: 'ALL the treats', note: 'Get 3 random treats', treat: 3, say: 'I wanted to eat them. I am very strong.' },
    { label: 'A secret charm', note: 'A random charm, 8 less Health', charm: 1, max: -8, say: 'Ask me where I got it! Actually, do not!' },
    { label: 'A race down the stairs', note: 'Learn 2 random playful cards', learn: ['playful', 2], say: 'Last one down is a goose!' }],
  balou: [
    { label: 'Eat the packed lunch now', note: '5 more Health. It is gone already', max: 5, say: 'What lunch?' },
    { label: 'Check the sofa for coins', note: 'Get 15 coins', fish: 15, say: 'Finders keepers.' }],
};

/* ---------- the big gifts: one on every new floor, and each one changes how the rest of the run is played ---------- */
// Everything they do is built into trip.js. who: Mickey (m) or Felix (f) would pick it. long: not on the last floor, where there is no time left to enjoy it.
const GIFTS = {
  gloves:  { name: 'Boxing gloves', who: 'f', text: 'Every Swat costs no energy. Get 2 more Swats' },
  loom:    { name: "Grandma's yarn", who: 'm', text: 'Every attack also gives 2 tangle to everyone it hits' },
  fort:    { name: 'Pillow fort', who: 'm', text: 'Defense he has left stays for the next turn, and he gets 4 more every turn' },
  shadow:  { name: 'Second shadow', who: 'f', text: 'The first card every turn works twice, but draw 1 card less' },
  beans:   { name: 'Jar of toe beans', who: 'f', text: 'Get 2 toe beans every turn: free cards that do 4 damage' },
  clock:   { name: 'Broken alarm clock', who: 'm', text: '1 more energy every turn, but draw 1 card less' },
  mask:    { name: 'Two-faced mask', who: 'm', text: 'A Full Balou needs only 2 kinds of cards instead of 3' },
  sweater: { name: 'Prickly sweater', who: 'm', text: 'Everyone who hits Balou takes 9 damage for every hit' },
  horn:    { name: 'Megaphone', who: 'f', text: 'Attacks on one opponent hit everybody. Start every fight with 2 strength' },
  nose:    { name: 'Treasure nose', who: 'f', text: 'Every fight gives a find for sure, and 50% more coins', long: 1 },
  pencil:  { name: 'Golden pencil', who: 'm', text: '4 random cards get better, and every new card is better right away', long: 1 },
  snacks:  { name: 'Bottomless snack box', who: 'f', text: 'Every fight gives a treat, and treats work twice' },
  wild:    { name: 'Wild side', who: 'f', text: 'Balou does 60% more damage, but also takes 15% more' },
  engine:  { name: 'Purr engine', who: 'm', text: 'Start every fight with 5 purr, and getting hurt takes none away' },
};

/* ---------- house rules: from level 2 on, every level is different ---------- */
const RULES = [
  { id: 'party', name: 'Leftover party', text: 'Every fight gives a treat. Opponents have 10% more Health' },
  { id: 'leaks', name: 'Leaky pipes', text: 'Balou starts every fight wet. 20% more coins' },
  { id: 'echo', name: 'Echoing halls', text: 'A Full Balou draws 1 more card. Opponents start with some Defense' },
  { id: 'moon', name: 'Full moon', text: 'The first card of every fight is free. Opponents start with 1 Strength' },
  { id: 'dust', name: 'Dusty corners', text: 'Every fight starts with a hairball in your cards. More luck with finds' },
  { id: 'market', name: 'Market day', text: 'Traders are 30% cheaper. Naps heal less' },
  { id: 'crowd', name: 'Full house', text: 'Big trouble has 20% more Health, and gives 1 more find' },
];
const rulesAt = depth => depth < 1 ? [] : Array.from({ length: Math.min(3, 1 + Math.floor((depth - 1) / 4)) }, (_, i) => RULES[(depth - 1 + i * 2) % RULES.length]);
