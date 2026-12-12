# HAZ-EXPORT-1 — a verified hazard rule for the lab's export (option A): as built

**Branch** `hazard-export1` (worktree `Archipelago-CC-wt-hazard-export1`). **Tip** `7c09abfea2`, pushed.
**Commits:** `cdaddf3722` (the slice), `4d2971a4c8` (merge of origin/main `5ed9e5240f`), `7c09abfea2` (the (c) row).
**Planner:** concept-library-content-planning-13. **Model:** Opus 5.5.

## Rulings it rests on

- ⚖ ebd669c7 Q2, *"Hazard rule for lab export (Recommended)"*: maze rooms with a moving hazard get a verified rule in the lab's export, never looser. Generated worlds stay harmless.
- ⚖ 7ffa9308 *"Stay harmless"* (the generator's hazards). ⚖ a96041c3 *"Refuse until hazard-aware"*.
- ⚖ Standing: a rule that can't match the game is stricter, never looser.
- ⚖ (c), 2026-12-09T16:22:58Z, uuid 4fd6bb0a, *"Yes, export them (Recommended)"*: a GENERATED hazards-pack room exports too. The shipped `maze-hazards-loop-demo`'s two hazard rooms now export with the engine's own rules (True_ at every target).

## What it does

When an unpriced maze room with moving hazards goes through a library set's derived export (`deriveExportAtlas`), each target's rule is `And(engine, hazard)`, with the conjunct dropped when it adds nothing.

- **Hazard rule** (`mazeHazardRule.hazardReachRule`): the DNF of the minimal inventories over `hazardLawAxis` under which a native oracle reaches the target from EVERY start (the entrance plus every arrival).
- **Oracle:** a time-expanded BFS over `(mazeVisitedKey, t mod LCM)`. It applies `step()` plus `hazardRuntime` in the Maze Room panel's own turn order (`mazeRoomUI.js` :4832-4835, :4893-4898, :4931-4956, :5044-5055, :5075-5101):
  - a refusal is a stay, and the turn still ticks;
  - a landing counts as reached;
  - an exit is terminal;
  - a stomp before the tick teleports to the start;
  - after the tick, no valid move teleports to the start.
- **Exact drop** (`withHazardRule`, design-14 condition 1): the conjunct is dropped only when, over every inventory of the axis, it removes nothing the engine rule allows. It is never dropped on a structural True_ test.
- **Verifier** (`verifyHazardRules`): every export re-checks the exported rule against the oracle, exhaustively over the axis.
- **Refusals by name**, past a bound:
  - an off-generator hazard (shape/length not in `hazardPathGen`'s lists, or a cycle that disagrees with `computeCycleLength`);
  - an unreadable axis;
  - an axis over `HAZARD_LAW_MAX_AXIS` = 10;
  - a search over `HAZARD_RULE_MAX_STATES` = 200,000.
- **Unchanged:**
  - priced rooms still refuse;
  - `mazeGridFor` still refuses the field;
  - the generator, the hazards pack, the neutral law in `mazeHazardLaw`, and the runtime are untouched.

## Files (13 + 1)

| File | Change |
|---|---|
| `mazeHazardRule.js` | new: oracle, rule, exact drop, verifier, refusals |
| `mazeAtlasDerivation.js` | +6: import + a `deriveExportAtlas` hunk after `engineRulesOf`; the allowlist (:305-351) is untouched |
| `mazeDerivationStatus.js` | unpriced `moving_hazard` row → `derives` (verified per export); priced stays `refuse` |
| `mazeDerivationStatus.fixture.js` | the C0 hazard room carries a readable `hazards` entry |
| `mazeDerivationStatus.test.js` | stale-refuse entry dropped; the unpriced verdict asserts `derives` |
| `mazeHazardLaw.js` | the axis-too-large skip carries `size` (the law itself unchanged) |
| `mazeHazardsPack.test.js` | `{skip, size}`; verdict `derives` |
| `mazeHazardRule.test.js` | 16 rows: hand rooms through `rulesJsonOf`, oracle rows (head-on swap), refusals by name, verifier, conjunct |
| `mazeHazardRule.slow.test.js` | never-looser corpus sweep vs an independent autopather |
| `mazeExportDerivedRules.test.js` | REFUSED `moving hazard (path)` row dropped; the GENERATED row rewritten after (c): each hazard room exports exactly the rules of the same room with its hazards removed (red the day the conjunct tightens a neutral room) |
| `docs/json/developer/procgen/maze.md` | one paragraph replaces "A hazard room still refuses on export…" |
| generated `procgen/README.md`, `docsIndex.js` | word counts (regenerated again at the merge) |

## Evidence

**Never looser (Phase 0 sweep, scratch):**
- Scale: 563 rooms, 6,696 placements, 81,840 (start, target) pairs.
- Verdicts: agree 81,744, stricter 96, **looser 0**.
- The 96 stricter are not hazard-related: 52 come from exits on wall tiles (the autopather won't start there), 44 from a pull room (`level_108__r2c0`).
- Collisions exercised: 227,014 head-on swap refusals, 556,569 stomp teleports, 7,511 trapped teleports.

**The slow pin, local at the tip:** `{"rooms":563,"placements":1116,"refused":0,"pairs":5229,"held":3262,"looser":0,"blind":15,"unverified":0}`.

**Mutants:** every one turned at least one row red.

| Mutant | Rows red |
|---|---|
| M1 | 8 |
| M2 | 1 |
| M3 | 3 |
| M4 | 3 |
| M5 | 6 |
| M5b (structural True_ drop) | 2 (two routes) |
| M6 | 1 |
| M7 | 1 |
| slow sweep with the rule computed blind to hazards | looser 720 |
| (c) row: an extra `And(engine, Has(MUTANT))` in `withHazardRule` | red |

**Engine closure:** root `tileSpike/certifyPlaythroughMaze.js`, 42 files, `shared` gitlink `b80d8295ea` at every ref, ∩ diff = ∅.
- Phase 0 md5 (concatenated files): `8626ed2f79ca3dd501c2df8e0777e469`.
- Re-quoted at the merge with a per-file md5 chain over the same 42 paths read from git at each ref: base `cdaddf3722~1` = origin/main `5ed9e5240f` = tip = `de36521d74557616540ff07a2c36a9e7`.
- K-b′ (`f70485c444`, `af595dc1ff`) is NOT an ancestor of the tip or of origin/main `784550bc58`, so there was nothing to re-quote for it.
- `hazardPathGen`'s import set ∩ closure = {`gridTiles.js`}: imported, not edited.

**Train tier:** `mazeExportDerived.train.test.js`'s import closure contains `mazeAtlasDerivation.js`, `mazeDerivationStatus(.fixture).js`, `mazeHazardLaw.js` and `mazeHazardRule.js`. Every other `*.train.test.js` ∩ diff = ∅. Hence the train_only dispatch.

## Gates

**Local (bounded; Ruling 52):**
- `mazeRoom/` default: 3,070 pass / 2 fail. Both are 120 s load timeouts (`mazeStrikeBlocks`, `certifyInternalOnly`); 18/18 when re-run alone.
- Slow tier: 5/6. `deriveLevelWorldLogic.slow` hits its 300 s cap on this box; its import set ∩ diff = ∅, and CI's time is below.
- Producer `--check`s: 100 run, 0 red, no preset moves.
- `check-sidecar-fields`: ALL PASS.
- `generate-procgen-reference --check`: match.
- `check-procgen-docs`: ALL CHECKS PASSED.
- Docs pins: 540/540.

**CI at `7c09abfea2`, all success:**
- ut: 48356939664.
- JSUT push: 48356939957, suite 33,894 passed / 0 failed; slow tier 516 passed. Producer `--check`s, headless gates and the browser gate shards are green.
- Train-tier dispatch (`train_only`): 48356986553, shards 1/3, 2/3, 3/3 green.
- TT dispatch: 48356980045, every job green.
  - HEADROOM OK on every batch; max seedling-js 297.6 of 600 s (50%).
  - The rest: fast 160.6/151.1, incremental 118.3/114.2, playback-bot 193.5, seedling-js-solver 189.9, apworld 167.1, seedling-wasm 223.0, seedling-lab 74.8 s.

**Per-file JSUT delta** vs base run 48326093297 at `5ed9e5240f` (33,876 / slow 515):
- `mazeHazardRule.test.js`: new, +16.
- `mazeHazardRule.slow.test.js`: new, +1 (32.2 s on CI).
- `mazeExportDerivedRules.test.js`: 59 → 58 (the REFUSED row dropped; the GENERATED row rewritten in place).
- `mazeSerializer.test.js`: 190 → 193. Its `it.each(MAZE_FILES)` import guard gains one row per new file in `mazeRoom/` (3 files).
- Sum +18 = 33,894; slow +1 = 516. No other file changed count or status (1,731 → 1,733 files).

**Slow-tier time on CI for `deriveLevelWorldLogic.slow.test.js`:** 156.8 s at the tip vs 131.8 s at the base (2 tests, both ✓), under the 300 s cap. `latchSandwich.slow` went 34.0 → 43.3 s. Both import sets ∩ diff = ∅, so this is runner variance.

**TT rows:** 662 rows at base TT 48326091589 and at the tip, identical names and verdicts, 0 non-PASSED. The 67 maze/lab rows are unchanged.

**merge-tree:** `git merge-tree --write-tree --name-only` clean vs origin/main `5ed9e5240f` and vs `784550bc58` (train 354).

## Brief premises overturned

- **The brief's `HAZARD_LENGTHS` drift premise.** `packStructure.test.js:299` (`⛓ HAZ-1 — the shapes and their lengths are hazardPathGen's own lists`) already pins `HAZARD_LENGTHS` to `hazardPathGen`'s `LINEAR_LENGTHS`/`LOOP_LENGTHS`. `mazeHazardRule` reads `hazardPathGen` directly, and `HAZARD_RULE_MAX_LCM` is computed from those lists (= 8), not hardcoded.
- **Generated vs hand rooms are indistinguishable at the export:** the payload carries no provenance marker. That is why (c) went to the maintainer rather than being decided here.

## Defects found on the way

- Review, not a test: the first `withHazardRule` dropped the conjunct on a structural True_ test. The planner required an exact drop (design-14 condition 1). It was rewritten, and mutant M5b pins it.
- Tests: the C0 pin room's hazard was unreadable (no tiles/cycle), so the new rule refused `mazeDerivationStatus`'s own fixture. The fixture was made readable.
- None in the product code the slice reads.

## Next

- A generator-side provenance marker, only if the maintainer ever wants hand and generated hazard rooms told apart at the export.
- Priced hazard rooms (still refuse) are their own slice.
- Option B is not started.
