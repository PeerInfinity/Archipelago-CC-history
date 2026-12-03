# Content sets CROSS-1: one-way tile kinds prefer the room's routes, turned to face the travel; `tile_kinds_demo` re-recorded

As built. Branch `cross1`:
- `9e253bdf7c`: the code, the tests and the preset (on `origin/ledge2` `4dd93fc5f9`);
- `f057feb3fc`: docs and the regenerated docs index;
- `0b51f02f70`: the merge of `origin/main` `a1606a00ea` (train 275, which landed LEDGE-2). Fully gated (§ CI at the 275 tip).
- **`5760d038b0` (the final tip):** a second merge, of `origin/main` `10bab178cf` (train 276: fold + SC2 +
  solve-ahead), because 276 landed before the slot request. js-29 (the queue owner) asked for it, and the planner
  accepted it as merge-only.
  - Train 276 overlaps cross1 only in the generated docs index, again regenerated. The re-record was byte-identical again.
  - The only conflicts were the generated docs index (README's `GENERATED` region and `docsIndex.js`). Both were resolved
    by taking main's side and regenerating.
  - At the merged tip, the re-record of `tile_kinds_demo` was **byte-identical** to cross1's preset (`git status` clean).
  - `git diff --name-only origin/main...HEAD` is this slice's 10 files.

⚖ the maintainer, 2026-12-02 (via user-decisions-liaison-8, transcript 643493b9):
- Q1 "Ledges on the bot's routes (Recommended)";
- Q2 "Keep guard, longest only (Recommended)": law (c) stays as it is today, and **(c+) is not built**;
- Q3 "Launch CROSS-1".

⚖ Gate owner:
- js-28 checked the queue for overlap on `mazeTileKindsGen.js` and `tile_kinds_demo` and found none.
- js-29, who replaced js-28, wrote: "CROSS-1 is a preset train ALONE after 275 (LEDGE-2); re-merge on 275's main, then
  send me the slot request."

Design: the CROSS-D crossing design, § 2.3, option (b) only.

## The change

**`frontend/modules/mazeRoom/mazeTileKindsGen.js`** is outside the engine closure. A new export, `routeCells(world)`,
maps each cell on a room's routes to the directions travel enters it in:
- the route ends are the entrance, the exits and the items (`routeEnds`);
- the routes are one `findPath` (`excludeOtherExits`) for each ordered pair of ends;
- every inner step is recorded with the direction it enters the cell.

In `placeTileKinds`:
- `TILE_KIND_PASS_LAWS` carries a new data flag, `onRoutes: true`, on the one-way pass only. No pack or kind name
  appears in a code path.
- For that pass, the hashed cell ranking is split stably: route cells first, then the rest, each part keeping today's
  hash order. The slice is then capped at **`TILE_KIND_TRIES_PER_SLOT` (60)**.
  - "Capped at 60" in the design is **today's cap**: the existing constant is reused and nothing new was added.
- `firstTurnOf(turnings, travel, hashed)`:
  - The turn search starts at the first turning whose `dirs` meets a direction travel enters the cell in.
  - From there it goes round cyclically, as in LEDGE-1.
  - If no turning faces the travel, or the cell is off the routes, it starts at LEDGE-1's hashed start as before.
- Laws (a)–(d) are untouched. Law (c) still checks only the longest entrance–exit walk.
- Every other pass (rugs, pillars) keeps today's ranking. One pillar moved as a knock-on.
- Build time: about 445 ms before and about 590 ms after (+33%; it measured 516 ms at the merged tip). The route BFS
  runs once per room, and only when a one-way pass exists.

**The preset:** `tile_kinds_demo` was re-recorded with `make-seedling-spiral-room-preset.mjs --state=tile-kinds-demo`.
- Only `preset_sidecars` differs: `entry_gates` and `tileKinds` in the 6 scattered rooms, and `tiles` in BlackCastle.
- 17 ledges: W 6, N 6, E 3, S 2 (were N 7, W 5, E 3, S 2).
  - 16 of the 17 changed: 9 moved and 7 only turned.
  - 1 pillar moved.
- Logic, regions, the sphere log and every room's `longestShortestPath` are **equal to the control** (LEDGE-2's preset).

## Measured on the real build

| | LEDGE-2 (control) | CROSS-1 |
|---|---|---|
| Bot legs that enter a ledge (browser row, `_planTilePath` captured) | 1 of 24 | **4 of 24** |
| Ledge entries by the bot | 1 | **7** |
| Bot steps | 286 | **288** (+2) |
| Room-end pairs whose autopath steps on a ledge (offline) | — | **34 of 314, in 6 rooms** |
| Room-end pairs made longer than with no ledges | 3 | **5, +10 steps in all** |

