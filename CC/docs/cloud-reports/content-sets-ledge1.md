# Content sets LEDGE-1 — a one-way tile kind may turn per placement (`rotate`), and every reader respects the turn

As built. Branch `ledge1`, final tip **`ea702956e6`**:
- `d4e65d5b0d`: code, the fixture and the tests (on `origin/main` `97111bd72e`);
- `daac106ef1`: docs and the regenerated docs index;
- `ea702956e6`: the one merge of `origin/main` `b702147ae7` (train 267: Loops and ActionNodes; none of this slice's
  files), announced to the planner (planning-8, after the handoff) first.
  - The only conflicts were the generated docs index (`docsIndex.js` and README's `GENERATED:procgen-docs-index`
    region). Both were resolved by taking main's side and regenerating: the one remaining difference is `maze.md`'s
    word count.

No preset moves. No engine-closure file is touched. Gitlinks 0.

⚖ the maintainer, 2026-12-01 (via user-decisions-liaison-8):
- Q1 "A per-spot pick";
- Q2 "Keep its direction";
- Q3 "Launch LEDGE-1".

⚖ Planner: the field is `rotate: "quarter" | "half"` over the base `dirs`, in two slices.

⚖ Planner, at GO, two corrections, both built:
1. the art turns by the **angle**, not by the index among the turnings;
2. there is an undo/redo row for a kept direction.

## The answer from the gate owner (js-28), quoted

> "All 7 paths are tracked at origin/main 97111bd72e … None is in the engine closure, and 0 of them are touched by train
> 267 b702147ae7, land-chest-one-train, region-tiles-solver-path or wasm-adopt-apchest. Clear to build on 97111bd72e."

## The field (`packStructure.js`)

- **The field.** `rotate` on a `terrain` entry with `pass: "one-way"`, optional, `quarter` or `half` (`TERRAIN_ROTATES`).
  `dirs` stays required: it is the base the turns start from.
- **Refused by name:**
  - a bad value: `rotate "spin" is not one of quarter, half (the turns of dirs the generator may place)`;
  - not a one-way kind: `rotate "quarter" is only for pass "one-way" (this entry's pass is "blocked")`;
  - a rotate that yields no other set: `rotate "half" turns dirs ["N","S"] into itself: it allows nothing more; drop it`.
- **The turnings.** `turnDirs(dirs, k)` turns a set clockwise (S→W→N→E) and writes it in the engine's order.
  `dirsTurnings(dirs, rotate)` lists the distinct sets in turn order, each as `{ dirs, turn }`. `turn` is the
  quarter-turn count, which is the angle.
  - A 2–3-direction set turns as a whole.
  - A repeated set is dropped: `[N,S]` with `quarter` gives `[N,S]` at turn 0 and `[E,W]` at turn 1.
- **What carries it.** `terrainOf` returns `rotate` only when the entry writes it, so a kind without `rotate` keeps
  today's shape. `tileKindKeys` carries it, because it spreads `terrainOf`.
- **Sidecar fields: none new.** A turned ledge is the existing `{x, y, kind, pass: "one-way", dirs}` plus its owned
  `entry_gates`.

## The pick (`mazeTileKindsGen.js`)

- **What is unchanged:** the cell ranking, the kind choice and the 60-cell budget.
- **The new loop.** For each ranked cell, the generator tries the kind's turnings (`placedTurnings`) cyclically, starting
  at `firstTurnIndex = floor(hash32("<seed>:<i>:<x>,<y>:turn") × n / 2³²)` (the HIGH bits). It keeps the first turning
  that holds laws (a)–(d), which are unchanged. If none holds, it moves to the next cell, as before.
- **Byte-identical without `rotate`.** A kind with one set (every kind without `rotate`) gets `[d]` itself and computes
  no turn hash, so its path is GEN-4's byte for byte.
