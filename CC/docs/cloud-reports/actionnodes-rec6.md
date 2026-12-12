# AN-REC-6: the typed rows pin each observation's EXACT first loop (as-built)

Session `actionnodes-rec6` (Opus 5.5), planner `concept-library-content-planning-10`. Branch `an-rec6`, final tip
**`d9f21b1bfd`** (pushed):
- `1b35a8b352`, the slice, on mpa-3's first pin `6425a12570` (branch `mystery-pin-record-loop-2` = main `24c64a1fcb` +
  the game gitlink 6ac6469 → **8b2a027**);
- `deb346aa48`, the pending-question fix (§ 7a);
- the merge, done once, of mpa-3's re-based pin `89b69e48c9` (branch `mystery-pin-record-loop-3` = main `f0a80964d8` +
  the same gitlink).

Test-only: no preset, graph, compiler or record machinery moved. Gitlinks vs the pin: 0. The diff vs the pin is 7 files.

## 1. Why

AN-REC-5 saw the page place `o.empty` (The Closing Film) at loop 1 in one run and at loop 5 in another, with the same
record. The right loop is 4: it comes from `f.box_empty` in the `foyer` paper, and that visit was first made in L4. The
game fixed it in 8b2a027 (finding 188): a visit's loop comes from the host's record. Until now the typed rows checked
only 1..present. Now they derive each first loop apart from the page and pin it.

## 2. The rule (mpa-3, quoted)

I sent mpa-3 my reading of `ui/world.js` 380–440 (R1–R5) and three questions. Its answer, verbatim:

> mpa-3 → AN-REC-6: first-loop rule at game 8b2a027. I checked it against ui/world.js at 8b2a027 (l.295, 380–440, 2723, 3283–3293).
>
> R1–R5: your reading is right, with these additions.
> - R1. state.visits.first[id] is set in ap.onState (l.3287). The page sets it to the `loop` of the first host state whose held list has the paper, not to when the page rendered.
> - R2. The "1" applies when the givenAt ref is not a visit file (the main story or a plain file) and also when there is no ref at all (`r && visit ? visitLoop : 1`). A present entry reads heldIn(f)[0], the first loop with visit@at, and null if it never held.
> - R5. latest([]) is null. So a {reasoned} with no premises and no `of`, or an observation with an empty `from`, reads null. An unknown fact id, or a source entry of any other shape, also reads null. For {any}: the minimum of the non-null values, and null when all are null.
> - R3 (doubted → the loop the statement was heard in) is the maintainer's ruling, finding 185: trust decisions carry no loop of their own. Pin it.
>
> Q1: the fallback is intended and is what the code does. Finding 188 says: "with a record, the first loop that has the visit; without one, the loop its paper came in, as before. A visit never made has no loop." In the game's sense, a visit whose paper is held counts as delivered, so null means: the visit is not in the record AND its paper is not held. Pin exactly that.
> But the case you name (paper placed elsewhere by the fill, visit unmade, record present) keeps the old timing dependence. Its value is the loop of the first state the page saw holding the paper. So in that case do not pin an exact loop. Pin "non-null, and ≤ the host loop at which the paper was sent". Better still, drive the row so the paper arrives inside one known loop, with no loop advance until the page has the state, and then pin that loop. If you want it to read null, or the record's loop, that is a game behaviour change. Tell me and I'll take it to mystery-template-forms and the maintainer. Don't decide it on the Archipelago side.
>
> Q2: it is not a host contract. l.2723 sets state.solved[q].loop = state.visits.day at the moment the page judges q solved. state.visits.day is the `loop` of the LAST host state the page received (l.3285), so it lags the host by however long the delivery takes. The Archipelago side must not derive it from the loop at which mystery:questionSolved arrives, because that can be later. For an exact pin, solve only after the page shows the host's current loop: wait until __loops.tab() === hostLoop (or .visits[data-day] equals it), solve, and pin that loop. If the loop can't move in between, both readings agree.
>
> Q3: the only hooks are window.__loops.{visit, kept, tab, actions, record, observations}. There is no solved-loop hook; read it through observations() for an observation whose `from` is {solved: q}. __loops.record() returns the record as the page stored it, after its filter: unknown visits and non-integer `at` are dropped, and loops < 1 are dropped. That is a cheap check that your `record` arrived intact. No other rules apply.

After my measurement (§ 4), mpa-3 again:

> My advice: use the bracket, not exact = arrival, unless the row holds the loop still. By the code, page loop = the state.visits.day it had when it judged q (l.2723), and that is ≤ the host loop when questionSolved arrives. They differ only when the host advances a loop between the page's last state and the arrival. Your 4/4 says that didn't happen in these runs, not that it can't: the bot steps loops on its own clock. So exact = arrival is green by timing, and it would flake as a STUCK-looking mismatch under load. [ask..arrival] is sound because the page cannot have solved before the ask's answers reached it. […] Agreed: no game change.

