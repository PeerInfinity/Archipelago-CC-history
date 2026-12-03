# AN-TIME-3: what led to each completion, first and latest loop (as-built)

Session `actionnodes-time3` (Opus), 2026-12-01, for planner `concept-library-content-planning-7`. Branch `an-time3`,
base `origin/main` `722dbe6322`. Main did not move during the slice, so there was no merge.

Commit: `62c3f8731c` (the code, the row, the pins and the docs).

**The maintainer's rulings:**
- 2026-12-01T16:39:16Z (via user-decisions-liaison-8): *"AN-TIME-3 (Recommended)"*.
- 2026-11-25 (the history ruling): *"…the next step up from that would be, for each completed action, store the actions
  that were performed in the loop where that action was first completed. Or optionally, also store the actions that were
  performed in the action was most recently completed."*
- The tag ruling: *"A 'loop N' / 'day N' tag"*. Entries are tagged, not grey.

**The planner's GO, with three rulings:**
1. Do NOT delete the v1 key after the v2 write. It stays read-only and declared as legacy, and v2 wins when both exist.
2. The card box must not break the Region Graph layout. Cap its height, scroll inside it, and check one long-prefix
   screenshot on the omsi town. Fall back to the panel only if the box cannot grow.
3. Mutation evidence: the row and the vitest pins each go red under a deliberate break (latest pointed into the wrong
   loop; a referenced log pruned).

## 1. The answer from mystery-planning-archipelago-2

Quoted in short: *"there's no collision on my side … My queue is empty … None of the files you listed are ones I touch
… Keep `runtime.loopNumber` and `isLoaded()` working with the same meaning … If you put clue content in `results`, use
item names … Remember to add the v2 prefix to actionNodes/index.js's declared storage keys."*

Whether the mystery PAGE would draw *"met in loop N, by: …"* belongs to the game repo (mystery-template-forms). Nothing
host-side is needed now; a later `mystery:state` field would be a bridge slice after this one.

What this slice did with it:
- `loopNumber` and `isLoaded()` are unchanged.
- Steps store node ids and location names only, with no clue text.
- Both prefixes are declared.

## 2. The record shape (`actionNodes/loopRecord.js`, pure)

