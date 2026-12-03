# AN-REC-3: The Noon Bell, the first typed mystery world, with `record` proved end to end (as-built)

Session `actionnodes-rec3` (Opus 5.5), planner `concept-library-content-planning-9`. Branch `an-rec3` on base
`7ea2e23f15` (train 287). Commits:
- `4678fd95d8`: the world, the row, the pins, and the AN-MYST-3 event-mana fix;
- `fd98539e20`: the schema declaration and the docs link census.

**This is a preset train of TWO presets.** It adds `action_nodes_noon_bell` and moves `action_nodes_before_the_poll` by its
`boosts` block only, through an AN-MYST-3 defect fix (§ 4). The 3 other ActionNodes presets are byte-identical.

## 1. Rulings

- The maintainer, 2026-12-03T01:26:04Z, "Next": **"Mystery loop records (Recommended)"**.
- The maintainer, 2026-12-03T01:41:40Z, Q1: **"Use noon-bell (Recommended)"**. This OKs noon-bell's names (people and places) in
  Archipelago-CC and its public pages, and puts its world first.
- The maintainer, 2026-12-03T01:47:48Z, Q2: *"…For now, let's just keep every loop."* Every loop is kept and sent. Option B (the
  agreed later pruning) is NOT built.
- Planner, during the slice:
  - (a) the compiler writes a mana-0 `boosts` row for every event item, with no runtime or gameState change, and
    Before the Poll moves by `boosts` only;
  - the schema-shaped row `{boon_id: <item name>, stats: {}, resources: {}, mana: 0}` is fine;
  - leaving Victory out of the pin is fine;
  - "some act began after the first unit" may replace "some act waited";
  - GO for the schema edit (§ 5).
- mpa-2 (via the planner): *"nothing on my side relies on the stretched mana … the offline save key includes
  worldFingerprintOf, so if the boosts row changes Before the Poll's fingerprint, an old offline save for that preset starts
  fresh. That's expected and harmless. Please rerun the 16 mystery/an-mystery rows on the slice, because they play Before
  the Poll."*

## 2. The graph (`frontend/modules/actionNodes/graphs/noon-bell.json`)

It is read from `cases/miniatures/noon-bell/visits.json` at the pinned game commit `623de26` (export `version`
`6c2ede66fbc0`, story `noon-bell`, unit `hour`, span `loop`), and from that case's `structure.json` for the question names.

| Field | Value | How it was read |
|---|---|---|
| nodes | 10 checks, ids = the visit ids, plus the start `morning` | the start is named by `clock[0]`'s label, *Saturday, eight o'clock* |
| `time` | 1 each | the visits' `cost` |
| `after` | `[[morning]]`; the yard `[[lodge, market]]` | an empty `after` becomes the start; otherwise the case's own sets ("made earlier the same day") |
| `requires.stats` | lodge←counting, engine←lodge, wheatsheaf←lodge, market←dace, yard←market | `needs.read`: holding that paper |
| `requires.solved` | row, looms, thrale, dace ← `q.who` | `needs.solved` |
| `window` | lodge 0–1, row 0–0, looms 0–0, thrale 1–3, dace 2–3, market 0–1, yard 2–3 | `{from, to}` → `{from, until: to − 1}`: the case's *from ≤ u < to* against AN's *starts at most at `until`* |
| `loop.mana` | 4 | the export's `day` |
| `clock.start` | `08:00` | **read by hand**: `clock[0]` = `t.sat_eight`, *Saturday, eight o'clock* |
| `mystery.present` | `true` | the case has a typed present (`clock` of day + 1 = 5 times) |
| questions | `q.how`; `q.who` ← `q.how`; `q.where` (goal) ← `q.who`; `q.morning` | names are the case's own `asks` |
| boons | 10 papers ("Read: <title>" stats), filler *A loose note* | as Before the Poll |

`xpEffect` is `none` through the timed default (`TIMED_GRAPH_SETTINGS`), as in the other two mystery worlds; it is not
restated. ⚑ `q.morning`'s name (*Was Amos Thrale in the weaving shed between eight and nine this morning?*) is asked in
`thrale.txt`, not in the story's first paragraph. It names Thrale, which Q1 allows.

## 3. The compile and the preset

- Recipe: `node scripts/procgen/action-nodes-compile.mjs frontend/modules/actionNodes/graphs/noon-bell.json -o
  frontend/presets/action_nodes_noon_bell/AP_1/AP_1_rules.json --seed 1`.
- It fills on **attempt 1**: `--fill-attempts 1` gives the same bytes. Two compiles are byte-identical. CPU 1.6 s.
- The pool is exact: 10 papers + 3 × *A loose note* for 10 visits + 3 non-goal questions. A6 holds, and the sphere log
  reaches the goal at **sphere 6**.
