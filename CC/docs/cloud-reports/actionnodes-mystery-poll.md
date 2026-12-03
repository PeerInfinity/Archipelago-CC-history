# AN-MYST-4: Before the Poll — a real case with a `requires` chain, played by the bot to Victory through the page (as-built)

Session `actionnodes-mystery-poll` (Opus), 2026-11-30, for planner `concept-library-content-planning-7`. Branch
`an-myst4` on AN-MYST-3's tip `70ae3d08f3` (licensed, queued as train 259, not on main yet). Three commits:
- `0cc60f096f`: pin move 1, `b1ac0042fa` → `0c9a28f`;
- `a6ad89e139`: pin move 2, `0c9a28f` → `072fb17` (a page fix this slice's walk found, § 3);
- `c8b6e16bf6`: the code, the preset, the rows and the docs.

The ONE merge of the main SHA holding AN-MYST-3 is still to come; § 11 is filled at the final tip.

## 1. Rulings

- **The maintainer, 2026-11-28 ~23:27Z (the pool decision):** "Real item + hidden marker (Recommended)".
- **The maintainer, 2026-11-30 19:34Z (this slice):** "Yes, ask mystery-template-forms (Recommended)". They write a visits case with 2+
  questions and a `requires` chain, and the content sets arc adds the real-world walk.
- **Standing:** the page's questions are the location checks; the final one is the goal. The Playback Bot drives the page's
  own solver, and walks are "Load + bot plays to Victory".
- **The planner (planning-7) in this slice:**
  - **ASK 1 = GO** on `requires.solved: [<question id>]` on a node, as the one format addition:
    - it compiles to `Has(Solved: <q>)`, with no new rule kind;
    - its event set is the questions a case `requires` names, plus those a node names;
    - an unknown id, or a graph with no mystery block, is refused by name;
    - all of it lives in `actionNodes/`.

    One condition: "solved" is modelled as held from an EARLIER loop, never learned inside one. So:
    - (a) the planner re-reads `solved` at every loop start and never caches the yard as unreachable;
    - (b) a vitest pins that the yard is reached by the next loop at the latest;
    - (c) the loop count is reported against the case's 3-loop true path.
  - **ASK 2 = OK:** `needs.read [inn]` → `requires: {stats: {inn: 1}}` (The Same Monday's precedent). It means **holds the inn
    paper**, not *visited the inn*.
  - **Names:** filler "A loose note", start node "The morning". The case names are used under the AN-TIME-4 ruling "Yes,
    case names", because they are public (§ 2). Names only, never story text. The planner names this in the land ask.
  - **The pin past `0c9a28f`** was pre-cleared on four conditions (§ 3).
  - **Loops:** bot 4 vs the case's 3 is acceptable under the conservative model. It is the cost of "solved is held from the
    next loop" (§ 6).

## 2. The answers, quoted

**mystery-template-forms** (the page's owner):
- *"CONFIRMED: Pages run 46499267351 for 0c9a28f concluded success; the live visits.json answers 200, version abe7a6d8bf85."*
- *"NOTHING IN FLIGHT here … main can move from elsewhere"* (b1ac004 was pushed by another session).
- *"FRAMING: exactly as same-monday, nothing new."* `story` is `before-the-poll`. Two things differ because there are three
  questions:
  - "list in `solved` every question your checks hold";
  - "expect `mystery:questionSolved` for a question you did not ask for".

  The glue already does both (AN-MYST-3).
- *"`needs` IS NOT ENFORCED by the page in an Archipelago … So lamplighter's needs.read [inn] and yard's needs.solved [q.way] are
  for your graph to mirror or drop."*
- On the names: *"q.way "How was the press-room got into?", q.when "When was the proof taken?", q.who "Who took the proof from
  the press-room?". None gives anything away: each is asked in the story's first paragraph."* The visit labels and paper titles
  *"are also free of spoilers"*. *"Whether case names may appear in your repo is the user's ruling, not mine."* The planner
  ruled it (§ 1).

**mystery-planning-archipelago-2:** *"no collision. I have nothing in flight."* Measured: `0c9a28f` is on the game's
origin/main, and custom-house-fire is still `afed4c87068e`. Flagged: the derived rosters, the goalCapability placement test, and
a possible `KNOWN_SPHERE_GAPS` entry (not needed: § 8). Each world has its own offline save key.

## 3. The pin moves

Exactly ONE gitlink moved (`frontend/modules/mystery-clue-game`), `b1ac0042fa` → `072fb17`, in two commits.

**Pin move 1, `0cc60f096f` (b1ac004 → 0c9a28f):**
- `merge-base --is-ancestor b1ac0042fa 0c9a28f` ✓;
- `0c9a28f` was origin/main's tip (default branch `main`) ✓;
- same-monday visits.json is still `f778f1b06ee9` and custom-house-fire `afed4c87068e` ✓;
- `action-nodes-compile --check` 3/3 byte-identical ✓;
- `mysteryArchipelago/` + `actionMysteryLink` vitest 113/113, including the `mysteryPin` pair guard ✓.

**The defect that moved it again.** The walk failed 3/3 at the VISIBLE pace. The page's reader answered q.way `failed`:
"“The press-room”, ¶1 could not be read". At the instant pace the same world played to `done` every time.

mtf's diagnosis, quoted: *"a reader defect, not a gate … at the visible pace the reader's cursor glides to a control before
clicking it. If a `mystery:state` that changes the day (`loop`) or brings a paper arrives meanwhile, the page is drawn again,
the element the cursor went to is no longer the page's, and the click does nothing … At `instant` the glide takes no time …
Nothing holds ¶1 of the press-room back."*

The fix is `072fb17`: `ui/world-moves.js` looks the control up again when the cursor arrives. The page's solve check now plays
a visits case at the visible pace while the host's `loop` changes three times a second; it fails without the fix and passes
with it. Same Monday passed only because no state happened to land during a glide.

**Pin move 2, `a6ad89e139` (0c9a28f → 072fb17)**, on the planner's four conditions:
1. `072fb17` descends from `0c9a28f` ✓ and is origin/main's tip ✓.
2. `0c9a28f..072fb17` is ONE commit: `ui/world-moves.js` (+5), its check `scripts/bridge-solve-check.mjs` (+18) and a note in
   `docs/authored-stories.md` (+7) ✓.
3. same-monday `f778f1b06ee9`, before-the-poll `abe7a6d8bf85` and custom-house-fire `afed4c87068e` are all unchanged ✓.
4. Pages run 46505872434 succeeded ✓.

`--check` passes 4/4. The walk then PASSED 2/2 (91 s each).

## 4. The format addition: `requires.solved`

The ActionNodes mirror of the page's `needs.solved`.
- **Validator** (`actionGraph.js`): `requires.solved` is a non-empty, duplicate-free list of declared mystery question ids, never
  the goal (nothing comes after the goal). Anything else is `unknown-solved-question`, and so is a graph without `mystery`.
  The flag-id prefix `solved:` is reserved: a knowledge id that takes it is refused.
- **Logic:** the node's rule gains `Has(Solved: <question>)`. The rule kinds stay `And`, `Has`, `Or` and `True_` (pinned).
  The question gets its `Solved:` event even when no other question requires it: `solvedEventQuestionsOf` takes the
  questions a case `requires` names plus those a node names.
- **Model** (`actionModel.js`): each such question is one more knowledge-like 0/1 dimension after the graph's own flags
  (`solvedFlagOf`: id `solved:<q>`, `item` = its `Solved:` event, `solves`, NO learner). The search therefore treats it as
  held from an earlier loop, never learned inside one. `closeKnowledge` holds it once `questionsSolvableUnder` says the question
  is solvable, which is the fill's in-logic test. `whyNot` refuses with code `solved` (*needs "<question>" solved*).
- **Compiled payload:** `requires.solved: {<question id>: {name}}`, and the sidecar-field descriptor names it.
  `runtimeModelOf` rebuilds the flag from the payload.
- **Runtime:** the flag is known once the `Solved:` event item is held (the state manager auto-collects it) or the question's
  location is checked.
- **Planner:** `planLiveLoop` re-reads the flag at EVERY plan (known to the runtime, the question checked, or the event held),
  never cached. The pure `playToGoal` holds it from the loop after the solve.

## 5. The world, the compiled shape and the gates mirrored

`frontend/modules/actionNodes/graphs/before-the-poll.json`:
- start `morning` ("The morning");
- six check nodes with the case's labels and costs, each `after [["morning"]]`:
  - pressroom 1, inn 1, coach 1 and marsh 1;
  - yard 1, with `requires.solved [q.way]`;
  - lamplighter 2, with `requires.stats {inn: 1}`;
- six paper boons (each gives its own stat, mana 0) and the filler "A loose note";
- `clock` 09:00 (the case gives none, so The Same Monday's), pool Time/h, `loop.mana` 3 = the day;
- a `mystery` block: story, version, case, the three questions, goal `q.who`, papers.

There is no `after` within the day (the case has none).

**Compiled at seed 1** (`frontend/presets/action_nodes_before_the_poll/AP_1/AP_1_rules.json`, filled on attempt 1):

| Location | Region | Holds | Rule |
|---|---|---|---|
| Look over the press-room | pressroom | The coach office | True |
| Ask the carter in the yard | yard | The yard | `Has(Solved: How was the press-room got into?)` |
| Ask at the Plough | inn | A loose note | True |
| Ask at the coach office | coach | A loose note | True |
| Find the lamplighter over the cooper's | lamplighter | The lamplighter | `Has(At the Plough)` |
| Call on Daniel Marsh at his lodging | marsh | The press-room | True |
| How was the press-room got into? | Case | At Marsh's lodging (pool) | `Has(The press-room)` |
| Solved: How was the press-room got into? | Case | event, locked | the same |
| When was the proof taken? | Case | At the Plough (pool) | `Has(The yard) & Has(Solved: How was…?)` |
| Solved: When was the proof taken? | Case | event, locked | the same |
| Who took the proof from the press-room? | Case | Victory, locked | `Has(The lamplighter) & Has(Solved: When was…?)` |

- **The pool is exact:** 6 papers + 2 × A loose note (`max_count` 2) for 6 visits + 2 non-goal questions.
- **Sphere log:** 0.1 marsh, 1.1 Solved: q.way, 2.1 yard, 3.1 Solved: q.when, 3.2 q.when, 4.1 lamplighter, **5.1 the goal**.
- **Gates mirrored:**
  - the yard's `needs.solved [q.way]` → `requires.solved`;
  - the lamplighter's `needs.read [inn]` → `requires.stats {inn: 1}` (holds the inn paper);
  - the costs and the 3-hour day as the case gives them.

  `inn`, `coach` and `marsh` are ordinary visits.

**Recipe:** `node scripts/procgen/action-nodes-compile.mjs frontend/modules/actionNodes/graphs/before-the-poll.json -o
frontend/presets/action_nodes_before_the_poll/AP_1/AP_1_rules.json --seed 1`, then registered in `preset_files.json`. The
derived roster now regenerates it (`--check` 4/4). Generate.py is not involved; the worktree's host.yaml is minimal-spoilers.

## 6. Loops

- **Pure bot** (`playToGoal`): 4 loops. q.way is solved in loop 2 and the yard visited in loop 3, the very next loop, as (b)
  requires.
- **Live sim:** 3 loops.
- **In-app** (`an-mystery-poll-by-page`, instant pace): 4 loops.
- **The case's own true path:** 3 loops (7 hours against a day of 3).

The extra loop is the cost of "solved is held from the next loop" (planner: acceptable).

⚑ **Finding, for a later slice:** at the VISIBLE pace (the walk and the screenshots) the bot finishes in **84** loops. While the
page's reader works (tens of seconds a question), nothing is left that the bot can earn, so it spends each Instant loop for
region XP and rolls on. Each roll also sends the page a `loop` change, which is exactly the trigger of the reader defect in
§ 3. It is correct behaviour for "waiting for an item". A loop runner that holds still while a page request is in flight would
read better and stress the page less. Not built.

Measured from existing runs, with no new dispatch:
- **Before the Poll, visible:** 84 loops (the screenshot run). The walk takes 90.5–91.9 s over 3 local passes, which log no
  loop count.
- **The Same Monday, visible:** 3 loops, so NO roll-on (AN-MYST-2's screenshot run: "finished — 3 loops", last state
  `loop: 3`; its walk takes 61–62 s).

The difference: The Same Monday's only question is asked once every check is taken, so the plan is a `page` wait and no loop
rolls. Before the Poll's non-goal questions are asked while checks the bot cannot yet earn remain (the yard, the lamplighter),
so the plan is "spend for XP" and the Instant loops roll.

**The next slice's line:** hold the Loops runner while a page request is in flight.

## 7. Rows, walk and screenshots

**`an-mystery-poll-by-page`** (Playback Bot, playback-bot batch). It loads the committed preset with the real page framed and
`botSolvePace` instant (set and restored), and takes and puts back the page's saves. It generalises AN-MYST-3's
`botPlaysFixture` to take a preset. Every id comes from the world data: the Case payload's questions and their `requires`, and
each node payload's `requires.solved`. It checks:
- the page sends `questionSolved` for each question and its location is checked;
- ⛔ each question is checked after, and asked after the check of, every question it requires;
- each non-goal question's pool item is received;
- Victory comes through the page;
- the state lists every question solved.

Two snapshot watchers are red-capable:
- ⛔ a question checked with no `questionSolved`;
- ⛔ (new) a node waiting on a solved question checked while its `Solved:` event is not held.

Locally it PASSED in 3.9 s, with asks q.way#1 < q.when#4 < q.who#6 and checks #3 < #5 < #7.

**The walk.** `anMysterySameMonday.js` is now one form, `mysteryWalkCheck({game, world, morning, chain, timeoutMs})`. The Same
Monday's check data is unchanged: it serialises identically to HEAD's. `CHECK_AN_MYSTERY_BEFORE_THE_POLL`
(`an-mystery-before-the-poll`) is a second export of the same file, as `regionEditing.js` does, so no file was renamed.
- Its walk row is `feature-check-an-mystery-before-the-poll` (feature-checks, manual).
- Its victory step needs EVERY asked question solved, Victory and "finished". Its timeout is 360 s, for three visible solves.
- It PASSED 2/2 locally after pin move 2 (91 s each).

**Screenshots** (`actionnodes-mystery-poll-shots/`, made by `shots.mjs`, adapted from AN-MYST-2's). Inside the page everything
but the reader's strip and its cursor is blurred, so no story text appears.
1. `1-page-solving-a-non-goal-question.png`: the reader solving q.way, with Checked 5/9.
2. `2-page-solving-the-goal-question.png`: the reader solving q.who.
3. `3-victory.png`: Checked 9/9, Victory, the bot "finished".

The run asked q.way, q.when, q.who in order; statuses were running/done ×2, then running/stopped (the bot's stop after
Victory). The last state: papers 6, solved [q.way, q.when, q.who]. Page errors: 0.

**The spoiler test** (`--game=action_nodes_before_the_poll --seed=1`) PASSED, sourceName
`./presets/action_nodes_before_the_poll/AP_1/AP_1_rules.json` (urlOverride). Victory is in the embedded sphere log at 5.1. The
one 404 is `AP_1_sphere_log.jsonl`, which is absent by design.

## 8. Roster sweep (base `70ae3d08f3` → tip)

| Roster | Base | Tip |
|---|---|---|
| `preset_files.json` preset dirs | 138 | 139 |
| ActionNodes presets (the derived compile roster) | 3 | 4 |
| Substrates config rows / enabled | 497 / 495 | 499 / 497 |
| Playback Bot rows (playback-bot batch) | 18 | 19 |
| Feature checks (`FEATURE_CHECKS`, feature-checks batch) | 12 | 13 |
| fast / bundled-fast rows | ±0 | ±0 |
| check-sidecar-fields entries | 2494 | 2502 (ALL PASS) |

**The sweep.** The bounded vitest (ruling 52) took 534 files:
- every non-slow test naming `frontend/presets`, `preset_files`, `presets/`, `FEATURE_CHECKS`, `feature-check` or the
  playwright config;
- `scripts/**/*.test.js`;
- `procgenPipeline/`, `procgenCore/`, `tutorials/`, `tests/`, `procgenDocs/`, `actionNodes/`, `mysteryArchipelago/` and
  `playbackBot/` whole.

Result: 514 files passed, 20 failed.
- 12 failed on `frontend/modules/flashPanel/wasm/builds.json` ENOENT. That is the worktree made without `--with-wasm`, a
  known environment red; CI has the submodule.
- 8 timed out under load (the producer checks ran at the same time). Re-run serially, all passed except two more of the same
  ENOENT.

`goalCapability.test.js` passed without a new `KNOWN_SPHERE_GAPS` entry. The sphere log grows (5 spheres).

## 9. Gates (local)

- `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red.
- `check-sidecar-fields`: ALL PASS, 2502.
- `generate-procgen-reference --check`: all match (after a regen). `check-procgen-docs`: ALL CHECKS PASSED.
- `action-nodes-compile --check`: 4/4 byte-identical. Example, omsi town and The Same Monday did not move.
- engineMd5 `6c8cd75145bdf58d2eed7d7cc9e6b512` (42 files); closure ∩ diff = ∅.
- Gitlinks: exactly 1 moved (mystery-clue-game), on the submodule's origin/main.
- All 36 enabled `an-*` and mystery rows at the tip: 35 passed. **`an-node-card` failed locally** ("after unload: no node keeps
  an overlay mark": Adventure's nodes draw as 72px rectangles). It fails 3/3 solo here, and it ALSO fails at the exact base
  tree (a throwaway worktree at an-myst3, old pin, none of this slice's code, served on :8131). So it is not this slice's: it
  is a local environment red, and TT at the base (46488216701) was green. CI at the tip is the verdict (§ 11).
- `mystery-playback-bot-loop-mode` (the listed flake) PASSED in that run.
- New vitest `actionSolvedGate.test.js` (12): validation, the gate's rule, the event, the payload and runtime flag, the exact
  pool, (b) next-loop, the live order, (a) no cache across plans, and the start-state gate.
  `actionNodes/` + `mysteryArchipelago/`: 23 files, 376 tests, green.

## 10. Docs

`action-nodes.md` changes:
- the node `requires` row and the refusal list;
- two new bullets: **A node waiting on a solved question** and **Before the Poll**;
- the in-app rows bullet.

The procgen README and `docsIndex.js` were regenerated.

## 11. CI

**At the code tip `c8b6e16bf6`** (before the main merge). Every run is at this SHA.

| Gate | Run | Result |
|---|---|---|
| ut | 46508798738 (push) | success |
| JSUT | 46508798605 (push) | success; suite 31175 passed / 0 failed; slow 469/469 |
| TT (dispatched: the branch push does not trigger it) | 46509079725 | success, every job: `an-node-card` (fast) green, so its local red is box-local; the listed flake `mystery-playback-bot-loop-mode` green |
| feature-checks | 46508838550 | success |
| ×8 `an-mystery-poll-by-page` (new) | 46508843495 | **Rate: 8/8** |
| ×8 `feature-check-an-mystery-before-the-poll` (new) | 46508848270 | **Rate: 8/8** |
| ×8 `an-mystery-goal-by-page` (pin moved) | 46508853230 | **Rate: 8/8** |
| ×8 `an-mystery-question-by-page` (pin moved) | 46508858099 | **Rate: 8/8** |
| ×8 `feature-check-an-mystery-same-monday` (pin moved) | 46508862908 | **Rate: 8/8** |
| Seedling survey (route=both, shards=12) | 46508866931 | success; check-frontier rc=0, write-frontier rc=0. Vs main's 46326766540: 39 + 29 rows (survey.json and route.json), 0 differences other than timings |

**Headroom** (`check-batch-headroom.js` in the TT jobs):

| Batch | Tip | Main (AN-MYST-3's 3-run median) | Line |
|---|---|---|---|
| fast | 58% (345.7 s) | 57% | 60% |
| bundled fast | 57% (340.5 s) | 56% | 60% |
| playback-bot | 37% (219.1 s) | 39% | 60% |

`train_only` was not dispatched: no solverBot, hammer, fidelity, generator or `tileStep` file is touched.

**At the final tip `37e0189e6c86877f01f80764108fc9ed41a8439c`**: the ONE merge of main `19d09110af` (train 259-r2), cleared by
the planner, which holds AN-MYST-3 `70ae3d08f3`.

What the merge brought in:
- **Ancestry:** `git merge-base --is-ancestor 70ae3d08f3 19d09110af` → rc 0.
- **Paths:** `git diff --name-only 70ae3d08f3 19d09110af` = `README.md` only, which is the AI-disclosure maintainer's line.
  `git diff --name-only HEAD^1 HEAD` at the merge is also `README.md` only. No gitlink came in.
- **Patch-id:** `git patch-id --stable` gives `81792af54de9380ea58890a1471189ef2310b406` for both the merge's incoming diff
  and main's `70ae3d08f3..19d09110af`. The merge was clean, with no conflicts.

Local checks at the tip:
- `action-nodes-compile --check`: 4/4 byte-identical.
- `check-procgen-docs`: ALL CHECKS PASSED.
- `generate-procgen-reference --check`: 7 modules + 5 regions match.
- Engine closure: md5 `6c8cd75145bdf58d2eed7d7cc9e6b512`, 42 files; closure ∩ (diff vs main) = 0 files.
- Gitlinks vs main: exactly one, `frontend/modules/mystery-clue-game` `b1ac0042fa` → `072fb17865`.

The README-only push ran ut's path gate only (46538919415: tests skipped). JSUT and TT did not fire, so ut, JSUT and TT
were dispatched at this tip.

| Gate | Run | Result |
|---|---|---|
| ut (dispatched, `full_matrix=false`) | 46539004218 | success |
| JSUT (dispatched) | 46539007823 | success. Suite 31175 passed / 0 failed / 0 skipped; slow 469/469 |
| TT (dispatched) | 46539011669 | success, every job. fast 148/148, bundled fast 148/148, playback-bot 27/27. `an-node-card` passed in both fast runs. The listed flake `mystery-playback-bot-loop-mode` passed. `frozen.head` = the tip in all three results files |
| Seedling survey (route=both, shards=12) | 46538926886 | success. check-frontier rc=0, write-frontier rc=0. Vs main's 46326766540, per step: through-4.2 39/39 rows and route-only 29/29 rows (survey.json and route.json), 0 differences other than timings |
| feature-checks and the five ×8s | carried from `c8b6e16bf6` (table above) | The planner ruled them carried: the merge touches no `actionNodes/`, `mysteryArchipelago/` or `playbackBot/` file, no pin and no substrates config |

**Headroom at the final tip:**

| Batch | Final tip | Code tip | Line |
|---|---|---|---|
| fast | 59.8% (358.9 s), graded OK | 58% | 60% |
| bundled fast | 55% (332.7 s) | 57% | 60% |
| playback-bot | 38% (225.2 s) | 37% | 60% |

⚠ fast sits at the line on this run: 358.9 of 600 s, still graded OK, not WARN. The merge changed only README.md, so
the +13 s over the code tip is runner variance, not this slice's rows. It is the fast batch's own margin to watch.

**Train 261 re-merge (2026-12-01), final tip `4673234775ab6c01b080131fe54bc261a41410cf`:** a mechanical merge of main `2a7afd2961` (train 260, P2) onto `37e0189e6c`.
- **Conflicts:** two, both generated: `docs/json/developer/procgen/README.md` and `procgenDocs/generated/docsIndex.js`. Took main's side, then regenerated with `generate-procgen-reference.mjs`. Their diff vs main is only this slice's `action-nodes.md` row (584,895 → 585,363 words).
- **Substrates config:** auto-merged. Its incoming patch-id equals main's (`bf6795c2c9…`), and vs main it adds only this slice's 2 rows. The census pins were changed by neither side and hold.
- **Paths:** `git diff --name-only 37e0189e6c 4673234775` = `git diff --name-only 19d09110af 2a7afd2961` (274 = 274; 0 extra either way).
- **Local gates:** `--check` 4/4. generate-procgen-reference `--check` and check-procgen-docs pass. Closure md5 `6c8cd751…` with ∩ diff = 0. 1 gitlink vs main (mystery-clue-game → 072fb17865). Bounded vitest (docLinks, docsRender, actionNodes/): 19 files, 352 tests.
- **CI:**
  - ut 46556040563;
  - JSUT 46556040695 (31238 passed, 0 failed; slow 469/469);
  - TT 46556147832, every job green. Headroom: fast 56% (337.3 s), fast-bundled 58% (350.4 s), playback-bot 39% (233.9 s);
  - feature-checks 46556151207: 13/13, 40%; the poll walk passed in 89.3 s.
  - The ×8s and the survey carry (planner).