- ⚠ **The kind pick's `% plan.kinds.length` was left alone, as ruled.** It has the same low-bit weakness, but changing
  it would re-deal every placed preset. That belongs to a slice that re-records anyway.

## The three readers

1. **Drift (`placedTileKindDrift`).** A one-way kind whose baked `dirs` is one of `kindRotations(declared)` is not drift.
   Any other set is still reported as `tile-kind-pass-drift`. So is a kind whose `rotate` was later removed from its
   pack.
2. **The editor (`_setTileKind`, `readMazeCell`, `mazeWriteOps`).**
   - A `setTileKind` op may carry `dirs`. It must be an allowed turn, otherwise `dirs-not-a-turn` is refused by name
     (`TILE_KIND_REFUSALS.dirsNotATurn`).
   - With no `dirs`, re-placing the kind on a cell that holds it at an allowed turn KEEPS that turn. That is an
     "already holds" no-op, so the session records no op.
   - The RESOLVED op carries a non-base turn, so redo and a re-fold lower the same dirs.
   - For paste, `readMazeCell(world, x, y, { tileKinds })` adds `tileKindDirs` only when the cell is at a non-base
     allowed turn. The adapter's `readCell` passes the declared kinds. Without them, every descriptor is unchanged.
3. **The art.**
   - `drawMazeTile` takes `turn`. On the `'art'` step only it draws inside `save → translate(centre) → rotate(k·π/2) →
     drawImage(−px/2, −px/2) → restore`. Turn 0 adds no op, and a base or placeholder draw is never turned.
   - The overlay passes `placedTurn(declared, kind, dirs)`: the **angle** of the allowed turning equal to the baked set.
     A baked set that matches no allowed turning draws at 0, and drift names it.
   - The overlay is the one painter for the panel, the lab and the Region Map (via `mazeCompositeMap`).

**No engine change.** engineMd5 is `8626ed2f79ca3dd501c2df8e0777e469` (42 files), the same before and after.
`git diff --name-only origin/main...HEAD` ∩ the closure = ∅, measured at the tip.

## The fixture

`frontend/modules/packStructure/fixtures/packs/tilt/` is test-only and never shipped:
- `tilt:terrain/ledge`: one-way `[S]`, `rotate: "quarter"`, `generate: true`;
- `tilt:terrain/chute`: one-way `[S]`, `rotate: "half"`, editor-only. It is the half-turn case that pins the angle.

GEN-4's `slope` rows do not move. The parser's "every field a fixture uses" pin loads `tilt` for `rotate`. No shipped
pack writes `rotate` until LEDGE-2.

## The tests, and the mutation reds

- **Parser rows** (`packStructure.test.js`): five refusal rows and the `terrainOf` row. The "field a terrain takes" list
  now names `rotate`.
- **`mazeRoom/mazeTileKindRotate.test.js`, 28 rows:**
  - the turnings table (§1.1 of the design, including the dedupes);
  - clockwise turning; `kindRotations`/`kindTurningOf`; the fixture's generated kinds;
  - **the pick:**
    - THE NOOK, a 3×2 fixture: a fixed-S kind places nothing, and the quarter kind places exactly `[N]` on the nook,
      which S cannot enter;
    - the high-bit definition; ≠ the `% 4` sequence on a 16-cell row; 4,096 keys spread within 10% per bucket;
    - deterministic over 12 seeds, with all four turns appearing over a 9×9 hall;
    - laws (a)–(d) on the HALL, the NOOK and procgen_topdown AP_4 `Region 3`: reach, walk, rules and every arrival's
      rules are equal to the room's before (not vacuous: turned ledges are counted);
    - no `rotate` gives one turning, the identical object;
  - **round trip:** a turned room serializes, loads through `deserializeMazeWorldWithKinds` with 0 errors, gives the
    same baked dirs, and re-serializes byte-equal (`tileKinds` and `entry_gates`);
  - **drift:** `[]` on the turned room; every turned cell flagged against a no-`rotate` declaration; the quarter turns
    flagged against the `half` chute;
  - **editor:**
    - op `dirs` honoured; a bad `dirs` refused by name; the base op unchanged;
    - re-place keeps W;
    - copy → paste keeps W, and the descriptor without declared kinds is today's;
    - undo/redo through `createEditSession` + the adapter, for a kept-direction re-place and for a turned paste;
  - **art:**
    - turn 0 is one bare `drawImage`, identical to no `turn`;
    - turns 1–3 give the exact save/translate/rotate/draw/restore log;
    - a base draw is not turned;
    - the overlay turns W → π/2 and chute `[N]` → π; S is bare.
