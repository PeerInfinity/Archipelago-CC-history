# Content sets HAZ-1: moving hazard kinds in a content pack, placed only where harmless

Branch `haz1` on the fork, worktree `Archipelago-CC-wt-haz1`, based on `origin/main` `f0a80964d8` (train 310, after
C0). Planner: concept-library-content-planning-10. Session: content-sets-haz1.

⚖ the maintainer, 2026-12-05T22:51:02Z (uuid f4faf8d0, via user-decisions-liaison-10):
- Q1 *"Hazard kinds in a pack (Recommended)"*: a new `hazards` pack declares the hazard kinds; a world gets hazards
  only by naming that pack; the default maze pack does not carry it; no existing world or preset changes.
- Q2 *"I don't want to add code for backwards compatibility."* That is HAZ-2's concern; HAZ-1 adds no shim.
- Q3 *"Only harmless placements (Recommended)"*: a hazard set is kept only if, with waiting allowed, every entrance,
  exit and item in the room stays reachable exactly as without it.

Planner rulings on Phase 0: **(A)** the count rides in regionParams as `hazards`, the tileKinds idiom. **(B)** the
law is an optional `accept` test in shared `generateHazards`, one loop and not a copy. **(C)** `hazard` joins
`STRUCTURE_KINDS` and `PACK_CONCEPT_KINDS` in `packConcepts.js`. **Concepts (a)**: each concept presents its
structure entry. **Priced skip**: `worldIsPriced` (an item action, a block or a button), stricter than the brief's
`action_lib`. **Tile kinds × hazards (ii)**: built in this slice.

## Commits

| # | SHA | What |
|---|---|---|
| shared | `5adab7e263` | `hazardPathGen.generateHazards`: an optional `opts.accept(hazard, placed)`. Pushed to shared `main` (shared has no workflows); `merge-base --is-ancestor 5adab7e origin/main` = yes |
| 1/3 | `ec5c3afcb7` | The outer gitlink, `shared` 25e7034 → 5adab7e, in its own commit. It comes FIRST, so the code commit after it tests green |
| 2/3 | `6bdf175227` | The kind, the pack, the law, the plan, the tile-kind check, and the tests |
| 3/3 | `44937556d4` | Docs (`maze.md` § Content modules, `concepts.md`, `frontend/packs/README.md`, the packStructure/packConcepts READMEs) and the regenerated reference (`registry.js`, `substrate-registry.md`, `docsIndex.js`, `procgen/README.md`) |
| — | (history) | This report (`CC/docs/cloud-reports/content-sets-haz1.md`) |

## 1. What was built

- **The kind** (`packStructure.js`). `hazard` has the fields `kind`, `src`, `shape` (`HAZARD_SHAPES`: `linear` or
  `loop`), `lengths` (a non-empty list of distinct lengths that shape takes) and `generate` (a boolean). There is no
  cycle field: the cycle follows from shape and length (`computeCycleLength`). Every refusal names the pack, the key
  and the field. `generatedHazardShapes(structure)` lists the `{shape, length}` pairs of the `generate: true` entries.
  `packConcepts.js` adds the two one-line kind entries (C). It is its own kind and not a terrain pass (design-11): a
  terrain is static and `step` reads it, while a hazard moves and `step` never reads it.
- **⚠ The closure-safe copy** (planner item 5). `HAZARD_LENGTHS` is written in `packStructure.js`:
  `{ linear: [2, 3, 5], loop: [4, 8] }`. It is NOT imported from `hazardPathGen`, because `hazardPathGen` imports
  `shared/procgen/mazeAlgorithms/gridTiles.js`, which is in the engine closure. The import put that file into
  `mazeTileArt`'s import closure, and `mazeTileArt.test.js` "neither this module nor anything it imports is in the
  closure `engineMd5` hashes" went red (my own run found it). The pin is `packStructure.test.js` "the shapes and their
  lengths are hazardPathGen's own lists": `HAZARD_SHAPES` equals `[HAZARD_SHAPE_LINEAR, HAZARD_SHAPE_LOOP]`,
  `HAZARD_LENGTHS` equals `{linear: LINEAR_LENGTHS, loop: LOOP_LENGTHS}`, and `computeCycleLength` accepts every pair.
- **The pack** `frontend/packs/hazards/`. It has a structure layer with `hazards:hazard/linear` (lengths 2, 3, 5)
  and `hazards:hazard/loop` (4, 8), both `generate: true`, and a concepts layer with two rows of kind `hazard`, each
  presenting its own entry. It has no art layer; drawing stays on `hazardRender`'s overlay. Licence MIT; provenance
  is a `model` source, `claude-opus-5-5`, with no approval recorded. It is registered in `packs.json`. It is in no
  theme and is not the maze's default pack.
  ⚠ Brief §2 asked for a concepts row presenting the C0 feature concept `moving_hazard`. That would be refused at
  load: `worldContent.loadContentSet` holds every bare `presents` to `CONCEPTS`, and `moving_hazard` lives only in
  `FEATURE_CONCEPTS`, which C0 keeps out of the planner on purpose. Ruled (a): the concepts present the structure
  entries.
