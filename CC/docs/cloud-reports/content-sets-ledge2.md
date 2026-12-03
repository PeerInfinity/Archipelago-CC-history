# Content sets LEDGE-2: the `ledges` pack turns its ledge (`rotate: "quarter"`); `tile_kinds_demo` re-recorded

As built. Branch `ledge2`:
- `a15928e9e4`: data, the preset and tests (on `origin/ledge1` `ea702956e6`);
- `97b9437025`: docs and the regenerated docs index;
- **`4dd93fc5f9` (the tip):** the one merge of `origin/main` `c175c0e7b7` (train 270, which landed LEDGE-1), announced to
  the planner first.
  - The only conflicts were the generated docs index (README's `GENERATED` region and `docsIndex.js`). Both were resolved
    by taking main's side and regenerating; what remains is word counts.
  - `git diff --name-only origin/main` is this slice's 10 files.

No code changes. No engine-closure file is touched. Gitlinks 0.

⚖ the maintainer, 2026-12-01 (via user-decisions-liaison-8):
- Q1 "A per-spot pick (Recommended)";
- Q2 "Keep its direction (Recommended)";
- "Land ea702956e6" (LEDGE-1);
- "Next: LEDGE-2".

⚖ js-28 (the gate owner) said yes: LEDGE-2 rides as its own train, alone, after LEDGE-1 (train 270). Quoted:
> "No overlap. I checked train 269 (21f8bf7bf1), LEDGE-1 (ea702956e6), chest A (land/rules-chest-a), wasm-adopt-apchest
> and SC1 (df0470b218) against origin/main: none touches frontend/presets/tile_kinds_demo/ or frontend/packs/ledges/."

## The change

- **`frontend/packs/ledges/structure/manifest.json`:**
  - `ledges:terrain/ledge` gains `rotate: "quarter"` (base `dirs: ["S"]`).
  - Its `_comment` says the generator turns each placement.
  - ⚠ The design (§ 1.4) spoke of "two `_comment`s". Only this one said per-placement dirs "would need a pack field".
- **`concepts/manifest.json`:** the ledge's description said "jump down onto it from the north". It now says "from one
  side (the way its chevron points)". The planner accepted this. The producer `--check` stays OK.
- **The preset:** `tile_kinds_demo` re-recorded with `make-seedling-spiral-room-preset.mjs --state=tile-kinds-demo`.
  - That JS producer is this preset's recipe. Generate.py and the minimal-spoilers recipe do not apply (planner: fine).

## The measured delta (a parsed-JSON diff, keyed, old preset → new)

| | Design § 5.2 expected | Measured |
|---|---|---|
| Ledge cells | the same 17 | **the same 17** ✅ |
| Ledge dirs | N 7, W 5, E 3, S 2 | **N 7, W 5, E 3, S 2** ✅ (were S 17) |
| Rugs / pillars | 13 / 18 | 13 / 18 ✅ |
| `entry_gates` | 51 | 51 ✅ |
| Every top-level key except `preset_sidecars` (regions, logic, `sphere_log`, `procgen_metadata`, items) | equal | **equal** ✅ |
| `longestShortestPath`, all 9 rooms | equal | equal ✅ |
| The 3 classic rooms | unchanged | unchanged ✅ |
| What moved | the 6 scattered rooms' `tileKinds[].dirs` + `entry_gates`; every cell the same | the same, **plus one pillar**: BlackCastle (6,6) → (11,10), so 2 `tiles` entries |

Per room, after:
- Overworld: N, E, N;
- WhiteCastle: N, E, W;
- BlackCastle: S, N, E;
- WhiteCastleVault: W, N, N;
- WhiteCastlePreVaultPeek: W, W, S;
- CreditsRoomFarSide: N, W.

### The pillar, attributed (the planner's condition for accepting it)

A console probe was added temporarily in `placeTileKinds`. It logged every law-checked try in BlackCastle, with and
without `rotate`, and was reverted by `git checkout` before anything was committed.

| Slot | Before (fixed S) | After (`rotate: "quarter"`) |
|---|---|---|
| 0 | ledge (5,8) S kept | ledge (5,8) S kept |
| 2 | pillar (9,11) kept | pillar (9,11) kept |
| 3 | ledge (1,9) S kept | ledge (1,9) **N** kept |
| 4 | pillar (15,7) kept | pillar (15,7) kept |
| 5 | ledge (11,11) S kept | ledge (11,11) **E** kept |
| 7 | pillar **(11,10) → `cuts-off-floor`**, then (6,6) kept | pillar **(11,10) kept** |

- Slot 7's ranking is unchanged, and (11,10) is its first cell.
- While the ledge at (11,11) faced S, (11,10) was its only way in, so walling it broke law (a).
- Turned E, the ledge is entered from (10,11), so the pillar holds at (11,10).
- This is the laws working as designed, not a defect in LEDGE-1's pick. The design's § 5.2 row (in `NewDocs`) now carries
  this correction.

## The tests

- `tileKindsDemoWorld.test.js`:
  - `:132` is now "the baked `dirs` is one of `kindRotations(terrainOf(kind))`" (was: equals the pack's `dirs`);
  - a new row: the pack declares more than one turning, and ≥ 2 distinct ledge `dirs` occur.
  - The play row (`:164`) holds as written.
- `mazeLedgesPack.test.js` (⚠ not in the brief; the planner accepted it):
  - the row "exists: [ledges] → exactly its terrain entries" went red: `generatedTileKinds` now carries `rotate`. Its
    expected object now includes `rotate`.
  - "fixed dirs" is retitled "base dirs".
  - New: the design § 6 `rotate` row (four turnings, one per way in, S first, at turn 0).

## Gates (local, in the worktree; first at `97b9437025`, re-run at the merged tip `4dd93fc5f9`)

- **Producers:**
  - the other 11 `make-seedling-spiral-room-preset` states: `--check` OK;
  - `ci-producer-checks`: 100 run, 0 red, 1 skipped (the standing `plan-seedling-r7-ends-meet` wasm arm).
- **Docs and sidecar checks:**
  - `check-sidecar-fields`: ALL PASS, 2498 entries (= LEDGE-1's), 0 issues;
  - `generate-procgen-reference --check`: match, after regenerating;
  - `check-procgen-docs`: ALL CHECKS PASSED.
- **The engine closure:** engineMd5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files); closure ∩ diff = ∅.
- **Other presets:** `ledges:terrain` appears in only one committed rules file, `tile_kinds_demo`.
- **Bounded vitest:** `tileKindsDemoWorld`, the 7 `mazeRoom` tile-kind files, `packStructure/` and `procgenDocs/`:
  18 files, 707 tests, green. The slow `oneWayTileKindsWorld` is green.
- **The roster sweep:** the grep sweep (270 files), `scripts/**/*.test.js` (171) and `sidecarFieldsRegistry`, 408 files
  in all. 391 are green.
  - **16 red, identical at bare `ledge1`** (re-run there): they need the wasm submodule or fixtures this worktree does not
    have. They are 14 `flashPanel/*` files, `seedlingDemo/jsRuntimeEncounterLegWalk` and `probeSeedlingErRetarget`.
  - **1 red under load:** `certifyEventLocations` timed out at 60 s in the parallel sweep and is 26/26 solo.
- **Spoiler test `tile_kinds_demo`:** PASSED. Its logged `sourceName` is `./presets/tile_kinds_demo/AP_1/AP_1_rules.json`
  (urlOverride), not a default preset. The one 404 is `AP_1_sphere_log.jsonl`: this preset never had one, because its
  sphere log is embedded.
- **`playback-bot-tile-kinds-demo` solo:** PASSED in 72.1 s.
- **Rosters:** unchanged base → tip. No preset, row, pack or enrolment was added or renamed.
- **Pytest:** not run, so there is no pytest dirt.

### The bot delta

Method: a scratch Playwright script (not committed) patched `MazeRoomVisualizer.prototype._planTilePath` in the page.
It recorded every in-room leg the Playback Bot planned, while the row ran via `?mode=test-substrates&testIds=…`. It
ran against the old preset and pack (checked out from `ea702956e6`, then restored) and against the new ones.

| | Legs | Steps | Legs entering a ledge |
|---|---|---|---|
| Old (all S) | 24 | 286 | 1: WhiteCastleVault (8,7), moving S |
| New (turned) | 24 | 286 | 1: **WhiteCastle (0,8), moving N** (a turned ledge) |

- Loop mode is off, so there is no loop count. The step total is the same.
- A bot leg now crosses a turned ledge. The old crossing at (8,7) is gone because that ledge now faces N.

## The shots (`content-sets-ledge2-shots/`)

- `lab-BlackCastle-1x.png`, `lab-WhiteCastle-1x.png`: the maze lab at 1× (`modules/mazeRoom/lab.html?preset=tile_kinds_demo&region=…&packs=furniture,ledges`).
  - BlackCastle holds S (5,8), N (1,9) and E (11,11), with the moved pillar right above the E ledge.
  - WhiteCastle holds N (0,8), E (14,9) and W (4,10).
  - Together they show all four turns. Each chevron is readable at 1× and points the way in, with the lip on the side
    you drop from.
- `region-map-fit.png`, `region-map-BlackCastle.png`, `region-map-WhiteCastle.png`: the Region Map panel (cells sized
  by level), fit and zoomed. The turned art draws there through the same overlay. At fit zoom the ledges are too small
  to see, while the pillars show as black cells.
- The script ran against this worktree's own server (port 8130, owner checked) and is not committed.

## CI at the final tip

Every check below ran at **`4dd93fc5f9`**, the exact tip.

| Check | Run | Result |
|---|---|---|
| unittests (push) | 46784220665 | success |
| JavaScript Unit Tests (push) | 46784220751 | success. `ci-vitest-summary`: suite 31659 passed / 0 skipped / 0 failed; slow battery 469/469 |
| TT, Test ALTTP Spoiler & Frontend Regression (dispatch) | 46784261590 | success. Every batch HEADROOM OK: playback-bot 244.2 s of 600 (41%), seedling-js 321.3 s (54%, the largest), seedling-wasm 272.6 s (45%), fast 209.9 s (35%), apworld 186.8 s (31%), seedling-js-solver 202.7 s (34%), incremental 132.9 s (22%) |
| ×8 `playback-bot-tile-kinds-demo` (`test-substrates-repeat.yml`) | 46784265657 | **Rate: 8/8 passed** (from the job log) |
| Seedling survey `route=both shards=12`, default bound (through 4.2) | 46784269652 | success: route-only 29/29 SOLVED, full 39/39 SOLVED |
| Seedling survey `route=both shards=12 through=end` | 46788544780 | success. Full: 250 steps, 226 SOLVED / 24 REFUSED, **0 movers per step** against main's `46766540354` (at `c175c0e7b7`, the merge base), comparing verdict, ticks, agreesWithKnown, refusal, replans, passes and goals. Route-only: 223 steps, 188 SOLVED / 35 REFUSED (main's run has no route-only arm to compare with). check-frontier rc=0 (15 pass, 0 fail), and `campaign-frontier.diff` is byte-identical to main's |

- `tile_kinds_demo` is not a survey subject: the survey walks the Seedling campaign, so 0 movers was expected.
- **No `train_only` run:** no touched file is in a train-tier or generator closure. The changes are data, two test files
  and docs.
- **Local, at the merged tip:**
  - the spoiler test PASSED (same `sourceName`);
  - `playback-bot-tile-kinds-demo` PASSED in 72.1 s;
  - the producers (all 12 states `--check` OK; `ci-producer-checks` 100/0 red/1 skipped), `check-sidecar-fields` (ALL
    PASS 2498), `generate-procgen-reference --check` and `check-procgen-docs` are all green;
  - bounded vitest: 20 files, 845 tests (adds `sidecarFieldsRegistry` and `presetDefs`); slow `oneWayTileKindsWorld`
    green;
  - engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`, unchanged on main; closure ∩ diff = ∅; gitlinks 0.
- Survey artifacts: `~/.cache/ledge2-survey/`.

## Landing

- ⚖ js-28: this rides as its own train, ALONE. The landing still needs the maintainer's OK bound to `4dd93fc5f9`, asked via
  content-8 and liaison-8.

## Next

- Design § 8 "Later" (not queued): the editor's rotate tool (Q3), a crossing demo room, the full yield on AP_7–9 as a
  CI job, and the `% n` kind pick.
