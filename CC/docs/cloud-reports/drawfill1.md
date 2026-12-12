# DRAW-FILL-1 — C0 fills each maze feature's `draw` slot from F2's `FEATURE_DRAW` (as-built)

Branch `drawfill1` on the fork, tip `e5c7fddaab` (base `origin/main` `784550bc58`). Planner:
concept-library-content-planning-13. ⚖ the maintainer REPLAN 2026-12-09 "Maze draw slots (Recommended)".

## What landed (5 files, +121/−15)

- `frontend/modules/mazeRoom/mazeFeatureEditHalf.js`: every one of the 17 halves declares `draw`, derived from
  `mazeLabFeatureDraw.FEATURE_DRAW` (counts derived by the pin: **14 `drawWorld` + 2 lab + 1 reason = 17**):
  - `{by: 'drawWorld'}` → `byWorld` = `{modules: {mazeRoomRender: ['drawWorld']}}`;
  - `{by: '<lab export>'}` (entry_gate, block_sink) → `byLab(fn)` = `{modules: {mazeLabFeatureDraw: [fn, 'drawLabFeatures']}}`
    (the export plus the lab-only pass that runs it);
  - `{reason}` (strike_action) → `{modules: {mazeLabFeatureDraw: ['strikeLegendOf']}, onCell: false}`. Not a bare
    null: the contract's "other keys are the slot's own, the substrate's test checks them" (`editHalf.js:21–27`)
    holds `onCell`, and `assertSlotModules` resolves `strikeLegendOf`.
  - `pendingTools(tools, filled)`, with `filled` = the non-null of `{format, draw}`, so `pending.draw` leaves every half.
    The file is still import-free (`featureConcepts.test.js` green). Docblock updated.
- `mazeFeatureEditHalf.test.js`: `MAZE_EDIT_CTX.slotModules` gains `mazeRoomRender` and `mazeLabFeatureDraw`.
  - The filled-slots pin moved: `filled` = `interior_exit.format` + one `.draw` per FEATURE_DRAW id, derived.
  - NEW `drawSlotReds` both-ways pin: same ids; the same function object (`drawWorld` or `mazeLabFeatureDraw[by]`);
    a lab row names `[by, drawLabFeatures]` and that pass's readout carries the id; a reason row ⇔ `onCell: false`,
    with the slot's export named in the reason.
  - It reads FEATURE_DRAW ids/functions only, never FEATURE_COLORS or the export list, so F3's
    `selectedExit`/`drawSelectedExit` cannot move it.
  - 3 mutation rows.
- `docs/json/developer/procgen/concepts.md:340`: the sentence now says the draw slots are filled.
  `README.md` and `procgenDocs/generated/docsIndex.js` were regenerated; only word counts moved
  (601,360→601,430; concepts 8640→8710).

No rendering change. No draw code was touched, and nothing at runtime reads `half.draw`; only tests do.

## Mutations on the real file (each reverted, cmp-verified)

| Mutation | Red |
|---|---|
| entry_gate `draw` → `byLab('drawBlockSinks')` | 2 tests: `entry_gate: the slot draws with mazeLabFeatureDraw.drawBlockSinks, FEATURE_DRAW with drawEntryGates` |
| rope's `draw` removed (a FEATURE_DRAW row with no slot) | 4 tests: `rope: a FEATURE_DRAW row with no draw slot`, plus the filled-slots pin |
| `pending.draw` kept on filled halves | 4 tests: `EditHalfContractError … "interior_exit"'s \`draw\` is declared AND pending — say one.` |

## Gates

- Closure: engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files, at base AND tip (K-b′'s ac17c23e/43 is not on
  this base). Closure ∩ diff = ∅.
- Bounded vitest: mazeFeatureEditHalf, mazeLabFeatureDraw, mazeRoomRender, procgenCore/ (featureConcepts, editHalf),
  docLinks, docsRender. 97 files, 2738 passed.
- `generate-procgen-reference --check` green (after regeneration); `check-sidecar-fields` ALL PASS (2542 entries).
- merge-tree vs origin/main: clean.
- merge-tree vs `origin/lab-maze-exits-entry-gates` (F3): CONFLICT in README.md and docsIndex.js, **generated
  word-count lines only** (F3 edits maze-lab.md, this slice concepts.md). The planner ruled: keep the concepts.md
  edit; the train regenerates with `generate-procgen-reference` (standard practice), with no hand hunk. F3 changes no
  FEATURE_DRAW row.
- CI at the exact tip `e5c7fddaab`:
  - ut 48377451777: success.
  - TT 48377460633 (dispatched): success, with every Budget headroom step green. Its maze/lab rows are identical to
    base TT 48371496758: all 62 base rows PASSED at both. The tip also ran 5 apworld rows (that batch is path-gated),
    all PASSED.
  - JSUT 48377451803: success on attempt 2. Attempt 1 went red only on the browser gate `seedling-editor-export`
    (28/1), the known "same view exported twice is BYTE-IDENTICAL" flake (different frame; no maze code in it). Its
    rerun was 29/0.
  - `ci-vitest-summary`: suite 1679 files/33918 passed, 0 failed; slow 55/518.
  - check-procgen-docs: `## CI-GATE | gate: procgen-docs | 218/0 | exit=0`.
  - Per-file JSUT delta (default + slow) vs base 48352327734 (main push at 784550bc58): the only change is
    `mazeFeatureEditHalf.test.js` 18 → 22 tests. Every other differing row is a `*.train.test.js` file, which base's
    main push ran and a slice push never runs. This slice touches no solverBot/hammer/fidelity/generator, so the train
    tier is not owed.

## Overturned in the brief

- Phase 0 §5 said "∅ overlap with F3". That held for the hand-edited files only: the generated docs index
  (word counts) collides. It is mechanical (regenerate).

## Left for others

- `mazeLabFeatureDraw.js:12` ("C0 keeps `draw: null` until its own follow-up…") is now stale. The planner passes it
  to lab-17 (F3). This slice may not edit that file.
