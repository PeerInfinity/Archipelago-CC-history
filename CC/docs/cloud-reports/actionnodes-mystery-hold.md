# AN-MYST-5 — the Loops bot holds still while the mystery page is solving (as-built)

Slice AN-MYST-5 (Opus), planner `concept-library-content-planning-7`. The maintainer's ruling (2026-12-01T00:38:09Z, via
user-decisions-liaison-8): "Hold-bot fix + batch split, in parallel (Recommended)"; this slice is part (1). Branch
`an-myst5`, built on `an-myst4` @`37e0189e6c` (AN-MYST-4, train 261).

## 1. The answer (mystery-template-forms, 2026-12-01, quoted)

> Yes: `mystery:autoSolveStatus` is the in-progress/ended signal, but the host still needs a little bookkeeping of its
> own for three cases … In flight: from the first 'running' until a terminal state. … 'waiting': NOT terminal … if you
> do [see it for a request whose papers you granted], the bot must not hold (it is waiting for you). … Ended: 'done'
> (answered; `mystery:questionSolved {story, questionId}` comes just before it), 'failed', 'stopped'. … What the
> status does not cover, so the glue keeps its own flag for: 1. A request sent before the page has loaded is dropped
> silently: no status at all … put a timeout on "sent, nothing heard". 2. A request WITHOUT `question` while the
> reader is busy is passed over silently. 3. There is no 'accepted' acknowledgement distinct from 'running' … There is
> no field in `mystery:state` that says a solve is in progress; the status message is the only signal. Recommendation:
> hold the bot from sending the request until a terminal status ('done' | 'failed' | 'stopped') with the same
> `question`, release also on 'waiting', and add a timeout for case 1. Nothing was changed on this side; main is still
> 072fb17.

`mysteryPlaybackController` already turns exactly those statuses into each request's `onEnd`. It has a NO_ANSWER timer
for case 1 and fails a `waiting` that does not clear in 10 s. The glue always names a `question`, so case 2 cannot
arise. The glue's per-question `asking` entry is therefore the page's in-flight signal, already bounded. No page-side
change was made.

## 2. Where the hold lives

