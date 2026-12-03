# AN-REC-1: every loop's visits for a typed mystery world, and `runtime.mysteryRecord()` (as-built)

Session `actionnodes-rec1` (Opus), 2026-12-02/03, for planner `concept-library-content-planning-8`. Worktree
`Archipelago-CC-wt-an-rec1`, branch `an-rec1`, base `origin/main` `7e527ba919` (main did not move during the slice,
so there was no merge). Code commit **`55b34627447ac97e675e5047449a3b615fced105`**. Not on main: landing is the
planner's (slot request to seedling-js-planning-30).

## 1. Rulings and answers

- The maintainer, via user-decisions-liaison-9: Next = *"Mystery loop records (Recommended)"*. Q1 = *"Use noon-bell
  (Recommended)"* (its names may appear in this repo; its world is AN-REC-3). Q2 (free text): *"…For now, let's just
  keep every loop. If that's a problem, then we can discuss what to remove later."* Then, 2026-12-03, relayed by
  planning-8: *"Sorry, I misread the image. Option B was what I previously requested, but I still want to keep all of
  the loops for now."* ⇒ The slice builds keep-everything (the design's option C). **B is the agreed later pruning**,
  named in the docs and not built.
- mpa-2 (`mystery-planning-archipelago-2`), the bridge's call, quoted: *"`const runtime =
  centralRegistry.getPublicFunction?.('actionNodes', 'getRuntime')?.(); const record = runtime?.isLoaded?.() ?
  runtime.mysteryRecord?.() ?? null : null;` … no arguments, synchronous … every loop from 1 to the present one
  included and an empty loop as `actions: []` … null for a world whose graph lacks `mystery.present: true`, and when
  no world is loaded … keep the last entry's `loop` equal to runtime.loopNumber … A change to the record therefore has
  to publish [actionNodes:stateChanged]."* All of it holds: `loop` comes from the same field, and every act and reset
  calls `_changed`. They were sent the SHA.
- seedling-js-planning-30 (the queue owner), quoted: *"NOTHING in flight or queued touches
  frontend/modules/actionNodes/, scripts/procgen/action-nodes-compile.mjs or docs/…/action-nodes.md."* It warned that
  the generated docs index may conflict with TPICK-1 or the axe arc at merge time (regenerate with `--write`).
- planning-8's Phase A rulings: the § 3 delta (below) was accepted; the fast batch was taken from CI rather than run
  locally; and Q-B was *"YES, add it"* (see § 4: no code change was needed).

## 2. What was built

| Piece | Where |
|---|---|
| Flag `mystery.present: true` (absent = untyped; `false` refused; needs `clock`; resolved `xpEffect` must be `none`), all as `bad-mystery` | `actionGraph.js` `validateMysteryLink` |
| `presentOf(export)` → `{day, clock, visits}` or null; `checkTypedPresent(graph, present)` with refusals `mystery-present-not-typed`, `mystery-present-day-mismatch` (clock ≠ day+1 times, or `loop.mana` ≠ `day`), `mystery-present-visit-node-mismatch` (node ids minus start ≠ visit ids) | `mysteryCaseLogic.js` |
| `compileActionGraph(…, {casePresent})` checks the export first; a typed graph's block gets `action_nodes[p].mystery = {present: {day}}`, every other block is unchanged | `actionGraphCompiler.js` |
| CLI `casePresentForGraph(graph)` (reads the export only for a typed graph); the committed-presets identity row passes it too | `action-nodes-compile.mjs`, `actionGraphCompiler.test.js` |
| `appendMysteryVisit`, `parseMysteryVisits`, pure `mysteryRecordOf(visits, currentLoop, {day})` | `loopRecord.js` |
| Runtime: `model.mysteryDay`; on each act a typed world appends `[node, start]` and saves; `mysteryVisits` is read/written in the v2 save only when typed; `mysteryRecord()` | `actionNodesRuntime.js` |
| Storage label (same key `actionNodesHistory_v2_`) names the visit list; historyStore docblock | `index.js`, `historyStore.js` |
| Docs: § "The mystery record" + the `mystery` row of the graph table; procgen reference regenerated (README GENERATED region, `procgenDocs/generated/docsIndex.js`; the quickLaunch index regenerated with no change) | `docs/json/developer/procgen/action-nodes.md` |

**Save shape:** `{version: 2, loop, progressed, completed, records, logs, mysteryVisits?: {"<loop>": [[visit, at], …]}}`.
**Record:** `[{loop, actions: [{visit, at}]}]`, every loop from 1 to the present one in ascending order. An empty loop
is sent as `actions: []` (the pinned choice). An `at` is kept only when it is an integer with 0 ≤ at < day. Each call
returns fresh objects.

**Size, measured** (node, noon-bell's 10 visit ids, 4 visits a loop): typical **58.7 B/loop**, worst case with the
4 longest ids **65.9 B/loop**. That is 1,000 loops ≈ 59–66 KB and 10,000 ≈ 0.60–0.67 MB. It becomes a concern for
localStorage (~5 MB per origin, shared with the rest of the app) somewhere past ~10,000 loops.

## 3. Brief deltas

- **§ 3, "clock.start equals the export's clock[0]": not mechanically checkable.** The export's `clock[0]` is a time
  id with a prose label (`t.sat_eight`, *Saturday, eight o'clock*) and no hour. The compiler checks instead that the
  graph's day equals the case's in units (`loop.mana == day`, clock of day+1 times), which is what makes `start == at`.
  The start-hour equality is AN-REC-3's pin, made by hand against the label (noon-bell → `08:00`). Accepted by
  planning-8.
- **Q-B premise was wrong (mine).** I said `action-nodes-play.mjs` compiles and would refuse a typed graph. It does
  not compile: it builds the model from the graph plus the compiled rules, and never reads `present`. So no change
  was needed. As ruled, a row now proves it: `actionMysteryRecord.test.js` writes a compiled typed world to a temp dir
  and spawns the real play script, which reaches the goal (pure and live).
- The design said "AN does not hold visits at runtime" and proposed a graph field; that stands (the flag above).

## 4. Pins and mutations

`frontend/modules/actionNodes/actionMysteryRecord.test.js`, 20 rows. The typed world is The Same Monday's graph
marked `present: true` over a COPY of its export given a typed clock, because no committed case is typed at the pinned
game (072fb17) and no committed graph is changed. Every mutation below was applied alone and then restored (cmp
verified):

| Mutation | Red rows |
|---|---|
| M1 `at` = step end, not start | 2 |
| M2 record keeps only the last 3 loops | 3 |
| M3 untyped → `[]` not null | 1 |
| M4 always save `mysteryVisits` (untyped byte identity) | 1 |
| M5 no xpEffect rule | 1 |
| M6 no node = visit check | 1 |
| M7 waits recorded as visits | 2 |
| M8 a timestamp in the save (determinism) | 2 |
| M9 out-of-day `at` kept | 1 |
| M10 save only on firsts | 1, but only after I added the limit-2 repeat row (it survived the first suite: with limit-1 nodes every act already moved a record and saved) |
| M11 `present: false` accepted | 1 |
| M12 no day check | 1 |

Also pinned: node id = visit id for every committed mystery graph (same-monday, before-the-poll); no committed preset
carries `action_nodes[p].mystery`; and an untyped save's keys are exactly AN-TIME-3's, with bytes equal to the typed
save minus the list.

## 5. Gates (at `55b3462744`)

- Bounded vitest (ruling 52): loopRecord, actionNodesRuntime, actionTimeRuntime, actionGraph, actionMysteryLink,
  actionMysteryRecord, actionGraphCompiler (every committed preset byte-identical), actionSolvedGate,
  mysteryArchipelago/mysteryPin, procgenDocs, quickLaunch: **24 files / 783 tests green**. My first doc draft had 2
  same-doc links, which moved the docLinks census (2 red). I rewrote them as plain prose, so no pin moved.
- Gitlinks: 0 moved. The game submodule was only fetched (to read noon-bell at its origin/main); its HEAD is still
  072fb17.
- Engine closure: `engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files)`, unchanged; closure ∩ the 13 changed files = ∅.
- CI at the exact tip:
  - **unittests** run 47016292493: success. Its Python legs were skipped, because the path filter saw no Python change.
  - **JSUT** run 47016292486 (on push): success, with every Vitest shard, the slow tier, the producer checks, the
    headless gates and the browser gate shards green. The train tier was skipped (not a train slice).
  - **TT** run 47016324613 (dispatched): success, every job green.
- In-app results from TT's artifacts (`~/.cache/an-rec1-ci/47016324613`):
  - fast: 109/109 passed, all 20 `an-*` rows among them, including `an-time-completed-before`,
    `an-time-loop-record`, `an-same-monday-clock` and `an-mystery-bridge-papers-loop`.
  - fast-bundled: 109/109 passed.
  - playback-bot: 30/30 passed (6 AN).
  - Headroom (`check-batch-headroom.js --file=`): fast 224.3 s / 600 (37%); fast-bundled 192.3 s (32%);
    playback-bot 248.2 s (41%), all OK. No row changed status.

## 6. Next

- **AN-REC-2 (mpa-2):** the bridge dep `getLoopRecord`, `record` in `mysteryStateOf`, and the game submodule bump to
  ≥ ea17ddd. Build it against `55b3462744`.
- **AN-REC-3:** the noon-bell graph and preset with `mystery.present: true`, windows `until = to − 1`, `clock.start`
  `08:00` pinned by hand against `t.sat_eight`'s label, and `loop.mana` 4. The compiler then needs the game pin to
  carry noon-bell's export (the pinned 072fb17 has no `cases/miniatures/noon-bell/`), so it depends on AN-REC-2's bump.
- Cleanup: worktree `Archipelago-CC-wt-an-rec1` (branch `an-rec1`) for the next removal round once landed.
