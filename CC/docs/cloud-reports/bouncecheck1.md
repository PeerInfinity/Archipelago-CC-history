# BOUNCE-CHECK-1 — `make-demo-bounce-pack.mjs --check`, a read-only freshness gate: as built

**Branch** `bouncecheck1` (worktree `Archipelago-CC-wt-bouncecheck1`), base origin/main `784550bc58`.
**Tip** `3f9a8c66bb`, pushed; one commit, 10 files, +256/−72. `git merge-tree --write-tree --name-only origin/main HEAD` is clean (tree `36730d6fe0`).
**Planner:** concept-library-content-planning-13. **Model:** Opus 5.5.
**Ruling:** ⚖ the maintainer (uuid ac055bab, 2026-12-09T18:33:18Z), side slice: *"Yes, run it (Recommended)"*.

## Phase 0

- **Freshness at base:** the generator ran in a scratch rsync copy, and again in a `git archive` copy that had only the `frontend/modules/shared` submodule.
  - Both outputs are `cmp`-identical to the committed files: `demo-bounce-pack.json` md5 `cd656cb94b566793f7c6a3b88a00a707`, `region_library_files.json` md5 `f9f1218374f30d85ba3f44a937c47a6b`.
  - The worktree was not touched. A run takes about 1.3 s.
  - It prints a "Worker is not defined" stack trace. That is pre-existing, non-fatal import noise.
- **Sibling shape:** only `make-demo-cloudberry-pack.mjs` had a `--check`. Its pattern is `argv.includes('--check')`, build in memory, compare the text, exit 1 on a difference. It checks the pack only, not the index.
- **Engine closure:** `seedlingDerivedRuleTable.js --print-engine-closure` lists 42 files, engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`. Its intersection with the touched files is ∅, at base and at the tip.

## What it does

- **`scripts/procgen/make-demo-bounce-pack.mjs`**
  - `--check` rebuilds BOTH outputs in memory: the pack, and the index after the same in-place upsert. It writes nothing.
  - Each stale file prints one line, `FAIL <file>: --check: differs from a fresh generation (first differing line N)`, or `… the committed file is missing`. The run exits 1 if any file is stale.
  - The `FAIL <name>:` shape is deliberate. It is the verdict line that `ci-producer-checks`' `firstFailingLine` / `failingNames` reads. Otherwise a red row would quote the import-noise `ReferenceError`.
  - The body moved behind `isEntryPoint`, and the script now exports `buildBouncePack`, `renderOutputs`, `bouncePackDiffs` and `firstDifferingLine`.
  - A plain run, refactored, writes byte-identical outputs (`cmp` in a scratch copy).
- **`scripts/procgen/ci-producer-checks.mjs`**
  - New glob: `make-demo-*-pack.mjs`.
  - `EXCLUDED['make-demo-cloudberry-pack']`, with its reason in the file: Chromium, the fetched untracked `frontend/external/cloudberry/`, and the box lock.
  - A future pack maker enrols by its name, and is a `NO-CHECK-FLAG` red until it has a `--check`.
- **`scripts/procgen/check-procgen-help.baseline.json`**
  - The bounce entry left `importDoorEffectful`. The gate forced it: `--in-place` said "now INERT — it was fixed; remove it".
  - Only the entry was removed, the way e256175168 removed one.
- **New `scripts/procgen/makeDemoBouncePack.test.js`**, 7 pins:
  - the real `--check` exits 0, and both files keep their bytes AND mtimes;
  - committed equals fresh;
  - a 1-byte pack mutation names the pack only, at the right line;
  - an index-row mutation names the index only;
  - a missing file;
  - `firstDifferingLine`;
  - enrolment plus the cloudberry exclusion.
- **Docs:**
  - the `bounce.md` tool row;
  - the comment in `unittests_frontend.yml`'s producer job (comment lines only);
  - the regenerated `instruments.js` / `docsIndex.js`, and the GENERATED regions in procgen `README.md` (word count) and `architecture.md` (`withFlags` 484→485).

## Reds (each mutation reverted; the restored files `cmp`-match)

- **M1, one byte in the pack** (scratch copy, real spawn): rc 1, `FAIL frontend/region-libraries/demo-bounce-pack.json: --check: differs from a fresh generation (first differing line 251)`.
- **M2, the index row's `entry_count` + 1:** rc 1, `FAIL frontend/region-libraries/region_library_files.json: --check: differs from a fresh generation (first differing line 19)`.
- **M3a, a `--check` that writes DIFFERENT bytes:** `## PRODUCER | (battery) | TREE-MOVED | 0 | a --check wrote to the tree:`, then `## PRODUCER-DONE | 1 run | 1 red`, rc 1.
- **M3b, a `--check` that rewrites the SAME bytes:** `ci-producer-checks` stays GREEN (`1 run | 0 red`, rc 0). The mtime pin is red: `× the real --check exits 0 and writes nothing — expected 1796841606957.86 to be 1796841595877.87`.
- **Mutant, `bouncePackDiffs` ignores the index:** `× the index row changed → a red that names the index — expected [] to deeply equal [Array(1)]`.
- **Mutant, glob removed:** `× … enrols it by the glob — expected [...(101)] to include 'make-demo-bounce-pack.mjs'`, plus the battery's own `STALE-EXCLUSION make-demo-cloudberry-pack`.

