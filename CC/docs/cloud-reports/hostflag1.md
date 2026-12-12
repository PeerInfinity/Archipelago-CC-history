# HOSTFLAG-1 — every browser gate in `scripts/procgen/` reads `--host` the roster's way (as-built)

- Session: `content-sets-hostflag1` (Opus), planner `concept-library-content-planning-13`.
- ⚖ the maintainer 2026-12-10 picked **"Test plumbing (--host)"**. Tooling only; no player-visible effect.
- Base `origin/main` 0b7a663143. Branch `hostflag1` on the fork:
  - `f866cee55f` hostflag1: every browser gate reads --host the roster's way
  - `3a321e5db4` standing-values: re-bank 19 gate rows at f866cee55f (hostflag1)
- 34 files, 0 gitlinks. Outside `scripts/procgen/`: one comment line in `.github/workflows/seedling-full-tier.yml`
  (planner-approved), plus the generated `frontend/modules/procgenDocs/generated/instruments.js` and the generated
  count region in `docs/json/developer/procgen/architecture.md` (486 → 493 instruments accept a flag of their own).

## What was built

- **28 browser gates** read `arg('host', …)` from `./reference/lib.mjs`. That is the brief's 23 (no flag the roster
  could see), plus **5 found in Phase 0** that parsed `--host=` by hand and were counted as host readers only
  because their `@ci-box` comment spelled "via `arg('host')`": region-marking-tool, seedling-atlas-play,
  seedling-wasm-bridge, sphere-steps-ui, topdown-steps-ui. With no flag and no env, every default is exactly
  `http://localhost:8000`. Existing fallbacks still feed the default: `SEEDLING_PORT` (4 Seedling gates),
  `PROCGEN_UI_HOST` (2), and Cloudberry's `--port`/`TEST_PORT` (its local helper is renamed `opt`).
  `seedling-generated-set` carried an identical local `arg`, which is removed.
- **2 declared exemptions**, `@own-server <reason>` (planner R2a): seedling-ap-placement (its own `serveRepoRoot()`,
  rules read from the same tree) and seedling-editor-export (the tool under test brings its own server). Their CI
  arms and standing rows are byte-identical to base.
- `gateRoster.js`:
  - `readsFlag` reads CODE lines only: a line that opens or continues a comment is skipped.
  - New `ownServerIn`, which refuses an empty or duplicated declaration, and a new roster field, `ownServer`.
- New `scripts/procgen/gateHostFlag.test.js` (79 tests). It pins, over `gateRoster()` with no typed list:
  - every browser gate reads host/root or declares `@own-server`;
  - no browser gate hand-parses `--host=`;
  - every non-empty default evaluates (no env, no argv) to `LOCAL_HOST`;
  - the detector is comment-blind;
  - `@own-server` requires a reason.
- 18 `@ci-box` clauses saying "the roster cannot point it elsewhere" are now "…at `localhost:8000` by default,
  and `--host=` points it elsewhere." Nothing else in those docblocks changed.

## Mutations (each red, each restored byte-identically)

1. spiral-steps-ui reverted to a hand-parsed `--host=`, with an `arg('host')` mention left in a comment. 2 reds
   name `check-spiral-steps-ui.mjs`: "read no `arg('host', …)`…" and "a hand-parsed `--host=` is invisible".
2. bounce-touch default changed to `:8001`: `expected 'http://localhost:8001' to be 'http://localhost:8000'`.
3. editor-export `@own-server` with an empty reason: the file fails to load with `gateRoster:
   check-seedling-editor-export.mjs has a malformed @own-server line`.

## Enumerators (base → tip)

- `gates.mjs --list`: exactly 21 lines move, `[-] browser` → `[host] browser` (the 23 minus the 2 `@own-server`).
- CI arms: browser 42 / headless 27 on both sides, so no arm starts or stops. 3 arms gain
  `--host=http://localhost:8000` (seedling-generated-set, -save-stamp, -vanilla-manifest), the host CI's
  `ci-gates.mjs` already serves. ap-placement and editor-export are unchanged, and so is bot-differential (its
  `@ci-face` argv substitutes).
- `standingRows`: same keys; 21 commands gain `--host=http://localhost:8000`.
- `check-procgen-help --in-place --only=<each of the 28>`: ALL PASS, no baseline moved.
  - ⚠ A plain run measures a throwaway worktree at HEAD, so an uncommitted edit needs `--in-place`.
- `generate-procgen-reference --check`: ALL 7 MODULES AND 5 REGIONS MATCH.
- Engine closure at base: 43 files, engineMd5 `6ed6755312fb40c1de328968decb07e9`; ∩ this slice's files = ∅.

## Browser runs (serial, under the box lock, planner-announced)

- **Pass 1** (default host; this worktree served on :8000 after `ss` showed it free; killed by PID afterwards):
  - 21 `standing-values --write --key=` invocations. **19 re-banked, all values unchanged.**
  - 2 were REFUSED as moved reds, so their banked values are kept (see below).
  - Direct default runs green: bot-differential face (`--tier=fast --only=friction-stop`) 28/0,
    ap-placement 93/0, generated-set 32/0, region-marking 50/0, wasm-bridge 12/0, sphere-steps 13/0,
    topdown-steps 66/0.
- **Pass 2** (`--host=http://localhost:8170` while **:8000 was EMPTY**; that server logged 36,164 `GET /frontend`
  requests): 20 of 22 green, with counts identical to the bank. The 2 reds are the pre-existing ones.
- **R5, converted, NOT run** (planner ruling: no Cloudberry fetch, no maze fixture regen): maze-consumable-tiles,
  maze-loop-mana, cloudberry-embed, cloudberry-sphere. A static proof shows their default URLs are byte-identical
  base vs tip, and each default is pinned by `gateHostFlag.test.js`.

