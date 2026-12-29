// The game's content and numbers. Change things here to rebalance the game or rewrite the texts.
// pieces: how many puzzle pieces it takes to go up to this rarity. cost: coins for level 1 and level 100 of this rarity.
// from: how far Balou must be before pieces show up at all. One step is one room in Nine Lives Below.
// color is for frames, text is the same colour made dark enough to read.
const RARITY = [
  { name: 'Common', color: '#8b9096', text: '#5d6268', cost: [5, 25], pieces: 1, from: 0 },
  { name: 'Rare', color: '#3aa04a', text: '#23752f', cost: [30, 60], pieces: 3, from: 0 },
  { name: 'Ultra rare', color: '#8f45cf', text: '#7a35b5', cost: [60, 100], pieces: 5, from: 0 },
  { name: 'Epic', color: '#e6a800', text: '#8a6200', cost: [100, 160], pieces: 8, from: 2 },
  { name: 'Legendary', color: '#d62828', text: '#b51d1d', cost: [170, 270], pieces: 12, from: 4 },
  { name: 'Godlike', color: '#ff63b8', text: '#c01873', cost: [300, 500], pieces: 20, from: 5 },
];
const PIECE_PRICE = [0, 150, 300, 600, 1200, 0];   // gold coins for one piece, by rarity. 0: not for sale, so godlike pieces can only be found
const TRADE_UP_TO = 4;   // three pieces of one rarity become one piece of the next, up to legendary. Godlike can only be found.
// Chance of each rarity, better the further Balou gets. Before luck. The numbers are weights and need not add up to 100.
const ODDS = [[62, 27, 8, 2.5, .5, .03], [54, 30, 11, 4, 1, .06], [45, 32, 15, 6, 2, .1], [36, 32, 20, 9, 3, .2], [26, 32, 24, 13, 5, .4]];

