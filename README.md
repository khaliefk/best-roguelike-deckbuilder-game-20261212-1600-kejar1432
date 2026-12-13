# SOLUNA, the two-faced deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khaliefk/best-roguelike-deckbuilder-game-20261212-1600-kejar1432/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khaliefk/best-roguelike-deckbuilder-game-20261212-1600-kejar1432/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

Every card in SOLUNA carries two faces, one for DAY and one for NIGHT. A
large dial sits over the battlefield and flips each time you end a turn, so
the face that fires is whichever side matches the dial right now. Sun Slash
deals 7 damage in daylight. Play the same card after dark and it deals 5 and
applies Frost instead. Waiting a turn therefore changes what a card does.
Choosing which cards to hold back matters about as much as choosing which
ones to spend.

You walk a branching road across salt flats, 14 floors deep, through ordinary
fights, elites, rest sites, shops, and mystery rooms. At the end waits
VESPERA, Mother of Eclipses. She enrages once her health drops below half,
calls in Eclipse Shards to fight beside her, and telegraphs a heavy TOTALITY
slam a turn ahead, giving you one turn to brace or burst her down.

## How to play

Pick a glowing room on the map to move. Battles are marked with crossed
swords, elites with a skull, rest sites with a cross, shops with a dollar
sign, mysteries with a question mark, and the boss room with a crescent.

In combat you get 3 energy and draw 5 cards each turn. Click a card to play
it, then click an enemy if the card needs a target. Badges above enemies show
what they plan to do next: attack, block, hex, or charge a big hit. Block
soaks damage and then decays. Burn ticks when the enemy takes its turn.
Frost weakens enemy attacks, Vulnerable makes a target take half again as
much damage, and Weak cuts enemy damage by a quarter.

After fights you draft new cards and grow the deck. Rest sites let you heal,
or upgrade a card, which improves both of its faces at once. Elites drop
relics. Shops sell cards, relics, and tonics. A run ends in victory or death,
either way with a score and a letter grade.

Keyboard works too. Number keys 1 to 9 play cards, the arrow keys pick a
target, E or Space ends the turn and flips the dial, D opens the deck view,
P pauses, M mutes, and Escape closes open panels.

Type a seed on the title screen if you want a repeatable run. One seed always
produces the same road, shuffles, rewards, and enemy rolls.

## Run locally

There is no build step and nothing to install. Start the bundled server and
open the page it prints:

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at the `game/` folder works just as well.

## Hand in

The hand-in program copies the game and its screenshots into an output
folder and writes `dossier.json` beside them. Output is byte-identical from
run to run:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot scenes are deterministic. Append `?shot=cover&seed=7` (or `map`,
`reward`, `boss`) to the URL; the full list lives in `shots.json`.

A greedy bot can also play whole seeded runs through the same rules engine
the browser uses, which is how the balance numbers were checked:

```sh
node tools/simulate.mjs 60 1
```

## Features

- 33 two-faced cards across common, uncommon, and rare rarities, every one of
  them upgradeable on both faces
- 14 floors of branching map with battles, elites, rests, shops, and
  mysteries
- 11 regular enemies with telegraphed move cycles, plus the boss VESPERA and
  her Eclipse Shards
- 12 relics and 5 tonics to bend a run around
- Hand-drawn SVG art and synthesized WebAudio sound, with zero image or
  audio files and no network calls
- Seeded runs, a score and grade at the end, and full keyboard play

## Layout

The rules live in `game/src/combat.js` as a pure engine with no DOM access:
runs, combat, the dial flip, rewards, shop, rest, events, and scoring. Card,
relic, and tonic data sits in `game/src/cards.js`, enemies in
`game/src/enemies.js`, and the branching road generator in
`game/src/mapgen.js`. Rendering, input, art, and audio are split across
`game/src/render.js`, `game/src/main.js`, `game/src/art.js`, and
`game/src/audio.js`. The stage itself is `game/index.html` with
`game/style.css`, sized at 1280 by 720. `tools/simulate.mjs` is the headless
balance bot, and `main.ts` is the make.fun hand-in program built on the
unchanged kit library in `vendor/makefun-game.ts`.

## License

MIT. See `LICENSE`.
