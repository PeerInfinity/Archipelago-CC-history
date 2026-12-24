# As-built: `visit-to-the-line1` (VISIT-TO-THE-LINE-1)

In Loop mode, a Record block whose queue ends with the step over a line inside a maze level now saves the visit up to that step.

- ⚖ the maintainer 2026-12-23 (105c8f91-6c5a-499e-9758-f5bd3821dc75), Q3 B: "save the visit up to that point".
- ⚖ the maintainer 2026-12-23 (bf71e608-f61e-48cc-999f-2f3be28f16e5), Q2: "Played back with the same queue: the player walks to the line, and the queue is finished". With a longer queue the player walks to the line and plays the rest by hand. The newest recording replaces an older one.

Branch tip `1b47bbe5f814f4994ac63f8f45efbf95f3478d76`. Landed as train 582, main `712480c3bfd4e14ee479ce18ffcd392472b42bbf`. Deployed to Pages by run 51543066686 (success). Its repair, `visit-to-the-line2`, has its own report.

## What was wrong

A visit was saved only when the player left the level. A queue that ended inside it was finished by the step over the line, so no exit ever closed the visit and nothing was saved.

## What a player sees

- The visit is in the list as `auto: <way in>→?`, and the block goes to Playback.
- Same queue: the player walks to the line and the queue is finished.
- Longer queue: the player walks to the line, Loops says that the recording stopped before the exit, the player goes out by hand and the queue goes on.
- No new words in the app.

## What changed

- `loops/loopState.js`: when that step finishes the queue, Loops asks the substrate's optional `closeVisitHere()` before it takes the recording. It does not name the maze.
- `mazeRoom/mazeRoomLibrary.js`, `mazeRoomUI.js`: `closeVisitHere` closes the visit with `departureExitId: null`.
- `mazeRoom/mazeRoomVisualizer.js`: a walker's step that also lands on an exit is told before it is noted, so its input goes along with the crossing, as a separate argument. (Inside the crossing it reached the NES walker's log and turned two rows red in CI.)
- Docs: `loop-recording.md`, `substrate-registry.md`, `maze.md`, the user page `loops.md`. The user page also got the correction step-charge1 left: "as much as your mana or more".

## The step that also leads onto an exit

While recording, the exit is refused, because the queue is finished. The crossing counts, and the player stands one cell before the line.

1. The first build played that step through the exit. That contradicted bf71e608, so it was changed before landing: with a queue that ends there, playback stops before the line too.
2. With a longer queue it still took the exit. That was left alone because of a wrong count of mine: "at most 14 steps onto 9 exit cells, in 2 levels". The count missed the cells between the parts, which belong to no part. Recounted: up to 76 steps onto 52 exit cells, in 29 of the 67 split levels of `seedling_playthrough_maze` (an upper bound; gates and items not evaluated). `visit-to-the-line2` repairs it.

## Tests

- `mazeLevelBlocks` 19 -> 40, `mazeStepsPaid` 96 -> 104 (a visit costs the same made and played, by key and by Step, normal and Instant).
- New in-app row `maze-visit-to-the-line`, batch `fast`.
- Every deliberate fault turned a test red.

## CI

- At the tip, all success: JavaScript unit tests 51512121974 (42,314, was 42,285), unittests 51512121998, Test Templates 51512119596, train tier 51512123041 (241).
- Manual batches, normal / bundled: tutorials 51512126258 / 51512129752, tutorials-procgen 51512132931 / 51512136160, tutorials-procgen-loops 51512139612 / 51512142870, feature-checks 51512146050 / 51512149169, bot-walks 51512152279 / 51512156023, playback-bot bundled 51512159208. The fullest batch uses 59 % of its budget.
- The new row x8: 8/8 normal (51519536379), 8/8 bundled (51519539854).
- Not run: the wasm, Seedling, tracker, noiz2sa and cloudberry manual batches, which do not use the changed code.
- On main at `712480c3bf`, all success: 51543067045, 51543066740, 51543067046.
- A local run under heavy load had one red row in `tileSpike/certifyEventLocations`. It is green in CI. The reason was not printed; load is likely, not proven.

## Pages check

On the public site, bundled, real keys, no page errors.

| Case | Result |
|---|---|
| Record, over the line | saved, listed, block on Playback |
| Same queue | to the line, finished |
| Longer queue | to the line, the "stopped before the exit" line |
| Out by hand | the queue went on, no pause |
| level_58, the step onto the exit, recorded | exit refused, visit saved |
| the same, same queue | stops before the line, still there 3 s later |
| the same, longer queue | takes the exit (repaired by `visit-to-the-line2`) |

By code, not by hand: the world, queue entries for exits not discovered yet (they cannot be clicked), and for level_58 the start region and the items, changed in memory instead of walking 20 rooms. Mana was off in both worlds, so this check says nothing about cost.

## Known, left as it is

- **The "Custom queue" list does nothing in a maze block.** Each of the four block modes handles the block before the picked entry is reached. Tried on the site: with two recordings, the second picked, the block played its own, and the picked entry was marked completed. The user page says the list picks one of the saved paths. Older than this slice.
- `savedQueueStore`'s `isDuplicate` does not compare `worldDigest`: in a level edited under the same rules, walking the same way again keeps the old recording, which playback then refuses. Seen only in a test rig. Older than this slice.
- A playback that stopped shows two lines together: the green "Manual region — play … by hand" and "stopped before the exit". Older than this slice.
- A complete recording played with a queue that ends at the line is played to its own end, through the exit.
