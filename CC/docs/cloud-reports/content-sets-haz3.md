# Content sets HAZ-3: the dead `hazardOpts` channel removed

Branch `haz3` on the fork, worktree `Archipelago-CC-wt-haz3`, built on origin/main **`054334110062cc8882720af390748be5664d09e6`**
(train 313, HAZ-2). Planner: concept-library-content-planning-10. Session: HAZ-3 (Opus). Shared not touched.

⚖ the maintainer's rulings, verbatim:
- 2026-12-06T07:14:14Z (uuid aee3e912), Q1 **"Remove dead hazardOpts (Recommended)"**: *"HAZ-2 left the hazardOpts
  setting as an empty pass-through in 39 files (10 source, 8 scripts, 7 test cases, 12 unit tests, 2 docs; I counted 39
  on main). Small, low-risk, no change a player can see."*
- Standing (HAZ-2, 2026-12-05, uuid f4faf8d0): *"I don't want to add code for backwards compatibility."*

Planner rulings: §4(c) ACCEPTED (a malformed key, once refused, is now ignored; not player-visible). The 2 generated
files may be committed. The generic-key pin is accepted. The pre-existing reds below are follow-ups, not this slice's.

## Commit

| SHA | What |
|---|---|
| `6f09cc846e` | 39 files: every `hazardOpts` reference removed; + the regenerated `docsIndex.js` and `docs/json/developer/procgen/README.md` index (maze.md word count). 41 files, +56/−114, 0 gitlinks |

## 1. What was built

- `git grep -a -i hazardopts` (any spelling, `hazard_opts` included) = **0** at the tip (39 files / 84 lines at base).
- **No positional parameter moved.** Every use was a key in a destructured object parameter or an object literal:
  `buildSubstrateRegion({…})`, `buildSphereProceduralRegion({…})`, `realiseSphereNodes` / `realiseOneSphereNode` /
  `realiseSphereBatchGen` (the trailing options object), the grid/sphere/spiral/top-down configs, `generateRegion`'s
  spec → `applyContentModules(world, { consumableTileOpts }, rng)`, `regenerateRegionEntry({…})`,
  `sphereSteps.growConfigFrom`, `topDownSteps`, the apworld provenance, and the op field. Scripts and testCases passed
  it only as an object key; `node --check` holds for all 13 touched testCases/scripts files.
- The apworld `regenerate-region-sidecar` op's validator (`rulesDocOps.js`, "`hazardOpts` is an object or null")
  is gone with the key. **Before = refused by name, after = ignored.**
- Docs: `maze.md` (the left-over-plumbing paragraph), `modules/apworldEditor.md` (the op shape, the provenance shape,
  the Generate note). Comments that named the old `hazardOpts.enabled` switch now name `enableHazards`.

## 2. Recorded / committed outputs (brief item 3): nothing moved

| | base | tip |
|---|---|---|
| engineMd5 (`--print-engine-closure`) | `8626ed2f79ca3dd501c2df8e0777e469` (42 files) | same; closure ∩ diff = ∅ |
| derived table `seedling-playthrough-derived-rules.json` | `2b3ff8e34a8d3c575be42263b5954f20` | same |
| md5 over every tracked `frontend/presets` file | `886f4202f9e4fea2af611f1642f84a08` | same |
| generated reference | — | only `docsIndex.js` + the README index (word counts 596315→596302, 28707→28694) |

## 3. Old saved state (brief item 4), measured

With a throwaway probe test (deleted afterwards), using the literal key:
- a `regenerate-region-sidecar` op with `hazardOpts` = `3`, `"x"`, `null`, `{}`, `{enabled: true, count: 3,
  wallOverlapAllowed: true}` → accepted, document byte-equal to the op without it, same description;
- `buildRunFromState` on a stored state carrying `hazardOpts` (top level and in `params`), in all four modes → no
  error, the run byte-equal, and the run carries no key.
Nothing a player sees changes. The durable pin, `rulesDocOps.test.js` *"⛓ HAZ-3 — a key the op does not name (a
removed option bag, any value) is ignored: the same document, the same words"*, uses a generic key
(`retiredOptionBag`) so the zero-hit grep holds.

## 4. Tests: per-file moves

- `mazeRoom/mazeHazardsPack.test.js` **−1**: deleted *"a plan is placed the same with or without the old option bag
  beside it"*; *"no plan, no hazards and no draw"* is kept, handed `{}`, and retitled.
- `procgenPipeline/procgenPipelineEngine.test.js` **−1**: deleted *"growMaze handed the old hazardOpts (enabled) places
  none…"*; `growHazards` lost its now-unused `extra` parameter.
