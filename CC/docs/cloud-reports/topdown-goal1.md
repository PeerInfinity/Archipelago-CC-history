# topdown-goal1: top-down worlds complete on their source's goal item (BUILD)

- **Slice:** TOPDOWN-GOAL-1 (Opus, local), planner `concept-library-content-planning-12`. Follows the measure-only
  slice topdown-goal0.
- **Rulings (Robert, 2026-12-08, through user-decisions-liaison-11):** 8aa75dd8 (scope a fix, measure first; "This is a
  bug in the existing presets"); **940fa6c6** "Yes, carry the goal over"; **e4e347b6** "Yes, just use Triforce" (AP_7–9,
  no Victory added); **467fce50** "Yes, include it" (mystery_street_test, the same rule as the other 13).
- **Base:** `origin/main` @ `c249769e6d`. **Branch:** `topdown-goal1` on the fork. Commits `2cdd4fe027` (the fix + 13
  presets + docs) and `4d80bdfefd` (mystery_street_test + its pin + the apworldEditor audit row).

## What changed

- `frontend/modules/procgenPipeline/procgenPipelineEngine.js`: `buildRulesJson` now carries the SOURCE's goal.
  - A new exported helper, `sourceGoalItemOf(source, playerId)`, reads `source.game_info[p].completion_condition` and
    returns its item only for `{type:'item_check', item:<string>}`; otherwise null. No game is named in code.
  - When the caller gives no `completionConditionItem` and a goal is derived, the completion condition is written after
    the compiled regions and starting items are on the scaffold. It is reverted to the scaffold's constant-true if
    `goalItem.js`'s `unplacedGoalSentence` finds the item neither placed nor starting.
  - An explicit `completionConditionItem` (grid growth) is written as before, unchecked, and never overridden.
  - The false "inherits the scaffold default" comments (at the opt and in the `TOPDOWN_SOURCE_CARRY` doc) are corrected.
- Re-recorded by their producers. Each is 4 lines, completion only, and the rest of the JSON is equal (proved per
  file: parse HEAD vs new, pop the completion condition, compare; plus `git diff -U0`):
  - `procgen_topdown/AP_1–6, AP_10–12` → `item_check Victory`;
  - `AP_7–9` → `item_check Triforce`;
  - `tile_kinds_demo/AP_1` → `Victory`;
  - `mystery_street_test/AP_14089154938208861744` → `Victory`.
- Pins: `frontend/modules/procgenPipeline/topDownGoalCarry.test.js` (14 tests).
  - AP_1/AP_4/AP_7 complete on Victory/Victory/Triforce, each equal to `sourceGoalItemOf` of its source preset, and
    placed.
  - tile_kinds_demo and mystery_street_test complete on Victory (with no sphere-position assertion: mystery's goal is in
    sphere 8 of 11).
  - The 5 Seedling constant-true dirs keep constant-true. Their bytes are proved unchanged by an empty diff and their
    producers' `--check`; there is no byte pin, which would red on any later legitimate re-record.
  - `buildRulesJson`: an unplaced source goal keeps constant-true; a non-`item_check` source goal (constant, `and`,
    `count_check` with an item, a null source) keeps constant-true; an explicit `completionConditionItem` wins.
