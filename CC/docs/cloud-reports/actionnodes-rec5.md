# AN-REC-5: The Closing Film, the second typed mystery world (as-built)

Session `actionnodes-rec5` (Opus 5.5), planner `concept-library-content-planning-9`. Branch `an-rec5` on mpa-3's pin
commit `0b17950241` (branch `mystery-pin-closing-film`, base origin/main `c867ecf9f1`; it moves only the game gitlink
a9b3f64 → 6ac6469). Commit: `25e72b69a9` (one commit; pushed).

**A preset train of ONE new preset**, `action_nodes_closing_film`. The 5 existing ActionNodes presets are byte-identical.
One compiler-side change: `DEFAULT_COMBINATION_BUDGET` 4096 → 8192 (§ 3, planner GO).

## 1. Rulings

- The maintainer, 2026-12-04T23:08:07.829Z, the replan: **"More typed mystery worlds (Recommended)"**.
- The maintainer, 2026-12-04T23:32:12.538Z: **"A new world, at least the size of The Noon Bell, and told with a modern voice."**
- The maintainer, 2026-12-05T16:04:45.265Z (premise and names): **"I agree with this plan.  And we can leave the font glossary entry
  as it is."** This OKs the listed people and places in Archipelago-CC and its public pages.
- The maintainer, 2026-12-05T16:29:02.880Z (via the planner): **"Yes, OK both (Recommended)"**, for the two names added later
  ("Nell" and "the Canal Road pitches"). The push waited for this.
- Planner, during the slice: GO on option (A), the combination budget 4096 → 8192, with four conditions (§ 3). It
  declined (C), leaving a boon that gives nothing out of the lattice: such a boon can still be NAMED by a rule. A correct
  (C) is "gives nothing AND no rule or way names it", logged as a follow-up for the next bigger world.

## 2. The graph (`frontend/modules/actionNodes/graphs/closing-film.json`)

Read mechanically from `cases/miniatures/closing-film/visits.json` at the pinned game commit `6ac6469` (export `version`
**`81e1f901cadd`**, story `closing-film`, unit `hour`, span `loop`). Question names come from that case's
`structure.json` `asks`. It is The Noon Bell's mapping, with nothing new.

| Field | Value | How it was read |
|---|---|---|
| nodes | 11 checks, ids = the visit ids, plus the start `afternoon` | the start is named by `clock[0]`'s label, *Saturday, one in the afternoon* |
| `time` | 1 each | the visits' `cost` |
| `after` | `[[afternoon]]`; the basement `[[office, pitches]]` | an empty `after` becomes the start; otherwise the case's own sets |
| `requires.stats` | office←booth, taproom←office, gridlock←office, pitches←joss, basement←pitches | `needs.read` |
| `requires.solved` | watch, foyer, tomas, joss ← `q.who` | `needs.solved` |
| `window` | office 0–1, watch 0–0, foyer 0–0, tomas 1–4, joss 2–4, pitches 0–1, basement 2–4 | `{from, to}` → `{from, until: to − 1}` |
| `loop.mana` | 5 | the export's `day` |
| `clock.start` | `13:00` | **read by hand**: `clock[0]` = `t.sat_one`, *Saturday, one in the afternoon* |
| `mystery.present` | `true` | the case has a typed present (`clock` of day + 1 = 6 times) |
| questions | `q.how`; `q.who` ← `q.how`; `q.where` (goal) ← `q.who`; `q.afternoon` | the case's own `asks`; ways and requires come from the export through the compiler, as for noon-bell |
| boons | 11 papers ("Read: <title>" stats), filler *A loose note* | as The Noon Bell |

mpa-3's measured counts hold: visits 11, windowed 7, questions 4, observations 19, clock times 6, day 5, entities 19.
The graph was written by a throwaway script from the export, formatted as noon-bell's (2-space JSON, trailing newline).

## 3. The compile, and the combination budget

- The first compile was **REFUSED**: `[combination-budget-exceeded] 8192 item combinations exceed the budget of 4096`.
  The lattice is 2^13: 11 papers, the filler (count 1) and the `Solved: q.who` event. The Noon Bell is 2^12 = 4096,
  exactly at the old budget. Nothing overrode it: `deriveActionLogic` takes `combinationBudget`, but the compiler never
  passed it.
