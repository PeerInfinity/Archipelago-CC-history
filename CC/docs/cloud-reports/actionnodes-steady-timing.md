# AN-MYST-6 — steady The Same Monday's loop count (as-built)

Slice AN-MYST-6 (Opus), planner `concept-library-content-planning-7`. The maintainer's ruling (2026-12-01T04:45:11Z, via
user-decisions-liaison-8): "Steady Same Monday timing (Recommended)". Branch `an-myst6`, built on `an-myst5`
@`6e6cf44818`, with one merge of main `f00ab85a1d` (train 263-r2, which contains AN-MYST-5). Final tip
**`abc54a89f48828d4d9e13a49dbad9a2435879432`**.

## 1. The cause, measured: Loops overcharged the frame that completes an action

⛔ The brief's premise was wrong. The plan and its 0 h margin are not the cause, and no margin was added.

- **The plan was right.** Loop 1's mid-loop replan had 0.9999999999999997 h left, exactly as planned.
- **The drift was in Loops, not the planner's cost model.** It is in `frontend/modules/loops/loopState.js`
  `_advanceActionProgress`. At normal speed a frame adds `(dt/1000)·(20/actionCost)` progress, charged as mana. That
  increment was **uncapped at 100 %**: the frame that completes an action was charged its whole length.
- **The size of a frame.** At the Playback Bot's gameSpeed 100, a frame is ~1667 ms of game time, which is 0.334 h of
  the day. dt jitters between 1660 and 1670 ms (frame timing).
- **How the jitter becomes an overshoot.** A 1 h visit then lands at either 100.2 % (charged 1.002 h) or 99.8 %. In the
  second case it takes a 4th frame and finishes at 133.4 % (charged 1.334 h).
- **One logged run.** Loop 2's inn visit was charged 1.3340 h. That left 1.666 h for the 2 h watchman visit, so the
  watchman drained the day, and loop 3 (or later) re-earned it.
- **The brief's numbers.** Its "short by 1.3 h / 1.7 h" are exactly one and two overshooting frames.
- **Why it shows here.** The Same Monday's loop 2 (inn + watch = exactly the 3 h day) has a 0 margin, so any overshoot
  costs a loop.
- **Instant was never affected.** Instant prices an action once (LOOPS-I2), so it matches what the plan expects. The
  defect broke LOOPS-I1 (Instant ends where normal speed does) at normal speed.

**The leftover past 100 %.**
- Before the fix, it was charged as mana and XP alike (1:1) and was NOT carried: the next action starts at 0 % on the
  next frame.
- After the fix, it is dropped. Mana and XP stay 1:1, and the next action starts on the same frame as before, with no
  earlier or later start than Instant.
- Carrying the leftover into the next action would be more faithful to wall-clock time. It is not needed for parity,
  and it is **not built**.

## 2. The fix and where it lives

- **The cap.** In `loopState.js` `_advanceActionProgress` (normal-speed branch), the increment is now
  `Math.min((dt/1000)·(20/actionCost), 100 − currentProgress)`. The completing frame charges only the rest of the start
  price. It adds no constant, story id or node id.
- **Outside the brief's module list.** `loops/` is outside the list the brief named; the planner gave GO for it.
- **The pin.** `loops/instantParity.test.js` gains an uneven-frame describe:
  - 1500 ms frames at gameSpeed 10 against cost-50 explores;
  - normal, instant and blockInstant end equal (completed 1, xp 50, spent ≈ 50, mana ≈ 30);
  - "two acts that fit the pool exactly both complete" (the 0-margin day): completed, completed, then the reset;
  - all 4 tests are red with the cap removed (mutation-checked).
- **The row log.** `tutorials/content/checks/anMysterySameMonday.js`: once the walk is done, it logs
  `[mystery walk] <game>: the Playback Bot says "<status>"`, so a repeat run can read the loop count per run. It is
  logged, not asserted.
- **Unchanged.** No change to the planner, `actionNodes/`, `loopModeRunner.js`, presets or the cost model's numbers.

## 3. Other worlds checked

- **Instant pace is unchanged.** The cap only touches the normal-speed branch, so every Instant-pace row keeps its plan
  and loop count (§ 4).
- **Visible-pace walks.** The Same Monday and Before the Poll went from variable to steady 3 (§ 4).
- **No baked-in numbers (planner condition 2).** A sweep of the tests and the substrates config for normal-speed
  mana/XP numbers the overcharge might have baked in found none:
  - the omsi pool-mirror checks use a ±0.5 tolerance;
  - the cloudberry and noiz2sa summary-replay exact-spend checks go through a different path;
  - the playbackBot rows assert xp > 0;
  - the tutorials assert no mana numbers;
  - the LOOPS-I2 rows carry a one-frame tolerance.
- **Closures.**
  - The maze engine closure ∩ diff = ∅. The engineMd5 at the tip is `8626ed2f79ca3dd501c2df8e0777e469`. This is
    main's own value since train 263 (`mazeConcepts.js`, `mazeRoomEngine.js`, `tileStep.js` moved on main); the brief's
    `6c8cd75145bdf58d2eed7d7cc9e6b512` was train 261's. My diff touches no closure file.
  - `loopState.js` is in neither the train-tier closure (357 modules) nor solverBot's (120), so no `train_only` run was
    owed.
- **Presets.** All 4 AN presets are byte-identical (`action-nodes-compile --check`).

