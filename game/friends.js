// Characters Balou can meet. To rename one, change its name here: everything else follows.
// To add one: give it a name, a picture, places (or below: true), five stories, some lines for later, and a gift.
//
// Every choice makes the friendship grow: 2 points if it is kind, 1 if not. Two points are one heart. Five hearts give the gift.
// What a choice can do: fish, heart (on a walk), hp (below), find (luck of the find), swap (Plume's trade),
// risk (chance that it goes wrong, then `lose` happens instead).
const FRIENDS = {
  biscuit: {
    name: 'Biscuit', about: 'the bakery dog', places: ['market', 'park', 'alley'], voice: [170, 120],
    gift: ['bed', 'breadbed', "Biscuit's bread basket", { hp: 6, heal: 1 }],
    stories: [
      { text: 'A huge dog blocks the path. A deep growl! No, wait. That was his tummy.', options: [
        { say: 'Share your snack', fish: -3, kind: 1, then: '"For me? FRIEND!" He wags so hard that his whole back half joins in. His name tag says Biscuit.' },
        { say: 'Tiptoe past him', then: 'He watches you go. His tail gives one small, hopeful thump. His name tag says Biscuit.' }] },
      { text: '"The baker says I scare the customers," says Biscuit. There is flour on his nose. "I only smiled."', options: [
        { say: 'Teach him a softer smile', kind: 1, heart: 1, then: 'You practise together. It is still a lot of teeth, but now it is a lot of teeth with love.' },
        { say: 'Ask if there is bread', fish: 5, then: '"Always!" He drops a roll at your paws. It is a bit wet. Balou does not mind.' }] },
      { text: 'Biscuit guards a tray of fish pies. He has not eaten a single one. He is shaking.', options: [
        { say: 'Guard them with him', kind: 1, find: 1, then: 'Two guards, zero pies eaten. The baker is so proud that you both get something.' },
        { say: 'Eat one. For safety.', fish: 6, then: '"Was that allowed?" asks Biscuit. "I was testing it," says Balou, with a full mouth.' }] },
      { text: '"There is thunder in the air," Biscuit whispers. He is hiding behind a flowerpot. The flowerpot is very small.', options: [
        { say: 'Sit close to him', kind: 1, heart: 1, then: 'You purr until the clouds are gone. "I was protecting the flowerpot," he says.' },
        { say: 'Borrow his lunch', fish: 7, then: '"Take it, my tummy is scared too." You promise to bring some back.' }] },
      { text: 'Biscuit has a paper bag for you. "I saved the best crust. I only licked it once."', options: [
        { say: 'Split it in half', kind: 1, find: 1, then: 'The big half goes to Biscuit. Balou has never done this before. Everybody is a bit emotional.' },
        { say: 'Eat it all at once', heart: 1, then: 'Gone in one bite. "You are the best eater I know," says Biscuit, and he means it.' }] },
    ],
    later: [
      { text: '"FRIEND! It is you! It was you last time too!" Biscuit is covered in flour.', options: [{ say: 'Roll in the flour together', heart: 1, kind: 1, then: 'You are now a white cat. Mickey will have questions.' }, { say: 'Ask for leftovers', fish: 7, then: 'He has been saving them all day. All of them.' }] },
      { text: 'Biscuit found something behind the bakery and has been sitting on it to keep it warm.', options: [{ say: 'Have a look', find: 1, then: 'It is warm. It is a treasure. It is mostly warm.' }, { say: 'Share a snack', fish: -3, heart: 2, kind: 1, then: 'Snacks taste better with company. Balou will deny saying that.' }] },
    ],
    home: ['Your house smells like you! I like it!', 'I wiped my paws. Two of them.', 'Is that your bed? It is so small and so perfect.'],
  },
  plume: {
    name: 'Madame Plume', about: 'the posh pigeon', places: ['roofs', 'market', 'harbour'], voice: [620, 760],
    gift: ['art', 'plumeart', 'Portrait of Madame Plume', { luck: 2, fishy: 15 }],
    stories: [
      { text: 'A pigeon with a pearl necklace looks you up and down. "A cat. How rustic. I am Madame Plume. I collect."', options: [
        { say: 'Bow politely', kind: 1, fish: 4, then: '"Manners! In this neighbourhood!" She tips you for it. In fish. Naturally.' },
        { say: 'Look at her like lunch', then: '"Do not even think it, darling." Balou was, in fact, thinking it.' }] },
      { text: '"One of my pearls has rolled away," says Madame Plume. "I am not crying. It is the wind."', options: [
        { say: 'Find the pearl', kind: 1, find: 1, then: 'It was in the gutter. So was this. "Keep it, darling. Finders."' },
        { say: 'Trade a loose piece', swap: 1, then: '"Business always cheers me up." She already looks better.' }] },
      { text: 'She is feeding breadcrumbs to three very small pigeons. "I do not know them," she says. They all call her auntie.', options: [
        { say: 'Bring them a snack', fish: -4, kind: 1, heart: 1, then: 'The small pigeons cheer. "You saw nothing," says Madame Plume, and pats your head.' },
        { say: 'Trade a loose piece', swap: 1, then: '"Quickly, before they learn to haggle."' }] },
      { text: '"Tonight is the Grand Rooftop Ball and nobody asked me to dance," she says. "Not that I would."', options: [
        { say: 'Ask her to dance', kind: 1, heart: 1, then: 'You step on her toes four times. "Dreadful," she says. "Again."' },
        { say: 'Ask about the buffet', fish: 8, then: '"There is a buffet?" You both go. You both stay for a long time.' }] },
      { text: '"I was once a perfectly ordinary pigeon, darling. The pearls came from a cracker." She has never told anyone.', options: [
        { say: 'Promise to keep it secret', kind: 1, find: 2, then: '"Then we are friends. Real ones." She fluffs up to hide her face.' },
        { say: 'Trade a loose piece', swap: 1, then: '"Yes. Good. Business." She smiles all the same.' }] },
    ],
    later: [
      { text: '"Darling! You look hungry. You always look hungry. Shall we do business?"', options: [{ say: 'Trade a loose piece', swap: 1, kind: 1, then: '"A pleasure, as always."' }, { say: 'Ask for the gossip', fish: 7, then: 'It takes a while. There were snacks.' }] },
      { text: 'Madame Plume has laid out her collection on a napkin. "Look, do not lick."', options: [{ say: 'Trade a loose piece', swap: 1, kind: 1, then: '"You have an eye for this. And a tongue. I saw that."' }, { say: 'Buy a surprise', fish: -8, find: 2, then: '"No refunds, darling."' }] },
    ],
    home: ['Charming. Tiny, but charming.', 'I see you hung things on the wall. Brave.', 'I shall have the good cushion, thank you.'],
  },
  pip: {
    name: 'Pip', about: 'the tiny mouse', places: ['garden', 'park', 'alley'], voice: [1100, 1400],
    gift: ['corner', 'piphouse', "Pip's little house", { draw: 1, hp: 2 }],
    stories: [
      { text: 'Pounce! Got one. A tiny mouse in a scarf looks up at you. "Um. Hello. I am Pip. Could you not?"', options: [
        { say: 'Let the mouse go', kind: 1, find: 1, then: '"You are the best cat I ever ran away from!" Pip points at a loose brick. Something is behind it.' },
        { say: 'Ask for a reward first', fish: 5, then: 'Pip pays in very small coins, and one fish that was hard to carry.' }] },
      { text: 'Pip is pushing a cheese up a hill. It rolls back down. "Seventh time," says Pip.', options: [
        { say: 'Push it with one paw', kind: 1, heart: 1, then: 'Done. "I loosened it for you," says Pip.' },
        { say: 'Check the cheese for quality', fish: 4, then: 'It is now a slightly smaller cheese. "Lighter! Clever!" says Pip.' }] },
      { text: '"I am drawing a map of all the secret spots," says Pip. "But I am too small to see far."', options: [
        { say: 'Give Pip a ride on your head', kind: 1, find: 1, then: '"I can see EVERYTHING! I can see a thing right there!" There really was a thing.' },
        { say: 'Look at the map', fish: 7, then: 'One cross is marked "lots of fish". That one is easy to remember.' }] },
      { text: 'It is raining. Pip sits under a mushroom. The mushroom leaks.', options: [
        { say: 'Be the umbrella', kind: 1, heart: 1, then: 'Pip falls asleep against your paw. You do not move for a long time.' },
        { say: 'Find a better mushroom', fish: 5, then: 'You look under eleven of them. There were snacks under two.' }] },
      { text: '"The other mice do not believe that I know a cat," says Pip. Twelve tiny faces are watching from a hole.', options: [
        { say: 'Do your best purr', kind: 1, find: 2, then: 'Twelve tiny gasps. Twelve tiny cheers. They made you a present. It took all of them to carry it.' },
        { say: 'Do your best roar', heart: 1, then: 'Everybody screams, then everybody asks for another one.' }] },
    ],
    later: [
      { text: '"Psst! Big friend! I found a new secret spot!"', options: [{ say: 'Follow Pip', find: 1, kind: 1, then: 'Through a hedge, under a gate, and there it is.' }, { say: 'Ask if there is food in it', fish: 7, then: '"I knew you would ask. I put some there."' }] },
      { text: 'Pip has knitted something for you. It fits on one toe.', options: [{ say: 'Wear it proudly', heart: 2, kind: 1, then: 'Very warm toe. Very happy mouse.' }, { say: 'Swap it for a map', find: 1, then: '"Good trade!" says Pip, and puts it on as a hat.' }] },
    ],
    home: ['I live in your wall now. Only on weekends.', 'Your crumbs are excellent here.', 'I waved at Mickey. He waved back!'],
  },
  shadow: {
    name: 'Shadow', about: 'the mysterious stray', below: true, voice: [300, 220],
    gift: ['toy', 'nightmarble', "Shadow's night marble", { bold: 1, luck: 1 }],
    stories: [
      { text: 'Two violet eyes in the dark. "You are loud," says a voice. "I like quiet. I like deals even more. Call me Shadow."', options: [
        { say: 'Make a deal', risk: .4, find: 3, then: '"Lucky." Something slides across the floor to you.', lose: { hp: -6, then: '"Unlucky." The floor was wet. You are now wet. Shadow is not.' } },
        { say: 'Offer some of your food', kind: 1, hp: 6, then: 'A long silence. "Nobody ever does that." You eat together in the dark.' }] },
      { text: '"Left paw or right paw," says Shadow. "One is good. One is a spider."', options: [
        { say: 'Pick a paw', risk: .45, find: 3, then: '"Hm. You smelled it." Balou did, in fact, smell it.', lose: { hp: -5, then: 'It was the spider. The spider is called Dave. Dave is fine.' } },
        { say: 'Ask how Shadow is doing', kind: 1, hp: 7, then: '"How am I..." Shadow looks away. "Fine. Take this. It is warm."' }] },
      { text: 'Shadow sits by a grate where moonlight falls in. "I had a window once," says Shadow.', options: [
        { say: 'Sit down and look with Shadow', kind: 1, hp: 10, then: 'You say nothing. It is a good kind of nothing.' },
        { say: 'Make a deal', risk: .4, find: 4, then: '"Take it. It only makes noise when I walk."', lose: { hp: -7, then: '"You blinked." You did blink.' } }] },
      { text: '"There is something big further down," says Shadow. "I should not care if you get hurt. It is annoying that I do."', options: [
        { say: 'Bump heads', kind: 1, hp: 12, then: 'Shadow freezes. Then, very quietly: purr. "Tell no one."' },
        { say: 'Ask for a head start', risk: .35, fish: 16, then: 'Shadow knows every shortcut. Some of them have fish.', lose: { hp: -5, then: 'That was not a shortcut. That was a bucket.' } }] },
      { text: '"You keep coming back," says Shadow. "People do not do that."', options: [
        { say: '"I am not people, I am a cat"', kind: 1, hp: 10, find: 3, then: 'Shadow laughs. It sounds a bit rusty. "Then keep this, cat."' },
        { say: 'Make one more deal', risk: .3, find: 4, then: '"I let you win," says Shadow. "Probably."', lose: { hp: -5, then: '"Best of three?"' } }] },
    ],
    later: [
      { text: '"Loud paws," says a voice. "I heard you three rooms ago. I waited."', options: [{ say: 'Make a deal', risk: .35, find: 4, then: '"Good. I was going to give it to you anyway."', lose: { hp: -5, then: '"Ha. Dave says hello."' } }, { say: 'Share the quiet', kind: 1, hp: 12, then: 'The dark is much nicer with two.' }] },
    ],
    home: ['Nice window.', 'I am not staying. I am just sitting here all day.', 'I was never here. Goodnight.'],
  },
};
const GIFT_AT = 5, friendHearts = p => Math.min(GIFT_AT, Math.floor((p || 0) / 2));
for (const [id, f] of Object.entries(FRIENDS)) { const [slot, gid, name, bonus] = f.gift; ITEMS.push(ITEM[gid] = { slot, id: gid, name, r: 3, friend: id }); BONUS[gid] = bonus; }

