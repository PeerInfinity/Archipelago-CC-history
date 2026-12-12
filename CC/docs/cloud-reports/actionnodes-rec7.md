# AN-REC-7: The Closing Film follows the game to 99d556b (as-built)

Session `actionnodes-rec7` (Opus 5.5), planner `concept-library-content-planning-10`. Branch `an-rec7` on origin/main
`0543341100` (trains 312 + 313). **One commit, `18bfad26fb`, pushed unmerged** (planner: main will move again before it
lands, and finisher-2 builds trains from the licensed SHA).

**A preset train, alone.** The game gitlink moves, and The Closing Film's preset and graph are rebuilt. The rebuild moves
only the version and the provenance commit. **No access rule changes.**

## 1. Rulings and words

- The maintainer's replan (2026-12-06T02:18:06Z, uuid 77a0b2a3): **"HAZ-2, then Closing Film (Recommended)"**.
- Launch trigger, the maintainer in the mystery-clue-game tree, relayed by mystery-template-forms and mpa-3: *"That's enough
  blind runs for now"*. Target = the game's origin/main at launch, **99d556b**.
- **mpa-3 (the pin owner), verbatim:** "OK from me as pin owner. Commit the hunk 8b2a027 →
  99d556bbf5047f1b86ff2c40777e999ffe900fe8, in ONE commit with the closing-film rebuild." mpa-3 re-checked on its own
  side: 99d556b is an ancestor of the game's origin/main; custom-house-fire is still `afed4c87068e`; noon-bell is still
  `6c2ede66fbc0`. Its sentence for the packet: **"the q.who and q.how access rules are byte-identical, and this is no
  logic change."**
  - mpa-3's OK covers the pointer only. The maintainer's landing word should name: game 99d556b; closing-film `81e1f901cadd` →
    `ca93a4e7ffa8`, with the preset rebuilt (version and provenance only; access rules unchanged); o.card's either-card
    entry and q.how's three non-essential observations; and the page changes (the prologue tab, the refusal notes,
    Linked / Not linked).
- **Landing is HELD** (js-34). The maintainer, ad617250 (2026-12-06T03:49:54Z), answered "When you say it's settled" to moving the
  gitlink past 8b2a027. No later release from the maintainer has been found. The planner asks the maintainer for a uuid-bound word once
  CI is green.
- Planner: GO for Phase B; then **do not merge**: push 18bfad26fb unmerged.

## 2. What moved in the game, 8b2a027..99d556b (11 commits, every one read)

`a8b66bc` (the prologue is a Story-panel tab), `5ca3d0e` (camera and telephone, two sentences), `9541b50` (either card
entry), `b092b60` (refusals, how much is missing, the cards), `0d74fdf` (a refused link names the unsolved question it
rests on), `2d65f19`/`c402d29`/`c2f84e7`/`99d556b` (blind-run findings 193–197), `54e6829` (hints for the blind solver),
`d073e1a` (finding 196; "Relevant to…" splits into "Linked:" / "Not linked (press to link):").

Case data: closing-film `booth.txt`, `story.txt`, `visits.json`, and `world/{case,facts,observations,path}.json`. Noon Bell
gets one line, `world/case.json` `"prologue": "keeper"`, which is not exported. Engine changes: `implications.js` `obsOf`
now takes `{any}` sources, and `observations.js` `fill` gains `left`.

- Closing-film version `81e1f901cadd` → **`ca93a4e7ffa8`**. Noon Bell stays `6c2ede66fbc0`.
- `node scripts/export-visits.mjs <case> --check` at 99d556b: "nothing to change", rc 0, for both cases.
- `o.card.from` = `[{"any":["f.card_there","f.spare_card"]},"f.card_gone","f.card_back"]`; its papers `["office"]` →
  `["booth","office"]`.
- Three non-essential q.how observations (19 → 22): `o.how_cards` {any: f.calder_card, f.spare_card} (booth),
  `o.how_gone` f.card_gone (office), `o.how_hook` {any: f.card_there, f.card_back} (office).
