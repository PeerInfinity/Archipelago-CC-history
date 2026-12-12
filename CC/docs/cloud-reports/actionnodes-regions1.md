# AN-REGIONS-1 — regions and travel in ActionNodes, as a general feature (as built)

Branch `an-regions1` on the fork, base `an-effects1` @ `4d3764eedd`, tip `96a7125507`. Shared `b80d829` (on shared's
main). Step 1 of two (⚖ the maintainer 2026-12-07, "Two steps"): the feature, tested on a made-up graph, plus a headless check
that the game's Last Tide case can be won. Hosting Last Tide is AN-REGIONS-2.

## Rulings it was built to (the maintainer, 2026-12-07)

- Regions are scoped: nodes are sub-regions, grouped into regions ("We're currently doing something like that for Seedling").
- Travel is **added to the visit's price**: an act on a node in another region charges travel + its own time as ONE action. Moves stay free.
- General feature, not mystery-only.
- Region XP: "Keep the current formula. I don't want a special case for this" → travel is ordinary act units, discounted with the rest.
- Display: travel on the card; "Where you are" in the Resources panel; group nodes by region. Words 1–4 accepted.
- Boxes: "in worlds that mix Action Nodes with other substrates, I want just the Action Nodes regions to be displayed as boxes" → per GROUP, not per world; Sub-regions stays enabled; no new words.

## Commits

| SHA | What |
|---|---|
| `becd1d3132` | mystery-clue-game 1eddf26 → 9150ebe (Last Tide's export). Alone; proven green ON ITS OWN in a throwaway worktree at that commit: mysteryPin, actionClosingFilm, actionNoonBell, actionEffects (42/42, 41/41), `action-nodes-compile --check` all 6 presets byte-identical. OK'd by mpa-3; only `last-tide/visits.json` moves among the exports. |
| `ce536df4b5` | shared 5adab7e → b80d829 (its own commit). `merge-base --is-ancestor b80d829 origin/main` rc 0 after the push. |
| `c68376656b` | the model: graph format + refusals, model, search, A6, planner + cone, bot, runtime, compiler, mystery mapping; pins. |
| `d8c21c366e` | display: card, click line, perform plan, queue stop, Resources "You are at …", registry entry. |
| `9025666941` | Region Graph: always-boxed groups, per group. Byte-identical to the diff cc-23 reviewed. |
| `96a7125507` | procgen docs regenerated (new registry rows `compositeMap.alwaysBoxed`, `loopSupport.placeLine`). |

## The model

- Graph: optional `regions {id: {name}}` + `travel {start, cost, between?: [{a, b, cost}]}`; every non-start node then names its `region`. Twelve refusals by name (`regions-without-travel`, `travel-start-unknown`, `travel-pair-self`, `node-region-missing`, `node-region-on-plain-graph`, …).
- State: counts + position `at` (the region of the last performed node; `travel.start` at loop start). An act elsewhere pays travel first, then the wait (measured from ARRIVAL), then its price — one performance. Waits and moves never change `at`. This is the game's rule (`engine/loop.js` `moveTo`/`canVisit`: symmetric `between`, `cost` default, travel then wait; confirmed by mpa-3 against l.36–42 and case-format.md l.237–239).
- Search: the layered walk (formerly windowed-only) runs for regioned graphs too, keyed `counts|at`, keeping the earliest clock then the most mana — exact by dominance.
- Planner cone: exact under the triangle inequality (`model.metric`); a non-metric table widens it to every node.
- Loops: the bot's act entry states `params.travel`; `customActionBaseCost` (shared) adds it to the act's price, so all three pricing sites (`loopState._calculateActionCost`, `loopUI._estimateActionCost`, `queueAnalysis.calculateActionCost`) discount the whole, unchanged formula. The runtime's gate refuses `travel-changed` when the stated travel is no longer the way, so the queue never charges other than it showed.
- Mystery: an export's `travel` maps onto the graph (`caseTravelOf`; a typed graph held to it by `checkCaseTravel`). Still refused by name (`travel-not-modelled`): `regions[].places`, extra keys, a start / pair end / visit region travel does not list, a visit with no region under travel, a region with no travel, a travel without start/cost/regions (an absent `cost` — the game's `?? 1` — is refused, never read as 0).

## Proof

- **Graphs without regions unchanged**: all 6 committed presets byte-identical (`--check`); `deriveActionLogic` md5 identical on all 10 committed graphs/fixtures, base vs tip; engine closure md5 `8626ed2f79ca3dd501c2df8e0777e469` (42 files), closure ∩ diff = ∅; `ci-producer-checks` 100 run, 0 red.
- **The toy** (`fixtures/regions-toy.json`, 3 regions, a window, a non-trivial `between`): `actionRegions.test.js`, 43 tests — validator, model, the one winning plan, search vs an independent full-state reference walk over 300 random regioned graphs (and a counts-only walk that differs, so position matters), planner order, metric cone ≡ no cone, the non-metric stepping stone, bot `params.travel`, runtime gate/actNow/position, display words.
- **Last Tide** (`actionRegionsCase.test.js`, 16 tests; typed from the export by the test-only, case-free `fixtures/typedGraphOfExport.js`): compiles (A6: every check earnable, the sphere log reaches the goal); the headless bot plays it to its goal; without travel it would not turn on regions. Against the game's own `engine/loop.js` at 9150ebe: **every loop the game plays replays in the model, each visit beginning at the game's unit, and the one-loop visit sets are identical**.
- **Loops** (`loops/actTravelPrice.test.js`): base 30 + 2 = 32, charged xp(32) at the charging and display sites, xp(32) ≠ xp(30)+2 (the order is observable); no travel → the full `calculateActionCost` result equals today's. Mutants: travel left out of the base "expected 30 to be 32"; row guard dropped "expected 2 to be +0"; no finiteness guard "expected NaN to be +0".

