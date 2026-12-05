# Content sets C0: Seedling features as neutral concepts, the maze edit half, Seedling labels (as built)

- **Session:** content-c0 (Opus).
- **Planner:** concept-library-content-planning-9. **Reviewer:** tile-primitives-design-11.
- **Worktree:** `~/CC/Archipelago-CC-wt-content-c0`, branch `content-c0`, base origin/main `cb6f60f3f9`.
- **Tip:** `a32d6824ae6706e482eca7a50d840a91125cbb65`, one commit, 22 files, +2016/−22.
- **Licence:** Robert 2026-12-05T04:09:46Z, "Launch all in order (Recommended)", for the maze Seedling-features plan. Design rulings R1–R8 are in that plan, § 5 (`NewDocs/plans/maze-seedling-features-plan.md`).
- **Phase 0:** `NewDocs/plans/content-sets-c0-phase0.md`. GO from content-9 (six conditions) and from design-11 (six conditions); both are quoted below.
- **Derivability census:** `NewDocs/plans/tile-derivability-census/` (design-11, 2026-12-05). Its harness and rooms were COPIED into a test fixture.

## What landed

| File | What |
|---|---|
| `frontend/modules/procgenCore/featureConcepts.js` | `FEATURE_CONCEPTS` (17), `FEATURE_KINDS` (obstacle and hazard referenced from `CONCEPT_KINDS`; passage and mechanism new), `assertFeatureConcept`, `assertFeatureTable`, `allConcepts()`, `isFeatureConcept` |
| `frontend/modules/procgenCore/editHalf.js` | The edit-half contract: `assertEditHalf`, `assertEditHalfOne`, `EditHalfContractError` (a `ConceptContractError`), `LINK_ROLES` (presser, responder, both), `EDIT_SLOTS`, `featuresInPayload`, `featuresOfRecord`, `recordsOf`, `containerOf` |
| `frontend/modules/mazeRoom/mazeFeatureEditHalf.js` | `MAZE_FEATURE_REALISATIONS` (plain data, no imports), `MAZE_BASE_PAYLOAD_FIELDS`, `MAZE_FEATURE_FIELDS_ABSENT_FROM_CENSUS` (pulsers, hazards) |
| `frontend/modules/mazeRoom/mazeRoomLibrary.js` | The registry entry gains `featureRealisations: MAZE_FEATURE_REALISATIONS` (the only edit to an existing code file) |
| `frontend/modules/mazeRoom/mazeDerivationStatus.js` | The derivation-status table and the accessor (API below) |
| `frontend/modules/seedlingDemo/featureLabels.js` | `SEEDLING_FEATURE_LABELS` (data only, no imports) |
| Tests | `featureConcepts.test.js`, `editHalf.test.js`, `mazeFeatureEditHalf.test.js`, `mazeDerivationStatus.test.js` (+ `.fixture.js`), `featureLabels.test.js`, `mazeFeatureCensus.testkit.js` (reads the 126 rooms from the presets) |
| Docs | `concepts.md` § Features and edit halves (+ § Derivation status); `substrate-registry.md`: the `featureRealisations` Entry-contract row; regenerated `registry.js`, `capabilities.js`, `docsIndex.js` and the two generated markdown regions |

**C0 migrates no surface.** None of these changed:
- palette and `EDIT_OPS`;
- capture;
- `mazeLinks`;
- `mazeThings`;
- the validator;
- the renderer.

Every edit half has `tool: null, ops: [], draw: null, format: null`, each with a `pending` slice: F1 format, F2 draw, F3–F7 tools/ops by group. C0 has no player-visible change.

## API for lab-15 step 2 (sent to content-9 to forward)

Module `frontend/modules/mazeRoom/mazeDerivationStatus.js`. It is outside the engine closure and imports `deserializeMazeWorld` and `hasItemActions` from the engine.

