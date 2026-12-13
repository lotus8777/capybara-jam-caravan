# Capybara Jam Caravan

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/lotus8777/capybara-jam-caravan/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/lotus8777/capybara-jam-caravan/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**A complete roguelike deckbuilder about getting jam past the weather.**

Mabel the capybara has one wagon of jam, eight floors of orchard, and a deck
that gets stranger every time she wins. Grumpy rainclouds, a pickle knight,
a crow bandit and one enormous storm kettle all have opinions about the
Harvest Festival. Stack Jam on them. Pop it.

![Battle on the Windy Lane](screenshots/1-cover.jpg)

## The run

- **A branching map of 8 floors** — battles, elites guarding trinkets, nap
  spots, Hazel the hedgehog's stall, and roadside tales (a duck ferry, the
  oldest plum tree, a barrel labelled DO NOT SHAKE) — ending at **Baron
  Stormkettle**, who has boiled every festival since 1903.
- **Telegraphed intents, always.** Every foe's next move sits in a big bubble
  above its head — `⚔ 12 Downpour`, `🛡 8 Puff Up`, `+2 Sharpen Beak` — so
  every turn is a real decision: block the 14, race the buff, or pop the Jam
  before the cloud shields up.
- **Jam is the whole trick.** Jam ticks for 2 per stack at the end of your
  turn, straight through Block — or **Plum Pop!** cashes the whole stack in
  for 5 a stack. Around that core: **Ripe** (+50% attack damage), Block you
  can save up and throw with Picnic Finale, Might, powers, retain, exhaust,
  draw and energy engines.
- **26 cards, 8 trinkets, 9 foes.** Jam Cannon, Melon Meteor, Blanket Fort,
  Second Breakfast, Golden Hour; a Brass Spoon, a Jam Thermos, a Sturdy
  Basket that keeps your Block overnight. Three-card rewards after every
  fight (skipping is a real strategy), card removal at naps and the shop.
- **Seeded runs.** `?seed=plum` grows the same orchard every time; no seed,
  a fresh one. A run takes about ten minutes and is genuinely losable —
  the greedy test pilot wins roughly two runs in three.

## Playing

Click a foe to aim, click a card to play it, **END TURN** when the jars are
empty. Keys: `1`–`8` play cards, `E` end turn, `←`/`→` aim, `D` deck,
`M` mute. Touch works too. Floating damage numbers, turn banners, and a
fully synthesized soundtrack of jam pops and festival bells — no audio
files, no images, no network. Everything on screen is hand-drawn SVG in
`game/src/art.js`.

## Running it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server works; the game is plain HTML/CSS/ES modules with
zero dependencies and zero network requests. Useful query strings:
`?seed=7` (a known orchard), `?fast=1` (skip animation delays),
`?shot=battle|map|reward|boss&seed=7` (stage an exact moment, the way the
screenshots were taken).

## Structure

| File | What lives there |
| --- | --- |
| `game/src/cards.js` | The 26-card library, starter deck, rewards, trinkets |
| `game/src/enemies.js` | Foes, move lists, encounters, intent choice |
| `game/src/battle.js` | Pure battle engine — hands, Jam, Block, events; no DOM |
| `game/src/run-map.js` | The 8-floor branching road, shop, roadside tales |
| `game/src/art.js` | Every painting: Mabel, the weather, card pictures, the orchard |
| `game/src/audio.js` | Synthesized pops, thumps and bells (WebAudio) |
| `game/src/random.js` | Seeded RNG — one orchard per seed |
| `game/src/main.js` | Screens, input, floating numbers, screenshot staging |
| `main.ts` | Hands the entry in: copies `game/` + `screenshots/`, writes the dossier |

Because the battle engine is pure logic that emits events, whole runs can be
simulated headlessly — which is how this was balance-tested, alongside real
mouse-and-keyboard play in Chromium.

## License

MIT — see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=gvm444ds&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