/* ---------- how they look, facing left ---------- */
COATS.shadow = { a: '#4d4a86', d: '#302c5c', l: '#6f6bb0', w: '#8d88cc', eye: '#d7a8ff', ear: '#7a5a9c', nose: '#1d1a3a', mouth: '#c9c4ee', rim: '#a9a4dc', plain: true };
const FRIEND_ART = {
  biscuit: [70, 62, (p, f) => { const a = '#c08a52', d = '#8f5f31', l = '#dcab74';
    p.line([[58, 32], [65, 24 - f * 3], [66, 17 - f * 3]], d, 6).ell(41, 36, 22, 14, a, d, l).rect(28, 42, 9, 17, a).rect(38, 44, 8, 15, d).rect(50, 42, 9, 17, a).rect(59, 42, 5, 16, d).rect(26, 57, 11, 3, '#fff1dc').rect(48, 57, 11, 3, '#fff1dc');
    p.ell(23, 20 + f, 17, 15, a, d, l).ell(6, 20 + f, 5, 11, d).ell(39, 20 + f, 5, 11, d).ell(20, 27 + f, 11, 8, '#fff1dc', '#e2cdb0').rect(15, 21 + f, 9, 5, INK).rect(12, 14 + f, 4, 5, INK).rect(26, 14 + f, 4, 5, INK).set(13, 15 + f, '#fff').set(27, 15 + f, '#fff').rect(19, 26 + f, 1, 4, INK).rect(14, 30 + f, 11, 1, INK).rect(17, 31 + f, 5, 4, '#ec6f86');
    p.dots([[8, 9 + f], [11, 7 + f], [33, 9 + f], [30, 11 + f]], '#fff').rect(17, 20 + f, 4, 2, '#fff').rect(20, 36 + f, 18, 4, '#3f8fc4').ell(25, 42 + f, 3, 3, '#ffc93c'); }],
  plume: [50, 54, (p, f) => { const a = '#a9a4c9', d = '#7a7399', l = '#cbc7e2';
    p.poly([[32, 32], [48, 40], [46, 46], [30, 42]], d).rect(20, 45, 2, 7, '#e5767a').rect(27, 45, 2, 7, '#e5767a').rect(17, 51, 6, 2, '#e5767a').rect(24, 51, 6, 2, '#e5767a').ell(25, 35, 13, 11, a, d, l).ell(30, 35, 9, 7, d, '#5e587c').rect(23, 33, 14, 2, '#5e587c').rect(25, 38, 11, 2, '#5e587c');
    p.rect(12, 16 + f, 10, 15 - f, '#5f9c8f').ell(16, 14 + f, 9, 8, a, d, l).poly([[8, 13 + f], [1, 16 + f], [8, 18 + f]], '#ffc93c').rect(11, 11 + f, 4, 4, '#fff').rect(11, 12 + f, 2, 3, INK).line([[10, 9 + f], [15, 10 + f]], '#5e587c');
    for (let i = 0; i < 5; i++) p.ell(10 + i * 3, 27 + (i === 2 ? 2 : i % 2), 1.4, 1.4, '#fff'); p.ell(18, 7 + f, 11, 2.5, '#8e3f74').ell(19, 4 + f, 6, 4, '#a84f8c').rect(13, 5 + f, 12, 2, '#ffc93c').line([[24, 4 + f], [30, 0 + f]], '#fff', 2); }],
  pip: [34, 34, (p, f) => { const a = '#b98a63', d = '#8f6543', l = '#d9ae88';
    p.line([[24, 28], [31, 27], [32, 20 - f * 2]], '#e58a8a', 1).ell(18, 24, 8, 8, a, d, l).ell(15, 25, 5, 6, '#f2dcc2').ell(6, 6 + f, 5, 5, a, d).ell(23, 6 + f, 5, 5, a, d).ell(6, 6 + f, 3, 3, '#f0a8a8').ell(23, 6 + f, 3, 3, '#f0a8a8').ell(14, 12 + f, 9, 7, a, d, l).rect(9, 10 + f, 3, 4, INK).rect(17, 10 + f, 3, 4, INK).set(9, 10 + f, '#fff').set(17, 10 + f, '#fff').rect(12, 15 + f, 3, 2, '#e5767a').rect(7, 18, 16, 3, '#d8344f').rect(19, 20, 4, 6, '#d8344f').rect(19, 23, 4, 1, '#fff').rect(12, 31, 4, 2, '#e58a8a').rect(19, 31, 4, 2, '#e58a8a'); }],
};
const friendSprite = (id, f = 0) => id === 'shadow' ? catSprite('shadow', 'sit', 'open', f * 2) : catCache['v' + id + f] ??= make(FRIEND_ART[id][0], FRIEND_ART[id][1], p => FRIEND_ART[id][2](p, f));
// A small round face for the speech bubble: the top left part of the picture.
const friendFace = id => id === 'shadow' ? portrait('shadow') : catCache['y' + id] ??= (() => { const s = friendSprite(id), w = { biscuit: 46, plume: 36, pip: 32 }[id], h = { biscuit: 40, plume: 30, pip: 24 }[id], c = document.createElement('canvas'); c.width = 36; c.height = 34; const k = Math.min(36 / w, 34 / h, 1.2); c.getContext('2d').imageSmoothingEnabled = false; c.getContext('2d').drawImage(s, 0, 0, w, h, (36 - w * k) / 2, 34 - h * k, w * k, h * k); return c; })();
Object.assign(ART, {
  breadbed: [74, 42, p => { p.poly([[2, 14], [71, 14], [63, 40], [10, 40]], '#c98a4b'); for (let y = 18; y < 40; y += 5) for (let x = 6 + y % 10; x < 66; x += 10) p.rect(x, y, 5, 2, '#8b5626'); p.ell(37, 14, 35, 6, '#e8b77c', '#c98a4b').ell(37, 14, 29, 4, '#fff1dc'); p.ell(12, 9, 8, 6, '#d9944a', '#a8622a', '#f8c47c').ell(62, 9, 8, 6, '#d9944a', '#a8622a', '#f8c47c'); for (const x of [9, 13, 59, 63]) p.line([[x, 5], [x + 2, 9]], '#fff1dc'); }],
  plumeart: [44, 52, p => { p.rect(1, 1, 42, 50, '#ffc93c').rect(1, 47, 42, 4, '#c98a10').rect(5, 5, 34, 40, '#5f8f9c').rect(5, 34, 34, 11, '#4a7482'); const q = new Px(50, 54); FRIEND_ART.plume[2](q, 0); q.outline(); q.d.forEach((c, i) => { const x = i % 50 + 4, y = Math.floor(i / 50) + 9; if (c && x > 4 && x < 39 && y < 45) p.set(x, y, c); }); }],
  piphouse: [48, 66, p => { p.ell(24, 60, 22, 4.5, '#4f9a48', '#357a3a').rect(12, 28, 24, 32, '#fff1dc').rect(30, 28, 6, 32, '#e2cdb0').ell(24, 24, 22, 16, '#d8344f', '#a81f38', '#ff7a8a').rect(2, 29, 44, 12, null).rect(12, 29, 24, 31, '#fff1dc').rect(30, 29, 6, 31, '#e2cdb0').ell(12, 18, 3.5, 3, '#fff').ell(26, 13, 4, 3, '#fff').ell(37, 22, 3, 3, '#fff').rect(19, 45, 10, 15, '#8a5a34').ell(24, 45, 5, 5, '#8a5a34').rect(26, 51, 2, 2, '#ffc93c').rect(20, 33, 8, 7, '#8fd3ee').rect(23, 33, 1, 7, '#8a5a34').rect(20, 36, 8, 1, '#8a5a34'); }],
  nightmarble: [24, 24, p => p.ell(12, 12, 10, 10, '#3b2f7a', '#241c52', '#6a5bc0').ell(10, 13, 5, 3, '#8f6fe0').dots([[7, 8], [16, 9], [14, 16], [8, 16], [18, 13]], '#ffe28a').rect(7, 5, 3, 2, '#fff')],
});
