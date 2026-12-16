# loopbot-intercept1 — with "Route clicks to bot" ticked, the Playback Bot finishes a time-loop case

Slice LOOPBOT-INTERCEPT-1 (Opus). Planner `concept-library-content-planning-17`, mystery owner
`mystery-planning-archipelago-5`. Follows MYSTERY-BOT-PAGE-2 (`mystery-bot-page2.md`).

⚖ the maintainer 2026-12-16 (44f09dae-d082-4be1-a331-389af0d5f582): the fix is licensed.
⚖ the maintainer 2026-12-16 (80a6b2ca-82e1-42f6-b5e8-5d2cc1c439b5): "Yes, check it as usual (Recommended)". Visits work
the same whether the box is ticked or not; the box still sends clicks in the Locations and Exits panels to the bot.

## 1. Base, head, landing

- **Branch:** `loopbot-intercept1`, base `74e53e386d`, tip `7b10e74cce` (after a merge of main `acfe0e3a80`).
- **Landed:** train 442, main `509fcafa149e2c4addf4db9ec56c72426f57bc81`.
- 9 files, +109 −9. No gitlink, preset or player-visible text change.

## 2. The defect

With the box ticked, the bot took every location check that did not come from itself, the checks of finished Action Nodes
visits included. The Action Nodes runtime counts a check as sent when it publishes it and does not send it again, so the
location stayed unchecked and the bot looped without end. Unticking the box, or Stop then Play, did not help; a reload did.

A player's own visit was lost the same way: the card showed `✓ 1/1`, the location was not checked.

## 3. What was built

- `frontend/modules/actionNodes/actionNodesRuntime.js`: the check of a finished visit carries `fromVisit: true`.
- `frontend/modules/playbackBot/index.js`: the box lets a check with `fromVisit` through, whoever made the visit. Panel
  clicks are still taken.
- `docs/json/developer/procgen/action-nodes.md` § *One performance*, and the two generated index files.
- Unit tests: 3 more. New in-app row `mystery-mode-bot-route-clicks` (batch `fast`): The Same Monday, ticked before Play,
  with one panel click taken by the bot.

## 4. Gates

- CI at `7b10e74cce`, all success: JavaScript Unit Tests 49882235894 (train tier skipped, as on any slice push),
  unittests 49882235757, test-templates 49882232206.
- Repeats of the new row: normal 8/8 (49882238222), bundled 8/8 (49882244311). It takes about 59 s.
- `fast` headroom: 277.4 s and 287.5 s of 600 s, 154 rows, no handler errors.
- Two mutants of the row, both red: the fix removed at the sender (0 of 6 after 180 s, loop 908), and the box ignored
  (fails on the click assertion).

## 5. Before and after, in the browser

Headless Chrome on the laptop, one run per arm, `74e53e386d` against `7b10e74cce`.

| | No fix | Fixed |
|---|---|---|
| The Same Monday, ticked mid-run | stuck at 2 of 6 | 5 of 6 when read; 6 of 6 after a reload (below) |
| omsi town, 15 s, ticked | 0 of 19 | 8 of 19 |
| omsi town, 15 s, unticked | 8 of 19 | 8 of 19 |
| A player's own visit, ticked, in and outside Loop mode | not checked | checked |
| The Last Tide on a real MultiServer, three passes (unticked, ticked before Play, ticked mid-run) | not run | 12 packets for 12 locations each time, goal reached |

**Why The Same Monday read 5 of 6.** The sixth location is the goal question, which waits for the mystery page. The reading
was taken, and the page reloaded, before the page had answered it. § 6 has the reading without the reload.

**Panel clicks, fixed build.** Ticked, bot idle: the bot takes the click and nothing is checked. Ticked, during a run: the
bot takes it and the run still finishes 6 of 6. Unticked: the click checks the location at once.

## 6. Live check

Pages run 49919385526 (success, at the landed SHA); the bundle the page ran contains `fromVisit`. Headless Chrome, one run
each, the Playback Bot tab, the box and Play clicked with the mouse, on
`https://peerinfinity.github.io/Archipelago-CC/?mode=mystery&case=same-monday`.

| | Ticked before Play | Ticked mid-run, at 2 of 6 |
|---|---|---|
| Checked | 6 of 6 | 6 of 6 |
| Visit checks sent | 5 | 5 |
| Status | `finished — 3 loops` | `finished — 3 loops` |
| Time from Play | 60.2 s | 59.2 s |
| Page errors | none | none |

The sixth check is the goal question, which the mystery page answers. The mid-run column is the reading § 5 lacks: the box
ticked during the run, no reload. A first attempt played nothing, because the script did not open the Playback Bot tab.

## 7. Limits and what is left

- The click during a run landed between two visits, not strictly inside one.
- In a time-loop case the bot cannot act on a click it takes: it shows a short error or "walking to" status. Not changed.
- Unticked, a click on an available location in the Locations panel checks it at once, without the visit. This was so
  before the slice and is not changed.
- The text adventure substrate (`meta_trial`) stalls too: 0 of 3 ticked, 3 of 3 unticked. Out of scope; on the planner's
  replan list.
- Journey to Ascension: not measured. The page load check timed out and the cause was not looked into.

## 8. Lessons

- The app event bus drops a publish from an unregistered sender with only a warning. Two of my browser checks used an
  unregistered sender to open a panel, so they clicked nothing; both were rerun with mouse clicks on the tab.
- The deployed site runs the bundle. A probe that imports a module by path there gets a second copy of it, so a live
  check should use the page's own controls and globals.