- `apworldEditor/rulesDocOps.test.js` **+1** (the pin above; one `expect` line dropped from *"malformed optional
  fields"*, ±0).
- `presetRun.test.js`: the HAZ-2 test kept, minus its `not.toContain('hazardOpts')` assert, retitled (±0).
- Everything else: a fixture key only (±0).

## 5. Gates (local, at the build)

- Bounded vitest: `procgenPipeline/` + `apworldEditor/` whole + `mazeHazardsPack` + `procgenDocs/` + quickLaunch
  `moduleDocsPins` + `scripts/procgen/ciDocsOnly` + every touched test: **108 files / 3246 tests passed**.
- C0 / refuse-gates corpus pins: `mazeExportRefusal.slow` (rule_gate 83, corpus 126, obstacles 733) green;
  `mazeExportRefusal` + `mazeDerivationStatus` 47/47.
- `check-sidecar-fields` ALL PASS (2519 entries, 11 substrates); `generate-procgen-reference --check` all match after the
  regenerate; `check-procgen-docs` ALL CHECKS PASSED; `report-pack-provenance` rc 0; `check-spiral-byteidentity` ALL PASS.
- `ci-producer-checks`: 100 rows run, 99 rc 0, 1 skipped (r7-ends-meet, standing). The one red was the battery's
  TREE-MOVED row, and it was mine: I regenerated the 2 docs files while the battery ran. Afterwards the modified set was
  exactly 39 + those 2. CI re-runs the battery at the tip (below).
- `check-cloudberry-embed`: not run locally (needs the fetched site, `frontend/external/cloudberry/`).

### Pre-existing, found by HAZ-3 (each reproduced in a throwaway detached tree at `0543341100`; not fixed here)

1. `scripts/procgen/check-region-library-roundtrip.mjs`: `Generate.py` →
   `Fill.FillError: Could not access required locations for accessibility check. Missing: [region_1_0__region_1_0__slot_0__0_5]`
   (the same location at base).
2. `scripts/procgen/check-region-library-ui.mjs` and 3. `scripts/procgen/check-spiral-steps-ui.mjs`: both die in node
   before any browser: `WorldContentError: world content: the default content pack(s) [maze] were not preloaded
   (preloaded: []): this process builds a world synchronously, so it must await preloadDefaultContent (after its
   substrate libraries register) before it builds`. The scripts never await `preloadDefaultContent`. They ran under the
   box lock against this worktree on its own port.

## 6. Overlap with step-2 (`origin/lab-maze-export-derived-rules` @ `e4820f99b0`)

Merge-base = `0543341100`. Step-2's 12 files ∩ ours = ∅, and step-2 adds no `hazardOpts` line. `mt.sh` origin/main ×
step-2: clean. Trial merge-tree of the tip × step-2: generated-only conflicts (`docs/json/developer/procgen/README.md`,
`procgenDocs/generated/docsIndex.js`); resolve them by regenerating. Tip × origin/main: clean.

## 7. CI at the exact tip `6f09cc846e1aea635b75e46b591929e5f9a893bb`

All green at `6f09cc846e`:

| Gate | Run | Result |
|---|---|---|
| ut (push) | 47623396796 | success (Python legs skipped: no Python touched) |
| ut (dispatch, full_matrix) | 47623440396 | success |
| JSUT (push) | 47623396987 | success: 18 jobs success, 2 skipped (already-green guard, train tier); includes Producer --checks, headless procgen gates, every browser-gate shard |
| train_only (dispatch) | 47623438589 | success, train shards 1/3, 2/3, 3/3 |
| TT `test-templates.yml` (dispatch) | 47623436543 | success: every on-push substrate batch (fast + bundled, incremental + bundled, playback-bot, apworld, seedling-wasm, seedling-js, seedling-js-solver), ALTTP spoiler & regression, multiclient |
| cloudberry-e2e | — | did not fire at this tip; `check-cloudberry-embed` not run (needs fetched site) |

**JSUT per-file counts** (job logs, ANSI stripped, `✓ <file>.test.js (N tests)`), tip 47623396987 vs base 47613305966
(train 313's `js-land` run at `0543341100`; main's own push run took the already-green skip): 1672 files on both
sides; exactly three move, as listed in §4: `rulesDocOps.test.js` 126 → 127, `mazeHazardsPack.test.js` 31 → 30,
`procgenPipelineEngine.test.js` 218 → 217.

**Enumerators**, before → after: mazeSerializer `MAZE_FILES` unchanged (tracked files under `mazeRoom/` 241 → 241;
`mazeSerializer.test.js` 181 → 181 tests); `bindingContract.test.js` 146 → 146; `docLinks.test.js` 15 → 15;
`storageCensus.test.js` 9 → 9; `presetDefs.test.js` 51 → 51, `presetDefs.generate.slow.test.js` 28 → 28;
`procgenDocs/generated.test.js` 55 → 55. The generated registry (`registry.js`, `capabilities.js`) is not moved; only
`docsIndex.js` and the README index (word counts).

## 8. Next

Follow-ups for the planner: the three pre-existing script reds in §5. Nothing else is left of the channel.

## Re-merge after train 315 (HAZ-3R, 2026-12-06)

- Merge `ee044b55289086c963822d2a2925c685468bd611` = `haz3` `6f09cc846e` + `git merge --no-ff` of origin/main
  `72beaf4af1951528e8e03261e08ac3dec3aeb799` (after train 315, tile-k-arm-prime). CLEAN, no conflict, no regen.
- `git diff 72beaf4af1 ee044b5528` is **byte-identical** to `git diff 0543341100 6f09cc846e` (41 files, +56/−114);
  no committed preset moves vs main.
- `git grep -a -i hazardopts` = 0 hits (K added no use).
- engineMd5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files) at the merge; the 42 closure files are byte-identical at main
  (`git diff --quiet` over them) → main's engineMd5 is the same; closure ∩ the 41 = ∅.
- `generate-procgen-reference --check` rc 0; `check-procgen-docs` ALL CHECKS PASSED; `ci-producer-checks --jobs=4`
  100 run / 0 red / 1 skipped / 0 known-red, tree unchanged (5m39s).
- Bounded vitest: `apworldEditor/` + `procgenPipeline/` + every touched test + `mazeExportRefusal` +
  `mazeDerivationStatus`: 100 files / 2787 tests passed; `mazeExportRefusal.slow` (slow config) 1/1.
- Corpus pins at the merge: rule_gate **83**, corpus **126**, obstacles **733** — unchanged; main's values identical
  (the pin files are untouched between `0543341100` and main, and K's preset changes did not move them).
- Pushed `haz3` 6f09cc846e..ee044b5528 (fast-forward). CI at ee044b5528: ut push 47687875720, JSUT push 47687875771,
  TT dispatch 47687880209, `train_only` dispatch 47687882893.
