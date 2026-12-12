# BOUNCE-1 — as built: the demo bounce pack captures zone 0 (×3), and the spiral reach refusal

Session content-sets-bounce1 (Opus), 2026-12-07. Planner concept-library-content-planning-11.
Worktree `~/CC/Archipelago-CC-wt-bounce1`, branch `bounce1`, base the frozen D3 tip
`4a674d3148` (D3 = TRAIN 323 was not yet on `origin/main` `03813d65f1` at start). The merge with main
waits for the planner's word after 323 lands.

**Tip `c1215f7705`** (pushed to the fork, `origin/bounce1`):

| commit | what |
|---|---|
| `0d237e92d7` | pack: `make-demo-bounce-pack.mjs` appends `capture(0, 'bn_stack', 'Bounce Stack')`; regenerated; preset bounce ×3 |
| `c1215f7705` | `spiralSteps.js` refusal + `regionLibraryValidator.js` warning + vitest rows + the Seedling knob rows |

## Rulings carried

- ⚖ the maintainer (via user-decisions-liaison-10, 18:19Z): "Capture zone 0, 3 rooms"; "Yes, refuse them", with the
  validator **warning** (never an error).
- ⚖ the maintainer (18:38Z): the entry name "Bounce Stack" OK'd. Internal id `bn_stack` (planner; named after the
  fixture `bounceStack`, like its siblings `bn_tower` ← easyTower, `bn_fork` ← fork), not BOUNCE-0's `bn_right`.
- ⚖ the maintainer (19:02Z): the pack warning is shown in the panel; the Seedling playthrough-atlas spiral: "Keep refusing".

## 1. The pack (a1)

- Pure append: `bn_tower` and `bn_fork` are byte-identical; `bn_stack` (zone 0, the no-input bounce stack)
  carries `loc_arrow` = **Right arrow**, 4 sides, 1 location slot.
