# seedling-fidelity-leveltiles — the delivered L3 and L37 arrivals can step off their exit

Cloud BUILD session for the Seedling model-fidelity arc (planner `seedling-fidelity-planning-38`).
Licences: ⚖ the maintainer 2026-12-20 (L3: answer 00059293; L37: answer 97fe4a70; build GO the same day).

## 1. SHAs

| What | SHA |
|---|---|
| Start (origin/main at session start, re-measured: unmoved) | `6318824a18b6b79e4fdf932296782d45f50e994a` |
| Branch | `claude/seedling-level-exits-0mc32x` |
| commit 1 — the `tile` op | `ff0216b65367612b5732c4c37539580703e0d011` |
| **commit 2 — L3** | **`c2bcc51a8a2bc9a5f95eaa0dca97415889c9dd5b`** |
| **commit 3 — L37** | **`75099d8ca59b5475918301ca215f3d6d217f4401`** |
| model rows, probe, game witnesses | `a35a292f297af14dc1c320411eae4d0c42465406` |
| procgen reference index regenerated (the new probe) | `fdb7defadc01853e9df37cd9983ce29acaa7b78d` |
| moonrock oracle re-recorded on the new delivery (p4g) | `133e6464cb76c26f2b794e0b7d2462f8e590fbf6` |
| Head | this report's commit (the one after `133e6464`) |

origin/main has since moved to `7ae3ba05` (5 trains: nes-rom-s15, timer-future, lab-maze-pull-edits,
slow-row-limit, hand-rule-check-pulls). None of them touches `seedlingSetPatches.js`, `seedling-map.json` or
`levelSetExporter.js`. Not merged here: the planner lands this branch.

## 2. The answer

**Both arrivals leave, in the real game and in the model, with no death.**
- **L3:** from the L11 landing on `teleporter@96,128`, bare inventory, the player steps right onto the new floor at
  (7,8), then left onto the exit. They cross to L11 at t12 and land at (40,24).
- **L37:** from the L97 landing on `stairsdown@576,144`, bare inventory, the player steps up onto the new floor at
  (36,8), then down onto the stairs. They cross to L97 at t13 and land at (40,40).

Every game tape is a tick-for-tick MATCH with the model on the same records. The other tapes:
- The Dark Suit leaves L37 by west, east and south.
- A Sword dash from L37's north ground no longer reaches the stairs. The player dies in lava at t45 and respawns
  short of the new walls. In today's room the same tape crosses into L97 at t26, in the game too.

**No STOP.** Every change is exactly the six licensed cells:
- No exit, check or rule changed in the hand-written data. The table touches only `tiles` cells.
- No route was lost: the survey steps and the L40 solves are byte-identical (§7).
- The acceptance output is unmoved (§8).

The things a player would notice in the regenerated rules are the ones the brief predicted:
- The L37 stairs region re-keys `level_37__r9c36` → `level_37__r8c36` (§6).
- The two bare-inventory legs become passable.

Those changes come with regeneration, and regeneration belongs to the rules planner.

## 3. The tile op (`frontend/modules/seedlingDemo/seedlingSetPatches.js`)

A row is `{id, level, op: 'tile', layer, cell: {x, y}, before: [tx, ty], after: [tx, ty], why}`. The constructor
is `tileRow(id, level, layer, x, y, before, after, why)`, which freezes the row. x and y are in tiles; tx and ty
are in px, exactly as the atlas stores `[x, y, tx, ty]`. The contract is the file's existing one:
- **Idempotent.** A cell already at AFTER returns `{record, applied: false}`; that is the same record, not
  re-applied.
