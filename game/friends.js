// Who Balou can meet in Nine Lives Below. To rename someone, change the name here (and in the stories).
//
// Every choice makes the friendship grow: 2 points if it is kind, 1 if not. Two points are one heart. Five hearts give the gift.
// What a choice can do: coins, hp, find (luck of the find), risk (chance that it goes wrong, then `lose` happens instead).
const FRIENDS = {
  shadow: {
    name: 'Shadow', about: 'the mysterious stray', voice: [300, 220],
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
        { say: 'Ask for a head start', risk: .35, coins: 16, then: 'Shadow knows every shortcut. Some of them have coins in them.', lose: { hp: -5, then: 'That was not a shortcut. That was a bucket.' } }] },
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
const friendSprite = (id, f = 0) => catSprite(id, 'sit', 'open', f * 2);
Object.assign(ART, {
  nightmarble: [24, 24, p => p.ell(12, 12, 10, 10, '#3b2f7a', '#241c52', '#6a5bc0').ell(10, 13, 5, 3, '#8f6fe0').dots([[7, 8], [16, 9], [14, 16], [8, 16], [18, 13]], '#ffe28a').rect(7, 5, 3, 2, '#fff')],
});
