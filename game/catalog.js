// The game's content and numbers. Change things here to rebalance the game or rewrite the texts.
// pieces: how many puzzle pieces make one item. price: fish for one piece.
// from: how far Balou must be before pieces show up at all. One step is 70 m of a walk, or one room in Nine Lives Below.
// color is for frames, text is the same colour made dark enough to read.
const RARITY = [
  { name: 'Common', color: '#8b9096', text: '#5d6268', price: 12, pieces: 1, from: 0 },
  { name: 'Rare', color: '#3aa04a', text: '#23752f', price: 18, pieces: 3, from: 0 },
  { name: 'Ultra rare', color: '#8f45cf', text: '#7a35b5', price: 0, pieces: 5, from: 0 },   // price 0: never for sale
  { name: 'Epic', color: '#e6a800', text: '#8a6200', price: 0, pieces: 8, from: 2 },
  { name: 'Legendary', color: '#d62828', text: '#b51d1d', price: 0, pieces: 12, from: 4 },
  { name: 'Godlike', color: '#ff63b8', text: '#c01873', price: 0, pieces: 20, from: 5 },
];
const TRADE_UP_TO = 4;   // three pieces of one rarity become one piece of the next, up to legendary. Godlike can only be found.
// Chance of each rarity, better the further Balou gets. Before luck. The numbers are weights and need not add up to 100.
const ODDS = [[62, 27, 8, 2.5, .5, .03], [54, 30, 11, 4, 1, .06], [45, 32, 15, 6, 2, .1], [36, 32, 20, 9, 3, .2], [26, 32, 24, 13, 5, .4]];