## 4. Loop counts

The Same Monday, VISIBLE walk:

| | runs | loop counts |
|---|---|---|
| before (local, at `6e6cf44818`) | 8 | 4,3,3,4,3,5,3,3 |
| after (local, at `718dea2fdf`) | 8 | 3,3,3,3,3,3,3,3 |
| **after, CI ×8 at the tip** (run 46624984849, from the row's own log line) | 8 | **3,3,3,3,3,3,3,3** |

Before the Poll, VISIBLE walk:
- local, before → after: 4 → 3;
- CI ×8 at the tip (run 46624988952): 3,3,3,3,3,3,3,3.

Instant pace, before → after (local): every row unchanged, all PASS.

| row | loops |
|---|---|
| an-omsi-bot-plays-to-goal | 7 → 7 |
| an-bot-plays-to-goal | 2 → 2 |
| an-mystery-goal-by-page | 3 → 3 |
| an-mystery-question-by-page | 3 → 3 (ends failed, by design) |
| an-mystery-solve-failed-ends-run | 3 → 3 |
| an-mystery-poll-by-page | 3 → 3 |
| mystery-playback-bot-loop-mode | 22 → 22 |

## 5. Rows

- New: the 4 vitest pins in `loops/instantParity.test.js` (§ 2).
- Changed: `feature-check-an-mystery-same-monday` / `-before-the-poll` (the shared walk form) now log the loop count. No
  new assertion.
- No existing row changed status. No fast row was added.

## 6. Gates and CI at the tip `abc54a89f4`

- **The merge.** One merge of `f00ab85a1d`, clean; the diff vs main is exactly the 3 files, with 0 gitlinks.
- **Local gates:**
  - 4 presets byte-identical;
  - closure ∩ diff = ∅;
  - `ci-producer-checks`: 100 run, 0 red, 1 skipped;
  - `check-sidecar-fields`: ALL PASS;
  - `generate-procgen-reference --check`: match;
  - `check-procgen-docs`: pass;
  - bounded vitest (loops, actionNodes, mysteryArchipelago, playbackBot, procgenDocs, tutorials): 79 files, 2016/2016.

| check | run | result |
|---|---|---|
| ut | 46624828969 (push) | success |
| JSUT | 46624829091 (push) | success; suite 31359 passed / 0 skipped / 0 failed; slow 469/469 |
| type check | 46624829051 (push) | success |
| TT (dispatched) | 46624920848 | success, every job: fast, fast bundled, incremental, incremental bundled, playback-bot, apworld, seedling-js, seedling-js-solver, seedling-wasm, ALTTP/regression |
| feature-checks | 46624926467 | success |
| manual tutorials-procgen-loops | 46624931389 | success |
| manual bot-walks | 46624934617 | success |
| manual tutorials (adventure loop-mode walk) | 46624953616 | success |
| manual noiz2sa | 46624958312 | success |
| manual cloudberry / cloudberry-walks | 46624962739 / 46624966836 | **not runnable**: refused at "Resolve the batch" by design (LOCAL-ONLY batches that play the user's own build); that build is not on this box either |
| ×8 an-mystery-goal-by-page | 46624971531 | Rate: 8/8 |
| ×8 an-mystery-question-by-page | 46624975832 | Rate: 8/8 |
| ×8 an-mystery-poll-by-page | 46624980093 | Rate: 8/8 |
| ×8 feature-check-an-mystery-same-monday | 46624984849 | Rate: 8/8 (3 loops each run) |
| ×8 feature-check-an-mystery-before-the-poll | 46624988952 | Rate: 8/8 (3 loops each run) |
| ×8 mystery-playback-bot-loop-mode (listed flake, 6/8 on main earlier) | 46624993744 | Rate: 8/8 |
| ×8 an-omsi-bot-plays-to-goal | 46624998303 | Rate: 8/8 |
| ×8 an-bot-plays-to-goal | 46625003313 | Rate: 8/8 |
| Seedling survey (route=both, shards=12) | 46625008394 | success; check-frontier rc=0, write-frontier rc=0. Vs main's 46601769903 (at `e2403ea6b4`), per step: through-4.2 39/39 and route-only 29/29 rows (survey.json and route.json), 0 differences other than timings |

**Headroom** (share of the 600 s budget), all OK:

| batch | share | time |
|---|---|---|
| fast | 38% | 230.0 s |
| fast bundled | 33% | 199.3 s |
| incremental | 22% | 132.1 s |
| incremental bundled | 22% | 134.8 s |
| playback-bot | 40% | 238.0 s |
| apworld | 32% | 190.4 s |
| seedling-js | 55% | 327.6 s |
| seedling-js-solver | 32% | 189.2 s |
| seedling-wasm | 43% | 256.1 s |
| feature-checks | 40% | 241.1 s |
| tutorials-procgen-loops | 29% | 173.2 s |
| bot-walks | 61% | 366.2 s |
| tutorials | 28% | 167.1 s |
| noiz2sa | 33% | 196.7 s |

The repeat job log strips BROWSER LOG lines, so the per-run loop counts were read from each run's artifact
(`repeat/run-N.log`).

## 7. For the next slice

- ⚑ **Not built:** carrying the leftover past 100 % into the next action, which would be more faithful to wall-clock
  time. Parity does not need it.
- Nothing else is open.