- **No new names.** The text adds a camera over the till and "phoning round"; no person or place.

## 3. Item 2: how papers are taken, and the rules (sent first)

- **(a)** The Archipelago compiler does not union observation papers itself. It reads the export's per-question `ways`
  verbatim (`actionNodes/mysteryCaseLogic.js` `caseLogicOf`, l.63–69).
  - The ways come from the game's `engine/delivery.js` `caseLogic`. Closing-film has `world/implications.json`, so each
    question takes the implications path (l.136–147): one way per SMALLEST set of statements its answer follows from,
    and a superset way is dropped (l.147).
  - Within a way, `asks` (l.126–133) takes each entry's papers, and an `{any}` takes the papers of all its alternatives.
  - It is therefore per way, not a union over every observation. The three new non-essential q.how observations are in
    no minimal set. The no-implications fallback (l.151) unions only ESSENTIAL observations.
- **(b)** `questions` + `goal` in visits.json are identical at 8b2a027 and 99d556b (md5 `022c60b5…` both).
  - q.how = [{papers:[booth]}]; q.who = [{papers:[booth,gridlock,office,taproom], requires:[q.how]}]; q.where =
    [{papers:[basement,pitches], requires:[q.who]}]; q.afternoon = [{papers:[tomas,watch]}].
  - The planner verified the same independently.

## 4. The rebuild

The recipe is unchanged: `node scripts/procgen/action-nodes-compile.mjs frontend/modules/actionNodes/graphs/closing-film.json
-o frontend/presets/action_nodes_closing_film/AP_1/AP_1_rules.json --seed 1` (5.9 s wall, maxrss 114 MB).

| File | Lines moved |
|---|---|
| `graphs/closing-film.json` | `provenance.sources.case.commit` `6ac6469fac` → `99d556bbf5`; `mystery.version` `81e1f901cadd` → `ca93a4e7ffa8` |
| `action_nodes_closing_film/AP_1/AP_1_rules.json` | the same two: l.863 `slot_data…mystery.version`, l.2387 the provenance commit |

⚠ **The provenance jumps from `6ac6469fac`, not 8b2a027.** AN-REC-6 moved the gitlink to 8b2a027 without moving the
graph's provenance (its rebuild was test-only), so it now goes 6ac6469 → 99d556b.

Every rule, location, item, placement and region is byte-identical. `preset_files.json` does not move.

## 5. o.card's first loop (AN-REC-6's typed rows)

