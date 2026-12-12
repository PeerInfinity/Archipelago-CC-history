# AN-PROGRESS-2 — the Loops "Progress:" amount done is not floored one step short (as-built)

Slice of the ActionNodes arc. Session `actionnodes-progress2` (Opus), planner `concept-library-content-planning-12`.
Ruling: the maintainer 2026-12-08 via user-decisions-liaison-11 (uuid ebd669c7-47ba-4478-8c5a-dd7592353825), **"Yes, small
slice (Recommended)"**: the line reads "30 min of 1 h 30 min" / "1 of 3 mana"; only lines hit by the rounding change move.

- Base: `origin/main` 422a11f1ce. AN-PROGRESS-1 (27b7c19545) is an ancestor (`git merge-base --is-ancestor` → exit 0).
- Branch `an-progress2`, tip **1ba6c4af0b** (one commit, 3 files, +79/−3).

## 1. Where the amount done is built (Phase 0)

- Queue row: `frontend/modules/loops/loopUI.js:2266-2268`, `manaCostSoFar = action.completed ? actionCost : (action.progress / 100) * actionCost` → `:2306 queueProgressText(manaCostSoFar, actionCost)`.
- Current-action label: `frontend/modules/loops/loopRenderer.js:286`, `manaCostSoFar = (action.progress / 100) * actionCost` → `:294`.
- Both floor in one place: `frontend/modules/resourceChannels/poolName.js` `queueProgressText`, `Math.floor(soFar)`.

The inputs that go wrong: the app's percent for 1 of 3 is `(1/3)*100 = 33.33333333333333`, which comes back as
`0.9999999999999998`. 2 of 3 gives `66.66666666666666`, which comes back as `1.9999999999999996`. (A literal
`((100/3)/100)*3` gives exactly 1. The percent built from `1/3` does not.)

## 2. The fix

`queueProgressText` now floors `soFar + DONE_EPSILON`, where `DONE_EPSILON = 1e-9` and is exported from poolName.js. It
is the same value as loopState's `PROGRESS_EPSILON`. poolName does not import loopState.

Why an epsilon and not rounding to the pool's resolution: the pool's resolution is one whole unit, which is the floor's
own grid, so rounding to it would print 0.5 as 1. The epsilon only lifts a value that is within 1e-9 below a whole
number. The float residue is about 2e-16 × cost. A step that is really part done (0.5, 0.999) still floors down.

## 3. The cases this fixes (by world and step; the same on both lines)

| World | Step | Before | After |
|---|---|---|---|
| regions-toy fixture (30-min units) | 1 of 3 | Progress: 0 h of 1 h 30 min | Progress: 30 min of 1 h 30 min |
| regions-toy fixture | 2 of 3 | Progress: 30 min of 1 h 30 min | Progress: 1 h of 1 h 30 min |
| Noon Bell (hour units) | 1 of 3 | Progress: 0 h of 3 h | Progress: 1 h of 3 h |
| Noon Bell | 2 of 3 | Progress: 1 h of 3 h | Progress: 2 h of 3 h |
| example-village (mana) | 1 of 3 | Progress: 0 of 3 mana | Progress: 1 of 3 mana |
| example-village | 2 of 3 | Progress: 1 of 3 mana | Progress: 2 of 3 mana |

The probe also found that 1 of 6 in regions-toy printed "0 h of 3 h". It falls in the same class, any k/n whose percent
round trip lands just under a whole step. The new code fixes it too, but no row pins it.

Still floored down, unchanged: 0.5 of 3, 0.999 of 3, 1.5 of 3 (regions-toy, "30 min of 1 h 30 min"), and 2.99 of 3.25
("2 of 3.3 mana").

## 4. Pins