- `derivationStatus(featureId, {priced, counted?, gated?})` returns a frozen `{feature, context: 'priced'|'unpriced', verdict, why, census}`.
- `derivationContext(payload)` returns `{priced}`. This is the engine's own branch: `deserializeMazeWorld`, then `blocks.size || buttons.size || hasItemActions`.
- `mazeFeaturesOf(payload)` returns the derivation keys of every feature in the room. It reads the edit half's `fields`/`match`, so there is no second list.
- `mazeFeaturesOfRecord(container, record)`: the `featureOf(field, entry)` content-9 asked for. `container = {kind: 'field'|'lib', name}`. It may return more than one key; for example, a rule gate that is also a one-sided lock gives `['rule_gate', 'one_sided_lock']`.
- `isCountedRule(rule)` (rule_gate's `counted`) and `isGatedEntry(entryGate)` (entry_gate's `gated`).
- `DERIVATION_VERDICTS = derives | stricter | refuse | not_applicable | not_derivable`. `no_access_effect` was dropped: no row uses it once moving_hazard is refuse.
- `DERIVATION_FEATURES` (23 keys), `UNMODELLED_FEATURES` (enemy, boss, crusher, fallrock, chaser), `MAZE_DERIVATION_STATUS`, `DERIVATION_CENSUS`, `worldIsPriced(world)`.
- **`DerivationStatusError`, by name**, for:
  - an unknown feature;
  - a context with no boolean `priced`;
  - a missing or non-boolean condition (rule_gate priced needs `counted`; entry_gate priced needs `gated`).

| key | unpriced | priced |
|---|---|---|
| interior_exit, door, block_sink, breakable_rock | derives | derives |
| pulser | derives (why: "thin: 2 hand rooms (+1 unpriced), 0 corpus") | derives (thin) |
| rule_gate | derives | counted ? refuse : derives |
| entry_gate | derives | gated ? stricter : derives |
| held_door | refuse (no presser: its rule names the held signal as an AP item) | derives |
| button, latching_button, block_kind, strike_action | not_applicable ("makes every room it is in priced"), pinned | derives |
| light_pole, rope | **refuse** (design-11 condition 2) | stricter |
| arrow_trap | refuse (LOOSER) | derives |
| one_sided_lock | stricter | stricter |
| lava_pull | refuse (unconditional, design-11 condition 4) | refuse |
| moving_hazard | refuse (measured: play can block) | refuse (`planItemActions` refuses hazards by name) |
| enemy, boss, crusher, fallrock, chaser | not_derivable | not_derivable |

## The pins (each quoted from a run at the tip)

**Derivation status (`mazeDerivationStatus.test.js`, 16 tests, 36 ms).**
- **The law:** never looser than the label (design-11 condition 3). A room is held to the WORST label among the features it carries. A row counts as pinned only by a room whose worst label is that row's own.
- **Pin rooms:** 56 in all: the census's 41 pinned rooms (all 42 but the consumable/mana room), plus 15 C0 rooms.
- **Coverage:** every (feature × context × condition) row with a measurable verdict is covered.
- **Engine branch:** every pin room's `derivationContext` equals the branch the extractor actually took (a priced extraction stamps `access_rule`). The one refused room is listed by name.
- **Stale refuses**, listed so they stay visible (refuse-labelled rooms that measure DERIVES):
  - held door, no presser;
  - rope, no action;
  - pole, no action;
  - the three moving-hazard rooms. `step` ignores hazards, so those measure DERIVES against `step`; the refuse rests on the runtime pin.
- **Corpus:**
  - All 126 rooms are read.
  - All 6 rooms with a rope or pole are priced (design-11 condition 2).
  - The `mazeFeaturesOf` census, in rooms: interior_exit 126, rule_gate 82, entry_gate 50, strike_action 17, button 14, one_sided_lock 14, breakable_rock 12, block_kind 10, block_sink 8, held_door 6, arrow_trap 5, lava_pull 4, light_pole 4, latching_button 2, rope 2.

**Edit half (`mazeFeatureEditHalf.test.js`, 15 tests).**
- `assertEditHalf` passes against the real `MAZE_TILE_LIB`, the `mazeRoomEngine` exports and `hazardRuntime`.
- The census diff is `{undeclared: [], unwritten: []}` in both directions.
- Every cell-claiming feature's cells are off `freeFloorCells`. No non-claiming feature's records name a cell.
- Every link presser/responder in the corpus belongs to a feature declaring that role.
- No C0 module is in `importClosure(ENGINE_ROOT)` (42 files).
- The edit half imports nothing.
- The registry entry carries it.

**No planner reach (content-9 condition 1).** The import closures of `conceptSelection.js`, `presetRun.js`, `procgenPipelineUI.js` and `substrateCapabilities.js` reach none of `featureConcepts`, `editHalf`, `mazeDerivationStatus` or `featureLabels`. The same four files never name them in source either (this catches a dynamic import). The walker is shown to be live from `mazeDerivationStatus.js`.

**Labels (`featureLabels.test.js`).**
- Every tag is in `levelWorld.ENTITY_CLASSES`.
- Every feature is labelled.
- An empty label says why.
- The table is data only.
- The tags were measured: they are the class tags (`<tag>@x,y`) in the names of the records each feature's edit half claims in the corpus, or the producer's own mapping (cited in `src`).

### Mutation reds (quoted)

