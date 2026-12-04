# Content sets HFIX-1: the maze biome pick by `hashIndex`, the tile-kind cell rank by a finalised hash; `tile_kinds_demo` re-recorded (as-built)

Branch `hfix` in `Archipelago-CC-wt-hfix`, based on `origin/tapick` `789025a23a` (TAPICK-1, which holds
`procgenCore/hashIndex.js`). The pre-merge tip is `586dd9e59b`; the **merged tip is `b918c2347f`** (main `d21acd8ecc`, see
§ Gates at the merged tip).

⚖ the maintainer, 2026-12-03T16:36:02Z (via the liaison): **"Fix both (Recommended)"**. D1 and D2 are fixed together with one
`tile_kinds_demo` re-record. Furnished rooms go 6 → 5 (Overworld and WhiteCastlePreVaultPeek lose their tiles,
BlackCastleVault gains some), every placed cell moves, and logic is unchanged.
⚖ Planner ruling (planning-9): (a) CROSS-1's floor re-pinned 30 → 15 (test only). See § The red.

## Closure check (first, before editing)

`node scripts/procgen/seedlingDerivedRuleTable.js --print-engine-closure` at `789025a23a` gives engineMd5
`8626ed2f79ca3dd501c2df8e0777e469` (42 files, root `tileSpike/certifyPlaythroughMaze.js`), the brief's md5.
`mazeRoom/mazeRegionBiomes.js`, `mazeRoom/mazeTileKindsGen.js` and `procgenCore/hashIndex.js` are NOT in it.
At the tip the md5 is unchanged and closure ∩ diff = ∅.

## The fixes

- **D1** `mazeRegionBiomes.js` `pickMazeBiome`: `let at = hashIndex(`${seed}:${regionId}`, total)`. Before, it was
  `parseInt(fnv1a32(key), 16) % total`. The key and the weight walk are unchanged. The key goes through `hash32`
  (= `parseInt(fnv1a32(key), 16)`, FNV-1a, the same hash as before), then `fmix32`, then the high bits are scaled to
  [0, total). It is a pure function of (seed, region id, list), with no rng draw. The import moves from
  `contentIdentity.fnv1a32` to `procgenCore/hashIndex.hashIndex`. `hashIndex`'s signature `(key, n)` fits as is.
- **D2** `mazeTileKindsGen.js`: a new exported `cellRankKey(seed, i, x, y) = fmix32(hash32("<seed>:<i>:<x>,<y>"))`
  replaces the raw `hash32` in the slot's cell sort. The sort is unchanged (`a[0] - b[0]`, stable), so ties keep the
  row-major scan order as before. `fmix32` comes through `mazeThings.js`'s existing re-export, so the file's import
  graph is unchanged. `hashIndex.js` is untouched: no new export was needed.

## The preset move (`tile_kinds_demo`, `make-seedling-spiral-room-preset.mjs --state=tile-kinds-demo`)

Only `preset_sidecars` differ. `regions`, `sphere_log`, `procgen_metadata` and every other top-level key are
byte-equal, and `longestShortestPath` is equal in all 9 rooms.

| room | biome before → after | kinds before → after (unchanged entries) |
|---|---|---|
| Overworld | scattered → **classic** | 8 → 0 |
| YellowCastle | classic → classic | 0 → 0 |
| WhiteCastle | scattered → scattered | 8 → 8 (0) |
| BlackCastle | scattered → scattered | 8 → 8 (0) |
| CreditsRoom | classic → classic | 0 → 0 |
| WhiteCastleVault | scattered → scattered | 8 → 8 (1) |
| WhiteCastlePreVaultPeek | scattered → **classic** | 8 → 0 |
| BlackCastleVault | classic → **scattered** | 0 → 8 |
| CreditsRoomFarSide | scattered → scattered | 8 → 8 (1) |

