# AN-REC-4: the noon-bell record row requires EVERY observation placed (as-built)

Session `actionnodes-rec4` (Opus 5.5), planner `concept-library-content-planning-9`. Branch `an-rec4` on base
`d7b7f9e0ee` (origin/main, train "land-axe-arc"). One commit: `83ce21e3c4`. TEST ONLY: no preset, no gitlink, no game
change. Game pin on the base: `frontend/modules/mystery-clue-game` at `a9b3f64` (≥ the 94bbfca floor fix).

## 1. Ruling

The maintainer, 2026-12-04T05:28:38.740Z (via user-decisions-liaison-9): **"Noon-bell 18/18 test"**: "the test now requires
all 18 observations placed. Small and test-only: the game fix it needs landed in train 291. It closes the loop-records
work."

## 2. What changed

`frontend/modules/tests/testCases/actionNodesMysteryTests.js`, row `an-mystery-noon-bell-record` (`noonBellRecordByPage`).
The AN-REC-3 checks are all kept. After the existing "the page places observations in a loop" condition, the row now:

- reads the case's declared observations from `./modules/mystery-clue-game/${slot_data.mystery.case}/world/observations.json`.
  That is the same file the page loads, read here apart from the page. The count is the case's, never a literal;
- reports `the case declares observations (N in …)`, and requires N > 0 so an empty read is never vacuous;
- requires `the page's observations are the case's, by id`: the keys of `__loops.observations()` equal the declared ids;
- requires **`⛔ every observation the case declares is placed in 1..present`**, where present is `rt.loopNumber`. Each id
  must have an integer loop in that range. On a red it names each unplaced id with its value.

The description in `registerTest` and the substrates config `_comment` carry the AN-REC-4 line.

## 3. Unit-level pin: not added (why)

The observation loop is computed only by the game page: `observationLoop` / `sourceLoop` / `latest` in
`mystery-clue-game/ui/world.js`. They are closures over the page's live state (`state.solved`, `factById`, `learnedIn`),
inside a top-level-await module that fetches the case at import. Nothing on the Archipelago side derives observations
from a loop record. A unit pin would need either the game's code factored into an importable engine function (the game
repo is read-only for this slice) or a copy of that logic here (a second implementation, not a pin). The browser row is
the pin.

## 4. Evidence

Local (worktree `Archipelago-CC-wt-an-rec4`, server :8130, box lock taken by `npm test`):

| Run | Result |
|---|---|
| `an-mystery-noon-bell-record` solo ×3 (+1 in the sweep) | 4/4 PASSED (8.5 s, 7.0 s, 7.0 s, 6.3 s). Logged: `the case declares observations (18 in cases/miniatures/noon-bell/world/observations.json)`, `⛔ every observation the case declares is placed in 1..6 (18 of 18)` |
| the 16 mystery/an-mystery rows, solo once each | 16/16 PASSED: an-mystery-{bridge-papers-loop, goal-by-page, question-by-page, solve-failed-ends-run, poll-by-page, noon-bell-record}, feature-check-mystery-local-play, feature-check-an-mystery-before-the-poll, tutorial-walk-mystery-multiworld, mystery-{bridge-round-trip, real-page-handshake, region-office-and-street, real-page-lock, playback-bot-plays-the-case, playback-bot-loop-mode, spiral-office-played} |
| M2 mutation (test-only fake: the page drops one observation's loop, `obs[declared[0]] = null`) | FAILED: `⛔ every observation the case declares is placed in 1..6 (17 of 18; not: o.two_ways=null)` |
| M1 mutation (require a 19th: `declared.push('o.mutation_19th')`) | FAILED: `the page's observations are the case's, by id` (mismatch) and `⛔ every observation the case declares is placed in 1..6 (18 of 19; not: o.mutation_19th=undefined)` |

Both mutations were reverted (the committed file is the clean copy). `node --check` OK. Bounded vitest
`scripts/procgen/lintGateLabels.test.js frontend/modules/tests/testBatches.test.js`: 2 files, 54 tests passed.
Gitlinks moved: 0. Presets touched: 0.

**The brief's STOP conditions did not fire.** With pin a9b3f64, all 18 observations are placed after the bot's run.
No other mystery/an-mystery row changed status.

CI at the exact tip `83ce21e3c4`:

| Gate | Run | Result |
|---|---|---|
| unittests (ut) | 47278069815 | success |
| JavaScript Unit Tests (JSUT) | 47278069841 | success at attempt 2. Attempt 1's only red was unrelated: `frontend/modules/flashPanel/seedlingLogicalLinks.test.js` "a fresh build is byte-identical…" timed out at 30000 ms (40.9 s, CI load). The diff touches only the testCases file and one config comment; main's JSUT is green. The planner re-ran the failed job. |
| test-templates (TT, dispatched: a branch push does not trigger it) + headroom | 47278165564 | success, 12/12 jobs; HEADROOM OK on every batch (fast 25%, fast bundled 27%, incremental 19%/19%, seedling-js 56%, seedling-wasm 56%, playback-bot 38%, seedling-js-solver 31%, apworld 23%) |
| test-substrates-repeat ×8, `an-mystery-noon-bell-record` | 47278124335 | success; job log `Rate: 8/8 passed` |

## 5. Deltas against the brief

- § Gates, "all mystery/an-mystery rows": the planner's message said 17. The substrates config holds **16** such rows, the
  noon-bell row included. The AN-REC-3 report quotes mpa-2 the same way: "the 16 mystery/an-mystery rows". All 16 ran.
- Nothing overturned. No defect found: the game's floor fix holds at a9b3f64.

## 6. Next

The loop-records work is closed (AN-REC-1…4). Option B (record pruning) remains agreed for later and is not built.