**Planner ruling (A):** pin `{solved}` within [ask loop .. questionSolved-arrival loop]. The reason given: AN-REC-5's `o.empty`
defect was a loop set by message timing, so an exact pin on such a loop would make the ×8 rate the test of a race. Its
conditions: the text names both ends and the page's value; the run logs each bracket's width; every other value stays
EXACT, nulls included; `afterOneLoop` is opt-in; the bundled boot works; four mutation reds. ⚠ **Known looseness**
(mpa-3): the arrival loop can run past the page's day, so the bracket's upper end is an upper bound, not the value.

## 3. What was built

- **`frontend/modules/actionNodes/fixtures/mysteryFirstLoops.js`** (new). A pure derivation of the game's rule:
  - `expectedFirstLoops({record, paperLoops, solvedLoops, caseFiles, facts, presentFacts, observations})` gives, for each
    case visit and each declared observation, `{loop, min?, why}`. A visit takes the first loop it appears in the record;
    failing that, the paper's loop, as the bracket `1..L` (`byPaper`); failing that, null. A fact in a visit's paper takes
    that visit's loop; any other fact, or one with no reference, is 1. A present entry takes the first loop with its
    `visit@at`. `{doubted}` is as its fact. `{solved}` is a number or a `{from, to}` bracket. `{any}` is the minimum and
    `{reasoned}` the maximum of its parts, as is an observation; the result is null if any part is null.
  - `firstLoopMismatches(expected, page)` returns the condition text, for example
    `observation o.empty: want 5 (f.box_empty in foyer, first made L4), page 4`, or `want 2..3 (q.how solved in L2..L3 (asked L2, questionSolved L3))`.
  - `paperLoopsOf(states, visitIds)` gives the loop of the first host state holding each paper.
- **`frontend/modules/actionNodes/mysteryFirstLoops.test.js`** (new, 9 tests). It pins the derivation on The Closing
  Film's own `world/` data with AN-REC-5's verbatim record: `o.empty` = `{loop: 4, why: 'f.box_empty in foyer, first made L4'}`,
  every visit is the record's, every observation is placed, and `o.found` (a present entry, `met:watch:reyes@0`) is L3. It
  pins the null case (loop 1 alone: foyer null, o.empty null), the paper fallback, every source kind, the mismatch text
  and the bracket. It imports the game's own `engine/present.js` (no imports of its own) for the present entries.
- **The rows** (`actionNodesMysteryTests.js`, `typedRecordByPage`, used by both `an-mystery-noon-bell-record` and
  `an-mystery-closing-film-record`):
  - `botPlaysFixture` takes an opt-in `afterOneLoop`. Only the typed rows pass it. The other callers (`questionByPage`,
    `solveFailedEndsRun`, `pollByPage`) do not, and their flow is unchanged. With it set, the bot **Steps** one loop (its
    own Step: the runner plays exactly one loop and stops, so no loop can move), the callback reads the page, and then
    `bot.play()` runs to the end as before.
  - **The null pin (brief § 3).** After loop 1, the row polls until the page holds the host's record, then pins every
    visit and observation EXACTLY, null included. A non-vacuity condition follows: some visit and some observation read
    null. A unit pin of the page itself is impossible: `ui/world.js` is a top-level-await module with no seam (AN-REC-4).
    The derivation's null cases are unit-pinned besides.
  - **At the end:** the same pin over the full record. `{solved}` is bracketed by the host's loop at the first
    `mystery:autoSolve` for q and at its `mystery:questionSolved`. Further conditions: every solved question was asked
    first, and a full run made every visit (no by-paper value at the end). The log carries each bracket's width.
  - The case data is the page's own files (`world/case.json`, `facts.json`, `observations.json`). `presentEntries` comes
    from the game's `engine/present.js`, loaded by the `appUrl` dynamic import (the `documentLibraryTests.js` pattern,
    which the bundler leaves alone). Nothing is a literal.
  - The AN-REC-4 condition "every observation placed in 1..present" is kept. The row descriptions and the config
    `_comment`s name AN-REC-6; `enabled` and `category` are unchanged.
- **Docs.** `action-nodes.md` gained one bullet ("The page's first loops"), and the docsIndex and README were regenerated.

## 4. Measured: the page against the derivation

The first local run used exact = ask loop for `{solved}`, an assumption. Every visit and every non-`{solved}`
observation matched, after loop 1 and at the end, in both worlds. The `{solved}` misses showed that the page's loop
equals the questionSolved-arrival loop (4/4), while the ask comes earlier, because the bot asks before the page can
solve:

