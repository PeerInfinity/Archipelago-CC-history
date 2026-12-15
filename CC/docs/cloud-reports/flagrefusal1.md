# As built: `flagrefusal1` (FLAG-REFUSAL-1)

**Every procgen instrument refuses a flag it does not read.** Session `content-sets-flagrefusal1`, 2026-12-11 to 12-15.
Planners `concept-library-content-planning-14`, then `-15`. ⚖ the maintainer 2026-12-11: *"Do it now"* (c58f63e6), and
*"Yes, exempt these 5 (Recommended)"* (31a198ec). Tooling only: no engine, game, rules or frontend behaviour change.

## 1. SHAs

| | |
|---|---|
| First base | `eef3d82f1e`; code committed on main `c056370389` (train 384) |
| Merges of main | `eb1c92b0fd` (c056370389), `24dfd72006` (233abc0b40), `5a29591267` (6ea7f19eb8) |
| Frozen tip | `fb61e257cf`; 226 files vs 6ea7f19eb8, +2911/−1074 |
| Landed | main `219a46c91eb559f44bfe4369f24f4eb40923c1b4`, **train 425**, 2026-12-15, with maze-io-split-slow-limit `1152408a77` and nes-rom-s10 `0d3876e9d4`. Planner's check: argvStrict.js, argvRefusal.test.js and standing-values.json on main are identical to the tip's; main-push JSUT and unittests green |

The last two merges conflicted only in `architecture.md` (inside `GENERATED:procgen-instruments`) and
`generated/instruments.js`. They were regenerated; no hunk was resolved by hand.

## 2. What was built

- **The refusal.** `argvHelp()` calls `argvStrict.refuseUnknownFlags`. An unknown `--flag` or `-x`, or a positional given
  to a file that reads none, exits 2 by name before any lock, server, child process or write. A mistyped `--hots=` used
  to run against the default host, the main tree's server.
- **Known flags are derived, not listed.** `argvScan.js` learned the argv-context read forms: equals, indexOf, has,
  `includes=`, startsWith, list, const, single-dash, and flag-table `-x` keys. Each has a fixture and a mutant (R1).
- **Local `arg` copies.** 74 moved to `./reference/lib.mjs` in the main commit. The rest declare `@own-argv <reason>`:
  124 in that commit, then 3 for probes main brought (wandkillblast, wandchaserkill, crusherjam). The usual reason is
  that their `arg` answers null for an absent flag, where lib's answers the string `"null"` or `"undefined"`.
- **Five exemptions, pinned by name** (`@argv-open`, 31a198ec): ci-vitest-summary, export-seedling-view,
  profile-seedling-hammer-approach, profile-seedling-hammer-escape, seedling-control-for. A sixth is a question for the
  maintainer.
- **The census**, `argvRefusal.test.js` (75 tests): every flag a caller passes is one the script reads (standing rows, CI
  arms, workflows, `package.json`, tracked scripts, `Run:` blocks); `@argv-open` ⇔ an unclassifiable read; no undeclared
  local `arg`.

**Dropped forms.** The brief listed `includes-short` and `case-short`. Neither had a user, so neither was kept.
Single-dash flags arrive through `equals` and `list`, and a short-table form was added instead.

### The seven cliRun drivers (planner ruling D, `59becdb48c`)

dump-grid-growth, dump-shuffled-spiral, dump-sphere-growth, list-substrates, sphere-step, spiral-step and topdown-step
call `if (wantsHelp()) argvHelp(import.meta.url);`. Their own cliRun/cliFlags parser refuses an unknown flag, exactly as
on main: exit 1, outcome `usage`, and the `--json-status` file. **This is not an exemption**: they still refuse. Exit 2
means `oracle_mismatch` in cliRun's contract, so the generic refusal must not run first. The set is pinned both ways, with
mutants. One earlier pin of this slice changed with it: `sphere-step.js plan --zzz` now expects the driver's exit 1, and
argvStrict's verdict is asserted directly.

## 3. Defects found

