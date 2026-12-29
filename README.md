# Balou's adventure

A cozy pixel art game for iPhone about Balou, a devious, playful and very hungry black cat.

- **Home:** feed, cuddle and play with Balou, decorate his room, fill the scrapbook and trade up spare finds. Rarer finds come in puzzle pieces: 3 for rare up to 20 for godlike.
- **Neighbourhood:** pick a place and Balou walks on by himself. Tap things to search them, tap an empty spot to jump, and swipe down to slide under things (arrow keys on a computer). At a signpost you pick the way: a mini-game, a sleeping dog to sneak past, a quiet street or a busy one where a goose may chase him. A long streak of good moves gives him the Zoomies. He has 5 hearts and keeps everything he finds.
- **Friends:** meet Biscuit, Madame Plume, Pip and, far below, Shadow. Kind choices grow the friendship, good friends visit at home and best friends give a special item.
- **Nine Lives Below:** a dungeon played with cards that are cat moves. Go home with the loot, or risk it for better loot.
- **Mickey and Felix** give advice. Pick one, or let them take turns.

## Play it

The game is a plain web page with no build step. Serve the `game` folder and open it in a browser:

    cd game
    python3 -m http.server 8000

## Where things are

| File | What is in it |
|---|---|
| `catalog.js` | Finds, rarities, bonuses, places, advice and banter |
| `trip.js` | Rules of Nine Lives Below: cards, opponents, map |
| `walk.js` | The neighbourhood walks |
| `stops.js` | Forks in the road, the mini-games and sneaking past the dog |
| `friends.js` | The characters Balou can meet: names, stories, choices and gifts |
| `sprites.js` | All pixel art, drawn by code. Cat colours are in `COATS` |
| `scenes.js` | Backgrounds for home, the neighbourhood and Nine Lives Below |
| `game.js` | The save, menus, input and main loop |

Progress is saved on the device, in the browser's local storage.

The font is Jersey 20, under the SIL Open Font License (`game/fonts/LICENSE.txt`).
