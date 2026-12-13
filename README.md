# SOLUNA — the two-faced deckbuilder

[![make.fun](https://img.shields.io/badge/make.fun-best--roguelike--deckbuilder--game--20261212--1600-ffb340)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder where **every card has two faces**. Combat alternates
between ☀ DAY and ☾ NIGHT: the great dial flips at the end of every turn, and
a card fires whichever face matches the dial. Sun Slash hits for 7 by day but
deals 5 + Frost by night. Holding a card one turn turns it into a different
card, so the hand you keep is as much a decision as the hand you play.

Cross 14 floors of salt flats (branching battles, elites, rests, shops and
mysteries) and stop **VESPERA, Mother of Eclipses**, who enrages below half
HP, summons Eclipse Shards, and charges a TOTALITY slam you can see coming.

## How to play

- **Map:** click a glowing room. ⚔ battle, ☠ elite (drops a relic), ✚ rest
  (heal or upgrade both faces of a card), $ shop, ? mystery, ☾ the boss.
- **Combat:** 3 energy, draw 5 each turn. Click a card to play it, click an
  enemy to aim. Enemy badges telegraph the next move: ⚔ damage, 🛡 block,
  ✦ hex, ☠ charging. Block absorbs damage then decays. Burn ticks at the
  enemy's turn, Frost cuts its attacks, Vulnerable adds +50% damage taken,
  Weak cuts enemy damage by 25%.
- **Build:** 33 cards across common / uncommon / rare, all upgradeable, plus
  12 relics and 5 tonics. Win or fall, the run ends with a score and grade.
- **Keys:** 1-9 play a card, ←/→ choose target, E or Space ends the turn
  (and flips the dial), D deck view, P pause, M mute, Esc closes panels.
- **Seeds:** type a seed on the title screen. The same seed gives the same
  road, shuffles, rewards and enemy rolls.

## Run it locally

No build step, no network, no dependencies. Any static server works:

```sh
node serve.ts            # then open http://localhost:8080
# or: python3 -m http.server -d game 8080
```

Hand-in check (copies `game/` and `screenshots/` out and writes
`dossier.json`, byte-identical across runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Balance proof: a greedy bot plays full seeded runs through the same rules
engine the browser uses.

```sh
node tools/simulate.mjs 60 1
```

Screenshot scenes are deterministic: `?shot=cover|map|reward|boss&seed=7`
(see `shots.json`).

## Layout

- `game/index.html`, `game/style.css` — the 1280×720 stage.
- `game/src/combat.js` — pure rules engine (no DOM): run, combat, the dial
  flip, rewards, shop, rest, events, scoring.
- `game/src/cards.js` — 33 two-faced cards, 12 relics, 5 tonics.
- `game/src/enemies.js` — 11 enemies with telegraphed move cycles, the boss
  with an enrage moveset, and her shards.
- `game/src/mapgen.js` — the 14-floor branching road.
- `game/src/art.js` — hand-drawn SVG portraits and backdrops, zero images.
- `game/src/render.js` — state to HTML: dial, split cards, intent badges.
- `game/src/main.js` — input, sound triggers, screenshot scenes.
- `game/src/audio.js` — synthesized WebAudio effects, no audio files.
- `tools/simulate.mjs` — headless balance bot.
- `main.ts` — the make.fun hand-in program; `vendor/makefun-game.ts` is the
  kit library, unchanged.

## License

MIT. See `LICENSE`.