1. The scanner dropped helper reads of `name`/`n`; 15 instruments would have refused their own documented flag.
2. `-i`/`-o` flag-table keys were not read (4 scripts; 2 gates pass `-o`).
3. Two stale `Run:` flags, never read since creation: `--keep-open` (check-seedling-ap-placement) and `--map`
   (probe-seedling-r5-l42-escape).
4. An over-read at base: witness-seedling-entities was credited `--ulp`/`--pct10` from a table `cell('ulp')` call.
5. **Mine:** the context scan took 11.5 s on the imported `solverBot.js`, which pushed one `--help` past its 15 s
   ceiling. Fixed with an exact short-cut.
6. Inheritance credited argvStrict's `push('dynamic')` to ci-gates. A local helper now counts across an import only if
   its declaration reads argv.
7. **Mine, found by the node re-bank:** a positional handed to an imported parser was refused (`a50bb5d5c9`).
8. **Mine, found by a trial merge:** `main(argv = process.argv.slice(2))`. The parameter pattern `[^)]*` stopped at the
   inner paren, and the truncated parameter shadowed the right declaration (`0c52055a8c`).

The cliRun contract break (§2) was also mine. CI found it, and I first missed it (§6).

**Whole-set comparisons** (`allk.mjs`: known flags, positionals and unclassified reads of every argvHelp caller, 577 at
the time): identical with and without the short-cut of defect 5 (whole scan 108 s → 65 s), and identical before and after
the defect 8 fix.

## 4. Evidence at the frozen tip `fb61e257cf`

| Run | Result | vs main `6ea7f19eb8` |
|---|---|---|
| JSUT push 49602889829 | 1852 files / 36126 tests, 0 failed | 49578554087: 1851 / 36051; only argvRefusal.test.js differs (+75) |
| TT dispatch 49602959290 | 13/13 jobs, 800 in-app rows PASSED | 49578550035: 800, identical row by row |
| train_only dispatch 49602966147 | 5/5 shards, 220 tests | the same count, shard for shard |
| unittests 49602889812, type check, Analyze, upstream-rules-addon | success | |

**The calib tier was NOT RUN**, locally or in CI (planner ruling).

Local: 209 derived default-tier files / 4640 tests; regen `--check` MATCH; check-procgen-help ALL PASS (574 instruments,
242 on the import-door baseline); `gates.mjs --list` md5 `1e819fd8e82d1e5c34c3a350993c63eb`, the same as main's.
engineMd5 `9129df7fe5819b5a1bba7aad06e96db4` (43 files), closure ∩ diff = 0.

## 5. The bank

**Carried, not re-run at the tip** (planner ruling): 86 rows MOVED at the merged tip, all by main's landed trains since
`233abc0b40`; values measured at `01ea5cfde9` (46 node) and `45d93f39d5` (38 browser), not re-run at `fb61e257cf`. The
other two are kept rows with older values. These rows are not verified at the tip. 0 rows moved by this slice's diff
alone; 5 also hold a file it touches.

- **Stale at base.** The 86 keyed rows were already stale at the slice's base. Any code edit to `argvScan.js` moves all
  of them, because it is in every argvHelp instrument's closure.
- **Always moved after a bank commit:** slice-records and seedling-full-tier-owed, whose key data includes
  `standing-values.json` itself. After the 12-12 browser bank 5 rows read MOVED: these two, the two kept browser rows,
  and solve-seedling-r8-d2 (then red on main and tip alike; banked on 12-14).
- **Kept browser rows.** `procgen-presets`: no Cloudberry site in either tree, red on both. `sphere-envelope-resume`:
  flaky on main too ("button not found/enabled"); on 12-14 main red 1/1, tip red 2/3.
- **item-channels** refused once on 12-12, then passed on both trees and banked 18/0. It passed first time on 12-14.

