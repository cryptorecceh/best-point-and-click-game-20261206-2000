# The Clockmaker's Attic

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/cryptorecceh/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/cryptorecceh/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click adventure in one lamplit room. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## The game

The grandfather clock stopped at five to twelve — and time with it. Master Anselm
needs three chimes to wake it: a brass gear from the locked workbench drawer, oil
from the shelf, and the moon crank that Momo the cat knocks off the shelf when you
pet her. Click what looks usable, talk to Anselm (he remembers what you have done),
and watch the inventory strip: select an item, then click where it belongs.

Seven hotspots, four inventory objects, a three-step puzzle chain solved from the
story rather than by combining everything with everything, and a win screen when
time is restored.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` from any static file server. No build step, no network
requests, no dependencies — plain HTML, CSS and ES modules, painted entirely in
canvas 2D.

## Screenshots

`shots.json` lists the four shots; each is a real render of the game in a browser
(`?shot=start|play|chime|end&seed=1`): the title, the first chime with Anselm's
line and two objects in the inventory, the second chime, and the win screen.

## Files

- `game/src/config.js` — every number, colour, hotspot and line of dialogue
- `game/src/world.js` — the state machine: inventory, chimes, and what each click does
- `game/src/render.js` — all canvas painting: the room, the clock, Anselm, Momo
- `game/src/input.js` — mouse, hover and keyboard
- `game/src/shots.js` — the staged screenshot scenes, played through the real rules
- `game/src/random.js` — seeded random for dust, stars and the cat's tail
- `game/src/main.js` — boot and the one loop
- `main.ts` — the hand-in program (copies `game/` and `screenshots/`, writes the dossier)

---

<sub>Entered on [make.fun](https://make.fun/?ref=zdkc9vmx&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