const SLOTS = [['wall', 'Walls'], ['rug', 'Rugs'], ['bed', 'Beds'], ['corner', 'Climbing'], ['plant', 'Plants'], ['art', 'Wall decor'], ['toy', 'Toys'], ['collar', 'Collars'], ['cape', 'Hats and capes'], ['boots', 'Boots'], ['food', 'Food']];
const CAN_BE_EMPTY = ['corner', 'plant', 'art', 'collar', 'cape', 'boots'];
const GEAR = ['collar', 'cape', 'boots'];
// Items with r: -1 belong to Balou from the start.
const ITEMS = [
  ['wall', 'teal', 'Teal', -1], ['wall', 'berry', 'Berry dots', 0], ['wall', 'honey', 'Honey stripes', 1], ['wall', 'forest', 'Forest', 1], ['wall', 'stars', 'Starry night', 2], ['wall', 'aurora', 'Northern lights', 3], ['wall', 'galaxy', 'Galaxy', 5],
  ['rug', 'oval', 'Red rug', -1], ['rug', 'fishrug', 'Big fish', 1], ['rug', 'paw', 'Paw print', 2], ['rug', 'rainbow', 'Rainbow rug', 2], ['rug', 'moon', 'Moon rug', 3], ['rug', 'sunrug', 'Sun rug', 4],
  ['bed', 'cushion', 'Cushion', -1], ['bed', 'box', 'Cardboard box', 0], ['bed', 'basket', 'Basket', 1], ['bed', 'laundry', 'Laundry basket', 1], ['bed', 'hammock', 'Hammock', 2], ['bed', 'royal', 'Royal cat bed', 3], ['bed', 'ship', 'Pirate ship', 4], ['bed', 'cloudbed', 'Cloud bed', 5],
  ['corner', 'post', 'Scratching post', 1], ['corner', 'castle', 'Cat castle', 3], ['corner', 'tower', 'Golden cat tree', 4],
  ['plant', 'grass', 'Cat grass', 0], ['plant', 'palm', 'Palm', 1], ['plant', 'cactus', 'Cactus', 0], ['plant', 'cherry', 'Cherry tree', 2], ['plant', 'bonsai', 'Old bonsai', 3],
  ['art', 'picture', 'Fish picture', 0], ['art', 'lights', 'Fairy lights', 1], ['art', 'clock', 'Cat clock', 2], ['art', 'moonlamp', 'Moon lamp', 3], ['art', 'golden', 'Golden Balou', 4],
  ['toy', 'dragonfly', 'Dragonfly', -1], ['toy', 'feather', 'Feather', 0], ['toy', 'yarn', 'Yarn ball', 0], ['toy', 'mouse', 'Toy mouse', 1], ['toy', 'butterfly', 'Butterfly', 2], ['toy', 'ufo', 'Tiny UFO', 3], ['toy', 'star', 'Shooting star', 4],
  ['collar', 'oldcollar', 'Old collar', 0], ['collar', 'bellcollar', 'Bell collar', 1], ['collar', 'fishbone', 'Fishbone collar', 2], ['collar', 'starcollar', 'Star collar', 3], ['collar', 'heartcollar', 'Heart of gold', 4],
  ['cape', 'bandana', 'Red bandana', 0], ['cape', 'strawhat', 'Straw hat', 1], ['cape', 'wizard', 'Wizard hat', 2], ['cape', 'mooncape', 'Moonlight cape', 3], ['cape', 'crown', 'Crown of Nine Lives', 4], ['cape', 'halo', 'Halo of the First Cat', 5],
  ['boots', 'socks', 'Woolly socks', 0], ['boots', 'rainboots', 'Rain boots', 1], ['boots', 'booties', 'Leather booties', 2], ['boots', 'thunder', 'Thunder paws', 4], ['boots', 'cloudboots', 'Cloud steps', 5],
  ['food', 'kibble', 'Kibble', -1], ['food', 'sardine', 'Sardine', 0], ['food', 'tuna', 'Tuna steak', 1], ['food', 'chicken', 'Roast chicken', 2], ['food', 'shrimp', 'Shrimp feast', 3], ['food', 'cake', 'Golden fish cake', 4],
].map(([slot, id, name, r]) => ({ slot, id, name, r }));
// What an item does in Nine Lives Below while it is worn or in use at home.
const BONUS = {
  berry: { hp: 1 }, honey: { hp: 2 }, forest: { hp: 2 }, stars: { luck: 1 }, aurora: { luck: 2 }, galaxy: { luck: 4, hp: 5 },
  fishrug: { fishy: 25 }, paw: { swat: 1 }, rainbow: { hp: 4 }, moon: { hp: 5 }, sunrug: { heal: 2, hp: 3 },
  box: { hp: 2 }, basket: { hp: 4 }, laundry: { hp: 2, fluff: 2 }, hammock: { heal: 2 }, royal: { train: 1 }, ship: { hp: 8, fishy: 40 }, cloudbed: { hp: 10, heal: 3 },
  post: { pounce: 1 }, castle: { fluff: 4 }, tower: { luck: 3 },
  grass: { heal: 1 }, palm: { hp: 3 }, cactus: { hp: 1 }, cherry: { heal: 2 }, bonsai: { heal: 2, hp: 3 },
  picture: { fishy: 20 }, lights: { dizzy: 1 }, clock: { fluff: 3 }, moonlamp: { luck: 2 }, golden: { hp: 8 },
  feather: { hp: 1 }, yarn: { fluff: 1 }, mouse: { pounce: 1 }, butterfly: { swat: 1 }, ufo: { train: 1 }, star: { bold: 1 },
  oldcollar: { hp: 3 }, bellcollar: { fluff: 4 }, fishbone: { luck: 2, fishy: 30 }, starcollar: { energy: 1 }, heartcollar: { heal: 3, hp: 5 },
  bandana: { swat: 1 }, strawhat: { hp: 6 }, wizard: { train: 2 }, mooncape: { dodge: 1 }, crown: { revive: 1 }, halo: { revive: 1, dodge: 1, hp: 8 },
  socks: { fluff: 2 }, rainboots: { heal: 2 }, booties: { draw: 1 }, thunder: { bold: 2 }, cloudboots: { draw: 2, dodge: 1 },
};
const BONUS_TEXT = {
  hp: n => `+${n} courage`, luck: n => `+${n} luck`, fishy: n => `+${n}% fish`, swat: n => `Swat +${n}`, pounce: n => `Pounce +${n}`, draw: n => `+${n} card on turn 1`,
  fluff: n => `Start with ${n} fluff`, bold: n => `Start with ${n} bold`, heal: n => `Heal ${n} after a win`, dizzy: () => 'Others start dizzy', energy: n => `+${n} energy on turn 1`,
  train: n => `${n} card starts better`, dodge: () => 'First hit misses', revive: () => 'Get up once after failing',
};
const bonusText = b => Object.entries(b || {}).filter(([, n]) => n).map(([k, n]) => BONUS_TEXT[k](n)).join(', ');
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const FINDS = ITEMS.filter(i => i.r >= 0);
const foodPower = i => ({ food: 25 + (i.r + 1) * 15, love: (i.r + 1) * 6 });

