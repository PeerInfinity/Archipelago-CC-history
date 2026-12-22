# As-built: `new-loop-resets1` (NEW-LOOP-RESETS-1)

When a new loop starts, every game starts its own run again, once, however the loop was started: Clear Queue, Restart, Hard Reset, the queue's end under Auto-restart, or the mana running out.

- ⚖ the maintainer 2026-12-21 (0abe1df1-9957-461f-a7b0-f0933c9281b7): at every new loop, however started, collected maze mana tiles come back and JtA and omsi start their own run again.
- ⚖ the maintainer 2026-12-21 (6dbfdb3c-4fa6-406f-ba27-bb8f0ee6b9e4): auto-restart at the queue's end is a new loop; Hard Reset resets the games.
- ⚖ the maintainer 2026-12-21 (ec8e1eb8-fc59-4793-a94c-21a4a524a7e5): Clear starts a new loop.
- ⚖ the maintainer 2026-12-21 (7d9421b6-cb82-4dc2-9ea9-d12dd09843d9): Restart stops a maze walk and puts the player at the start.
- ⚖ the maintainer 2026-12-21 (502494b0-8614-47c0-b004-466955b1e2e1): the queue begins in the start region.
- ⚖ the maintainer 2026-12-21 (dc3cca3b-5960-4d93-9521-e1cfa673ae5b) and (ea358355-2f00-4480-8e63-6a08e8661978): "Always new" room; "At the start".

Branch tip `b48f159d92`. Landed: train 513, main `0f1b76662c`; deployed to Pages by run 50938798740 (success). 15 commits, 46 files.

## What changed

- One place decides that a new loop starts: `loops/newLoop.js` (`runNewLoop`). The order is always: `gameState:loopReset` (every game resets) → the player is moved to the start (always, also when already there; `fromReset`) → `loopState:loopReset {mana, moved}` → parked things go on. Loops asks no game by name.
- A game's own run-out (a maze out of mana) uses `fireLoopResetTeleport` + `loops.announceForeignNewLoop`. That publishes `loopState:loopReset` only in Loop mode: with Loop mode off a maze can still run out of mana, and that is no new loop.
- New event `gameState:manaEmpty`, registered as a publisher.
- The maze ends every walk at a new loop, and a step that starts one stops there. Collected mana tiles come back (`mazeRoomUI.js`, `mazeRoomVisualizer.js`).
- The Seedling glue (`flashPanel/seedlingRegionGlue.js`) declines a second move when `moved:true`, so a new loop gives exactly one teleport to the start.
- The loop runner (`playbackBot/loopModeRunner.js`): a refused Bot walk, retried every second, begins no new loop while nothing was played since the last one: same mana, player at the start, and no action, queue end or off-plan region since (`_freshLoopMana`). Before, each retry began a full new loop (10 in 10 s). Stopping the Bot after one try under the NES view is S19's work, not this slice's.
- Also touched: `actionNodes/index.js`, `noiz2saSubstrate/index.js`, `resourceChannels/resourceChannelsLibrary.js`, `loopStats/loopStatsUI.js`, `gameState/{index,state}.js`, `loops/{eventCoordinator,index,loopState}.js`, `init-bundled.js`.
- In-app rows (`tests/testCases/newLoopResetsTests.js`): `jta-new-loop-every-button`, `omsi-new-loop-every-button`, `maze-new-loop-every-way-in`. They leave Loop mode the app's way (`loops:setLoopMode disable` + `discovery.syncDiscoveryOverrides`). Setting the flag alone left Discovery's Loop-mode overrides on, which hid the next row's maze exits (`maze-tile-art-from-pack-stack` failed after it). Changed rows: `jta-bot-walkto-exit` and the Cloudberry Record row turn Auto-restart off before their queue ends.
- Docs: `loop-recording.md`, `jta.md`, `flash.md`, `action-nodes.md`, `gotchas.md`, `playback-and-debugging.md`, `features/loops.md`, `user/modules/loops.md`; generated index regenerated.

## Checks at the tip `b48f159d92` (all success)

- test-templates 50910676646; JSUT push 50910675558, unittests 50910675759; train tier 50910681789 (5/5).
- Manual batches: 50910698717, 50910715375, 50910720792, 50910725988, 50910731570, 50910736480, 50910744444, 50910754780, 50910763169.
- ×8 of the four new or changed rows: 8/8 normal 50910688356, 8/8 bundled 50910693372. Headroom OK (max seedling-js 54%).
- JSUT delta against 50865513506: +60 tests, none lost.
- Mutants: removing the always-move, the Loop-mode gate on the run-out, the glue's decline, or any of the four clears of `_freshLoopMana` each turned a test red.
- CARRY from planning-40; mazeRoom/ OK from design-29.

## Live check: passed on Pages, main `0f1b76662c`, 2026-12-21

Headless Chrome, 1600×1000, real clicks on Loops' buttons; the page's stamp said `0f1b766 · bundled`. Two page loads, 90 s apart, no 429. The 17 frontend source files of the slice served by Pages are byte-equal to `0f1b76662c`, and the served bundle holds the retry cure and the always-move.

- Maze at the start (omsi test world): after Restart, Clear Queue and Hard Reset, the collected mana tile is back, the player is on the entrance, the mana is full, and games and Loops are told once each.
- omsi: Restart in its town moves the player to the start at once and starts its run again once (gold 7 → 0).
- omsi: an auto-restarting queue that ends (a Bot block in the start maze) starts one new loop and a fresh omsi run.
- JtA: Restart and Clear Queue in a zone start its run again once, with full energy.
- The same cases passed on localhost (ES modules) first.
- The first runs failed on the script, not the app: Restart and Hard Reset sit in the Loops panel's "Controls" section, which starts collapsed (since `7f7cceb879`, 2026-03-08). The script now opens it with a real click, as a player does.

Not checked live: an auto-restarting queue in JtA; games whose panel is out of sight (hidden games); the last mana spent on an exit; the mana running out on a step (the in-app row covers it). Seedling, Action Nodes and noiz2sa new loops were checked by unit tests only.

## Known, not changed

- JtA late gain at a world load (on main, not this slice): `jtaSubstrateWrapper/bridge.js` `_pollTick` mirrors energy deltas into the pool without a clamp. Trace: after the rules load the pool was 100/100; 75–90 ms later a late `substrate:resourceDelta` from JtA, carrying the old world's gain (+999999940 after `jta-bot-walkto-exit`'s `setEnergy(1e9)`, or +67), pushed the pool to 1000000040/100 or 167/100. That happened in 5 of 7 local runs; the next new loop set the pool back to 100/100. The JtA row now marks a run by an absolute energy (half the maximum), so it no longer depends on the pool.
- Seen once, not traced: in the omsi test world on localhost the Loops panel showed Mana 105/100 before any new loop (screenshot in the evidence). The new loops themselves set it to the full pool.
- A refused Bot walk that SPENDS mana each try still begins a new loop at each 1 s retry (10 in 10 s): something was played. Under the NES view the Bot stops after one try: S19's work.

## Evidence

`new-loop-resets1-evidence/`: `livecheck.mjs` (the live check), `slot.sh` (localhost, then Pages only if every localhost case passed by a real click), `served.sh` and `served.log` (served files = main), the run logs in order (`slot.out`: the click timed out; `run1-slot2.out`: the Controls section found; `run2-slot3.out`: the wrong header; `slot4.out`: all passed), the Pages screenshots, and the screenshot of the collapsed Controls section.