- It is registered in `preset_files.json` as "Action Nodes The Noon Bell", after Before the Poll. `--check` gives 5/5.
- Bots: the pure bot reaches the goal in 4 loops and the live path in 3. In the app, the Playback Bot takes 6 loops at the
  instant pace.

## 4. The AN-MYST-3 defect: a typed day grew (fixed)

- The row's first runs were red on the derived record. A watcher on the bus logged the gameState pool at each act:
  **maxMana 4 → 14 → 24**.
- Cause: the `Solved: <question>` event items (AN-MYST-3) had no `action_nodes[p].boosts` row. The runtime's per-item mana
  table (`perItemManaTableOf` → `gameState.setPerItemManaTable`) therefore gave each one `mana_per_item_default` (10).
  The compiler's comment still said "an item with no row (none in a compiled world today)".
- Effect: in loop 3 the bot made `wheatsheaf` at hour 4 of a 4-hour day, with the clock going 4→5. `mysteryRecordOf` drops
  `at ≥ day` by design, so the check went out and the page never learned of the visit.
- Before the Poll has the same two `Solved:` events, so its 3-hour day stretched in-app too. The CLI and pure bot never
  showed this, because they build the model from the graph.
- **Fix:**
  - `actionNodesBlockOf` writes a row for every event item (`Knows: <flag>` and `Solved: <question>`):
    `{boon_id: <its name>, stats: {}, resources: {}, mana: 0}`.
  - That is the shape `rules.schema.json` allows, and the boon id is the one `runtimeModelOf` gives a row anyway. No
    runtime or gameState change.
  - The comment is rewritten. The goal item (Victory) keeps no row: it arrives when the world is won, and a row would
    move every preset.
- **Before the Poll moves by `boosts` only.** A JSON path diff of the rules vs main finds exactly 2 changed paths, both
  added, and `sphere_log` is identical:
  - `/action_nodes/1/boosts/Solved: How was the press-room got into?`
  - `/action_nodes/1/boosts/Solved: When was the proof taken?`
  - git: +12 lines.
- Example, omsi town and The Same Monday are byte-identical (`--check` 5/5).
- **Fingerprint:** Before the Poll's `worldFingerprintOf` moves with it, so an old offline page save for that preset starts
  fresh (mpa-2: expected and harmless).
- **Measured after the fix**, in-app on The Noon Bell: the pool is 4 at every act of all 6 loops
  (`[4,4] [4] [4,4,4,4] [4,4,4] [4] [4]`), and no act begins at or after hour 4.

## 5. A second latent AN-REC-1 gap: the schema

- AN-REC-1's compiler writes `action_nodes[p].mystery = {present: {day}}` for a typed world, but `rules.schema.json` did
  not declare it (`additionalProperties: false`).
- No typed preset was committed before, and `actionMysteryRecord.test.js` compiles in memory only, so nothing checked it.
- The derived-roster sweep found it: `procgenCore/jsonSchemaCheck.test.js` failed with
  *"action_nodes_noon_bell/AP_1/AP_1_rules.json: $.action_nodes.1.mystery: additional property not allowed"*.
- **Fix (planner GO):** the schema declares `mystery: {present: {day: integer ≥ 1}}`, with `additionalProperties: false` at
  both levels and `present` and `day` required. The `boosts` description now names the event rows.
- Every reader of the schema was re-run:
  - the 17 JS test files that read it: 868 tests passed;
  - the Python `test/general/test_schema_validation.py`, `test/test_rules_export_format_fallback.py` and
    `test/test_python_tests_needed.py`: 21 passed, 474 subtests;
  - `check-sidecar-fields`: ALL PASS, **2514** entries (2502 before the schema fix: noon-bell's 12 sidecars were not
    counted while its block was schema-invalid);
  - `generate-procgen-reference --check`: matches.
  - The pytest run left no dirt.

## 6. The row `an-mystery-noon-bell-record` (Playback Bot, playback-bot batch)

It is `botPlaysFixture({preset})`, as `an-mystery-poll-by-page` is: the real page framed, `botSolvePace` instant (set and
restored), and the page's saves taken and put back.

**The bus watcher.** Apart from the runtime, a watcher takes every `loop:actionCompleted` (acts, and waits with their units)
and both reset events. A reset after something was done ends a loop, which is the runtime's own numbering. From that and the
payloads' node `time` it derives each loop's record.