**13 rows hold a value or total different from main's old bank.** Each gave the same result on main and on the tip under
one lock: the 7 identity rows (empty pairs c3/c6, carved pairs c4, ENEMY census, killgate s2/s5/s9), slice-records
68/0/51, seedling-source-pin 8/0, loop-costs-one-model 5/0 (main's `275aac4135`), seedling-producer-boundaries 19/0/13,
solve-seedling-r8-d2, and full-tier-owed's checkpoint. Which main commits moved the identity rows and slice-records was
not traced.

**producer-boundaries 23/0 → 19/0/13.** The gate compares each successor's boot with a latch cached for the
predecessor's exact bytes, and that cache is local to one machine. Main's row was measured 09-27 (`c7b2e34553`) over 23
boundaries; there are now 32. The 13 refused predecessors are recordings changed or added since, with no cached latch:
r8-solve-18, r8-d2-19 and r9-solve-18/19/20 (`40714297de`, `3b7b9654d3` and later), and the new campaign segments
r9-solve-13-v2, 0-v3, 12, 21, 22, 29, 31, 30 (`d3beb4a7f7`, `a16cfff654`, `ae371cee83`). 0 DISAGREES. REFUSED means
"could not be asked", not "wrong". Main refuses the same 13.

## 6. Misreads and a disclosure

- **A red CI run left unread.** JSUT 49068096518 at `9d16ed7102` (pushed 12-12, 20:44 PT) was red on
  `cliContract.test.js`. It was queued at the last read and never re-read, and the bounded lists did not include that
  test. The same red returned at `f89ce41d56` on 12-14. *Lesson: an unread run is an owed read; derive the bounded list
  from the diff.*
- **A head-cut diff.** `head -10` hid the third bytes-keyed row (seedling-rerecord-rehearsal). *Read diffs in full.*
- **A first-line comparison.** wandkillblast's `arg` was reported as "byte-for-byte lib's" after reading only its first
  line. It is not: it answers null, lib's answers `"null"`. Corrected before any code relied on it.
- **Disclosure.** `identity: generated set` drives Chromium, although it sat in the node list; it launched a browser
  during the 12-12 node pass. It moved to the browser list. *A row's kind does not say whether it opens a browser.*

## 7. Follow-ups (not built)

- `scripts/dev` and `scripts/setup` have no refusal.
- R5: 6 runnable `.js` files in `scripts/procgen` do not call argvHelp.
- The help gate covers `.mjs` only.
- `scripts/quicklaunch/generate-docs-index.mjs` and `scripts/tutorials/generate-tutorial-docs.mjs` call argvHelp, so they
  refuse at run time, but they are outside the census. Their callers pass no flag or `--check`, which both read.

## 8. Appendix: controls

Mutations, each red and then restored byte-identically (`cmp`):

- `--bogus` added to a call in `identity-block.sh`: the census goes red, naming the script and both callers.
- ci-summary's `@own-argv` block removed: red, naming the file.
- `standing-values.mjs --wirte`: exit 2, empty stdout. A spy on child_process and fs writes logged neither (its positive
  control caught both), the box lock file was unchanged, and no file was newer.
- Defect 8's fix reverted in place: red for the function and the call form.
- Ruling D, two on-disk mutants: 4 failed / 71 passed, and 5 failed / 70 passed.

The whole-set comparison script (`allk.mjs`), run once as is and once with the short-cut disabled, then `cmp` on the two
outputs:

```js
import { readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { join } from 'node:path';
const P = join(process.cwd(), 'scripts/procgen');
const T = await import(P + '/argvStrict.js'); const { maskComments } = await import(P + '/maskComments.js');
const files = execFileSync('git', ['ls-files', 'scripts/procgen'], { encoding: 'utf8' }).split('\n').filter((f) => /\.m?js$/.test(f) && !/\.test\./.test(f));
const out = {}; const t0 = Date.now();
for (const f of files) { const a = join(process.cwd(), f); const t = readFileSync(a, 'utf8'); if (!/argvHelp\(\s*import\.meta\.url/.test(maskComments(t))) continue;
  out[f] = [T.knownFlagsOf(a, t), T.positionalReadsIn(t).map((x) => x.form), T.unclassifiedArgvReadsIn(t, { file: a }).map((x) => x.why + x.at)]; }
writeFileSync(process.argv[2], JSON.stringify(out)); console.log(Object.keys(out).length, 'entries', Date.now() - t0, 'ms');
```

```
577 entries 65419 ms
577 entries 107941 ms
ANSWERS IDENTICAL
```
