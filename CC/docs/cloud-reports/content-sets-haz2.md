# Content sets HAZ-2: the Hazards checkbox names the hazards pack; the old path goes; the APWorld editor loads "what exists" packs

Branch `haz2` on the fork, worktree `Archipelago-CC-wt-haz2`, built on **HAZ-1** `haz1` @ `44937556d4` (train 312 with
train B). Planner: concept-library-content-planning-10. Session: content-sets-haz2. Shared stays at `5adab7e`.

⚖ the maintainer's rulings, verbatim:
- 2026-12-05T22:51:02Z (uuid f4faf8d0): Q1 *"Hazard kinds in a pack (Recommended)"*; Q2 (free text) *"I don't want to
  add code for backwards compatibility."*; Q3 *"Only harmless placements (Recommended)"*.
- 2026-12-06T02:18:06Z (uuid 77a0b2a3): *"HAZ-2, then Closing Film"*; Q3 *"Reword to 'up to 3' (Recommended)"* ("The
  preset keeps asking for 3; its description says some rooms get fewer."); Q4 *"Remove it (Recommended)"* (the 'allow
  hazards over walls' option: "It has no meaning for the pack's harmless placement.").
- 2026-12-06T02:30:46Z (uuid ca7c5186) *"Work like the pipeline (Recommended)"*: "The APWorld editor loads a world's
  'what exists' packs, so the box places hazards under the harmless rule there too, and every other 'what exists' pack
  works in the editor as well. About 2 more files plus tests, inside HAZ-2."
- 02:31:03Z (uuid c2bd8b47) *"Yes, keep them (Recommended)"*: "The regenerated room keeps the world's packs (furniture,
  ledges, hazards). No committed file changes; only a later regenerate in the editor behaves differently."

Planner rulings on Phase 0: **D1 = (i)**: remove the producers (`effectiveHazardOpts` and every caller) and the consumer.
The engine/apworld `hazardOpts` channel stays as plumbing that carries null (that is dead plumbing, not compatibility
code); it is named below as a follow-up. **D2 = the shortcut checkbox.** **Shared: not touched.** After the removal no
caller passes `wallOverlapAllowed: true`, so shared's option has no user, but its own tests still exercise it.

## Commits

| # | SHA | What |
|---|---|---|
| 1/3 | `158c37fa15` | Pipeline and maze: the old path removed, the shortcut, the shipped definition, tests, the re-recorded R1 fixtures, the APWorld callers of `effectiveHazardOpts` and the in-app S2 oracle |
| 2/3 | `32834020a8` | The APWorld editor loads "what exists" packs (A) and a regenerate keeps the document's recorded list (3) |
| 3/3 | `5f4dc0e093` | Docs (`maze.md`, user `procgenPipeline.md`, `pipeline-presets.md`, `modules/apworldEditor.md`) and the regenerated reference (`registry.js`, `docsIndex.js`, `procgen/README.md`, `substrate-registry.md`) |

29 files against `44937556d4`, 0 gitlinks.

## 1. What was built

- **The old path is gone** (⚖ Q2, Q4). Removed: `enableHazards` and `hazardWallOverlapAllowed` from the maze's
  `defaultProcgenParams`; the *Enable hazards* box and the *Allow wall overlap* row; `presetRun.effectiveHazardOpts` and
  its callers (the four run builders, the panel's `_effectiveHazardOpts`, `apworldEditor/slotInitialise.initialiseKnobs`,
  `regionGenerationFlow.composeRegenerateArgs`, the in-app S2 oracle in `testCases/apworldEditorTests.js`); and
  `applyHazards`' `hazardOpts.enabled` branch. `applyMazeContentModules` reads no hazard option; hazards come only from
  the plan HAZ-1's pack world records. The `generateHazards` import and its `hazardReservedTiles` use left
  `mazeRoomLibrary.js`. The explicit `wallOverlapAllowed: false` (the default) left `mazeHazardsGen.placePlannedHazards`.
