# an-firstloops1: `pinFirstLoops` rebuilds its expected from the host on every poll (test-only)

- **Slice:** AN-FIRSTLOOPS-RACE-1 (Opus, local). Planner: `concept-library-content-planning-13`. Picked under the maintainer's
  pace ruling (uuid 02684096, "About 3 slices"); offered to the maintainer as "Fix the Count at Ten test flake … Test-only".
  Bound by js-38's GUARD: build `expected` only from what the host actually received, never from the page; a mutant
  that drops a state must stay RED.
- **Base:** `origin/main` @ `1799c45828`. **Branch:** `an-firstloops1` on the fork. **Commit:** `cadb510585`.
- **Not player-visible.** No app, game, page, preset or submodule change. The poll budget is unchanged (15 s).

## The red, and its cause (Phase 0)

- `an-mystery-count-at-ten-record` went red once, in main's push TT at d0941c4e70: run 48557156191, playback-bot job
  149189645334, load 1.71 on 4 CPUs.
  - Condition: "after loop 1: … visit found: want null (found never made, its paper not held), page 1; observation
    o.where_who: want null (q.who not solved), page 1; observation o.notes_box: want null (… in found …), page 1".
  - The poll was STUCK at 299/300 polls in 15 s.
  - The same SHA was green in train 365's TT. The solo repeat (48572180771) was 8/8.
- Timeline from the row's results JSON: the stepped loop ended at 09.603, and `expected` was frozen at 09.617.
- The proof is the row's own log line `after loop 1, solved brackets:`. It is printed AFTER the poll, from the LIVE
  `watch`, and says `q.who L1..L1`, while the frozen expected said "q.who not solved". At the end of the row, found reads
  @1 by paper from a loop-1 state that was by then in `seen.states`. o.notes_box rests on found.
- Mechanism: `MysteryBridge.sendStateIfChanged` runs on `stateManager:snapshotUpdated`, which comes back
  asynchronously from the worker. So a loop-1 state carrying a new paper can be published after the bot reports
  `!isActive`.
  - It is ONE `eventBus.publish('mystery:state')`, heard by both the page's adapter and the test's `subscribeMystery`.
    So nothing the page receives escapes `seen.states`.
  - q.who's ask (`mystery:autoSolve`) and its `questionSolved` likewise reached the host after the snapshot.
- Ruled out:
  - foreign or previous-row states (no "another story dropped" line, and the row subscribes at its own start);
  - the record (`read()` was non-null, so the page's record equalled the host's);
  - the judge itself (the end pin passed 0.7 s later on the same page).
- **Callers:** `pinFirstLoops` is called twice per row ("after loop 1", "at the end") from `typedRecordByPage`, which
  serves:
  - `an-mystery-noon-bell-record`
  - `an-mystery-closing-film-record`
  - `an-mystery-last-tide-record`
  - `an-mystery-count-at-ten-record`

## What changed

- `frontend/modules/actionNodes/fixtures/mysteryFirstLoops.js`: added `firstLoopsFromBus({caseData, record, states,
  story, solvedLoops})`, which is `paperLoopsOf` followed by `expectedFirstLoops`. It is the one function both the
  in-app pin and the vitest pins call.
- `frontend/modules/tests/testCases/actionNodesMysteryTests.js`: `pinFirstLoops(t, label, {caseData, seen, watch,
  story})` now takes the LIVE `seen` and `watch`.
  - On every poll, `fromHost()` rebuilds three things: the record (`runtime().mysteryRecord()`), the solved brackets
    (`solvedBrackets(watch)`), and the expected (from `seen.states`).
  - The final read and the report use the last rebuild. The condition now ends "(judged against the host's N-loop
    record, K state(s) sent, solved q… Lf..Lt[ pending])".
  - The record is live too. It is host-side, so js-38's guard holds. A record that moved after a one-shot snapshot would
    have given the same class of false red ("the page never held the host's record").
  - Nothing is read from `pageWindow()` except the answers being judged.
  - `logForeignStates` now runs over the final `seen`. Both call sites pass `seen` and `watch`.
- `frontend/modules/actionNodes/mysteryFirstLoops.test.js`: 6 stream pins, on Count at Ten's own data and the red run's
  L1 record:
  1. it is the one rule (equal to `expectedFirstLoops` over `paperLoopsOf`);
  2. found and o.notes_box read null, then 1 once the paper state lands;
  3. o.where_who: null → pending (null or 1) → 1;
  4. the red run as a stream: the one-shot expected mismatches on EXACTLY `[visit found, observation o.where_who,
     observation o.notes_box]`, and the rebuilt one on none;
  5. ⛔ js-38's guard: drop the paper state and found stays null, so the page still fails, with the exact two texts;
  6. a foreign state does not move it.

## Mutants (throwaway; none of their code lands)

Each mutant was built by plumbing (a temp index on top of the base), so the worktree never held it. Branches:
`scratch/an-firstloops1-a` d2e7d9ff3c, `-b1` a60446f442, `-b2` 9820fda30a (left for the cleanup manifest). Each was
dispatched once with `test-substrates-repeat.yml`, `test=` all four rows, `repeat=2`.

