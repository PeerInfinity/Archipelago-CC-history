# AN-COUNTTEN-1: Count at Ten hosted as a typed ActionNodes world (as built)

Slice of `concept-library-content-planning-12`. The maintainer's rulings:
- **"Host Count at Ten (Recommended)"** (d933264a, 2026-12-07, after AN-REGIONS-2).
- **"Yes, use them (Recommended)"** (the names) and **"Yes, numbered (Recommended)"** (shared labels), both b9b26262,
  2026-12-08.
- **"OK in CI logs (Recommended)"** (e1b73a4d, 2026-12-08T20:22:44Z): observation ids may print in CI logs.

- **The maintainer, "Allow it; fix the test (Recommended)"** (20abbdf8, 2026-12-09T05:56:22Z): the case stays as generated at
  seed 1. The record row checks the visits the run made, and accepts a visit skipped because the case was already won.
- Branch `an-countten1` on the fork, tip **`d805c2bcf2`** (`d805c2bcf2a6cec785c3de0de45f97274de642bf`). Three commits:
  - the build `aaed6b4bc7` on origin/main `c862a05fb7` (train 339);
  - the one merge of origin/main **`7daaf8ce9e`** (train 346, AN-GOALMANA-1), `0dbd0fb931`;
  - the row fix `d805c2bcf2`.
- vs origin/main: 14 files, +2979 −14. Gitlinks 0. The mystery gitlink stays `9150ebee22`.

## What was built

| Where | What |
|---|---|
| `actionNodes/graphs/count-at-ten.json` | Typed from the export `cases/miniatures/count-at-ten/visits.json`, version `1ea54b9b3020` at game `9150ebe`. The start `six` is named by `clock[0]` "Friday, six o'clock" (`t.fri_six`); `clock {start 18:00 (read by hand), minutesPerUnit 30}` (unit "half hour"); `pool {Time, unit h}`; `loop.mana 8` = day; `mystery.present: true`; no regions (the export has no `travel`). 10 check nodes, time = cost 1, `limit 1`. |
| `presets/action_nodes_count_at_ten/AP_1/` | Seed 1, filled on attempt 1 (`--fill-attempts 1` gives the same bytes), Victory in the sphere log at sphere 2.1; 0.57 s wall / 0.84 s CPU; search 2048 item combinations, at most 59 states each. Pool: 10 papers + 2 × *A loose note*. Registered in `preset_files.json` ("Action Nodes Count at Ten"). |
| `actionNodes/actionCountAtTen.test.js` (33 tests) | `describeTypedWorld` (graph = export field by field, compile byte-identical, the others untyped, a two-loop record with first loop `ask_bell`, `hattie`); the two numbered groups as ruled; the names pin (below). |
| `actionNodes/fixtures/units-before.strings.json` | Count at Ten enrolled: 172 texts from the same collector at this tree (no printer code changed). The other 7 worlds' bytes are untouched. `actionUnits.test.js`: comment only. |
| `tests/testCases/actionNodesMysteryTests.js` + substrates config | Row **`an-mystery-count-at-ten-record`** (Playback Bot), `typedRecordByPage` over the new preset (no `asThePicker`: no regions to read). |
| `actionNodes/fixtures/skippedVisits.js` + `skippedVisits.test.js` (5 tests) | The shared `typedRecordByPage` check "a full run made every visit" became "every visit the run made is the record's, and a visit not made waits on the win" (the maintainer 20abbdf8, below). |
| Docs | `action-nodes.md` (Count at Ten bullet, the row sentence, the typed-world list), `mystery.md` (the record list); the README index and `docsIndex.js` regenerated. |

### The graph's numbers, and where each was read (all from `visits.json` unless said)

- **Windows**, as `{from, until = to − 1}`: count_seven 2–2 (`{2,3}`), ask_bell 0–2 (`{0,3}`), count_again 4–4 (`{4,5}`),
  watch_safe / watch_warned / watch 5–5 (`{5,6}`), found / found_locked / ruth_no 6–7 (`{6,8}`), hattie 0–1 (`{0,2}`).