`withPageGlue` (`frontend/modules/actionNodes/actionNodesLibrary.js`): the one place a loop plan meets the glue's
status. While `status.asking` is non-empty, a plan with nothing to earn (`planHasNothingToEarn`: a playable plan with
no `earns` and no `learns`, i.e. a spend-for-XP or idle `wait` roll; read from the plan's own data) is returned as
`unreachable`, with `key: 'page-asking'`, `heldFor: <its kind>`, no path, and the reason *waiting for the mystery page
to answer "<location>"*. That covers the plan that just sent the ask too. The runner retries an `unreachable` every
1 s, NON-final, the same path The Same Monday's `page` wait takes, and plays as soon as the request ends. A plan that
earns a check or learns something plays as before, tagged `pageAsking` (planner ruling 2026-12-01: "hold only a plan
that has no check to earn"; LEARN counts as earning). A continuation replan (AN-3b) that comes back held is ignored by
the runner as before: the running loop is never cut; only the NEXT roll waits.

No change to `playbackBot/loopModeRunner.js`, `mysteryArchipelago/` or the page.

## 3. The no-deadlock rule

There is no new timer. Every request ends by name: the controller's NO_ANSWER (nothing heard) and PAGE_WAITING
(waiting that does not clear) timers; the page's own `failed`; and the glue's `capMs` (120 s: NEVER_ENDED, or NO_CHECK
for a `done` whose check never comes). A failed entry is no longer `asking`, so the hold lifts. When waiting on the page
is all that is left, the existing terminal `failed` (AN-MYST-3) ends the run by name. A held plan is never turned into
`failed`: the conversion sees only the plan as made, before the hold. A stop clears the glue as before.

## 4. Consumers checked

- `loopModeRunner._runLoop`: `unreachable` → `_retry` (non-final); `done`/`failed` unchanged.
- `loopModeRunner._continuation`: `unreachable` → null (keeps the running loop).
- `withPageGlue`'s own `failed` branch: still only on a plan that arrived as `unreachable`.
- The `pageAsking` tag: kept. Readers are the glue test and, now, the row.
- The Playback Bot panel's status and reasoning: they show the held reason as `waiting: …`, like the page wait.

## 5. Loop counts

| run | before | after |
|---|---|---|
| Before the Poll, VISIBLE (walk) | 74 (AN-MYST-4's screenshot run: 84) | 4, 3 |
| The Same Monday, VISIBLE (walk), 8 runs each | control at an-myst4's code: 3,4,3,3,3,3,3,4 | 5,6,3,3,3,3,5,3 |
| `an-mystery-goal-by-page` (instant) | 3 | 3 |
| `an-mystery-question-by-page` (instant) | 3 (forced-failure half; ends failed, as designed) | 3 |
| `an-mystery-poll-by-page` (instant) | 4 | 3 |

Visible counts were read from a temporary, uncommitted `console.log` in the runner's status (reverted before the
commit). The after-run of Before the Poll logged, in order: *waiting for the mystery page to answer "How was the
press-room got into?"*, then *"When was the proof taken?"*, then the existing page wait for the goal, then
`finished — 3 loops`.

**The Same Monday's variance is pre-existing, not this slice** (planner: accepted). Its hold never fires: every run that
logged its statuses shows 0 "answer" holds, because its only question is asked once every check is taken. A 5-loop
after-run logged zero holds, so it ran the same logic as the control. The extra loops re-earn *Wake the night watchman*
at a 0 h margin (loop 1's mid-loop replan reads "short by 1.3 h" in one run and "1.7 h" in another). ⚑ **Candidate
follow-up:** that 0 h margin under live timing. Not fixed here.

## 6. Rows

- `mysteryPageGlue.test.js` (vitest), a new `describe`:
  - `planHasNothingToEarn` reads the plan's data (xp and wait → true; checks and learn → false; done, failed and
    unreachable → never);
  - in flight, an XP or idle roll is held as `unreachable` `page-asking` with no path, while a checks or learn plan plays
    with `pageAsking`, and only one request is sent;
  - with nothing in flight, the plan is untouched;
  - a named failure lifts the hold, and the held plan is not `failed`;
  - the cap lifts it, with NEVER_ENDED;
  - `done` keeps the hold until the check arrives.
  - 4 of these go red with the hold disabled.
- `an-mystery-poll-by-page` (Playback Bot, playback-bot batch) is extended. It wraps `loopState.restartFromStart` for the
  run, so each loop ROLL is recorded at the roll itself with the plan rolled (`getLastPlan`): its kind, earns and
  `pageAsking`. Two new conditions: ⛔ *no loop with nothing to earn rolled while the page was asked*, and *every loop
  roll was seen (rolls = loops run)*. With the hold: `rolls: 1:checks+3 2:checks+1 3:checks+1`. With the hold disabled:
  RED, *loop 3 (wait, asking q.way); loop 4 (wait, asking q.when)*. Exact, not timed.
- No fast rows were added.

## 7. Gates and CI

At `9a570695ed` (before the merge):
- 4 AN presets byte-identical (`action-nodes-compile --check`).
- engineMd5 `6c8cd75145bdf58d2eed7d7cc9e6b512`, closure ∩ diff = ∅.
- Gitlinks 0.
- `ci-producer-checks`: 0 red.
- `check-sidecar-fields`: ALL PASS.
- `generate-procgen-reference --check`: match (`docsIndex.js` word count regenerated for the doc edit).
- `check-procgen-docs`: pass.
- Bounded vitest over `actionNodes`, `mysteryArchipelago`, `playbackBot` and `procgenDocs`: 1117/1117.
- Locally 1/1 PASS each: goal-, question- and poll-by-page; `an-mystery-solve-failed-ends-run`;
  `mystery-playback-bot-loop-mode`; both walks.

**The one merge.** Planner GO: main `3c1ecfda0b` (train 261, a pure ff of an-myst4 onto train 260's `2a7afd2961`;
`merge-base --is-ancestor 37e0189e6c 3c1ecfda0b` held). Only the two generated files conflicted (procgen `README.md`,
`generated/docsIndex.js`). They took main's side and were regenerated, with no hand-merge. The tip's diff vs main is
exactly this slice's 6 files, with 0 gitlinks.

**Final tip `6e6cf4481893c320494b072e838094baf5976eac`.** Local gates at it:
- 4 presets byte-identical;
- engineMd5 `6c8cd75145bdf58d2eed7d7cc9e6b512`, closure ∩ diff = ∅;
- producer checks 0 red; sidecar ALL PASS; reference `--check` match; procgen-docs pass;
- bounded vitest 1122/1122.

| check | run | result |
|---|---|---|
| ut | 46572804818 (push) | success |
| JSUT | 46572804842 (push) | success; suite 31244 passed / 0 skipped / 0 failed; slow 469/469 |
| TT (dispatched: the branch push does not trigger it) | 46573696515 | success, every job (fast, fast bundled, playback-bot, apworld, seedling-js, seedling-js-solver, seedling-wasm) |
| feature-checks | 46573700107 | success |
| ×8 `an-mystery-poll-by-page` (extended) | 46573703570 | **Rate: 8/8** |
| ×8 `an-mystery-goal-by-page` | 46573712794 | **Rate: 8/8** |
| ×8 `an-mystery-question-by-page` | 46573722083 | **Rate: 8/8** |
| ×8 `feature-check-an-mystery-before-the-poll` | 46573730640 | **Rate: 8/8** |
| ×8 `feature-check-an-mystery-same-monday` | 46573739674 | **Rate: 8/8** |
| ×8 `mystery-playback-bot-loop-mode` (LISTED flake, 6/8 on main) | 46573748775 | **Rate: 8/8**, not worse |
| Seedling survey (route=both, shards=12) | 46573757582 | success; check-frontier rc=0, write-frontier rc=0. Vs main's 46567429077 (at `2a7afd2961`), per step: through-4.2 39/39 rows and route-only 29/29 rows (survey.json and route.json), 0 differences other than timings |

**Headroom** (`check-batch-headroom.js` in the jobs), all OK:

| batch | share of the 600 s budget | time |
|---|---|---|
| fast | 60% | 357.4 s |
| fast bundled | 57% | 340.4 s |
| playback-bot | 40% | 238.3 s |
| feature-checks | 40% | 241.5 s |
| seedling-js | 56% | — |
| seedling-wasm | 52% | — |
| seedling-js-solver | 31% | — |
| apworld | 25% | — |

⚑ fast is at the 60% line. This slice adds NO fast row; the line is js-27's batch split.

## 8. For the next slice

- ⚑ The Same Monday's visible-pace loop count varies on its own: 3–6, because *Wake the night watchman* is re-earned at a 0 h margin under live timing. This is a candidate follow-up, not this slice's.
- Nothing else is open.
