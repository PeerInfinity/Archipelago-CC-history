# As-built: `regions-panel-levels1` (REGIONS-PANEL-LEVELS-1)

The Regions panel shows a level that the rules split into several regions as one block. A menu beside "Show Paths" switches between "Whole regions" (the default) and "Subregions" (the panel as it was).

- ⚖ the maintainer 2026-12-23 (6ade309b-45f2-4588-9f2b-7cf5785a7be5): one block per level, two switches, red parts keep their own rules, a click goes to the exact part.
- ⚖ the maintainer 2026-12-23 (0b5e9d81-4c80-4342-846f-c4d602362ee4): the line "Not reachable yet: <part>"; exits between a level's parts take no click in whole regions.
- ⚖ the maintainer 2026-12-23 (d9f8209c-60fa-4eda-8586-3debf1ec7263): "Subregions" is exactly the panel as it was.
- ⚖ the maintainer 2026-12-23 (99b745ad-2a5f-40b8-84fa-c578ca13fe61): a click on a level's name opens or closes the block, as before.

Branch tip `be68d22064`. Landed: train 552, commit `b61e0e0ceb`, main `7a9cb5f594a7c97b1cea73e3bfcd68eea4fc2667`; deployed to Pages by run 51288776477 (success).

## What a player sees

- One block for a level, with the exits, locations and entrances of all its parts. Its header is green as soon as one part can be reached.
- An exit or location whose own rule is met, but whose part can't be reached, stays red and says "Not reachable yet: <part>".
- "Show Exits Inside a Region" (off at first) also lists the exits between the parts, under "Inside this region:". They take no click there; in "Subregions" they do, as before.
- Going from part to part stays in one block. Leaving the level and coming back gives a second one, "(2)".
- Search finds a level by the name of one of its parts, too.

## What changed

- `regions/levelFold.js` (new): which regions belong to one level, by the Region Graph's default merge.
- `regions/`: `regionUI.js` (`staysInLevel` decides which exits take no click), `regionBlockBuilder.js`, `regionRenderer.js`, `navigationManager.js`, `displaySettingsManager.js`, `index.js`.
- Settings `moduleSettings.regions.wholeRegions` (on) and `moduleSettings.regions.showInnerExits` (off).
- Docs: the user and developer pages `regions.md`.

## Deviations (agreed with the planner or ruled)

1. The old row `test_graph_data_loading` expected no map-model build in the page's whole life. It now compares before and after its own load, and loads ALTTP by the app's own path. A deliberate fault turns it red on that condition.
2. "Show All Regions" stays off when another panel asks for a region whose level is already in the path; the level's block opens instead.
3. Entrances between a level's own parts are never listed in whole regions.
4. "Analyze Paths" in a level's block takes the part that can be reached most directly.
5. The approved text said a click on a level's name goes to a part. That was not built; settled by 99b745ad.
6. Three unit files got new set-ups, their checks unchanged.

## Tests and CI

- New: `regions/wholeRegions.test.js` (24), and the in-app rows `regions-whole-levels-click`, `-switches`, `-graph-click` (batch `fast`).
- At the tip: JavaScript unit tests 51252402079, unittests 51252402032, templates and on-push batches 51252401152, all success; `fast` 160 of 160, modules and bundled.
- Repeats at the tip, `graph-click` with `test_graph_data_loading`: 8/8 modules 51252423434, 8/8 bundled 51252457117.
- At the earlier tip `6992ddefb1`, which differs only in `regionGraphPanelTests.js`: twelve repeats 8/8, and `tutorials`, `tutorials-tracker` and `apworld`, modules and bundled, all green.
- On main at `7a9cb5f594`: JavaScript unit tests 51288776306 and unittests 51288776760 success. Templates 51288776290 was still queued when this page was written.

## Live check on Pages, 2026-12-23

World `seedling_playthrough_maze`, all items given by script, real mouse clicks. The seven changed source files under `regions/` compared equal to main. No page error. One refused request, `seedling_textadventure.json` (404), the same locally.

| Case | Result |
|---|---|
| Walk from level 0 to level 15 by its exits | arrives; level 15 is one block |
| Exit between two parts of level 15 (second switch on) | plain cursor, nothing moves |
| Outer exit of another part of level 15 | arrives in level 16 |
| "Subregions" and back | one block per part, then one per level again |
| "Show All Regions" | 116 blocks; 255 in "Subregions" |
| Search `level_15__r6c8` / `level_15` / `zzz` | level 15 / level 15 / nothing |
| Discovery mode, switched on after the walk | undiscovered levels are "???"; "Show Undiscovered" appears and filters them |
| Discovery mode on from the start, exits discovered on entering | an entered level has its name; the exit of a part not entered stays "???" |
| Analyze Paths, level 0 | 1 path, reachable |
| Analyze Paths, level 15, both views | "Path analysis failed: Query timed out" (finding 1) |

## Findings, not from this slice

1. "Analyze Paths" times out after about 15 s for levels 13 and 15 of `seedling_playthrough_maze` with all items. The panel before this slice gives the same message for the same levels (measured locally, side by side).
2. In-app rows that use `loadALTTPRules` leave `getLastRawJsonData()` on the world loaded before.

## Not measured

- The real Seedling game: a click on another part's exit moved the game from level 0 to 89, but before the last panel commit. Not repeated, and not done on Pages.
- "Not reachable yet" was not looked at on Pages (all items were given there); it was seen locally and has unit rows.
- In Loop mode, a path that goes from one part straight through another part's exit stops there, as before this slice.
- No train-tier run: no solver, generator or tileStep file changed.
