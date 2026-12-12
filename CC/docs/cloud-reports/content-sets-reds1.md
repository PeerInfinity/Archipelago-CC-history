# Content sets REDS-1: three check scripts that were red on main

Branch `reds1` on the fork, worktree `Archipelago-CC-wt-reds1`, built on origin/main
**`3aac7884ce6269dec8eb7e2662b915adabd1acc2`** (train an-effects1). Planner: concept-library-content-planning-11.
Session: content-sets-reds1 (Opus). No player-visible change; no preset, producer, generator or engine-closure file
touched.

⚖ the maintainer's ruling (via user-decisions-liaison-10, uuid d933264a, 2026-12-07T05:56:51Z): **"Fix the three known reds
(Recommended)"**. The option said: repair the checks, with no player-visible change.

Planner rulings: Phase 0 accepted. Red 1 = STOP/report (the D3 hand-off, §3). The arrival mirror (§2) is in scope
because it is the check's own hand copy. Re-bank SKIPPED (§4).

## Commit

| SHA | What |
|---|---|
| `bfba58c067` | `scripts/procgen` only, 5 files, +133. The two UI checks preload and mirror the panel's `arrival`. Two non-builders preload. New guard `preloadCallers.test.js` |

## 1. The three reds at base (`3aac7884ce`)

| # | Check | At base |
|---|---|---|
| 1 | `check-region-library-roundtrip.mjs` | `Fill.FillError: Could not access required locations for accessibility check. Missing: [region_1_0__region_1_0__slot_0__0_5]` (14 s, CPU only) |
| 2 | `check-region-library-ui.mjs` | `WorldContentError: world content: the default content pack(s) [maze] were not preloaded (preloaded: []): this process builds a world synchronously, so it must await preloadDefaultContent …` |
| 3 | `check-spiral-steps-ui.mjs` | the same `WorldContentError` |

2 and 3 die in node, before any browser.

## 2. Reds 2 and 3: two causes, both in the checks' node half

**Cause A: the C4 miss.** C4 (`febf8a0559`, 2026-11-10) listed both checks among "the browser-only checks … which load
`/frontend/`, so the app's boot preloads". But each also builds a headless monolith in node:
- `check-region-library-ui.mjs`: `loader.buildLibrarySpiralConfig` → `engine.arrangeShuffledSpiral` → `buildRulesJson`;
- `check-spiral-steps-ui.mjs`: `arrangeShuffledSpiral` + `buildRulesJson`.

C4's call was a no-op until a substrate declared a default pack. The maze declared one in R2 (`7f1680112b`, 2026-11-11,
`mazeRoomLibrary.js` `defaultContentPack`). From then on `worldContent.assertContentLoaded` refused. That date comes from
reading the code, not from a bisect: a green run at the parent would have driven Chromium. Fix: `await
preloadScriptContent()` after the library registers, as C4's other callers do.

**Cause B: the arrival hand copy (found behind the crash).** With the preload alone, check-region-library-ui gave
36 PASS / 2 FAIL:
- `FAIL: Phase A: panel rules.json === headless buildLibrarySpiralConfig + arrange + compile`
- `FAIL: Phase B: post-reload rules.json === same headless world`

A diagnostic run (an untracked copy that dumped both JSONs, since deleted) found exactly 5 differences, all
`preset_sidecars/1/<region>/playable_payload/arrival`: present in the panel, absent in the headless build.
`14a7f86429` (2026-10-10, tutorial-bugs: "maze rooms can play as ZONES") added
`...(params.mazeArrival === 'zone' ? { arrival: 'zone' } : {})` to the panel's compile input (`presetRun.js`, default
`mazeArrival: 'zone'` in `mazeProcgenParams.js`). The checks' hand-copied monolith never got it.

**So both UI checks have really been red since 2026-10-10. The 2026-11-11 preload crash only changed how.** Fix: each
monolith spreads the same expression, with the value read through `panelDefaultParams().mazeArrival` rather than typed.

### Green at the tip (`bfba58c067`), my own server on :8150, box lock taken by each script

```
node scripts/procgen/check-region-library-ui.mjs --host=http://localhost:8150   → exit 0, 38 PASS
  All region-library UI assertions passed.
  ALL CHECKS PASSED
node scripts/procgen/check-spiral-steps-ui.mjs --host=http://localhost:8150     → exit 0, 23 PASS
  ALL CHECKS PASSED
```

Both equal the banked values (38/0, 23/0).

## 3. Red 1: STOP. It is the D3 exit-pocket gap, handed to design-13 (`tile-d3-exit-pocket`)

