# Venture Tower, the game

A business decision game set in Lagos. Story mode has eight chapters. Free play has four difficulty levels and no deadline. It is separate from the real studio tower: it uses made-up data only, calls no AI and sends nothing anywhere.

## Run it
`npm start`, then open the printed address. There is no build step. To host it, upload the folder to any HTTPS static host. `tests/` is not needed there.

## Where things are
- `src/engine.js`: every rule and number. No screen code.
- `src/content.js`: ideas, agent names, events and their choices.
- `src/story.js`: characters, chapters, goals, perks.
- `src/world.js`: the 3D street and tower (three.js, in `vendor/`).
- `src/main.js`: screens and buttons. `src/art.js`: icons, portraits, map. `src/store.js`: saves and save codes. `src/sound.js`: sounds.
- `sw.js`: keeps the game on the device for offline play. Change `VERSION` with every release, or installed copies will not update.

## What keeps it varied (2.0.0)
- `src/play.js`: launch day, interviews, the power-cut dash, haggling.
- `src/extras.js`: favour cards, missions, seasons, founders, trophies.
- Apex takes good ideas after one month's warning. Daily challenge: same game for everyone on that date, no server.
- Saves from 1.0.0 still open (`upgrade` in the engine).

## Tests
`npm test` checks the rules. `npm run balance` plays thousands of games with four kinds of simulated player and prints who wins.

## How decisions are scored
Each choice is scored on what the player knew at the time, never on how it turned out: evidence before building, cash kept, acting on good evidence, closing losers, handling events. `q` on an event choice is its score.

## Not tested yet
Real phones, iPhone Safari, Firefox, screen readers, real players. Balance figures come from simulated players, not people.

## Licences
three.js is MIT. Lilita One and Figtree are under the SIL Open Font License. Their licence files are beside them. All other art, text and sound was made for this game.