- `frontend/modules/actionNodes/actionProgressLine.test.js`: the header comment was rewritten. The old one said "1 of 3
  … floors to 0 … before this slice and after", which is now false. There is a new describe, AN-PROGRESS-2, rendered
  through the real `_createActionItem` and `updateCurrentActionDisplay`. Its first row asserts that the inputs really
  land under the step (`roundTrip(1,3) === 0.9999999999999998`, `roundTrip(2,3) === 1.9999999999999996`), so no row can
  pass under the bare floor by accident. Then come the six fixed cases above and the part-done rows.
- `frontend/modules/resourceChannels/poolName.test.js`: unit rows. `0.9999999999999998/3` prints "1 of 3 mana" and
  "30 min of 1 h 30 min". `0.999/3` prints "0 of 3 mana". `0.5/3` prints "0 h of 1 h 30 min".
- No existing pin changed (AN-PROGRESS-1's rows, actionUnits §(4) and poolName's old rows). Each of their inputs is
  exact or clearly fractional.

Bounded vitest (actionProgressLine, poolName, actionUnits): 3 files, 31/31 pass.

**Mutation (the bare `Math.floor(soFar)` put back): 4 failed / 27 passed.** The 4 that failed are exactly the
fixed-case tests. The part-done row and every old pin stayed green. Expected → received:
regions-toy 1/3 "30 min of 1 h 30 min" → "0 h of 1 h 30 min", 2/3 "1 h of 1 h 30 min" → "30 min of 1 h 30 min";
Noon Bell 1/3 "1 h of 3 h" → "0 h of 3 h", 2/3 "2 h of 3 h" → "1 h of 3 h"; example-village 1/3 "1 of 3 mana" →
"0 of 3 mana", 2/3 "2 of 3 mana" → "1 of 3 mana"; poolName unit row 'Progress: 1 of 3 mana' → 'Progress: 0 of 3 mana'.

## 5. Gates

- Engine closure (in the worktree): md5 `8626ed2f79ca3dd501c2df8e0777e469` over 42 files. Closure ∩ diff = ∅.
- `action-nodes-compile --check`: all 6 committed presets are byte-identical, rc 0.
- `git merge-tree --write-tree --name-only origin/main 1ba6c4af0b`: clean (tree f1b53393d0).
- Against `origin/an-regions2` (c4327f5caa, train 339): CONFLICT in `docs/json/developer/procgen/README.md` and
  `frontend/modules/procgenDocs/generated/docsIndex.js`. **The same two conflicts appear for an-regions2 against
  origin/main alone** (merge-tree an-regions2 vs 422a11f1ce, rc 1, the same files). They come from an-regions2's base,
  not from this slice. None of this slice's 3 files is touched by an-regions2. It does touch `actionUnits.test.js`,
  which this slice does not edit.
- CI at the exact tip 1ba6c4af0b (every run's headSha is 1ba6c4af0b):
  - ut: `unittests` 48117831421, success.
  - JSUT: `JavaScript Unit Tests` 48117831763, success (every job).
  - TT: `Test ALTTP Spoiler & Frontend Regression` 48117870397 (dispatched), success, all 13 jobs. HEADROOM OK on every
    batch: fast 26% and 28% (bundled), incremental 20% and 19%, seedling-js 47%, seedling-js-solver 30%,
    seedling-wasm 55%, seedling-lab 14%, playback-bot 35%, apworld 29%.
  - Per-file JSUT delta. The base is 48092083931, the train-337 push at the base SHA 422a11f1ce. The main push run
    48108263841 at that SHA skipped its suite as "already green", so it carries no per-file lines. Leaving out the
    train tier (`*.train.test.js`: it ran on the base's js-land push and does not run on a slice push), both runs list
    1714 files and 0 failures. The only line that differs is `actionProgressLine.test.js` (3 → 8 tests).
    `poolName.test.js` stays at 6 tests, because its new rows are assertions inside an existing test.

## 6. Next

Nothing is queued from this slice. When AN-REGIONS-2 (train 339) lands, its Progress lines go through the same
`queueProgressText` and get the fix with no further change.