**`assertEditHalf`: 17 refusal kinds** (`editHalf.test.js`, `it.each`), for example:
- `the edit half of "dragon" names a concept no table holds`
- `names the tile primitive "conveyor", which the engine's tile library does not hold`
- `names the engine export "checkGatez", which the engine does not export`
- `names the runtime module "weather", which was not supplied`
- `` `format` is empty and `pending.format` names no slice ``
- `derivation row "portcullis", which the derivation-status table does not hold`
- `` "lift" and "lever" both claim field `lifts` key `to` with no `match` ``

The real maze edit half was also mutated:
- `names the engine export "checkPulserz", which the engine does not export`
- `"waitItOut" of the runtime "hazardRuntime"`

**Census pin, both directions:**
- Dropping `yields` from `pulls` gives `undeclared: ['field:pulls.yields']`.
- Adding `depth` to `block_sinks` gives `unwritten: ['field:block_sinks.depth']`.
- Removing the absent-from-census list gives unwritten `hazards.*` and `pulsers.*` (8 keys).

**Verdict flip.** During the build, the per-feature form of the pin went red on 4 rooms where a co-feature's STRICTER was charged to a derives row. One example: `pole struck from a stance lights a door :: held_door (priced) labelled derives, measured STRICTER`. That is what made the law per-room worst-label. Separately, the corrections test asserts the exact engine verdicts, e.g. `arrow trap, no source (always armed) — path mode` → `LOOSER`.

**Feature table:**
- `"door" is both a feature concept and a concept in CONCEPTS`
- `declares kind "gadget"`
- `` carries `item` ``
- the closure's `assertConcept` running on a closure-kind row: `relation "weakness" must be a non-empty list`

**No planner reach:** the live control shows the walker reaching `[mazeDerivationStatus.js, editHalf.js]` from a module that imports them.

**Labels:** `unknownTags` of a `vine` tag gives `['rope:vine']`.

## Gates at the tip (measured in my tree)

- **Engine closure:** the printout at tip is IDENTICAL to base (`diff` empty, 42 files). engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`. Closure ∩ diff = 0 files.
- **Derived table:** `refresh-seedling-derived-rules.mjs --check` reports "OK: the committed derived-rule table is fresh and on count". The table md5 is `af5a897675be76cc9d94af8059309beb`. tile-t-every-trap had not landed.
- **Hygiene:** gitlinks 0, no preset, no `NewDocs` string in the diff.
- **Generated docs:** `generate-procgen-reference --check` gives "ALL 7 GENERATED MODULES AND 5 MARKDOWN REGIONS MATCH THE CODE". `check-procgen-docs` gives "ALL CHECKS PASSED".
- **The moves (content-9 condition 5, reported before the commit):**
  - registry matrix 123 → 124 fields (a `featureRealisations` row, maze "17 keys", 0 findings);
  - capability chart "of the developer matrix's 123 → 124", "78 → 79 not yet read";
  - **P6 cells unchanged**, and every other statement's cells unchanged;
  - before the doc row was added, the generator reported 1 finding ("Entry contract does not name it"), which cleared.
- **Re-pins:** the link census 468 → 469 (`doc` 352 → 353; the one new link `substrate-registry.md` → `concepts.md#features-and-edit-halves`) in `docLinks.test.js` and `docsRender.test.js`. Two test names were reworded for `lintGateLabels` (name-over-a-roster).
- **Bounded vitest:** 27 files / 1012 tests green. It covered:
  - C0's 5 test files;
  - `concepts.test.js`, `concepts.table.test.js`, `contentRoles`, `substrateCapabilities`;
  - all of `procgenDocs/`;
  - `conceptSelection`, `substrateRegistryPanelLibrary`, `lintGateLabels`;
  - `mazeConcepts`, `mazeContent`, `mazeRoomLibrary`, `mazeThings`, `mazeSeedlingLink`;
  - `entityBlocks`, `behaviourBlocks`.

  No local unfiltered vitest was run (ruling 52).
- **Unchanged files:** `concepts.js`, `mazeConcepts.js`, `concepts.test.js` and `concepts.table.test.js` are byte-unchanged (`git diff --stat` over them is empty).
- **CI at `a32d6824ae`:** ut `47556641317` (push), JSUT `47556641337` (push), TT `47556648679` (train_only dispatch). Results are in § CI below. No browser row was added, so there is no ×8.

## What this slice overturned in the brief / Phase 0