**Checks** (every one from the world data or the bus, none from literals):
- the world is typed, the bot finished, and Victory is held;
- at least two loops were played;
- the runtime's `mysteryRecord()` has every loop from 1 to `loopNumber`, in order, and **equals the derived record**;
- ⛔ no act begins at or after the end of the day;
- ⛔ the loop's starting mana stays `loop.mana` at every act;
- ⛔ every act lies in its window;
- some act began after the first unit (not vacuous);
- the last `mystery:state` sent that record;
- the page's `window.__loops.record()` equals it;
- `__loops.kept()` is ascending, ends at the present loop and holds every loop a visit was first made in, and the drawn
  `.loop-tabs [data-loop]` equal it;
- `__loops.observations()` places observations in loops 1..present;
- the inherited watchers: no question checked without `questionSolved`, no gated node made before its `Solved:` event, and
  nothing refused.

A typical local run, 6.2 s: record
`L1[counting@08:00 market@09:00] L2[lodge@08:00] L3[lodge@08:00 market@09:00 yard@10:00 engine@11:00]
L4[wheatsheaf@08:00 thrale@09:00 dace@10:00] L5[row@08:00] L6[looms@08:00]`. Tabs were [1..6], and 17 of 18 observations
were placed (`o.claim` is not).

"Some act waited" was dropped: the bot orders its acts into their windows and never needed to wait. A wait is pinned in
`actionNoonBell.test.js`.

## 7. Pins and mutation reds

