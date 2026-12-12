# topdown-goal1: top-down worlds complete on their source's goal item (BUILD)

- **Slice:** TOPDOWN-GOAL-1 (Opus, local), planner `concept-library-content-planning-12`. Follows the measure-only
  slice topdown-goal0.
- **Rulings (the maintainer, 2026-12-08, through user-decisions-liaison-11):** 8aa75dd8 (scope a fix, measure first; "This is a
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

## 1b — re-tip over NES S1 (train 333)

Train 333 (NES ROM S1, exact tip `1d8deb937c`) lands ahead of this fix. Its `nesRom/manifest.test.js` pinned the old
constant goal for `procgen_topdown/AP_1`: on the merged trial it expected `{kind:'constant'}` and got
`{kind:'item', item:12}`. `4d80bdfefd` stays frozen.

- Branch `topdown-goal1b` = `4d80bdfefd` + one merge of `1d8deb937c`, tip **`317ddbfcb2`** (parents `4d80bdfefd`,
  `1d8deb937c`).
  - The merge was clean. S1 brings 21 new files (`nesRom/*`, `scripts/nesrom/pack-maze-world.mjs`).
  - Nothing needed regenerating: `generate-procgen-reference --check`, `check-procgen-docs` and the quicklaunch
    `docsIndex --check` were all current.
- Diff proof: `git diff $(git merge-tree --write-tree 4d80bdfefd 1d8deb937c) 317ddbfcb2` = only
  `nesRom/manifest.test.js`, +23/−3.
- Test changes:
  - **AP_1 case, retitled.** The goal is the item its own `completion_condition` checks (Victory, id 12). The
    12-instance / dedupe assertions are kept; they were never reached on the merged trial. Measured: 12 instances
    → 9 gates, unique by canonical rule.
  - **New synthetic constant-goal case** (nes-maze-rom-planning's call: synthetic, not `seedling_atlas_maze`, which
    may gain a real goal). It takes a deep copy of AP_1 with `completion_condition = {type:'constant', value:true}`.
    Then `m.goal` is `{kind:'constant'}` and the packed header `goal_item` is 0. Victory is still placed (at Chalice
    Home), so the builder does NOT infer a goal from a placed item.
  - **Mutation.** Forcing the goal from the placed Victory makes that case red (1 failed | 6 passed); restored.
- What moved: the packed topdown AP_1 is 654 → 654 bytes, with exactly one byte different: offset 0x14
  (`goal_item`), 0 → 12. The manifest minus `goal` is identical, and `data_version` is unchanged (0x9401a3ac).
- Local gates:
  - bounded vitest, 12 files / 154 tests green: all nine `nesRom/*.test.js`, `topDownGoalCarry`, `slotInitialise`
    and the mystery street generator test;
  - producers: topdown 12 checked / 0 red; the spiral producer OK for spiral and tile-kinds-demo;
    `check-topdown-steps` ALL PASS; the mystery generator re-run byte-identical;
  - engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files; closure ∩ diff = ∅.
- CI at `317ddbfcb2`, ALL GREEN:
  - JSUT push 47987495702: success;
  - ut 47987495584: success;
  - TT 47987501934: success, HEADROOM OK in all 9 batches (19–60%; seedling-js 60% is the highest);
  - train_only 47987505034: all three shards succeeded.
- The maintainer's land OK 37a50637 binds to `4d80bdfefd`. This tip needs a fresh ask.
