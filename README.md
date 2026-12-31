# Balou's adventure

A cozy pixel art game for iPhone about Balou, a devious, playful and very hungry black cat.

- **Home:** feed, cuddle and play with Balou, decorate his room and fill the scrapbook. In the kitchen he cooks dinners from the ingredients he finds while flying. Better dinners keep him full for longer, from half an hour for kibble to a whole day for godlike food, and make him stronger in Nine Lives Below. His bed holds the rewards for time away: ingredients he dreams up, also with the app closed, and a boost for the next run. They get more and rarer for 24 hours, and claiming starts the timer again. He naps in it now and then, just for show.
- **Balou's own ideas:** he jumps on his bed, scratches and climbs his post, eats the plant, swats the painting, watches birds and plays with his toy. Tap a thing to make him do it. The shop is a corner of his room, with shelves and a counter.
- **Neighbourhood:** pick a place and fly through the gates. Tap to flap. One bump ends the flight, and Balou keeps everything he found. Six places, one for every rarity: garden, rooftops, fish market, alley, park and harbour. Each has its own ingredient, and every 25 gates each find counts once more. It is one long journey: every 20 gates the scenery slowly turns into the next place. Balou then finds the ingredient of that place, if it is open. The next place opens for a number of ingredients of the one before it. In the kitchen, 100 ingredients can be traded for 1 of the next rarity.
- **Upgrades:** every kind of furniture and gear starts at common 1, with every common item unlocked, and climbs to common 100, then rare 1 to rare 100, and so on. The step to a new rarity also takes puzzle pieces, found in Nine Lives Below or bought with gold coins (except godlike ones). Furniture gives passive bonuses, gear gives powers to press during a fight, and both get a little stronger with every level. Any unlocked look can be used without losing a bonus. Every legendary and godlike item has a special power that nothing else has.
- **Nine Lives Below:** a dungeon played with cards that are cat moves. It has its own tab at home, which leads to the clearing in front of the cave. There Mickey and Felix trade boosts for ingredients: three at a time, out of a pool of 60 (`boosts.js`). Every boost asks for a random mix from the open places, more for the most helpful ones, and there are other boosts after every run, or once every 10 minutes when he asks for them. Balou also packs cooked dinners. Gold from here is the only money in the game. The way in costs gold, but the first level is free for a player who can't pay. Three long floors of 16 rooms, each with a map to choose a way through and a boss at the end, and then a short, dangerous fourth one. After a boss: go home with the loot, or risk it for better loot. Beating the third boss opens a harder level with more gold coins, which pay for anything. Balou carries one weapon in his mouth, chosen in front of the cave. There are five kinds with six weapons each, from common to godlike: swords, daggers, bows, guns and odd ones like a frying pan. All share one level, every weapon has its own pieces and its own trick, and any weapon of the next rarity opens that rarity. He can also carry it at home.
- **Mickey and Felix** give advice. Pick one, or let them take turns.

## Play it

The game is a plain web page with no build step. Serve the `game` folder and open it in a browser:

    cd game
    python3 -m http.server 8000

## Where things are

| File | What is in it |
|---|---|
| `catalog.js` | Items, prices, bonuses, gear powers, flight settings, places, advice and banter |
| `below-data.js` | Everything in Nine Lives Below: cards, opponents, bosses, charms, treats, surprises, floors |
| `below-foes.js` | Art of the opponents on the deeper floors |
| `arms.js` | Art of the weapons |
| `trip.js` | Rules of Nine Lives Below: the run, the map and the fights. Draws nothing, so it also runs in Node |
| `below-art.js` | Art of Nine Lives Below: opponents, rooms, card pictures, signs |
| `below-map.js` | The map of Nine Lives Below: round caves, tunnels and signs, with water or lava around them |
| `below.js`, `below.css` | Screens and animations of Nine Lives Below |
| `fly.js` | The flying game |
| `camp.js` | The clearing in front of Nine Lives Below, with the stall |
| `title.js` | The title screen: the name of the game, and Balou sitting in front of the cave at night with his sword |
| `friends.js` | Shadow, a character met in Nine Lives Below |
| `seasons.js` | Seasons and holidays in his room and on the map, and Balou's birthday |
| `levels.js` | Balou's level: the gifts, and the ten costumes with their drawings |
| `art.js` | Drawing tools and the look of the game: colour, light, outlines, skies. Rules in `ART.md` |
| `sprites.js` | All pixel art, drawn by code. Cat colours are in `COATS` |
| `scenes.js` | Backgrounds for home and the neighbourhood |
| `game.js` | The save, menus, input and main loop |

