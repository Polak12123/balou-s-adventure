# Balou's adventure

A cozy pixel art game for iPhone about Balou, a devious, playful and very hungry black cat.

- **Home:** feed, cuddle and play with Balou, decorate his room and fill the scrapbook.
- **Neighbourhood:** pick a place and fly through the gates. Tap to flap. The further Balou gets, the more coins every gate is worth. One bump ends the flight, and he keeps all his coins.
- **Shop:** coins buy furniture, gear and food. Furniture gives passive bonuses, gear gives powers to press during a fight. Every legendary and godlike item has a special power that nothing else has.
- **Nine Lives Below:** a dungeon played with cards that are cat moves. Go home with the loot, or risk it for better loot. Every boss calmed makes it a level harder. Puzzle pieces found here make an item cheaper in the shop, and godlike items can only be found here.
- **Mickey and Felix** give advice. Pick one, or let them take turns.

## Play it

The game is a plain web page with no build step. Serve the `game` folder and open it in a browser:

    cd game
    python3 -m http.server 8000

## Where things are

| File | What is in it |
|---|---|
| `catalog.js` | Items, prices, bonuses, gear powers, flight settings, places, advice and banter |
| `trip.js` | Rules of Nine Lives Below: cards, opponents, map |
| `fly.js` | The flying game |
| `friends.js` | Shadow, a character met in Nine Lives Below |
| `sprites.js` | All pixel art, drawn by code. Cat colours are in `COATS` |
| `scenes.js` | Backgrounds for home, the neighbourhood and Nine Lives Below |
| `game.js` | The save, menus, input and main loop |

Progress is saved on the device, in the browser's local storage.

The font is Jersey 20, under the SIL Open Font License (`game/fonts/LICENSE.txt`).