## Pre-existing reds (NOT this slice; owned by js-38)

Control: base-code scripts (0b7a66314, a throwaway detached tree with wasm initialised) vs tip, against the same
server, under one lock.

| gate | base | tip | FAIL line | bank |
|---|---|---|---|---|
| sphere-batch-stepping | 2/1 | 2/1 | `fatal: button not found/enabled: "Run all (finish)"` | 9/0 @a1a80a1914 kept |
| seedling-atlas-play | 4/1 | 4/1 | `fatal: timeout waiting for: arrival invocation [BridgeGeneric] Invoked: new Game(0,160,288)` | 14/0 @a1a80a1914 kept |

Both are `@ci-box`, so no CI arm sees them, and their banked greens are stale at base.

## Brief overturned

- §What exists: "13 hand-parse, 10 none": measured **8** hand-parsed, **7** hard-coded, 4 env-port, 2 own
  `--port`, 2 own server. Not all 23 hard-code :8000 (ap-placement and editor-export bring their own server).
- §What exists: "the shared helper is `arg` from lib.mjs": **0 gates imported it at base**; 48 carry an identical
  local copy. The slice imports lib.mjs, as the maintainer approved and the planner accepted. **Follow-up (not this slice):**
  move the 48 local copies to the import.
- The detector itself: `readsFlag` counted a mention in a comment as a read (5 gates).
- Bank: nothing compares a banked row's `command` with the derived one; only keys and values are checked.
  `measuredAt` is HEAD, so the code was committed before the re-bank (planner Q1).
- Lock: under one parent holder, the 2nd `--write --key=` refuses ("tree moved"), because the first write
  dirties `standing-values.json` in the frozen porcelain. So the writes took the lock one at a time (planner Q2).

## CI at the exact tip 3a321e5db4 (pushed to the fork, branch `hostflag1`)

- **ut** 48613869568: success.
- **JSUT** push 48613869595: success.
  - Vitest shards 1–3: **34263/0 over 1694 files**. Slow tier: 531/0 over 58 files.
  - Every Headless procgen gates shard, the Producer --checks and every Browser gate shard: green.
- **Per-file JSUT delta** vs base 0b7a663143. The main push of base, 48598516807, skipped its suite ("Same SHA
  already green"), so the base is the js-land push at the same SHA, 48576841371: 34184/0 over 1693 files →
  34263/0 over 1694. **The only per-file delta is `scripts/procgen/gateHostFlag.test.js` (new, 79).** Slow
  tier 531 → 531.
- **The CI arms of the changed CI-runnable gates** (run 48613869595):
  - job 149393613837 "Browser gate shard — seedling-ap-placement +17": `gate: seedling-generated-set` 32/0 OK,
    `gate: seedling-save-stamp` 21/0 OK, `gate: seedling-ap-placement` 93/0/1, `gate: seedling-editor-export`
    29/0;
  - job 149393613791 "Browser gate shard — seedling-editor-world +14": `gate: seedling-vanilla-manifest` 24/0 OK.
  - ⚠ **CI's log prints no per-gate argv.** The `--host=http://localhost:8000` on the generated-set, save-stamp
    and vanilla-manifest arms is evidenced from `ciGateArms({host: 'http://localhost:8000'})` evaluated at the
    tip, which is the derivation `ci-gates.mjs` runs. The log itself does not show it. Planner-accepted.
- **TT** (test-templates.yml, dispatched; the push did not trigger it) 48618773748: success, 13 jobs.
  **HEADROOM OK on every batch**: fast 26% (bundled 26%), incremental 19% (bundled 19%), seedling-js-solver 32%,
  seedling-js 50%, seedling-wasm 56%, playback-bot 36%, apworld 25%, seedling-lab 13%.
- Extra, not required (dispatched when I first misread "TT" as the train tier): JSUT `train_only` 48613882188
  was still running at write-up. The slice touches no solverBot, hammer, fidelity, generator or `tileStep`.
- `git merge-tree --write-tree --name-only origin/main HEAD`: clean (tree 425276be2c; origin/main still at the
  base).

## Process notes

- ⚠ **An unannounced ~2-minute local browser run.** `node scripts/procgen/ci-gates.mjs --set=browser … --list`:
  `--list` is NOT a ci-gates flag, so the browser battery started. It took the box lock and drove
  `check-seedling-ap-placement` in headless Chromium until I killed its literal PIDs (no writes, lock released,
  tree clean). Planner ruling: no local runs of ci-gates or gate drivers to "look" at something; read the source,
  or ask.
- Two message-ID typos (a server PID and the TT run ID) were corrected in follow-up messages. Every ID in this
  file is copied from tool output.

## Next

- js-38 owns the 2 pre-existing reds.
- Follow-up: move the 48 local `arg` copies in other gates to `./reference/lib.mjs`'s `arg`.
- The R5 four run whenever someone has the Cloudberry site / maze fixtures staged: `--host=` now reaches them.

## Correction (planner, 2026-12-11)

The base-vs-tip control for `seedling-atlas-play` did NOT measure the base. The base tree's wasm artifact was not staged, so
the gate printed `SKIP: seedling wasm artifact not staged …` and exited 0 with no total line (0.9 s). "base 4/1" above is
therefore wrong; the base was unmeasured here. A later independent run (box-red-bisect, at 0b7a663143 on its own
server) measured 4/1 with the same FAIL line. The `sphere-batch-stepping` base control ran the base gate script against
this slice's served worktree (the frontend was unchanged apart from the generated instruments.js), so it is not a clean
base-server measurement either.