- `tc.eventBus` is NOT the app singleton: it is the tests module's scoped wrapper. The bridge's and the test's module
  buses both delegate to the singleton `app/core/eventBus.js` `publish`, so mutant (b) holds states there, for page and
  test alike.
- **(a) js-38's guard.** `pinFirstLoops`' inputs drop every state carrying a visit paper whose visit the host record
  lacks. Run 48627208124: **"Rate: 0/2 passed"**.
  - noon-bell bites after loop 1 ([dace]): RED "visit dace: want null (dace never made, its paper not held), page 1".
  - closing-film bites after loop 1 ([joss, watch]): RED on watch, joss and o.away.
  - count-at-ten bites at BOTH pins. At the end: RED "visit found: want null …, page 2; observation o.notes_box: …
    page 2 (judged against the host's 3-loop record, 29 state(s) sent, …)".
  - **last-tide: mutant not applicable.** "0 of 8 / 0 of 28 state(s) dropped" at both pins, ×2: no paper reaches it
    without its visit.
  - noon-bell's and closing-film's end pins are not applicable either (0 dropped).
- **(b1) the race, made deterministic, against the one-shot expected** (origin/main's `pinFirstLoops`). From
  `bot.step()`, the first state carrying a NEW paper and every state after it are held at the singleton. They are
  released in order right after the one-shot expected is built. Run 48627213713: **"Rate: 0/2 passed"**.
  - noon-bell RED (3 states held; new papers dace, counting).
  - closing-film RED (watch, joss, o.away).
  - count-at-ten RED, STUCK at 16.4 s, on watch_safe, watch, o.safe_nothing … (7 held).
  - last-tide passed (6 held, ask_nadia, watch_warned, keybook): every held paper's visit was already in the L1 record,
    so the frozen expected did not depend on them. Not applicable.
- **(b2) the fix plus the same hold**, released right after the first `fromHost()`. Run 48627220023: **"Rate: 2/2
  passed"**, all four rows at both pins. For example, count-at-ten: "judged against the host's 1-loop record, 9 state(s)
  sent, solved q.when L1..L1 pending", 2.0 s, against b1's 16.4 s STUCK.
- Restored: the worktree file's md5 `86aa3222c05bf921c1da219c3032a19d` equals the pre-mutant fix copy. Each probe's diff
  against the tip is only its mutant hunks, plus the vitest file the probes did not carry.

## Findings beyond the brief

1. **3 of the 4 rows were exposed, not just count-at-ten.** Under the hold, noon-bell (dace) and closing-film (watch,
   joss) fail the one-shot pin the same way; last-tide's loop-1 papers all come with their visits. The CI red named
   count-at-ten's ids only because it was the row the timing hit.
2. **The bot plays a different number of loops when the page answers late.** Under b2, count-at-ten played 4 loops
   (3 in CI): the page's later answers changed the bot's plan. The pin stays right because it reads the host's record,
   not a fixed loop count.

## Gates (at `cadb510585`)

- `node --check` on the testCases file: OK.
- Bounded vitest on `mysteryFirstLoops.test.js`, `skippedVisits.test.js` and `actionCountAtTen.test.js` (the last two
  read the row file): 3 files, 56 passed.
- Engine closure (`node scripts/procgen/seedlingDerivedRuleTable.js --print-engine-closure`): engineMd5
  `6ed6755312fb40c1de328968decb07e9`, 43 files. Its intersection with the 3 files is ∅.
- `git merge-tree --write-tree --name-only origin/main HEAD`: clean (`416f14366d`; origin/main still `1799c45828`).
- ut (push) 48629670124: success.
- TT dispatch 48629765142: success, every batch.
  - playback-bot: "totals: 40 run · 40 passed"; the four rows PASSED in 3.8 / 4.0 / 5.0 / 2.0 s.
  - HEADROOM: "HEADROOM OK test-substrates/playback-bot: 213.3 s of 600.0 s (36%)".
- Repeat ×8 over the four rows, 48629770832: **"Rate: 8/8 passed"**. Per row, from the 8 results files: noon-bell 8,
  closing-film 8, last-tide 8, count-at-ten 8 passed. The job log's PROGRESS lines are incomplete (a grep finds 0
  noon-bell and 7 closing-film), so the per-row count is read from the results files.
- JSUT: JSUT (push) 48629669699: success. "suite: vitest (unfiltered) 1694/34207 (34207 passed | 0 skipped | 0 failed)",
  slow battery 58/531. Base 1799c45828 (run 48598533256): 1694/34201. Δ +6 tests, +0 files.
  - Per-file delta (shard 2's file lines, ANSI stripped, base vs tip; 565 files each): the ONE changed line is
    `frontend/modules/actionNodes/mysteryFirstLoops.test.js (12 tests)` → `(18 tests)`. Shards 1, 3 and slow match the
    base (565/11771, 564/10766, 58/531).

Downloads (logs, artifacts): `~/.cache/an-firstloops1/`.
