# As-built: `bot-planned-room1` (BOT-PLANNED-ROOM-1)

In Loop mode the Playback Bot begins one new loop when a click in another panel moves the player to a room of its plan that it did not want next. Before, it waited for ever with an old status line. And a click on an exit of a room that the queue is replaying is refused with "the queue is playing this room".

- ⚖ the maintainer 2026-12-22 (f53204c9-8bd0-4f27-9783-0ebe89f379af): repair C, both parts.

Branch tip `924a614689`. Landed: train 547, main `eaf2c56042659b32e15b9282a70706ea79ad4562`; deployed to Pages by run 51253770538 (success).

## What a player sees

- The Bot plays in Loop mode, and a click in another panel puts the player in a room of the plan, but not the wanted one: one new loop, and the status says `loop N ended early (left the plan for <room>)`, as for a room outside the plan.
- The wanted exit: the Bot goes on in the same loop. Step plays one loop and stops. After Stop nothing begins. A won mystery game stops the Bot.
- A click on an exit of a room whose recording the queue replays: `Blocked region move in <room>: the queue is playing this room.` Before: "the queue is not running". That text stays for a queue that is not running, and for a maze replay that stopped at a wall.

## What changed

- `playbackBot/loopModeRunner.js`: a new loop needs two events for the same room: the panel's move (`isPanelMove`) and the queue's pause (`loopState:queuePausedUntilReset`). They count in either order, within one dispatch; one alone is forgotten.
- `loops/loopState.js`: gate reason `playingRoom` (`_isPlayingRoom`). `loops/loopUI.js`: its words.
- `mazeRoom/mazeRoomUI.js`: optional controller slot `isReplaying()`, because Loops was not told that a replay had stopped.
- Docs: `loop-recording.md`, `substrate-registry.md`, the Known gaps in `nesRom/README.md`; generated docs regenerated (again by the train).

## Which clicks count as a panel's move

| Publisher | `source` | `isPanelMove` |
|---|---|---|
| Exits panel | `regionsModule:exitClicked` | yes |
| Regions panel, exit line and entrance line | `regionBlockBuilder` | yes |
| Region Graph, Region Map | `regionView-path-<panel>` (older `regionGraph-*`, `regionMap-*`) | yes |
| Menu panel | `menuPanel-exit`, `menuPanel-start` | yes; its Restart is a reset |
| Action Nodes, a click on a node | `actionNodes-plan-<panel>` | yes |
| Action Nodes panel, its own exits | none | no |
| AP Calc | `apcalc` | no |

The two "no" are the game's own way out (planner, 2026-12-22). Record blocks use the same function.

## Tests

- New: `playbackBot/movedByPanel.test.js` (48). `mazeQueueWalkClick.test.js`: two rows expect `playingRoom` instead of `notStarted`.
- In-app row `maze-bot-moved-by-panel` (batch `fast`): green, and red without the listener for the pause.
- 8 deliberate faults (`mutants.log`): 7 turned a test red alone. "A new loop after Stop" stayed green alone, because two more guards stop it; with those off as well it is red.

## CI

- At the tip: JavaScript unit tests 51220309962, unittests 51220309917, templates and on-push batches 51221227925, all manual batches 51221237133, bundled 51221245769, `fast` bundled 51221254854, `playback-bot` bundled 51221263509. All success. Highest use of the 600 s: 55% (`tutorials-seedling`).
- Repeats, each 8/8 (modules / bundled): the new row 51221271770 / 51221289083; after `maze-record-after-bot-block` 51221280348 / 51221297821.
- On main at `eaf2c56042`: JavaScript unit tests 51253770509 and unittests 51253770588 success. Templates 51253770514 was still queued when this page was written.

## Real clicks

5 of 5 on localhost before landing (ES modules, at the tip) and 5 of 5 on Pages (build stamp `eaf2c56`, bundled), one page load, no refused request. The five served source files compared equal main.

| Case | Result on Pages |
|---|---|
| the Bot in the second maze, a click back to the first (in its plan) | one new loop, the status line |
| the Bot in the first maze, a click to a room outside its plan | one new loop, the status line |
| Stop, then a click back to the first | no new loop; the click is refused as before |
| the Bot in the second maze, a click on the exit it wants | goes on in the same loop, checks its location |
| a replayed recording, a click on an exit of that room | refused in the new words |

The world file was changed on its way into the page: mana, loop costs, the second room without its doors and keys, one open location. The Bot's and the replay's speed was slowed to leave time for the click. Live, only the maze and the Regions panel were clicked; unit tests cover the other games and panels, but `menuPanel-start` has no row.

## Known, not changed

- A wrong door taken inside the game, into a room of the plan, still leaves the Bot waiting. It looks the same as the Bot's own walk ending in a wrong room, and a new loop would repeat that for ever.
- JtA and Omsi have no `isReplaying()`: there a block parked with a recording always reads as "the queue is playing this room", also after its replay stopped. The recordings slice looks at it.
- During a replay Loops' green line still says "play <room> by hand".
- A block switched to Playback by hand while the Bot runs still leaves the Bot on with its old status line until Stop.

## Evidence

`bot-planned-room1-evidence/`: `pages.log`, `served.log`, three Pages screenshots, `mutants.log`, `mutants.py`, `mutants-stop-guards.py`, `livecheck.mjs` (its two import paths were made relative after the run), `served.sh`.