- **Refuses by name** in these cases, each error naming the patch id, the level and what it found:
  - the cell holds neither BEFORE nor AFTER ("…neither the BEFORE … nor the AFTER …; the extract moved under the
    patch");
  - the record has no `layers`;
  - the layer name matches 0 or 2 or more layers ("holds N layer(s) named …");
  - the cell has 0 or 2 or more tiles in that layer ("holds N tile(s) at layer … cell (x,y)");
  - the row is malformed (layer, cell or pair shape).
- **Returns a copy and never mutates.** It copies the record, the `layers` container (an array, or an object with
  its keys preserved), the one layer and its tile list. Every other layer is shared by reference and left untouched.
- **General.** Any level, any layer named by its `.name`. Nothing about L3 or L37 is built in.

Tests (`seedlingSetPatches.test.js`, describe "the `tile` op", 4 rows):
- copy and isolation (the input is deep-equal before and after; the other layers are the same objects);
- idempotence (applying twice gives the same record; the second application is not applied);
- every refusal by name;
- the frozen row.

Level rows:
- **L3:** cell diff `7,7:32→48`, `7,8:48→96`.
- **L37:** cell diff `35,8:304→272`, `36,7:304→272`, `36,8:304→288`, `37,8:304→272`. The neighbours are still lava,
  the `cliffsides` layer is untouched, and no cliffside stands on the four cells.
- The table's id order and its slice pins.
- `PATCHED_ROOMS` gains 3 and 37.
- The built-in map (`seedling-map.json`) still holds the vanilla L3 and L37 tiles.

Delivered set ids:

| Set | Id |
|---|---|
| Vanilla, base | `seedling-vanilla-record-23510f80` |
| Vanilla, + L3 | `c6d92022` |
| Vanilla, + L3 + L37 | **`7b1d4437`** |
| AP-rewritten, on the `?rules=` page (base `…93f13131`) | **`seedling-ap-record-cf2f9f98`** |

32/32 tests pass.

Before writing, the tiles were re-measured at base `6318824a18`. They match the brief, and so does tile type 15,
Dark Stone (tx 272): `Tile.as` lists it as Solid.

## 4. The recordings (real game: wasm `seedling_bot_ap_p4h`, the build the presets name)

Instrument: `node scripts/procgen/probe-seedling-leveltiles.mjs --control --out=frontend/modules/seedlingDemo/fixtures/leveltiles-witness`.
It takes the box lock and opens one fresh page per tape. The run reported `ALL CHECKS PASSED` and BOOT-RETRIES 0.

On the app page (`?rules=./presets/seedling_playthrough/AP_1/AP_1_rules.json`), the delivered set was read back
(`deliveredSet`), and the game's `botLevelSet().mounted` matched it: `seedling-ap-record-cf2f9f98`. Its rooms 3 and
37 hold all six retiled cells. Every tape's tick 0 sat at its boot.

| Tape | Page / set | Boot, items | Keys | Game outcome | Model on the same records |
|---|---|---|---|---|---|
| L3-exit | app, cf2f9f98 | L3 (96,128), none | the solver's: right off the exit (step-off), then left | tick 0 [0,3,104,136]; **→ L11 at t12, at (40,24)**; no death | **MATCH** (13 obs) |
| L37-stairs | app, cf2f9f98 | L37 (576,144), none | the solver's: up (step-off), then down | tick 0 [0,37,584,152]; **→ L97 at t13, at (40,40)**; no death | **MATCH** (14 obs) |
| L37-suit-west | app, cf2f9f98 | L37 stairs, Dark Suit | left ×104 | ends (522.05,152) on tile (32,9) tx 80, ground; no death, no crossing | **MATCH** |
| L37-suit-east | app, cf2f9f98 | L37 stairs, Dark Suit | right ×72 | ends (630.4,152) on (39,9) tx 288, ground; no death | **MATCH** |
| L37-suit-south | app, cf2f9f98 | L37 stairs, Dark Suit | down ×72 | ends (584,202.9) on (36,12) tx 288, ground; no death | **MATCH** |
| L37-dash | app, cf2f9f98 | L37 (544,80), Sword | hold down t0–60; primary at t6, t8, then every 5; right t12–27 | **does NOT reach the stairs, no L97**; dies in `lava@560,112` at t45, respawns at (552,88) | **MATCH** (the death too) |
| L37-dash-control (optional, backlog) | bare page, today's L37 (c6d92022) | same | same | **the game CROSSES to L97 at t26** (then L96 at t32, L82 at t38) | MATCH through the L97 crossing; the whole stream first diverges at t39, in L82 |

Evidence: `frontend/modules/seedlingDemo/fixtures/leveltiles-witness/{L3-exit,L37-stairs,L37-suit-west,L37-suit-east,L37-suit-south,L37-dash,L37-dash-control}.json`.

`fidelityLevelTiles.test.js` re-plays every witness on the model and pins it.

**About the deaths:** `dead_frames` is not a death count. It is the frames the tape clock skips (fades and
crossings), and a clean crossing gives 40. A death is read as an in-level position jump (a respawn). Each tape's
jumps must equal the model's `playerDeaths`, tick for tick. Only the delivered dash has one.

**About the item arms:** the `?rules=` page holds the game's item flags to the AP inventory, so a tape's
`seam.items` is dropped there. The suit and dash arms therefore grant the AP item first
(`addItemToInventory('Dark Suit' | 'Progressive Sword')`), and the probe checks `botStatus.items` holds the flag.
Without that grant, the first attempt drowned the player and diverged at t9/t10.

## 5. Tests — which room, moved or not

| File | Room it describes | Moved? | Why |
|---|---|---|---|
| `seedlingSetPatches.test.js` | the delivered set | **yes** | the new op, the L3/L37 rows, the ids, `PATCHED_ROOMS`, the set ids. The earlier-edit controls now start from the table without tile rows (`noTiles`) |
| `seedlingEditorE1.test.js` | the delivered set's digest | **yes** | `IDENTITY_DIGEST` 476f8944… → `9367f137d59cd489343e5f7f7fa576864155a03f0b555221389ff1949f621240`, with a ⛓ note |
| `fidelityMoonrock.test.js` + `fixtures/moonrock-oracle.json` | the delivered set (L32 moonrock) | **yes** (ids only) | re-recorded on p4g with all four variants and both worlds; the 15 arms are identical apart from the mounted ids (delivered `7b1d4437`, approved `4f6bcc48`, off-stairs `507ed49a`, unpatched `1040ace1`) |
| `fidelityLevelTiles.test.js` (**new**, 14 rows) | the delivered L3/L37 **and** today's L37 (control) | new | D1: the solver's rows; D2: every witness equals the model, with its deaths; D3: the suit arms reach ground, and the dash crosses today but not on the delivery |
| `scripts/procgen/boxLock.test.js` | — | **yes** | the new browser probe is on its guarded list |
| `procgenDocs/generated.test.js` | — | regenerated index | the probe is a new instrument |
| `fidelityStepOff.test.js` (`3\|96\|128`, `37\|576\|144` SOLVER_ROWS; L3 pocket rows) | **vanilla** (`SRC = atlasLevelSource()`, the built-in map) | no, and right | this change does not edit the built-in map; these rows still describe the vanilla closed pocket and its refusals |
| `fidelityFireBreak.test.js:158` | vanilla (built-in) | no, and right | same |
| `seedlingCanCross.test.js:58` | vanilla (built-in) | no, and right | same |
| `jsRuntimeArrivalOnDoor.test.js:248-277` | vanilla (raw `seedling-map.json` via `indexLevels`) | no, and right | same |
| `seedlingArrivalSpawn.test.js:79` | vanilla (raw map; spawn arithmetic) | no, and right | same |
| `mazeRoom/tileArrival.test.js:124` | the **generated** `seedling_playthrough_maze` preset and `seedling-playthrough.json` | no, today | it reads generated files that lag the patch; its `PAD_LANDINGS` row `level_11__r0c2 -> level_3__r8c6` is a candidate to move at regeneration (§10) |
| `fidelityL25ApItem.test.js` | the delivered set (L25) | **RED, left red** | it pins the oracle's `delivered_set` (`…93f13131`) and `vanilla_set`. Re-recording failed for a reason that already exists at base (§10). Not hand-edited |
| `seedlingAtlasDerivation.test.js` E5 | the generated atlas and preset | **RED, left red** | a generated file lags the patch (§10) |

**Hammer's request** (a closed one-cell pocket for tests that only need one): no test needs a new fixture. Every
pocket row reads the built-in map, which this change does not edit. They keep the vanilla L3 pocket and their
coverage.

**The firebreak witness** `fixtures/firebreak-witness/firebreak-l3-pocket.json`: **KEPT.** It was recorded on
the built-in map (`probe-seedling-fire-break.mjs` mounts no set), so it pins the vanilla L3. Its test reads the
built-in map too.

## 6. The old region name `level_37__r9c36` (→ `level_37__r8c36` at regeneration)

Measured with `rg -a -c`. L3's region does NOT re-key: (6,8) is still first in scan order, so it stays
`level_3__r8c6` and gains one cell.

**Generated** (the rules planner's regeneration):

| File | Hits |
|---|---|
| `frontend/presets/seedling_playthrough_maze/AP_1/AP_1_rules.json` | 19 |
| `frontend/presets/seedling_er/AP_1/AP_1_rules.json` | 18 |
| `frontend/presets/seedling_playthrough/AP_1/AP_1_rules.json` | 12 |
| `frontend/presets/seedling_playthrough/AP_14089154938208861744/…_rules.json` | 12 |
| `frontend/presets/seedling_playthrough/AP_14089154938208861744/…_sphere_log.jsonl` | 1 |
| `worlds/seedling_playthrough/Regions.py` | 5 |
| `worlds/seedling_playthrough/_worldgen_sidecars.json` | 4 |
| `worlds/seedling_playthrough/Rules.py` | 2 |
| `worlds/seedling_playthrough/_worldgen_rules.json` | 1 |
| `frontend/modules/flashPanel/atlases/seedling-playthrough-derived-rules.json` | 2 |
| `frontend/modules/flashPanel/atlases/seedling-playthrough.json` | 4 (as `r9c36`) |
| `frontend/modules/flashPanel/atlases/seedling-subregion-partition.json` | 1 (as `r9c36`) |
| `scripts/procgen/seedling-derived-rules-expected.json` | 1 (as `r9c36`) |
| `scripts/procgen/seedling-derived-rules-expected.rule-k-dstar-on.json` | 1 (as `r9c36`) |

**Hand-written:**
- `scripts/procgen/fixtures/divergence-door-leg-keys.json:345`: the leg
  `level_37__r9c36 <- in_L97_32_16 -> exit:out_stairsdown_576_144`. It is a fixture derived from the rules, so it
  is re-recorded after regeneration.
- `frontend/modules/seedlingDemo/seedlingSetPatches.js`: one doc comment (mine), which names the re-key.
- `CC/docs/region-map/` historical dumps, each holding 5 or 7 hits. These are records and should not be edited:
  - `step2-dumps/before/seedling_playthrough/S1–S6.json`
  - `region-graph-checks-dumps/before/seedling_playthrough/S1–S7.json`
  - `region-graph-checks-dumps/after/seedling_playthrough/S1–S7.json`
- No test names the region.

**Where a player sees a region name** (from reading the code, not on screen):
- the Regions panel (one block per region);
- the Flash panel's Teleport "Region:" dropdown (`flash-panel-tp-region`);
- the region-graph and path-analyzer panels;
- the maze room built from the `seedling_playthrough_maze` preset.

After regeneration, each of these shows `level_37__r8c36` where it showed `…r9c36`.

## 7. Sweep legs, survey steps, L40

**Legs, by key** (`divergence-door-leg-keys.json`, derived from the current rules):
- `level_3__r8c6 <- in_L11_32_0 -> exit:out_teleporter_96_128`: **key unchanged**. Today it fails bare. On the
  delivered room it passes bare: the model row in D1, and the L3-exit game tape.
- `level_37__r9c36 <- in_L97_32_16 -> exit:out_stairsdown_576_144`: **re-keys** to `level_37__r8c36 …` at
  regeneration, and passes bare (the L37-stairs row and tape).
- The other L3 legs (`level_3__r0c4 …`, lines 56–65) and the other L37 legs (`level_37__r0c18` ×2,
  `level_37__r12c6` ×4) do not use the retiled cells. No change is expected; not re-swept here (the sweep needs the
  regenerated rules).

**Survey steps** (`node scripts/procgen/survey-seedling-route.mjs --through=end --only=12,106,127,129,199,217`, run
at head and in a scratch worktree at base; the survey reads `patchedMapDocument`, i.e. the delivered rooms). Every
row is **byte-identical apart from `ms`**:

| Step | Level | Ticks, base → head | Decisions |
|---|---|---|---|
| 12 | L3 | 152 → 152 | 2 |
| 106 | L47 | 300 → 300 | 1 |
| 127 | L64 | 150 → 150 | 3 |
| 129 | L61 | 303 → 303 | 2 |
| 199 | L37 | 780 → 780 | 1 |
| 217 | L37 | 767 → 767 | 1 |

The brief's "may move in ticks" did not happen: none of these routes crosses the six cells.

**L40 work units.** I did not find the wand packet's exact inputs. Measured instead:
`record-seedling-solve.mjs --requests=<fixture> --id= --rooms=delivered --dry --first-ask-only` on two committed
L40 captured requests, at head and at base (scratch worktree), on the committed seed-1 delivered set (the set this
change edits):

| Request | Base work / ticks / answer | Head work / ticks / answer |
|---|---|---|
| `hammer-l40-flip/leg377-l42-l40-request.json.gz` | 615 / 1438 / `909da7f220cf` | **615 / 1438 / `909da7f220cf`** |
| `hammer-pit-west/leg403-l40-l43-request.json.gz` | 412 / 479 / `71f38886f972` | **412 / 479 / `71f38886f972`** |

The budget is 640 in both. The L40 solves are unchanged.

## 8. Acceptance md5 and vitest

**Acceptance md5** (`node scripts/procgen/batch-seedling-acceptance.mjs 2>/dev/null | md5sum`):

| Where | md5 |
|---|---|
| Base `6318824a18` (scratch worktree) | `9163af91ef3d07a1070acf77d7f12ac3` |
| `ff0216b6` | `9163af91ef3d07a1070acf77d7f12ac3` |
| Head `133e6464` | **`9163af91ef3d07a1070acf77d7f12ac3`**, unmoved; the full outputs are equal |

**Bounded vitest** (`npx vitest run --maxWorkers=3 <list>`, the list guarded against being empty). 63 files:
- every importer of `seedlingSetPatches` / `levelSetExporter` / `vanillaRecordSet` / `patchedMapDocument`;
- the brief's candidate files;
- `fidelityLevelTiles.test.js`, `boxLock.test.js`, `procgenDocs/generated.test.js` and `fidelityMoonrock.test.js`.

Train files were excluded. Results:
- **61 files passed, 2 failed; 1559 tests passed, 2 failed.**
- The 2 failures are the ones in §5/§10: `fidelityL25ApItem` (the oracle ids) and `seedlingAtlasDerivation` E5 (a
  generated file lags).
- Not run: `hammerL98L99.train.test.js` and `hammerWallFlyerDrillKill.train.test.js`, two train-tier importers. A
  run wanted at the tip:
  `gh workflow run unittests_frontend.yml -R PeerInfinity/Archipelago-CC --ref claude/seedling-level-exits-0mc32x -f train_only=true`
  (I cannot dispatch CI.)

Other checks:
- `node --check` on every touched `.js`/`.mjs`: clean.
- `npx vitest run scripts/test/no*References.test.js`: 2/2.
- `node scripts/procgen/check-procgen-help.mjs` (with the new probe tracked): ALL PASS, 579 instruments.
- The bootstrap gave `READY` (one pip line FAILED on an EOF at an input prompt, harmless here). Every submodule was
  initialised, including `flashPanel/wasm` (p4d, p4g and p4h present). Node v22.23.5.

## 9. What the brief got wrong (measured)

1. **The dash keying is one tick early.** The brief's keying (primary at about t7, t9, then every 5; right t13–27)
   does not cross today's L37 on the model: the player sinks at (576.8,137.8). A grid search over 108,900 tapes
   (start x 536/544/552, first press 2–12, gap 1–4, period 3–7, right start 6–20, right end start+4…+24 step 2)
   found 253 that cross today and **0 on the delivery**. A random search of about 95k found 0 in both rooms. The
   tape used, primary at t6, t8 and every 5 with right t12–27, crosses today at t26, in the model **and in the
   game**.
2. **On the `?rules=` page, items must be granted as AP items.** The page holds the game's flags to the AP
   inventory, so a tape's own items are dropped (§4).
3. **The candidate tests do not move.** Every one but `tileArrival` reads the built-in vanilla map; `tileArrival`
   reads generated files (§5).
4. **L3 does not re-key.** Only L37's stairs region does (§6).
5. **Survey steps 12, 127, 129, 199 and 217 and route step 106 did not move** (§7).
6. **The firebreak witness is not affected.** It was recorded on the built-in map (§5).

## 10. Residue and hand-overs

| To | Row |
|---|---|
| **rules planner** | Regenerate from this SHA. ⚠ The producer **throws** until the derived-rule table is re-derived: `make-seedling-playthrough-rules.mjs` (via E5) fails with `derived-rule table: level_97\|level_97 -> level_37__r9c36 names no element of the compiled document`. `seedling-playthrough-derived-rules.json` and `scripts/procgen/seedling-derived-rules-expected*.json` hold the old name. |
| rules planner | **E5** (`seedlingAtlasDerivation.test.js`, "rebuilds the committed atlas and its preset byte for byte") is red ONLY because generated files lag the patch. Left red. |
| rules planner | After regeneration: the presets, maze copy, ER, `worlds/seedling_playthrough/`, partition and atlas (§6). Check `mazeRoom/tileArrival.test.js` `PAD_LANDINGS` (`level_11__r0c2 -> level_3__r8c6`). Re-record `scripts/procgen/fixtures/divergence-door-leg-keys.json` (the L37 key re-keys). Re-sweep the two legs: both should pass bare. |
| **js / hammer** | `fidelityL25ApItem.test.js` ("the oracle is the probe's, on p4g…") is RED. It pins the oracle's set ids (`delivered_set` `…93f13131`, `vanilla_set` `…23510f80`), which this change moved. Re-recording with its probe fails the probe's own check, "the model takes the delivered apitem" (`takenAt` null), and the model drifts at t45 in L25. **That model failure is already there at base `6318824a18`**: I measured it in a scratch worktree. The game side is fine: the apitem is taken and `{25,0}` is cleared, and the VANILLA control passes at 0 px. The oracle was not hand-edited. The id-only change is mechanical once the model takes the item again. |
| hammer | None needed: the solver leaves both pockets with its existing ladder (`step-off`, `walk`). |
| js (backlog) | Dash fidelity after a chain of crossings: on today's L37, the model and game agree through the L97 crossing at t26, then L96 at t32 and L82 at t38. The stream first diverges at t39, in L82. Not this slice's question; the witness is `L37-dash-control.json`. |
| js (backlog answer) | **The real game does cross today's L37 stairs by the Sword dash** (t26 from (544,80)). The new walls close it: game and model agree. |
| CI (not dispatchable here) | A train-tier run at the tip (command in §8). The push run at the tip for the suite number: `node scripts/procgen/ci-vitest-summary.mjs <head-sha> --wait`. |

Residue: none. The dev server (by PID) and the scratch base worktree are removed. The box lock is free. Nothing was
written outside the scratchpad and the tracked files listed in §5. `PERSONAL_INFO_GUARD` was not used.

## As-built record (added at harvest, 2026-12-21)

Landed on main as train 504, `2abf3412b7ff280651622ae3cf077e1c1236578a` (tree equal to `rules-checker-tiles` `61b3dbc7cbddd45e7ee941b1c0f524bf5f5af424`), together with the rules planner's checker fixes and the regenerated rules files.

Added after this report: the L25 oracle (`c73cbb877b`) and the Bob and Descent recordings (`c55fdd19ad`) re-recorded on p4g, only the delivered-set ids moved; `probe-seedling-bobiframe.mjs` now models the build it plays.

Checked at the landed tree: survey 50803073547, 0 of 71 steps moved. Sweep 50817628617, 17 legs in L3/L37: 13 solved with unchanged ticks, one refused leg (59) now solved in 12 ticks with 0 hits, three refused before and still refused, none lost.
