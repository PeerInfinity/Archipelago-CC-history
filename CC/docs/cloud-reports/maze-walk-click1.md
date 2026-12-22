# As-built: `maze-walk-click1` (MAZE-WALK-CLICK-1)

A click on an exit while the Loops queue walks a maze no longer hangs the queue. The exit the queue wanted: the queue goes on with its next entry. Another exit, or a move out to the menu: the queue pauses until the next loop, and the player stays where the click took them.

- ⚖ the maintainer 2026-12-21 (b4fa8211-fdfa-462b-a1cf-e8c4779a5d01): "Now, cure after (Recommended)", the cure of the hang that `exits-click-loop1` found, with the same rules as the other game rooms.

Branch tip `6575c9b9f5`. Landed: train 520, main `1ffe4debd4b969b0b129bfa2e4d0343bb2303d54`; deployed to Pages by run 50998421777 (success).

## What changed

- `loops/loopState.js`: Loops hears `gameState:regionChanged` for a walk handed to the maze (`_handleDelegatedWake_regionChanged`) and settles the entry itself, once. `_delegatedRegion` follows the walk's own crossings. A reset move, and "Trim Path" up to the walk's own room, count for nothing.
- `gameState/index.js`: `gameState:regionChanged` carries `fromLoop` for the walk's own crossings.
- `mazeRoom/mazeRoomUI.js`: when the player leaves, the panel drops the queue's walk and answers nothing (`_dropQueueWalk`), also at a load inside a level of several regions. A walk going out through its own exit is left alone. An Explore by hand that the queue's walk had taken over ends too.
- Docs: `playback-and-debugging.md`, `loop-recording.md`; generated index regenerated; link counts +1.

What a person also sees: a click on a door inside a level of several regions used to be undone by the walk; now it pauses the queue, or lets it go on if the queue wanted that door. During an Explore entry a click on any exit pauses the queue. No new message text.

## Tests

- `mazeRoom/mazeQueueWalkClick.test.js`, new, 36 tests; `mazeLeaveEndsWalk.test.js` 36 → 37, three of them turned round.
- In-app row `maze-queue-walk-exit-click` (batch `fast`): both panels, wanted and another exit. Its copy of `procgen_maze` AP_3 gets mana, loop costs, and a second room without its two doors. Without the cure it is red: the queue is still "running, entry 0 of 2" after the click.
- 12 deliberate faults, each turned a test red.

## CI

- At the tip: JavaScript unit tests 50977754698 (default tier 39209 passed, 7 skipped; slow tier 889 passed; train tier not run on a slice push), unittests 50977754670.
- At `5cf8b210e1`, which differs only in the link counts of two test files: templates 50970416692; manual batches (modules / bundled) bot-walks 50970452105 / 50970455403, noiz2sa 50970458939 / 50970462375, tutorials 50970466548 / 50970470378, tutorials-procgen 50970473905 / 50970477579, tutorials-procgen-loops 50970481272 / 50970484905, feature-checks 50970488366 / 50970491943. The JavaScript unit tests were red there (50970365964): the new doc link was missing from the pinned link counts.
- Repeats of the new row: 8/8 alone (50970420003, bundled 50970426486), 8/8 after the row before it (50970423300, bundled 50970429892), 1/1 with the row after it (50970433184).

- On main at `1ffe4debd4`: JavaScript unit tests 50998421634 and unittests 50998421665, both success.

## Real clicks

- Before landing, on localhost (ES modules): four cases and a control with no click, all right. In the main run two pages had not booted after 30 s; those two cases were rerun alone.
- Live check: passed on Pages at main `1ffe4debd4` (the page's own build stamp says `1ffe4de`), 5 of 5 cases in one page load, no refused request; the same 5 of 5 before it on localhost with the bundled boot. The served source files equal main and the served bundle holds the cure.

| Case (real mouse click during the first walk) | Result on Pages |
|---|---|
| no click | both entries played, 2/2 |
| Regions panel, the wanted exit | the queue goes on, 2/2 |
| Regions panel, another exit | paused until the next loop, the player stays in `region_1_2`; Restart then plays the queue to 2/2 |
| Exits panel, the wanted exit | the queue goes on, 2/2 |
| Exits panel, another exit | paused until the next loop, the player stays in `region_1_2`; Restart then plays the queue to 2/2 |

The world file was changed on its way into the page (mana, loop costs, the second room without its two doors), and the walk was slowed until the click. Not covered live: a move out to the menu, and a click inside a level of several regions; unit tests cover those.

## Known, not changed

- Under the NES view the queue's maze walk hangs without any click: the walk's own exit is muted there. S19's work. (Unit probe with a stand-in view.)
- A click during a replay is refused with `notStarted`, "the queue is not running", which is misleading then. On the planner's replan list.
- An Explore entry whose walk itself leaves through an exit counts as done, and the queue then waits in the next room for its next entry in the first one. By reading and a unit probe; the same before this slice.

## Evidence

`maze-walk-click1-evidence/`: `live-pages.log`, `live-local.log`, `served.log`, five Pages screenshots, `livecheck.mjs` (its two import paths were made relative to the checkout after the run), `served.sh`, `liveslot.sh`; from before landing `real.log`, `real-wanted.log`, `mutants.log`, `row-without-cure.txt`.
