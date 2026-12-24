# As-built: `an-subregions1` (AN-SUBREGIONS-1)

Action Nodes are now parts of a region. A region is one block of the Loops queue, any of its actions can be done without a move, and a click does an action once.

- ⚖ the maintainer 2026-12-23 (94a2d9ae-2e11-87c0-ae9c-2a99910289fe): "Action Nodes are subregions, and the action for any subregion can be performed when the player is in the region that contains that subregion."
- ⚖ the maintainer 2026-12-23 (7f9fd4ef-e3a3-82a7-9f07-b6b05655b2c9): "For the existing worlds, I want to update them so that the action nodes are explicitly subregions of a parent region."
- ⚖ the maintainer 2026-12-24 (25ae679d-f0e6-4bb2-ac39-3d9f959db94d): one parent region per world, with names; a level per action; one cell per region on the Region Map. The new panel was left for its own question.
- ⚖ the maintainer 2026-11-17T21:35:22Z: "The default click action should be to perform once. I don't want to add a right click action."
- ⚖ the maintainer 2026-12-24 (a5981bcd-0df1-4f3c-93bf-e7ab7d690d8f): go live now, with the new texts as shown.

Branch tip `b398e3f95d6987ea1fd309b7cf07c005ddeffa47`. Landed in the train commit `60f629656e0721b58f1504ea60eeb99565e979ae` (train 585, together with fidelity-pulserforecast and flaky-tests-repair). Deployed to Pages by run 51563500698 (success).

## What a player sees

- A click on a card in the Region Graph does its action once; in Loop mode it queues it once. "Perform the node's action once" is on by default there and off in the Region Map. Turned off, a click plans a route as before.
- The Loops panel shows a place as one block with its actions inside. There are no walking steps between them, and "N hop(s), then" is gone.
- An action that needs another one first still does. Going to another region is still an action with its own cost, and is asked first.
- The places have names: Beginnersville, the village, Thornby, Eastmere, the Lantern, Carrow, Saltby. The Last Tide keeps its three.
- Levels stay per action: the card shows "Level N" where a level changes the price. The block has no level, percentage or XP bar.
- The Region Map has one cell per region.
- The Action Nodes panel mostly shows the start, without a button. Its list of exits and their buttons are gone. AN-PANEL-1 replaces the panel.

## What changed

- `actionNodes/graphs/`: seven graphs got `regions`, `travel.start` and `exits: []`; seven presets recompiled, only region fields differ.
- `actionNodes/`: experience is allowed in a graph with regions and no exits. `checkCaseTravel` accepts one region with no exits when the export has no `travel`. Click planner and bot walk no steps between nodes; only `Menu` to the start stays.
- `loops/`: a substrate may declare one block per display region, each part keeping its own price and level. A block shows a level only when its parts share one.
- `loopSupport.samePlace` and `queueStartRule.allows` (new): an empty queue takes any action of the place the loop starts in.
- Docs: `action-nodes.md`, and the user pages `actionNodes.md`, `regionGraph.md`, `regionMap.md`.

## Differences from the brief

- `samePlace` / `allows` was not planned. CI found the need: after Clear Queue a click was refused, and 7 `an-*` rows were red.
- `mysteryMoves` is saved only where there are exits.
- The pack assembly writes "the village" for "The Village" inside a sentence.
- The Region Map's first-run copy of the click settings leaves the new action off.
- `test_mystery_apworlds.py` compares the JSON form, because Archipelago keeps lists as tuples.
- The mystery record rows judge a world by its exits (test only).

## The bot

Same actions, prices and number of loops as main in all eight worlds. In the app: Omsi Town 7 loops on both; The Last Tide 4 on both to the goal question. The other six by a script without the app. The script cannot play The Last Tide live, on either tree (it has no wait), so there it compares the planner's count only.

## Tests

- New: `actionRegionBlocks.test.js` (57). All JavaScript unit tests 42,314 -> 42,390.
- New in-app row `an-click-new-player`: a click with the settings of a player who never touched them.
- Deliberate faults: 33 (32 in unit tests, 1 in the browser), all turned a test red.

## CI

- At the tip, all success, no rerun: JavaScript unit tests 51530978462, train tier 51530974823, unittests 51530978506, templates and on-push batches 51531191515, manual batches 51530978354 (playback-bot bundled among them), tutorials 51531552584, tutorials-procgen-loops 51531569927, bot-walks 51531587016.
- The new row x8: 8/8 normal (51541522880), 8/8 bundled (51541580322).
- An earlier tip, `a3a8b78abb`, was red: the 7 `an-*` rows above and 3 mystery record rows. Both fixed before the final tip.
- Not run: `noiz2sa`, `cloudberry*` and the other manual batches; `seedling-js` ran in the normal boot only.
- On main at `60f629656e`: JavaScript unit tests 51563500560 and unittests 51563500768 success. Templates 51563500609 success.

## Pages check

On the public site at `60f629656e`, bundled, fresh profile, real mouse clicks. No page errors. The console shows only 404s for optional files that do not exist, the same on a local server.

| Case | Result |
|---|---|
| Omsi Town, "On click" untouched | "Perform the node's action once" ticked in the Region Graph, not in the Region Map |
| Click Wander, then Smash Pots | one block Beginnersville with two acts, no steps between, no "hop(s)" |
| Click the start's card, a blocked card | nothing queued. The blocked card says why; the start's text appears only in the browser console |
| Block and cards | no Level, percentage or XP bar on the block; "Level 0" on the cards; the opened block lists 38 exits |
| Clear Queue, then a click | queues again (real mouse) |
| Action Nodes panel, opened before the queue ran | loop line and the start's name, no button |
| Box unticked, ticked again | a click plans a move; then one act again |
| Loop mode off, click Wander | done at once, 120 -> 107 mana |
| Region Map | one cell, Beginnersville |
| Playback Bot, Omsi Town | finished, 7 loops |
| The Last Tide, a card in another region | asks first; Cancel queues nothing; Accept gives the move and the act in two blocks |
| The Last Tide, a card whose hours are kept back | "not now", nothing queued |
| The Last Tide, bot | in loop 4 it waits at the mystery page for the goal question |
| The Closing Film | block and cell say Eastmere (a second cell is the Case); a click queues one act |

How it was loaded: the first five pages came whole from the site. Then GitHub Pages limited the requests (429), because too many pages were opened at once. For the panel in Loop mode, the Region Map, The Closing Film and The Last Tide's bot, the page, the bundle and the presets came from the site and the remaining files from the same commit on disk.

## Known, left as it is

- The Action Nodes panel says "No ActionNodes node is loaded." when it is opened after the player has entered the place, until the next region event. Older than this slice: seen the same at `fa7bfd5096`. In Omsi Town the panel is not open by default, so a player meets it easily.
- A click on a card also brings the Regions panel in front of Loops ("Open it in the Regions panel" is on by default), which hides the queue.
- An opened block lists the exits of every action, so Beginnersville's is long.

## Not checked

Mobile layout. The bot in a browser in the other six worlds, beyond the CI rows. A mixed world that starts in another game's room: unit tests only.
