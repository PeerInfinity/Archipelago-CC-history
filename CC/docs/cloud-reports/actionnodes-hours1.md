# AN-HOURS-1: the case decides when a node's hours show (as-built)

Session `actionnodes-hours1` (Opus 5.5), planner `concept-library-content-planning-10`. Branch `an-hours1` on
`origin/an-rec7` = `18bfad26fb` (AN-REC-7, frozen; never pushed to). **Two commits, pushed unmerged to `origin/an-hours1`:**
`888c4138d2` (the mystery gitlink alone) and `49d69b9357` (code, docs, fixture, pins). When AN-REC-7 is on main the
planner says when to merge main once.

Display only. No access rule, region, placement or A6 moves. No committed preset moves. No hosted world changes
behaviour now, because no hosted case has `box: "learnt"`.

## 1. Rulings and words

- The maintainer, typed, uuid 4c0941ca (2026-12-06T20:52:20.838Z): *"I would like to set up a way for the case data to decide
  if and when to show the hours for each node."*
- The maintainer's answers, uuid cc43ca3f: **"When its paper is held (Recommended)"**, **"Say 'not now', no wait
  (Recommended)"**, **"Hide 'after' reasons too"**. The second pick, "One line per shared label", was WITHDRAWN (uuid
  0fa21f20, then b3f827bd **"Decide later (Recommended)"**). So there is no label grouping here.
- ⚖ **The game doc's "one line" clause is deliberately NOT followed.** The game's case-format.md § visits.json ends: "…
  and shows visits that share a label as one line". This host keeps shared-label visits as separate nodes, by the maintainer's
  deferral (b3f827bd). It is not a miss.
- **mpa-3 (pin owner), verbatim:** "OK from me as pin owner on the hunk 99d556b → 26727237e1094648e16e99cdb3fcc771f5c4645d.
  I verified it independently: 2672723 is an ancestor of the game's origin/main, and at 2672723 same-monday
  f778f1b06ee9, before-the-poll abe7a6d8bf85, noon-bell 6c2ede66fbc0, closing-film ca93a4e7ffa8 and custom-house-fire
  afed4c87068e are all unchanged. Your no-file-moved diff is the stronger check; quote it in the packet."
  mpa-3 confirmed my export reading and added three things. Once the paper is held, the node behaves exactly as today,
  auto-wait included. A window that has already shut while unknown is "not now", never "too late". No "waits …" or
  "opens …" text appears before the hours are known.
- **Planner rulings (Phase 0 Q1–Q6):**
  - The field is `mystery.box = {kind: "learnt", told: {…}}`, derived from the export (no graph-format field).
  - Q1 (a): the manual wait is proven at the API level only. Q1 (b), a Wait control, goes to the maintainer.
  - Q2: a hidden node's bot wait label and planner reasoning lines lose "(opens …)". Masking its planner "too late"
    reason was also accepted.
  - Q3: the region graph `after` edges are accepted as a known leak.
  - Q4: an early node with a hidden window is blocked (orange).
  - Q5: a toy fixture, plus a test-only read of four-oclock-alarm's export.
  - Phase B: two commits only if the gitlink commit is green on its own. It was measured green alone, so the commits
    stay split.

## 2. The gitlink: 99d556b → 2672723

- `git merge-base --is-ancestor 2672723 origin/main` (game): rc 0.
- `git diff --quiet 99d556b..2672723 -- cases/custom-house-fire cases/miniatures/{same-monday,before-the-poll,noon-bell,closing-film}`:
  rc 0. **No hosted case file moved.**
- `export-visits.mjs --check`: same-monday f778f1b06ee9, before-the-poll abe7a6d8bf85, noon-bell 6c2ede66fbc0 and
  closing-film ca93a4e7ffa8 each say "nothing to change". custom-house-fire has no visits export; its rules.json is
  afed4c87068e, unchanged.
- The range also brings ed8bae9 and 7257eea (four-oclock-alarm, not hosted) and b3b8260 (two typed engine rules; no
  question way changed in any export).
- Measured green alone at `888c4138d2`, in a throwaway tree with the code at base and the submodule at 2672723:
  mysteryPin.test.js + actionClosingFilm.test.js, 2 files / 26 tests; `action-nodes-compile --check`, all 6
  byte-identical.