| World | q.how asked / arrived / page | q.who asked / arrived / page |
|---|---|---|
| The Noon Bell | L1 / L2 / 2 | L4 / L6 / 6 |
| The Closing Film | L2 / L3 / 3 | L3 / L5 / 5 |

The ruled bracket, from every green run's log:
- noon-bell: `o.who_how 1..2` (width 2), `o.where_who 4..6` (width 3);
- closing-film: `o.who_how 2..3` (width 2), `o.where_who 3..5` (width 3).

Each other question bracket had width 1, and every other value was exact.

**After loop 1** (the bot stepped once):
- noon-bell: `counting@1 dace@1 market@1`, and `lodge engine wheatsheaf row looms thrale yard` null. 12 of 18
  observations were null.
- closing-film: `booth@1 roof@1`, plus `watch@1 joss@1` by paper: the fill placed those papers at loop 1's locations,
  and they arrived inside a loop that could not move, so the 1..1 bracket is exact, as mpa-3 advised. Seven visits and
  13 of 19 observations were null.
- All matched the page.

**At the end:**
- noon-bell: `counting1 lodge2 engine3 wheatsheaf4 row5 looms6 thrale4 dace4 market1 yard3`.
- closing-film: `booth1 roof1 office2 taproom2 gridlock2 watch3 foyer4 tomas2 joss3 pitches2 basement5`.
  **o.empty = 4**, and the page agrees.

## 5. Mutation reds (closing-film row; each a temporary source edit, restored from a copy, `cmp` clean)