Progress is saved on the device, in the browser's local storage. The iPhone app keeps a second copy in the phone's own storage, and one from an earlier day (`keep.js`).

The font is Jersey 20, under the SIL Open Font License (`game/fonts/LICENSE.txt`).

## Playtests

`node tools/playtest.js [runs per player] [level:depth ...]` plays Nine Lives Below by itself with six playstyles, different gear, dinners and weapons, and shows how many players beat each floor. For example `node tools/playtest.js 100 0:1 60:4,6`. Run it after changing the numbers in `below-data.js`, `trip.js` or `catalog.js`.

## The iPhone app: notifications and Game Center

The folder `app` packs the game as an iPhone app with [Capacitor](https://capacitorjs.com). On a Mac with Xcode, or on a Mac in the cloud:

    cd app
    npm install
    npm run sync
    npm run open

The app sends messages while the game is closed (`game/notices.js`). `later()` in `game/game.js` decides what they say and when. No server is needed: the phone keeps the plan itself, and the game renews it while it is open. Nothing pops up inside the game.

The player signs in with Game Center, and GameKit keeps the save in the player's own iCloud (`game/cloud.js` and `app/ios/App/App/GameCenterPlugin.swift`). A new phone takes that save over, and when two phones both played on, the player picks one. This needs the paid Apple Developer Program. In Xcode, under Signing & Capabilities, check that Game Center and iCloud with iCloud Documents are on, with the container `iCloud.app.balousadventure.game`, and add Game Center to the app in App Store Connect. To try the app with a free account, first empty the setting "Code Signing Entitlements": then everything works except Game Center.

**Without a Mac:** the workflow `.github/workflows/iphone.yml` builds the app on a Mac in the cloud. It puts `Balou.ipa` on the release page `iphone-test`, for [Sideloadly](https://sideloadly.io), and pictures of the app in an iPhone simulator on `iphone-check`. The .ipa is not signed, has an app id of its own (`app.balousadventure.game.test`), and leaves Game Center out (the Swift flag `SIDELOAD`), because a free Apple account can't use it. A run takes about 7 minutes of Mac time, which counts for the free amount GitHub gives every month.

The leaderboard for flying (`game/ranks.js`) starts again every Monday at 0:00 UTC. In App Store Connect, add a recurring leaderboard with the id `balou.longestflight.week`: integer, high to low, best score, starting on a Monday at 0:00 UTC, lasting 7 days and repeating every 7 days. Until then the game shows only the player's own flights. The goal of the week, 100 gates in one flight, and the best 5 players each give 1 flying fish; 3 of them cook the rainbow dinner.

The app has not been tried on a real iPhone yet. The messages, the saves and Game Center were tested with stand-ins for the parts of the phone. Before the first upload to Apple, check the app id in `app/capacitor.config.json`, because it can't change afterwards.

## The Android app

`app/android` packs the same game for Android, and needs no Mac. With Java 21 and the Android SDK (platform 36):

    cd app
    npm ci
    npm run sync:android
    cd android
    ./gradlew assembleSideload

Set `BALOU_KEYSTORE` and `BALOU_KEYSTORE_PASSWORD` to sign it, because a phone refuses an unsigned app. Raise `versionCode` in `app/android/app/build.gradle` for every new version, and keep using the same key: only then it installs over the old one and keeps the save. It has no Game Center, so no shared leaderboard and no save online. It has not been tried on a real Android phone yet.
