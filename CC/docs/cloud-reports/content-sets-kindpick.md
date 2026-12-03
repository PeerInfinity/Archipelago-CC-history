# Content sets KPICK-1: the tile-kind pick and the first turn share `hashIndex` (fmix32, then the high bits); `tile_kinds_demo` re-recorded

As built. Branch `kindpick`:
- `c4d51aa0fb`: the code, the tests, the docs and the preset (on `origin/cross1` `5760d038b0` = train 278's content).
- **`c0625318c2` (the final tip):** the one merge of `origin/main` `58892c82b3` (train 278 landed: CROSS-1).
  - Conflicts: only the generated docs index (README's `GENERATED` region and `docsIndex.js`). Both were resolved by
    taking main's side and regenerating (`generate-procgen-reference.mjs`, `--check` rc 0).
  - At the merged tip, `make-seedling-spiral-room-preset.mjs --state=tile-kinds-demo --check` is rc 0: the preset is
    byte-identical, so no re-record was needed.
  - `git diff --name-only 58892c82b3 HEAD` is this slice's 9 files.

⚖ the maintainer, 2026-12-02 (via user-decisions-liaison-8, uuid 5886f717), Q2 "Next": **"Kind-pick fix (Recommended)"**.

⚖ Planner (concept-library-content-planning-8) after Phase A: the brief's fix (§ "The fix": the plain high bits) is
overturned. Take option A: `hashIndex(key, n)` = `floor(fmix32(hash32(key)) · n / 2³²)`, with `fmix32` beside `hash32`
in `mazeThings.js`. Both the kind pick and `firstTurnIndex` use it.

⚖ Queue owner: js-29 found no overlap in its queue (axe-arc, B4/train 280, W67, the wasm gitlink bump, B7) on
`mazeTileKindsGen.js`, `mazeThings.js`, the `mazeTileKind*` tests or `tile_kinds_demo`. js-30 replaced js-29 as the
landing gate.

## Phase A: the measurement (it overturned the brief)

Synthetic sweep: 2000 rng states × 8 region ids × 8–12 slots, key `<state>:<region>:kind:<i>`. The table gives
P(slot i+1 takes slot i's kind); the expected value is 1/n.

| form | n = 2 | n = 3 | n = 4 | 4-slot sequences seen |
|---|---|---|---|---|
| `hash32 % n` (before) | **0.000** | 0.178 | **0.000** | 2/16 at n=2, 4/256 at n=4 |
| plain high bits (the brief's fix) | **0.939** | **0.915** | **0.900** | 12/16, 44/256 |
| `<seed>:<i>:kind` (reordered key) + high bits | 0.539 | 0.373 | 0.279 | 16/16, 247/256 |
| **`fmix32` then the high bits (built)** | **0.498** | **0.332** | **0.249** | 16/16, 256/256 |

- `% n` is not biased in its marginal distribution: every kind is exactly 1/n. **The defect is correlation.** At n=2
  the slots strictly alternate.
- **Why.** The slot number `<i>` is the key's LAST character, so it enters only the final FNV-1a multiply.
  - FNV-1a's low k bits depend only on each character's low k bits, so `% 2^k` is a fixed cycle in `i`.
  - A digit step changes `h` by about Δ·16777619 ≈ Δ·2²⁴, so the HIGH bits barely move.
  - LEDGE-1's turn key is fine under the plain high bits only because `:turn` FOLLOWS the varying characters. Measured
    P(same turn as the left neighbour): `% 4` = 0.033, high bits = 0.259 (expected 0.25).
- **`tile_kinds_demo`** (n = 3: rug, pillar, ledge; 8 slots in each of its 6 placing rooms; the plan seeds were logged
  from the producer by a temporary line, since reverted). The first kind per slot:
  - `% n`: P(same) 0.07. Overworld `20121201` = BlackCastle `20121201`: two rooms dealt the identical sequence.
  - the plain high bits: P(same) 0.95. Overworld `11111111`, WhiteCastle `00000000`, BlackCastle `22222222`,
    CreditsRoomFarSide `00000000`. This would have been a regression.
  - `fmix32` + the high bits: P(same) 0.36. Overworld `02222120`, BlackCastle `10201022`, …
- **The cell ranking** sorts by the whole `hash32` value and is never reduced mod n, so it is unaffected (checked in the
  code). It was not touched.

## What changed (9 files)

| file | change |
|---|---|
| `frontend/modules/mazeRoom/mazeThings.js` | `fmix32` (murmur3's finaliser) and `hashIndex(key, n)`, each with the measured reason. Not in the engine closure. |
| `frontend/modules/mazeRoom/mazeTileKindsGen.js` | The kind pick is `hashIndex(\`${seed}:kind:${i}\`, n)`; `firstTurnIndex` returns `hashIndex(\`…:turn\`, n)`. The header's ⛔ NO RNG DRAW paragraph and LEDGE-1's turn note were rewritten with the reason. |
| `mazeThings.test.js`, `mazeTileKindsGen.test.js`, `mazeTileKindRotate.test.js` | Pins (below). |
| `docs/json/developer/procgen/maze.md` | Two sentences: the kind pick (`hashIndex`, why) and `firstTurnIndex`. |
| `docs/json/developer/procgen/README.md`, `frontend/modules/procgenDocs/generated/docsIndex.js` | Regenerated (maze.md's byte count). |
| `frontend/presets/tile_kinds_demo/AP_1/AP_1_rules.json` | Re-recorded with `make-seedling-spiral-room-preset.mjs --state=tile-kinds-demo`. |

## `tile_kinds_demo`: the delta

Only `preset_sidecars` moves, and inside it only the placing rooms' `tiles`, `tileKinds` and `entry_gates`. Logic,
regions, the sphere log and every room's `longestShortestPath` are **byte-equal to the control** (CROSS-1's preset).

| room | rug / pillar / ledge before → after | cells changed | ledges after (dir) |
|---|---|---|---|
| Overworld | 2/3/3 → 2/1/5 | 7 of 8 | (1,4)S (3,9)S (7,9)N (4,10)E (9,11)E |
| WhiteCastle | 2/3/3 → 2/5/1 | 5 of 9 | (11,0)W |
| BlackCastle | 2/3/3 → 3/2/3 | 9 of 11 | (15,0)E (11,10)N (9,11)E |
| WhiteCastleVault | 2/3/3 → 4/0/4 | 11 of 12 | (13,4)W (15,5)N (13,8)E (15,8)E |
| WhiteCastlePreVaultPeek | 2/3/3 → 3/1/4 | 11 of 13 | (12,10)E (13,10)E (14,10)E (9,11)W |
| CreditsRoomFarSide | 3/3/2 → 1/4/3 | 10 of 12 | (5,3)S (5,8)S (4,9)W |
| **total** | 13/18/17 → 15/13/20 (48 placed both) | 53 of 67 | all four dirs present |

- Before the fix, every room drew the same 2/3/3 (or 3/3/2) split. That is the `% n` cycle made visible.

### Measured on the real build

| | CROSS-1 (control) | KPICK-1 |
|---|---|---|
| Bot legs that enter a ledge (browser row, `_planTilePath` captured by a temporary log, reverted) | 4 of 24 | **6 of 24** |
| Ledge entries by the bot | 7 | **9** |
| Bot steps | 288 | **286** (−2) |
| The row's own counter ("the bot stepped onto a one-way ledge") | 5 | **8** |
| Room-end autopaths that step on a ledge (offline, `tileKindsDemoWorld`'s measure) | 34 of 314, 6 rooms | **53 of 314, 6 rooms** |
| Room-end pairs made longer than the NO-LEDGE control (see below) | 23 pairs, +48 steps | **21 pairs, +44 steps** |

- The control capture (CROSS-1's preset swapped in, then restored) reproduces CROSS-1's as-built **exactly**: 4/24 legs,
  7 entries, 288 steps. So the capture method is sound.
- The crossing legs after:
  - BlackCastle (5,0)→(15,1) over (15,0);
  - Overworld (5,11)→(7,0) over (7,9) (the only room with a ledge there);
  - WhiteCastleVault (15,4)→(8,8) over (13,4), and back (8,8)→(15,4) over (13,8), (15,8), (15,5);
  - CreditsRoomFarSide (4,0)→(5,9) over (5,3), (5,8), and (5,9)→(4,0) over (4,9).
- **The pair-count control, stated.** This uses the same payload with every ledge's `gate: null` entry gates removed, and
  `findPath` with `excludeOtherExits`, as the Playback Bot plans a leg. Under it:
  - CROSS-1's tip has 23 longer pairs (+48 steps); KPICK-1 has 21 (+44).
  - **20 of each are Overworld, all from the S ledge at (1,4) beside the exit (0,4).** Every walk to or from that exit
    goes round it (+2), and the fix keeps that ledge (it is a route cell, so CROSS-1's preference places it there).
  - The fix removes PreVaultPeek (7,11)→(14,11) and FarSide (4,0)→(5,9) (+2 each). FarSide's was the bot's +2 at CROSS-1.
  - ⚠ **CROSS-D and CROSS-1 quoted "5 pairs, +10 steps" under a different, unstated control.** Those figures are not
    comparable with these. The planner is carrying the correction to the maintainer.

## Tests and pins

- **New, `mazeThings.test.js`:**
  - `hashIndex` is `floor(fmix32(hash32(key)) × n / 2³²)` and in range. The key `7:Overworld:kind:2` answers 2 / 1 / 0
    under hashIndex / the plain high bits / `% 3`. `fmix32(1) = 0x514e28b7` (murmur3's value).
  - Keys that differ only in a trailing counter: P(slot i+1 = slot i) is within 0.05 of 1/n for n = 2, 3, 4, and all
    16 four-slot sequences occur at n = 2. This is the Phase A row as a cheap vitest.
- **New, `mazeTileKindsGen.test.js`:** with three walkable kinds on Light World, slot i takes
  `hashIndex("<seed>:kind:<i>", n)`, not `% n` and not the plain high bits; deterministic.
- **Changed (1), `mazeTileKindRotate.test.js`:** LEDGE-1's "the first turn is the hash's HIGH bits" row pinned the
  FORMULA (plain high bits), so it now pins `hashIndex`. Its property assertions are kept: not `% n`, and every bucket
  within 10% of a quarter. No other row pinned a turn value.
- **CROSS-1's pins hold, unlowered:** the floor of ≥ 30 crossing autopaths in ≥ 3 rooms (now 53 in 6), and the in-app
  "bot stepped onto a one-way ledge" (8 entries).

**Mutants, all red:**

| mutant | red rows |
|---|---|
| kind pick → `hash32 % n` | 1: "slot i takes hashIndex…" |
| kind pick → plain high bits | 1: "slot i takes hashIndex…" |
| `hashIndex` drops `fmix32` | 3: the formula row, the trailing-counter row, the kind-pick row |
| `firstTurnIndex` → `% n` | 1: LEDGE-1's turn row |

## Gates

**Phase A** (uncommitted, at `5760d038b0` + the change), and **again at the final tip `c0625318c2`**, all green:
- **Static:**
  - 0 gitlinks.
  - engineMd5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files), unchanged; closure ∩ diff = ∅. `mazeThings.js` is not in
    the closure.
  - All 12 `make-seedling-spiral-room-preset.mjs --state=… --check` rc 0 after the re-record. Before it, only
    `tile-kinds-demo` was red.
  - `ci-producer-checks`: 100 run, 0 red, 1 standing skip (`plan-seedling-r7-ends-meet`, wasm-only).
  - `check-sidecar-fields`, `generate-procgen-reference --check`, `check-procgen-docs`, `check-maze-lab`: rc 0.
- **Bounded vitest** (⚖ 52) at the tip: 26 files, **1183 tests passed**.
  - Files: the `mazeTileKind*` files, `mazeThings`, `tileKindsDemoWorld`, `packStructure/*`, `procgenDocs/*`,
    `presetDefs`, `sidecarFieldsRegistry`, `gateRoster`, `rosterCategories`, `wordsStack`, `mazeRoomUI`.
  - Slow tier: `oneWayTileKindsWorld` and `needsTileKindsWorld`, 2/2.
- **Spoiler test** `tile_kinds_demo` seed 1: PASSED. `sourceName: ./presets/tile_kinds_demo/AP_1/AP_1_rules.json
  (source: urlOverride)`.
- **`playback-bot-tile-kinds-demo` solo:** PASSED. 71.9 s in Phase A and 75.8 s at the tip, 8 ledge entries seen.
- ⚠ **A port mistake, caught.** At the tip I first ran the spoiler and the row on port 8141. Another tree
  (`Archipelago-CC-wt-b7-base`) had taken that port since Phase A, and my own server failed to bind. Both results were
  discarded. Both were re-run on 8151, with the server's cwd checked as this worktree. In Phase A, 8141 was this tree's
  (checked).
- ⚠ The first `ci-producer-checks` ran locally (4m40 wall, ~25 CPU-min) before the planner was told. The planner
  accepted the result.

## CI at the exact tip `c0625318c2`

All six runs are green, and each one ran at `c0625318c26766237ec35575e2ede7073acf6265`.

| run | id | result |
|---|---|---|
| unittests (push) | 46951665313 | success |
| JavaScript Unit Tests (push) | 46951664840 | success. `ci-vitest-summary`: suite **32040 passed / 0 skipped / 0 failed**; slow battery 471/471 |
| `train_only` JSUT (dispatch; the generator file is touched) | 46951686499 | success: Train-tier shards 1/3, 2/3, 3/3 all success |
| TT, Test ALTTP Spoiler & Frontend Regression (dispatch) | 46951693061 | success, every job. Every batch HEADROOM OK: seedling-js 329.3 s of 600 (55%, the largest), seedling-wasm 240.0 s (40%), playback-bot 238.5 s (40%), seedling-js-solver 225.3 s (38%), fast 210.0 / 214.8 s (35–36%), apworld 136.9 s (23%), incremental 131.9 / 131.6 s (22%) |
| ×8 `playback-bot-tile-kinds-demo` (`test-substrates-repeat.yml`) | 46951698746 | **Rate: 8/8 passed** (from the job log) |
| Seedling survey `route=both shards=12` (default bound, through 4.2) | 46951703799 | success. full 42/42 SOLVED, route-only 29/29 SOLVED, boot checks 13/13. **0 movers per step** on both routes, against main's `46950642423` (at `58892c82b3`, same bound, both routes). Fields compared: verdict, ticks, agreesWithKnown, refusal, replans, passes, goals. Both sides have the same step keys. |

- `tile_kinds_demo` is not a survey subject (the survey walks the Seedling campaign), so 0 movers was expected.
- `playback-bot-tile-kinds-demo` is `enabled: false`, so TT's playback-bot batch does not run it. Its evidence is the
  ×8 run and the local solo runs.
- Survey artifacts are in `~/.cache/kindpick-ci/survey/`.

## The shots (`content-sets-kindpick-shots/`)

- `lab-WhiteCastleVault-1x.png` and `lab-CreditsRoomFarSide-1x.png`: the maze lab at 1×
  (`modules/mazeRoom/lab.html?preset=tile_kinds_demo&region=…&packs=furniture,ledges`). These are CROSS-1's two rooms,
  so they compare directly with `content-sets-cross1-shots/`.
  - Vault: 4 rugs, no pillar, and ledges (13,4)W, (15,5)N, (13,8)E, (15,8)E. The bot's return leg (8,8)→(15,4) crosses
    three of them.
  - FarSide: ledges (5,3)S and (5,8)S on the walk down from the entrance, and (4,9)W beside the item.
- `region-map-fit.png`, `region-map-WhiteCastleVault.png`, `region-map-CreditsRoomFarSide.png`: the Region Map panel,
  fit and centred on each room. The panel opened through `panelManager` on `index.html?rules=…`.
- The script (`~/.cache/kindpick/shots.mjs`) is not committed.

## What the brief got wrong

- **§ "The fix"**: "the high bits, as LEDGE-1 did for turns". For this key the plain high bits are worse than `% n`
  (P(same) 0.90–0.94). What matters is where the varying character sits in the key: LEDGE-1's key has `:turn` after it,
  the kind key does not. The fix is a finaliser (`fmix32`) before the high bits.
- **CROSS-D and CROSS-1's "5 pairs, +10 steps"** came from a different control (above).

## Next

- **The next candidate:** `mazeThings.js` `pick()` (line 71: `hash32("<state>:<region>:<what>") % list.length`) has
  the same shape. Its varying part (`holder`/`info`) is the last thing in the key. It was left alone as the planner ruled.
  Fixing it would re-deal every themed maze's holder and info.
- `hashIndex` is now the shared helper for any "index in [0, n) from a key".

Artifacts:
- `~/.cache/kindpick/`: the measurement scripts, the plan-seed log, the bot-leg captures before and after, the shots,
  and CROSS-1's preset as the control.
