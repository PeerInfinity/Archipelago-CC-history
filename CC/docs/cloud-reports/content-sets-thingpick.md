# Content sets TPICK-1: the maze things' holder, information and cell picks use `hashIndex`; `meta_trial` re-recorded

As built. Branch `thingpick`:
- `ae9086f1a1`: the code, the tests, the docs and the preset (on `origin/kindpick` `c0625318c2` = KPICK-1's tip).
- `4b150630b3`: the one merge of `origin/main` `6d23624092` (train 283 landed: KPICK-1). The merge was clean. Main
  brought `messageHandler.js`, its test, a workflow and 2 gitlinks; `git diff --name-only 6d23624092 4b150630b3` is
  this slice's 6 files, with 0 gitlinks.
- **`3a4544cb2e` (the final tip):** two test fixes from CI at `4b150630b3` (§ *The JSUT red at `4b150630b3`*).
  `git diff --name-only 4b150630b3 3a4544cb2e` lists only `mazeThings.test.js` and `mazeTileKinds.test.js`.

⚖ the maintainer, 2026-12-02T21:01:53Z (via user-decisions-liaison-9), Q3 "Next": **"Holder/info pick fix (Recommended)"**.

⚖ Planner (concept-library-content-planning-8), after Phase A:
- **Q1 YES:** `mazeThings.test.js:134` pinned the formula the maintainer ruled to replace. Change only its expected index.
- **Q2 YES:** the cell pick moves to `hashIndex` too. It is the same weakness, in the same file and the only preset
  that moves, and it rides the same train.
- **Q3 YES:** `mazeThings.test.js:171`, the cell's formula pin, is the analogue of Q1.
- **Rows:** no playback-bot row exists for `meta_trial`. `maze-thing-shows-text` ×8 stands in for it in CI.
- **Q4 (a):** `mazeTileKinds.test.js`'s `freeCells` helper also excludes the payload's `things` cells, as its own doc
  ("named by nothing else") says. The row's assertions are unchanged. CI at the new tip: ut and JSUT only, on the
  condition that the diff since `4b150630b3` is `*.test.js` only (it is).

⚖ Queue owner (seedling-js-planning-30), measured against main `fe21fe507c`: no queued tip touches `mazeThings.js` or
`meta_trial` besides KPICK-1. Checked: 282 `492ea338f0`, W67 `1cd7fee254`, axe-arc `6fccc46f86`, B7 `edfb7a14a6`,
W68 `9c9306e320`. KPICK-1 lands as train 283.

## Phase A: the measurement

Synthetic sweep: 2000 seeds × 25 region ids `region_i_j` (5 × 5). The state is what the pipeline reads:
`createRng(deriveRegionSeed(seed, id)).getState()`. The script is not committed (`sweep.mjs`, in the session scratchpad).

**Holder / information** (keys `<state>:<region>:holder` and `…:info`):

| counts (holders × infos) | form | holder marginal | grid-neighbour P(same holder) | holder × info pairs seen | max \|dev\| of a pair |
|---|---|---|---|---|---|
| 2 × 2 | `% n` | 0.499 / 0.501 | 0.500 | **2 / 4** | 1.002 |
| 2 × 2 | hashIndex | 0.498 / 0.502 | 0.499 | 4 / 4 | 0.014 |
| 2 × 3 (meta's) | `% n` | 0.499 / 0.501 | 0.500 | 6 / 6 | 0.019 |
| 2 × 3 (meta's) | hashIndex | 0.498 / 0.502 | 0.499 | 6 / 6 | 0.019 |
| 3 × 3 | `% n` | 0.335 / 0.335 / 0.330 | 0.332 | 9 / 9 | 0.024 |
| 2 × 4 | `% n` | 0.499 / 0.501 | 0.500 | **4 / 8** | 1.020 |
| 2 × 4 | hashIndex | | | 8 / 8 | 0.022 |
| 4 × 4 | `% n` | 0.253 / 0.251 / 0.247 / 0.250 | 0.249 | **4 / 16** | 3.040 |
| 4 × 4 | hashIndex | 0.247 / 0.250 / 0.251 / 0.251 | 0.249 | 16 / 16 | 0.033 |

- **The defect is the JOINT, not the marginal or the region-to-region correlation.** Region states differ per region,
  so neighbours are independent under either form.
- **Why.** The two keys differ only in a constant tail (`holder` / `info`). FNV-1a's low k bits depend only on the
  characters' low k bits, so `hash % 2^k` of the two keys differ by a constant. With an even count of each, half the
  holder × information pairs can never be dealt.
- With rng state 0 (no `getState`), `% n` strictly alternates between grid neighbours: P(same) 0.000 at n = 2 and 4.
  hashIndex gives 0.475, on 25 keys only.
- ⚠ **`meta`'s own counts are 2 holders × 3 infos, the odd case.** In the committed preset `% n` was not visibly worse.
  The fix re-deals it anyway (the maintainer's ruling named that cost).

**The cell** (key `<region>:<concept>`, over free counts 8–80 and 5 concepts):

| form | position deciles | neighbour corr(position) | even free count: P(neighbour same index parity) |
|---|---|---|---|
| `% count` | 0.075–0.116 | −0.004 | **0.000** |
| hashIndex | 0.056–0.166 | 0.028 | 0.490 |

- `% count` is uniform in position, but its index **parity** strictly alternates between grid-neighbour region ids at
  every even free count. It is the same low-bit mechanism: a one-digit step in the id flips the key's parity.
- hashIndex looks lumpier per decile only because it keys 125 fixed fractions across every free count (one fraction
  per key, scaled). That is a small sample, not a defect.

## What changed (7 files: 6 at `ae9086f1a1`, plus `mazeTileKinds.test.js` at `3a4544cb2e`)

| file | change |
|---|---|
| `frontend/modules/mazeRoom/mazeThings.js` | `regionThings`' `pick` → `hashIndex(\`${rngState}:${regionId}:${what}\`, list.length)`. `placeThings`' cell → `hashIndex(\`${regionId}:${concept}\`, free.length)`. The header's ⛔ NO RNG DRAW paragraph and `placeThings`' doc say why. No new formula and no new literal. |
| `frontend/modules/mazeRoom/mazeThings.test.js` | 2 rows' expected index (Q1, Q3, quoted below) and 4 new pins. |
| `docs/json/developer/procgen/maze.md` | Two sentences (*What a region holds*, *The cell is chosen…*): the hashIndex form and the reason. |
| `docs/json/developer/procgen/README.md`, `frontend/modules/procgenDocs/generated/docsIndex.js` | Regenerated (`generate-procgen-reference.mjs`; `--check` rc 0). |
| `frontend/modules/mazeRoom/mazeTileKinds.test.js` | Its `freeCells` helper also excludes things' cells (Q4 a; see § *The JSUT red*). |
| `frontend/presets/meta_trial/AP_1/AP_1_rules.json` | Re-recorded: `make-seedling-spiral-room-preset.mjs --state=meta-trial`, about 1 s. |

`mazeThings.js` is not in the maze engine closure: engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files, unchanged;
closure ∩ diff = ∅.

## `meta_trial`: the delta (the only preset that moves)

No other committed preset carries `things` (`grep -arl '"things"' frontend/presets`). All 12 producer states are
`--check` rc 0 after the re-record.

Against the control (KPICK-1's preset), **12 leaves move, all under `playable_payload.things[0]` of the two maze
regions**. Logic, regions, the embedded sphere log and every `longestShortestPath` are byte-equal.

| region | before | after |
|---|---|---|
| region_2_3 | Narrator + *On rooms* @ (1,2) | Narrator + ***On checks*** @ **(0,2)** |
| region_1_3 | Narrator + *On checks* @ (1,5) | ***Placeholder*** + *On checks* @ **(4,1)** |
| region_2_2 (text adventure) | — | untouched (`roomThings`, a different file) |

- With the holder/info fix alone (before Q2), region_1_3's cell already moved, from (1,5) to (7,3), because the cell key
  holds the concept. Q2 then moved region_2_3 (1,2) → (0,2) and region_1_3 → (4,1).
- Both maze rooms now carry the same information (*On checks*). That is chance (1/3), not a defect.

## Tests and pins

**Changed (2), the expected index only:**
- `mazeThings.test.js:139` (Q1)
  - before: `.toBe(holders[hash32('123:region_2_3:holder') % holders.length]);`
  - after: `.toBe(holders[hashIndex('123:region_2_3:holder', holders.length)]);`
  - The determinism half above it is unchanged. `% 2` = 0, hashIndex = 1.
- `mazeThings.test.js:171/177` (Q3)
  - title before: `'a position-less thing takes the free cell hash32("<region>:<concept>") mod count; a placed one keeps a free cell'`
  - title after: `'a position-less thing takes the free cell hashIndex("<region>:<concept>", count); a placed one keeps a free cell'`
  - before: `expect({ x: placed.x, y: placed.y }).toEqual(free[hash32('region_1_1:x:object/a') % free.length]);`
  - after: `expect({ x: placed.x, y: placed.y }).toEqual(free[hashIndex('region_1_1:x:object/a', free.length)]);`
  - The key-order, kept-cell and walled-cell halves are unchanged. The two forms answered (1,5) and (4,4).

**New, `⛓ TPICK-1` describe:**
- The holder and information take `hashIndex(…)`, on keys whose `% 2` and hashIndex answers differ
  (`123:region_2_3:holder|info`); deterministic.
- 2 holders × 2 infos over 400 regions: all 4 pairs are dealt, each within 0.07 of a quarter. ⚖ Measured: hashIndex
  max|dev| 0.005, `% n` 0.258 with only 2 pairs; sd 0.022.
- The cell: `placeThings` takes `free[hashIndex(…)]` on a key whose `% count` answer differs; deterministic.
- Even free count (an open 8 × 8, 64 cells), 25 region ids × 5 concepts: P(grid neighbour same cell parity) within
  0.15 of 0.5. ⚖ Measured: hashIndex 100/200, `% count` 0/200; sd 0.035.

**Mutants, all red:**

| mutant | red rows |
|---|---|
| cell → `hash32 % free.length` | 3: row 171, the cell pin, the parity row |
| pick → `hash32 % list.length` | 3: row 134, the pick pin, the 2 × 2 joint row |

## Gates

**Phase B, local, at `ae9086f1a1` (pre-merge), all green:**
- **Static:**
  - 0 gitlinks.
  - engineMd5 unchanged; closure ∩ diff = ∅.
  - All 12 producer `--check` rc 0.
  - `ci-producer-checks`: 100 run, 0 red, 1 standing skip (`plan-seedling-r7-ends-meet`, wasm), 4 m 52 s wall.
  - `check-sidecar-fields`, `generate-procgen-reference --check`, `check-procgen-docs`, `check-maze-lab`: rc 0.
- **Bounded vitest** (⚖ 52): 28 files, **1037 / 1037**.
  - Files: `mazeThings`, `mazeCompositeArt`, `mazeConceptArt`, `mazeConvertedLoad`, `mazeMetaArt`, `mazeRoomLibrary`,
    `mazeThingOverlay`, `mazeTileNeeds`, `mazeTilePass`, `mazeTileKindRotate`, `mazeTileKindsGen`, `metaTrialWorld`,
    `contentPicker`, `presetDefs`, `procgenDocs/*`, `sidecarFieldsRegistry`, `wordsStack`, `presetIndexGuard`,
    `textAdventureContent`, `regionContent`, `tileKindsDemoWorld`.
  - Slow tier: `scatteredBiomeWorld` 8/8, the one slow file that reads `meta_trial`.
  - Derived-roster sweep: `gateRoster` and `rosterCategories`, 60/60.
- **Browser**, own server :8137 (its cwd checked to be this worktree). Each row solo, PASSED:
  - `maze-thing-shows-text` 2.0 s
  - `meta-trial-plays` 3.2 s
  - `meta-trial-maze-tile-art` 0.7 s
  - `meta-trial-composite-map-art` 0.9 s
  - `feature-check-content-theme-maze-look` 2.1 s
- **Spoiler** `meta_trial` seed 1: PASSED, 4/4 events from the embedded `#sphere_log`, 0 errors. `sourceName:
  ./presets/meta_trial/AP_1/AP_1_rules.json (source: urlOverride)`.
- **train_only: not owed.** No `*.train.test.js` import closure (53 files) holds `mazeThings.js`, and none reads
  `meta_trial`.

**Again at the merged tip `4b150630b3`:**
- 12/12 `--check` rc 0; static gates rc 0; engineMd5 unchanged; closure ∩ diff = ∅; 0 gitlinks.
- Bounded vitest: 30 files, 1097/1097; slow `scatteredBiomeWorld` 8/8.
- Main brought `messageHandler.js`, which loads the preset in the app, so the 5 rows and the spoiler were re-run. All
  PASSED: 2.0 / 3.3 / 0.7 / 1.0 / 2.1 s. Spoiler: 4/4 events, `sourceName …meta_trial… (urlOverride)`.
- ⚠ **Gate miss:** my grep had listed `mazeTileKinds.test.js` as a `meta_trial` reader, but I left it out of the
  bounded run. CI caught it (below).

**After the Q4 fix (`3a4544cb2e`):** every one of the 18 files the grep lists as a `meta_trial` / `mazeThings` reader,
plus `lintGateLabels`, `mazeThingOverlay`, `procgenDocs/*`, `gateRoster` and `rosterCategories`: 30 files, 915/915.

## CI

At `4b150630b3` (every run at `4b150630b3487e4e3d92ffb491c61516615b3d78`):

| run | id | result |
|---|---|---|
| unittests (push) | 47002825873 | success |
| JavaScript Unit Tests (push) | 47002825851 | **failure: 32053 passed, 2 failed** (shard 2/3); slow battery 471/471. The two reds are below. |
| TT, Test ALTTP Spoiler & Frontend Regression (dispatch) | 47002911232 | success, every job. HEADROOM OK on every batch: seedling-wasm 338.2 s of 600 (56%), seedling-js 330.9 s (55%), playback-bot 236.5 s (39%), seedling-js-solver 224.2 s (37%), fast 211.5 / 222.0 s (35–37%), apworld 174.4 s (29%), incremental 129.8 / 131.4 s (22%) |
| ×8 `maze-thing-shows-text` (`test-substrates-repeat.yml`) | 47002914695 | **Rate: 8/8 passed** (from the job log) |
| `feature-checks` manual batch (`test-substrates-manual.yml`) | 47002918016 | success, 14/14 rows; `feature-check-content-theme-maze-look` PASSED 1.2 s |
| Seedling survey `route=both shards=12` (default bound, through 4.2) | 47002921277 | success: full 42/42 SOLVED, route-only 29/29 SOLVED, boot checks 13/13. **0 movers per step** on both routes against main's `47003068159` (at `6d23624092`, the same inputs). Fields compared: verdict, ticks, agreesWithKnown, refusal, replans, passes, goals, all present on every row. Both sides have the same step keys. |
| Seedling wasm submodule (push) | 47002825916 | success |

- Train 283's own survey (`46986910405`) ran the full route only, through `end`, so it is not comparable. The matched
  main baseline `47003068159` was dispatched at `6d23624092`.
- `train_only`: not owed (§ Gates).
- Survey artifacts are in `~/.cache/thingpick-ci/survey/`.

At the final tip `3a4544cb2e` (only `*.test.js` moved, so per the planner's condition only ut and JSUT):

| run | id | result |
|---|---|---|
| unittests (push) | 47006868319 | success |
| JavaScript Unit Tests (push) | 47006868341 | success. `ci-vitest-summary`: suite **32055 passed / 0 skipped / 0 failed**; slow battery 471/471 |

## The JSUT red at `4b150630b3`

1. **Mine: `lintGateLabels` › "every finding on the tree today is one the allowlist already knows".** My new joint row's
   name typed its counts ("with 2 holders × 2 informations, every pair is dealt, each near a quarter…"), which the lint
   flags as [name-over-a-roster]. The name now interpolates `HOLDERS.length × INFOS.length` and the target
   `1 / (H × I)`. Nothing was allowlisted.
2. **An existing row: `mazeTileKinds.test.js` › "4. the round trip › open carries the placed kinds into the lab's
   library entry; an unedited save writes them back unchanged".**
   - The row places a tile kind on the first "free" cell of `meta_trial`'s first maze region with things (region_2_3).
     It finds that cell with the test's own helper `freeCells(world)`, documented "floor, and named by nothing else".
   - The helper reads `deserializeMazeWorld(fresh())`, which drops `things`. So it never excluded a thing's cell.
   - Q2 moved the Narrator to (0,2), the first such cell. `mazeRegionRoundTrip.save` then refused, rightly: *"places the
     tile kind … on (0,2), where the region's thing "Narrator" stands"*.
   - **A latent test-helper defect that the cell move exposed.** The row passed before only because the thing stood at
     (1,2). The production refusal is correct.
   - Fix (⚖ Q4 a): the helper adds the things' cells (the world's and the payload's) to `busy`. The row's assertions
     are unchanged.
   - Gate miss, recorded above: the file was on my reader list, but it was not in my bounded run.

## The shots (`content-sets-thingpick-shots/`)

`maze-region_2_3-{before,after}-1x.png` and `maze-region_1_3-{before,after}-1x.png`: each room at 1× (40 px tiles),
drawn by the panel's own `drawWorld` + `drawMazeThings` with fog off (the composite map's call), with the
`mazeThingLines` text below. They are drawn from the committed preset, with the control swapped in for "before" and
restored (md5 checked). The script is `~/.cache/thingpick/shots2.mjs`, not committed.

## What the brief got wrong

- **§ Gates, "Shots: the lab at 1×".** The maze lab (`lab.html`, `mazeLab*.js`) does not draw things at all; only
  `mazeThingOverlay.js` does, from the panel and the composite map. A lab shot of `region_1_3` showed no thing, so the
  shots are drawn through the overlay instead (above).
- **§ Gates, "each moved preset's playback-bot row".** `meta_trial` has none. The planner ruled that
  `maze-thing-shows-text` ×8 stands in for it.
- **§ In scope 1, "measurably worse".** True only for the JOINT holder × info deal at even counts, and for the cell's
  parity. Not for the marginal, nor for region-to-region correlation, and not visibly in `meta_trial` (2 × 3).
- **Two existing rows pinned the formula** (134, 171). They were changed under rulings Q1 and Q3, as quoted.
- **A third existing row had a latent helper defect** (`mazeTileKinds.test.js`'s `freeCells` ignored things). The fix
  is the helper, under Q4 (a).

## Next slice's line (not touched)

The text adventure's `roomThings` and `roomPlace` (`text-adventure.md` lines 100 and 108) pick by `hash32(…) mod n`
with the same key shape, so they have the same even × even joint gap.