Totals before → after: rugs 15 → 13, pillars 13 → 15, ledges 20 → 12 (dirs before E 9, S 4, N 3, W 4; after N 4, S 4,
E 2, W 2). Inside a room only `tileKinds`, `tiles` and `entry_gates` change. Every `tiles` diff is on a placed
cell, before or after. `entry_gates` is the payload of the placed one-way kinds. All 12 producer states `--check`
rc 0 (spiral, sphere, generated, generated-leaf, -host, -swim, -chestdoor, atlas-host, atlas-location, concept-trial,
meta-trial, tile-kinds-demo). `ci-producer-checks`: 100 run, 0 red, 1 skipped (`plan-seedling-r7-ends-meet` needs
the wasm submodule, which the worktree does not have); the tree is unchanged afterwards. The recipe is the producer
itself (JS, no `Generate.py`), so minimal-spoilers does not apply. Every OTHER preset is byte-identical (its
producer's `--check`).

## The red: CROSS-1's floor (an existing row's floor re-pinned, test only)

`tileKindsDemoWorld.test.js` "CROSS-1 — … ≥ 30 autopaths between two ends step onto one" read **17 of 314** at the
re-recorded preset. The row's comment said "34 at CROSS-1". At `789025a23a` the committed preset gives **53**. The
scratch script below, with temporary env toggles in the two sources (reverted), separates the fixes at seed 3: before
53; D2 only 67; D1 only 16; both 17. **The drop is D1's room set** (ledges 20 → 12), not a weaker preference.

Seed sweep, `TILE_KINDS_DEMO_STATE` at seeds 1..40, old formulas vs new:

| | crossing mean | median | min..max | ≥ 30 | rooms ≥ 3 | furnished mean | ledges mean |
|---|---|---|---|---|---|---|---|
| old (`% total`, raw rank) | 26.8 | 24 | 7..60 | 15/40 | 40/40 | 5.67 | 14.7 |
| new (`hashIndex`, `fmix32` rank) | 26.6 | 24.5 | 5..63 | 15/40 | 39/40 | 5.70 | 14.8 |

**The floor of 30 sat above the median under either formula.** Seed 3's 53 was a high draw. Ruled (a) by planning-9:
the floor is now ≥ 15 with these facts in the row's comment, and the room floor (≥ 3) stays (4 at the tip).

```js
// HFIX-1 scratch: the CROSS-1 count (autopaths between two ends that step onto a ledge) for TILE_KINDS_DEMO_STATE at given seeds.
import { readFileSync } from 'node:fs';
import '../frontend/modules/mazeRoom/mazeRoomLibrary.js';
import { REGISTRY_LIBRARIES } from '../scripts/procgen/reference/registry.mjs';
import { PRESETS, topDownContextOf } from '../scripts/procgen/make-seedling-spiral-room-preset.mjs';
import { TILE_KINDS_DEMO_STATE } from '../frontend/modules/procgenPipeline/presetDefs.js';
import { prepareRunFromState, runPresetHeadless } from '../frontend/modules/procgenPipeline/presetRun.js';
import { nodePackIo } from '../frontend/modules/contentPacks/nodePackIo.js';
import { deserializeMazeWorld } from '../frontend/modules/mazeRoom/mazeRoomEngine.js';
import { routeEnds } from '../frontend/modules/mazeRoom/mazeTileKindsGen.js';
import { findPath } from '../frontend/modules/mazeRoom/mazeAutopather.js';
for (const rel of REGISTRY_LIBRARIES) await import('../' + rel);
const ROW = Object.values(PRESETS).find((p) => p.stateExport === 'TILE_KINDS_DEMO_STATE');
const PACKS = TILE_KINDS_DEMO_STATE.params.exists;
const rj = (p) => JSON.parse(readFileSync(p, 'utf8'));
const PS = Object.assign({}, ...PACKS.map((id) => rj(`frontend/packs/${id}/structure/manifest.json`).entries));
const PC = Object.assign({}, ...PACKS.map((id) => rj(`frontend/packs/${id}/concepts/manifest.json`).concepts));
const passOf = (k) => PS[PC[k].presents].pass;
const seeds = process.argv.slice(2).map(Number);
const out = [];
for (const seed of seeds) {
    const st = structuredClone(TILE_KINDS_DEMO_STATE); st.params.seed = seed;
    const world = await runPresetHeadless(await prepareRunFromState(st, { io: nodePackIo(), ...topDownContextOf(ROW) }));
    let pairs = 0, crossing = 0, ledges = 0, furnished = 0; const rooms = new Set();
    for (const [region, s] of Object.entries(world.rulesJson.preset_sidecars['1']).filter(([, s]) => s.substrate === 'maze')) {
        const tk = s.playable_payload.tileKinds ?? []; if (tk.length) furnished++;
        const oneWay = new Set(tk.filter((t) => passOf(t.kind) === 'one-way').map((t) => `${t.x},${t.y}`)); ledges += oneWay.size;
        const w = deserializeMazeWorld(s.playable_payload); const ends = routeEnds(w);
        for (const a of ends) for (const b of ends) { if (a === b) continue; pairs++;
            const steps = findPath(w, a, { kind: 'tile', x: b.x, y: b.y }, { excludeOtherExits: true })?.steps ?? [];
            if (steps.some((q) => oneWay.has(`${q.x},${q.y}`))) { crossing++; rooms.add(region); } }
    }
    out.push({ seed, crossing, pairs, rooms: rooms.size, ledges, furnished });
}
console.log(JSON.stringify(out));
```

## Tests

- `mazeRegionBiomes.test.js` § HFIX-1 adds two rows:
  - **PIN**: `hash32("3:Overworld") % 3 = 1` vs `hashIndex = 2`, and `"3:BlackCastleVault"` 2 vs 1. The demo setting
    picks classic for Overworld and WhiteCastlePreVaultPeek, and scattered for BlackCastleVault.
  - **THE PAIR LAW**: at totals 2 and 4, the 45 pairs of the demo's 10 region ids over 2000 seeds share a row with
    |P(eq) − 1/n| < 0.06.
- `mazeTileKindsGen.test.js` § HFIX-1 adds two rows:
  - **PIN**: `cellRankKey` = `fmix32(hash32(key))`. Seed `12345:WhiteCastle` slot 0 on an 8×8 floor ranks (6,8) first
    raw and (6,2) finalised.
  - **THE FIRST-RANK LAW**: over 8000 rng states (createRng 12345) every cell ranks first 75..180 times (expected 125).
- Mutation reds, each fix reverted in source alone, over these two files plus `tileKindsDemoWorld.test.js`:
  - D1 → 3 red: PIN (`expected 'scattered' to be 'classic'`), PAIR LAW (`Menu × WhiteCastlePreVaultPeek at total 2:
    P(eq) 1`) and GEN-2 byte-for-byte.
  - D2 → 3 red: PIN (`expected 511358805 to be 3596800413`), FIRST-RANK LAW (min cell 33) and GEN-2 byte-for-byte.
- The byte-for-byte row is re-pinned by the re-record, not edited.

## Rows and gates (pre-merge tip `586dd9e59b`)

- Spoiler `tile_kinds_demo` seed 1: PASS (sourceName `./presets/tile_kinds_demo/AP_1/AP_1_rules.json`).
- `playback-bot-tile-kinds-demo` solo: PASS in 71.9 s, **8 ledge entries**. Control (the before preset swapped in;
  the server served it fresh, 200): PASS, 8 entries. Both runs log 3 `already_checked` warnings (Chalice Home), so
  they are pre-existing.
- `check-sidecar-fields` (ALL PASS, 2502 entries), `generate-procgen-reference --check` (after regenerating the docs
  word census: README.md + docsIndex.js), `check-procgen-docs`, `check-maze-lab`: all rc 0.
- Bounded vitest, 302 files (the derived-preset-roster sweep, 286 default-tier files, plus the maze, procgenDocs,
  bindingContract, documentLibrary and textAdventureContent files): 6093 passed, 2 failed, 4 skipped. All 18 red files
  fail on ENOENT `flashPanel/wasm/builds.json` (worktree without wasm). CI is the truth for those.
- Slow: `scatteredBiomeWorld`, `needsTileKindsWorld`, `oneWayTileKindsWorld`: 10/10.
- Gitlinks 0. No new file under `mazeRoom/` (MAZE_FILES unmoved).
- js-30: no overlap with trains 290–292 or land-axe-arc.

## Shots (`content-sets-hfix-shots/`)

The maze lab (`modules/mazeRoom/lab.html?preset=tile_kinds_demo&region=…&packs=furniture,ledges`), on the worktree's
own server (:8130; owner checked; stopped afterwards). The before shots used the before preset swapped in and then
restored (`--check` rc 0 afterwards).
- `lab-Overworld-before.png` → `lab-Overworld-after.png`: 8 kinds → bare.
- `lab-BlackCastleVault-before.png` → `lab-BlackCastleVault-after.png`: bare → rugs, pillars and a W ledge.

## Docs

`maze.md` covers the cell ranking (`cellRankKey`), the setting (`hashIndex`, with the pair-law reason) and the demo's
counts since HFIX-1. `pipeline-presets.md` adds an HFIX-1 sentence. The README and `docsIndex.js` word census are
regenerated. The history sentences (CROSS-1's 17 ledges and so on) are kept as history.

## What this overturned in the brief

- **§ Gates "an existing row changes status"**: CROSS-1's floor of 30 was fitted to one high draw (53 at the tip; the
  comment's "34" is CROSS-1's own time). A test-only re-floor to 15 was ruled by the planner.
- **§ Gates (bounded vitest)**: the bounded set missed `scripts/procgen/lintGateLabels.test.js` (it reads every
  test's label), and JSUT caught it; see § Gates at the merged tip.
- **§ In scope 1**: no new formula was needed; `hashIndex(key, n)` fits as is.
- The bot row's ledge entries did not drop (8 = 8) even though ledges went 20 → 12.

## Gates at the merged tip

TAPICK-1 landed as train 296, so main = `d21acd8ecc`. One merge into `hfix`: **`b918c2347f`** (parents `586dd9e59b`,
`d21acd8ecc`). The only conflicts were the generated docs census (procgen `README.md`, `procgenDocs/generated/
docsIndex.js`): I took main's side and regenerated (`--check` rc 0). The merge moved only main's changes:
- the 8 hand files' `git patch-id --stable` (vs the base, then vs main) are identical before → after;
- only the 2 census files' patch-ids changed (the counts rebase);
- the diff vs main is the same 10 paths;
- the `mystery-clue-game` gitlink in the merge is main's (`a9b3f64`), so gitlinks vs main = 0.

Local, at `b918c2347f`:
- **The licence, re-proved vs main**: main's preset = the pre-slice preset (cmp), and the tip's = the re-record (cmp).
  Only `preset_sidecars` differ; the rooms are as in the table above; `longestShortestPath` is equal in all 9.
- 12/12 producer states `--check` rc 0. `ci-producer-checks`: 100 run, 0 red, 1 skipped (wasm).
- `check-sidecar-fields` ALL PASS (2514 entries). `generate-procgen-reference --check`, `check-procgen-docs` and
  `check-maze-lab` rc 0.
- Bounded vitest, 303 files (sweep 287 + named): 6136 passed, 2 failed, 4 skipped. The 18 red files are the same set
  as before, all ENOENT `wasm/builds.json`. Slow: 3 files, 10/10.
- The engine closure md5 `8626ed2f…` is unchanged; closure ∩ diff = ∅.
- Train closures ∩ diff **0/53**. Slow closures ∩ diff 3/43 (the three above, run).
- No procgenCore file is in the diff (196 → 196 files). Its one effect there is an import: `mazeRegionBiomes.js` now
  imports `procgenCore/hashIndex.js` (importers 3 → 5, with its test) and no longer `contentIdentity.js`.
- `documentLibrary` importers 18 → 18. Links in the edited docs unchanged (maze 29, pipeline-presets 6, README 40).

CI at `b918c2347f` (the exact tip):
- push: JSUT `47262122055`, unittests `47262122424`, type check `47262121705`, Analyze `47262121877`
- dispatched: `train_only` `47262171191`, TT `47262174346`, ×8 `playback-bot-tile-kinds-demo` `47262177495` (the only
  configured row that reads the preset), survey `route=both shards=12` `47262180874` vs the main control at
  `d21acd8ecc` `47246293988` (same bound)

**Gate miss (mine): JSUT `47262122055` at `b918c2347f` FAILED one row**: `scripts/procgen/lintGateLabels.test.js`
"every finding on the tree today is one the allowlist already knows". It flagged
`mazeRegionBiomes.test.js:159 [name-over-a-roster]` because the new PAIR LAW title typed "totals 2 and 4" while its
body derives `n` from `ids.length`. My bounded set chose its files by the preset roster and the touched modules. The
lint enumerates EVERY test file's labels, so it was never in that set. Fix `1eea4bc754` (test only): the row's lists
are named (`PAIR_LAW_LISTS`, one row per id, weight 1, so each total = its length) and the title interpolates
`${PAIR_LAW_LISTS.map((ids) => ids.length).join(' and ')}`. The body is unchanged. `git diff --name-only b918c2347f
1eea4bc754` = `mazeRegionBiomes.test.js` only, so the dispatched rows at `b918c2347f` are QUOTED for the final tip.
Local: `lintGateLabels.test.js` + `mazeRegionBiomes.test.js` 38/38.

Results (dispatches at `b918c2347f`; push runs at the final tip **`1eea4bc754`**):
All green (read once):
- **ut** `47266119402` success at `1eea4bc754`.
- **JSUT** `47266119631` success at `1eea4bc754`: suite **32472 passed, 0 skipped, 0 failed** (3 shards); slow battery
  474/474.
- **train_only** `47262171191` success, 3/3 shards: 18 + 18 + 17 = **53 files, 46 + 63 + 57 = 166 tests**, all
  passed. Every other job was skipped by design.
- **TT** `47262174346` success, every job green. HEADROOM OK in every batch:
  - incremental 116.6 / 112.9 s of 600 (19%)
  - fast 170.7 / 167.3 s (28%)
  - playback-bot 250.9 s (42%)
  - seedling-wasm 272.2 s (45%)
  - seedling-js 341.2 s (57%)
  - seedling-js-solver 179.0 s (30%)
  - apworld 155.4 s (26%)

  (Where two figures are given, they are the bundled and unbundled runs.)
- **×8** `playback-bot-tile-kinds-demo` `47262177495`: **Rate: 8/8 passed**.
- **Survey** `route=both shards=12` `47262180874` vs the main control `47246293988` (`d21acd8ecc`), both through 4.2
  (the frontier's own bound, the same in both): route-only 29/29 SOLVED in both; full 42/42 SOLVED in both. Every step
  has the same verdict (SOLVED) in tip and control. Every shard rc=0 in both.