- **Fix (planner GO, option A):** `actionSearch.js` `DEFAULT_COMBINATION_BUDGET` 4096 → **8192**, with its reason in the
  comment. The planner's conditions:
  1. Consumers: only `actionGraphCompiler.js` calls `deriveActionLogic`; `actionPlanner.js` uses `enumerateLoop` only.
     In the browser, the compiler runs only in test rows on small fixtures (`actionNodesMysteryTests.js`
     `compileFixture`, `actionNodesTests.js`). No row compiles closing-film; the presets ship compiled. Nothing derives at
     play or boot.
  2. `--check` 6/6 byte-identical (the budget is not written into the rules; only `state_budget` is). No test pinned
     4096.
  3. A new refusal pin in `actionSearch.test.js`: a one-boon lattice exactly at `DEFAULT_COMBINATION_BUDGET`
     enumerates, and one over it refuses with `combination-budget-exceeded`. The cap stays a cap.
  4. `action-nodes.md` § The model and the search: the budget is a cap growing as 2^n in the 0/1 dimensions (4096 held
     noon-bell's 2^12, 8192 holds closing-film's 2^13).
- **Measured:** CPU **6.1–6.3 s**, maxrss **111–114 MB** (noon-bell: 1.6 s).
- Recipe: `node scripts/procgen/action-nodes-compile.mjs frontend/modules/actionNodes/graphs/closing-film.json -o
  frontend/presets/action_nodes_closing_film/AP_1/AP_1_rules.json --seed 1`. It fills on **attempt 1**
  (`--fill-attempts 1` gives the same bytes). A6 holds, and **Victory is in the sphere log at sphere 6** (`6.1`; 14
  entries).
- The pool is exact: 11 papers + 3 × *A loose note* for 11 visits + 3 non-goal questions. `action_nodes[1].mystery` =
  `{present: {day: 5}}`.
- It is registered in `preset_files.json` as "Action Nodes The Closing Film", after The Noon Bell.

## 4. Pins: one shared body for both typed worlds

- The Noon Bell's 20 pins moved, unchanged, into `actionNodes/fixtures/typedWorldPins.js` (`describeTypedWorld({graphPath,
  firstTimeRead, firstLoop})`):
  - the graph against the export, field by field;
  - the hand reading;
  - the compile byte-identical through the CLI;
  - every other committed world untyped;
  - the runtime's record of two loops, the second waiting for a window.
  The test names come from the graph's `name`, so noon-bell's read as before.
- `actionNoonBell.test.js` (20 tests, as before) and **`actionClosingFilm.test.js`** (21: one more visit) give only the
  hand reading (`t.sat_one` / *Saturday, one in the afternoon* → `13:00`) and the first loop's acts (`booth`, `office`).

## 5. The row `an-mystery-closing-film-record` (Playback Bot, playback-bot batch)

- Noon-bell's row body is now `typedRecordByPage(tc, preset)`. Each row has its own named wrapper
  (`noonBellRecordByPage`, `closingFilmRecordByPage`): a shared function name made the registry warn *"registers a
  function named 'typedRecordRow', which test 'an-mystery-noon-bell-record' also uses"* (name-keyed consumers cannot
  tell them apart).
- Every AN-REC-3/4 check applies unchanged, every count from the world data:
  - every loop, in order;
  - the record equals the bus-derived record;
  - ⛔ no act at or after the day's end;
  - ⛔ the pool stays `loop.mana`;
  - ⛔ every act in its window;
  - some act after the first unit;
  - the page's `__loops.record()`, kept tabs and drawn tabs;
  - ⛔ every observation the case declares placed in 1..present.
- A local run (5.4 s):
  - record `L1[booth@13:00 roof@14:00] L2[pitches@13:00 office@14:00 taproom@15:00 gridlock@16:00 tomas@17:00]
    L3[watch@13:00 joss@15:00] L4[foyer@13:00] L5[office@13:00 pitches@14:00 basement@15:00]`;
  - one wait (joss, whose window opens at 2);
  - the pool `[5,5] [5,5,5,5,5] [5,5] [5] [5,5,5]`;
  - tabs [1..5];
  - **19 of 19 observations placed**.

## 6. Roster sweep (base `0b17950241` → tip)

| Roster | Base | Tip |
|---|---|---|
| `preset_files.json` preset dirs | 140 | 141 |
| ActionNodes presets (the derived compile roster) | 5 | 6 |
| Substrates config rows / enabled | 525 / 523 | 526 / 524 |
| Playback Bot rows enabled | 21 | 22 |
| fast / feature checks | ±0 | ±0 |
| check-sidecar-fields entries | 2497 | 2510, ALL PASS (closing-film's 13) |
| docs link census | unchanged (no new links) | unchanged |

**The bounded sweep** (ruling 52): 291 files, made up of
- every non-slow test naming `preset_files`, `frontend/presets`, `presets/`, the playwright config,
  `committedActionPresets` or `FEATURE_CHECKS`;
- plus `actionNodes/`, `mysteryArchipelago/` (incl. `mysteryPin`), `procgenDocs/` and the new file.

Result, 286 s wall: **278 passed, 13 failed, every one the known worktree gap** (`flashPanel/wasm/builds.json` ENOENT,
no `--with-wasm`: flashPanel ×11, seedlingDemo ×2). 5681 tests passed, 4 skipped.

## 7. Gates (local)

- `action-nodes-compile --check`: **6/6** byte-identical.
- `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red (313 s wall).
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files) unchanged; closure ∩ diff = ∅.
- Gitlinks vs the pin commit: 0.
- `check-sidecar-fields` ALL PASS (2510); `generate-procgen-reference --check` matches (docsIndex/README regenerated);
  `check-procgen-docs` ALL CHECKS PASSED.
