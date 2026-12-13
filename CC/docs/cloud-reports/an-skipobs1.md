# AN-SKIPOBS-1 — an observation whose only sources are allowed skipped visits need not be placed (as-built)

Slice `an-skipobs1`, tip **510ece6bfb66b6c7e9ba57170cad4f52a854f5fa** (one commit on origin/main 56fea0c176), worktree
`~/CC/Archipelago-CC-wt-an-skipobs1`. Planner: concept-library-content-planning-14. Test-only: no game change, no
gitlink move, no player-facing string, no bot change.

Ruling: ⚖ the maintainer 2026-12-13 (489f1789-bf1f-4e07-bcf3-6a7dc35fb785), "Exempt it (Recommended)", completing
⚖ the maintainer 2026-12-09 (20abbdf8, "Allow it; fix the test").

## The defect

`an-mystery-count-at-ten-record` was red in train 393's TT (run 49132801259, playback-bot job 151139783052) on one
condition: `⛔ every observation the case declares is placed in 1..2 (15 of 16; not: o.found_office=null)`.
`o.found_office` rests only on the present entry `met:watch:<who>@5` (the watch visit begun at unit 5). A run that
wins in its last loop without the watch visit passes the skipped-visit verdict but failed the placed condition, which
came before the verdict and did not know about it.

## As built

- `frontend/modules/actionNodes/fixtures/mysteryFirstLoops.js`: `expectedFirstLoops` also returns
  `observationVisits` (Map obs id → per `from` entry, [visit ids] or null), resolved beside its own `sourceLoop` over
  the same `factById`/`visitIds`/`refStory`/`givenAt`, with no second parser. A present entry resolves to its
  `present.visit`; a fact to its visit file; `{any}`/`{doubted}`/`{reasoned}` to every part's visits; the story and
  `{solved}` to null. It is a separate map, so every existing `observations` pin is unchanged.
- `frontend/modules/actionNodes/fixtures/skippedVisits.js`: pure `exemptObservations({observations,
  observationVisits, notMade, ok})`.
- `frontend/modules/tests/testCases/actionNodesMysteryTests.js` `typedRecordByPage`: the AN-REC-6 pin, the brackets
  log and the skipped-visit verdict moved up unchanged, ahead of the placed condition. The placed condition takes its
  exemptions from both and names them: `(P of D placed; exempt, only from skipped visits: …)`. With no exemption its
  text and verdict are byte-identical to before. "Every question solved was asked first" now follows it.

### The rule is TIGHTER than the ruling's wording (planner-accepted)

Exempt only when **all** of these hold: the verdict is ok; every source rests on visits not made; and **the derived
loop is null**. The reason is that a fact in a not-made visit's FILE is still placed, by its paper: `visitOf` gives a
byPaper visit the bracket 1..paperLoop. So only a present entry (`met:…`) of a not-made visit reads null. Without the
null clause, an unplaced `o.lighting_operator_takes` (a watch-file fact) would be excused too.

Observations an allowed skip can exempt in the four typed cases: Noon Bell `o.found` (skip `row`), Closing Film
`o.found` (skip `watch`), Count at Ten `o.found_office` (skip `watch`), Last Tide none (no present entries).

## Evidence (all at the exact tip 510ece6bfb)

- Vitest, bounded (`frontend/modules/actionNodes/`): 35 files / 706 passed; noPersonNamesInOurData 6/6.
  `node --check` on the testCases file: OK.
- Mutants on `skippedVisits.js` (md5 7790eea3… restored byte-identical after each, re-read):
  (a) verdict-not-ok exempted → RED 1; (b) `every`→`some` over sources → RED 1; (c) exemption dropped → RED 2 (the
  Count at Ten-shaped fixture: watch skipped, its paper held L1, won in L2, the last loop); (d) the loop-null clause
  dropped → RED 2 (`o.lighting_operator_takes` excused).
- CI: unittests 49136709965 success. JSUT 49136710023 success, suite `1742/34952 (34946 passed | 6 skipped | 0
  failed)`, slow battery 60/544. Per-file delta vs main 56fea0c176 (run 49081705081, shards 1–3): 1742 files on
  both sides, and the only lines that differ are `mysteryFirstLoops.test.js` 20→22 and `skippedVisits.test.js` 5→11.
- TT 49136718846 (dispatched) success. Its playback-bot job was re-run three times (planner's option C; the manual
  workflow refuses `playback-bot`, an on-push batch). All four attempts are on headSha 510ece6bfb, and all four
  `*-record` rows PASSED in each:

  | attempt | job | noon-bell | closing-film | last-tide | count-at-ten | headroom |
  |---|---|---|---|---|---|---|
  | 1 | 151153262320 | 3.9s | 3.9s | 5.5s | 1.6s | 205.6/600 s |
  | 2 | 151162746671 | 3.7s | 3.9s | 4.5s | 1.8s | 197.7/600 s |
  | 3 | 151166293294 | 3.7s | 3.9s | 4.3s | 1.9s | 200.7/600 s |
  | 4 | 151173353616 | 3.7s | 4.3s | 5.6s | 1.5s | 217.6/600 s |

  Count at Ten's paths: attempts 1 and 4 played 3 loops, won L3 with `found` not made (verdict ok), 16 of 16
  placed; attempts 2 and 3 played 4 loops, every visit made, 16 of 16. ⚠ **No attempt took the red path** (watch
  skipped, won in L2), so the exemption never fired in a browser run. Its proof is the unit fixture and mutant (c).
- Noon Bell condition order, attempt 1 (the before/after evidence): `… page's observations are the case's, by id ·
  ⛔ at the end: first loops = record's · every visit the run made … (every visit was made) · ⛔ every observation …
  placed in 1..5 (18 of 18) · every question the page solved was asked first · …`. Before the slice, the placed and
  asked-first conditions came before the pin and the verdict. No condition was added or removed.
- Repeat ×8 (test-substrates-repeat.yml, JOB log): noon-bell 49136728898 **8/8**, closing-film 49136731386 **8/8**,
  last-tide 49136733678 **8/8**, count-at-ten 49136736087 **8/8**. js-41's main repeat was also 8/8: solo repeats do
  not reproduce the red.
- merge-tree `--write-tree --name-only`, tip vs origin/main 56fea0c176 → ac1cde4b9f, vs js-41's last trial
  59a4e5a25f (396 r8) → 163f04bf1d, vs 393 9728b93848 → d2dc4e5a53: all clean, exit 0.
- Engine closure: 43 files, engineMd5 9129df7fe5819b5a1bba7aad06e96db4; ∩ the slice's files = ∅.

## UNCONFIRMED: why the batch order changes the bot's path

The red appears only in the playback-bot BATCH. From reading the code (not proven): the bot's loop plan goes through
`withPageGlue` (actionNodes/actionNodesLibrary.js), so it depends on which page answers (`questionSolved` →
`Solved:` items, and `asking`) have reached the host when each loop is planned. Those answers come asynchronously
from the game iframe. Count at Ten's `found` needs only the watch PAPER, an AP item that can come from another check.
So if q.who's solve lands before the L2 plan, the bot goes straight to `found` and wins in L2 without the watch
visit. The rows before it in the batch (Last Tide shares the visit ids watch/watch_warned/found) shift that timing.
The paths seen at this tip (3 or 4 loops) show the plan varies run to run. No fix was attempted.

## Next

Landing needs its own SHA-bound OK from the maintainer, bound to 510ece6bfb; the slot is after js-41's 396.
