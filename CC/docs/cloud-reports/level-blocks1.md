# As-built: `level-blocks1` (LEVEL-BLOCKS-1)

A maze level that is split into parts is one block of the Loops queue: one recording, one cost, one XP pool.

- ⚖ the maintainer 2026-12-22 and 2026-12-23, answers by uuid prefix: 9cbb9f2b, c3afabff (mazes first), 6ade309b (one cost, one XP pool, a step over a line inside is free), 0b5e9d81, d9f8209c, 265725e7, 6c7d3575.

Branch tip `6646a2d858`. Landed in the train commit `0c2a0ebeb5`, main `af6c67c419dae1e7ff496bd83e5ca04076892185` (train 569, together with nes-rom-s22). Deployed to Pages by run 51448668911 (success).

## What a player sees

- One block under the level's name. By hand, in a recording or with the Bot, the player walks over the lines inside it and back; only leaving the level goes on to the next block.
- The queued step over a line costs 0. Leaving costs the level's price once. One Level and one experience bar.
- Opened, the block lists each part under its name (`???` until discovered), with its own Explore, exits and locations.
- The Loops messages, the custom-queue row and its status line name the level.
- Worlds without split levels: unchanged. The Loops panel's HTML was byte-identical to main in 36 of 36 snapshots of three such worlds, taken before the last merge of main.

## What changed

- `loops/levelBlocks.js` (new): which regions are one level. A maze declares `loopSupport.oneBlockPerSharedWorld`; a level folds when its display group has more than one part and all share one `shared_world`.
- `loops/`: queue blocks, gate, recording, cost and panel go by block name; `gameState` keeps XP per level; `playbackBot/` and `loopsCostDebugger/` plan by level.
- `mazeRoom/mazeRoomUI.js`: queued steps between parts, recordings stored under the level's name, tile price by level.
- `shared` 2e6cb8995f: a step between two parts of one level is free in `queueAnalysis.js`.
- Docs: `loop-recording.md` § Level blocks, `maze.md`, `substrate-registry.md`, `loopsCostDebugger.md`, both `loops.md` pages, `mazeRoom.md`.

## Different from before, on purpose or by consequence

- One step that crosses a line and lands on an exit is taken whole when the way out is queued. Before, the exit was refused and the next press took it. Same in the NES view.
- Leaving the level the game starts in is free from each of its parts, not only from the start part.
- 59 levels fold, not 60: the two parts of `level_94` are separate rooms and keep two blocks and two costs.
- A recording made earlier for one part is not found any more. Nothing is deleted or converted.
- In a room with `manaEnabled` the tile walked over a line still costs a tile, at the level's price.

## Tests

- New: `loops/levelBlocks.test.js` (17), `mazeRoom/mazeLevelBlocks.test.js` (19); `loopBlockBuilder` 23 -> 28, `mazeCrossGate` 72 -> 73, `loopModeRunner` 40 -> 41, `shared/queueAnalysis` 10 -> 12.
- New in-app row `maze-level-is-one-block` (batch `fast`). Changed expectation: `maze-exit-gate-refused-changes-nothing`, `nes-maze-refused-exit-changes-nothing`, `maze-exit-gate-recording`, `maze-cross-gate-loops-replay` (its "known problem" is gone).
- Deliberate faults: 27, all turned a test red.

## CI

- At the tip: JavaScript unit tests 51409132718 (41,000 passed in the default tier), unittests 51409132774, templates and on-push batches 51409129923. `fast` uses 51 % of 600 s, bundled 54 %.
- The new row x8: 8/8 normal (51409135418) and bundled (51409141341).
- One commit earlier, `760a428392`, not rerun: all manual batches 51402005121, nine bundled batches, and the new row paired with the row before it, 8/8 normal and bundled. The commit between them changes two display texts and their tests.
- On main at `af6c67c419`: JavaScript unit tests 51448669083 and unittests 51448673538 success. Templates 51448668703 was still running when this was written.

## Pages check

On the public site, bundled, one successful page load of `seedling_playthrough_maze`, no page errors. (A first load used a wrong address and got a 404.) Queue: `level_14`, `level_15` (part r1c5, then r1c9), `level_16`.

| Case | Result |
|---|---|
| The block | one block `level_15` with three part headings; the step over the line 0.0, the way out 50.0 |
| On Record, by keys: over the line, back, over again, out | same block all the way, no pause; the line says "Recording level_15"; 830 mana throughout |
| The recording | one, stored under `level_15`; the block goes to Playback |
| Played back | out into `level_16`, whole queue done, no pause |
| Custom queue, chosen in the dropdown | row "customQueue: level_15"; the stored entry keeps its part |
| Status line of that entry | `Replay "auto: …" in level_15` |
| Levels | 59 fold, `level_94` does not |

Real: the "Accept Defaults" button, opening the block, the Record button, the dropdown, all steps of the walk. By the page's own functions: all items given, the queue laid, the loop started, Playback's start. For the status line the entry was put on a Bot block by script.

## Limits

- On Record, a queue that ends at a line inside a level saves nothing, and Loops says nothing. Main did the same before.
- Costs in `seedling_playthrough_maze` are shown, not charged: none of its rooms has `manaEnabled`. True before too.
- The pipeline's `generateLoopCosts` prices per part; no pipeline world is split.
- The Loop Stats panel still names the part in a custom-queue row (text from `shared`).
- Reset Player in Loop mode goes to the entrance of the part the player stands in, as before.
- The real Seedling game keeps one entry per part.

## Not measured

- Live, only unit or in-app tests: Instant, the NES view, the Bot playing a level, a level entered twice, a queued Explore or check inside a level, XP gain, a room with `manaEnabled`.
- The panel comparison did not cover a block with a recording, a paused queue, or the panel while a later block waits.

## Evidence

`level-blocks1-evidence/`: the script that opened the page and its log, four Pages screenshots.
