# As-built: `maze-block-walks1` (MAZE-BLOCK-WALKS-1)

Automatic walks in maze rooms with pushable blocks now plan the pushes.

- ⚖ the maintainer 2026-12-24 (18a1da41), question 2, A: "repair it".

Branch tip `99544b83ab71f94549fab97a0425bdd67d4de201`. Landed as train 591, main `42caed675133a8138fa67d075308490d7cf0b353`, in one trial with `maze-hazards-during-walks`.

## What was wrong

The planner searched over cells and took a block for floor. Three walks in the Seedling playthrough maze pushed a block into their own way and stopped: Level 8 to 9, and Level 22 to 21 from Level 25 and from Level 30. ▶, Step, Instant and the Playback Bot failed there, and Explore stopped halfway.

## What a player sees

- All of these walks get through, and in the NES view too. Explore goes on to its end.
- No new words in the app.
- After a full Explore a way can be shut until the level is entered again or Reset Player. "Explore, then out", 69 pairs of arrival and exit, worked out with the game's rules: out in the first visit 54 (before 32), in a later one 15 (34), never within 8 visits 0 (3).
- Level 8 without Swim, from Level 7, is one of the 15: the way to Level 9.
- Level 22 from Level 29 without items: Explore shuts the exits to 21 and 29 for that visit. Before, Explore got stuck after 8 steps and both stayed open.
- Level 8 with Swim: the player can be shut in between two blocks, by hand or by a Bot walk to a typed cell (from 180 states, before 102). Walks to an exit and Explore never end there. Reset Player and ↺ put the blocks back.

## What changed

- `mazeRoom/mazeAutopather.js`, `plansByStates`: also true for a room with `blocks`. One condition; the walker, Explore, the nearest exit and the queue's moves all ask it. Rooms with moving hazards stay on the cell planner. Past 5000 states the plan is the cell plan, as before.
- A state plan is never longer than a cell plan that works, because that cell plan is a state plan too.
- `maze.md`.

## Tests

- `mazeBlockWalks.test.js` (27, new): the three walks by ▶, Instant, Step and Bot; Explore from four arrivals; Explore then out in two visits; Reset; which rooms; the limit; a recorded walk is not planned again.
- `nesMazeWalk.test.js` 19 to 25: the same walks on the real ROM and on the maze engine.
- In-app row `maze-block-walk-level-8`, batch `fast`: 8/8 normal, 8/8 bundled.
- Four mutants, each caught; without the fix the six ROM rows fail too.

## CI at the tip

JavaScript Unit Tests 51561374656, unittests 51561375116, Test Templates 51561371606, playback-bot bundled 51561375780, bot-walks 51561379826, the row x8 51572625696 and 51572640240: all success. `fast` used 64% of its time (bundled 63%). The train tier ran in the landing trial, not at the tip.

## Mistakes on the way

- The new in-app test file was missing from `frontend/init-bundled.js`. Bounded vitest runs did not show it; `bundledTestCases.test.js` did, in the last local run before the push.
- My first ROM rows started the player on the exit cell. The app and the ROM start them where the exit lands (`mazeSpawn` with `arrivedFromFor`).
- `maze.md` first said that no walk to an exit or a check ends shut in. That was measured for Level 8 only.

## Not done

- "Harmless cells first" for Explore: 3 more pairs would get out in the first visit. Not licensed; on the planner's list.
- The Loops queue in Loop mode: this world had no Bot blocks when this was built.
- A check on a cell from which a block is pushed: no such room in the committed presets or the NES block fixtures.

## Live check

On the public site, build stamp `42caed6`, bundled, one page load, 2026-12-24 05:45 PT, real clicks and typing (the way into a room and the Sword came from app events). No page errors.

| Case | Result |
|---|---|
| Level 8 from Level 7, Explore to its end, then the Bot to Level 9 | no way, and the Bot says so |
| Reset Player, then the Bot to Level 9 | player and blocks as at the start; reaches Level 9 |
| Level 8, ▶ | Level 7 first, on the second visit Level 9 |
| Level 22 to 21, from Level 25 and from Level 30, by the Bot | reaches Level 21 |

Two page loads before it (05:25 and 05:29 PT) measured nothing: my script could not open the folded Play section. `livecheck.mjs` is the corrected script, `pages.log` its output.

## Seen on the way, not changed

The Bot's "walk to" row ignores a second Go to the same cell when the player has left the region and come back (`_publishWalkTo` in `playbackBotUI.js` skips a target equal to the last one). Seen in a local page and read in the code; this slice does not touch it.
