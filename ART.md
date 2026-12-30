# How the game looks

Warm, cozy pixel art: saturated colours, soft hand-shaded forms, coloured outlines, lots of small lived-in details, wooden menus. Everything is original and drawn by code. Shared tools are in `game/art.js`.

- **One pixel size.** A sprite pixel is a scene pixel. Never scale or rotate a sprite inside a scene.
- **Light** comes from the upper left, always. Upper edges are lit, lower and right edges are in shade.
- **Colour steps.** Get lighter and darker colours from `tone(colour, steps)`: lights lean to warm cream, shadows to violet. Never shade with grey or black. Three to five clean bands per form, no noise inside sprites.
- **Outlines** are a deep version of the colour they surround, never black. `make()` does this. Dark figures get a light edge on the lit side: pass `rim`.
- **Round things**: `p.ell(x, y, rx, ry, colour, shade, light)` or `p.ball(x, y, rx, ry, [five colours, dark to light])`.
- **Skies and big surfaces** use `sky()`, a 4x4 dither. Far layers are paler and closer to the sky colour, near layers are darker, more saturated and more detailed.
- **Glow** from lamps, torches and the sun: `glow()`. Shadows under things: `shadow()`. Edges of a screen: `vignette()`.
- **Still parts of a scene** are drawn once with `layer(key, w, h, fn)`. Only what moves is drawn every frame.
- **Sizes**: cats 64x60, ordinary opponents about 45 to 60 wide, bosses 80 to 110, items up to 70, icons 14 to 22.
- **Movement**: 2 to 4 frames, 2 to 5 per second, always by whole pixels.
- **Main colours**: wood `#8a4f2a` `#b87333` `#dc9a4e`, paper `#ffe9bd` `#f6d394`, leaves `#2f7a4a` `#4fa04a` `#93c94f`, stone `#6d6580` `#9087a0`, night `#1f1a4a` `#3b3478`, gold `#ffc93c`, red `#d9483b`, water `#2f86c4` `#6cc5e4`.
- **Menus**: paper panels in wooden frames, dark brown text (`--ink`), rarity shown by the frame colour.
- The cats must stay true to Balou, Mickey and Felix. Their colours are in `COATS` and `FUR` in `sprites.js`.
- **Cards** (`cards.js`): each card has its own cartoon painting of 88 by 60 pixels in `PAINT`, made with the drawing tools in `title.js`. `head`, `sit`, `leap`, `crouch`, `curl` and `paw` draw Balou. `face()` puts the painting in its frame: the metal is the rarity, the colour is the side, the window is pointed for an attack and round for defense. Words are laid over it in `below.js`. In the hand one pixel is one point, in the large view two, so keep those sizes. Drawing, playing, discarding and shuffling cards is animated in `below.js` (`settle` compares the hand before and after, by the number every card gets in `toHand`). It stays off when a player turns moving pictures off.
- **The title screen** (`title.js`) uses the same pixels, colours and light as the rest of the game, at night. Balou is twice as big as his normal sprite, but drawn in the same style. He holds one pose; only small lights move.