## 3. What was built

- **The display field.** `mysteryCaseLogic.js` `boxOf(visits)` reads the export's `box`, `window.told_in` and
  `after_told_in`. A key is written only where the export has the field. `toldBoonsOf(graph, box)` maps each paper to its
  boon through `mystery.papers` inverted. It refuses by name `mystery-box-unknown-kind`, `mystery-box-unmapped-paper`
  and `mystery-box-unknown-visit`. The compiler (`caseBox`) and the CLI (`caseBoxForGraph`) write, for a typed graph
  only:
  `action_nodes[p].mystery.box = {kind: "learnt", told: {<node id>: {window?: <boon id>|null, after?: <boon id>|null}}}`.
  It goes in the block, not the region payloads. On the fixture, the compile with the box and the compile without it are
  identical except for this key.
- **`knownHours.js`** (pure): `NOT_NOW = {code: 'not-now', text: 'not now'}`, `toldOfBlock`, `hiddenOf`, `maskWhy`.
- **The runtime.** `model.told` holds the table. `hidden(nodeId)` gives `{window, after}`. A paper counts as held when
  its boon's item is in the inventory (`runtime.held`). These read it:
  - `whyNotAct`, the start gate, `actNow`, `whyNotLeave` and `nodeStates`, all masked.
  - `runtime.perform` keeps the model's own rule (`_whyNotLogic`), so an act the queue started completes by logic.
- **The client.** With the window hidden, nothing says when the window is:
  - The node card and the panel draw **no window line**, and there is no placeholder.
  - An early or late node is **blocked "not now"**. An early hidden card is now **orange, not green** (player-visible
    colour change, ruled Q4).
  - The click (`planPerform`/`performNode`), **Queue act**, `actNow` and the gate refuse with "not now" and queue or pay
    no wait.
  - A queue stopped there says "not now".
  - With the `after` hidden, the click and a move into the node say "not now" instead of "still to clear: …".
- **The bot and the planner** make the same plans. `hiddenWindows` changes only texts: the bot's wait label loses
  "(opens …)", and the reasoning lines get no wait note and "not now" for "too late".
- **Docs:** action-nodes.md § "Hours the case keeps back". `docsIndex.js` and the procgen README index were regenerated
  (headings 1382 → 1383).

## 4. Pins (`actionKnownHours.test.js`, 16 tests) and their mutation reds

The fixture is `fixtures/learnt-box.json` with its export `fixtures/learnt-box.visits.json`: a neutral toy in
four-oclock-alarm's shape.
- `quay` is told in the main story (null).
- `office` has no window.
- `desk_early` and `desk_late` are both told in desk_early's paper.
- `bell` has a window with no fact.
- `yard`'s `after` is told in its shared-label sibling `yard_no`'s paper.

The test also reads the game's own four-oclock-alarm export through `boxOf` (test-only). Its counts: window told_in
6 null, 2 desk_early, 2 sam, 2 shop_late; after_told_in sack → sack_no.

Each mutation below was applied, run and reverted.

| mutation | red |
|---|---|
| (i) `hiddenOf` hides nothing | 8 of 16, incl. "hidden until held, then shown; told in the main story or by no fact: shown from the start" |
| (i) told_in null treated as hidden | 4, incl. the same |
| (ii) `after` reason not masked | 1: "hidden: the click and a move into it say 'not now'; held: today's 'still to clear'" |
| (ii) a move into a hidden `after` not masked | 1: the same |
| (iii) "too late" shown while hidden | 1: "already shut while unknown: 'not now', never 'too late'" |
| (iii) an early hidden node auto-waits (click) | 2, incl. "early: the click plans nothing and queues nothing; Queue act, actNow and the gate refuse" |
| (iii) the bot wait label keeps "(opens …)" | 1: the planLiveLoop pin |
| (iv) a hidden window refuses even inside it | 1: "a `wait` entry (Loops API) then the act: the gate lets it start, and it completes in its window" |
| (v) the bot skips waiting for a hidden window | 1: "planLiveLoop: kind, plan, attempt, earns and route are identical…". This pin asserts that one scenario really waits on a hidden window (the late desk as the only open check). |
| (vi) a world with no box gets an empty told table | 2: "no committed preset carries a box…", and the model equality |
| held: auto-wait still off after the paper is held | 4, incl. "the click waits for the window, actNow pays the wait, the gate asks for a wait first" |

