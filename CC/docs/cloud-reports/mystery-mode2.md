# mystery-mode2 — the Playback Bot plays in the `?mode=mystery&case=<id>` links

Slice MYSTERY-MODE-2 (Opus). Planner `concept-library-content-planning-15`, mystery owner
`mystery-planning-archipelago-4`. Follows MYSTERY-MODE-1 (`mystery-mode1.md`).

⚖ the maintainer 2026-12-15 (57e95a4f-6f14-446f-b23f-33031e7ab1c6), "Fix it (Recommended)": turn the missing part on in
mystery mode; a test where the bot plays a step in one time-loop case and in the Custom House Fire; no new panels.

## 1. Base, head, landing

- **Base:** `99aa0641ba`. Branch `mystery-mode2`: slice commit `7112bd399a` (4 files), then a merge of main
  `219a46c91e`. Tip `79de152967`.
- **Landed:** train 429, main `8aa690356e181d9d0332a8021ddaaa6afb474aa2` (contains `79de152967`).

## 2. The defect and the fix

The mode showed the Playback Bot panel, but `modules-mystery.json` had `sphereState` off. That module loads the world's
sphere log, which is the bot's list of steps. Play therefore ended at "no sphere log" in all seven cases.

The fix is `sphereState` on. Nothing else was needed.

**Why MYSTERY-MODE-1 missed it.** It dropped `sphereState` once a run without it was "clean", and clean meant no call to a
missing module's public function. The bot imports the sphereState singleton directly, so its absence shows only as a
console warning ("Singleton not yet created"). The live check then confirmed that the panel was there, not that it worked.

## 3. What was built

| File | What |
|---|---|
| `frontend/module-configs/modules-mystery.json` | `sphereState` enabled |
| `frontend/modules/tests/testCases/mysteryModeTests.js` | Rows `mystery-mode-bot-custom-house-fire` and `mystery-mode-bot-same-monday` |
| `frontend/test-configs/playwright_tests_config-substrates.json` | The two rows enrolled (batch `fast`, on push) |
| `docs/json/user/modules/mysteryArchipelago.md` | One paragraph: what the bot does in these links |

Each row opens the link with empty storages (put back after), presses the bot's own Play button, and requires a location
that was not checked just before Play. The Same Monday row also requires a performed node.

## 4. Measured: each case in mystery mode, Play at the default speed

Local headless Chrome, only `sphereState` changed. With it off: 0 checks in all seven.

| Case | Log entries | Finished after | Locations checked |
|---|---|---|---|
| custom-house-fire | 22 | 6 s | 21 of 25 |
| same-monday | 6 | 60 s, 3 loops | 6 of 6 |
| noon-bell | 13 | 166 s, 6 loops | 15 of 16 |
| closing-film | 13 | 167 s, 5 loops | 16 of 17 |
| before-the-poll | 8 | 89 s, 3 loops | 11 of 11 |
| last-tide | 6 | 108 s, 4 loops | 13 of 13 |
| count-at-ten | 7 | 87 s, 4 loops | 14 of 14 |

- The six Action Nodes rules files embed their sphere log. Custom House Fire uses its separate `_sphere_log.jsonl`.
- Custom House Fire reaches the goal. The four locations left (Questions 04, 15, 16, 21) hold "Nothing new" and are not in
  the log.
- The eight tabs are unchanged. The bot panel's text changes: the "No sphere log loaded" notice goes, the status names the
  log, and the Manual walk-to list fills with region names.

## 5. Findings, not fixed here

- **Custom House Fire: the bot does not play the page.** The preset has no `preset_sidecars`, only Menu and one plain
  region with the 25 locations. The bot drives the page only for a `mystery` region or an Action Nodes case. Here it checks
  the locations directly: all 24 papers arrive, and the page still says "0 answers". The default mode gives the same bot
  result.
- **Custom House Fire: the Loops panel's "Generate Costs" button does nothing useful.** `loopsCostDebugger` is off in this
  mode.
- **Manual walk-to names places before the player finds them** (raw node ids in the Action Nodes cases). The default mode
  shows the same list (compared for same-monday and last-tide). Accepted by the mystery owner for this slice.

## 6. Gates

- **In-app, local:** 5 run, 5 passed. **Mutant** (`sphereState` off): both new rows red, with `the bot has its steps ("No
  sphere log loaded.")` and `Play checked a location (0 checked before; new: []; the bot says "no sphere log")`; restored
  byte-identical.
- **Bounded vitest:** 22 files, 469 passed.
- **CI at `79de152967`:**
  - ut 49651040628, JSUT 49651040594 and TT 49651081022: success. Vitest 35409 passed, 6 skipped, 0 failed; slow 807
    passed.
  - `fast`: 151 of 151 on both boots, 32% (normal) and 33% (bundled) of the budget.
  - Repeats: `Rate: 8/8 passed` for each new row (49651085259, 49651090914).
  - Per-file JSUT delta vs main `219a46c91e`: empty. The base is run 49632654229, because main's own run 49648814296
    skipped its suite as already green.

## 7. The deployed site

Pages run 49690308055 succeeded at `8aa690356e`. The served `module-configs/modules-mystery.json` has `sphereState` on.
One browser job on 2026-12-16 (UTC), under the box lock, a new browser per link, the real Play button at the default speed.
**7 of 7 links: the steps load and the bot plays.** No page errors. Before Play, 0 locations were checked in every link, and
each Action Nodes case had performed only its starting node.

| case | log entries | first seen after Play | nodes performed after Play (some of them) | played to |
|---|---|---|---|---|
| custom-house-fire | 22 | Question 01 | none (no Action Nodes) | the end: 21 of 25, 5.8 s |
| noon-bell | 13 | Look over the counting-house | `lodge` | 4 checked |
| closing-film | 13 | Look over the projection booth | `office`, `pitches`, `taproom`, `gridlock` | 12 checked |
| same-monday | 6 | Look over the harbour office | `pilot`, `chandler` | 5 checked |
| before-the-poll | 8 | Look over the press-room | `pressroom`, `inn`, `coach` | 7 checked |
| last-tide | 6 | Ask the harbour clerk for a look at the key book | `keybook`, `ask_secretary` | 8 checked |
| count-at-ten | 7 | Ask the lighting operator what he knows about the tin | `count_seven`, `ask_lighting_operator` | 9 checked |

The six Action Nodes links were stopped about 5 s after the first step, each while the bot was waiting for the mystery page
to answer a question. The page's answer was not seen in that job.

**count-at-ten, played to the end on the live site** (a second job, 2026-12-16 UTC): the mystery page answered all 3 questions, at 20 s, 32 s and 87 s; 14 of 14 checked, the goal "Where are the notes now?" solved, Victory held, status `finished — 4 loops` at 88 s, no page errors. The other five Action Nodes links were not finished live.

### Custom House Fire after its last step (live)

- **Status:** `finished — 21 locations visited`. Play stops by itself: Stop goes grey and Play can be pressed again.
  Victory is in the Inventory.
- **The other 4** (Questions 04, 15, 16, 21): the Locations panel still lists them, green, `Status: Available`, each with
  `Item: Nothing new (Player 1)`. The bot does not mention them.
- **The mystery page** does not show them either. It is still at paragraph 1 with all 24 papers delivered and unread; its
  Questions tab lists no question, only "Left to try: the story to read on · 24 papers to read · 0 moves · 0 answers".
- **Play pressed again:** no new check in 20 s. The status reads the same `finished — 21 locations visited` (sampled every
  0.2 s), and the 4 stay available.