- **Mutants**, each applied alone, with the row(s) that went red:

| Mutant | Red rows |
|---|---|
| M1 the turn loop removed (`placedTurnings` → `[d]`) | 5 (the nook, the four turns, laws not vacuous, round trip, drift) |
| M2 `% n` instead of the high bits | 1 (the high-bit row) |
| M3 drift against the base only | 1 (drift) |
| M4 the editor's keep reverted | 2 (re-place, undo/redo) |
| M5 the overlay by index (the planner's correction 1) | 1 (the angle row) |
| M6 paste drops `tileKindDirs` | 2 (paste, undo/redo) |
| M7 the art turn dropped | 4 (turns 1–3, the overlay row) |

- `drawOpRecorder.js` (test helper) learns `translate` and `rotate`. A method it did not model would throw, by design.

## Gates (local, in the worktree)

- **The engine closure:** engineMd5 is `8626ed2f79ca3dd501c2df8e0777e469`, and closure ∩ diff = ∅.
- **`ci-producer-checks.mjs`: 100 run, 0 red, 1 skipped.** The skip is the standing `plan-seedling-r7-ends-meet` wasm
  browser arm.
  - The committed `tile_kinds_demo` stays byte for byte: `tileKindsDemoWorld.test.js`, in the bounded run.
- **The doc and sidecar checks:**
  - `check-sidecar-fields`: ALL PASS (2498 entries, 0 issues, 42 warnings, 20 not-checked notices);
  - `generate-procgen-reference --check`: all 7 modules and 5 regions match, after regenerating the docs index;
  - `check-procgen-docs`: ALL CHECKS PASSED;
  - `check-maze-lab`: ALL CHECKS PASSED.
- **Bounded vitest:** every non-slow `mazeRoom/*.test.js`, `packStructure`, `procgenDocs`, `tileKindsDemoWorld`,
  `worldSettings` and `regionMapPainterHydration`. **104 files, 2959 tests, all green.**
- **Slow tier:** `oneWayTileKindsWorld`, `scatteredBiomeWorld` and `needsTileKindsWorld` are green.
- **Pytest:** not run, so there is no pytest dirt.

## The shots (`content-sets-ledge1-shots/`, the maze lab at 1×, canvas 320×240)

The page was `lab.html?preset=tile_kinds_demo&region=Overworld&packs=furniture,ledges`, driven by a scratch Playwright
script on a worktree server. **Nothing in the repo or the packs changed for them.**

- `turned-four-ways.png`: the real `ledges` art, with the pack's structure served with `rotate: "quarter"` **in
  memory** (a Playwright route). The demo's Overworld has its three ledges turned by hand to N (1,4), W (11,7) and
  E (14,9), plus an S ledge added at (7,5). Each chevron points the way in, and each lip sits on the side you drop from.
  - This is the app's own draw (the lab's overlay), replacing the design's PIL render.
- `turn0-before-main.png` / `turn0-after-ledge1.png`: the committed, unturned room.
  - "Before" serves the 9 changed JS files from `origin/main` (route-served); "after" is this branch.
  - **The PNGs are byte-identical** (`cmp`): turn 0 draws exactly as today.
