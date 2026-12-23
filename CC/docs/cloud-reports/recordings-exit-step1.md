# As-built: `recordings-exit-step1` (RECORDINGS-EXIT-STEP-1)

A maze recording in Loop mode holds the step onto the exit, and its last step leaves the room. A playback that ends in the room gives the room to the player for that visit.

- ⚖ the maintainer 2026-12-22 and 2026-12-23, answers by uuid prefix: 02eac6b0, acaf802a, 252fd232, 3ec23db6, 769d9b82, 1c9b3747, 265725e7, 6c7d3575, e0500d8a.

Branch tip `93a57d053a`. Landed: train 561 (together with 560), main `54529cee05130638c1eb01e4f07b5e6972c8582b`; deployed to Pages by run 51345304686 (success).

## What a player sees

- A recorded room is left by the recording's own last step, ticked and Instant. A played step acts like one by hand: any open exit it steps on leaves.
- A playback that stops before the exit (a wall, a key, "Stop replay", no steps left): the Loops panel says `The recording of <room> stopped before the exit. Play the rest by hand; the next loop plays the recording again.` with the button **Record next time**. The setting stays on Playback until the button is pressed. This visit is not recorded.
- Start, Resume and Step leave a waiting block alone.
- A Playback block without a recording acts like Manual.
- The green line: `Recording <room> — play it by hand; …` on Record, none while a recording plays, `Manual region — …` when it stops. It goes with the room.
- A Record room left by Explore, the play button or the Bot is saved like one left by hand. By another exit than the queue's nothing is saved and the queue pauses, also like by hand.
- A click on another room's exit while a recording plays: `the queue is playing <room>`.

## What changed

- `loops/loopState.js`, `loopUI.js`: the waiting block, `stoppedPlayback()`, `handPlay()` and the two lines.
- `mazeRoom/mazeRoomUI.js`: the exit's step is an action of the visit; the separate departure after a replay is gone; the walker's own steps are recorded (`_noteWalkedStep`); a replay ends when the player leaves, also into a room that is no maze (`_endWalkOfTheRoomLeft`).
- Docs: `maze.md`, `substrate-registry.md`, `loop-recording.md`, the user page of the Loops panel; generated docs regenerated.

## Tests

- New: `loops/recordingExitStep.test.js` (125) and additions in `mazeHandover`, `mazeNesRefusals`, `mazeQueueExecutor`, `movedByPanel`. `mazeRoomUI.test.js` 208 -> 205: six rows on the retired separate departure became three.
- In-app rows (batch `fast`): `maze-record-left-by-a-walk`, `maze-playback-leaves-by-its-last-step`, `maze-playback-stops-before-the-exit`, `maze-playback-record-next-time`, `maze-playback-leaves-into-another-game`.
- Deliberate faults: 37 before the merge of main, all turned a test red. 10 on the merged lines: 9 red; the tenth is a check that changes nothing, because leaving the room empties the list.

## CI

- At the tip: JavaScript unit tests 51318287075 (40,763 passed), unittests 51318287101, templates and on-push batches 51318284810 (`fast` uses 50 and 51 % of 600 s).
- Repeats: 10 runs x8 all 8/8, and `maze-playback-leaves-into-another-game` with its neighbour x16 bundled 16/16 (51318400797).
- Manual batches: green but one. `feature-check-seedling-dash-window` was red once, bundled (51318322756): two boots of the Seedling page crossed. The slice changes no Seedling file. Cause read from the log, chance not proven; rerun 14 of 14 (51326435829), the row alone x8 bundled 8/8 at the tip and 8/8 on main.
- On main at `54529cee05`: JavaScript unit tests 51345304783 and unittests 51345304466 success. Templates 51345304615 was still running when this was written.

## Real clicks and keys

5 of 5 on Pages at main `54529cee05` (build stamp `54529ce`, bundled), one page load, no page errors, no refused request. The 9 frontend source files of the slice that are neither tests nor in-app rows compared equal main.

| Case | Result on Pages |
|---|---|
| on Record, by keys | the Recording line; 5 steps saved, out by `exit_2`, on Playback |
| played back | no green line meanwhile; the last step leaves, the queue goes on |
| played back, Instant | the same |
| stopped by a key | the line with the button and the Manual line; Start changes nothing; Record next time sets Record; out by hand, this visit not saved |
| on Record, Explore and then the play button, no key | 20 steps saved, out by `exit_0`, on Playback; the maze panel's label reads `exit: exit_0 (cost 0.0, 20 actions)` |

Two loads on localhost at the same commit came first. Both stopped on the script, not on the app: the first queued another exit than the one the walker picks, so nothing was saved (as by hand); the second expected two recordings where the store keeps one per block. The script's expectation was corrected after the second load, so the final script ran only on Pages.

The world file was changed on its way into the page: mana, loop costs, the second room without its doors and items. The queue was laid by the page's own functions, not by clicks.

## Good to know

- A recording made wholly by an automatic walk has cost 0, because those steps cost no mana. "Saved best paths" sorts by cost, so it comes first there.
- A new recording replaces the block's older one whatever it cost and whichever exit it took. That rule is older than the slice. New is that an automatic walk can now do it: in the live check the walk's 20 steps replaced the 5 made by keys.
- Recordings made before this slice lack the exit's step and stop in the room; no migration, by the standing ruling.

## Not measured

- Live, only unit or in-app tests: a playback that hits a wall or runs out of steps (the live stop was a key press), "Stop replay", a Playback block without a recording, the refused click, the Bot block, leaving into another game, Resume and Step on a waiting block.
- The order of several recordings under "Saved best paths" was not looked at in the app: there was one.
- Journey to Ascension and Omsi were measured before the build and not changed. In Omsi a recording whose exit no longer exists is refused in the log only, and the room stays shut for the player until a new loop; the same case was not tried in Journey to Ascension.
- `playbackBot/loopModeRunner.js` has no `resync` check; not looked into.

## For later slices

- The slice that records and plays recordings on the NES ROM takes the `_nesView` check out of `_finalizeVisitOnExit`, with its unit row in `recordingExitStep.test.js`.

## Evidence

`recordings-exit-step1-evidence/`: `pages.log`, both localhost logs, `served.log`, five Pages screenshots, `livecheck.mjs`, `slot.mjs`, `served.sh`.
