# AN-PROGRESS-1 — the Loops panel's "Progress:" reads both numbers as time (as-built)

Branch `an-progress1`, tip `27b7c19545` (base `origin/main` `c249769e6d`; AN-UNITS-1 `6285b50e0e` measured as ancestor).
Session: Opus implementation slice; planners concept-library-content-planning-11 → -12.

## Rulings
- ⚖ Robert 2026-12-07, uuid 89df5ad6 — "Both as time (Recommended)": the queue row's "Progress:" prints both numbers as
  time in every case; Last Tide "30 min of 1 h"; the hour cases "1 of 2 h" → "1 h of 2 h".
- ⚖ Robert 2026-12-08, uuid d580121c — "Same as the queue line (Recommended)": the current-action label's "Progress:"
  (`loopRenderer.js`, hardcoded "mana") uses the same printer in the same slice; mana worlds byte-unchanged.

## What was built
- `resourceChannels/poolName.js` `queueProgressText(soFar, cost, pool = poolOfWorld())` → `"Progress: <done> of <total>"`.
  total = `poolAmount(parseFloat(cost.toFixed(1)))` (unchanged); done = `Math.floor(soFar)` (the floor stays at whole-unit
  resolution) printed through the SAME `poolAmount` when `pool.unit` is set, else the bare count. The time formatting
  arrives through the pool hook's `amount` (AN-UNITS-1), so `loops`/`resourceChannels` never import `actionNodes`.
- `loops/loopUI.js` queue row (`.action-progress-value`) and `loops/loopRenderer.js` current-action label (`.mana-cost`)
  both call it; spans, classes and the "Action i of n" prefixes are unchanged.
- Results: half-hour world (regions-toy) "Progress: 30 min of 1 h"; hour worlds "Progress: 1 h of 2 h"; mana worlds
  (example-village, omsi-first-town; DEFAULT_POOL for every non-ActionNodes world — ActionNodes is the only substrate
  implementing `loopSupport.pool`) "Progress: 1 of 2 mana", byte-unchanged. A unit-without-clock world (none committed)
  would read "1 h of 2 h".

## Brief overturned
- **§Phase A "move ONLY those pinned strings / re-record units-before.strings.json":** no pinned string moved.
  The fixture's `queue.N` rows hold only the "of N" half of the line (the collector mirrors `of ${poolAmount(...)}`), and
  no test, fixture or in-app row read `.action-progress-value`. The fixture is byte-untouched and keeps its "before"
  meaning.
- The brief knew one "Progress:" line; there were two. The second (loopRenderer, hardcoded "mana") read
  "Progress: 1 of 2 mana" in timed worlds; it was asked as Q1 and ruled in (d580121c).

## Pins and mutations
- `actionNodes/actionProgressLine.test.js` RENDERS both real call sites (`LoopUI._createActionItem`,
  `LoopRenderer.updateCurrentActionDisplay`) with a stub document/container, the ActionNodes entry on the real
  `substrateRegistry`, and the world loaded into the runtime, so the default `poolOfWorld()` resolves as in the app.
- `actionUnits.test.js` block (4) — the printer on the real pool hook of regions-toy / noon-bell / example-village (the
  mana world compared against the old expression); `poolName.test.js` — unit / no-unit / throwing hook.
- Reds (each mutation alone, restored after):
  - M1 drop the unit gate → "Progress: 1 mana of 2 mana" (2 red).
  - M2 done back to bare → "Progress: 1 of 1 h", "Progress: 1 of 2 h" (4 red).
  - M3 format before flooring → 1.9 of 2 prints "57 min", 1.5 of 2 "1 h 30 min" (2 red).
  - R1 revert the queue row line alone → "Progress: 1 of 1 h", "Progress: 3 of 2 h" (2 red; mana row green).
  - R2 revert the label line alone → "Progress: 1 of 2 mana", "Progress: 3 of 4 mana" in the half-hour world (2 red).

## OPEN finding — percent round trip floors a whole unit down (pre-existing, not fixed; queued by planning-12 for Robert)
Both lines rebuild the amount done from a percentage, `(progress / 100) * cost`. At 1 unit of a 3-unit action that is
`0.9999999999999998`, which floors to 0: "Progress: 0 h of 1 h 30 min" (before this slice: "0 of 1.5 h"). It changes
what players see, so it is left for a later slice (an epsilon on the floor, or rounding to the pool's resolution). The
pins use pairs that come through the percent round trip exactly.

## Gates
- Bounded vitest: actionUnits, actionProgressLine, resourceChannels/ (4 files), loops loopUI.rulesPending,
  awkwardRegionNames, hardResetPath → 9 files, 85/85.
- Engine closure md5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files); diff ∩ closure = ∅.
- `action-nodes-compile --check`: 6/6 presets byte-identical.
- CI at `27b7c19545`:
  - ut 47958538331 (push): success. Its "Python tests needed?" gate skipped the matrix on a JS-only diff.
  - JSUT 47958538362 (push): success, 1647/33406. Base c249769e6d run 47940826708: 1646/33397. Per-file delta:
    +actionProgressLine 3 (new), actionUnits 14→17, poolName 3→6, nothing else.
  - TT test-templates 47964355863 (dispatch at the tip): success, all 12 jobs. HEADROOM OK on every batch:
    - playback-bot 167.5/600 s (28%), seedling-js 352.4 (59%), apworld 138.5 (23%), seedling-js-solver 184.4 (31%);
    - incremental 115.3 (19%), seedling-wasm 331.0 (55%), fast 162.9 (27%);
    - bundled: incremental 118.2 (20%), fast 165.1 (28%).
  - Train tier 47958566957 (dispatch `train_only`; the slice touches no train-tier subject): still running at writing.
    Its verdict went to the planner.

## Next
- The OPEN finding above (an epsilon on the floor) is queued by planning-12 for Robert.