| Part | Shape |
|---|---|
| A loop's log | `logs[<loop>] = {steps, total}`. An act step is `{node, start, end, check?, learned?}`; a wait step is `{wait, start, end}`. Clock units are the world's clock, or the pool spent in an untimed world. The log keeps its first `LOOP_LOG_CAP` = 100 steps, and `total` counts them all. |
| A node's record | `records[<node>] = {first: {loop, idx}, latest: {loop, idx}}`. `idx` is the node's FIRST completion in that loop, and the prefix is `steps[0..idx]` (§ 5 reading (a): the loop's whole prefix, waits included). |
| Past the cap | The reference keeps its own `step` inline. The prefix is the first 100 steps, then *"… k earlier steps not kept"*, then the completing step. |

- **Results are not stored.** They are static per node, so they are read from the graph at render. A step keeps only
  what varies: the check sent in it, and the flags it taught first.
- **`first`** is set once.
- **`latest`** moves on the node's first completion in each later loop. A second completion in the same loop does not
  move it.
- **Normalised.** There is one log per loop, shared by every reference into it. On save, `prune` drops every log that no
  reference names, except the current loop's.
- **What is recorded** is what HAPPENED, owned by the runtime: `perform` (Loop mode and `actNow`), Loop-mode `wait`
  entries (`onWaitCompleted`), and `actNow`'s built-in wait as its own step before the act. The Loops queue's plan is
  never recorded.
- **No fake loops.** A world load adds no step, so it adds no log. AN-TIME-2's `_progressed` rule still decides whether
  a reset numbers a new loop.
- **The full § 5 timeline is not built**: no `endedBy`, and no cap of 50 loops.

## 3. Storage and migration

- **The key** is `actionNodesHistory_v2_<graph>:<seed>:<slot>`, holding `{version: 2, loop, progressed, completed,
  records, logs}`. It is saved when a record moves, on a node's first completion ever, and on the loop's first step. So
  a reload in the middle of a loop keeps that loop's records.
- **v1** (`actionNodesHistory_v1_`):
  - It is read when no v2 entry exists. The set and the loop numbering survive, with no records; the view says
    *"steps not recorded"*.
  - It is never written and never deleted (ruling 1). When both keys exist, v2 wins.
  - Both prefixes are declared in `moduleInfo.storage`; v1 is labelled legacy and read-only.
  - The storage declaration pins are green.
- **The bound:** at most min(2 × nodes, loops played) logs of at most 100 steps each. Worst case, 2·N·100·~45 B is about
  180 KB for the omsi town (N = 20) and 90 KB or less for the 7–10-node worlds. A few loops' play costs a few KB.

## 4. The UI

- **The card.**
  - The *completed before · loop N ▸* tag (AN-TIME-2's blue italic tag, never grey) is now a `role="button"` div.
  - It is deliberately not a BUTTON: `an-node-card` pins *"no button on a limit-1 card"*. My first version used a BUTTON
    and turned that row red, so I changed it.
  - The tag's own mousedown and click listeners stop the event, so the Region Graph's card-body handlers never see it.
    The row pins that a tag click queues nothing.
  - The tag opens `.an-card__loop-record`: *first · loop N* and, when it is another loop, *latest · loop M*. Each section
    is an ordered list with clock times, each wait on its own line, and the completing step bold with ✓ when it sent its
    check.
  - The box's height is capped at `RECORD_BOX_MAX_PX` = 96 px, and it scrolls inside. The open set is kept per world in
    the provider.
- **The panel.** Each **Completed before** entry is a `<details>` showing the same view (`loopRecordView`), with a
  *latest loop M* tag. Its open state is kept across renders.
- **Ruling 2, measured on the omsi town** (20 nodes, the Region Graph at its fit zoom 0.458):
  - The setup was a seeded v2 save: *Smash Pots* had a 12-step first prefix and a 7-step latest one. The seed was needed
    because playing the preset headless left most cards as discovery placeholders (`???`), so no played node with a long
    prefix had a visible card.
  - The open box measured 41.6 px on screen against its 471 px of content, so it scrolls.
  - The card grew by the box and **overlapped no neighbouring card** (every other card's bounding box was checked).
  - So the box **stays on the card**; the panel-only fallback was not needed.

Screenshots (`actionnodes-time3-shots/`):
- `omsi-card-record-open.png`: the open card on the omsi town, with its neighbours.
- `omsi-region-graph.png`: the whole Region Graph panel.
- `phase-a-mock.png`: the phase-A mock (placeholder names) that the planner approved.

## 5. The rows and batches

**Fast headroom at main `722dbe6322`** (TT `46652881643`): fast 213.6 s of 600 s (36%), fast bundled 206.6 s (34%),
playback-bot 250.0 s (42%). That is under 58%, so the new row went in `fast`.

**New row: `an-time-loop-record`** (category ActionNodes, batch `fast`), on the harbour fixture with the Time/h pool.

Loop 1 (A = Walk the Harbour; B = Watch the Ferry Come In, whose click queues a wait to its window):
- B's first record is `[[walk,0,1],[wait,1,3],[quay,3,4]]`.
- **Pure == live:** the record's last clock equals `queueEndState`'s end clock for the queued route.

Loop 2 (B again):
- B's first record stays loop 1's.
- B's latest is `[[wait,0,3],[quay,3,4]]`, naming loop 2.
- A has no latest record.

The card:
- The tag reads *completed before · loop 1*.
- Closed, there is no box. A click on the tag queues nothing, and the card has no BUTTON besides *perform all*.
- The click opens the box, and its text equals `loopRecordView` (pure == live).
- Its times read the clock (*wait 10:00–12:00*), its height is ≤ 96 px, and no other card opened.
- The panel's `loopRecords[B]` equals the card's view.

Loop 3 (A again):
- The last save is made with loop 3 current, so loop 2's log survives only because B's latest names it.

A reload:
- The data is saved under the v2 prefix only.
- After the reload it is loop 4, and B's record (first and latest) is unchanged.

A v1 save:
- The seeded v1 payload loads: the set `[[walk,1],[quay,1]]` and loop 3.
- There are no records, and the view says *steps not recorded*.
- The v1 key is byte-unchanged.

**Changed, with the same status:**
- `an-time-completed-before`: its *"one saved key under the prefix"* now reads the v2 constant. Its code is unchanged.
- The mystery rows' history cleanup (`actionNodesMysteryTests.js`) now clears both prefixes.

**Vitest:** `actionNodes/loopRecord.test.js`, 10 pins:
- the pure record (first/latest, prune, the cap, parse);
- the runtime in the maintainer's scenario, Loop mode and `actNow`;
- reload with loop 3 current;
- the v1 load and the v1 key left untouched;
- card == panel == view;
- an untimed world showing the pool spent.

**Mutation evidence (ruling 3).** Each mutation was applied to `loopRecord.js`, run, and reverted; the file was
verified identical to the tested one.

| Mutation | Vitest (`loopRecord.test.js`) | In-app (`an-time-loop-record`) |
|---|---|---|
| **M1**, latest into the wrong loop: `rec.latest = { ...ref, loop: rec.first.loop }` | **5 failed / 5 passed** (10): first/latest moves; prune; B's first and latest; reload; card view | **FAILED**: *"Watch the Ferry Come In's latest record: loop 2's steps up to it (the wait, B)"*, *"… latest names loop 2"*, *"Walk the Harbour's latest names loop 3"* |
| **M2**, prune a referenced log: the line keeping `rec.latest.loop` removed | **2 failed / 8 passed**: the prune pin (`expected [ '1', '4' ] to deeply equal [ '1', '3', '4' ]`) and the reload pin (`expected [ '1', '3' ] to deeply equal [ '1', '2', '3' ]`) | **FAILED**: *"after the reload: B's record (first and latest) is the same"* |

A first M2 run went red only in the pure pin, because both the reload pin and the row saved while loop 2 was still
current. Both were strengthened to save in loop 3 before the reload, and the table is after that change.

**Local run on the box** (port 8130, worktree server): every enabled `an-*` row, **26/26 PASSED**. That includes the
five `an-mystery-*` rows and `an-node-card`, so no existing row changed status.

## 6. Gates (at `62c3f8731c`)

- `action-nodes-compile --check`: all 4 committed ActionNodes presets are byte-identical. `git diff origin/main --
  frontend/presets` is empty.
- engineMd5 is `8626ed2f79ca3dd501c2df8e0777e469` (42 files), the same as main. Closure ∩ diff = ∅.
- Gitlinks: 0.
- `ci-producer-checks`: 100 run, 0 red, 1 skipped.
- `check-sidecar-fields`: ALL PASS (0 issues).
- `generate-procgen-reference --check`: all 7 modules and 5 regions match.
- `check-procgen-docs`: ALL CHECKS PASSED.
- Bounded vitest (ruling 52), all green:
  - `actionNodes/`, `storagePanel/`, `procgenDocs/`, `mysteryArchipelago/`, `checkSidecarFields`: 36 files, 931 tests;
  - `tests/`: 7 files, 121 tests;
  - `procgenDocs/` after the last docs edit: 498 tests.
- No pytest was run, so there was no tree dirt.

## 7. CI at the tip `62c3f8731c`

All runs are at `62c3f8731cd0649189cdf7ce6473f387ef25392c`, and all succeeded.

| Check | Run | Result |
|---|---|---|
| ut | `46705699919` | success (2 legs skipped on a slice push, P6) |
| JSUT | `46705699756` | success. Suite **31426 passed / 0 failed** (1528 files); slow tier 469/469 (41 files). |
| TT | `46705845526` (dispatched; a branch push does not trigger it) | success, 11/11 jobs |
| repeat ×8 `an-time-loop-record` | `46705735090` | **Rate: 8/8 passed** |
| repeat ×8 `an-time-completed-before` | `46705740848` | **Rate: 8/8 passed** |
| Seedling survey (`route=both`, `shards=12`) | `46705746305` | success; check-frontier rc=0 |
| feature-checks | not run | no walk moved |

**Headroom** (`check-batch-headroom`) against main `722dbe6322` (TT `46652881643`):

| Batch | Main | Tip |
|---|---|---|
| fast | 213.6 s (36%) | 213.4 s (36%) |
| fast bundled | 206.6 s (34%) | 220.2 s (37%) |
| playback-bot | 250.0 s (42%) | 255.4 s (43%) |

No batch passes its warn fraction. In CI the new row ran 1.1 s (unbundled) and 1.3 s (bundled); `an-time-completed-before`
ran 0.5 s on both boots.

**The survey per step against main.** Main's survey is `46601769903` at `e2403ea6b4`, `route=both`, through 4.2.
- Full route: 39/39 SOLVED. Every row is equal on every non-timing field.
- Route-only: 29/29 SOLVED, also equal on every non-timing field.

So zero steps differ, not just the totals.

## 8. Not in this slice

- The full § 5 timeline: every loop, `endedBy`, and the cap of 50 loops.
- The mystery page's own drawing of the record. That is the game repo's; a `mystery:state` field would be a later
  bridge slice.
- Picking out the dependencies of a step (§ 5 reading (b)).