// Points lost per hour at home. Needs stop at FLOOR: Balou can get grumpy but never sick.
const DECAY = { food: 12, fun: 11, love: 8, rest: 6 };
const FLOOR = 8;

// The neighbourhood. x and y are places on the map, from 0 to 1.
// search: things to rummage in. quick: something that gets away. block: things to jump over. over: things to slide under.
const PLACES = {
  home: { name: 'Home', x: .24, y: .1 },
  roofs: { name: 'Rooftops', x: .76, y: .1, search: ['pot', 'nest'], quick: ['pigeon', 'fly'], block: ['gap', 'pipe'], over: ['clothes', 'wires'] },
  garden: { name: 'Garden', x: .24, y: .355, search: ['bush', 'pot'], quick: ['butterfly', 'flutter'], block: ['puddle', 'hedgehog'], over: ['branch', 'clothes'] },
  market: { name: 'Fish market', x: .76, y: .355, search: ['crate', 'bin'], quick: ['fish', 'fall'], block: ['puddle', 'crab'], over: ['sign', 'net'] },
  park: { name: 'Park', x: .24, y: .61, search: ['bush', 'leafpile'], quick: ['acorn', 'fall'], block: ['puddle', 'napper'], over: ['branch'] },
  alley: { name: 'Alley', x: .76, y: .61, search: ['bin', 'crate'], quick: ['mouse', 'scurry'], block: ['napper', 'puddle'], over: ['clothes', 'sign'] },
  cellar: { name: 'Nine Lives Below', x: .24, y: .865 },
  harbour: { name: 'Harbour', x: .76, y: .865, search: ['crate', 'barrel'], quick: ['fish', 'leap'], block: ['gap', 'crab'], over: ['net', 'sign'] },
};
const WALK = {
  rest: 15, hearts: 5, maxHearts: 8,
  speed: [68, 155], fullSpeedAt: 400,            // pixels per second, and the metres at which the top speed is reached
  spawn: { block: 28, over: 16, search: 32, quick: 20, sparkle: 4, heart: 4 },   // relative chances
  find: { search: .1, quick: .13, sparkle: 1 },  // chance that a tapped thing holds a find
  fork: 13,                                       // seconds of walking before the road splits
  zoom: { streak: 18, time: 5, speed: 1.6 },      // good moves in a row, seconds of Zoomies, how much faster
  slide: .75,                                     // seconds
  dry: 7,                                         // after this many empty taps in a row, the next one holds a find
  hop: { time: .8, high: 46, buffer: .2, late: .13 },   // seconds in the air, height, how early or late a tap still counts
};
const DUNGEON_REST = 25;