const SLOTS = [['wall', 'Walls'], ['rug', 'Rugs'], ['bed', 'Beds'], ['corner', 'Climbing'], ['plant', 'Plants'], ['art', 'Wall decor'], ['toy', 'Toys'], ['collar', 'Collars'], ['cape', 'Hats and capes'], ['boots', 'Boots'], ['food', 'Food']];
const CAN_BE_EMPTY = ['corner', 'plant', 'art', 'collar', 'cape', 'boots'];
const GEAR = ['collar', 'cape', 'boots'];
// Items with r: -1 belong to Balou from the start.
const ITEMS = [
  ['wall', 'teal', 'Teal', -1], ['wall', 'berry', 'Berry dots', 0], ['wall', 'honey', 'Honey stripes', 1], ['wall', 'forest', 'Forest', 1], ['wall', 'stars', 'Starry night', 2], ['wall', 'aurora', 'Northern lights', 3], ['wall', 'palace', 'Golden palace', 4], ['wall', 'galaxy', 'Galaxy', 5],
  ['rug', 'oval', 'Red rug', -1], ['rug', 'mat', 'Door mat', 0], ['rug', 'fishrug', 'Big fish', 1], ['rug', 'paw', 'Paw print', 2], ['rug', 'rainbow', 'Rainbow rug', 2], ['rug', 'moon', 'Moon rug', 3], ['rug', 'sunrug', 'Sun rug', 4],
  ['bed', 'cushion', 'Cushion', -1], ['bed', 'box', 'Cardboard box', 0], ['bed', 'basket', 'Basket', 1], ['bed', 'laundry', 'Laundry basket', 1], ['bed', 'hammock', 'Hammock', 2], ['bed', 'royal', 'Royal cat bed', 3], ['bed', 'ship', 'Pirate ship', 4], ['bed', 'cloudbed', 'Cloud bed', 5],
  ['corner', 'shelf', 'Box tower', 0], ['corner', 'post', 'Scratching post', 1], ['corner', 'bridge', 'Rope bridge', 2], ['corner', 'castle', 'Cat castle', 3], ['corner', 'tower', 'Golden cat tree', 4],
  ['plant', 'grass', 'Cat grass', 0], ['plant', 'palm', 'Palm', 1], ['plant', 'cactus', 'Cactus', 0], ['plant', 'cherry', 'Cherry tree', 2], ['plant', 'bonsai', 'Old bonsai', 3], ['plant', 'lifetree', 'Tree of wonder', 4],
  ['art', 'picture', 'Fish picture', 0], ['art', 'lights', 'Fairy lights', 1], ['art', 'clock', 'Cat clock', 2], ['art', 'moonlamp', 'Moon lamp', 3], ['art', 'golden', 'Golden Balou', 4],
  ['toy', 'dragonfly', 'Dragonfly', -1], ['toy', 'feather', 'Feather', 0], ['toy', 'yarn', 'Yarn ball', 0], ['toy', 'mouse', 'Toy mouse', 1], ['toy', 'butterfly', 'Butterfly', 2], ['toy', 'ufo', 'Tiny UFO', 3], ['toy', 'star', 'Shooting star', 4],
  ['collar', 'oldcollar', 'Old collar', 0], ['collar', 'bellcollar', 'Bell collar', 1], ['collar', 'fishbone', 'Fishbone collar', 2], ['collar', 'starcollar', 'Star collar', 3], ['collar', 'heartcollar', 'Heart of gold', 4],
  ['cape', 'bandana', 'Red bandana', 0], ['cape', 'strawhat', 'Straw hat', 1], ['cape', 'wizard', 'Wizard hat', 2], ['cape', 'mooncape', 'Moonlight cape', 3], ['cape', 'crown', 'Crown of Nine Lives', 4], ['cape', 'halo', 'Halo of the First Cat', 5],
  ['boots', 'socks', 'Woolly socks', 0], ['boots', 'rainboots', 'Rain boots', 1], ['boots', 'booties', 'Leather booties', 2], ['boots', 'moonboots', 'Moon boots', 3], ['boots', 'thunder', 'Thunder paws', 4], ['boots', 'cloudboots', 'Cloud steps', 5],
  ['food', 'kibble', 'Kibble', -1], ['food', 'sardine', 'Sardine', 0], ['food', 'tuna', 'Tuna steak', 1], ['food', 'chicken', 'Roast chicken', 2], ['food', 'shrimp', 'Shrimp feast', 3], ['food', 'cake', 'Golden fish cake', 4], ['food', 'stardust', 'Stardust salmon', 5],
].map(([slot, id, name, r]) => ({ slot, id, name, r }));
// Furniture and toys: a passive bonus in Nine Lives Below, for as long as it is in use at home.
const BONUS = {
  palace: { keep: 1, hp: 3 }, mat: { hp: 1 }, shelf: { hp: 1 }, bridge: { pounce: 1, hp: 3 }, lifetree: { bloom: 1, hp: 4 },
  berry: { hp: 1 }, honey: { hp: 2 }, forest: { hp: 2 }, stars: { luck: 1 }, aurora: { luck: 2 }, galaxy: { still: 1, hp: 5 },
  fishrug: { fishy: 25 }, paw: { swat: 1 }, rainbow: { hp: 4 }, moon: { hp: 5 }, sunrug: { sun: 1, hp: 3 },
  box: { hp: 2 }, basket: { hp: 4 }, laundry: { hp: 2, fluff: 2 }, hammock: { heal: 2 }, royal: { train: 1 }, ship: { plunder: 1, hp: 5 }, cloudbed: { hp: 10, revive: 1 },
  post: { pounce: 1 }, castle: { fluff: 4 }, tower: { perch: 1 },
  grass: { heal: 1 }, palm: { hp: 3 }, cactus: { hp: 1 }, cherry: { heal: 2 }, bonsai: { heal: 2, hp: 3 },
  picture: { fishy: 20 }, lights: { dizzy: 1 }, clock: { fluff: 3 }, moonlamp: { luck: 2 }, golden: { gold: 1, hp: 4 },
  feather: { hp: 1 }, yarn: { fluff: 1 }, mouse: { pounce: 1 }, butterfly: { swat: 1 }, ufo: { train: 1 }, star: { wish: 1 },
};
// Gear: a power you tap during a fight. It costs no energy.
// wait: turns until it can be used again, 0 means once per fight. The rest works like on a card, see trip.js.
const POWERS = {
  oldcollar: { name: 'Shake it off', text: '4 fluff', wait: 0, block: 4 }, bellcollar: { name: 'Jingle', text: 'Make everyone dizzy', wait: 0, all: 1, dizzy: 1 }, fishbone: { name: 'Treasure nose', text: '4 coins and draw 1 card', wait: 4, fish: 4, draw: 1 },
  starcollar: { name: 'Star power', text: '1 extra energy', wait: 3, energy: 1 }, heartcollar: { name: 'Make a friend', text: 'One animal leaves. A big one calms by 22', wait: 5, befriend: 22 },
  bandana: { name: 'Bandit swipe', text: 'Calm one animal by 5', wait: 0, hit: 5 }, strawhat: { name: 'Shady nap', text: 'Heal 3 courage', wait: 0, heal: 3 }, wizard: { name: 'Abracadabra', text: 'Draw 2 cards', wait: 4, draw: 2 },
  mooncape: { name: 'Vanish', text: 'The next hit misses', wait: 4, dodge: 1 }, crown: { name: 'Royal order', text: 'Draw 2 and get energy for your whole hand', wait: 4, early: 2, royal: 1 }, halo: { name: 'The First Cat', text: 'Copy your hand and get 4 energy', wait: 4, copy: 1, energy: 4 },
  socks: { name: 'Silent paws', text: 'Draw 1 card', wait: 0, draw: 1 }, rainboots: { name: 'Puddle splash', text: 'Calm everyone by 5', wait: 0, all: 1, hit: 5 }, booties: { name: 'Boot kick', text: 'Calm one animal by 8', wait: 4, hit: 8 },
  moonboots: { name: 'Moon jump', text: '12 fluff', wait: 3, block: 12 }, thunder: { name: 'Thunder', text: 'Calm everyone by 2 per card in your hand', wait: 3, all: 1, storm: 2 }, cloudboots: { name: 'Walk on air', text: 'Nothing can hit Balou until his next turn', wait: 4, air: 1 },
};
// Legendary and godlike items each have a power that nothing else in the game has. These are the names of the furniture ones.
const SPECIAL = { palace: 'Thick walls', lifetree: 'Full bloom', sunrug: 'Sunbeam', ship: 'Treasure hunt', tower: 'High ground', golden: 'Golden touch', star: 'Wish', galaxy: 'Time stands still', cloudbed: 'Nine lives', cake: 'Birthday feast', stardust: 'Perfect day' };
const BONUS_TEXT = {
  keep: () => 'Half of the fluff stays for the next turn', bloom: () => 'Healing counts double', fluffUp: n => `+${n}% fluff`, hitUp: n => `+${n}% calm`, powUp: n => `+${n}% gear powers and healing`,
  sun: n => `Heal ${n} at the start of every turn`, plunder: () => 'Big trouble and bosses give 1 more find', perch: n => `Draw ${n} more card every turn`, gold: () => 'Double coins', wish: () => 'Everyone starts charmed',
  still: () => 'Animals skip their first turn', feast: n => `+${n} courage`,
  hp: n => `+${n} courage`, luck: n => `+${n} luck`, fishy: n => `+${n}% coins`, swat: n => `Swat +${n}`, pounce: n => `Pounce +${n}`, draw: n => `+${n} card on turn 1`,
  fluff: n => `Start with ${n} fluff`, bold: n => `Start with ${n} bold`, heal: n => `Heal ${n} after a win`, dizzy: () => 'Others start dizzy', energy: n => `+${n} energy on turn 1`,
  train: n => `${n} card starts better`, dodge: () => 'First hit misses', revive: () => 'Get up once after failing',
};
const bonusText = b => Object.entries(b || {}).filter(([, n]) => n).map(([k, n]) => BONUS_TEXT[k](n)).join(', ');
// What an item does, in words.
const effectText = id => SPECIAL[id] ? `${SPECIAL[id]}: ${id === 'cake' ? 'eat it for 15 courage on the next trip below' : id === 'stardust' ? 'play, cuddles and sleep stay up as long as he is full' : bonusText(BONUS[id])}` : POWERS[id] ? `${POWERS[id].name}: ${POWERS[id].text[0].toLowerCase()}${POWERS[id].text.slice(1)}` : bonusText(BONUS[id]);
// The same text with the strength it has now. up: how many percent stronger.
const powerText = (id, up = 0) => { const k = POWERS[id], n = k.hit || k.heal || k.block || k.storm || k.befriend; return n && up ? k.text.replace(n, Math.round(n * (1 + up / 100))) : k.text; };
const waitText = id => POWERS[id].wait ? `Again after ${POWERS[id].wait} turns` : 'Once per fight';
const isSpecial = id => !!SPECIAL[id] || !!POWERS[id] && ITEM[id].r > 3;
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const FINDS = ITEMS.filter(i => i.r >= 0);
// Upgrades. Every kind of item has one level: 1 to 100 is common, 101 to 200 rare, and so on. Level 0 is what Balou starts with.
// PATH[slot][rarity] lists the items of that step. The first one is the one that needs pieces, the others are extra looks.
const LEVELS = 100;
const PATH = Object.fromEntries(SLOTS.filter(s => s[0] !== 'food').map(([slot]) => [slot, RARITY.map((_, r) => FINDS.filter(i => i.slot === slot && i.r === r).map(i => i.id)).filter(l => l.length)]));
const isLead = id => ITEM[id].slot === 'food' || PATH[ITEM[id].slot][ITEM[id].r]?.[0] === id;
const topLevel = slot => PATH[slot].length * LEVELS;
const levelName = n => n ? `${RARITY[Math.ceil(n / LEVELS) - 1].name} ${(n - 1) % LEVELS + 1}` : 'Not upgraded yet';
const levelCost = n => { const [a, b] = RARITY[Math.floor(n / LEVELS)].cost; return Math.round(a + (b - a) * (n % LEVELS) / (LEVELS - 1)); };   // from level n to n + 1
// What the levels give in Nine Lives Below. Furniture: courage, one for every 10 levels. Gear: percent, one for every level.
const LEVEL_BONUS = { collar: ['fluffUp', 1], cape: ['powUp', 1], boots: ['hitUp', 1] };
const levelBonus = (slot, n) => LEVEL_BONUS[slot] ? { [LEVEL_BONUS[slot][0]]: n * LEVEL_BONUS[slot][1] } : { hp: Math.floor(n / 10) };
// How many hours Balou stays full after a meal, from kibble (r: -1) up to godlike. His food does not go down in that time.
const FULL_HOURS = [.5, 1, 2, 3, 6, 12, 24];
const fullHours = i => FULL_HOURS[i.r + 1];
const foodPower = i => ({ food: 25 + (i.r + 1) * 15, love: (i.r + 1) * 6 });

