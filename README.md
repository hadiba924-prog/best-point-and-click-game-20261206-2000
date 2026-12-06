# The Last Light of Gull Rock

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hadiba924-prog/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hadiba924-prog/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the
[make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000):
dusk is falling on Gull Rock, the lighthouse lamp is dark, and the supply ship
*Meridian* is due at midnight. Talk to Captain Bram — he remembers everything
you do — find the oil, earn his key, open the sea chest, and light the lamp
before the ship finds the rocks.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No build step, no network requests, no downloads: every pixel is
painted on canvas and every sound is synthesized with WebAudio.

- **Click** a hotspot to look, take, talk or use. The cursor and the gold
  markers say what answers back.
- **Click an inventory object** to pick it up, then click a hotspot to use it
  there. Click empty ground to put it away.
- **Keys:** `1`–`3` select inventory, `Esc` puts things away, `M` mutes,
  `R` restarts, `Space` advances dialogue.

## The puzzle

1. Talk to Captain Bram — he warns you about the *Meridian* and what the
   lamp needs: oil, a fresh wick, and a turn of the crank.
2. Take the oil can from the workbench.
3. Talk to Bram again — seeing the oil, he hands over his spare brass key.
4. Open the sea chest with the key and take the spare wick.
5. Oil the lamp, fit the wick, and turn the crank. The light is lit.

Every wrong combination answers in story, never with a bare "that doesn't
work" — and Bram's lines change with what you have done, what you carry,
and how many times you have asked.

## Layout

- `game/index.html` — the page: one canvas, one module script.
- `game/src/main.js` — boot, input routing, frame loop.
- `game/src/state.js` — game state and the item catalogue.
- `game/src/puzzle.js` — the puzzle chain and Bram's memory (pure logic).
- `game/src/scene.js` — the painted backdrop: dusk sky, sea, cliff,
  lighthouse, porch, workbench, chest, and the item art.
- `game/src/characters.js` — Captain Bram, the gull, the distant ship.
- `game/src/hotspots.js` — hotspot shapes, hit-testing, pulsing markers.
- `game/src/dialogue.js` — the dialogue box and text wrapping.
- `game/src/inventory.js` — the inventory strip and item selection.
- `game/src/audio.js` — synthesized WebAudio: pad, clicks, lock, lamp, horn.
- `game/src/ui.js` — title bar, toast narration, ending screen.
- `game/src/render.js` — one frame, back to front.
- `game/src/shots.js` — staged states for the screenshots (`?shot=`).
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via `vendor/makefun-game.ts`).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the game's own code.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
