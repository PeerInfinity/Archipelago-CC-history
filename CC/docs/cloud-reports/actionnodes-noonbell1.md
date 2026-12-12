# AN-NOONBELL-1 — the mystery rows read only their own story's states (as built)

Slice of `concept-library-content-planning-11`. The maintainer's ruling (2026-12-07, via user-decisions-liaison-10, uuid
9d9e676b-1611-4871-ac0b-ab70d2628c9a): **"Fix it (Recommended)"**. This is a test-only fix for the Noon Bell record row's
timing leak, so that D3 (`tile-d3-exit-pocket`, `4a674d3148`) can land unchanged.

- Branch `an-noonbell1` on the fork. Tip **`21cf1b1d57`** (base origin/main `03813d65f1`). One commit, 3 files, +69 −16.
- ⚠ **Throwaway branch to clean up:** `scratch/noonbell1-d3` (fork) at `debaaded21` = origin/main `03813d65f1` + this tip +
  D3 `4a674d3148`. It exists only for the proof below; it is not for landing.
- Next: D3 lands unchanged at `4a674d3148` after this.

## The defect

Train 323 (`js-land/train-2026-12-07-323`, run 47889772909) went red twice: the playback-bot job failed in attempt 1
(job 146877519171) and in attempt 2 (job 146919313560), each time with:

```
[PROGRESS 24/36] an-mystery-poll-by-page PASSED 2.9s
[PROGRESS 25/36] an-mystery-noon-bell-record FAILED 18.7s
    condition: ⛔ after loop 1: the page's first loop of each of 10 visits and 18 observations is the one derived from
    the record: visit yard: want 1..3 (yard not made; its paper first held L3), page null; observation o.cobweb: want
    1..3 (f.cobweb in yard, not made; its paper first held L3), page null; observation o.copper: want 1..3
    (f.box_copper in yard, not made; its paper first held L3), page null
```

The mechanism, located in the code at `03813d65f1`:
- `botPlaysFixture` subscribes to `mystery:state` (`subscribeMystery`) BEFORE `openOnSameMonday` reframes the page. Its
  gate was `seen.requests.length > 0 && seen.states.length > 0`, which a state of any story satisfies.
- `pinFirstLoops` → `paperLoopsOf(seen.states, visitIds)` (`fixtures/mysteryFirstLoops.js`) took the first state whose
  papers held an id, without checking which story the state belonged to.
- The page DOES drop another story's state: mystery-clue-game `ui/bridge.js:49`,
  `eventName === 'mystery:state' && (eventData?.story == null || eventData.story === story)`. So the page's `null` was
  right and the row's expectation was wrong. Before the Poll and The Noon Bell both have a visit `yard` (AN-REGIONS-1).

## What was built