- `frontend/modules/apworldEditor/slotInitialise.test.js`: `game_info` left `MUST_NOT` in the audit row (pipeline
  top-down vs the hub). The pipeline's `game_info` now equals the hub's (the source's own): a gap that closed.
- Docs: `architecture.md` (a top-down world carries its source's goal) and `paths-and-obstacles.md` (the
  `victory`-is-special bullet), plus the regenerated `docsIndex.js` and README block
  (`generate-procgen-reference.mjs`).

## Mutation reds (each 1 failed | 12 passed, before the mystery row)

| Mutation | Red row |
|---|---|
| M1 carry removed | the pipeline's own compile carries the source goal (Victory) |
| M2 placement check removed | a source goal item the compiled world does NOT hold keeps constant-true |
| M3 explicit item no longer wins | grid growth's explicit completionConditionItem wins |
| M4 type check dropped | a source goal that is not an item_check keeps constant-true |
| AP_1 / AP_4 / AP_7 / tile_kinds_demo reverted to HEAD | each one's own row |
| seedling_atlas_maze flipped to item_check | its row |
| mystery_street_test reverted to HEAD | its row (1 failed / 13 passed of 14) |

## Gates (local)

- Engine closure: `8626ed2f79ca3dd501c2df8e0777e469` (42 files), unchanged. `goalItem.js` and
  `procgenPipelineEngine.js` are not in it, and closure ∩ diff = ∅.
- Producers `--check`:
  - `regenerate-procgen-topdown-presets.mjs`: 12 checked, 0 red;
  - `make-seedling-spiral-room-preset.mjs`: OK for tile-kinds-demo and 11 other states;
  - `check-topdown-steps.mjs`: ALL PASS;
  - `generate-procgen-reference.mjs --check`: all match.
- Bounded vitest:
  - the findings' 37 + procgenDocs: 45 files / 1609 tests;
  - slow 2/23 and train 1/1;
  - after CI found two misses, a widened set (every default-tier test naming any of the 14 presets or driving a
    top-down compile): 71 files / 2034 tests, all green.

## CI

- At `2cdd4fe027`: TT 47969939956 success, apworld 47969959945 success, ut success. JSUT push 47969925105 had 1 red in
  shard 1/3 (slotInitialise audit row) and 1 in shard 3/3 (mystery street byte check). Both were caused by the fix and
  are fixed in `4d80bdfefd`.
- At `4d80bdfefd` (the tip), ALL GREEN:
  - TT 47975551295: success, HEADROOM OK in all 9 batches (19–59%);
  - train_only 47975554831: success (3/3 shards);
  - apworld 47975558723: success;
  - JSUT push 47975543561: success;
  - ut 47975543353: success.
- The mystery rows in TT 47975551295:
  - `[PROGRESS 27/35] mystery-playback-bot-plays-the-case PASSED 10.0s` and
    `[PROGRESS 28/35] mystery-playback-bot-loop-mode PASSED 19.9s` (playback-bot batch);
  - `[PROGRESS 109/111] mystery-region-office-and-street PASSED 0.5s` (fast, both boots).
- Per-file JSUT delta vs 47940826708 (main push at c249769e6d), default shards + slow: the ONLY change is
  `topDownGoalCarry.test.js` (new, 14 tests). 0 failed on both sides.

## Interactions

- goalCheck (re-measured on all 14 with the real modules):
  - AP_4–6 and mystery_street_test now ARM (`goalMet`: false with no items, true with Victory);
  - the other 10 do not;
  - all are inert, because world `game` is `Procgen Maze` (no server package plays it) and `seed_name` is empty.
  `upstreamGoal` derives a goal on the Adventure, ALttP and tile_kinds_demo docs, which is inert for the same reason.
  No goalCheck/server-data change is needed.
- Playback Bot: it stops only on a drained queue (`playbackBotUI.js:1718–1725`) or a discovery 'stop'; neither reads the
  goal. `walkOrder.js:207` defers the goal row in a sphere-cheapest pocket sweep until it is the last open row.

## What overturned the brief / the findings

1. goal0 said `mystery_street_test`'s producer passes no `source`. It is a top-down compile
   (`generate-mystery-street-test-preset.mjs:99–115`), a 14th instance. Found by JSUT, then ruled in (467fce50).
2. The findings' bounded vitest set (files naming `procgen_topdown`/`tile_kinds_demo`) missed two affected tests:
   - `slotInitialise.test.js`, which compiles adventure top-down itself;
   - the mystery generator's byte test.
   A goal-carry change must also sweep tests that drive `buildTopDownEnvelope`/`runTopDownToStep`.
3. The brief's "5 Seedling dirs byte-unchanged" is held by diff + producer `--check`, not by a byte pin (accepted).
