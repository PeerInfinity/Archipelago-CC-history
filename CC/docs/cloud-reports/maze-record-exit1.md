# As-built: `maze-record-exit1` (MAZE-RECORD-EXIT-1)

A room on Record in Loop mode that the player leaves by a click in a panel saves nothing, stays on Record, and the Loops panel says why. A room that the player walks out of by its own door is saved as before. And a maze entered through a walk of the panel's own walker can be played and recorded by hand.

- ⚖ the maintainer 2026-12-21 (f53204c9-8bd0-4f27-9783-0ebe89f379af): "Save nothing, say so", for the maze.
- ⚖ the maintainer 2026-12-21 (cf450289-2b22-4827-8bd5-8bba342d5338): the same for Journey to Ascension and Omsi, with their own sentence; and the recording after a walk saved as played.
- ⚖ the maintainer 2026-12-22 (57d70510-3e3d-45f6-bff9-98b4431cf71d): "repair both in same step", the empty recording and the dead keys.

Branch tip `3cbb23a0dd`. Landed: train 529, main `6463c020f26d5bf14c2067aad5581f5b3851ef94`; deployed to Pages by run 51075273151 (success).

## What a player sees

- Left by a panel: the Loops panel says for 5 seconds `Recording of <room> not saved: you left without walking through its door.` (maze) or `Recording of <room> not saved: you left by a panel, not inside the game.` (Journey to Ascension, Omsi). Before, a recording of an older visit could be saved for the room, and the room went to Playback.
- "A panel": an exit in the Exits or Regions panel (there an entrance too), the Region Graph, the Region Map, the Menu panel's exit buttons, moves queued from Action Nodes.
- A wrong exit: the player goes there and the queue pauses until the next loop with its usual line, as before; the new line shows beside it.
- After a Bot block walked into the next maze, the keys did nothing there until the next room load. Now they work. Measured in the app on main `3cb6968681`: 8 key presses, the player stays, each throws a RangeError in the console.
- After the Playback Bot or the play button walked into the next maze, what was played there by hand came out empty. Now it is saved as played.

## What changed

- `loops/loopState.js`: the recording slot is emptied when a Record block parks (`_takeRecording`); a panel's move drops the recording (`_dropRecordingLeftByPanel`) and publishes `loops:recordingNotSaved`.
- `loops/loopModeExemptions.js`: `isPanelMove` names the panels' `source` tags. A tag alone is no panel: Seedling's door carries one too.
- `loops/loopUI.js`, `loopBlockBuilder.js`: the line, with the room's name as the block shows it.
- Registry field `loopSupport.recordingNotSavedWhy`: the end of the sentence, for the maze, JtA and Omsi. A test reads the full registry, so a new substrate with a recorder and no words fails.
- `gameState/index.js`: `gameState:regionChanged` carries `source`. `regions/regionBlockBuilder.js`: the entrance click is tagged like the exit click.
- `mazeRoom/mazeRoomUI.js`: `_onVisualizerExitCross` closes the visit only if it is still the one open before the move (the object, not the region: an exit can lead back to its own room). `_advanceWalkedEntry` never moves the key queue's cursor past its end.
- Docs: `loop-recording.md`, `substrate-registry.md`; generated docs regenerated.

## Tests

- New: `loops/recordLeftByPanel.test.js` (57), `loops/recordingNotSavedWhy.test.js` (1), `regions/regionBlockBuilder.entranceClick.test.js` (1); `mazeCrossGate.test.js` +1. Two counts in `blockModes.test.js` are 2 instead of 1: the slot is now also emptied at the park.
- In-app rows `maze-record-left-by-panel` and `maze-record-after-bot-block` (batch `fast`), on the world of `maze-queue-walk-exit-click`. Both are red on main's code before this slice (`rows-on-main.txt`).
- 19 deliberate faults, each turned a test red (`mutants.log`, before the merge of main); the four for the maze panel again after it.

## CI

- At the tip: JavaScript unit tests 51053400612, unittests 51053400805, templates and on-push batches 51053532729 (`fast` uses 272 of 600 s), all manual batches 51053437765, bundled 51053456412, `fast` bundled 51053461004.
- Repeats, each 8/8 (modules / bundled): `maze-record-left-by-panel` 51053423951 / 51053442546, `maze-record-after-bot-block` 51053428350 / 51053447353, both after the row before them 51053433016 / 51053452048.
- On main at `6463c020f2`: JavaScript unit tests 51075273182, unittests 51075273322, templates 51075273082, all success.

## Real clicks and keys

5 of 5 on localhost before landing (ES modules, at the tip), and 5 of 5 on Pages at main `6463c020f2` (build stamp `6463c02`, bundled), one page load, no refused request. The 16 served source files compared equal main.

| Case | Result on Pages |
|---|---|
| on Manual, out by the door | nothing saved, no line (leaves an old recording for the next case) |
| on Record, the wanted exit in the Exits panel | nothing saved, still on Record, the line; the queue goes on |
| on Record, another exit in the Regions panel | nothing saved, still on Record, the line; paused until the next loop |
| on Record, by the door | 4 steps saved, out by `exit_2`, on Playback |
| a Bot block walks in, the next maze on Record, by the door | the keys work, 7 steps saved, out by `exit_0`, on Playback |

The world file was changed on its way into the page: mana, loop costs, the second room without its doors and keys. Not covered live: the Region Graph, the Region Map, the Menu panel, the Playback Bot, Journey to Ascension and Omsi; unit tests cover those.

## Known, not changed

- A room on Record that the maze's own walker leaves by its door (the play button, the Playback Bot) is not saved, and nothing says so.
- A Bot block's exit step is paid at the new room's rate, and the XP goes to the new room. By keys it is the old room's.
- An exit inside a level of several regions (`sameWorld`) behaves as before, by reading; no committed world has one.

## Evidence

`maze-record-exit1-evidence/`: `pages.log`, `local.log`, `served.log`, four Pages screenshots, `rows-on-main.txt`, `mutants.log`, `mutants.py`, `livecheck.mjs` (its two import paths were made relative to the checkout after the run), `served.sh`.
