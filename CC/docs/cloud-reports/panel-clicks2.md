# As built — PANEL-CLICKS-2: "Click-to-queue" and "TP on UI click" go away; each panel's own "On click" strip decides

Slice `panel-clicks2`, branch `panel-clicks2`, tip `78b6c42da5`, base origin/main `8c31894eaa`. Landed as train 500 at main
`e2719c03e4`.
Rulings: ⚖ the maintainer 2026-12-20 (6cbdbfed-cea5-4bb5-b710-d5fe9acc70bd, the approved design; 2ec106a1-8e2f-4361-93ab-caf5abe9f4d2,
points 1–4; ec8e1eb8-fc59-4793-a94c-21a4a524a7e5 and 7d9421b6-cb82-4dc2-9ea9-d12dd09843d9, clearing the queue is a new loop
and Restart takes the player to the start; 502494b0-8614-47c0-b004-466955b1e2e1, where an empty queue begins).

## What changed

- **"Click-to-queue" (Loops panel) and "TP on UI click" (Seedling panel) are gone.** What they did is a choice in each panel's own
  "On click" strip. In Loop mode the strips of Locations, Exits and Regions have the row "In Loop mode": *Same as above*, *Add it
  to the Loops queue*, *Rebuild* (asks once, when it is chosen).
- **The Regions panel has its own strip.** The Region Graph's setting no longer steers it.
- **In Loop mode an empty queue begins at the start**, whoever adds to it (`GameState.refuseQueueStart`). A click for a later room
  is refused and the Loops panel's banner says so.
- **Clearing the queue starts a new loop, and Restart takes the player to the start.** Restart, Clear Queue and "Rebuild" each make
  exactly one move there from a later region and none at the start. A Seedling player lands at the start spawn with one teleport.
- **A new loop ends the maze walk of the Loops queue**, its goal and plan included (`mazeRoomVisualizer.endWalk`), so ▶ no longer
  goes on with the old queue's walk.
- **Action Nodes**: a reload straight after a new loop keeps the loop's number (own commit; the fault was there before).

## Deviations from the design (all cleared with the planner)

1. `endWalk` was added after the approval: stopping only the clock left the old walk's goal, and a later load of the same room
   could take it up again.
2. The Action Nodes loop number, above.
3. 14 in-app rows and the browser gate `omsi-mana-leg` queued from a later room. Their set-up now begins at the loop start
   (`parkManualBlocks`); what they assert is unchanged.
4. The question behind 502494b0 said that an exit click in a plain world moves the player in Loop mode too. That holds for the
   exit line in the Regions panel, not for a card in the Exits panel: Loop mode turns Discovery mode on, and its handler takes the
   click without a word. The same on main before this slice.
5. Cloudberry's 3 loop rows passed locally at `1560780495`, normal boot. Not rerun at the tip, never run bundled.
6. No type check: the diff has no Python file.

## Evidence at the tip `78b6c42da5`

- unittests 50754395391, JSUT 50754395435 (gate `omsi-mana-leg` 13/0), TT 50754487656 (864 passed, 0 failed): green. JSUT per-file
  delta against 50724764647: 39008 → 39123 tests; four files lose tests, all of them about the two removed settings or a removed helper.
- Manual batches, normal: noiz2sa 50754500353, tutorials 50754513060, tutorials-procgen-loops 50754525556, tutorials-tracker
  50768470921, tutorials-procgen 50768486946, feature-checks 50768503355. Bundled: fast 50754538588, playback-bot 50754551789,
  seedling-js 50754564357, seedling-wasm 50754576835, noiz2sa 50754591119. All green, 0 rows not run, headroom at most 57 %.
- ×8: 6 new or changed rows 50754604801 and bundled 50754618890, the 14 repaired rows 50754632694 and bundled 50754646108: four
  times `Rate: 8/8 passed`.
- Seedling probes on wasm and JS: loop-restart 50754660089 (40 PASS), restart-warp and held-items 50754674056.
- `newLoopMoves.test.js`: 18 passed, a plain and a maze world.
- Rows no CI job runs, local, normal boot: `--mode=test-loops-only` (9) and `timerOfflineTest` green on main `a9d132631a` and on the
  branch; `--mode=test-playback` (2) green on the branch.

## Known limits

- Seedling: when the start hop would land on the pixel the player stands on, it is skipped and the room is not loaded again.
- A walk the player started (▶, Explore) is not ended by a new loop. Resume, auto-restart and Resume after running out of mana are
  not part of this slice either (NEW-LOOP-RESETS-1).
- Not tested: a double-counted check on the Seedling route; the text adventure's exit command in Loop mode (it sends
  `user:regionMove`, whose path this slice does not change).
- Found and left alone: the modes `test-textadventure`, `-iframe` and `-window` name 8 rows whose test code went away with
  `2ab220e557` (2026-05-19), so they can only time out; `test-loops-only`, `test` and `test-playback` run in no CI job I used.

## The served site and the live check

Pages deploy 50785544477, main `e2719c03e4`, 2026-12-21.

- Files: all 72 slice-changed files under `frontend/` are byte-equal to main. The bundle carries the main SHA and the new texts,
  and none of the removed ones.
- Browser, bundled site: 17/17 passed, no page error.
  - Neither removed setting is on the page. Regions has its own strip, and "In Loop mode" shows in Loop mode only.
  - Outside Loop mode a click in Regions checks. In Loop mode "Add it" queues the check from Regions and from Locations; nothing
    is checked and nobody moves. For this part the script turned Discovery's hiding off, so that locations have names.
  - `loops-new-loop-while-walked` passed on the site.
  - Default state (Discovery as Loop mode sets it): a mouse click on a location shown as "??? / Region: Overworld / Status: Unknown"
    with "Add it" queues one Explore and checks nothing. The strip says "On click: add to the Loops queue", the Loops panel
    "Queue idle" and "2 Explore: Overworld -100.0 0.0 5.0s pending". No banner says that an Explore was queued in place of the check.
- Not clicked on the live site: "Rebuild", the refusal banner, and a Seedling world.
