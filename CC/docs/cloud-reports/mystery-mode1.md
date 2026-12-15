# mystery-mode1 — `?mode=mystery&case=<id>` opens one hosted mystery case

Slice MYSTERY-MODE-1 (Opus), build session `content-sets-mystery-mode1`, planners `concept-library-content-planning-14`
then `-15`, mystery owner `mystery-planning-archipelago-4`.

⚖ the maintainer 2026-12-14 (f143f13d-3de1-42a3-8d07-b31c0f9cfdb4): a frontend mode `mystery` that loads only the
panels for the mystery game and Action Nodes; one URL per hosted case; Loop mode on for the Action Nodes cases and off
for Custom House Fire, taken from the world and not from a list of ids; in-app rows on push; one docs line.

## 1. Base, head, landing

- **Base:** `f142f173c0` (origin/main at the start). Branch `mystery-mode1`, one commit, never rebased.
- **Slice commit:** `fd11159287` (13 files, staged by path).
- **Landed:** train 416, main `b6063c4af8` (`fd11159287` is its ancestor). The Pages deploy at that SHA is run
  49490419359 (success).

## 2. The answer first

**PASS.** `https://peerinfinity.github.io/Archipelago-CC/?mode=mystery&case=<id>` opens each of the seven hosted cases:

- custom-house-fire, noon-bell, closing-film, same-monday, before-the-poll, last-tide, count-at-ten;
- with exactly eight panels: Mystery Game, Action Nodes, Loops, Inventory, Locations, Console, Playback Bot, Region
  Graph;
- with no welcome overlay;
- with Loop mode on for the six Action Nodes cases and off for Custom House Fire.

This was measured on the deployed site after the landing (§6).

## 3. What was built

| File | What |
|---|---|
| `frontend/app/mode/mysteryCases.js` (new) | The case map: case id → preset folder. `presetForCase` (own-property guard, `null` otherwise), `unknownCaseMessage`. |
| `frontend/app/mode/modeDataLoader.js` | `resolveRulesOverride` (now exported) reads `case=`. A mapped id sets the game preset; precedence is `rules=` > `game=` > `case=`. An unknown id gives one `console.error` naming it and the known ids, and the mode's default world loads. Any `case=` skips the restore-last-world. `window.G_mysteryCaseChoice = { id, preset }`. |
| `frontend/modes.json` | Mode `mystery`: modules-mystery.json, the Custom House Fire rules as the default world, layout_presets.json, settings + settings-mystery.json. |
| `frontend/module-configs/modules-mystery.json` (new) | Only the eight panels' modules, their requirements, and two helpers (below). |
| `frontend/layout-configs/layout_presets.json` | Preset `mystery`: Inventory \| Region Graph, Action Nodes, Console, Playback Bot \| Mystery Game, Loops, Locations. |
| `frontend/settings/settings-mystery.json` (new) | `activeLayout: "mystery"`. |
| `frontend/modules/tests/testCases/mysteryModeTests.js` (new) + discovery, bundled import, substrates config | Three in-app rows, category "Mystery mode" (batch `fast`, on push). |
| `frontend/app/mode/mysteryCases.test.js` (new) | 14 vitest tests (§5). |
| `panelOpenOnDemandTests.js` | Three helpers exported (`layoutShape`, `snapshotStorage`, `restoreStorage`). |
| `docs/json/user/modules/mysteryArchipelago.md` | One paragraph: the link form, the panels, the case ids, the loop rule. |

**Loop mode from the world.** No new code. `loops/index.js` already enters Loop mode on `rulesLoaded` when the world
carries `loop_costs`, and leaves it otherwise. All six Action Nodes presets carry `loop_costs`; Custom House Fire does
not. `loops/index.js` is unchanged.

**The helpers.** The modules enabled beyond the ruled panels' own are:

- `stateManager`, `client`, `timer`, `commonUI`, `discovery`, `gameState`, `resourceChannels`, `iframeAdapter`,
  `iframePanel`, `procgenPlayer`;
- `miniPanels` and `menuPanel`, two non-layout helpers.

Without the two helpers, the first build logged 56× `'setBotMini' not found for module 'miniPanels'` (Playback Bot calls
it) and 24× `'isSkipMenuEnabled' not found for module 'menuPanel'`. `sphereState` was dropped once a run without it was
clean. Planner: within "Minimal + helpers", no deviation.

## 4. Known consequences and findings

- **No in-app way to open another panel.** The mode loads only its eight panels, and nothing in it opens a ninth. The
  plain address (default mode) is the way back.
- **`isSkipMenuEnabled`.** With `menuPanel` off, its callers read `false` although `SKIP_MENU_DEFAULT` is `true`: a
  behaviour difference, not only a log line. This is why `menuPanel` stays on as a helper.
- **An unknown case skips the restore.** `case=no-such-case` logs the error and loads the default world (Custom House
  Fire). It does not bring back the last world played.
- **Re-opening a case (measured, sent to mpa-4).**
  - Action Nodes: the history resumes. A new loop starts (1→2) and `completedBefore` is kept. The Archipelago checks
    start fresh (`sentChecks` empty, 0 checked locations).
  - Custom House Fire: the framed page keeps its own offline save (key `cases-custom-house-fire-world-ap-offline-…`).
  - The mode's blob `archipelagoToolSuite_modeData_mystery` is written.
- **Console 404s.** The framed mystery page probes optional files its cases may not have: `room.json`, `strains.json` and
  `actions.json` at the case root, and `world/room.json` and `world/strains.json`. It does this in any mode. Locally,
  31 of run 2's 32 console errors were these; the 32nd was the expected unknown-case line.

