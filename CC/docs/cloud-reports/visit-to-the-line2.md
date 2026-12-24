# As-built: `visit-to-the-line2` (repair of `visit-to-the-line1`)

A recording saved up to a line never takes an exit when it is played back, also when the queue was made longer.

- ⚖ the maintainer 2026-12-23 (bf71e608-f61e-48cc-999f-2f3be28f16e5), Q2: the player walks to the line; with a longer queue the rest is played by hand.

Branch tip `8d75d0c9a400564307ad8289908931842a2d7962`. Landed as train 586, main `6d308516e983bbba437d60333ef9e250597876f6`. Deployed to Pages by run 51578721770 (success).

## What was wrong

Some steps over a line also land on an exit. While recording, that exit is refused. `visit-to-the-line1` refused it in playback only when the queue ended there; with a longer queue the playback went through the exit. It was first left alone because of a wrong count (see that report): it can concern up to 76 steps, in 29 of the 67 split levels of `seedling_playthrough_maze`.

## What a player sees

- The playback stops one cell before the line, Loops says that the recording stopped before the exit, and one step by hand takes the exit. The queue goes on.
- Recordings made before the update behave the same. No new words in the app.

## What changed

- `mazeRoom/mazeRoomUI.js`: the replay refuses exits when the recording itself has `departureExitId: null`. The queue is no longer asked.
- `loops/loopState.js`: the `staysInside` flag, which told the maze about the queue, is gone.
- Docs: `loop-recording.md`, `substrate-registry.md`. The user page is unchanged.

## Tests

- `mazeLevelBlocks` 40 -> 46: four rows about hazards, two about the panel. Four older rows pinned the old behaviour and were changed: "the last step crosses and lands on an exit", by a key press and by the walker, each normal and Instant. `mazeStepsPaid` (104) also plays the longer queue now.
- Deliberate faults: the rule switched off turned 17 rows red; `!` instead of `=== null` turned the panel rows red.

## CI

- At the tip, all success: JavaScript unit tests 51538233182 (42,320, was 42,314), unittests 51538233179, Test Templates 51538232493, train tier 51538333458, playback-bot bundled 51538236134. The fullest batch uses 58 % of its budget.
- `maze-visit-to-the-line` x8: 8/8 normal (51543101852), 8/8 bundled (51543105815).
- Not run again: the other manual batches, which were green at `visit-to-the-line1`'s tip.

## Pages check

On the public site, bundled, real keys, no page errors. level_58, the step from (3,6) over the line onto the exit to level_57.

| Case | Result |
|---|---|
| Fresh recording, same queue | stops at (3,6), queue finished, still there 3 s later |
| Fresh recording, longer queue | stops at (3,6), the "stopped before the exit" line; one key press takes the exit, queue completed |
| A recording made on the site at train 582, longer queue | the same; at 582 it went through the exit |

By code, not by hand: the start region and the items (in memory), queue entries for exits not discovered yet, and putting the older recording into the browser's storage. Mana was off, so this check says nothing about cost.

## Known, left as it is

See `visit-to-the-line1.md`; nothing new was found.
