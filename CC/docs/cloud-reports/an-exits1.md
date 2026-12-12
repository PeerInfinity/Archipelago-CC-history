# AN-EXITS-1 — explicit exit nodes between regions (as built)

Slice of the ActionNodes arc. Worktree `Archipelago-CC-wt-an-exits1`, branch `an-exits1` on the fork, base
`c177518ed8` (origin/main, train 383). Rulings: ⚖ the maintainer 2026-12-11 (finding 208: a separate exit node per region
transition, its cost the transition's; no transition by selecting an action elsewhere; no move charged unasked; the
route dialog "As described"), ⚖ the maintainer 2026-12-12 6b145caa (no backward compatibility), planner D1–D5 GO, and the
short-route rule ⚖ the maintainer 2026-12-12 47991a09 (18:14:30Z), *"Same as today: refuse (Recommended)"*: a short route is
[OK] in both modes, nothing queued (the package's "Loop mode queues it" parenthetical was wrong; disclosed and confirmed).

## Commits

| SHA | What |
|---|---|
| `ff495bd814` | gitlink `frontend/modules/mystery-clue-game` 43b6fcc42d → 552f912962 (its own commit; hunk OK'd by mpa-4; 552f912 is an ancestor of the game's origin/main) |
| `4b3afa9f0f` | the ActionNodes change, its pins, docs, the recompiled Last Tide preset (40 files, +2932 −663) |
| `df6f6ae1bc` | the exit payload declared: sidecar fields (kind `exit`, `from`/`to`/`to_name`; the node fields carried empty, as the `case` payload's), rules.schema.json `travel` = `{start, exits[{from,to,cost≥1,label?}]}`, presets/registry regenerated |

`git merge-tree --write-tree --name-only origin/main df6f6ae1bc` → clean (origin/main = c177518ed8).

## What was built

- **Data.** `travel: {start, exits: [{from, to, cost, label?}]}`, one exit per direction. Refused by name:
  `travel-old-field` (the old `cost` / `between`), `travel-exit-self`, `travel-exit-duplicate`,
  `travel-exit-unknown-region`, `travel-exit-id-taken`, `travel-region-unreachable`, `travel-xp-effect` (D2: a
  world with regions needs `xpEffect: none`). `travel-region-no-exit` is a warning. Cost ≥ 1, no default; label
  defaults to "Go to {region}".
- **Exit nodes (D1).** AP region `go_<from>_<to>`, no location, joined to the start node both ways by True;
  payload kind `exit`; `loop_costs[p].regions[<exit>].actions.act = cost`. The Last Tide: 13 locations before and
  after (same names), no item or location rule moved, seed-1 placement unchanged; +6 regions, sphere 0 opens them.
- **Model / search / planner / bot.** No price includes a way. `whyNot` refuses a node elsewhere (`elsewhere`,
  "{Region} is not where you are."). One path between two regions: cheapest, then fewest moves, then exit order
  (`pathBetween`, the game's). Successor = cheapest path to the node's region, then the node (D2: exact while a
  move has no effect beyond time and place). The bot queues each move as an `act` on its exit node.
- **Click (D4, D5).** `routeDialog.js` (pure line model + DOM; `lastRouteDialog()`), `performNode` asks through
  `deps.askRoute`. Accept: Loop mode queues each move (`act {exit, label, regionName}`) then the action; outside it
  `moveNow` then `actNow`. No way: "There is no open way to {region} yet." [OK]. Short of the whole route: the lines,
  the total, the click's refusal, [OK], in both modes (⚖ the maintainer 47991a09). Card: own price, judged after the route; exit
  card: label + cost.
- **Record (D3).** `mysteryMoves {loop: [[region, at, k]]}` kept apart; `mysteryRecordOf` merges `{move, at}` in
  act order. `mysteryVisits` and the papers stay visits-only.
- **Old entries.** The gate deletes a stale `params.travel` before Loops prices the entry (never charged), then
  judges the act as usual. No S-new string.
- **Not changed.** The `shared` submodule. `actTravelOf` (shared/procgen/loopCustomActions.js) is left in place and
  is dead for new entries.
- **Docs.** action-nodes.md § Regions and exits (incl. the line: limiting loops to cheapest paths loses nothing
  only while a move has no effect beyond time and place), mystery.md's record shape, regenerated docsIndex.

## Pins

- Multi-move path pin (actionRegionsCase.test.js): synthetic 4-region export (town↔yard unlisted; quay→yard 3
  direct vs quay→lane→yard 1+2 with the lane path's first exit earlier; costs differing each way): host paths =
  game `pathBetween` on all 16 ordered pairs; every game `loops()` record replays in the model at the same `at`; the
  host's routed plans = the game's records, and `replay()` takes each whole. The same two-way pins on Last Tide.
- "Move, no visit, move back": game `replay` ok, spent 3, here quay, spents [1,2,3]; the model and runtime agree.
- mpa-4 (a): moves after the same k keep array order; merged order = `at` order.
- mpa-4 (b): runtime-made record `[{move:town,0},{visit:ask_secretary,1},{move:quay,2},{move:town,3},
  {visit:chairman_no,6}]` → game `replay`: `{ok:true, spent:7, here:'town', made: === record}`.
- Click flow (nodeRouteClick.test.js, 9 tests); 13-locations pin on the committed preset; random-graph logic vs a
  full-state reference that walks every exit (300 seeds).

## Mutations (each red, restored byte-identically, md5 checked)

| Mutant | Red |
|---|---|
| M1 travel folded into perform's price | 1 (no price includes a way) |
| M2 "fewer moves" dropped from the tie-break chain | 5 (incl. 3 multi-move-pin rows) |
| M3 an exit recorded as a visit | 4 (exitsRecord ×3, Last Tide record) |
| M4a self-exit accepted | 1 |
| M4b duplicate direction accepted | 1 |
| M4c unreachable node region accepted | 1 |
| M5a validator reads old cost/between silently | 2 |
| M5b case reader reads old cost/between silently | 2 |
| M6 an exit given a location | 3 |
| M7 (planner D2) xpEffect refusal dropped | 1 |

## Deltas worth knowing

1. `units-before.strings.json`: only Last Tide's entry re-recorded with the printer (22 keys gone: `.travel` lines;
   12 changed: whyNot says "{Region} is not where you are.", plan texts list move labels; 72 added: exit cards).
   Plan-text hop counts rose (ask_secretary 1 → 3): the route now goes through the exit node and back by the start
   node (free Layer-A hops); the move itself is the one charged act. Strings signed off by mpa-4.
2. The old "a counts-only key is wrong somewhere" sub-check measured 0 of 5,900 at 3,000 seeds under exits; replaced
   by "the search keeps one count vector at two positions on some graph" (comment records the 0).
3. Region Graph: exit nodes sit in their from-box; the quay box re-measured 197×167 (was 94×167); the
   area-vs-base comparison dropped as no longer comparable; members-apart now over every pair.
4. Last Tide graph `mystery.version` → a3c54de0eb2a; `fixtures/travelUnits.js` → `fixtures/exitPath.js`.
5. **CI caught what the bounded local runs did not** (first tip 4b3afa9f0f, JSUT 49007570621, headless procgen gates
   shard 1, gate `sidecar-fields`: 48 FAILs on the six exit payloads — undeclared `from`/`to`/`to_name`, kind `exit` not
   in the enum, `limit`/`requires`/`results`/`after` missing); locally `jsonSchemaCheck.test.js` was red too (the rules
   schema still described `travel {cost, between}`). Fixed in df6f6ae1bc. ⚠ Lesson: a new payload KIND owes the
   substrate's `sidecarFields` and `rules.schema.json`; run `check-sidecar-fields.mjs` and `procgenCore/` before push.
6. A defect the new click tests caught before commit: a blocked plan carried no `nodeId`, so the short dialog's
   action line read ": 0 h". Fixed (performNode passes the clicked id).

## Gates

Local (bounded, --maxWorkers=3): 186 files / 3847 tests green; `node --check` on actionNodesMysteryTests.js;
`action-nodes-compile.mjs --check` (8 presets byte-identical); `generate-procgen-reference.mjs --check`.

CI at the exact tip `df6f6ae1bc` (all green):

| Gate | Run | Result |
|---|---|---|
| ut | 49012338495 | success |
| JSUT | 49012338476 | success — default shards 11849 + 11985 + 10877 = 34711; slow 59 files / 538 (= base); headless procgen gates incl. sidecar-fields green |
| TT (dispatched) | 49012343918 | success — regression 65/65; every on-push batch incl. **playback-bot** green; HEADROOM OK on all (max seedling-js 51%, playback-bot 33%) |
| repeat ×8 an-mystery-noon-bell-record | 49012346063 | Rate 8/8 |
| repeat ×8 an-mystery-closing-film-record | 49012356291 | Rate 8/8 |
| repeat ×8 an-mystery-last-tide-record | 49012358587 | Rate 8/8 |
| repeat ×8 an-mystery-count-at-ten-record | 49012360784 | Rate 8/8 |

Per-file JSUT delta vs base run 48848064986 (the train push AT c177518ed8; main's own run skipped as already green):
34661 → 34711 (+50), files 1728 → 1730; only `actionExitsRecord` (new, 6), `nodeRouteClick` (new, 9), `actionLastTide`
21→23, `actionRegions` 43→67, `actionRegionsCase` 16→25 differ. No other file changed count.

First tip `4b3afa9f0f` (superseded): TT 49007631099 green, ut green, repeats 49007633664/…636066/…638462/…640922 all 8/8;
JSUT 49007570621 red on sidecar-fields (delta 5 above).