- **The panel** (D2). The maze block's *Hazards (the hazards pack)* checkbox (class `procgen-pipeline-hazards-pack`) is a
  shortcut: `setHazardsPackNamed(params, on)` adds or removes `hazards` in `params.exists`, keeps every other entry and
  its order, and deletes the key when the list ends up empty, so a default bag stays byte-equal. The two number fields
  (count, fail limit) show while it is ticked; their text is unchanged. `HAZARDS_PACK_ID` (in `mazeHazardsGen.js`) is the
  one constant; a pin holds it equal to the committed pack's id. There was no existing "what exists" control in the panel
  (ledges and furniture are named only by preset definitions), so a shortcut was the only choice.
- **The shipped definition** `shipped:maze-hazards-loop-demo` names `exists: ['hazards']`, keeps `hazardCount: 3`, and its
  description reads "…names the hazards pack under what exists (up to 3 hazards per region: a hazard is kept only where
  every exit and item stays reachable by waiting, so some rooms get fewer)…" (⚖ Q3).
- **The APWorld editor loads a world's "what exists" packs** (⚖ ca7c5186). `regionGenerationRun.attachJobContent`:
  - a regenerate loads the bag's `exists`, else the document's recorded `procgen_metadata[p].exists`
    (`worldContent.existsForRebuild`, new);
  - an initialise loads the bag's `exists` and hands the set as `args.contentSet`;
  - a job that names none gets the args themselves.

  `regionRegenerate.regenerateRegionEntry`'s synchronous seam names the document's `exists` the way it names its
  `content`, so a caller with no set is refused by name.
- **The initialise half: minimal hunks** (the APWorld/Cloudberry P5d line), all in `slotInitialise.js`.
  `initialiseFlow.js` is untouched.
  1. `initialiseKnobs(substrate, bag, contentSet = null)` passes `contentSet` to `assembleRegionParams`.
  2. `initialiseSlot` passes `args.contentSet`.
  3. The preview (`planInitialise`) passes `DEFER_CONTENT_SET` only when the bag names `exists`.
  4. `procgen_metadata` records `exists` only when it is named.
- **The regenerated room keeps the world's packs** (⚖ c2bd8b47): see §2.

## 2. Numbers (Phase A)

**The shipped definition, seeds 1–20** (80 maze rooms, 240 asked):