- **Spoiler test** `action_nodes_closing_film`: PASSED, `sourceName ./presets/action_nodes_closing_film/AP_1/AP_1_rules.json`
  (urlOverride), processedEvents 13/13, errorCount 0.
- **The new row solo:** 5/5 PASSED (5.3–5.6 s), 3 of them after the final row edit.
- **The 16 mystery/an-mystery rows solo once:** 16/16 PASSED.
  - an-mystery-bridge-papers-loop 0.9 s, goal-by-page 2.7, question-by-page 7.8, solve-failed-ends-run 2.2,
    poll-by-page 4.8, noon-bell-record 6.3 (6.2 after the refactor);
  - feature-check-mystery-local-play 40.4, feature-check-an-mystery-before-the-poll 90.5,
    tutorial-walk-mystery-multiworld 0.4;
  - mystery-bridge-round-trip 0.5, real-page-handshake 0.8, region-office-and-street 0.7, real-page-lock 1.1,
    playback-bot-plays-the-case 18.3, playback-bot-loop-mode 23.7, spiral-office-played 2.0.
  - ⚠ `an-mystery-solve-failed-ends-run`'s first solo run died at **Page Load** ("Timeout waiting for tests to start",
    load 22.75 on 16 CPUs). My `ci-producer-checks` run was going at the time. Solo on a quiet box it PASSED.

**Mutation reds**, each reverted:

| Mutation | Red |
|---|---|
| M1: the cap removed (`if (false && total > budget)`) | `actionSearch`: the existing "refuse past their budget" and the new "one over it refuses by name" (`expected [Function] to throw`) |
| M2: office `until = to` (2) | `actionClosingFilm`: "office: … window" `{from: 0, until: 2}` ≠ `{0, 1}`; the compile not byte-identical |
| M3: `clock.start` `08:00` | `actionClosingFilm`: "the clock starts at the hour read by hand" `'08:00'` ≠ `'13:00'`; not byte-identical |
| M4: the preset unregistered | `actionClosingFilm` fails at collection (`Cannot read properties of undefined (reading 'out')`) |

⚠ Process note: running M1 with `git checkout -- actionSearch.js` also reverted the uncommitted 8192 change itself, so
the first M2/M3 runs were red on the budget as well. I re-applied it, re-ran M2–M4 cleanly, and confirmed `--check` 6/6
and 35/35 afterwards. Every local gate above ran with the change in place.

## 8. Shots (`actionnodes-rec5-shots/`, made by `shots.mjs`, AN-REC-3's script pointed at the new preset)

The Closing Film, played by the bot at the instant pace with the real page framed (5 loops, page errors 0). Inside the
page every text is blurred except the loop tabs and the loop chips.
1. `1-page-loop-tabs.png`: the timeline's tabs *Loop 1 … Loop 5 · now* and the observations' loop marks.
   `1b-loop-tabs-close.png` is the tab row alone.
2. `2-page-observation-first-loops.png`: a question open, its observations marked with their first loops.
3. `3-region-map.png`: the Region Map (Fit all): the start `afternoon`, the eleven visits and the Case region.

`shots-run.log` has the record, the kept loops, the observation loops and the tabs drawn.

## 9. CI at the exact tip