// Points lost per hour at home. Needs stop at FLOOR: Balou can get grumpy but never sick.
const DECAY = { food: 12, fun: 11, love: 8, rest: 6 };
const FLOOR = 8;

// The neighbourhood. x and y are places on the map, from 0 to 1.
const PLACES = {
  home: { name: 'Home', x: .24, y: .1 },
  roofs: { name: 'Rooftops', x: .76, y: .1, fly: true, pays: ['corner', 'art'], coin: ['#d9705c', '#a8483a', '#f3ab98'] },
  garden: { name: 'Garden', x: .24, y: .355, fly: true, pays: ['plant', 'rug'], coin: ['#6cc05e', '#3f8a42', '#b9eba0'] },
  market: { name: 'Fish market', x: .76, y: .355, fly: true, pays: ['food'], coin: ['#ff8fa3', '#cc5a74', '#ffd0d9'] },
  park: { name: 'Park', x: .24, y: .61, fly: true, pays: ['toy', 'bed'], coin: ['#f0913a', '#b9621b', '#ffc88a'] },
  alley: { name: 'Alley', x: .76, y: .61, fly: true, pays: ['collar', 'boots'], coin: ['#a9bccb', '#72879a', '#e2ecf3'] },
  cellar: { name: 'Nine Lives Below', x: .24, y: .865 },
  harbour: { name: 'Harbour', x: .76, y: .865, fly: true, pays: ['cape', 'wall'], coin: ['#4f93e6', '#2f63ad', '#a8cdfa'] },
};
// Which place has the coins for a kind of item. The way into Nine Lives Below is paid at the fish market, just like food.
const placeOf = slot => Object.keys(PLACES).find(p => PLACES[p].pays?.includes(slot));
const FLY = {
  gravity: 560, flap: 178, fall: 235,             // pixels per second
  speed: [64, 104], gap: [104, 74], hardAt: 40,   // from the first gate to gate 40
  apart: 108, shift: [55, 105], swayAt: 20,             // distance between gates, how far the opening may move, gates that sway
  step: 25, loose: .4,                            // every 25 gates, a gate is worth one coin more. Chance of loose coins at a gate
  body: [9, 8],                                   // half the size of what can bump
  snack: [8, 20, 40, 80, 160],                    // price of food, by rarity
};
// Every boss Balou has calmed makes Nine Lives Below one level deeper: tougher animals and more coins.
const DEPTH = { max: 199, luck: .4, hp: .15, hit: .1, coins: .15, godlike: 2, salmon: .35 };   // godlike: from this many bosses on, every boss gives a godlike piece. salmon: the chance that the boss also has godlike food
const entryFee = depth => 30 + 10 * depth;   // fish market coins