| Where | What |
|---|---|
| `actionNodes/fixtures/mysteryFirstLoops.js` | `paperLoopsOf(states, visitIds, {story} = {})`: with `story`, a state whose story is set and differs is skipped (bridge.js's rule; a state with no story is kept). Exported `foreignStates(states, story)`. Called without `story`, it behaves exactly as before. |
| `tests/testCases/actionNodesMysteryTests.js` | `askedAbout(seen, story)`: some request is of `story` AND the last state is not foreign. It replaces the bare gate at all THREE sites: `papersAndLoop`, `goalByPage` and `botPlaysFixture` (which serves the question-by-page, solve-failed, poll-by-page, noon-bell and closing-film rows). `papersAndLoop` asserts story and version on `last(seen.requests)`, not `[0]`, because the first request may come from the old page. `pinFirstLoops` takes `story` and writes a NON-failing log line naming each dropped state: `<label>: N state(s) of another story dropped (the page drops them too): …`. |
| `actionNodes/mysteryFirstLoops.test.js` | The row "a state of another story does not move a paper loop": a foreign `{story:'x', loop:3, papers:['yard']}` leaves only `{booth: 1}`; a storyless state is kept; a call without `story` is unchanged; through `expectedFirstLoops`, a foreign `foyer` paper leaves `foyer` null. |

Why (a), filtering by story, rather than (b), subscribing after the reframe: the foreign state comes from inside the
new row's own reframe window (see the open observation below). `openOnSameMonday`'s `framed` reads only
`panel.wantedUrl`, so subscribing later would narrow the window without closing it. It would also risk missing the new
page's first `requestState`, which would turn the gate into a hang. Option (a) applies the page's own rule, so the
expectation mirrors the code under test.

Exposure grep (`grep -arn "botPlaysFixture\|paperLoopsOf" frontend/modules/`): botPlaysFixture is called at :479, :511,
:527 and :715 (typedRecordByPage → noon-bell AND closing-film). `paperLoopsOf` is called only in `pinFirstLoops` and in
its unit test. Closing-film had the identical exposure, and this fix covers it.

## Proof

**Gates (worktree):**
- Engine closure: `engineMd5 8626ed2f79ca3dd501c2df8e0777e469 (42 files …)`; closure ∩ diff = ∅.
- `npx vitest run frontend/modules/actionNodes/`: 27 files, 491 tests passed.
- `node --check actionNodesMysteryTests.js`: OK.

**Mutant** (the `isForeign` skip commented out):
```
× a state of another story does not move a paper loop (the page drops it too)
+   "yard": 3,
Tests  1 failed | 11 passed (12)
```
Restored: 12 passed.

**CI at the tip `21cf1b1d57`:**
- `unittests` 47912309502: success.
- JSUT 47912309532: success; Vitest shards 1–3 and slow all succeed. The train tier is skipped on a slice push, and this
  slice touches no solverBot, generator or tileStep code.
- TT (dispatched) 47912351158: success, every job. The playback-bot job shows `[PROGRESS 24/35] an-mystery-poll-by-page
  PASSED 2.9s`, `[PROGRESS 25/35] an-mystery-noon-bell-record PASSED 3.7s` and `[PROGRESS 26/35]
  an-mystery-closing-film-record PASSED 3.9s`. In the fast batch, `an-mystery-bridge-papers-loop` (papersAndLoop) PASSED
  on both boots.
- HEADROOM OK for every batch: playback-bot 167.0 s of 600 s (28%), seedling-js 61%, seedling-wasm 40%,
  seedling-js-solver 32%, apworld 28%, fast 28% (bundled 28%), incremental 19% (bundled 19%).
- Per-file JSUT delta against base 47775013055 (train 322, the same SHA `03813d65f1`; main's push run was "already
  green"): there are 1692 files common to both runs. The only change is `actionNodes/mysteryFirstLoops.test.js` going
  from 11 to 12 tests. The 59 files that appear only in the base are all train-tier. No file fails.

**The failing combination: scratch `scratch/noonbell1-d3` at `debaaded21`, test-templates dispatched twice:**

| run (playback-bot job) | poll-by-page | noon-bell-record | foreign states dropped by the pin |
|---|---|---|---|
| 47912356659 (146957192615) | `[PROGRESS 24/36] … PASSED 4.0s` | `[PROGRESS 25/36] … PASSED 4.0s` | none logged |
| 47912361527 (146959165272) | `[PROGRESS 24/36] … PASSED 2.8s` | `[PROGRESS 25/36] … PASSED 3.7s` | `after loop 1: 3 state(s) of another story dropped (the page drops them too): before-the-poll L3 papers [coach,inn,lamplighter,marsh,pressroom,yard]; before-the-poll Lundefined papers []; before-the-poll L1 papers []` (and the same line `at the end`) |

Run 47912361527 received exactly the input that turned train 323 red (Before the Poll, L3, holding `yard`), dropped it
and passed. The fix took effect; the run did not pass merely because the timing happened to miss it. Both runs: HEADROOM
OK (31%, 26%). Without the fix, D3 failed with the same row order: train 323 attempt 1 `[PROGRESS 24/36] … poll-by-page
PASSED 3.9s` / `[PROGRESS 25/36] … noon-bell-record FAILED 18.7s`, and attempt 2 as quoted above.

## OPEN observation (harness ordering, not a panel defect; planner's ruling)

The job logs show that after noon-bell's row starts, the OLD case is framed again. Train 323 attempt 2, right after
`[PROGRESS 24/36] an-mystery-poll-by-page PASSED`:

```
"GET /frontend/presets/action_nodes_noon_bell/AP_1/AP_1_rules.json HTTP/1.1" 200 -
"GET /frontend/modules/mystery-clue-game/cases/miniatures/before-the-poll/world/case.json HTTP/1.1" 304 -
"GET /frontend/modules/mystery-clue-game/cases/miniatures/before-the-poll/story.txt HTTP/1.1" 304 -
"GET /frontend/modules/mystery-clue-game/cases/miniatures/before-the-poll/files/yard.txt HTTP/1.1" 304 -
…
"GET /frontend/modules/mystery-clue-game/index.html?case=cases/miniatures/noon-bell&iframeId=mystery&… HTTP/1.1" 200 -
```

Between poll-by-page's end and the noon-bell page's GET, the logs hold 23 Before the Poll requests in train 323's
attempt 2, 22 in the tip TT, and 12 and 22 in the two scratch runs. `botPlaysFixture` destroys the panel, and then
`openOnSameMonday` sets the page URL and enables the module BEFORE it loads the new rules. So the re-created panel first
frames the case of the world that is still loaded (Before the Poll). That page asks `requestState(before-the-poll)`, and
the host, still holding that world, answers with loop 3 and `yard`. ⚖ Planner (content-11): a freshly opened panel that
frames the loaded world is correct, so this is harness ordering. It is not fixed here; the story filter makes the rows
immune to it.

## Brief corrections

- § Packet proof 2: `test-substrates-manual.yml` refuses an on-push batch by name (playback-bot is on push; only manual
  batches are accepted, or any batch with `-f bundled=true`). `test-templates.yml` runs on push for `main` only. The
  route is `gh workflow run test-templates.yml --ref <branch>`, whose playback-bot job runs on dispatch.
- § The defect: "the OLD page's last state can land" undersold the mechanism. The new row itself re-frames the old case
  (the open observation above), so the foreign state is not only a message still in flight.
- The scratch push also triggered JSUT and unittests on the scratch branch (runs 47912354289 and 47912354283); I
  cancelled both as not needed.