- The crossing legs:
  - WhiteCastle (7,11)→(0,4);
  - WhiteCastleVault (15,4)→(8,8) and back (8,8)→(15,4);
  - CreditsRoomFarSide (5,9)→(4,0).
- The 5 longer pairs:
  - Overworld ×3;
  - WhiteCastlePreVaultPeek (7,11)→(14,11), 7 → 9;
  - CreditsRoomFarSide (4,0)→(5,9), 10 → 12. This is the bot's +2: a ledge right below the FarSide entrance sends the
    first leg round.
- WhiteCastleVault, PreVaultPeek and FarSide have one exit each, so law (c) is vacuous there. This is the cost the maintainer
  accepted with "Keep guard, longest only".
- The "(b) without (c+)" figures CROSS-D quoted (5 pairs, +10 steps; bot +2) were re-measured on this build and match.
- The bot's 24 legs captured at the merged tip `0b51f02f70` are **identical** to the pre-merge capture.

## Tests and pins

- **`mazeTileKindRoutes.test.js`** (new, 8 tests): `routeEnds`; `routeCells` on an open room (the perimeter, with
  E/S/W/N); a pillar reroutes the route; `firstTurnOf` units; and over 16 seeds the placed ledge sits on a route cell
  facing a travel direction. Also: deterministic with more than 4 distinct cells, and laws (a)–(d) holding at cap 4.
- **`mazeTileKindsGen.test.js`:** the pass-law row pin expects `onRoutes: true` on the one-way pass and on no other pass.
- **`tileKindsDemoWorld.test.js`:** a floor of ≥ 30 crossing autopath pairs in ≥ 3 rooms. It measures 34 in 6 rooms.
- **In-app row `playback-bot-tile-kinds-demo`:** a new condition, "the bot stepped onto a one-way ledge (N entries)",
  needing N ≥ 1. It reads `playback:snapshotUpdated` and counts deduplicated positions on a gated cell.
  - ⚠ **It under-counts by design: it sees 5 of the 7 entries.** A ledge entered on the step just before an exit is
    missed, because crossing the exit swaps the room before the snapshot. The two missed are the Vault's (15,5) and
    FarSide's (4,1). The comment in the row says so. ≥ 1 is what it guards.

**Mutants, all red:**

| Mutant | Result |
|---|---|
| R: route ranking removed | the routes row went red; the demo floor dropped to 25 |
| T: turn override removed | red; the floor dropped to 23 |
| In-app: every ledge's dirs flipped against travel | `the bot stepped onto a one-way ledge (0 entries)`, row FAILED |

After the in-app mutant, the preset was restored: `cmp` showed it equal and `--check` passed.

## Gates at the merged tips (local)

Run at `0b51f02f70` and again at `5760d038b0`, with the same results (the spoiler test, the row solo at 72.3 s with 5
entries, and the 24 captured legs identical each time).

