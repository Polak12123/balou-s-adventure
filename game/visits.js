// Who drops by at home, and what they say about the last thing that happened. Mickey and Felix come over with the news, and a boss he has beaten sometimes looks around the corner.
// S.news: the last thing worth talking about, until somebody did. k: what happened, x: who or what, n: how much.
const NEWS = {
  lost: [   // {x}: who was too strong
    [['mickey', "Who was it?"], ['balou', "{X}."], ['mickey', "I will remember that name. Come, sit with me."]],
    [['mickey', "Lost to {x}, I hear."], ['balou', "Lost to an empty stomach."], ['mickey', "Then we start with dinner."]],
    [['felix', "Was it scary? {X}?!"], ['balou', "I let it win. For the story."], ['felix', "GREAT story! Again!"]],
    [['felix', "Next time we get {x} together! You in front, me cheering!"], ['balou', "And who holds the snacks?"]],
  ],
  boss: [
    [['felix', "You beat {x}?! YOU beat {x}?!"], ['balou', "Twice. Once for real, and once just now in my head."]],
    [['felix', "Show me how you beat {x}! Slowly! With sounds!"], ['balou', "After dinner. Heroes eat first."]],
    [['mickey', "{X}. I am impressed. Don't tell anyone."], ['balou', "Felix! Mickey is impressed!"], ['mickey', "And there it goes."]],
    [['mickey', "{X} is not an easy one."], ['balou', "It skipped breakfast. Beginner's mistake."]],
  ],
  home: [
    [['mickey', "Turning back in time is also winning."], ['balou', "I turned back in time for dinner."]],
    [['mickey', "You have cobwebs on your ears."], ['balou', "That is fashion."]],
    [['felix', "What did you bring? What did you bring?"], ['balou', "Dust. And glory."], ['felix', "Ooh, can I have the dust?"]],
  ],
  slip: [
    [['felix', "Where is the other half of the loot?"], ['balou', "I put it down. Quickly. While running."]],
    [['mickey', "Half of it is still down there."], ['balou', "I left a tip."]],
  ],
  record: [   // {n}: the gates of his new best flight
    [['felix', "{n} gates! I counted! I ran out of toes!"], ['balou', "I ran out of sky."]],
    [['felix', "{n}! That's the most EVER! Did you touch a cloud?"], ['balou', "I licked one. Needs salt."]],
    [['mickey', "{n} gates. Calm taps, like I said."], ['balou', "I had my eyes closed for the last three."], ['mickey', "I did not need to know that."]],
  ],
  bump: [
    [['felix', "Did you see that wall?"], ['balou', "Only at the very end."]],
    [['mickey', "The gate was open, Balou."], ['balou', "I was testing the part that wasn't."]],
  ],
  loot: [   // {x}: what he stole
    [['mickey', "Something is missing here. {X}, to be exact."], ['balou', "How odd. Look, a bird."]],
    [['mickey', "Balou. What are you sitting on?"], ['balou', "The floor."], ['mickey', "The floor looks a lot like this: {x}."]],
    [['felix', "There's a lump in your bed! What is it?"], ['balou', "{X}. I mean nothing. That is nothing."]],
    [['felix', "You found something! Was it lost?"], ['balou', "It is now."]],
  ],
  away: [
    [['felix', "You're here! You're here! Look, Balou, LOOK!"], ['balou', "I saw it first. I was at the door by accident."]],
    [['mickey', "There you are. He kept your spot warm."], ['balou', "I was guarding it. With my eyes closed."]],
    [['balou', "Finally. Nobody has fed me."], ['mickey', "He had dinner. I was there."], ['balou', "Nobody has fed me since THEN."]],
  ],
};
// What Mickey and Felix say when they are just visiting, one line for every tap.
const CALLS = {
  mickey: ["I was in the area. I live in the area.", "This is a good spot. I may stay until spring.", "Closer. That is close enough. No, a bit closer.", "Balou asked me to check his dinner. He did not. I did anyway.", "I am not purring. That is the floor."],
  felix: ["Hi! Hi! I ran here! I ran back! I ran here again!", "Can I see the window? Can I see the OTHER window?", "I brought you something! I ate it on the way!", "Cuddle pile! I call the bottom! No, the top!", "Your floor is so good for sliding!"],
};
// show: how much of him looks around the corner. The bosses he beat are not angry, just proud.
const CALLERS = {
  bulldog:  { show: 64, say: ["Nice place. Good smells. Any more collars?", "No hard feelings, small one. Good bite."] },
  mother:   { show: 70, say: ["Are you eating enough? You look thin. HONK.", "Wear something warm below. That is an order."] },
  ratking:  { show: 84, say: ["We have come to inspect the cheese.", "We let you win. Tell everybody."] },
  washer:   { show: 84, say: ["Brrrm. Got any socks? Asking for myself.", "That rug. Thirty degrees. Gentle spin."] },
  croc:     { show: 70, say: ["Is the bath free? I'll wait.", "I smile like this all the time. It's just my face."] },
  drain:    { show: 92, say: ["Blub. You dropped some hair. I kept it.", "Lovely and dry here. I hate it."] },
  vacuum:   { show: 106, say: ["I am only here to look. At the crumbs. All of them.", "Truce. But I saw under that rug."] },
  boiler:   { show: 96, say: ["Cold in here. Want me to stay a while?", "I have calmed down. Look. Barely any steam."] },
  dragon:   { show: 72, say: ["Your night light works? That was my best spark.", "I came through the pipes. Your taps may be warm now."] },
  firstcat: { show: 112, say: ["I have sat on many thrones. This rug is better.", "You sit well, little one. That is most of it."] },
};
BANTER.loot = [
  [['felix', "Where did you get that?"], ['balou', "It followed me home."]],
  [['mickey', "That is not yours."], ['balou', "It is now under my paw. Paw rules."]],
  [['balou', "I made this."], ['mickey', "You did not."], ['balou', "I made this mine."]],
  [['balou', "Look at it. Don't touch it. Look at it."], ['felix', "It's BEAUTIFUL!"]],
];

const Visits = {
  load: raw => raw && NEWS[raw.k] ? { k: raw.k, x: typeof raw.x === 'string' && (FOES[raw.x] || STASH[raw.x]) ? raw.x : '', n: Number.isFinite(raw.n) ? Math.floor(raw.n) : 0 } : null,
  name(x) { return STASH[x] ? STASH[x][0].replace(/^(?!Mickey|Felix)./, c => c.toLowerCase()) : FOES[x] ? /^the /i.test(FOES[x].name) ? FOES[x].name.replace(/^The (?!First)/, 'the ').replace(/^The/, 'the') : 'the ' + FOES[x].name[0].toLowerCase() + FOES[x].name.slice(1) : 'somebody'; },
  // The conversation about it, with only the cats the player listens to.
  talk({ k, x, n }, advisor) { const ok = NEWS[k].filter(l => advisor === 'both' || l.every(([w]) => w === 'balou' || w === advisor)), s = this.name(x); return pickOne(ok.length ? ok : NEWS[k]).map(([w, t]) => [w, t.replaceAll('{n}', n).replaceAll('{x}', s).replaceAll('{X}', s[0].toUpperCase() + s.slice(1))]); },
  // How a run ended: who he lost to, or the last boss he beat.
  run: (how, foe, beat) => how === 'sleepy' ? { k: 'lost', x: foe } : beat ? { k: 'boss', x: beat } : how === 'slip' ? { k: 'slip' } : { k: 'home' },
};