## 5. Gates

**Bounded vitest** (`--maxWorkers=3`, 24 files): 514 passed. After every restore, `mysteryCases.test.js` gave 14 passed.
`node --check` was clean on both touched testCases files. The engine closure has 43 files, engineMd5 `9129df7f…`, and
shares no file with the slice.

**In-app rows** (local, `--wait-for-box=900`, a worktree server):

| Run | cases | switch | default-and-unknown | Totals |
|---|---|---|---|---|
| 1 (first build) | 15.6 s | 14.0 s | 8.7 s | 3 run · 3 passed · 0 failed |
| 2 (final config) | 18.5 s | 13.6 s | 8.5 s | 3 run · 3 passed · 0 failed |

What the rows check:

- `mystery-mode-cases`, for each of the seven cases:
  - the mode and preset are `mystery`;
  - the world's `slot_data.mystery.story` is the id;
  - the tabs are exactly the eight panels, and no other panel module is on;
  - there is no welcome card;
  - Loop mode is on (AN) or off after a quiet 1.5 s (CHF);
  - the Mystery panel frames `case=<slot_data.mystery.case>`;
  - no module that is off gets called;
  - an AN case plays one node (count +1).
- `mystery-mode-switch-cases`: noon-bell → last-tide → custom-house-fire (Loop OFF) → noon-bell again, with no reset.
  Then the plain address opens the default mode with Quick Launch.
- `mystery-mode-default-and-unknown`: last-tide, then `case=no-such-case` (preset `null`, Custom House Fire), then
  `mode=mystery&reset=true` (no case read).

**Mutants**, each restored byte-identical (md5 checked, `git diff` empty):

| Mutant | Result | Failing condition |
|---|---|---|
| (a) `loops/index.js` auto-enter guarded `if (false && …)` | RED, 2 run · 0 passed, 9 conditions | `[<AN id>] Loop mode is on (an Action Nodes world)`, 6 in cases + 3 in switch |
| (b) `settings-mystery.json` `loopModeEnabled: true` | green | The world's auto-exit beats a setting: from-the-world working |
| (b2) auto-enter on any world | RED, cases only | `[custom-house-fire] no call to a module that is off (… 'getSphereLog' not found for module 'loopsCostDebugger')`. With cost generation off, CHF never reaches Loop on. |
| (b3) Loop forced on after the enter/exit block | RED, all 3 rows | `[custom-house-fire] Loop mode is off (the mystery world)` |
| (c) `presetForCase` falls back to the first entry | RED: vitest 2 failed \| 12 passed; in-app 1 run · 0 passed | `an unknown case maps to nothing ({"id":"no-such-case","preset":"mystery_custom_house_fire"})` |

**CI at the tip `fd11159287`:**

- ut (run 49397398995): success.
- JSUT (run 49397398856): success. `suite: vitest (unfiltered) 1764/35101 (35095 passed | 6 skipped | 0 failed)`;
  slow battery 733/733.
- TT (run 49397443222, dispatched): every job succeeded, including Multiclient Adventure and all on-push batches.
- Headroom on fast, both 148/148:
  - `HEADROOM OK test-substrates/fast: 188.3 s of 600.0 s (31%)`;
  - bundled `197.1 s of 600.0 s (33%)`.
- Repeat ×8 (`test-substrates-repeat.yml`, read in each job log), each `Rate: 8/8 passed`:
  - mystery-mode-cases (run 49397448075);
  - mystery-mode-switch-cases (run 49397452888);
  - mystery-mode-default-and-unknown (run 49397473910).
- Per-file JSUT delta vs the base main run (f142f173c0, run 49334513007): exactly
  `+ frontend/app/mode/mysteryCases.test.js 14`.
- merge-tree: clean vs origin/main 233abc0b40 and vs the queued tips a36727b921, ed2ae8f2d7, f69d6fee69.

## 6. The deployed site

**Freshness.** After deploy run 49490419359 (b6063c4af8) succeeded, the live site served:

- `modes.json` with a `"mystery"` entry;
- `module-configs/modules-mystery.json`, `settings/settings-mystery.json` and `app/mode/mysteryCases.js` (new files that
  no earlier deploy had), all with `Last-Modified: Tue, 15 Dec 2026 07:44:06 GMT`.

**Check.** One browser job, holding the box lock, each URL in a fresh context. Result: `live check: 7/7 OK`.

| URL `?mode=mystery&case=` | World | Panels | Loop | Frames | Console errors |
|---|---|---|---|---|---|
| custom-house-fire | Mystery - The Fire at the Custom House | 8 | off | `cases/custom-house-fire` | 5 |
| noon-bell | Action Nodes | 8 | ON | `cases/miniatures/noon-bell` | 0 |
| closing-film | Action Nodes | 8 | ON | `cases/miniatures/closing-film` | 0 |
| same-monday | Action Nodes | 8 | ON | `cases/miniatures/same-monday` | 0 |
| before-the-poll | Action Nodes | 8 | ON | `cases/miniatures/before-the-poll` | 0 |
| last-tide | Action Nodes | 8 | ON | `cases/miniatures/last-tide` | 0 |
| count-at-ten | Action Nodes | 8 | ON | `cases/miniatures/count-at-ten` | 0 |

In every row the mode and preset were `mystery` and there was no welcome overlay.

The check did not record the text of Custom House Fire's five console errors. The same five optional paths answer 404 on
the live site for that case: `room.json`, `strains.json` and `actions.json` at the root, and `world/room.json` and
`world/strains.json`. The other probed paths answer 200. So they are most likely the §4 probes; this was inferred, not
captured.