- **Moved ids (complete):** `demo-bounce-pack-0b3f5b39` → **`demo-bounce-pack-22aec231`** in
  `frontend/region-libraries/demo-bounce-pack.json` (library_id + provenance.content_hash),
  `region_library_files.json` (+ `entry_count` 2→3) and `presetDefs.js` (+ `count` 2→3);
  `presetDefs.test.js` count 2→3. `git grep -a 0b3f5b39` → **0 hits**. The maze id (D3's) untouched.
  `pipeline-presets.md` carries no id or count: unchanged (planner).
- Text: preset description "Demo Bounce Pack ×2" → "×3"; pack and index descriptions "Two …" → "Three …",
  and "2 (location) slots each" → "1–2 …", because bn_stack has one slot. Maker header: one sentence that the
  spiral KEEPS captured items (its "ignored at placement" holds for sphere growth only); the oneLiner is
  unchanged, so `instruments.js` did not move (`generate-procgen-reference --check` ALL MATCH).

## 2. The refusal (c)

`spiralSteps.js` `stepCompile`, after the unplaced-goal check, calls the exported `unreachableSentence(rulesJson)`:
`makeRulesDocReach(rulesJson, { shuffled: [], undecided })([])` (Generate.py's full-accessibility all-state).
On any unreachable location it throws one sentence: the locations (capped at 8, "and N more"), the gate
items (`itemNamesInDocument`) that neither the pool, the starting items nor an event supplies, and any
endpoint the evaluator could not decide (named, never counted as reached). It then adds "Every item a rule gates on must
be in the pool", plus the library-entry hint only when the spiral has a library source. The panel shows it as
`ERROR: <message>` (`procgenPipelineUI` `_runGeneration`).

Red control (the old two-entry pack, the base's bytes, count 2), seed 1:

> shuffled spiral: 1 location(s) can never be reached, even holding every item of the pool
> (region_0_1__loc_right); the rules gate on item(s) no region of the world carries: Right arrow. Every item a
> rule gates on must be in the pool — a library entry keeps its captured items in a spiral, so its pack must
> carry every item its rules gate on

(On D3's base only `loc_right` remains: the maze residual is D3's, as BOUNCE-0 predicted.)

### Its second catch: the Seedling playthrough-atlas spiral

`flashSeedlingAtlasKnob.test.js`'s spiral row (maze 2 + flash_seedling 1, items key_blue + victory, atlas picker set to
the PLAYTHROUGH atlas) went red: its rooms gate on **Progressive Swim** (conch/feather), and the pool did not have it.
Over seeds 1–20 the playthrough spiral is refused **14/20**; the starter atlas 0/20. With `'Progressive Swim': 1`
both are 0/20. What a panel user sees at seed 1:

> ERROR: shuffled spiral: 2 location(s) can never be reached, even holding every item of the pool
> (region_1_0__key_blue_pickup__4_0, region_1_1__Victory_pickup__6_0); the rules gate on item(s) no region of the
> world carries: Progressive Swim. Every item a rule gates on must be in the pool

The test's spiral row now puts `'Progressive Swim': 1` in the pool (sphere row byte-identical), and a new row
pins the refusal: playthrough atlas, no swim, seed 1, expects the throw naming Progressive Swim (js-35's
conditions; the hunk was forwarded to js-35 and hammer-23 for the Rule-7 carry).

### The validator warning

`regionLibraryValidator.js`: `uncarriedGateItems(library)` lists, for each content entry, the gate items (the
`clear_set` of every obstacle referenced by a location path or `exitPaths`, plus `access_rule`/`exitRules` items) that
no entry of the same pack carries as a captured `item`. One warning per entry; `ok` is never affected.

| pack | warnings |
|---|---|
| demo-bounce-pack-22aec231 | 0 |
| demo-maze-pack (procedural) | 0 |
| demo-cloudberry-pack | 2: `cb_jetpack`, `cb_jetpack_flyblob` → "Jetpack" |
| old bounce pack (control) | 2: `bn_tower`, `bn_fork` → "Right arrow" |

Printed text, e.g.: `entry "cb_jetpack" gates on "Jetpack", which no entry of this pack carries — fine for sphere
growth, which reassigns items; a shuffled spiral keeps each entry's captured items, so a spiral world built from
this pack alone cannot reach what it gates`. **The panel shows it** when a served pack is ticked
(`procgenPipelineUI.js` `this.warning = "Region library '<file>': " + warnings.join('; ')`); applying a preset
does not (`resolveLibrarySelection` forwards only id-drift warnings). The maintainer ruled: keep it in the panel.

### `presetRun.js` `oracleErrors` = null for spiral

The refusal makes the gap **moot for reachability**: every spiral world that reaches `runPresetHeadless`'s return
has passed the all-state reach, so the slow row's `if (r.oracleErrors)` skip no longer hides an unbeatable spiral.
It does not make `null` mean "checked clean", and topDown / entranceShuffle / gridGrowth have neither. No edit.

## Proof

- All-state reach, `library-spiral-demo`, seeds 1–50: **50/50 clean**, 0 unreachable, "Right arrow" in the pool 50/50.
- `Generate.py`, seed 1, default accessibility (template: full 50 / minimal 0): **rc 0**. Pool {Right arrow 1, Left
  arrow 1, Springs 1, Region Library Filler 8, Blue platforms 1, Victory 1}. Dirt reverted (`preset_files.json`
  +23/−1 checked out; the temporary `worlds/` and `frontend/presets/` dirs removed).
- **The refusal fires 0 times over all 27 shipped presets** at the tip: 26 generated headless;
  `cloudberry-sphere-demo` (heavy) by code path: `presetDefs.js:110` `mode: 'sphereGrowth'` → `presetRun.js:813`
  `runSphereToStep` (spiral is only `:818`) → `sphereSteps.js:482`, which imports nothing from spiralSteps.
  At the merge SHA: TBD (planner's word).
- Old pack refused **50/50**; `spiralReachRefusal.test.js` red-control row FAILS with the throw removed (mutation
  measured), and passes 2/2 restored.
- `presetDefs.generate.slow.test.js` green: the slow files on the grep, 7 files / 110 tests, 888 s
  (library-spiral-demo 10 ms / 7 ms).
- `check-region-library-roundtrip.mjs`, `check-region-library-sphere-roundtrip.mjs`, `…-sphere-roundtrip-maze.mjs`: PASS.
- Bounded vitest: 79 files / 2027 tests (every test importing spiralSteps / presetRun / the validator / the pack,
  plus procgenDocs). Only red: the knob row, since fixed. The 3 no-wasm ENOENT suites are environment (no
  `--with-wasm`). After the final edits, the 18 touched/consumer files: 648/648.
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files; closure ∩ diff = ∅. No committed preset moved.
- No browser run (`check-region-library-ui` left to CI per planner).
- CI at the tip, **dispatched** (the branch push triggered no runs): JSUT `47900366778`, ut `47900368583`,
  TT `47900370529`. Base JSUT at `4a674d3148`: `47774644601` / `47774542471`. Results: see the planner's packet.

## Overturned in the brief

- §In scope 1: the id `bn_right` → `bn_stack`. Also the pack/index slot text had to change ("1–2 slots"),
  beyond "×3".
- §In scope 2: the refusal's blast radius is wider than "every shipped preset". It also refuses the Seedling
  playthrough-atlas spiral (14/20 seeds), a reachable panel configuration, and that needed a Seedling test edit
  (ruled; it rides in this train).
- §In scope 2: the validator warning reaches the panel (ruled: keep).
- §Gates: a fresh-branch push of `bounce1` started no CI run; all three were dispatched.

## At the merge SHA (2026-12-08)

`bounce1` tip **88295411cf** = merge of `origin/main` **3586a3d691** (train 331, D3 landed) into 8b5ebf4626, with 0
conflicts. Pushed without force.

- **Spiral refusal:** 0 fires over 26 generated SHIPPED_PRESETS, plus `cloudberry-sphere-demo` (sphereGrowth; its own
  `stepCompile`), so 27/27.
- **library-spiral-demo seeds 1–50:** 50 clean, Right arrow in the pool 50/50.
- **Red control:** the old pack `0b3f5b39` is refused 50/50 (`region_0_1__loc_right`, Right arrow). The old id has 0
  hits.
- **Engine closure:** md5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files); closure ∩ diff = ∅.
- **Local checks:**
  - bounded vitest: 16 files, 637/637;
  - 3 region-library round-trips: PASS;
  - `generate-procgen-reference --check`: MATCH;
  - Generate.py seed 1 (full accessibility): rc 0, and its rules are byte-identical to the pre-merge dump. Dirt was
    reverted.
- **CI at 88295411cf:**
  - ut 48030613520 ✓;
  - JSUT 48030613259 ✓ (3 shards 1649 files / 33465 tests; slow 52/497, the same as main);
  - TT 48030614546 ✓ (every HEADROOM OK, max seedling-wasm 55%);
  - train_only 48030619833 ✓ (59 files / 192 tests, the same as main 48015326954).
- **JSUT per-file delta vs main's run 48015324763 at 3586a3d691:**
  - `spiralReachRefusal` +2 (new);
  - `flashSeedlingAtlasKnob` 7→9;
  - `regionLibraryValidator` 26→29;
  - `apworldEditor/regionRegenerateLibrary` 258→268. That file is not in the diff. Its rows are derived as served entry ×
    committed region of the entry's substrate, so `bn_stack` enrols 10 rows: the `four` doc, p3 and p4 ×
    `region_{1_0,2_0,2_1,1_1,0_1}` (bounce). They are listed verbatim by a local verbose run, 268/268.