| # | Mutation | Red condition (verbatim) |
|---|---|---|
| M1 | the expected loop of o.empty + 1 | `⛔ at the end: … observation o.empty: want 5 (f.box_empty in foyer, first made L4), page 4` |
| M2 | the record given to the derivation has foyer first made one loop later | `⛔ at the end: … visit foyer: want 5 (foyer first made L5), page 4; observation o.empty: want 5 (f.box_empty in foyer, first made L5), page 4` (also red after loop 1: `visit foyer: want 1 …, page null`) |
| M3 | foyer nulled out (removed from the record and from the papers) | `⛔ at the end: … visit foyer: want null (foyer never made, its paper not held), page 4; observation o.empty: want null (o.empty: f.box_empty in foyer, never made, its paper not held), page 4` |
| M4 (planner's) | the bracket's lower end above the page's value (`from: to+1, to: to+2`) | `⛔ at the end: … observation o.who_how: want 4..5 (q.how solved in L4..L5 (MUTATION M4 asked L2, questionSolved L3)), page 3; observation o.where_who: want 6..7 (…), page 5` |

## 6. Gates (local)

- `node --check` on the testCases file: OK.
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files, unchanged; closure ∩ diff = ∅. Gitlinks vs pin: 0.
- Bounded vitest (ruling 52), 40 files, **730 passed**:
  - `actionNodes/` (incl. the `typedWorldPins` users `actionNoonBell`/`actionClosingFilm`, `actionMysteryLink`,
    `actionMysteryRecord`, the new file) and `mysteryArchipelago/`;
  - the testCases/config enumerators `tests/bundledTestCases`, `testBatches`, `testDiscovery`, `testLogic`,
    `quickLaunch/quickLaunchImportOrder`, `procgenCore/documentLibrary`, `tutorials/tutorials`,
    `scripts/test/{compare-runs,inAppSummary,testWebgpu}`, `scripts/procgen/walkSeedlingWholeGame`.
  - None of them moved: no row was added or removed and no `enabled` changed.
  - `procgenDocs/` 8 files, 498 passed. `check-procgen-docs` ALL CHECKS PASSED. `generate-procgen-reference --check`
    matches.
- **Typed rows solo ×3 each:** 6/6 PASSED (noon-bell 7.0–7.1 s, closing-film 6.5–6.6 s; was 6.3/5.7: the stepped loop
  and the two pins cost under 1 s).
- **The 17 mystery rows solo once each** (the 16 plus closing-film): 17/17 PASSED. bridge-papers-loop 1.0 s,
  feature-check-mystery-local-play 39.4, feature-check-an-mystery-before-the-poll 90.3,
  tutorial-walk-mystery-multiworld 0.4, goal-by-page 2.8, question-by-page 4.2, solve-failed-ends-run 2.3, poll-by-page
  4.7, noon-bell-record 6.3, closing-film-record 5.7, mystery-bridge-round-trip 0.5, real-page-handshake 0.7,
  region-office-and-street 0.7, real-page-lock 1.0, playback-bot-plays-the-case 16.9, playback-bot-loop-mode 22.9,
  spiral-office-played 2.0.
- **Bundled boot** (`npm test -- --bundled`, both typed rows): PASSED (11.9 s / 5.1 s). The `present.js` import works
  bundled.

## 7. CI at the first tip `1b35a8b352`, and the defect it found

- ut 47576549564 ✓.
- ×8 noon-bell 47576600285 ✓ and ×8 closing-film 47576602865 ✓.
- **TT 47576597776 RED.** The playback-bot job was 33/34 (headroom OK, 204.5/600 s); every other job was green. The red,
  at the **after-loop-1** pin, in the batch only:
  `⛔ after loop 1: … observation o.who_how: want null (o.who_how: q.how not solved), page 1` (STUCK 15 s).

### 7a. The cause and the fix (`deb346aa48`; planner GO, "it matches what I sent")

The bot asked `q.how` in loop 1, and the page judged it there (page loop 1). Its `questionSolved` had not reached the
host while the bot was stopped. My derivation treated an unanswered question as unsolved, so it wanted null. mpa-3:
*"Your finding fits the code: the page sets solved[q].loop when it judges q, before its questionSolved goes out, so 'null, or
ask..now' is right."* Locally the value races too: one run read 1 and another null at that moment.

A question asked whose `questionSolved` has not come is now **`pending`**: the observation may be null, or any loop from
the ask to the host's loop now (`maybeNull`, carried through `latest`). The text reads
`want null or 1 (q.how asked L1, no questionSolved yet by L1), page 2`. Visits and every non-`{solved}` value stay exact,
and an exact value never accepts null. A unit pin was added (10/10).

Mutations on the new code (noon-bell row):

| # | Mutation | Result |
|---|---|---|
| M5 | pending without "null allowed" | passed one run (the page read 1 then) |
| M6 | pending questions dropped (the old code) | passed one run: the row polls until the values match, so it caught the moment before the page judged |
| M7 | pending bracket moved up a loop, null disallowed | **red 2/2**: `⛔ after loop 1: … observation o.who_how: want 2 (q.how asked L1, no questionSolved yet by L1 MUTATION M7), page 1` |

M5 and M6 passing is the race itself, and the reason for the bracket. M7 shows the condition is live.

### 7b. Main moved, so the pin was re-based (planner)

Main moved to `f0a80964d8` (train 310). mpa-3 re-based the pin as `89b69e48c9`; its own pin CI: ut 47577775167 ✓, JSUT
47577775270 ✓ (32946/0/0, slow 481/481), and 16/16 mystery rows. Merged ONCE → `d9f21b1bfd`. The only conflict was the
generated docsIndex/README, regenerated; `--check` matches.

Local at `d9f21b1bfd`:
- closure md5 unchanged, ∩ diff = ∅;
- bounded vitest 48 files / **1229 passed** (§ 6's set plus `procgenDocs/`); `check-procgen-docs` ✓;
- **the playback-bot batch once: 35/35** (noon-bell-record 6.2 s, closing-film-record 5.4 s);
- the typed rows solo ×3: 6/6;
- the mystery rows: 9 of 17 PASSED.

⚠ Claude Code then reaped my gate script for low system memory (≈318 MB free of 32 GB), and another session took the box
lock. The 7 `mystery-*` rows and the bundled boot were not re-run at this tip. They had passed at `1b35a8b352` (§ 6), none
uses the changed path, and mpa-3 ran 16/16 at the pin. I did not restart them; CI's TT covers the batches.

## 8. CI at the exact final tip `d9f21b1bfd`

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 47582111945 | success |
| JSUT (push) | 47582111881 | success; `ci-vitest-summary`: suite **32956 passed, 0 skipped, 0 failed** (1623 files); slow battery 481/481 (47 files) |
| TT (dispatched) | 47582121580 | **success, 12/12 jobs**; playback-bot **35/35** (noon-bell-record 4.0 s, closing-film-record 4.1 s) |
| Headroom (in TT) | 47582121580 | `HEADROOM OK test-substrates/playback-bot: 183.1 s of 600.0 s (31%)` |
| ×8 `an-mystery-noon-bell-record` | 47582124283 | job log **"Rate: 8/8 passed"** (3.8 s each) |
| ×8 `an-mystery-closing-film-record` | 47582127207 | job log **"Rate: 8/8 passed"** (4.0–4.2 s) |

## 9. For the next slice

- A `{solved}` loop can be pinned exactly only on a row that holds the loop still between the page's last answer and
  the arrival, as mpa-3 says. The typed rows let the bot run on its own clock, so they keep the bracket.
- In the after-loop-1 pin a `{solved}` value may be null or a loop: the page judges q before its answer goes out. A row
  wanting it exact there would need to hold the bot until the answer arrives.
- No game change was asked. The paper fallback (a visit unmade whose paper is held reads the loop its paper came in) is
  the game's rule (finding 188) and is pinned as such.
