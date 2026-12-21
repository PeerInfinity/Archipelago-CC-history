# As-built: `exits-click-loop1` (EXITS-CLICK-LOOP-1)

In Loop mode a click on an open, known exit in the Exits panel takes the player through. The first click on an unknown exit only discovers it.

- ⚖ the maintainer 2026-12-21 (ff307542-377b-4edb-a93c-1723b191ad52): go through a known exit.
- ⚖ the maintainer 2026-12-21 (cc146b6c-2b11-4d49-95f9-fd1d437bfc1d): in game rooms too, where the Loops gate lets the click pass.
- ⚖ the maintainer 2026-12-21 (b4fa8211-fdfa-462b-a1cf-e8c4779a5d01): land as built; the cure of the maze-walk hang (below) follows as its own slice.

Branch tip `4fa8d84921`. Landed: train 507, main `2c6a4c2bc2`; deployed to Pages with main `aa4f900698` (run 50879470481).

## What changed

- `frontend/modules/discovery/index.js`: a click on a known exit goes on to the Regions step in Loop mode as well. Before, Discovery stopped it without a message.
- `frontend/modules/discovery/exitClick.test.js`: 28 tests, one for each way a click can go, game rooms included.
- `frontend/modules/tests/testCases/panelClicksTests.js`: in-app row `panel-clicks-exit-in-loop-mode`. Its load waits until the loop costs are cleared; without that it failed after a row that had left loop costs behind.
- Docs: user pages for the Exits and Discovery panels, developer page for the Exits panel.

Not changed: the Loops gate. It still refuses a click in a game room with an empty queue, with a message.

## Known: a click while the queue walks a maze hangs the queue (b4fa8211)

This is older than the slice: the Regions panel does it on main `4e3fe57fb1`. The slice adds the Exits panel as a second way in.

| Room the queue is playing | Click the wanted exit | Click another exit |
|---|---|---|
| Rooms the Bot plays (JtA, text adventure, Omsi, Noiz2sa, bounce, Cloudberry, Seedling); unit measurement only | the queue goes on | paused until the next loop |
| Mazes with mana; unit measurement and real clicks | **hangs** | **hangs** |

- "Hangs": the player is through, the queue still says "running" on the same entry 30 s later, without a message. Restart gets out of it.
- Cause: `loopState` watches `gameState:regionChanged` for a walk of the Bot (`_handleBotWake_regionChanged`), but not for a walk handed to the maze panel (`_delegatedAction`), and the maze panel does not answer when its room is left.
- Real clicks: one or two runs per case, on `procgen_maze` AP_3 with mana and loop costs switched on by the script. The committed world has no mana, so its mazes are never handed to the queue.

Proposed cure, tried only as a runtime patch in a unit measurement (all four maze cases came out right):
1. `loopState.js`, the `gameState:regionChanged` listener: for `_delegatedAction`, the wanted region completes the entry and any other pauses until the next loop. Not for `fromReset`, nor for the walk's own crossing.
2. `gameState/index.js`: pass `fromLoop` on in `gameState:regionChanged`, so that (1) knows the walk's own crossing.
3. `mazeRoomUI.js`: the panel drops a queue walk without answering when its room is left. `completed: false` at the room load would reach Loops before the region change and stop the queue even for the wanted exit.

Not tried: shared-world mazes, Record blocks, (2) in the real gameState module, the cure in a browser.

## Also found, not changed

- The Exits panel shows one card per exit NAME: `stateManagerProxy.js` keys the exits by name alone. In generated mazes `exit_0` of one room hides `exit_0` of another.
- Leaving a maze through the Exits panel during a Record block does not save the recording (said in the user page).

## Checks

- CI at `4fa8d84921`, all green: JavaScript unit tests 50852896659 (39477 passed, 7 skipped), unittests 50852896666, templates 50852904036, playback-bot bundled 50852909082, manual batches (each as modules and bundled) tutorials 50852923325 / 50852928021, tracker 50852933369 / 50852938413, procgen 50852943740 / 50852949362, procgen-loops 50852954868 / 50852960642, feature-checks 50852966174 / 50852970209.
- Repeats of the new row: 8/8 in 50852894384, 50852899251 (after the row that used to break it), 50852914325, 50852919003. Control before the row fix: 0/8 (50852625055).
- Six deliberate faults in `discovery/index.js` each turned `exitClick.test.js` red.
- Live check: passed on Pages, main `aa4f900698`, 2026-12-21, real clicks in headless Chrome with Loop mode on. The served `discovery/index.js` and `exits/exitUI.js` equal that commit.
  - Adventure (2 runs): a known exit goes through; the first click on an unknown exit only discovers it. That exit is locked, so "discover, then through" on one exit was seen on localhost only.
  - Maze (1 run): with an empty queue the click is refused with a message and the player stays; with a parked Manual block it goes through.
  - Action Nodes (1 run): a known exit goes through.
  - The first tries opened the wrong world (an argument fault in the check script), and the repeated loads then met GitHub Pages' request limit (HTTP 429, for more than 2 and less than 16 minutes).

## Evidence

Untracked, in the primary checkout under `.cache/exits-click-loop1/`: `livecheck.mjs` (live check), `midwalk2.mjs` and `midwalk2.log` (clicks during a maze walk), `measure-midwalk.test.js.txt` and `midwalk-unit.log`, `measure-cure.test.js.txt` and `cure-unit.log` (the cure as a runtime patch), `measure-phase1.test.js.txt` (the maze recording lost during a Record block). To run a `.test.js.txt`, copy it to `frontend/modules/loops/` as `.test.js`; do not commit it.
