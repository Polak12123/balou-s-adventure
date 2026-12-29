# Music

Every tune was composed for this game by Claude, in `tools/music/tunes.py`. No samples of other music, and no music service.

- **Player:** FluidSynth 2.3.4 turns the notes into sound on our side. It is not part of the game.
- **Instruments:** MuseScore General sound library by S. Christian Collins and others, MIT licence; parts of it are public domain or CC0. The licence allows recordings in free and paid apps.

A new file: `python3 tools/music/run.py home1`, then `python3 tools/music/pack.py game/music home1`. Put the length it prints in `LONG` in `game/music.js`, and the name in `PLACES`.
