# As-built: `step-charge1` (STEP-CHARGE-1)

In Loop mode every maze step costs the same, whoever makes it, and is paid in the room where it was made.

- ⚖ the maintainer 2026-12-23 (105c8f91-6c5a-499e-9758-f5bd3821dc75): "Every step costs the same, whoever makes it, and is paid in the room where it was made. If mana runs out during an Explore, a new loop begins, as with keys. This covers Loop mode only."
- ⚖ the maintainer 2026-12-23 (e4774c5f-dcdb-4c6c-a5d6-64a007179d10): a recording that plays pays too, each step the same as when it was made.

Branch tip `1024ff77527b84ab813a38941ee5ca5a66b8fa82`. Landed in the train commit `dd997910fb2a60ff937d153fd0ff576466f30986` (train 576), main `e6a9d861576919d209fe8858d41f3770f70ccb38`. Deployed to Pages by run 51507865016 (success).

## What was wrong

There were two ways to pay. Keys paid by the step, in the room it was made in. Walkers paid when the panel saw the player move, after the crossing, so a Bot block's exit step was charged to the next room at the next room's price. Explore, the Play button and the Bot's walk paid nothing in a Manual block, and neither did a replayed recording.

## What a player sees

- Explore, the Play button, the Bot and a recording cost what the same steps cost by keys.
- An Explore that runs out of mana ends, and one new loop begins at the start.
- A recording that costs as much as the mana or more runs out of mana. With auto-restart on it tries again until experience has made it cheap enough; without it the queue stops.

## What changed

- `mazeRoom/mazeStepCharge.js` (new): `stepPrice` and `chargeStep({world, region, check, endLoop})`, which returns `{cost, newLoop}`. It reads neither the current room nor the view.
- `mazeRoom/mazeRoomUI.js`: `_shouldDeductMazeMana` alone answers whether the room charges now. A step goes in this order: opened obstacle, mana, check, crossing or exit. After the last mana nothing more is reported except the check that mana paid for.
- `mazeRoom/mazeRoomVisualizer.js`: a walk pays for each tick.
- Removed: `_directWalkCost` and `_loopsDrivenCost`, which were written and never read.
- Docs: `maze.md` § Who pays for a step, `loop-recording.md`, `gotchas.md`, the user pages `loops.md` and `mazeRoom.md`.

## Differences from the brief

- Waits and turns are paid in the same place, so they give experience by the region's `xpEffect` and keep `noManaDepletionReset`.
- A crossing inside a level is paid in the part arrived in: same level, same price.
- A recording of an Explore visit now carries the mana it cost, so the saved list can sort differently.
- The queue's own check is paid.

## Balance

Measured on 21 generated maze worlds in a test rig, mana fixed at 100: all finish. Loops needed: 28 -> 28, 532 -> 542, 74 -> 70. A first prototype read 28 -> 93. That was its own bug (a check bought with the last mana was paid again each loop), and a test row covers it now.

## Tests

- New: `mazeStepCharge.test.js` (39) and `mazeStepsPaid.test.js` (96). `mazeRoomUI` 200 -> 158, because its charge rows moved there; `mazeSerializer` 326 -> 330.
- New in-app rows, batch `fast`: `maze-steps-cost-the-same`, `maze-explore-out-of-mana`, `maze-playback-dearer-than-the-mana`.
- Deliberate faults: 14, all turned a test red.
- Lost in the move: the old "resets at zero" row also read `updatePath: false` on the reset's move event. The new rows check only where the player ends up.

## CI

- At the tip, all success: JavaScript unit tests 51464950423 (42,165, was 42,068), unittests 51464950446, templates and on-push batches 51464958657, all manual batches 51464970625 and bundled 51464982013; bundled playback-bot 51464989969, incremental 51464993205, mystery 51464996656, apworld 51465000689. The fullest batch uses 57 % of its budget.
- The new rows x8, normal and bundled: 8/8 in all six runs (51464962918, 51464974368, 51464966933, 51464978321, 51465069311, 51465073395).
- Not run: `cloudberry` and `cloudberry-walks`, which are local only.
- On main at `e6a9d86157`: JavaScript unit tests 51507865017 and unittests 51507865044 success. Templates 51507865040 had not finished when this was written.

## Pages check

On the public site, bundled, no page errors, no handler threw. A generated maze world (`procgen_maze` AP_3) with its prices changed for the check: 7 mana a step in the first room, 20 in the next, 100 mana.

| Case | Result |
|---|---|
| Five real key presses, the last onto the exit | 35 mana, all in the first room; visit saved |
| One more key press in the next room | 20 mana, in the next room |
| The recording played back | 35 mana, first room only |
| A Bot block | 35 mana, first room only |
| Explore with 15 mana left | mana runs out, one new loop, back at the start with full mana, nothing goes on |
| The three in-app rows | 3 of 3 passed, incl. a recording dearer than the mana, with and without auto-restart |

Real: the keys, the Start button, the Explore button. By the page's own functions: the world, the queue, the block modes, the fog and the mana left before Explore.

## Known, left as it is

- A check already taken still costs a tile in Playback, but not the check's own price, so a later replay can cost less than its visit.
- A visit saved on a refused step over a line onto an exit replays one step dearer (5 against 4). Found by visit-to-the-line1.
- A maze panel opened after Loop mode went on does not know it is on until the next loop event. Older than this slice.
- Two comments in the submodule `frontend/modules/shared` (`procgen/loopCostGenerator.js` and its test) still name `_perTileMoveCost`; it is `stepPrice` in `mazeStepCharge.js` now.
- The user page `loops.md` says "costs more than your mana"; exact is "as much as your mana or more". For the next edit of that page.