- `fixtures/mysteryFirstLoops.js` already handles `{any}` as the earliest non-null value (l.92–95, AN-REC-6: "any =
  min non-null"). **No derivation code change.**
- Re-derived from the case at 99d556b with AN-REC-5's record:
  - **o.card = L2** ("f.card_gone in office, first made L2"). Its `{any}` resolves to `f.spare_card` (booth, L1), before
    `f.card_there` (office, L2). It is null after loop 1. These are the same values as before, now reached by a
    different path.
  - The new observations: o.how_cards 1, o.how_gone 2, o.how_hook 2 at the end; 1 / null / null after loop 1.
- New pin, `mysteryFirstLoops.test.js` (10 → 11 tests): the `{any}` entry itself, the end value, null after L1, and an
  office-only record → `f.card_there` L1. Mutating the expected text goes red; restored, then 11/11.
- The page agrees (§ 7): 22 observations, every one matching, after loop 1 and at the end.

## 6. "Relevant to…" readers (d073e1a)

`grep -a` over `frontend/modules/tests`, `mysteryArchipelago` and `actionNodes` finds no reader of that list's text
("Relevant to", "Linked", "Not linked", "press to link"). Nothing moves on the Archipelago side.

## 7. Gates (local)

- `action-nodes-compile --check`: **6/6** byte-identical (Noon Bell does not move).
- `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red.
- Engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files; closure ∩ diff = ∅. Gitlinks vs main: 1 (mystery).
- `generate-procgen-reference --check` matches (docsIndex/README regenerated); `check-procgen-docs` ALL CHECKS PASSED.
- **Bounded vitest** (ruling 52), 293 files: every non-slow test naming `preset_files` / `frontend/presets` / `presets/` /
  `committedActionPresets` / closing-film, plus `actionNodes/`, `mysteryArchipelago/` and `procgenDocs/`.
  - 276 files passed, 5706 tests.
  - 17 files failed, all LOCAL ENVIRONMENT, not defects (planner accepted):
    - 13 are the known no-wasm worktree gap: `flashPanel/wasm/builds.json` ENOENT (flashPanel ×11, seedlingDemo ×2).
    - 4 are Seedling suites that hit 120 s timeouts under the parallel run: `seedlingAtlasDerivation`,
      `seedlingPlaythrough{EntryGateFloor,LogicalLinks,OffGridLock}`. Run serially: 4/4 files, 54/54 passed.
  - None touches the diff.
- Counts at 18bfad26fb: `mysteryPin` 5, `actionMysteryLink` 27, `actionMysteryRecord` 22, `mysteryFirstLoops` 11.
- **Spoiler test** `action_nodes_closing_film`: PASSED. sourceName `./presets/action_nodes_closing_film/AP_1/AP_1_rules.json`
  (urlOverride), which rules out the unlisted-preset false PASS. processedEvents 13/13, errorCount 0.
- **`an-mystery-closing-film-record` solo ×3:** 3/3 PASSED (5.7, 5.7, 5.6 s).
  - After loop 1: `booth@1 roof@1 watch@1 joss@1`, the rest null; `o.how_cards@1 o.card@null`.
  - At the end: `booth1 roof1 office2 taproom2 gridlock2 watch3 foyer4 tomas2 joss3 pitches2 basement5`; `o.card@2
    o.how_gone@2 o.how_hook@2 o.empty@4`.
  - Brackets: q.how L2..L3, q.who L3..L5, q.where and q.afternoon L5..L5.
- **mpa-3's 16 mystery rows, solo once each:** 16/16 PASSED.
  - an-mystery-bridge-papers-loop 0.9 s, goal-by-page 2.8, noon-bell-record 6.6, poll-by-page 4.7, question-by-page
    4.2, solve-failed-ends-run 2.3;
  - feature-check-an-mystery-before-the-poll 90.3, feature-check-mystery-local-play 39.6;
  - mystery-bridge-round-trip 0.5, playback-bot-loop-mode 23.3, playback-bot-plays-the-case 17.4,
    real-page-handshake 0.7, real-page-lock 1.0, region-office-and-street 0.7, spiral-office-played 2.2;
  - tutorial-walk-mystery-multiworld 0.4.
- Every browser run went one at a time under the box lock, on the worktree's own server (:8150), which is now stopped.

**Main moved.** origin/main went to `5f60cde84c` (train deadframe2-w69) during the slice. `git merge-tree` against it is
CLEAN. A local merge, never pushed, matched every cheap gate: reference --check, compile 6/6, closure md5, and
actionNodes + mysteryArchipelago + procgenDocs vitest at 37 files / 990 passed. Per the planner it was dropped, and the
branch is pushed unmerged. js-34: the only overlap is generated (docsIndex/README; HAZ-3 and step-2 touch them too), so
whoever lands second regenerates.

## 8. CI at the exact tip `18bfad26fb`

| Check | Run | Result |
|---|---|---|
| ut (`unittests`, push) | 47632378693 | (pending at writing) |
| JSUT (push) | 47632378638 | (pending at writing) |
| TT (`test-templates.yml`, dispatched) | 47632420394 | (pending at writing) |
| ×8 `an-mystery-closing-film-record` (`test-substrates-repeat.yml`) | 47632422611 | (pending at writing) |

## 9. For the next slice

- Exact `{solved}` pins still need a row that holds the loop still (AN-REC-6 § 9). This slice changes nothing there.
- The graph's provenance now follows the gitlink. A later gitlink move that changes a case version should move both
  in one commit; `mysteryPin.test.js` holds only the version.
