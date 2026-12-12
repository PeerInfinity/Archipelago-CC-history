# AN-FRACPROGRESS-1 — the Loops Progress line counts below a whole unit (as built)

Branch `an-fracprogress1` (fork), tip `ddac315546` = `fd0369504b` (the slice) + merge of origin/main `17c9a97a18` +
`ddac315546` (docs index regenerated after the merge). Planner: concept-library-content-planning-13.

## Rulings (the maintainer, 2026-12-09, relayed and verified by the planner)

- 42d33f9f "Fractional Progress (Recommended)": the slice started as a per-world switch, default OFF.
- c3248b4f: step "Every minute (Recommended)"; zero "'0 min' on all clock worlds (Recommended)".
- 3789f8f2 "Every Loops world, no switch (Recommended)": the switch was DROPPED (no graph field, schema or validator
  edit; the Phase A draft of `pool.progress` / `progressStep` was reverted before commit).
- 04af013f "Hold under, then show total (Recommended)": the clamp for costs between tenths (below).

## What it does

`frontend/modules/resourceChannels/poolName.js` `queueProgressText(soFar, cost, pool)` (both callers, loopUI's queue
row and loopRenderer's current-action label, unchanged):

- done = floor((soFar + DONE_EPSILON) × steps) / steps. steps = `pool.progressSteps`, else `PROGRESS_STEPS_PER_UNIT`
  = 10 (a tenth: every unit-less pool, the default "Mana" pool of every non-AN substrate included).
- A bare count prints to the step's decimals, a whole number bare ("1", never "1.0").
- `pool.progressZero` prints for nothing done.
- The END (soFar within DONE_EPSILON of cost) prints the total itself; before it, done is held at least one step
  under the printed (toFixed(1)) total.

`actionModel.js` `progressStepsOf(model)` = `clock.minutesPerUnit` when the world has a clock AND a pool unit, else
null; `progressZeroOf(model)` = "0 min" for the same worlds. The runtime exposes both; the AN `loopSupport.pool()` hook
adds `progressSteps` / `progressZero` only in clocked worlds. Nothing in a graph or preset carries it.

Examples (all pinned): "Progress: 1.4 of 3 mana"; "Progress: 24 min of 1 h"; "Progress: 0 min of 1 h"; last tick
"59 min of 1 h" / "29 min of 30 min" / "2.9 of 3 mana"; residue of 1 of 3 → "1 of 3 mana" / "1 h of 3 h".

## Phase 0 findings that overturned the brief

- The brief named `loopUI.js` as the caller; `loops/loopRenderer.js` is the second (no change needed in either).
- OFF printed "Progress: 0 h of 30 min" for the whole of a 1-unit action in 30-min worlds (0 always "0 h"). The maintainer
  ruled "0 min" (c3248b4f); only the progress line moved, every other zero amount keeps formatPoolTime's "0 h".
- Before the switch was dropped: the six clocked mystery worlds were the useful candidates (their line was inert,
  "0 h of 1 h" until done); the two mana worlds were not.

## Defect found by measurement (before Phase B)

Stored costs are whole tenths (pinned: every committed preset's loop_costs and every AN graph node time), but the
cost both lines print is `_estimateActionCost`, which applies the region-XP discount (`proposedLinearFinalCost` =
base / reduction(level)) wherever xpEffect is "cost" — the default for every non-AN world, and the two AN mana worlds.
10 at L1 = 9.524 (total prints "9.5"): the plain floor showed "9.5 of 9.5" for the last ~0.25 % BEFORE the end. 3 at
L1 = 2.857 (total "2.9"): the plain floor could never reach the total ("2.8 of 2.9" at the end). The maintainer's 04af013f
clamp fixes both; also applied at minute steps (fixture costs 1.04 h / 0.96 h; no committed clocked world discounts —
their xpEffect is "none").

## Files

Code: `resourceChannels/poolName.js`; `actionNodes/{actionModel,actionNodesRuntime,actionNodesLibrary}.js`.
Tests: new `actionNodes/actionFractionProgress.test.js` (29 rows: every committed world against a restated rule;
forms; residue; last tick; "0 min"; XP costs (a)/(b) and clocked fixtures; a 77,000-point sweep of bases 3–100 at XP
levels 0–10 that the done text equals the total text only at the end; stored costs whole tenths). Moved (licensed
line text): `poolName.test.js`, `actionProgressLine.test.js`, `actionUnits.test.js`. Docs: `action-nodes.md` (one
bullet); generated `procgen/README.md` + `procgenDocs/generated/docsIndex.js`.

No in-app test row, tutorial, fixture JSON or non-AN vitest reads the line's text (searched "Progress: <digit>",
`mana-cost`, `action-progress-value`, `current-action-label`), so no TT row's expected text moved and no ×8 is owed.
Presets: none move (`action-nodes-compile --check` 8/8 byte-identical).

## Mutations (each red, each reverted)

M1 steps = 1; M2 hook drops progressSteps; M3 tenths → hundredths; M4 round instead of floor; M5 epsilon lift dropped;
M6 "1.0" for a whole; M7 "0 min" dropped; M8 clamp dropped (4 rows red: (b), both clocked fixtures, the sweep); M9 the
end no longer prints the total (every committed-world row red).

## Gates (local, at the tip)

- Closure ∩ diff = ∅: base engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files); after merging origin/main
  ac17c23e766218eb7018ae421cf36a11 (43 files), 0 hits.
- action-nodes-compile --check 8/8; check-sidecar-fields ALL PASS; ci-producer-checks 100 run / 0 red / 1 skipped;
  generate-procgen-reference --check all PASS; merge-tree vs origin/main clean.
- Bounded vitest: resourceChannels/ + actionNodes/ + loops/ + procgenDocs/ + quickLaunch/ + ciDocsOnly: 86 files,
  2102 passed; actionNodes slow tier 3 files, 26 passed. No local browser run.

## CI at `ddac315546`

- ut (`unittests`) 48395787106: success. type check, Analyze modified files: success.
- JSUT 48395787268: success. Suite 1682 files / 33971 passed, 0 failed; slow 56/526. Base origin/main 17c9a97a18
  (run 48373828695): 1681 / 33942. Delta +1 file / +29 tests = the new `actionFractionProgress.test.js` (29 rows);
  the three moved files keep their counts.
- TT (test-templates.yml, dispatched) 48395848414: every job success: fast, fast bundled, incremental,
  incremental bundled, playback-bot, apworld, seedling-js, -js-solver, -lab, -wasm, multiclient, ALTTP.
  `compare-runs.js` vs the main run at the base (48394167420) for the Loops batches: fast 117/117 → 117/117,
  incremental 41/41 → 41/41, playback-bot 39/39 → 39/39, "No differences in status, roster, or duration".
  Loops rows at the tip, all passed: ActionNodes 20, Mystery Bridge 4, Maze (consumables 3, tile art 3, room panel 1,
  things 1, block modes 2, Seedling art 1) in fast; Omsi substrate 22, JtA substrate 15, Mana depletion flag 4 in
  incremental; Playback Bot 24, Lab sets: maze 6 in playback-bot.
  HEADROOM: fast 149.3 s of 600 (25 %), incremental 115.1 s (19 %), playback-bot 179.9 s (30 %), all OK.
- Manual batches (test-substrates-manual.yml) at the tip: bot-walks 48395855068, tutorials-procgen-loops
  48395860700, noiz2sa 48395866210: all success.
- No ×8 repeat: no row's expected text changed.