- An aside, not kept as a shot: with `origin/main`'s code, the in-memory `rotate` structure is refused at load by the
  old parser (unknown field), so the room draws placeholders. Today's reader does not silently accept the field.

## CI

### At the first tip `daac106ef1`

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 46723234367 | ✅ success |
| JSUT (`JavaScript Unit Tests`, push) | 46723234334 | ✅ success. Suite (`ci-vitest-summary`): 31,492 passed, 0 failed; slow battery 469/469 |
| JSUT `train_only` (dispatched) | 46723264776 | cancelled by me once the merge made this tip non-final (shard 1/3 had passed) |
| TT (`test-templates`, dispatched: it runs on push to main only) | 46725068885 | ✅ success, every batch HEADROOM OK: fast 225.1 s/600 (38%), fast bundled 207.1 (35%), incremental 131.5 (22%), incremental bundled 134.4 (22%), seedling-wasm 275.2 (46%), seedling-js 325.1 (54%), seedling-js-solver 190.2 (32%), apworld 191.0 (32%), playback-bot 233.2 (39%) |
| Seedling survey (`route=both`, `shards=12`, dispatched) | 46723270259 | ✅ success; check-frontier rc=0 |

- **Why the `train_only` was dispatched.** A static import walk puts none of the 7 touched source files in any
  `*.train.test.js` closure. But `mazeTileKindsGen.js` is a generator file, so the run was dispatched anyway.
- **The survey vs main's at the same base** (run 46711999427 at `97111bd72e`, the same shape):
  - `through-4.2`: 39/39 SOLVED vs 39/39;
  - `through-4.2-route-only`: 29/29 vs 29/29;
  - **0 rows differ**, with the volatile timing and SHA keys stripped.
- **×8:** none owed. No in-app row is new or changed, and there is no batch or roster change.

### At the final tip `ea702956e6` (after the merge): the gate set, re-run

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 46735764619 | ✅ success |
| JSUT (push) | 46735764492 | ✅ success. Suite (`ci-vitest-summary`): **31,536 passed, 0 failed**; slow battery 469/469 |
| JSUT `train_only` (dispatched) | 46735764393 | ✅ success, all three train shards |
| TT (dispatched) | 46735775210 | ✅ success, every batch HEADROOM OK: fast 219.3 s/600 (37%), fast bundled 207.8 (35%), incremental 130.7 (22%), incremental bundled 134.5 (22%), seedling-wasm 203.0 (34%), seedling-js 322.9 (54%), seedling-js-solver 191.2 (32%), apworld 185.2 (31%), playback-bot 227.7 (38%) |
| Seedling survey (`route=both`, `shards=12`) | 46735769471 | ✅ success; **check-frontier rc=0**. Against main's survey 46711999427: 39/39 and 29/29 SOLVED, **0 rows differing** |

Local re-runs at the merge tip:
- engineMd5 is `8626ed2f79ca3dd501c2df8e0777e469`, and closure ∩ diff = ∅;
- gitlinks 0, presets 0;
- the bounded vitest: 104 files, 2959 tests green;
- `oneWayTileKindsWorld` (slow) is green;
- `check-procgen-docs` passes, and `generate-procgen-reference --check` matches;
- `ci-producer-checks`: 100 run, 0 red, 1 skipped (the standing wasm arm).

## Next

**LEDGE-2.** `ledges:terrain/ledge` adopts `rotate: "quarter"`. Its two `_comment`s change: both say per-placement
dirs "would need a pack field". `tile_kinds_demo` is re-recorded with the minimal-spoilers recipe (a preset train). The
design measured N 7, W 5, E 3, S 2 on the same 17 cells. `tileKindsDemoWorld.test.js:132` is generalised to "one of
the kind's rotations", plus a "≥ 2 turns occur" row. `pipeline-presets.md` changes.

Its gates:
- the spoiler test with its logged `sourceName`;
- `playback-bot-tile-kinds-demo` solo;
- panel shots at 1× and the Region Map.
