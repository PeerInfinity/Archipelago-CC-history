# an-boxes-tight — ActionNodes boxes as solid blocks in the Direction-aware layout (as-built)

**Tip** `ad5b528c8caf6dca354fc2be95794ceb763407de` (branch `an-boxes-tight`, base = origin/main `03813d65f1`, which had not moved: tip = merge SHA). Commits: `326b0fc54b` (product + pins), `ad5b528c8c` (the shot script).
Planner / regionGraph reviewer: archipelago-cc-23 (design OK, then **signed off** at the tip). Gate / landing: js-35.

## Rulings
- ⚖ the maintainer, session 84c8ab35, **2026-12-07T05:59:10.491Z** "Yes please." — check first whether existing code prevents the overlap (cc-23: the Floor grouping's two-step layout does, over floor groups, not ActionNodes boxes; measured: no setting fixes it).
- ⚖ the maintainer, **2026-12-07T18:16:22.149Z** "Yes please." — plan the follow-up that treats each ActionNodes box as one block so the boxes don't overlap.

## Design (floorGroups.js `boxedDirectionLayout`; buildDirectionLayout calls it in place of groupedDirectionLayout)
0. `directionLayoutInputs` marks each laid node whose parent is an always-boxed box with `block`. None → the very same `groupedDirectionLayout` call.
1. Each always-boxed group laid out alone (`layoutAlone`, factored out of twoStepLayout's step 1; twoStep byte-identical).
2. The group becomes one node (`\u0003anBlock:<boxId>`): members' extent + 2 × `AN_BOX_PAD` (16 = the group style's padding 14 + border 2) per side; group null; floor group = members' (smallest on disagreement, counted). Member↔outside edges re-pointed (id/pref/vertical kept); internal edges drop out. A one-member box is a block too.
3. `groupedDirectionLayout` over that graph at the grouping as set; 4. members re-expanded at the block centre + their step-1 offsets.
Report: + `anBoxOverlaps`, `anIntruders` (null without an always-boxed box); every measure over the original graph.

## Pins — `frontend/modules/regionGraph/anBoxBlocks.test.js` (new, 39 tests, 9.5 s in CI)
- Mixed world (frozen seedling_playthrough + the ActionNodes regions toy) × separate/nested/merged × none/soft/twoStep: 0 AN-box × any-box overlaps, 0 foreign nodes inside an AN box, report.overlaps 0, the yard (one member) boxed, no block id leaves the layout. Sizes: node 60×45 + border 2 (outerWidth 62×47), box = members + 16.
- Byte-identity (full positions sha256/16, base == tip): seedling_playthrough separate `da15dea78ba5526c` / `a910c31693a7a238` / `9083803537abb94c`; nested `aef1e2df01b4c3c3` / `48206cd66f15c8d4` / `f4f09d7601dfef07`; merged `f24155112e1204fa` / `9447a98200613b90` / `bc76fdc2085c313d` (none/soft/twoStep); alttp all 9 `64fd43393961d213`; procgen_maze all 9 `f6866e94f5279b9e`.
- Determinism; AN_BOX_PAD = the style.
- Mutants, each KILLED and reverted: block step skipped (9/9: the town × the yard, the quay × the yard); members placed without their block (9/9: foreign nodes inside); the town unblocked (9/9: the town × the quay); early return removed (27/27, on `stats.anBlocks` — positions are identical without it, by construction).

## Gates
- Bounded vitest: 12 regionGraph files (anBoxBlocks, subRegionView.boxed/nested/merged, directionLayout, directionLayoutMaze, floorGroups, floorStacking, floors, defaultsAutolayout, floorSolver, floorSolver.presets), 262 passed, `--maxWorkers=3`.
- Repo guards: engine closure ∩ diff = ∅; 0 gitlinks; H-AP1 clean; 0 NewDocs cites.
- CI at the tip: JSUT `47892473566` success (suite 1642/33325 → **1643/33364**, +1 file +39 tests; slow 50/493); unittests `47892473600` success; TT `47892584283` success — Region Graph rows (fast batch) 10/10 + bundled 10/10; HEADROOM fast 167.2 s of 600 (28 %), bundled 172.0 s (29 %). Headroom guard: main's last 3 fast = 163.7 / 177.7 / 173.9 s, median 173.9 → tip −6.7 s.

## Browser (box lock; mixed world = live seedling_playthrough + toy, merged, graph look, Direction-aware at panel defaults: soft, exits all)
| | drawn box overlaps | foreign nodes in an AN box | report.overlaps | layout ms |
|---|---|---|---|---|
| before (base layout files) | the town × the yard, the quay × the yard | boathouse in the town | 0 | 170 |
| after (tip) | 0 | 0 | 0 (anBoxOverlaps 0, anIntruders 0) | 233 |

![before](an-boxes-tight-shots/before-merged-zoom.png) ![after](an-boxes-tight-shots/after-merged-zoom.png)
Whole graph: `before-merged.png`, `after-merged.png`. Script: `scripts/dev/shot-region-graph-an-boxes.mjs`.

## Not changed (to cc-23 → the maintainer as possible follow-ups)
1. The quay's two members have no edge between them, so step 1 packs them as two components with the component gap: a wide quay box.
2. The pure ActionNodes world (the toy alone) gets the automatic choice `auto` (no door tiles → Direction-aware unsupported). In the browser its boxes overlap (the town × the quay, the town × the yard; notice and boathouse inside the town, square inside the quay): `toy-alone-automatic.png`. Under Direction-aware it would be 0 (pinned).
