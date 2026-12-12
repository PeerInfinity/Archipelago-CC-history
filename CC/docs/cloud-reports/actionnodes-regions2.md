# AN-REGIONS-2 — The Last Tide hosted as the first ActionNodes world with regions (as built)

Slice of `concept-library-content-planning-11` (then `-12`). The maintainer's rulings (2026-12-07): **"Also host Last Tide"**,
**"Two steps (Recommended)"**, **"Yes, use them (Recommended)"** (the names, a8ebc313), **"Separate, numbered
(Recommended)"** (shared labels, a0630cd5), **"Real time: h and min"** (the unit, 4d02a1be — built by AN-UNITS-1, train 327).

- Branch `an-regions2` on the fork, tip **`5c369b6dca`**. Base origin/main `03813d65f1` (train 322), merged ONCE with
  origin/main `c249769e6d` (train 327, AN-UNITS-1) on the planner's word.
- Commits: `220a73d650` the slice · `1ee1ff445f` the merge (conflicts only in the generated `docsIndex.js` and the
  README's generated index region: resolved by regenerating) · `5c369b6dca` the unit + the units-pin enrolment.
- 23 files vs origin/main. Gitlinks 0. The mystery gitlink stays `9150ebe`.
- mpa-4's Phase B review: OK at `5c369b6dca` (no gitlink, 0 name hits, every string traced to the export, the numbering
  as a0630cd5).

## What was built