- **The neutral law** `mazeRoom/mazeHazardLaw.js` (Q3, design-11's form). Entries are the entrance and EVERY exit
  tile, a superset of the arrival tiles, which are unknown when the content modules run. Targets are every exit and
  every location. The axis is the items the room's obstacles and entry gates name, less the held tokens; inventories
  are exhaustive. For each (entry, inventory, target), `findPath` with `{hazards, allowWait}` must agree with
  `findPath` without hazards, using the same oracle (`excludeOtherExits`). The waiting bound is the LCM: the state is
  `(x, y, t mod LCM)` and waiting is one of its moves. Arrival phase: entries are reserved tiles, so waiting on one is
  always legal, and t = 0 covers every arrival phase. It is used as `generateHazards`' `accept`; a refused candidate
  is one failed attempt. Skips, each with its own reason (`HAZARD_ROOM_SKIPS`): `priced` (`worldIsPriced`, imported
  from `mazeDerivationStatus`), `axisUnreadable` (a counted `Has`, an unknown rule kind) and `axisTooLarge` (over 10
  items). `rejectedByLaw` is counted separately.
- **The plan** `mazeRoom/mazeHazardsGen.js`. `applyContentModules` is never handed params, so `hazardsRegionCore`
  (OUTERMOST on `generateRegionCore`, the GEN-1 idiom) records `hazardPlan` (the shape mix and the numbers) on the
  world. `applyHazards` removes it and places under the law, unless `hazardOpts.enabled` (the old `enableHazards`):
  then the old path runs exactly as before. A pin checks the same hazards and the same rng draw count. The shortfall
  `{asked, kept, rejectedByLaw, stopReason, skip?}` goes on the world and is never serialized. The numbers (A):
  `hazardRegionParams` emits `hazards: {count?, maxConsecutiveFails?}` only when `params.exists` is non-empty and a
  number differs from `DEFAULT_MAZE_PROCGEN_PARAMS`, and `hazards` joins the maze's `recordedRegionParams`. Hazards
  never overlap walls on this path.
- **Tile kinds × hazards** (ii). The scattered biome places tile kinds at SERIALIZE time, after the hazards pass. Their
  laws (a)–(d) are measured without hazards, so a blocked kind could close a bypass around a hazard lane.
  `placeTileKinds` now keeps a lowered kind only if `hazardLawContext(world).neutral(world.hazards)` when the world
  has hazards. Before the fix, measured on the sample: 30 seeds, 120 rooms, 61 with both, 0 broken. It held on the
  sample but not by construction; now it holds by construction.

## 2. Numbers (Phase A sample)

The shipped `maze-hazards-loop-demo` state, seeds 1–20. The checkbox arm is as shipped (`enableHazards: true`,
`hazardCount: 3`). The pack arm is `enableHazards: false, exists: ['hazards']`. Two runs gave identical numbers (the
second on the final, shared-`accept` code).

| | rooms | asked | kept | rooms failing the law |
|---|---|---|---|---|
| pack path (HAZ-1) | 80 | 240 | 121 | **0** |
| checkbox path (today) | 80 | 240 | 200 | **41** |

Kept per room on the pack path: 3 in 39 rooms, 1 in 4, 0 in 37. The 0-rooms are 8×6 one-wide-corridor mazes where
every candidate blocks a way through: 4–5 law rejections, then the fail limit (10). That is the shortfall the maintainer's Q3
option text names ("some generated rooms get fewer hazards than the count asks").

**FINDING for the maintainer (planner noted):** on the same worlds, today's checkbox path places a hazard that blocks an
exit or item even with waiting in **41 of 80 rooms**. Per seed (rooms failing / 4): seeds 1–6, 9–11, 13, 14, 17 and
19 → 2; seeds 7, 8, 18 → 1; seeds 12, 15, 16, 20 → 3. HAZ-2 removes that path.

The law costs almost nothing: 2 seeds × 2 world builds ran in 0.33 s.

## 3. Gates

- **Byte-equality.** `make-seedling-spiral-room-preset.mjs --check` over all 12 states (spiral, sphere,
  generated, -leaf, -host, -swim, -chestdoor, atlas-host, atlas-location, concept-trial, meta-trial, tile-kinds-demo)
  is OK on the final tree, and `git status frontend/presets` is clean. A pin checks that every `SHIPPED_PRESETS`
  definition and `TILE_KINDS_DEMO_STATE` emit no `hazards` key. `generateHazards` without `accept` is byte-identical:
  digest `3a331638b5450fdc` over 84 cases (results plus the rng's next draw), the same digest measured against shared
  25e7034's own `hazardPathGen.js`.
- ⚠ **`check-procgen-presets.mjs` could not run**: "no Cloudberry site at frontend/external/cloudberry". The site is
  absent in the primary tree too, and no workflow runs this checker. The planner accepted this as environment; the
  evidence leans on the 12 producer `--check`s and the `procgenPipeline/` directory (shipped presets headless), which
  is green.
- **Engine closure.** `engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files)`, unchanged. `packConcepts.js`,
  `packStructure.js` and every changed file are outside it; closure ∩ diff = ∅. Derived table md5
  `af5a897675be76cc9d94af8059309beb`, unchanged from base. No `seedling_playthrough*` preset moved.
- `report-pack-provenance.mjs` rc 0 (`hazards structure haz1 model 2`, `concepts haz1 model 2`);
  `check-sidecar-fields.mjs` ALL PASS; `generate-procgen-reference.mjs --check` ALL MATCH (after regenerating:
  `recordedRegionParams` now reads "4 items"); `check-procgen-docs.mjs` ALL CHECKS PASSED (queued for the box lock).
- **Bounded vitest** (Ruling 52). 185 files / 5203 tests (packStructure, packConcepts, contentPacks, shared
  contentModules, the maze hazard/ledges/furniture/tile-kind/derivation/content/library/autopather files,
  procgenCore, textLibrary, procgenPipeline whole, procgenDocs and the packs.json readers). `mazeRoom/` whole: 124
  files. Two 3-minute rows timed out under that parallel load (`mazeStrikeBlocks` L67, `certifyInternalOnly` L67)
  and pass solo, 18/18. The `scripts/` docs/packs pins (ciDocsOnly, ciPathFilter, extract-seedling-art-packs,
  noHistoryInMain, noNewDocsReferences, lintGateLabels): 44/44. Slow tier: needs/oneWay/scatteredBiome tile-kind
  worlds, 10/10. Final re-run after (ii): 23 files / 947 tests.
- **Mutation reds** (each restored, quoted from vitest):
  - M1, the law always neutral → 4 ×: "a hazard crossing the corridor is neutral (waited out); one bouncing along it
    is not", "the law measures from every exit too, not only the entrance", "placement keeps only neutral sets, and
    counts what the law refused", "a candidate the law refuses is exactly one generateHazards would have kept".
  - M2, the priced skip removed → 3 ×: "a room the engine prices — an item action / a block / a button — gets no
    hazards".
  - M3, shared loop ignores `accept` → 6 ×: the two shared `accept` tests, "placement keeps only neutral sets…", "a
    candidate the law refuses…", "a plan: placed under the law…", and the whole-world "places hazards, every room
    neutral…".
  - M4, the tile-kind check dropped → 1 ×: "with the hazards in view, no seed places a kind that breaks them". The
    not-vacuous arm: with the hazards hidden, 10/10 seeds break neutrality.
- **Law pins.** `HAZARD_ROOMS.crossing` passes; `HAZARD_ROOMS.alongCorridor` fails.
- **Export.** Every hazard room of the pack-built world is refused by the lab export path: `mazeGridFor` throws
  `MazeAtlasDerivationError` with "the room … cannot be exported" and "hazards (" (⚖ a96041c3, the train-310
  refuse-gates allowlist). `mazeFeaturesOf` includes `moving_hazard`, and `derivationStatus` is refuse. Both key on the
  room's own `hazards` list, never on a parameter. ⚠ My Phase A note said no code-level refusal existed; it was wrong.
  My grep missed `mazeAtlasDerivation.js`, and the planner corrected it.
- **CI at the exact tip `44937556d4`**, all success:
  - ut `unittests` push **47584037381**.
  - JSUT push **47584037333**: suite vitest (unfiltered) **32995 passed, 0 failed**; slow battery 481/481; Producer
    `--check`s, headless procgen gates (2 shards) and every browser gate shard green.
  - train tier, dispatched `train_only` **47584040388**: Train-tier Vitest shards 1/3, 2/3 and 3/3 success.
  - TT `test-templates.yml` dispatch **47584055666**: ALTTP spoiler + regression, multiclient, every on-push
    substrate batch (fast, incremental, playback-bot, seedling-js, seedling-js-solver, seedling-wasm, apworld, plus
    fast/incremental bundled), and each batch's **Budget headroom** step success. (47584067446 was a duplicate
    dispatch, cancelled.)

## 4. Not done here (HAZ-2 and later)

`enableHazards` stays, along with the panel checkbox and `shipped:maze-hazards-loop-demo`; HAZ-2 removes them with no
compatibility code (Q2). `moving_hazard` stays refuse/refuse in the derivation table. A hazard-aware derivation (a
neutral room could one day derive) needs its own ruling. No `mazeLab*` file was touched.

## 5. For the next slice (HAZ-2)

- The pipeline's numbers already reach a pack-named world (`hazards` regionParams). Once `enableHazards` goes, the
  checkbox becomes "exists names `hazards`" and the count/fail-limit fields stay.
- The shipped hazards preset under the pack path keeps about half its asked hazards (table above). Its 8×6 rooms are
  mostly one-wide, and the description's "3 hazards per region" will no longer be true.
- `hazardWallOverlapAllowed` has no meaning on the pack path (always false); HAZ-2 should decide whether it goes.