- **`actionNoonBell.test.js`** (20 tests):
  - each visit's label, cost, `after`, `needs` and window against the export;
  - nodes = visits + the start;
  - the day; `clock.start` against the hand reading (`t.sat_eight` / *Saturday, eight o'clock* → `08:00`);
  - story, version and case; the questions against `asks`; the paper titles;
  - the compile byte-identical through the CLI;
  - every other committed world untyped;
  - the runtime's record of two loops, the second waiting for a window: each `at` is the time spent before it.
- **`actionEventMana.test.js`** (13 tests): over every committed AN preset and the compiled `visits-day` fixture (which has
  `Knows:` events), every item but the goal item has a `boosts` row and every event's row gives nothing. A real
  `GameState`'s `maxMana` does not move when every event is received. The message names the Victory exclusion.
- **`actionMysteryRecord.test.js`**: "none is typed today, so none carries it" now reads "only a typed graph's preset
  carries `mystery.present`".

Mutation reds, each reverted:

| Mutation | Red |
|---|---|
| M1: the pin on main's Before the Poll | `actionEventMana`: "items with no boosts row: [2]"; `maxMana` 100 → 120 after its 2 events |
| M2: the compiler without the event rows | the `Knows:` fixture is red (5 events, 100 → 150); `--check` FAILs 2/5 |
| M3: lodge `until = to` | `actionNoonBell`: window `{from: 0, until: 2}` ≠ `{0, 1}`, and the compile is not byte-identical |
| M4: a dropped loop (`mysteryRecordOf` from loop 2) | the unit pin is red; the in-app row is red with "the runtime's record has every loop, 1..6 ([2,3,4,5,6])" and the derived-record mismatch |
| M5: `mystery` dropped from the schema | `jsonSchemaCheck` red on `action_nodes_noon_bell` |

## 8. Roster sweep (base `7ea2e23f15` → tip)

| Roster | Base | Tip |
|---|---|---|
| `preset_files.json` preset dirs | 138 | 139 |
| ActionNodes presets (the derived compile roster) | 4 | 5 |
| Substrates config rows / enabled | 522 / 520 | 523 / 521 |
| Playback Bot rows enabled | 20 | 21 |
| fast / feature checks | ±0 | ±0 |
| check-sidecar-fields entries | 2502 (§ 5) | 2514, ALL PASS |
| docs link census | 465 (`doc` 349) | 466 (`doc` 350) |

**The bounded sweep** (ruling 52) covered 277 files: every non-slow test naming `preset_files`, `frontend/presets`,
`presets/`, the playwright config, `committedActionPresets` or `FEATURE_CHECKS`, plus `procgenDocs/`. It took 251 s wall.
- 261 files passed.
- 16 files failed:
  - 13 on the known worktree gap (`flashPanel/wasm/builds.json` ENOENT, no `--with-wasm`: flashPanel ×11, seedlingDemo ×2);
  - the docs link census (pins updated);
  - `jsonSchemaCheck` (§ 5).
- After the fixes, `procgenDocs/` passes: 8 files, 498 tests. The 17 schema readers pass.
- `actionNodes/` + `mysteryArchipelago/`: 27 files, 453 tests, green.

## 9. Gates (local)

- `action-nodes-compile --check`: 5/5 byte-identical.
- `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red (284 s wall). It runs every producer's `--check`, which is
  how I read the brief's "12 producer states".
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files) is unchanged; closure ∩ diff = ∅ (neither
  `actionNodes/` nor `gameState/` is in it).
- Gitlinks moved: 0.
- `check-sidecar-fields` ALL PASS; `generate-procgen-reference --check` matches; `check-procgen-docs` ALL CHECKS PASSED.
- **Spoiler tests:** `action_nodes_noon_bell` PASSED and `action_nodes_before_the_poll` PASSED, each with `sourceName`
  `./presets/<dir>/AP_1/AP_1_rules.json` (urlOverride).
- **All 17 mystery/an-mystery rows solo at the slice** (the 16 that were there, plus the new one): 17/17 PASSED.
  - `an-mystery-bridge-papers-loop` 1.0 s, `an-mystery-goal-by-page` 2.8, `an-mystery-question-by-page` 4.2,
    `an-mystery-solve-failed-ends-run` 2.2, `an-mystery-poll-by-page` 4.8, `an-mystery-noon-bell-record` 6.2;
  - `mystery-bridge-round-trip` 0.5, `mystery-real-page-handshake` 0.7, `mystery-region-office-and-street` 0.7,
    `mystery-real-page-lock` 0.9, `mystery-playback-bot-plays-the-case` 21.8, `mystery-playback-bot-loop-mode` 24.8,
    `mystery-spiral-office-played` 3.1;
  - `feature-check-mystery-local-play` 38.7, `feature-check-an-mystery-same-monday` 61.3,
    `feature-check-an-mystery-before-the-poll` 90.4, `tutorial-walk-mystery-multiworld` 0.5.
- The new row also passed solo 3 more times after the fix.

## 10. Shots (`actionnodes-rec3-shots/`, made by `shots.mjs`)

The Noon Bell, played by the bot at the instant pace with the real page framed (6 loops, page errors 0). Inside the page every
text is blurred except the loop tabs and the loop chips, so no story text appears.
1. `1-page-loop-tabs.png`: the timeline's tabs *Loop 1 … Loop 6 · now*, the observations' first-loop marks above them
   (loop 6, 2, 2, 4) and the timeline's loop chips. `1b-loop-tabs-close.png` is the tab row alone.
2. `2-page-observation-first-loops.png`: an open question's observations, each marked with the loop it was first to hand
   in, and the present's "seen · loop N" chips.
3. `3-region-map.png`: the Region Map of the world (Fit all): the start, the ten visits and the Case region.

`shots-run.log` has the record, the kept loops, the observation loops and the tabs drawn.

## 11. CI at the exact tip `fd98539e20`

(The runs at `4678fd95d8` are void: ut success, TT success, repeat success, survey success, JSUT cancelled by the next push.)

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 47057155743 | success |
| JSUT (`JavaScript Unit Tests`, push) | 47057155832 | success. `ci-vitest-summary`: suite **32289 passed, 0 skipped, 0 failed** (1592 files); slow battery 474/474 |
| TT (`test-templates.yml`, dispatched) | 47057153606 | success, every job. playback-bot 31/31 (`an-mystery-noon-bell-record` PASSED); fast 109/109; bundled fast 109/109; incremental 41/41 and bundled 41/41; seedling-js 54/54; seedling-js-solver 15/15; seedling-wasm 23/23; apworld 142/142; ALTTP spoiler and multiclient success |
| Headroom (`check-batch-headroom`, in TT) | 47057153606 | all OK. playback-bot 236.6 of 600 s (39%); fast 202.2 (34%); bundled fast 200.5 (33%); incremental 129.7 / 132.6 (22%); seedling-js 339.3 (57%); seedling-js-solver 232.7 (39%); seedling-wasm 250.3 (42%); apworld 152.9 (25%) |
| ×8 of the new row (`test-substrates-repeat.yml`) | 47057157138 | success; job log **"Rate: 8/8 passed"** |
| Seedling survey (route=both, shards=12) | 47057161610 | success. Every shard rc=0. Merge: full 42/42 SOLVED, route-only 29/29 SOLVED, BOOT-CHECKS 13/13. **write-frontier rc=0**. Per step vs main's 47003068159 (`survey.json` and `route.json`, timings stripped): full 42/42 and route-only 29/29 rows identical, 0 differences. ⚠ **check-frontier rc=1**, identical to main's 47003068159 (and to this slice's void run 47055713392): `FAIL campaign-frontier.json: coverage.full (answer)`, 16 pass, 1 fail. It is red on main itself, so it is not this slice's. AN-MYST-4's survey had rc=0, so it went red on main in between |

## 12. For the next slice

- A typed world now plays end to end. Option B (pruning the record) stays unbuilt, per Q2.
- ⚑ After the bot's run, `__loops.observations()` gives `null` for one observation, `o.claim` (17 of 18 placed). I did not
  look into why; the row only asks that the placed ones lie in 1..present. A question for mpa-2 if it matters.