- Producers: all 12 states `--check` rc=0. `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red.
- Engine closure: engineMd5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files), unchanged. Closure ∩ diff = ∅. Gitlinks 0.
- `check-sidecar-fields` ALL PASS (2502 entries). `generate-procgen-reference --check` all match. `check-procgen-docs`
  and `check-maze-lab` ALL PASSED. `node --check` on `playbackBotTests.js` passes.
- Bounded vitest: 22 files, 900 tests passed. These were the tile-kind files, the routes test, `tileKindsDemoWorld`,
  `packStructure`/`packResolver`, `procgenDocs/*`, `presetDefs`, `sidecarFieldsRegistry`, `gateRoster` and
  `rosterCategories`.
- Slow tier: `oneWayTileKindsWorld` and `needsTileKindsWorld` 2/2 green.
- Spoiler test `tile_kinds_demo` seed 1: PASSED. `sourceName: ./presets/tile_kinds_demo/AP_1/AP_1_rules.json (source:
  urlOverride)`.
- `playback-bot-tile-kinds-demo` solo: **PASSED in 72.3 s**, 5 ledge entries seen (the capture shows 7).

## CI at the final tip `5760d038b0`

| Check | Run | Result |
|---|---|---|
| unittests (push) | 46870951836 | success |
| JavaScript Unit Tests (push) | 46870951622 | success. `ci-vitest-summary`: suite **31980 passed / 0 skipped / 0 failed**; slow battery 469/469 |
| `train_only` JSUT (dispatch) | 46870947874 | success: Train-tier shards 1/3, 2/3, 3/3 |
| TT (dispatch) | 46870955132 | success. Every batch HEADROOM OK: seedling-js 339.1 s of 600 (57%, the largest), seedling-wasm 278.7 s (46%), playback-bot 230.3 s (38%), seedling-js-solver 220.0 s (37%), fast 203.2 / 215.9 s, apworld 174.8 s (29%), incremental 130.5 s (22%) |
| ×8 `playback-bot-tile-kinds-demo` | 46870951607 | **Rate: 8/8 passed** |
| Seedling survey `route=both shards=12 through=end` | 46870958988 | success. 253 steps, 230 SOLVED / 23 REFUSED, **0 movers per step** both against main's `46804342120` and against the 275 tip's `46856964239` |

## CI at the 275 tip `0b51f02f70`

Every check below ran at **`0b51f02f70`**.

| Check | Run | Result |
|---|---|---|
| unittests (push) | 46855848463 | success |
| JavaScript Unit Tests (push) | 46855848535 | success. `ci-vitest-summary`: suite **31907 passed / 0 skipped / 0 failed**; slow battery 469/469 |
| `train_only` JSUT (dispatch; the generator file is touched) | 46855842781 | success: Train-tier shards 1/3, 2/3, 3/3 all success |
| TT, Test ALTTP Spoiler & Frontend Regression (dispatch) | 46856958066 | success. Every batch HEADROOM OK: seedling-js 339.8 s of 600 (57%, the largest), seedling-wasm 248.1 s (41%), playback-bot 232.6 s (39%), fast 209.0 / 216.0 s (35–36%), seedling-js-solver 188.3 s (31%), apworld 134.6 s (22%), incremental 130.8 s (22%) |
| ×8 `playback-bot-tile-kinds-demo` (`test-substrates-repeat.yml`) | 46855848542 | **Rate: 8/8 passed** (from the job log) |
| Seedling survey `route=both shards=12`, default bound (through 4.2) | 46855876515 | success |
| Seedling survey `route=both shards=12 through=end` | 46856964239 | success. Full: 253 steps, 230 SOLVED / 23 REFUSED, **0 movers per step** against main's `46804342120` (at `88a2e6bd7a`), comparing verdict, ticks, agreesWithKnown, refusal, replans, passes and goals; the same 253 step keys on both sides |
| type check, Analyze modified files, Seedling wasm submodule (push) | 46855848479, 46855848505, 46855849023 | success |

- `tile_kinds_demo` is not a survey subject (the survey walks the Seedling campaign), so 0 movers was expected.
- `playback-bot-tile-kinds-demo` is `enabled: false`, so the playback-bot batch in TT does not run it. Its evidence is
  the ×8 and the local solo run.
- Survey artifacts: `~/.cache/cross1-ci/survey/`.

## The shots (`content-sets-cross1-shots/`)

- `lab-WhiteCastleVault-1x.png`: the maze lab at 1×
  (`modules/mazeRoom/lab.html?preset=tile_kinds_demo&region=…&packs=furniture,ledges`).
  - The bot's two Vault legs between the exit (15,4) and the item (8,8) cross the N ledge under the exit and the S ledge
    above the item.
- `lab-CreditsRoomFarSide-1x.png`: the N ledge right under the entrance (4,0) and the W ledge beside the item.
  - The bot's leg (5,9)→(4,0) crosses both.
  - The leg (4,0)→(5,9) goes round the entrance ledge (+2 steps).
- `region-map-fit.png`, `region-map-WhiteCastleVault.png`, `region-map-CreditsRoomFarSide.png`: the Region Map panel,
  fit and centred on each room. The panel opened through `panelManager` on `index.html?rules=…`.
- The script ran against this worktree's own server (port 8130, owner checked; stopped after) and is not committed.

## What the brief and the design got wrong

- **GEN-5 § 5/§ 9 and the CROSS-D brief:** law (c) is not "a ledge must not lengthen the walk". It guards only the
  LONGEST entrance–exit walk (`longestShortestPath`), and it is vacuous in single-exit rooms. CROSS-D § 1 overturned
  this; CROSS-1 builds on the correct reading.
- The in-app count is a lower bound (see above). The brief's pin "the bot entered ≥ 1 one-way tile" holds; an exact count
  would need a pre-swap hook in the visualizer, which is out of scope.

## Not done (out of scope)

Law (c+); any change to laws (a)–(d); the `% n` kind pick; a corridor preset; the editor rotate tool; the AP_7–9 yield
measurement (optional, B1 after-hours).