## 5. Gates

Measured locally in the worktree at the tip's content.
- `action-nodes-compile --check`: all 6 committed presets byte-identical.
- `ci-producer-checks`: 100 run · 0 red · 1 skipped · 0 known-red.
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files. Closure ∩ diff = 0.
- Gitlinks vs origin/main: 1 (mystery).
- Bounded vitest:
  - actionNodes/ + mysteryArchipelago/ (incl. mysteryPin) + procgenDocs/: 38 files / 1006 tests.
  - The actionNodes slow tier: 2 files / 19 tests.
  - No testCases file was touched.
- In-app, under the box lock on :8150: the 16 mystery/an-mystery rows of test-substrates (the tutorial walk excluded),
  16 run · 16 passed · 0 failed (3.8 m). No new in-app row, so there is no ×8 repeat.
- **CI at the exact tip `49d69b9357`, all green.**
  - **ut** `47704199903`: success.
  - **JSUT** `47704199988`: every job success; the train tier was skipped (no dispatch asked).
  - **Per-file JSUT delta** vs AN-REC-7's run `47632378638` at the base `18bfad26fb`. Read from the job logs of the
    three Vitest shards and the slow job (ANSI stripped, `✓ <file> (N tests)`):
    - 1672 → 1673 files, 33504 → 33520 tests.
    - The ONLY change is `+ frontend/modules/actionNodes/actionKnownHours.test.js 16`.
    - No enumerator moved: actionNodes `WORLDS` / `committedActionPresets` / `mysteryGraphs`, `mysteryPin`, the preset
      rosters and docLinks keep their counts. The fixture is not a committed preset.
  - **TT** `47704295143` (dispatched; test-templates.yml is not push-triggered off main): every job success.
    `check-batch-headroom` was HEADROOM OK for every batch:

    | batch | span (of a 600 s budget) |
    |---|---|
    | fast | 170.1 s (28%) |
    | fast, bundled | 164.2 s (27%) |
    | incremental | 113.8 s (19%) |
    | incremental, bundled | 116.1 s (19%) |
    | apworld | 167.6 s (28%) |
    | playback-bot | 184.5 s (31%) |
    | seedling-js | 350.8 s (58%) |
    | seedling-js-solver | 189.7 s (32%) |
    | seedling-wasm | 225.2 s (38%) |

    ALTTP/regression: 62/62. No new in-app row, so there is no ×8 repeat.

## 6. Known leaks and limits

- ⚠ **No manual Wait control.** With the window hidden and auto-wait refused, a player has no manual Wait control; they
  reach an early window only by spending time on other visits. A `wait` entry queued through the Loops API
  (`gameState.addCustomAction('wait', …)`) does let the hidden early node start and complete (pin iv). A Wait control is
  a new player-visible control and is with the maintainer via the planner.
- ⚠ **Region-graph `after` edges.** The Region Graph draws every `after` edge (A→N forward exits), so which visits a
  hidden `after` waits on still shows. Only the reason text is hidden. Regions are out of scope.
- "short by N h" mana texts on a node inside its window include no wait, so no hour leaks there. In the planner, a
  node's least-shortfall amount can include a wait. It names no hour.

## 7. For whoever hosts four-oclock-alarm

- ⚠ **ActionNodes refuses two nodes of one name (`duplicate-name`).** Visits that share a label (four-oclock-alarm's
  desk_early / sam_waiting / sam, shop / shop_late, sack / sack_no) need distinct node names in the graph. The fixture
  uses "…, early" and "…, refused". This belongs with the maintainer's deferred grouping question; the planner is logging it.
- In four-oclock-alarm, `sam`'s window is told in the `sam` paper itself, so its hours stay hidden until that paper is
  held. mpa-3: "Don't 'fix' that; it's the case's design."
- `sack` also has a window with `told_in: null` beside its `after_told_in`.

## 8. Next slice's line

Hosting four-oclock-alarm as a world (not asked yet), once the maintainer rules on label grouping and on a Wait control.
