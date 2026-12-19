# mystery-build1 — two faults in the world-file command, and why The Noon Bell alone sometimes fails to generate

Slice MYSTERY-BUILD-1 (Opus). Build session `content-sets-mystery-build1`, planner `concept-library-content-planning-18`.

⚖ the maintainer 2026-12-16: 44f09dae-d082-4be1-a331-389af0d5f582 (request);
37d14061-2be6-4fb1-ada5-77190d997730 (The Noon Bell: "Only correct the guide").

## Landing

- **Tip:** `161b00bb3f6f9e91fec987aaf2b41e0702ac9fcc` on main `b308f24a41`; 2 commits, 6 files. Never rebased.
- **Landed:** train 451, main `b67ec253fa`, 2026-12-16 (PT). All CI runs at the tip succeeded (read by the planner).
  The parked state at the end of this file is history.

## The answer first

- `python -m world_generator … --apworld DIR` now applies `--apply-name-substitutions` and honours `--dry-run`.
- The Noon Bell as the only game in a room fails to generate for 86 of 1,000 seeds. It is a dead end of Archipelago's fill.
  No wrong rule was found. A remedy was prototyped and worked; **the maintainer declined it**. The guide now says "about 1
  time in 12" where it said "2 of the 60 seeds we tried", and still tells people to run the command again.

## What was built

| Commit | What |
|---|---|
| `16708231d2` | `build_apworld` takes `apply_name_substitutions` (default off) and the command passes it on. A dry run prints `Would write <path> (<n> bytes)` and leaves no file or folder. Two tests, README and guide. |
| `161b00bb3f` | The rate in `docs/json/user/mystery-multiworld.md` § 4. |

Without the flag the packed files are the same as before: 62 builds (31 presets, with and without `--victory-location`),
1,112 files. The archives themselves differ between two runs of the same code, because the zip stores file times.

## The Noon Bell alone: cause

One location is open at the start, `Look over the counting-house`. Nine papers are progression. Alone, three of them open
something: The counting-house, The gate lodge, The landlady's door. The overlooker's desk and The corner of Tanner's Row
open one question, and only together.

The fill assumes that items not yet placed are held, so it can put an opening paper behind the desk + corner question.
Then the desk and the corner both need the one open location. Every other filled location is out of reach without them, so
the fill can only swap them with each other (in some seeds The landlady's door joins in), until its limit of swaps per
item. It then raises `FillError: No more spots to place 8 items` (7 in some seeds).

Seeds 2 and 51 show it with the guide's command and the real `Generate.py`. Seed 2 was also walked from the rules file
without Archipelago code: the walk reaches one location and stops. In all 86 failures an opening paper was behind that
question at some point; so it was in 166 of the 914 successes.

Controls, 1,000 seeds each, one change each: a second location open at the start, 0 failures; the desk and the corner not
progression, 0 failures.

## Rates

Seeds 1-1000, the real `Generate.main` and `Main.main`, stopped after the fill. 0 of 1,000 means below about 0.4%.

| Room | Open at the start | Failed |
|---|---|---|
| **The Noon Bell alone** | 1 | **86 (8.6%; 95% range 7.0-10.5%)** |
| The Closing Film alone | 2 | 0 |
| The Same Monday alone | 2 | 0 |
| Before the Poll alone | 4 | 0 |
| The Count at Ten alone | 4 | 0 |
| The Last Tide alone | 7 | 0 |
| The Fire at the Custom House alone | 4 | 0 |
| The Noon Bell + APQuest | | 0 |
| The Noon Bell + The Same Monday | | 0 |
| **The Noon Bell twice** | | **6 (0.6%)** |

The two committed worlds use their original placement at seed 1, so they had 999 real fills. `Generate.py` does not retry;
without `--seed` the next run draws a new seed.

## Remedies measured (none built)

The Noon Bell alone, the same 1,000 seeds:

| Remedy | Failed | Effect on the 914 seeds that work |
|---|---|---|
| Trial fill (below) | 0 | none: every placement identical |
| An opening paper as an early item | 28 | 894 of the games that still work differ |
| Only opening papers allowed in the first location | 51 | 292 of the games that still work differ |
| Archipelago's `panic_method: start_inventory` | 0 | not compared; in 587 of all 1,000 seeds the player starts with one or two papers |

**The trial fill:** the world's `fill_hook` runs `fill_restrictive` on copies of the progression pool and the locations,
clears the placements again, and reshuffles both lists only if the trial failed. 79 seeds worked on the second try and 7 on
the third. One trial took under 0.01 s here and 0.5-0.7 s for A Link to the Past WorldGen. It was planned as a build option
for one-player rooms. If it is ever taken up, from reading the code: leave excluded locations out of the trial, and skip it
when the room has item-link groups, priority locations or a `panic_method` other than `swap`.

## Known gaps

Read in the code, not run:
- The APWorld Editor's `.apworld` button can build The Noon Bell from its preset. It sends no `--victory-location`, so
  Victory goes into the item pool and solving the case does not win. On the planner's list.
- A trial fill behind a build option would not reach files built with that button.

Seen while working, not changed:
- Every run of `world_generator`, `--dry-run` and `--validate` included, deletes leftover `*_worldgen*` folders in `worlds/`
  that have no `__init__.py`. On the planner's list.
- `--output` and `--force` do nothing with `--apworld`. The README now says so.

Not checked: whether the case's rules match its story.

## Checks

- `test/test_world_generator_apworld.py`: 10 of 10. Four mutants, each red on its assertion and restored byte-identical:
  the flag not passed on in `cli.py`, the same in `apworld.py`, the write not guarded, the folder made before the guard.
- CI at the tip: see the landing packet.

## RESUME STATE (parked 2026-12-16 19:15 PT for a WSL restart)

- **Tip:** `161b00bb3f6f9e91fec987aaf2b41e0702ac9fcc`, branch `mystery-build1`, pushed; worktree
  `~/CC/Archipelago-CC-wt-mystery-build1`, clean. Nothing runs locally and no timer is set.
- **Session:** `456ca3db-c08f-4bbe-a8b5-f3590718359c`.

| CI run | Id | At parking |
|---|---|---|
| unittests | 49964239134 | queued |
| JavaScript Unit Tests | 49964239103 | queued |
| test-templates (dispatched) | 49964271200 | queued |
| type check | 49964239165 | success |
| Analyze modified files | 49964239009 | success |
| upstream-rules-addon | 49964239145 | success |

- **Owed:** the results of the three queued runs; the batch headroom check on the test-templates run; which unittests jobs
  ran `test/test_world_generator_apworld.py` and `test/test_mystery_apworlds.py`; the landing packet; then the Landing
  section above and the memory line in `project_mystery_clue_game.md`, which both say "not landed yet".
- **First action after the restart:** `gh run list -R PeerInfinity/Archipelago-CC --commit <tip>`, then fetch and see
  whether main has moved.
- **Kept:** the sweep scripts in the local plans folder `mystery-build1/`; the per-seed results in
  `~/.cache/mystery-build1/r/`. They are only needed to look at single seeds again.