All at the exact tip `25e72b69a9`.

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 47544278471 | success |
| JSUT (`JavaScript Unit Tests`, push) | 47544278398 | success. `ci-vitest-summary`: suite **32702 passed, 0 skipped, 0 failed** (1609 files); slow battery 480/480 (46 files). The 13 local reds (§ 6) are the worktree's no-wasm gap; CI is the number |
| TT (`test-templates.yml`, dispatched) | 47544298335 | success, 12/12 jobs. playback-bot **33/33** (`an-mystery-closing-film-record` PASSED 3.6 s); fast 111/111; bundled fast 111/111; incremental 41/41 and bundled 41/41; seedling-js 55/55; seedling-js-solver 16/16; seedling-wasm 23/23; apworld 142/142; the ALTTP spoiler and multiclient jobs green |
| Headroom (`check-batch-headroom`, in TT) | 47544298335 | all OK: playback-bot 154.6 of 600 s (26%); fast 161.8 / 162.1 (27%); incremental 116.2 / 114.6 (19%); seedling-js 312.6 (52%); seedling-js-solver 188.3 (31%); seedling-wasm 329.9 (55%); apworld 137.6 (23%) |
| ×8 `an-mystery-closing-film-record` (`test-substrates-repeat.yml`) | 47544301497 | success; job log **"Rate: 8/8 passed"** (3.9–4.1 s each) |
| ×8 `an-mystery-noon-bell-record` (the refactored row; planner's ask) | 47544304272 | success; job log **"Rate: 8/8 passed"** |
| Seedling survey (route=both, shards=12) | 47544307301 | success, every shard rc=0. Merge: full 42/42 SOLVED, route-only 29/29 SOLVED, BOOT-CHECKS 13/13 ×2. **write-frontier rc=0**. Per step vs main's 47203567392 (`survey.json` `rows` and `route.json` `steps`, through-4.2 and through-4.2-route-only, timing keys stripped): **0 of 42 and 0 of 29 differ**. ⚠ check-frontier rc=1, identical on main's 47203567392 (the known main red AN-REC-3 reported), so it is not this slice's |

## 10. ⚑ For mpa-3 (neither is a STOP; the row is green)

- **A double check of a question location.** In every closing-film run (3 of 3 checked) the host publishes
  `user:locationCheck` for "How was the booth got into?" twice, and the worker rejects the second (`already_checked`; 3
  log lines). `handleQuestionSolved` dedups against `getSnapshot().checkedLocations`, and on purpose remembers nothing.
  The page resends a solved question until the state shows it, so a resend that arrives before the snapshot catches up
  is published again. Harmless: the location is checked once, and "no question checked without questionSolved" holds.
  Noon-bell's run shows none.
- **A page defect: `o.empty`'s loop (mpa-3 confirmed it, reported game-side).** `o.empty` (paper `foyer`; the fill
  placed the foyer paper at the q.afternoon question) was placed **@1** in all 6 row runs and **@5** in the shots run.
  Both runs had the same record. mpa-3: **both are wrong; the right loop is L4**, because the fact is in paper `foyer`,
  whose visit was first made in L4. The page's `learnedIn` takes a host loop that depends on timing (or falls back to
  `?? 1`), where it should take the record. The row keeps its 1..present check. Exact-loop pins are a later slice,
  after the game fix. To reproduce, verbatim:
  - the record (identical in both runs): `[{"loop":1,"actions":[{"visit":"booth","at":0},{"visit":"roof","at":1}]},{"loop":2,"actions":[{"visit":"pitches","at":0},{"visit":"office","at":1},{"visit":"taproom","at":2},{"visit":"gridlock","at":3},{"visit":"tomas","at":4}]},{"loop":3,"actions":[{"visit":"watch","at":0},{"visit":"joss","at":2}]},{"loop":4,"actions":[{"visit":"foyer","at":0}]},{"loop":5,"actions":[{"visit":"office","at":0},{"visit":"pitches","at":1},{"visit":"basement","at":2}]}]`
  - the row run (`test-results-2026-12-05T16-27-22.json`; the 5 later row runs are the same): `o.two_ways@1 o.hatch@2
    o.hatch_bar@5 o.locks@2 o.who_how@3 o.calder_card@2 o.card@2 o.three@2 o.hart@2 o.boyd@2 o.where_who@5
    o.reyes_basement@3 o.not_room@3 o.tape@2 o.cage@2 o.claim@3 o.away@1 o.found@3 o.empty@1`
  - the shots run (`actionnodes-rec5-shots/shots-run.log`, `shots.mjs`: the app booted with `?game=action_nodes_closing_film`,
    no page saves cleared): `{"o.two_ways":1,"o.hatch":2,"o.hatch_bar":5,"o.locks":2,"o.who_how":3,"o.calder_card":2,
    "o.card":2,"o.three":2,"o.hart":2,"o.boyd":2,"o.where_who":5,"o.reyes_basement":3,"o.not_room":3,"o.tape":2,
    "o.cage":2,"o.claim":3,"o.away":1,"o.found":3,"o.empty":5}`

## 11. For the next slice

- The combination budget is 2^13. A world one 0/1 dimension bigger refuses again. The sound reduction is the planner's
  follow-up: leave out of the lattice a boon that gives nothing AND that no rule or way names.