- **after** (`visitLinksOf`; each effect has ONE causer):
  - count_again `[[count_seven]]` (its own `after`);
  - watch_safe `[[count_again]]` (locked ← count_again);
  - watch_warned `[[ask_bell]]` (warned ← ask_bell);
  - found `[[count_seven, hattie, watch]]` (watch × counted{count_seven} × key{hattie});
  - found_locked `[[count_seven, watch]]`;
  - every other visit `[[six]]`.
- **shuts:** ask_bell → [watch], count_again → [watch].
- **requires.stats** (`needs.read`): count_again {count_seven}; found, found_locked and ruth_no {watch}; hattie
  {found_locked}. No `needs.solved`.
- **Questions** (structure.json `asks`): q.when "When did the notes go?", q.who "Who took the notes?", q.where "Where are
  the notes now?", the goal, which requires q.who.
- **The compiled box** (`action_nodes.mystery.box`, learnt):
  - hattie's window is told in `paper-found_locked`;
  - found's `after` is told in `paper-found_locked`, and found_locked's in `paper-ruth_no`;
  - watch_safe and watch_warned have `after: false` (never said);
  - every other window is `null` (told in the main story).
- **Numbered groups**, in file order (the maintainer's ruling):
  - "Watch the box office at the interval, from behind the coat rail": (1) watch_safe, (2) watch_warned, (3) watch.
  - "Bring Ruth Adeyemi to the lighting box": (1) found, (2) found_locked, (3) ruth_no.
- No entity is copied, and no effect label appears anywhere.

### The names pin (no not-OK'd name written in code)

The names are read from the case.
- **The shown set:** what was put to the maintainer, meaning the visit labels, the paper titles, the questions' `asks` and
  `clock[0]`.
- **The unshown set:** every person entity and every two-word `others` answer that the shown set does not carry. That is
  3 names. The 3 people shown are the OK'd ones.

Each unshown name and its surname, and each of the 4 effect labels, must be absent (case-insensitive) from these files:
the graph, the preset, `action-nodes.md`, `mystery.md`, `pipeline-presets.md`, the row file and the substrates config.

## Rosters (base `c862a05fb7` → tip)

| Enumerator | Before → after |
|---|---|
| `preset_files.json` entries | 142 → 143 |
| ActionNodes presets (`committedActionPresets`, compile `--check`) | 7 → 8 |
| Substrates rows / enabled / Playback Bot enabled | 537 → 538 / 535 → 536 / 23 → 24 |
| `units-before.strings.json` worlds | 7 → 8 |
| `check-sidecar-fields` (preset `git add -N`) | 2530 → 2542 entries, ALL PASS; warnings 50 → 51 (the new preset's, as Last Tide's). No new declaration needed. |

## Gates (local, in the worktree)

- `action-nodes-compile --check`: all 8 committed AN presets byte-identical.
- `ci-producer-checks --jobs=4`: 100 run · 0 red · 1 skipped · 0 known-red (330 s wall, 1469 s CPU).
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files; closure ∩ diff = ∅. Gitlinks 0.
- `generate-procgen-reference --check`: ALL 7 MODULES AND 5 REGIONS MATCH (after regenerating the index word counts).
  `check-procgen-docs` drives Chromium, so it is left to CI.
- Bounded vitest:
  - actionNodes/ + mysteryArchipelago/ (mysteryPin included) + procgenDocs/: 45 files / 1174 passed;
  - the actionNodes slow tier: 3 files / 26 passed.
- Derived-roster sweep at the tip, 474 files (the preset-naming tests, `scripts/**/*.test.js`, `sidecarFieldsRegistry`,
  actionNodes): 32 red files, none in ActionNodes.
  - 24 are `ENOENT flashPanel/wasm/builds.json`: the worktree was made without `--with-wasm` (the known trap).
  - 8 are `STACK_TRACE_ERROR` or hook timeouts under parallel load. All 8 passed when re-run serially (145/145).
  - The base side comes from CI (the planner's call).
- **Mutation reds** (each applied, run, restored; the tree's bytes were checked restored):

  | Mutation | Red |
  |---|---|
  | M1 count_seven `until` 3 | the count_seven field row + compile byte-identical |
  | M2 found loses the key causer | found field row + compile |
  | M3 ask_bell without `shuts` | ask_bell field row + compile |
  | M4 watch_safe ↔ watch_warned names | both field rows + the numbered-group row + compile |
  | M5 ruth_no numbered (4) | ruth_no field row + the numbered-group row + compile |
  | M6 `clock.start` 18:30 | the hand-reading row + compile |
  | M7 one preset byte | compile byte-identical |
  | M8 a not-OK'd full name (read from the export) in mystery.md | that doc's names row |
  | M9 a not-OK'd surname in the graph | the graph's names row + compile |
  | M10 an effect label in the substrates config | the config's names row |
  | M11 a count-at-ten units string | `actionUnits` count-at-ten row |

- **Names grep**, over the committed diff vs origin/main plus the commit message (case-insensitive):
  - the 3 not-OK'd full names (as the brief lists them), each surname, and the one first name grepped alone: 0 each;
  - the 4 effect labels 0;
  - the shots script and log 0.

## Browser (one local session under the box lock, :8150, planner GO)

- **Spoiler test** PASSED (`test_spoiler_full_run` 2.6 s), sourceName
  `./presets/action_nodes_count_at_ten/AP_1/AP_1_rules.json` (urlOverride). The one 404 was `AP_1_sphere_log.jsonl`:
  an AN preset embeds its sphere log, as Last Tide does.
- **Shots** (`actionnodes-countten1-shots/`: `shots.mjs`, `shots-run.log`, `1-page-after-the-loops.png`,
  `1b-loop-tabs-close.png`): the bot reported "finished — 4 loops", with 0 page errors. Record:
  - L1 [ask_bell@0 count_seven@2 watch_warned@5 ruth_no@6]
  - L2 [count_seven@2 watch@5 found_locked@6]
  - L3 [hattie@0 count_seven@2 count_again@4 watch_safe@5]
  - L4 [hattie@0 count_seven@2 watch@5 found@6]

  All 10 visits were made. Observations placed: 16 of 16 (by loop 1:6, 2:5, 3:4, 4:1). Tabs kept and drawn: [1,2,3,4].
  Inside the page every text is invisible except the loop tabs and the "seen · loop N" marks. The log prints observation
  COUNTS, not ids.
- The new row ×3 and the existing mystery rows ran in CI (planner's routing), below.

## CI

Ordered as it happened.

### 1. The build, `aaed6b4bc7` — STOPPED on Victory's mana

- ut 48153208185 success; JSUT push 48153208074 success; train_only 48153225735 success.
- TT 48153220090 **failure**. Its one red job was playback-bot (147785842025), and its one red row was
  `an-mystery-count-at-ten-record`.
- ×8 48153231252 **`Rate: 0/8 passed`**. Each run failed on `⛔ the loop's starting mana stayed 8 at every act ([8,8,8,8]
  [8,8,8] [8,8,8] [8,18,18,18])`.
- Cause: the goal's paper sits on a question slot (q.who), so Victory arrives mid-run, and Victory had no boost row
  (default 10).
- The planner ruled (a): a separate slice, **AN-GOALMANA-1**. The maintainer then ruled that the runtime gives the goal item
  0 mana, with no preset change. It landed in train 346 (`7daaf8ce9e`).

### 2. The merge, `0dbd0fb931` — STOPPED on a skipped visit

- One merge of origin/main `7daaf8ce9e`. The two generated-index conflicts (procgen `README.md`, `docsIndex.js`) were
  resolved by re-running `generate-procgen-reference`, not by hand. `action-nodes-compile --check`: all 8 byte-identical,
  so Count at Ten did not move. Closure `8626ed2f…` (42) unchanged.
- ut 48238496499 success; TT 48238512739 success. JSUT push 48238496625 was cancelled, superseded by the next push.
- ×8 48238519311 **`Rate: 1/8 passed`**. 7 runs failed only `a full run made every visit, so every first loop is the
  record's (by paper only: found)`.
  - Red record: L1[ask_bell count_seven watch_warned ruth_no] L2[count_seven count_again watch_safe]
    L3[count_seven watch found_locked]. The run is won in L3 and `found` is never visited.
  - The green run adds L4[hattie count_seven watch found].
- Cause: seed 1 puts the goal's only paper, "The lighting box, unlocked", on the question slot "Who took the notes?".
  The goal can be won without the found visit, and whether the bot plays L4 first is timing.
- Static measure for the planner, over the 8 presets: which put a goal paper on a question slot?
  - `noon_bell` and `closing_film` also do. Each also needs a second paper, which sits on a visit.
  - Count at Ten is the only one whose goal needs no visit's paper.
  - Seeds 1–8 of count-at-ten: only seeds 2 and 7 put the paper on found itself.
- The maintainer ruled **"Allow it; fix the test"** (20abbdf8).

### 3. The row fix, `d805c2bcf2` — green

- The check now calls `skippedVisitsVerdict({ notMade: byPaper, wonLoop: watch.solvedIn.get(mystery.goal), lastLoop:
  rt.loopNumber })`.
  - A visit not made is allowed only when the run's own won-at loop is the last loop played. The won-at loop is the
    host's loop at the goal question's `questionSolved`.
  - It is refused when the case is never won, or when the run plays on past the win.
  - The record must still hold every visit made, in order: that is the unchanged `assertEqual` against the bus loops.
- Pin `skippedVisits.test.js`. Mutations, 4 of 4 red: an unwon skip allowed; play past the win allowed; the row's
  `wonLoop := rt.loopNumber`; the row ignores the verdict.
- No preset, graph, string or compiler change. Names grep (diff vs origin/main plus messages): all 0. compile `--check`
  8/8. Closure unchanged. `node --check` OK. Bounded vitest (actionNodes + procgenDocs + tests): 48 files / 1238.
- CI at `d805c2bcf2`:
  - ut 48240726455 **success**.
  - JSUT push 48240726543 **success**: suite 1671/33773, 0 failed; slow 52/497.
  - TT 48240708817 **success**. Every HEADROOM line is OK; playback-bot 181.3 s of 600 s (30%).
  - train_only 48240710933 **success** (3 train shards). At `0dbd0fb931`, train_only 48238515883 was also a success.
  - ×8 48240712043 **`Rate: 8/8 passed`**.
- ⚠ **In all 8 green runs the bot played L4 and made every visit.** The condition read `(every visit was made)` in each,
  so the allowed-skip branch was never exercised in CI. It is held by the vitest pin only. The 1/8 → 8/8 is the race
  landing the other way on this run, not the new branch at work.
- The typed rows, TT base `0dbd0fb931` → tip: an-mystery-noon-bell-record, -closing-film-record, -last-tide-record and
  -count-at-ten-record are PASSED → PASSED. So are the other an-mystery-* and mystery-* rows, in both the playback-bot
  batch and the fast batch (incl. bundled).
- Per-file JSUT delta, non-train, vs the train-346 run 48227745895 at `7daaf8ce9e`: 1721 files / 34223 → 1723 / 34270
  (+2 files, +47 tests).
  - New: `actionCountAtTen.test.js` 33, `skippedVisits.test.js` 5.
  - Enrolled (an 8th preset or world):
    - `actionEventMana` 33→37;
    - `actionGraphCompiler` 37→39;
    - `actionMysteryLink` 28→29;
    - `actionMysteryRecord` 23→24;
    - `actionUnits` 18→19.
  - No other file moved.

## Brief corrections

- § Docs: `pipeline-presets.md` lists no ActionNodes preset (Last Tide isn't there either), so it is untouched; the
  names pin still reads it.
- § mpa-4's measures: all re-measured as stated (unit, day 8, travel none, span loop, box learnt, hattie `told_in`
  found_locked, the `after_told_in`s, one causer per effect, found needs caused [counted, key], ask_bell and count_again
  both shut watch).
- The first `firstLoop` I tried (`ask_bell`, `count_seven`) was not "order alone": the runtime auto-waits into
  count_seven's window (it opens at 2), so the pin's expected `at` 1 was 2. `ask_bell`, `hattie` (both open at 0) is
  used instead.
- One observation id carries a not-OK'd first name and prints in the typed rows' log lines (CI logs). It was ruled OK in
  CI logs (e1b73a4d); the row's logging is unchanged.

## Next

Count at Ten hosted. The next hosting slice (e.g. four-oclock-alarm) reuses `describeTypedWorld`, and also this file's
names pin: read the shown set from the case, and write no not-OK'd name.
- Before hosting a case, check whether the goal can be won with no visit's paper, using the static measure in § CI 2.
  The row now allows it, but the allowed-skip branch has not yet been seen live in CI.