1. **Arrow trap: the refusal is the BRANCH, not the silencer.** A no-source trap in a priced room DERIVES. design-11 accepted this and added the rope/pole condition.
2. **One-sided lock: stricter in both branches, depending on the shape.** "Probe side, come back" in a priced room is STRICTER; the census never ran priced rooms.
3. **Pulls: STRICTER in both branches.** The non-monotone island is LOOSER+STRICTER in both. Per design-11, the row is refuse unconditionally.
4. **`mazeThings`' free-cell list is structural**, not the hand list the plan's § 1.4 said. Nothing to migrate.
5. **Moving hazards are not `no_access_effect`.**
   - Measured with the autopather (allowWait): a hazard crossing a one-tile-wide corridor is waited out.
   - A hazard bouncing ALONG the corridor (linear, x 1–3, cycleLength 4) makes the far exit unreachable, while the extractor prices it free.
   - So the row is refuse in both contexts, design-11 condition 5's own branch. content-9 relayed where play applies hazards. The edit half names `hazardRuntime` (validateMove, tickHazards, hasAnyValidMove) as an injected runtime primitive.
6. **Ropes and light poles are BOTH presser and responder** in `mazeLinks`: a pole's `clear_set` names the token it activates. The contract gained `linkRole: 'both'`.
7. **`events`, `opened_by` and `side` cut across obstacle kinds:**
   - `events` with `probe` or `opens_from` marks the 20 one-sided-lock rows; plain `{name, side}` events also occur on rocks and rule gates.
   - `opened_by` is on 2 poles and 1 press target, so it is a base obstacleLib key.
   - `side` on poles is a region id, not a lock side.

## Reviewer rulings, quoted

**design-11 (2026-12-05):** "GO from me, subject to these six conditions …"
1. "MODE FROM THE ENGINE, NOT A COPY".
2. "ARROW TRAP: I accept your correction (priced = derives, whatever the silencer) … a status rule: a rope or light_pole in an unpriced context → refuse by name".
3. "THE PIN IS 'NEVER LOOSER THAN THE LABEL', not equality".
4. "LAVA_PULL: refuse UNCONDITIONALLY for now (why: 'stranding is undetectable without a reachability search; F7's verifier decides')".
5. "MOVING_HAZARD … must be measured against the runtime … If you can't measure that cheaply, label it `refuse` …".
6. "PULSER … put `why: 'thin: 2 hand rooms, 0 corpus'`".

It also said: "Labels-on-registry Q: agree with your default (no; P3 attaches)."

**content-9 (2026-12-05):** "Phase 0 is GO from me … NO PLANNER REACH … '—' IS A VALUE, NOT A GAP … STABLE ACCESSOR … Labels on the Seedling registry entry: NO for now … report it before committing … Mutation reds quoted per checker". After the condition-5 report: "no objection; commit after the bounded vitest."

## CI (at the exact tip `a32d6824ae6706e482eca7a50d840a91125cbb65`)

- **ut** `unittests` push `47556641317`: success.
- **JSUT** `JavaScript Unit Tests` push `47556641337`: success. From `ci-vitest-summary.mjs`: suite `vitest (unfiltered)` 1615 files / **32816 passed, 0 skipped, 0 failed**; slow battery 46/480 passed. Browser gate shards, headless procgen gates and producer --checks all succeeded.
- **TT** `test-templates.yml` dispatch `47556759483`: success (all 12 jobs). A duplicate dispatch, `47556772580`, was cancelled; my first dispatch printed nothing, so I dispatched again.
- **Headroom** (`check-batch-headroom.js`, quoted from the job logs), all HEADROOM OK:

| batch | span | share of 600 s |
|---|---|---|
| fast (bundled) | 164.6 s | 27% |
| incremental (bundled) | 116.3 s | 19% |
| seedling-js-solver | 185.6 s | 31% |
| apworld | 143.6 s | 24% |
| playback-bot | 178.7 s | 30% |
| seedling-js | 327.7 s | 55% |
| seedling-wasm | 278.7 s | 46% |
| fast | 165.9 s | 28% |
| incremental | 114.7 s | 19% |

- **Train tier** `train_only` dispatch `47556648679`: shard 1/3 success; shards 2 and 3 were still running when this was written (see the addendum).

content-9 accepted `linkRole: 'both'` ("The linkRole 'both' addition is fine").

## Next slice

F1 (interior exits: the validator plus `region-library.schema.json`; `exit_sides` edge-only, ≥1 exit of either kind) reads `MAZE_FEATURE_REALISATIONS.interior_exit` and fills its `format`. In parallel, lab-15's step 2 imports the derivation-status accessor above.

Cleanup candidates: worktree `~/CC/Archipelago-CC-wt-content-c0` and branch `content-c0`, once the train lands.