| | kept | kept per room | rooms failing the law |
|---|---|---|---|
| base (old path, as shipped) | 200 | 1: 15 · 2: 10 · 3: 55 | 41 (HAZ-1's measurement) |
| HAZ-2 (names the pack) | **121** | 0: 37 · 1: 4 · 3: 39 | 0 |

HAZ-2's per-room list is identical, room for room, to HAZ-1's pack arm. It is pinned (`SHIPPED_KEPT`). No committed
preset or recorded output of the definition exists.

**Item 4: old saved setups that say `enableHazards: true`.**
- (a)/(b) Panel restore or user preset: `applyPresetState` keeps unknown keys, so the key rides along unread. The box
  draws unticked and Generate gives 0 hazards with no refusal. The shipped world with `exists` dropped plus a stale
  `enableHazards: true` is byte-equal to no pack at all (pinned).
- (c) A hub Generate lands its entry inline, so saved documents keep their hazard rooms. A raw `regenerate-region-sidecar`
  op carrying `hazardOpts {enabled}` rebuilds without hazards. Committed files carrying `hazardOpts`: 0.
- (d) Rooms with recorded hazards: payload, serializer and `hazardRuntime` untouched.

**APWorld editor** (adventure seed-1 document, maze target, browser-like preload):

| | base (old box ticked) | HAZ-2 before A (shortcut ticked) | HAZ-2 with A |
|---|---|---|---|
| Initialise | 9 rooms, 3 each (no law) | REFUSED: "the world's content stack [maze, hazards] was not loaded" | 9 rooms: 0,0,0,0,3,0,3,3,3, each neutral; `procgen_metadata.exists = [hazards]` |
| Regenerate | 3 each | REFUSED: "a "maze" region needs the content pack(s) [maze, hazards], and no loaded content set holds them" | lands; hazards where the law allows |

The "before A" refusal was the STOP that went to the maintainer (answered by ca7c5186 and c2bd8b47).

**`tile_kinds_demo` (committed; `procgen_metadata.1.exists = [furniture, ledges]`), regenerate in the editor.**
- Base: REFUSED in 5 of 9 rooms: "maze biome "scattered" places tile kinds, but the world names no pack under "what
  exists"".
- Now: all 9 land, the 5 keep their tile kinds, and the other 4 are byte-equal to base (md5 per entry).
- ⚠ My pricing note to the planner first said these rooms "drop furniture/ledges silently". That was wrong; the
  measurement above is the record.

## 3. Gates

- **Byte-equality.**
  - 26/26 other `SHIPPED_PRESETS` digests equal to base (6 need a source or the Cloudberry site, and error identically
    on both trees).
  - `make-seedling-spiral-room-preset.mjs --check`: 12/12 OK (spiral, sphere, generated, -leaf, -host, -swim,
    -chestdoor, atlas-host, atlas-location, concept-trial, meta-trial, tile-kinds-demo); `frontend/presets` clean.
  - Bags and documents without `exists`: `attachJobContent` answers the args themselves, and the initialise is
    byte-equal apart from its wall-clock `ms` (pinned).
- **Engine closure.**
  - `engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files)`, unchanged; closure ∩ diff = ∅.
  - Derived table `af5a897675be76cc9d94af8059309beb` at the base, unchanged; `refresh-seedling-derived-rules --check` OK.
    (js-33: it is `2b3ff8e3` after train 311; to re-measure on 312's main.)
  - No seedlingRegionBinding / Glue / procgenPlayer hunk.
- **Static gates.** `generate-procgen-reference --check` ALL 7 MATCH; `check-sidecar-fields` ALL PASS;
  `report-pack-provenance` rc 0. `check-procgen-docs` (local browser, box lock, a server on :8150 killed by PID after):
  ALL CHECKS PASSED. No workflow runs that checker.
- **Bounded vitest** (Ruling 52), all green:
  - 98 files / 2711 tests: `procgenPipeline/` whole, `packStructure/`, `procgenDocs/`, the mazeRoom
    hazard/ledge/tile-kind/biome/derivation/library files, the touched apworld files, `regionGenerationForm`.
  - `apworldEditor/` whole plus the scripts docs pins (ciDocsOnly, ciPathFilter, lintGateLabels, noHistoryInMain,
    noNewDocsReferences): 40 files / 1231 tests.
  - `testCases/apworldEditorTests.js`: `node --check` OK.
- **Mutation reds** (each restored; failing rows quoted from vitest):
  - M-A1, attach ignores `exists` → 3 ×: existsJobContent "(1) … the job carries the set holding the pack…", "(3) …
    every region lands exactly as with the list named in the bag…", "(3) … the committed tile_kinds_demo…".
  - M-A2, initialise not attached → 1 ×: "(2) … the job carries the loaded set; the initialise places neutral hazards
    and records `exists`".
  - M-A3, the document's `exists` not read → 4 ×: the four (3) rows.
  - M-A4, the initialise records no `exists` → 1 ×: the (2) row.
  - M-P1, the shipped definition with `exists` dropped → 2 ×: "⛓ HAZ-2 — the shipped definition keeps, per room on
    seeds 1–20, exactly the pinned counts" and presetDefs "maze hazards + loop demo pins hazards AND loop mode…".
  - M-P2, the old switch read again → 3 ×: mazeHazardsPack "no plan, no hazards and no draw…" and "a plan is placed the
    same with or without the old option bag…", and the engine's "growMaze handed the old hazardOpts (enabled) places
    none…".
  - M-P3, the empty `exists` key kept → 1 ×: "the shortcut's write keeps every other exists entry in its order, and
    deletes the key when the list ends up empty".
- **The ruling rows.**
  - ca7c5186 → `existsJobContent.test.js` "(1) a regenerate whose bag names "what exists" … loads the pack" and "(2) an
    initialise … places, and records the list".
  - c2bd8b47 → "(3) a regenerate whose bag names nothing keeps the DOCUMENT's recorded "what exists"", including "the
    committed tile_kinds_demo: every room regenerates, and its scattered rooms keep their tile kinds".
- **The R1 fixtures** (`procgenPipelineUI.test.js`; re-recorded, with a note in the file naming the whole delta).
  - Cause: the hazard row is now the shortcut (its label, title and class), the *Allow wall overlap* row is gone, and
    `enableHazards` / `hazardWallOverlapAllowed` left every key list.
  - Hook DOM maze-on / maze-off; behaviour maze-on (the toggle row records `{}`, since unticking deletes `exists`) and
    maze-off (`{exists: ["hazards"]}`).
  - Section sha256:

    | mode | old | new |
    |---|---|---|
    | gridGrowth | `54a3dbb5…` | `eba7fd1f…` |
    | sphereGrowth | `1926221e…` | `ad4d542c…` |
    | shuffledSpiral | `00d4f3f8…` | `442333bd…` |
    | topDown | `25faf483…` | `b554d9ce…` |
- **Files outside the brief's list**, each OK'd by the planner:
  - `apworldEditor/slotInitialise.js`, `regionGenerationFlow.js`, `slotInitialise.test.js` and
    `testCases/apworldEditorTests.js`: the `effectiveHazardOpts` callers.
  - `regionGenerationRun.js`, `regionRegenerate.js` and `procgenPipeline/worldContent.js`: A plus (3).
  - `apworldEditor/existsJobContent.test.js`: NEW, A's pins.
  - `procgenCore/regionGenerationForm.js`: one comment drops the `effectiveHazardOpts` name. No module is added, so
    SHIPPING should not move (to quote from JSUT).
  - `procgenPipeline/procgenPipelineEngine.test.js`: its old-switch growMaze rows now build through the pack.
  - Docs: user `procgenPipeline.md`, `pipeline-presets.md`, `modules/apworldEditor.md`.

CI at the exact tip `5f4dc0e093`: see §5.

## 4. Follow-up (named, not done): the dead `hazardOpts` channel

No builder sets it (pinned: `presetRun.test.js` "no builder hands the engine hazardOpts…"), and the maze does not read it.
Measured `git grep -a -l hazardOpts` at `5f4dc0e093` (shared excluded) = **39 files**. (My first report said "30"; that
was an estimate.)

- Source plumbing (10): `procgenPipeline/procgenPipelineEngine.js`, `sphereSteps.js`, `topDownSteps.js`,
  `apworldEditor/rulesDocOps.js`, `regionRegenerate.js`, `regionGenerationRun.js`, `regionGenerationFlow.js`; and
  comments in `slotInitialise.js`, `mazeRoom/mazeRoomLibrary.js` and `mazeHazardsGen.js`.
- scripts/procgen drivers (8): `check-cloudberry-embed.mjs`, `check-region-library-roundtrip.mjs`,
  `check-region-library-ui.mjs`, `check-spiral-byteidentity.mjs`, `check-spiral-steps-ui.mjs`, `sphere-step.js`,
  `spiral-step.js`, `topdown-step.js`.
- In-app testCases (7): `apworldEditorTests.js`, `cloudberrySubstrateTests.js`, `discoveryModeTests.js`,
  `mysteryPlaybackBotTests.js`, `playbackBotTests.js`, `taswBlockModeTests.js`, `textAdventureWrapperTests.js`.
- Unit tests (12): `apworldEditor/regionGenerationFlow.test.js`, `rulesDocOps.test.js`,
  `mysteryArchipelago/mysterySubstrateLibrary.test.js`, `mazeRoom/mazeHazardsPack.test.js`,
  `procgenPipeline/presetRun.test.js`, `procgenPipelineEngine.test.js`, `regionGeometry.test.js`,
  `regionLibraryLoader.test.js`, `sphereSteps.test.js`, `spiralLibrary.test.js`, `spiralSteps.dataset.test.js`,
  `textAdventureSubstrateWrapper/textAdventureRoom.test.js`.
- Docs (2): `docs/json/developer/procgen/maze.md`, `docs/json/modules/apworldEditor.md`.

Removing it changes the APWorld regenerate op's shape (`rulesDocOps` validates `hazardOpts`) and the provenance
`regionGenerationFlow` returns.

## 5. CI at `5f4dc0e093` (the exact tip)

- **ut** `unittests` push **47600282729**: success.
- **JSUT** push **47600282686**: success.
  - Suite vitest (unfiltered) **33010 passed, 0 failed** (base `44937556d4`, run 47584037333: 32995; +15); slow battery
    481/481.
  - Producer `--check`s, headless procgen gates (2 shards) and every browser gate shard: success.
- **Per-file JSUT, tip vs 47584037333** (from the shard job logs; 1670 → 1671 files). Every file's count is equal except
  `apworldEditor/existsJobContent.test.js` new (11), `mazeRoom/mazeHazardsPack.test.js` 29 → 31,
  `mazeRoom/mazeRoomLibrary.test.js` 15 → 16 and `procgenPipeline/presetDefs.test.js` 50 → 51 (= +15).
- **The enumerators, before → after.**
  - mazeSerializer `MAZE_FILES`: `mazeRoom/` top-level `.js` 168 → 168, file 181 → 181.
  - bindingContract `SHIPPING`: no module added (the one procgenCore hunk is a comment); `bindingContract.test.js`
    146 → 146.
  - The docLinks census: `docLinks.test.js` 15 → 15, `docsRender.test.js` 50 → 50.
  - storageCensus: 9 → 9.
  - presetDefs / shipped definitions: 50 → 51 (the new "no shipped definition carries the old switch" row; the roster of
    definitions is unchanged).
  - The pipeline UI tests: `procgenPipelineUI.test.js` 69 → 69 (fixtures re-recorded, §3).
  - The generated registry: `generated.test.js` 55 → 55, `registryShape.test.js` 24 → 24; the maze's
    `defaultProcgenParams` lost the two keys.
  - The C0 corpus: `mazeDerivationStatus.test.js` 16 → 16 (126 derived rooms).
- **train_only** dispatch **47600287721**: success — Train-tier Vitest shards 1/3, 2/3 and 3/3 success.
- **TT** `test-templates.yml` dispatch **47600289978**: success. ALTTP spoiler and regression, multiclient, every on-push
  substrate batch (fast, incremental, playback-bot, seedling-js, seedling-js-solver, seedling-wasm, apworld, plus fast
  and incremental bundled), and every batch's **Budget headroom** step: success.
- **apworld batch** `test-substrates-manual.yml -f batch=apworld` **47600329275**: success, **142/142 PASSED**, 0
  non-PASS (job 145926877931's `[PROGRESS]` lines).
- No tutorials batch was run: no walk or testCase touches the hazard control (`grep -a` for "Enable hazards", the
  hazard-fields class and `hazardCount` over the testCases and tutorials).

## 6. Order and what is left

Built on `haz1`, which rides in train 312 with train B. Main is NOT merged yet: the planner gives the cue when 312 lands.
Then merge main once, and re-measure on 312's main: the derived-table md5 (js-33: `2b3ff8e3` after 311), SHIPPING, the
C0 corpus pins and the producer `--check`s. The landing ask goes to the maintainer on the merged tip.