| Where | What |
|---|---|
| `actionNodes/graphs/last-tide.json` | Typed from the export (`cases/miniatures/last-tide`, version `79df7aec6488` at game `9150ebe`): 9 visits + the start `noon` ("Thursday, noon"); `clock {start 12:00, minutesPerUnit 30}`, `pool {Time, unit h}`, `loop.mana 12`; the papers as `Read: <title>` stats and boons; `regions` + `travel` from `caseTravelOf` (the quay = start, the upper town, the boatyard; cost 1, quay–boatyard 2, upper town–boatyard 3); node `region`; `after`/`shuts` from `visitLinksOf`. A label used more than once is numbered " (n)" in the case's file order (watch_warned/watch, chairman/chairman_no, yard_warned/found/yard_no); a label used once stands. No entities copied. |
| `presets/action_nodes_last_tide/AP_1/` | Seed 1, filled on attempt 1, Victory at sphere 2.1. Registered in `preset_files.json` ("Action Nodes The Last Tide"). |
| `actionNodes/fixtures/travelUnits.js` | The game's travel rule restated apart from the model (a pair's cost, else the default, 0 in place). |
| `actionNodes/fixtures/typedWorldPins.js` | The shared typed-world pins: the unit in minutes (`UNIT_MINUTES`), names exact (numbered rule), regions/travel = the export's (`checkCaseTravel`), each act's start with the way to its region paid first, a non-vacuous "some act paid a way". |
| `actionNodes/actionLastTide.test.js` | The hand reading (first time `t.noon` 12:00) and a first loop that pays a way (`keybook`, `ask_nadia`). 21 tests. |
| `tests/testCases/actionNodesMysteryTests.js` | Row **`an-mystery-last-tide-record`** (Playback Bot): the record holds every loop, every observation placed, travel in each act's `at`, and `regionsOnThePage`: the card's travel line (`travelCardText(unitAmountOf(block, …))`), Resources' "You are at …" (`whereYouAreText`), one always-boxed Region Graph box per region with exactly its members. |
| Pins re-scoped (mutation reds quoted in the session) | `actionGraphCompiler.test.js` (recipe passes caseLinks + caseTravel), `actionEffects.test.js` (links exactly when the export has effects), `actionKnownHours.test.js` (box exactly when the export has one), `actionMysteryRecord.test.js` (strips `box`), `actionEffects.slow.test.js` (graphs without `shuts`). |
| `actionUnits.test.js` + `fixtures/units-before.strings.json` | **PIN MOVE:** Last Tide enrolled (194 texts, recorded with AN-UNITS-1's printer, as it was first hosted; the 6 other worlds untouched). The "no min" check is per world: a world whose `minutesPerUnit` is not whole hours must print "min", every other world never. |
| `schema/rules.schema.json` | `mystery.box`, `regions`, `travel` in the action_nodes block (+46, inserted textually — a JSON rewrite reformats the whole file). |
| `actionNodes/actionNodesLibrary.js` | Sidecar declarations `shuts`, `region`, `region_name` (optional, derived). |
| Docs | `action-nodes.md` (Last Tide bullet, row sentence, numbering, unit), `mystery.md`; generated docs regenerated (registry "14 keys" → "17 keys"). |

The page shows, at the tip: card "+1 h to get to the quay"; Resources "You are at the boatyard."; boxes the quay {noon,
keybook, watch, watch_warned}, the upper town {ask_nadia, chairman, chairman_no}, the boatyard {yard_warned, found,
yard_no}. Record: L1[keybook@12:00 ask_nadia@13:00 watch_warned@15:00 yard_warned@17:00] L2[watch@15:00 yard_no@17:00]
L3[chairman_no@15:00] L4[keybook@12:00 chairman@15:00 found@17:00]; 15/15 observations placed.

## Rosters and enumerators (origin/main `c249769e6d` → tip)

| Enumerator | Before → after |
|---|---|
| `preset_files.json` entries | 141 → 142 |
| ActionNodes presets (`committedActionPresets`, compile `--check`) | 6 → 7 |
| Substrates rows / enabled / Playback Bot enabled | 533 → 534 / 531 → 532 / 22 → 23 |
| `check-sidecar-fields` entries (tracked `_rules.json` only) | 2519 → 2530, ALL PASS; warnings 49 → 50 (Last Tide's `LOCATION_NOT_CARRIED`, as the other typed presets) |
| `units-before.strings.json` worlds | 6 → 7 |
| Registry AN payload keys | 14 → 17 |

## Gates

- compile `--check`: all 7 ActionNodes presets byte-identical. Engine closure (42 files) ∩ diff = ∅.
- `check-sidecar-fields` ALL PASS 2530; `generate-procgen-reference --check` ALL 7 MATCH; `check-procgen-docs` ALL PASSED.
- Bounded vitest (actionNodes, procgenDocs, mysteryArchipelago, resourceChannels, preloadCallers): green after the docs regen.
  No local unfiltered vitest (ruling 52).
- Spoiler test PASSED, sourceName `./presets/action_nodes_last_tide/AP_1/AP_1_rules.json`.
- The new row solo 3× at the tip (7.2/7.5/8.0 s); the 17 existing mystery rows and 16 Region Graph rows once (pre-merge).
- Names grep (added lines vs origin/main + shots script/log): 0 for Dana Pryce/Pryce, Owen Marsh/Marsh, Gwen Tallis/Tallis,
  Priya Nair/Nair, Penmoor, co-op office/co-op.
- CI at `5c369b6dca` (all dispatched or pushed at the exact tip):
  - ut `47956311285` ✓; JSUT `47956311304` ✓; TT `47956405972` ✓ (every batch job green). HEADROOM lines:
    `HEADROOM OK test-substrates/playback-bot: 191.4 s of 600.0 s (32%)` (the new row PASSED 5.2 s, 27/36);
    `HEADROOM OK test-substrates/fast: 164.9 s of 600.0 s (27%)`.
  - ×8 repeat `47956427807`: **`Rate: 8/8 passed`** — test-substrates · test an-mystery-last-tide-record · ×8.
  - survey `47956431225` (route=both shards=12) ✓.
  - train_only `47956410457`: success, 3/3 train shards.
  - Per-file JSUT delta vs js-land train-327 run `47940826708` (same tree `c249769e6d`), totals 1696/33890 → 1697/33922:
    `actionLastTide` +21 (new); `actionUnits` 14→15, `actionGraphCompiler` 35→37, `actionMysteryRecord` 22→23 (in the diff).
    Outside the diff, each by cause: `actionClosingFilm` 21→23 and `actionNoonBell` 20→22 — the two tests this slice added
    to the shared `typedWorldPins.js` (distinct/numbered names; regions and travel = the export's), run for each typed
    world; `actionEventMana` 15→17 — two `it.each` over `committedActionPresets()` (Last Tide enrolled, +1 each);
    `actionMysteryLink` 27→28 — one `it.each` over `committedActionPresets()`.

## Traps for the next hosting slice

- **The preset picker's load path.** `tc.loadRulesFromFile` → `proxy.loadRules` leaves `getLastRawJsonData()` stale, so the
  Region Graph built 0 boxes. The row loads as the picker does: publish `files:jsonLoaded` with `sourceName` = the rules
  path (`openOnSameMonday({asThePicker})`) and assert `getLastRawJsonData().rawJsonData === rules`.
- **`check-sidecar-fields` reads only TRACKED files.** An untracked new preset is silently not checked (2519 = base). Measure
  with `git add -N <preset>` then `git reset -- <preset>`: that showed 21 UNDECLARED_FIELD fails before the declarations.
- **A blur does not hide names.** rec5's transparent-glyph + shadow left uncovered names nearly legible; the images were
  deleted at once and the shots now make all page text fully invisible (no shadow) except the loop tabs.
- The Resources panel is not in the default layout: the row creates it through `panelManager` and destroys it after.
- A shared-label visit cannot keep its label as its node name (`duplicate-name`): node names are location names.

## Shots

`actionnodes-regions2-shots/` (`shots.mjs`, `shots-run.log`): `1-page-after-the-loops.png`, `1b-loop-tabs-close.png`,
`2-region-graph-boxes.png` (the panel is narrow, so the box labels are not legible; the members are in the log),
`3-resources-place.png`. 4 loops, 0 page errors.

## Re-merge onto train 330 (AN-NOONBELL-1) — tip `c4327f5caa`

The maintainer's OK of `5c369b6dca` (7a0e6034) could not land: train 330 (`21cf1b1d57`) also edits
`tests/testCases/actionNodesMysteryTests.js`. On planning-12's word the branch merged origin/main **`8fcfe5a5a7`** once
(merge `c4327f5caa`, parents `5c369b6dca` and `8fcfe5a5a7`). The OK does not carry over: the planner re-asks for the new tip.

- **The one conflict:** that file's import block. It was resolved as the union: 330's `foreignStates` added to the
  `mysteryFirstLoops.js` import, plus this slice's `travelUnits`, `regionWords` and `unitAmountOf` imports. Every other
  hunk auto-merged.
  - vs parent 1 (`5c369b6dca`): exactly 330's change, 46 changed lines = its +33/−13.
  - vs parent 2 (main): exactly this slice's change, 125 changed lines = +118/−7.
- **Last Tide's row reads only its own story's states.** It runs `typedRecordByPage` → `botPlaysFixture`, so its gate is
  `askedAbout(seen, mystery.story)`. Both of its `pinFirstLoops` calls pass `story` into `paperLoopsOf`. This slice's own
  code (`regionsOnThePage`, the travel record, the picker load) reads no `seen.states`.
- **Local gates:** `node --check` OK. Generated files already matched (nothing to regenerate). compile `--check` 7/7.
  Closure ∩ diff 0. Gitlinks 0. `check-sidecar-fields` ALL PASS 2530. Bounded vitest 47 files / 1175 passed. No local
  browser run.
- **CI at `c4327f5caa`:**
  - ut `48015959969` ✓.
  - TT `48015958281` ✓, playback-bot job:
    - `[PROGRESS 25/36] an-mystery-noon-bell-record PASSED 3.6s`
    - `[PROGRESS 26/36] an-mystery-closing-film-record PASSED 3.6s`
    - `[PROGRESS 27/36] an-mystery-last-tide-record PASSED 4.8s`
    - `HEADROOM OK test-substrates/playback-bot: 164.4 s of 600.0 s (27%)`
  - ×8 `48015966529`: **`Rate: 8/8 passed`**.
  - JSUT `48015959947` ✓; train_only `48015962297` ✓ (3/3 train shards). D3 landed (main `3586a3d691`); the tip merges onto it clean (planning-12), so no further merge.