## Region Graph: always-boxed groups (cc-23's binding notes)

`subRegionGroups.boxedGroupsOf(groups, regionNames, {rules, playerId, registry})` → `{boxed, rest}`: a display group is boxed when every member's substrate declares `compositeMap.alwaysBoxed: true` (a group of one too, when it folds under a key that is not its member). The build takes `boxed` out first and treats `rest` exactly as it treated every group before; `multiMemberGroups` is untouched. Pins (`subRegionView.boxed.test.js`, 17):

- the toy in all 4 views: 3 labelled boxes (the one-node yard included), the setting never overridden;
- a mixed world (frozen seedling_playthrough + the toy): separate = AN boxes only; nested = AN + Seedling boxes; merged = AN boxes beside Seedling's merged nodes; collapsible = Seedling closed with + badges, AN open with none;
- (A) no flagged entry → `rest` IS the input Map, for seedling_playthrough / alttp / procgen_maze, no `alwaysBoxed` on any node in any view;
- (B) a merged save holds no box id; a planted box id is never read and gone after the next save;
- (C) an AN key never opens or closes (`{changed:false}`), never enters the open set, gets no badge;
- (D) a box is no map cell; an AN member has no painter, so it stays a dot;
- (E) the bot plan ring marks the AN member nodes, never their box; Seedling's member → merged node map is unchanged in the mixed world, so the cells its solver routes draw on are the ones they were.
- Mutants, each red: nothing boxed (11 red), no one-node box (9), badge on the AN box, AN key toggles, merged saves the box, placement reads the box.

**Layout, measured (D).** Direction-aware layout at the defaults (grouping `soft`) on the mixed world, merged view, graph look and map look: `report.overlaps` stays **0** before and after. My own bounding-box count (parent/child pairs excluded) goes 0 → **2**: the town box × the yard box, and the town box × boathouse. The cause is that soft grouping does not keep a compound's members together — the same effect gives today's nested Seedling (no AN) **414** such pairs (189 under twoStep). No layout code changed; keeping AN boxes tight would be a separate layout ask (cc-23 offers it to the maintainer).

**Positions (cc-23 condition 4, from the first draft).** Positions are saved only on a node drag (`graphInteractionManager.js:30`), never on a world switch; under per-group boxing the store follows the user's view as before (`ui.nodePositions` for separate/nested, `ui.mergedNodePositions` for merged), and no box parent enters either.

## Words (all in one place each)

`actionNodes/regionWords.js`: "+1 h to get to the quay" (card), "1 h to get to the quay, then …" (click line), "You are at the town." (Resources), "the way to X now takes … (queued with …): queue it again" (gate). The maintainer accepted items 1–4. The first draft's Sub-regions title and node-look hint were dropped with the per-world override.

## Runs

- Local bounded vitest (no unfiltered run, ruling 52): actionNodes/ + procgenDocs/ + mysteryArchipelago/ 1081/1081; actionNodes slow tier 26/26; regionGraph/ whole + regionView/ + procgenDocs/ + the AN regions files 1121/1121; loops/ + resourceChannels/ + shared/procgen/ + queueAnalysis 1161/1161.
- Local in-app at the tip, under the box lock, server :8155 (this worktree): the 16 mystery/an-mystery rows 16/16 (3.6 m); the 16 Region Graph rows (category "Region Graph", batch fast) 16/16 (1.1 m). No new in-app row.
- CI at `96a7125507`: ut `47742713321` success; TT `47742807948` success — every batch green, headroom OK on all (fast 27 %, incremental 19–20 % with the omsi/JtA/mana rows 41/41, seedling-js 60 %, seedling-wasm 47 %, playback-bot 31 %, seedling-js-solver 31 %, apworld 25 %); JSUT `47742713288` success (Vitest shards 1–3, slow tier, browser gates, headless gates, producer checks); train_only `47742753980` success (train shards 1–3, 46–77 min, in line with the base's 69–86).
- JSUT per-file delta, tip vs the base run `47726708719` (shard job logs): exactly the 4 new files (+79 tests: actionRegions 43, actionRegionsCase 16, actTravelPrice 3, subRegionView.boxed 17); no other file's count moves; 0 failed.

## Left for AN-REGIONS-2

Host Last Tide (graph, preset, world, rows). The typed-graph helper is test-only; the hosted graph is hand-typed and held to the export by `checkCaseTravel` like the others.
