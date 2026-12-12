# HOST-CLEANUP-1 — gates read `--name=` with lib's `arg`; `ci-gates.mjs` refuses a flag it does not read (as-built)

- Session: `content-sets-hostcleanup1` (Opus), planner `concept-library-content-planning-13`.
- ⚖ the maintainer 2026-12-10, Q2: **"Finish the --host cleanup (Recommended)"**. Tooling only; no player-visible change.
- Base `origin/main` 692d248a38 (train 373, HOST-FLAG-1). Branch `hostcleanup1` on the fork:
  - `fd68776eda` hostcleanup1: gates read --name= with lib's arg; ci-gates refuses a flag it does not read
  - `725820c937` standing-values: re-bank 26 rows at fd68776eda (hostcleanup1)
- 56 files, 0 gitlinks. The only file outside `scripts/procgen/` is the generated
  `frontend/modules/procgenDocs/generated/instruments.js` (8 lines: one script's helper name).

## The count (the maintainer's option said "48"; measured at base)

- In `scripts/procgen`, 249 files define an argv helper named `arg`. **51 of them are gates** (`check-*.mjs`, out of
  106); 198 are not.
- The 51 gates:
  - **33 IDENT**: byte-identical (normalised) to `reference/lib.mjs:24`. 26 are top-level, 7 nested in a function.
    One of them, procgen-reference, already imported lib for something else.
  - **12 NEAR**: written differently but returning the same thing at every call site.
    - 10 nested `?.slice(name.length+3) ?? fallback` copies (the concept/meta trial and seedling `*-play` gates).
      Every call passes a string fallback.
    - procgen-help: an argv-alias copy of lib's form.
    - seedling-wasm-pages: lib's form written as `(n, d)`.
  - **6 DIFFERENT**:
    - 5 answer `null` when the flag is absent, and their callers branch on it: canonical-placements, sidecar-fields,
      regenerate-region-control, slice-records, procgen-presets. Lib's `arg` returns `String(fallback)`, i.e. the
      string "null"/"undefined".
    - procgen-maze-recipe takes a space-separated value (`--seeds 1,2`).
- **Migrated: 45** (33 + 12). **Kept: 5** with `@own-argv <reason>`; maze-recipe's reader is renamed `spaced`.
- Copies outside scope, left alone: the 198 non-gate files (23 of them lib-identical), 30 `scripts/dev/*.mjs`, and
  `scripts/setup/fetch-cloudberry-site.mjs`.

## ⛔ What a code edit costs in re-bank (measured; read before planning a follow-up)

`standing-values --keys` (read-only, no lock): one `export const __probe = 1;` appended per file, then restored
byte-identically.

- A comment-only edit moves **nothing**: keys hash esbuild tokens. A `void 0;` moves nothing either.
- `reference/lib.mjs` or `argvHelp.js`: **all 206 keyed rows** move.
- `gateRoster.js`: **74 rows**.
- One gate: its own row, plus `identity: generate-procgen-reference.mjs` and `gate: procgen-reference` (plus
  seedling-wasm-pins for editor-boot).
- `ci-gates.mjs`: those 2. A new untracked module: 0.

What that meant for the design:

- lib.mjs, argvHelp.js and gateRoster.js are untouched (`git diff --quiet` on all three).
- So "make lib's `arg` return the fallback verbatim", which would have let all 50 non-space copies migrate, was out.
- So was "every instrument refuses unknown flags through `argvHelp()`".
- And `@own-argv` is read in the NEW `argvStrict.js`, not in `gateRoster.js` (planner-accepted deviation).

## What was built

- 45 gates: the local copy is deleted and `import { arg } from './reference/lib.mjs'` added at top level. One stale
  comment in check-procgen-docs was fixed.
- 5 gates keep their copy, each with an `@own-argv <reason>` docblock line (comment-only, so no key moves).
- check-procgen-maze-recipe: `arg` → `spaced`, with a 2-line note.
- NEW `scripts/procgen/argvStrict.js`:
  - `knownFlagsOf(file)` = argvScan `flagsIn` ∪ `inheritedFlagsIn` ∪ `help`. This is the one source: the file's own
    reads, the same derivation `--help` prints.
  - `unknownArgsOf` refuses an unknown `--name`, any positional, and any single-dash switch.
  - `refuseUnknownFlags(import.meta.url)` acts only when the file is the entry point. It exits 2 and names the
    offenders and the known flags on stderr.
  - `ownArgvIn` (refuses an empty or duplicated declaration), `localValueReadersIn` (any depth, argv-alias aware,
    comment-blind), `declaresLocalArg`.
- `ci-gates.mjs` calls `refuseUnknownFlags` on the line after `argvHelp()`. That is before the plan is computed and
  long before `takeBoxLock`. Its imports take no lock at module scope: boxLock.js only registers exit/signal handlers.
- NEW `scripts/procgen/gateArgv.test.js` (21 tests). Gates are read from disk; there are no typed lists.
  - No gate declares a local `arg` unless it has `@own-argv`.
  - No gate declares any `--${x}=` argv reader, under any name, unless it has `@own-argv`.
  - No stale `@own-argv`.
  - Detector fixtures: nested, renamed, alias, comment-blind, and the space form not counted.
  - Every flag any caller passes is ⊆ `knownFlagsOf(ci-gates.mjs)`. Callers are the workflow run lines plus code
    lines in `scripts/procgen`. Found: changed, deadline-s, host, json, plan, push-scope, set, shard, write-costs.
  - The Run: block's documented flags ⊆ known.
  - A spawned `ci-gates.mjs --plan --list` exits 2 with an empty stdout. `--plan` keeps this safe even if the refusal
    broke.

## Mutations (each red, each restored; `cmp` identical)

1. The lib copy re-added to check-seedling-editor-boot.mjs → 2 reds, both naming `check-seedling-editor-boot.mjs`.
   1b. An empty `@own-argv` in canonical-placements → `argvStrict: check-canonical-placements.mjs has a malformed
   @own-argv line`.
2. The incident, for real: `node scripts/procgen/ci-gates.mjs --set=browser --host=http://localhost:8170 --list`
   → rc=2 in 196 ms, stdout 0 bytes. stderr: "ci-gates.mjs: REFUSED — it does not read `--list`. Nothing was
   started and no lock was taken." plus the 14 known flags.
   `~/.cache/seedling-box/lock.json` was ABSENT before and after (takeBoxLock creates it). Gate/chrome processes
   before/after: 0/0.
3. ci-gates `arg('push-scope'` → `arg('pushscope'` → red `--push-scope`: "passed by unittests_frontend.yml ×2,
   ciPathFilter.test.js, but ci-gates.mjs reads no such flag".

## Enumerators, base → tip

- `gates.mjs --list`: IDENTICAL (109 lines, md5 `64edf40cde68443a7aa57a470ff843d1`). No roster `flags`, no CI arm.
- `generate-procgen-reference --check`: after regeneration, ALL MATCH. The only change is maze-recipe's
  argvHelpers/`how` (`arg` → `spaced`). Counts unchanged: 568 files, 493 with flags.
- `check-procgen-help --in-place --only=<each>`: 52/52 ALL PASS; no baseline moved. `--only=` takes ONE file.
- Engine closure: 43 files, engineMd5 `6ed6755312fb40c1de328968decb07e9`; ∩ this slice = ∅.
- Bounded vitest (the 30 files that read the roster, CI plan/summary/path-filter, standing values, rowInputKey,
  argvHelp, the help baseline, generated, boxLock, …): 30/30 files, 1031/0.

## Re-bank

- `--keys` diff base→tip: **46 keys moved**; 18 have nothing banked, leaving **28 banked rows**.
- Beyond the edited gates, a shared SPAWN population (537 members) contains the edited gates. That is why
  procgen-presets, sidecar-fields, full-tier-owed, wasm-pins, rerecord-rehearsal and the level pre/post-sword
  identities moved.
- Method: the code was committed first; the wasm submodule was initialised (no gitlink change); each row was written
  with `--write --key=` and took the lock itself; this worktree was served on :8000 after an `ss` check and killed
  by PID.
- Re-banked, all green:
  - **7 node rows**: maze-recipe 3/0, rerecord-rehearsal 28/0, wasm-pins 0/0, sidecar-fields 0/0, the
    generate-procgen-reference identity, level pre-/post-sword (same md5).
  - **19 browser rows**: omsi 13/0, procgen-docs 218/0 (was 134), lab-hosting 86/0 (78), procgen-reference 21/0,
    atlas-maze 11/0, editor-arm 234/0 (226), boot 51/0 (41), edit 71/0, export 29/0, lanes 22/0, overlays 24/0,
    phases 94/0, refusal 21/0 (20), sequence 36/0 (35), shapes 37/0, solve 11/0, switch 62/0, world 50/0, ta 3/0.
    The counts that moved are against banks from older heads (mostly 3c5575a4dd).
- **2 refused, banked values KEPT, pre-existing/environmental.** Control: base code (a throwaway LOCAL CLONE at
  692d248a38, submodules at the same pins) vs tip, under ONE box lock, against the same server:
  - `gate: seedling-full-tier-owed`: base rc=1 11.6 s "3 CHECK(S) FAILED" / tip rc=1 12.0 s, the same 3. The
    campaign, map-walk and mechanic categories each say "(i) THE GAME BUILD moved — flashPanel/wasm 9968c7dda4c0 ->
    51e1e57a0e34". A Windows full tier is owed on main. 5/0 @3c5575a4dd kept.
  - `gate: procgen-presets`: base rc=1 1.8 s / tip rc=1 1.8 s: "fatal: no Cloudberry site at
    …/frontend/external/cloudberry". 185/0 @c73273648b kept.
- **⚠ 2 rows flipped cheap → `cheap: false`, so they are now CI-SOURCED (read from CI's arm, no longer run by a
  local `--write`):**
  - `gate: sidecar-fields`: 88.5 s, against an 11.7 s bank @3c5575a4dd. Two warm tip runs: 88.3 s and 85.9 s. Under
    one lock: base 88.4 s vs tip 87.9 s. **The tree got slower, not this slice.** Once the row reads `cheap: false`,
    `--force-row` and `--redrive-unchanged` quote CI (helper exit 2 with no CI run at the SHA) instead of running it.
  - `gate: seedling-editor-arm`: 96.1 s, against a 66 s bank at the top of the hysteresis band. **Its base was NOT
    timed** (planner ruling (i): the slice changed only its import line).

## CI at the exact tip 725820c937 (pushed to the fork, branch `hostcleanup1`)

- **ut** 48709673342: success. Its Python legs were skipped ("Python tests needed?" said no; the slice touches no
  Python).
- **JSUT** push 48709673537: success, 19 jobs success and 2 skipped (train tier; "Same SHA already green?").
  - Every Browser gate shard (including seedling-editor-world +14, ap-placement +17, the lab, e1–e3 and *-play
    shards, wasm-ship), both Headless procgen gate shards and the Producer --checks: green.
  - Vitest: **34501/0 over 1717 files**. Slow tier: 538/0 over 59.
- **Per-file JSUT delta** vs base 692d248a38. The base's main push 48701635472 skipped its suite ("already green"),
  so the base is the js-land push 48687484643: 34480/0 over 1716 files, slow 538/59.
  - Shard 1: 572/11895 → 573/11916, i.e. +1 file and +21 tests. That is `scripts/procgen/gateArgv.test.js` (new, 21
    tests).
  - Shards 2 and 3 and the slow tier are identical.
- **TT** (test-templates.yml, dispatched) 48709678071: success, 13/13 jobs. **HEADROOM OK on every batch**:
  fast 27/28%, incremental 19/19%, apworld 28%, playback-bot 31%, seedling-js-solver 32%, seedling-js 50%,
  seedling-wasm 37%, seedling-lab 16%.
- `git merge-tree --write-tree --name-only origin/main HEAD`: clean.
  - At push time origin/main was the base.
  - Re-checked after CI against e2a42e8487 (frontend-s4-small-default landed): still clean, tree eaf97d446d.

## Follow-ups (not this slice)

- Every instrument refuses unknown flags for free through `argvHelp()`: a CODE edit to argvHelp.js, so a **full
  206-row re-bank**.
- The 198 non-gate `scripts/procgen` copies, and the scripts/dev + fetch-cloudberry copies.
- js owns the full-tier-owed and procgen-presets environment reds, as before.