// Advice. Mickey is the wise eldest: dry, sensible, and secretly a big cuddler. Felix is bouncy and brave (placeholder). {b} is filled in by the game.
const ADVISORS = { mickey: 'Mickey', felix: 'Felix' };
const TIPS = {
  sleeping: { felix: ["Shh. Can I curl up next to him?"], mickey: ["Let him sleep. I'll lie down next to him. For warmth, of course."] },
  food: { felix: ["His tummy is louder than a dog! Fill that bowl, then we play."], mickey: ["Feed him, or we'll never hear the end of it. Above 60 food he gets 5 extra courage below.", "Better food keeps him full for longer. Kibble lasts half an hour. If that."] },
  tired: { felix: ["Nap time! I'll keep his spot warm."], mickey: ["A nap helps too. Above 60 sleep he gets 5 extra courage below."] },
  love: { felix: ["Cuddle time! Behind the ears, that's the best spot. Then do me!"], mickey: ["A cuddle helps. Above 60 love he gets 5 extra courage below. I'm next, by the way."] },
  fun: { felix: ["Play play play! Wave a toy, hold it still, then BAM!"], mickey: ["Play with him. Above 60 play he gets 5 extra courage below, and I get some peace."] },
  fresh: { felix: ["New stuff! Put it up, I want to climb on it!"], mickey: ["There is something new to place. Have a look under Room."] },
  ready: { felix: ["Balou looks ready. Race you to Nine Lives Below!", "Let's go outside! Last one there is a goose!", "Legendary things exist. I chased one once!"],
    mickey: ["Everything looks good. You could go outside now.", "Below, you can go home between rooms. No shame in that.", "Furniture always helps below. Gear only helps if you tap it."] },
  town: { felix: ["Pick a place and FLY! The sparkly one pays double!", "Further means more coins. Go go go!"], mickey: ["The sparkle marks a lucky place. Coins count double there.", "Every 25 gates, a gate is worth one coin more.", "Every place has its own coins. Tap a place to see what they are for."] },
  fly: { felix: ["Flap!"], mickey: ["Small taps."] },
  flown: { felix: ["AGAIN! AGAIN!", "You were so close! Closer than last time! Probably!", "I would have flown into the first one. On purpose."], mickey: ["Calm taps. It is not a race.", "Look at the next gate, not at Balou.", "Gear first, wallpaper later. That is my advice.", "Missing a piece? Find it in Nine Lives Below, or buy it with gold."] },
  map: { felix: ["That way! It has the best loot.", "Big trouble means big loot. My favourite."], mickey: ["I marked the path I would take.", "A sunny spot heals Balou. Plan for one."] },
  mapHurt: { felix: ["Ouch. Come here, Balou. Let's find a sunny spot first."], mickey: ["Balou is low on courage. If he fails, this loot is gone. Go home or rest."] },
  risk: { felix: ["Go deeper! {b} finds is nice, but the good stuff is below!"], mickey: ["Go home. If he fails, all {b} finds are gone."] },
  won: { felix: ["Look at that pile! I'm going to roll in it."], mickey: ["Safe and sound. Everything is yours to keep now."] },
  lost: { felix: ["Aw, come here. Cuddle first, then we try again!"], mickey: ["It happens to the best of us. What was at home is still safe. Come here, sit with me."] },
  attack: { felix: ["They're not even looking! Give them everything!"], mickey: ["No attack is coming. Use this turn to calm them down."] },
  block: { felix: ["Big one coming! Puff up a bit, then swat."], mickey: ["{b} is coming at Balou. Get some fluff first."] },
  power: { felix: ["Your gear is ready! Press it! PRESS IT!"], mickey: ["Your gear is ready. It costs no energy, so use it."] },
  finish: { felix: ["Almost calm. Finish it!"], mickey: ["One is nearly calm. Do that first, then it can't act."] },
  tutorial: { felix: ["Tap a card, then tap who gets it. Bring their grump to zero!"], mickey: ["Cards cost energy. The mark above them shows what they do next."] },
  card: { felix: ["Take the one with my face on it. It looks the most fun!"], mickey: ["I marked my pick. Skipping is fine too, a small deck is a good deck."] },
  rest: { felix: ["Practise! It's basically playing."], mickey: ["Rest if he is below half. Otherwise, practise."] },
  stash: { felix: ["Ooh, a stash! Finders keepers."], mickey: ["A lucky charm works until you go home. Choose well."] },
  shop: { felix: ["Ooh, shiny! Can we keep it?"], mickey: ["Forgetting a Swat makes the rest of your cards come up more."] },
  event: { felix: ["Do the risky one. Do it!"], mickey: ["Think about how much courage he has left."] },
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
  eaten: [
    [['balou', "Delicious. What's next?"], ['mickey', "Next is tomorrow."]],
    [['balou', "I left some for you."], ['felix', "The bowl is empty."], ['balou', "It's the thought that counts."]],
  ],
};