## Gates

**Local, bounded (Ruling 52):**
- `ci-producer-checks` (full): `101 run | 0 red | 2 skipped | 0 known-red`, rc 0, 5m37s at jobs 6.
- `generate-procgen-reference --check`: 0 FAIL.
- `check-procgen-help --in-place` on both touched instruments: ALL PASS.
  - ⚠ Without `--in-place`, the gate measures committed files only. Its first run looked green because it skipped the uncommitted refactor.
- Vitest: makeDemoBouncePack, ciGatePlan, checkProcgenHelp, argvHelp, ciDocsOnly, `frontend/modules/procgenDocs/`, `scripts/procgen/reference/`: 13 files, 615 passed.
- No local browser run.

**CI at `3f9a8c66bb`, all success:**
- ut: 48380699467.
- JSUT push: 48380699301.
  - Suite: 33,921 passed / 0 failed (1,680 files). Slow tier: 518 passed.
  - Headless gates and the browser gate shards are green.
  - **Producer --checks** (job 148577600016):
    - `## PRODUCER-SKIPPED | make-demo-cloudberry-pack | its --check regenerates every level with the GAME'S OWN generator …`
    - `## PRODUCER | make-demo-bounce-pack | 0 | 0.8 |`
    - `## PRODUCER-DONE | 101 run | 0 red | 2 skipped | 0 known-red`
- TT dispatch: 48380833651, every job green. HEADROOM OK on every batch:
  - seedling-js 305.9 of 600 s (51%), the max;
  - seedling-wasm 274.5;
  - playback-bot 208.5;
  - seedling-js-solver 185.7;
  - fast 150.3 / 152.6;
  - apworld 137.0;
  - incremental 117.8 / 113.9;
  - seedling-lab 83.0 s.
- A `train_only` dispatch (48380713113) was cancelled while still queued: no train-tier import closure meets the diff. No train-tier run is quoted.

**Per-file JSUT delta** vs base run 48352327734 at `784550bc58` (33,914 / slow 518), parsed from every shard's job log:
- the only change is `scripts/procgen/makeDemoBouncePack.test.js`, new, +7;
- 33,914 + 7 = 33,921 ✓;
- 1,734 → 1,735 files;
- no other file changed count or status.

## Follow-ups (named, not fixed here, by the planner's ruling)

1. **`check-procgen-help.baseline.json` count drift:** `counts.importDoorEffectful` says 250, but the list holds 242 entries. Earlier hand removals did not decrement it; `--write-baseline` would write the length.
2. **`ci-producer-checks` cannot see a `--check` that rewrites identical bytes** (M3b). It watches `git status --porcelain`, not mtimes. A battery-wide mtime sweep would close it; for bounce, the new test's mtime pin covers it.
3. **The other pack makers:** `make-demo-cloudberry-pack.mjs` has a `--check`, but no CI runner can run it, so it stays EXCLUDED. Its `--check` does not compare its index row.