// Advice. Mickey is the wise eldest: dry, sensible, and secretly a big cuddler. Felix is bouncy and brave (placeholder). {b} is filled in by the game.
const ADVISORS = { mickey: 'Mickey', felix: 'Felix' };
const TIPS = {
  sleeping: { felix: ["Shh. Can I curl up next to him?"], mickey: ["Let him sleep. I'll lie down next to him. For warmth, of course."] },
  food: { felix: ["His tummy is louder than a dog! Fill that bowl, then we play."], mickey: ["Feed him, or we'll never hear the end of it. Above 60 food he gets 5 extra courage below."] },
  tired: { felix: ["Nap time! I'll keep his spot warm."], mickey: ["He looks tired. Tap Sleep, it only takes a minute or two."] },
  love: { felix: ["Cuddle time! Behind the ears, that's the best spot. Then do me!"], mickey: ["A cuddle helps. Above 60 love he gets 5 extra courage below. I'm next, by the way."] },
  fun: { felix: ["Play play play! Wave a toy, hold it still, then BAM!"], mickey: ["Play with him. Above 60 play he gets 5 extra courage below, and I get some peace."] },
  fresh: { felix: ["New stuff! Put it up, I want to climb on it!"], mickey: ["There is something new to place. Have a look under Room."] },
  ready: { felix: ["Balou looks ready. Race you to Nine Lives Below!", "Let's go outside! Last one there is a goose!", "Legendary things exist. I chased one once!"],
    mickey: ["Everything looks good. You could go outside now.", "Below, you can go home between rooms. No shame in that.", "Gear and furniture both help Balou in Nine Lives Below."] },
  town: { felix: ["Where to, boss? The sparkly place looks lucky!", "The further Balou walks, the better the loot!"], mickey: ["The sparkle marks a lucky place. It moves after every walk.", "A walk costs some rest. Balou keeps everything he finds."] },
  townTired: { felix: ["He's yawning. Home for a cuddle and a nap!"], mickey: ["Balou is tired. Take him home to sleep for a minute."] },
  walk: { felix: ["Tap the bushes! Tap the bugs! Tap EVERYTHING!", "See a sparkle? Tap it, quick! That's the rare stuff."], mickey: ["Tap things to search them. Tap an empty spot to jump, swipe down to slide.", "Watch the yellow arrow. Up means jump, down means slide."] },
  walkHurt: { felix: ["One heart left! Look for a floating one, you can do it!"], mickey: ["Last heart. Forget the loot and watch the path."] },
  fork: { felix: ["Ooh, a signpost! Take the exciting one!", "My way! My way is never boring!"], mickey: ["Two roads. I marked the sensible one.", "Think first. Then ignore Felix."] },
  game: { felix: ["You've got this, Balou! Go go go!", "Ooh, can I have a turn after?"], mickey: ["Take your time. Not too much of it.", "Watch first, then act."] },
  chase: { felix: ["RUN! This is the best day ever!"], mickey: ["I did say the quiet street."] },
  zoom: { felix: ["ZOOMIES! Go go go go go!"], mickey: ["There he goes. Nothing can stop him now. Not even sense."] },
  friend: { felix: ["Ooh, who is that? Say hi! SAY HI!"], mickey: ["Somebody is coming. Be polite. Both of you."] },
  sneak: { felix: ["Shhh! Tiny steps. Teeny tiny steps!"], mickey: ["Quietly. If the dog looks up, don't move a whisker."] },
  map: { felix: ["That way! It has the best loot.", "Big trouble means big loot. My favourite."], mickey: ["I marked the path I would take.", "A sunny spot heals Balou. Plan for one."] },
  mapHurt: { felix: ["Ouch. Come here, Balou. Let's find a sunny spot first."], mickey: ["Balou is low on courage. If he fails, this loot is gone. Go home or rest."] },
  risk: { felix: ["Go deeper! {b} finds is nice, but the good stuff is below!"], mickey: ["Go home. If he fails, all {b} finds are gone."] },
  won: { felix: ["Look at that pile! I'm going to roll in it."], mickey: ["Safe and sound. Everything is yours to keep now."] },
  lost: { felix: ["Aw, come here. Cuddle first, then we try again!"], mickey: ["It happens to the best of us. What was at home is still safe. Come here, sit with me."] },
  attack: { felix: ["They're not even looking! Give them everything!"], mickey: ["No attack is coming. Use this turn to calm them down."] },
  block: { felix: ["Big one coming! Puff up a bit, then swat."], mickey: ["{b} is coming at Balou. Get some fluff first."] },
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
  walk: [
    [['mickey', "Remember, we're here for treasure."], ['balou', "Lunch. We're here for lunch."]],
    [['felix', "Race you to that bush!"], ['balou', "Does the bush have snacks?"], ['felix', "Only one way to find out!"]],
  ],
  rare: [
    [['mickey', "A piece of something {x}. Be careful with it."], ['balou', "Can I eat it?"], ['felix', "Lick it first!"]],
    [['felix', "Wow! {x}! Look at it shine!"], ['balou', "Nice. Does it come with sauce?"]],
  ],
  foodfind: [
    [['balou', "FOOD!"], ['mickey', "We take that home."], ['balou', "In my tummy. That's also home."]],
    [['felix', "You found a snack!"], ['balou', "What snack? I see no snack. Burp."]],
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
