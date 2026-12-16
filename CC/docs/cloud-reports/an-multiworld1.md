# an-multiworld1 — the mystery cases in a multiworld

Slice AN-MULTIWORLD-1 (Opus). Build session `an-multiworld1`, planners `concept-library-content-planning-15` then `-16`,
mystery owner `mystery-planning-archipelago-4`. Its first half, finding the slot's game on connect, landed apart:
[find-game1.md](find-game1.md).

⚖ the maintainer 2026-12-15: 378352c7-be2e-82a4-9bc3-b19f4eb76cc5 (launch);
fd7e933c-32e9-47b3-beee-8aab445ae50b and 11e26271-7f56-41a0-b5be-9cdbabef3424 (design);
390b49f4-45cc-425f-a4bb-c4f9ff915048 (game names).

## Landing

- **Tip:** `d6848852439b57b82f7487d4adc21cb73d1355ca` on main `0a6fe6e903`; 53 files. Never rebased.
- **Landed:** train 432, main `47423cd6ee41895f4f19f6f12412031e3796b8e4`, 2026-12-15.

## The answer first

All seven mystery cases can be one player's game in an Archipelago multiworld. The Fire at the Custom House and The Last
Tide have worlds in the repository. The Noon Bell, The Closing Film, The Same Monday, Before the Poll and The Count at
Ten are built with one command each, from their committed rules file. The guide is
`docs/json/user/mystery-multiworld.md`.

## What was built

| Commit | What |
|---|---|
| `e881e7c507` | `world_generator`, the packages and the exporter carry `action_nodes`, per player. The source seed's placements are stripped from what clients receive. World `mystery_last_tide`. `scripts/data/mystery-apworlds.json` holds the documented commands. A solved question's check is not sent again for 5 s while the server's answer is on its way. |
| `17a78e625e` | `--apworld` passes `--victory-location` on; it was silently dropped. |
| `da83adefd9` | The guide, the Action Nodes page, and a test holding the guide's commands and check counts equal to the data. |
| `d684885243` | `mysteryServer.spec.js` fails when the game made a check that was never sent. |

`--victory-location` changes the result only together with `--canonical-seed`: with that seed alone, Victory goes into
the item pool.

## Checks

CI at the tip, all success: JSUT 49716369399 (35,617 tests, 0 failed), unittests 49716369382 (2,372 passed, Python jobs
run), test-templates 49716367875, upstream-rules-addon 49716369313, Build 49716369397, type check 49716369326, Analyze
modified files 49716369405, nightly multiclient on this branch 49716477017 (74 of 74; The Last Tide is a SKIP, having
no committed preset).

- **Server spec:** The Last Tide and APQuest, a real MultiServer, joined by slot name only, played to the goal. 8 of 8
  locally and green twice in CI, 19 s a run.
- **The Closing Film** from its built `.apworld`, through a `?mode=mystery` link: goal in 6 loops, 14 checks sent once.
- **The Noon Bell + APQuest**, `Generate.py`, seeds 1-60: 60 of 60.

## What went wrong on the way

- **A vacuous assertion.** The spec first compared what was sent with the page's checked list. Connected, that list is
  the server's own answer, so a lost check is never in it. A mutant that stayed green showed it. The spec now compares
  with what the game did: the runtime's `sentChecks` and the solved questions.
- **A run may send 11 of 12 checks.** The one left, "Ask the foreman at the boatyard ... (2)", was not made by the game
  before the goal; the server released it.
  Two earlier runs (4 and 8 of the first eight) also sent 11; which location they left was not recorded.
- **Parallel `Generate.py` runs need a folder each.** Sharing one, they delete each other's `host.yaml`, and a run
  without it waits for ROM files.

## Limits

- Of the five built cases, only The Closing Film was played from its `.apworld`. The other four were generated from
  theirs, and played earlier from world directories.
- Every bot room used `spoiler_data_in_slot_data: own_slot`, which players do not need. The bot without it is untested.
- On a clean Archipelago 0.6.8, The Closing Film generates. It was not played there.

## Follow-ups

1. The Noon Bell alone: FillError on seeds 2 and 51 of 1-60, with and without `--victory-location`. Cause not found.
2. `--apworld` ignores `--apply-name-substitutions`; with it `--dry-run` still writes, and `-o` and `--force` do nothing.
3. `.github/workflows/README.md`, the server spec's entry: add its new red, a check the game made but never sent.
4. The app has no password field ([find-game1.md](find-game1.md)).
