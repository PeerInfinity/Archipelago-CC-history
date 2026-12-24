# SEEDLING-MAZE-MANA-1: as built

Landed 2026-12-24 as train 597, main be7e0ed53e; branch tip 32fb6937d8. Main merged once into the branch (d9db6ca332, on 16224a4a35). No gitlink moved.
Licence: ⚖ the maintainer 105c8f91 ("C: make it cost mana"), bf71e608 ("A: store no prices"), e4774c5f (playback pays), 18a1da41 (2026-12-24: "A: no stored prices, better Generate Costs"; "A: repair it").

## What it does
In the Seedling playthrough maze, steps cost mana in Loop mode, and only there.
- The world's payload carries `loopModeMana` and, per room, `longestShortestPath`: the longest way from an exit to another exit or to a check (under 2: the farthest walkable cell from an exit; the entrance counts as an exit). A step costs the level's price divided by that count. The producer writes both fields, `--source` builds too; a copy placed in another world drops `loopModeMana`.
- Whether a step pays is read on every step from Loop mode (`_roomCostsMana`): off → free at once; on again → paid at once, nothing reloaded.
- Bot blocks, playback and Explore from the queue always pay. A hand step (keys, ▶, Explore button, Playback Bot) pays only in the level whose block the player plays.
- No price is stored: the first Loop mode asks Generate Costs or Accept Defaults, as in every world. Level 0 is free by the start-region rule (2026-09-06).
- A step that spends the last mana begins a new loop and is no turn of the hazards.
- The NES view hands a Bot block to the player (Build ROM running or failed); `loops:substrateActionCompleted` carries `toPlayer: true`.
- Census: `loopModeMana` and `longestShortestPath` are base opaque fields; the inert allowlist in `mazeExportDerivedRules.test.js` is eight, not nine.

## Numbers
- After Generate Costs, Levels 0 to 11 cost 0, 50, 6, 6, 7, 7, 8, 9, 11, 14, 21, 54; Level 86 costs 65.
- First five checks with Generate Costs, the Bot playing, no help (real loop runner, StateManager, CostPlanner, maze panel and walker in Node, not in the browser): Level 86 chest loop 1, Sword in Level 10 loop 2, Level 11 chest loop 3, Level 17 chest loop 4, Level 36 chest loop 5. Mana paid per trip 146, 111, 190, 196, 203.
- Explore Level 8, then Level 9: fog off → through, mana 59.4 → 47.6. Fog on → Explore costs 36.3, a pushed block shuts the way to Level 9 (the case accepted in 18a1da41), and Loops stops the queue with no line saying why (main's behaviour, on the planners' replan list).

## Checks
- Engine md5 95e3d9bad0ebd01a6103b6805cfe786e at the merge and at the tip. Producers `--check` rc 0.
- Two reds at the first pushed tip 1f3f95d4b8, both repaired in tests: the in-app row, fast batch in both boots (an order race with Loops' late rules cycle; the row now waits for the reset with no prices left), and the dead-prune mutant pin in `seedlingDeadPruneProjection.slow.test.js` (a step count moves only where the entrance moved). The census test was red from 23b462afde to the merge; fixed by 22a700cd54.
- CI at 32fb6937d8, all success: JavaScript Unit Tests 51631042365 (41998 passed, 7 skipped, 0 failed; slow 913/913) and train tier 51631059946 (5/5), unittests 51631042387, Test Templates 51631040439 (fast batch headroom 62 % bundled, 63 % ES), row `seedling-maze-steps-cost-in-loop-mode` ×8 51631051805 and 51631055837 (8/8 each boot), playback-bot 51631044254 and 51631047635.

## On the public site
2026-12-24, 18:34 UTC, one page load, headless Chromium; the served bundle carries be7e0ed.
- The in-app row ran on the served build: passed in 23.9 s, every condition green (keys free with Loop mode off; Bot blocks pay; each step the level's price over the room's longest way; keys paid in Loop mode; free again after off).
- A real click on Generate Costs in the Seedling maze: Loop mode on after 6.7 s, Levels 0 to 11 at 0, 50, 6, 6, 7, 7, 8, 9, 11, 14, 21, 54.
- No page error; two 404s for `customData/seedling_textadventure.json`, which the build before has too. No 429 in 2,144 requests.

## Not checked
- The five loops and Level 8 → 9 in the browser (Node only).
- The Loops panel's look when the fog-on Explore shuts Level 8 (from code).
- A Loop mode press in the gap after loading a world without prices may be switched off by Loops' own late rules cycle: read in main's code, not reproduced by hand; for the backlog.
