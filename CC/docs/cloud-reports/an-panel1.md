# As-built: `an-panel1` (AN-PANEL-1)

The Action Nodes panel lists all the actions of the region the player is in, as a tree, with the exits last.

- ⚖ the maintainer 2026-12-24 (25ae679d-f0e6-4bb2-ac39-3d9f959db94d): "I would like the Action Nodes panel to show all the actions of the region".
- ⚖ the maintainer (16b9e22d-76a9-43ed-a4dc-d3dc7ec2862e): one line per action, a button to expand or collapse all, a way to toggle the "completed before" data, a way to show which actions unlock which, and perhaps "View in Region Graph".
- ⚖ the maintainer (11bdc014-210b-4e2d-b665-17c32fb0eb45): the tree.
- ⚖ the maintainer (4b209039-133c-43ae-ae79-fd05374c6722): the new sentences, "yes, as they stand".

Branch tip `6a00d1aca153aa7718606178a0b40cf97aa67380`. Train 592, train commit `d8d911e4b8a71bf9b9158d5e7337c33f7f2760bd`; main was pushed at `732450acd7e25220bb28f378451f99187b362897`. Deployed to Pages by run 51599859448 (success).

## What a player sees

- Each action is one line: name, "Level N" where a level changes the price, price, count, and a button "Queue act" ("Act" outside Loop mode) that does what a click on the card does.
- An action is indented under the action that opens it. With several openers it stands once, under the first, with "also after ...". One opened from another region is at the top level with "after ...".
- "Exits" come last. "Completed before" is at the bottom, with a tick box that is remembered.
- "Expand All" / "Collapse All"; a click on a name opens one line. Where an action can be done more than once, the opened line has "Perform all remaining".
- "View in Region Graph" fits the region's box, also when the graph's tab was hidden.
- An undiscovered action is "???", as on the card. An action the map does not draw yet is not listed.
- Opened late, the panel no longer says "No ActionNodes node is loaded.".

## What changed

- `actionNodes/`: `actionNodesPanel.js` (the panel, its lines are kept and updated in place) and the tree model beside it. Names, states and refusals come from the functions the card uses.
- `regionGraph/regionsView.js` (new): the wish to view a region is held until the graph is shown and its layout has ended.
- `regionGraph/layoutRun.js` (own commit `d346c46dd9`): an older fault. When the graph was rebuilt while its boxes were still moving, the layout could hang and "View in Region Graph" did nothing. `keepAnimating` lets it finish.

## Differences from the brief

- The `layoutRun.js` repair was not planned.
- After "Perform all remaining" a full success says nothing, as the approved text has it; at first the plan's text was printed.

## Tests

- JavaScript unit tests against main `60f629656e`: +141, no file has fewer. That includes the 108 or so of an-reveal1, which this branch contains. `actionNodesPanel.test.js` 4 -> 19, `panelTree.test.js` 9, `regionsView.test.js` 5.
- New in-app rows: `an-panel-tree-and-buttons`, `an-panel-exits-and-region`, `an-panel-view-in-graph`.
- Deliberate faults: 28, all caught. Run before the last merges and not repeated.
- The layout repair on the real cytoscape: without it exactly its two tests fail. In the browser The Same Monday hung in 1 of 12 loads without it, 0 of 18 with it.
- Cost of one redraw, Omsi Town, 19 open lines, 50 queue entries (8 acts, 42 waits): median 1.0 ms, 95th percentile 5.4 ms, worst 23.6 ms.

## CI

- At the tip, all success: JavaScript unit tests 51564834685 (41,749 passed, 7 skipped), train tier 51568270229, unittests 51564834655, templates and on-push batches 51568258011, playback-bot bundled 51568282609, tutorials 51568306143, tutorials-procgen-loops 51568317802, bot-walks 51568329338.
- The new rows x8: 8/8 normal (51564832093), 8/8 bundled (51564847509). `test_control_buttons` and `test_node_selection` x20: 20/20 normal (51564861936), 20/20 bundled (51564877153).
- On main at `732450acd7`: JavaScript unit tests 51599859333 and unittests 51599859572 success.

## Pages check

On the public site at `732450acd7`: bundled, fresh profile, real mouse clicks, one page load at a time, three loads: Omsi Town wide, The Last Tide wide and narrow. No page errors, no refused request. What the panel said was the same as on a local bundled build of the tip.

- The panel, opened about 8 seconds after the load, showed its full list at once.
- One line and "Expand All" opened and closed. A queue of several acts ran to its end; counts, ticks and newly opened actions followed.
- After Clear Queue the acts stood under "Completed before". The box, unticked, was still unticked after the panel was closed and opened.
- "View in Region Graph" put the whole region in view.
- 404s only for optional files, the same locally. `customData/action%20nodes_textadventure.json` is asked for by code from 2026-05-25 that this slice did not touch.
- The panel was opened and closed through the panel manager, not by clicks on the menu.
- Not checked there: Omsi Town narrow (seen on the local bundled build only), Loop mode off ("Act": in-app row and unit test), and the graph rebuilt while it moves (tests only).

## Not checked

- A long queue made of acts only.