- **Bisect** (throwaway detached tree, 13 steps, CPU only). Good: `64f670cf68` (2026-09-13, "All region-library
  round-trip assertions passed."). **First bad: `7379b019dc`** (2026-10-10) "fix(maze generator): an exit tile is a
  dead end — no target is reachable only over another exit" (`isDeadEndExit`).
- **Cause.** The committed demo library `frontend/region-libraries/demo-maze-pack.json`, entry `mz_cross`: `slot_0`
  sits at (0,5), and its only open neighbour is `exit_3`'s tile at (0,6). With exit tiles as dead ends, the extractor
  prices the slot `False_`. The emitted `Rules.py`:
  ```
  world.set_rule(multiworld.get_location("region_1_0__region_1_0__slot_0__0_5", player), False_())
  ```
  `mz_cross` (`E` exit, `S` entrance, `0/1/2` slots):
  ```
  ##E########
  ##.########
  ##.########
  ...########
  .##########
  0####S#####
  E####.#####
  .####.##1.E
  .2.......##
  #####.#####
  #####E#####
  ```
- **Why it is out of scope.** The fault is not in the check. `demo-maze-pack.json` feeds the shipped preset
  `shipped:library-spiral-demo` (`presetDefs.js`, `library_id demo-maze-pack-3dd25239`, a content-hash id, so any edit
  renames the library), the maze lab, the labMazeLibrary in-app rows and about 15 unit tests. The alternative fix is
  the extractor. Neither is this slice's.
- **⚠ Player-visible:** in the shipped library-spiral demo, any world that places `mz_cross` carries a slot location
  that AP logic calls unreachable.
- **Already known.** This is the "D3 gap" in `lab-maze-export-derived-rules` Phase 0 §1.4: "demo pack `mz_cross`
  (exit_0, slot_0), `mz_hub` (exit_3) and `mz_spur` (exit_2)" become `False_` under `isDeadEndExit`. design-11 accepted
  it "as a gap that predates this slice" and kept it as a measure-only backlog item. The planner now routes it to
  lab-16 / design-13 (`tile-d3-exit-pocket`) and to the maintainer as a separate ask.

## 4. Why nothing caught them, and the bank

- **No CI runs any of the three.** Each carries `@ci-box V3b adopted this script's NAME, not its RUN`. The UI pair
  drive `localhost:8000` and read `--host=` by hand; the roundtrip shells out to the venv and `Generate.py`.
- **The bank never claimed the rows were current.** `standing-values.mjs --keys` at base: `gate: region-library-ui`
  MOVED (`6802ef08…`, was `ee3861a0…`) and `gate: spiral-steps-ui` MOVED (`b6b91e8f…`, was `11acd6a1…`). Both had
  last been measured at `3c5575a4dd` (2026-09-16). Whole bank: `222 row(s) — 88 MOVED, 0 unmoved, 118 with nothing
  banked, 16 unkeyable`. The bank is a dated snapshot, and nothing fails when a moved row goes un-remeasured.
  `gate: region-library-roundtrip` is derived but has never been banked.
- **Re-bank SKIPPED (planner ruling).** `standing-values.mjs --write --key='gate: region-library-ui'
  --host=http://localhost:8150` refused the row: `MOVED row REFUSED: gate: region-library-ui — exited 1 after 1.8 s —
  total "1 CHECK(S) FAILED" — the banked "38/0" @3c5575a4dd is KEPT` (the bank diff was reverted). The roster passes
  `--host` only to a gate whose source reads `arg('host'` (`gateRoster.js` `readsFlag`). These two read it by hand, so
  `--write` ran the bare command against :8000, where no server was listening. Serving the slice tree on :8000 was
  ruled out, because :8000 means the primary tree. **The bank stays at `3c5575a4dd`.** Its values (38/0, 23/0) equal
  the tip runs in §2.
- **Follow-up (roster gap):** 18 `scripts/procgen` gates carry the same `@ci-box … reads --host= by hand, not in the
  roster's one flag spelling` line, so `standing-values --write --host=` cannot point any of them at a worktree's
  server. Moving them onto `arg('host', …)` is its own slice: it moves roster flags, `@ci-box` wording and the derived
  instruments.

## 5. The guard: `scripts/procgen/preloadCallers.test.js`

Default tier, about 0.3 s. The rule is: any tracked `scripts/**/*.{mjs,js}` (not `*.test.js`) that imports a
default-pack library must call `preloadScriptContent` / `loadPipelineSubstrates` / `preloadDefaultContent`.
- **No hardcoded list.** The library set is `SUBSTRATE_LIBRARIES` filtered by whether the library's own source declares
  `defaultContentPack:`; today that is the maze and the text adventure.
- **Which imports count.** Static, side-effect and `import(...)` forms, read from comment-stripped source.
- **No exemptions.** The two scripts that import such a library without building a world now preload too:
  `check-loop-costs-one-model` and `region-library-validate`. Their output did not change:
  - loop-costs: PASS/ALL-PASS lines md5 `e4dd8c338242c9b299f75ea4dfb7b4c0` at both base and tip;
  - validate: `OK: demo-maze-pack-3dd25239 — 4 entries (4 maze) (0 warnings)` at both.
- **Phase-0 overcount corrected.** `check-procgen-maze-recipe` only names `mazeRoomLibrary.js` in a `@key-inputs`
  comment, so it is not an importer and is unchanged.

Mutation reds, each restored afterwards (6/6 green):
1. The preload line dropped from `check-region-library-ui.mjs` → `1 failed | 5 passed`, naming that file.
2. A new tracked `zz-mutant.mjs` with `import '…/mazeRoom/mazeRoomLibrary.js'` and no preload → red, naming it.
3. The 4 scripts reverted to base → red, naming exactly `check-loop-costs-one-model`, `check-region-library-ui`,
   `check-spiral-steps-ui`, `region-library-validate`.

The file's own synthetic arms cover 4 import forms, a library named only in a comment, and a preload only in a comment.

## 6. Gates

- **Engine closure:** `engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files …)`; no `scripts/procgen` member, so
  closure ∩ diff = ∅. No preset or producer touched.
- **check-procgen-help (full):** `ALL PASS — --doors=all: 566 instrument(s) answer --help with no side effect …; 243
  are on the import-door baseline …`. That run started before the arrival edit, so `--only=` was re-run on both UI
  checks after it: ALL PASS. Baseline unmoved.
- **check-procgen-docs:** ALL CHECKS PASSED. **generate-procgen-reference --check:** `ALL 7 GENERATED MODULES AND 5
  MARKDOWN REGIONS MATCH THE CODE`.
- **Bounded vitest:** `preloadCallers.test.js` + `frontend/modules/procgenDocs` = 9 files / 504 tests passed.
- **CI at `bfba58c067`:** see §7.
- **Queue overlap (js-35):** `git diff --name-only origin/main...$t | grep -a -F -x -f <(git diff --name-only
  origin/main...origin/reds1)` over `aa20c96f70 96a7125507 98ae46cb4c fbebdf8dbe ef3e44e287 e3002c27b1
  origin/hammer-stack-off7` is empty for all 7.

## 7. CI at the exact tip `bfba58c067` (base runs at `3aac7884ce` alongside)

| | Tip | Base |
|---|---|---|
| JSUT | `47766564463` success, every job ran | `47737804101` (js-land train-319 push; `47747666809` on main only said "already green") |
| ut | `47766564489` success; Python legs skipped (scripts-only push) | `47747666781` success |
| TT (dispatched; test-templates runs on push only for main) | `47766653987` success, 12/12 jobs | `47747666733` success, 11/11 |

**JSUT, per file** (job logs, the `✓ <file> (N tests)` lines of all default + slow shards): the only difference is
`+ ✓ scripts/procgen/preloadCallers.test.js (6 tests)` (1679 → 1680 file lines). Default tier totals 33158 → 33164
(+6; base shards 11212/11543/10403, tip 10402/11543/11219, so the files re-partitioned). Slow tier 49 files / 490 tests
at both.

**JSUT, CI-GATE lines** (`gate | count | exit`):
- Headless gates: 14 at base, 14 at tip, identical. That includes `gate: loop-costs-one-model | 5/0 | exit=0`, the one
  gate a changed script feeds. Its full text matches too: "ALL PASS — ONE MODEL: 5 document(s) byte-identical …".
  The only full-text change is `sidecar-fields` timing (21384 → 25919 ms).
- Browser gates: 40 at base, 39 at tip. The missing line is `gate: seedling-wasm-ship | 415/0`. That is expected:
  since P4 a slice push runs that gate only for its declared paths (`@ci-paths-slice declared`), and the base run was
  a js-land push. Every other line is identical.
- The two UI checks and the roundtrip have no CI-GATE line at either run (`@ci-box`, §4).

**TT HEADROOM, tip (base):**
- fast 160.9 s / 174.2 s bundled, 27–29% (161.8 / 163.5 s);
- incremental 117.4 / 116.0 s, 19–20% (114.5 / 114.5 s);
- playback-bot 186.9 s, 31% (183.3 s);
- seedling-js 380.1 s, 63% (384.3 s);
- seedling-js-solver 187.8 s, 31% (183.3 s);
- seedling-wasm 399.0 s, 67% (267.9 s, 45%);
- apworld 170.0 s, 28% (only at the tip: the dispatch runs it, the base push did not hit its pushPaths).

All are HEADROOM OK, and every in-app row passed. The seedling-wasm span rose 131 s with no change in its closure
(this slice touches only `scripts/procgen`). Read it as runner variance; it stays under the warn fraction.

## 8. Follow-ups

1. **D3 exit pocket** (§3): `mz_cross` slot_0 (and, per lab Phase 0 §1.4, `mz_hub` exit_3 and `mz_spur` exit_2) in
   the shipped demo library. Owner: design-13 (`tile-d3-exit-pocket`), then the maintainer. When it is fixed,
   `check-region-library-roundtrip` goes green, and its row can be banked for the first time.
2. **Roster `--host` gap** (§4): 18 `@ci-box` gates read `--host=` by hand, so `standing-values --write --host=`
   cannot re-bank them from a worktree. That includes `gate: region-library-ui` and `gate: spiral-steps-ui`, whose bank
   stays at `3c5575a4dd`.
3. **Stale bank** (§4): 88 of 222 rows MOVED at base. Nothing turns a moved, un-remeasured row red.
