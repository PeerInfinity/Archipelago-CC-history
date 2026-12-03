# Content sets HSWEEP-1: other hash `% n` picks — three defects outside the maze things and the text adventure

As built. A probe only: nothing was changed or committed in Archipelago-CC, and no preset was re-recorded.
Measured at `origin/main` `06ff24b174` (submodules: shared `25e7034`, bulletml-dodge `97b0db2`, mystery-clue-game
`623de26`), in the worktree `Archipelago-CC-wt-hashsweep`. The scratch scripts are below (§ Scripts); none is committed.

⚖ the maintainer, 2026-12-03T16:14:03.581Z (via user-decisions-liaison-9), Q2 "Next": **"Sweep for other % n picks"**.

## Why even n is a hard tie (the mechanism, so the table reads)

FNV-1a is `h = (h ^ byte) · P mod 2³²` with P odd. Reduced mod 2^k, every step stays inside mod 2^k, so
`hash32(key) mod 2^k` depends only on the low k bits of each byte. Two keys with the same head and different tails
therefore have a difference mod 2^k that the head (the seed, the rng state) cannot change. At k = 1:
`hash32(key) % 2` is the XOR of the bytes' low bits, so two regions of one world are EITHER always on the same side OR
always on opposite sides, whatever the seed. That is TPICK-1's tie, and any even n inherits it through its factor 2^k.
Odd n escapes the exact arithmetic (2³² ≡ 1 mod 3), but it still clusters when keys end in a counter.
The HIGH bits have the mirror defect: the last step is `(x ^ c) · P`, and P = 2²⁴ + 403, so changing the last character
by δ moves the top byte by about δ. Keys that differ only in a trailing digit land in a ~δ/256 window of [0, 1).
`hashIndex` (`floor(fmix32(h) · n / 2³²)`) fixes both, because fmix32 spreads every input bit.

## The sweep

How: `rg -a` / `git grep -a` over every tracked `.js/.mjs/.cjs/.py` (submodules included; `worlds/`, `frontend/libs/`,
`frontend/external/`, `frontend/presets/`, `vendor/` and test files excluded):
1. the definitions of every hash-like function (hash, fnv, djb, crc, digest, murmur, mix, `Math.imul` loops,
   `charCodeAt` loops), and then all their non-test callers;
2. every `%` or `& (n−1)` line with a hash token within the 6 lines above it (a Python scanner, 94 lines, read by hand);
3. every `/ 4294967296`, `/ 2 ** 32` and `/ 0x100000000` (the `floor(h/2³²·n)` form).
Python (`exporter/`, `world_generator/`, `rule_builder/`, `scripts/`): **zero** sites. No `hexdigest(), 16) %`, no
`crc32`, no `hash(x) %`. The one Python hit, `MultiServer.py:140` (`sha256 % interval`), is upstream Archipelago, a
cryptographic hash, and out of scope.

## Site table and triage

| # | Site | Hash | Reduction, key shape | n in practice | Joint / counter? | Class |
|---|------|------|----------------------|---------------|------------------|-------|
| 1 | `frontend/modules/mazeRoom/mazeRegionBiomes.js:166` `pickMazeBiome` | FNV-1a (`fnv1a32` hex → `parseInt`) | `% total`, key `` `${seed}:${regionId}` `` | total weight: 3 in the one committed preset (`scattered` 2 : `classic` 1); user weights, any total | **joint**: every region of a world shares the seed head | **(iii) DEFECT** |
| 2 | `frontend/modules/mazeRoom/mazeTileKindsGen.js:427-429` (the slot's cell order) | `hash32` raw | **rank** by raw value, then the first legal cell is taken; key `` `${rngState}:${regionId}:${i}:${x},${y}` `` | free cells, about 60–200; `TILE_KIND_TRIES_PER_SLOT` = 60 | **counter tail** (`x,y`, and slot `i`) | **(iii) DEFECT** (marginal) |
| 3 | `frontend/modules/mystery-clue-game/v1/engine/game.js:298-300` `#hideIrrelevant` | inline FNV-1a | `h/2³² ≥ share` (no finaliser), key = card id | share 0.25 / 0.5 / 0.75 (option `irrelevant` = few/half/most; every built-in preset is `all`) | **counter tail** (ids `t14.1`, `t14.2`, …) | **(iii) DEFECT** |
| 4 | `frontend/modules/textAdventureSubstrateWrapper/textAdventureRoom.js:134, 176` | `hash32` | `% n` | — | joint | (iii), **already TAPICK-1's**; still `%` on origin/main, fixed on branch `tapick`. Not re-measured |
| 5 | `frontend/modules/mazeRoom/mazeRoomRender.js:192` `consumableTileColor` | Java string hash | `abs(h) % 360` → hue | 360 | single | (ii), cosmetic, no committed output |
| 6 | `frontend/modules/shared/procgen/library.js:301` (foreign item colour) | Java string hash | `abs(h) % 360` → hue | 360 | single | (ii), cosmetic, no committed output |
| 7 | `frontend/modules/jtaActionQueue/jtaQueuePanelUI.js:59` `groupTint` | Java string hash | `% 360` → hue | 360 | single | (ii), cosmetic UI, no committed output |
| 8 | `frontend/modules/procgenCore/urlParams.js:1020` `directiveSeed` | FNV over ints | `% (seedMax−1) + 1` | — | — | (i) an RNG SEED (mulberry32 / Seedling finalise it), not a pick |
| 9 | `frontend/modules/seedlingDemo/seedlingGenRoom.js:656` `rerollSeed` | multiplicative | `% 0x7fffffff` | — | — | (i) a seed |
| 10 | `frontend/modules/procgenPipeline/layoutEdits.js:290-304` `hashRegionId` / `deriveSphereRerollSeed` | Java string hash | → a seed | — | — | (i) a seed |
| 11 | `frontend/modules/procgenPipeline/entranceShuffleSteps.js:78` | affine, no hash | `% (SEED_MAX+1)` | — | — | (i) a seed |
| 12 | `frontend/modules/seedlingDemo/seedlingSkinRenderer.js:154` `cosmeticRand` (+ `hashId`, its callers in the Body/Effect/Boss/Enemy/Hazard skins) | FNV with a per-step xorshift-multiply finaliser | `/ 2³²` | — | — | dropped: already finalised; cosmetic |
| 13 | `frontend/modules/mazeRoom/mazeTileKindsGen.js:439, 453` | — | `(first + j) % n` after `hashIndex` | — | — | (i) a rotation, not a hash |
| 14 | `frontend/modules/seedlingDemo/finalBossRng.js:312` | affine in t | `% 4093` | — | — | (i) noise of time, no key |
| 15 | `frontend/modules/bulletml-dodge/src/game/noiz2sa-game.js:771`, `human.js:298` | FNV, mix32 | state digest / rng seed | — | — | (i) |
| 16 | `procgenCore/contentIdentity.js:79` (and its users: `documentLibrary.js`, `mazeQueueExecutor.js:370`, `seedlingAtlasDerivation.js:779`), `apcalcGeneratorEngine.js:938`, `mysteryArchipelagoLogic.js:92`, `flashPanel/seedlingJsSave.js:64`, `seedlingDemo/rng.js:115` (the AVM2 hasher, a transcription) | various | ids / checksums / fidelity | — | — | (i) |

**Counts:** 16 rows; (i) not a pick: 9 (rows 8–16); (ii) single pick: 3 (rows 5–7, all cosmetic, none feeds committed
output, so not measured); (iii) joint or counter-tailed: 4 (rows 1–4). Row 4 is TAPICK-1's, so this probe found
**three new defects** (rows 1–3).

Rows 5–7, unmeasured, for the record: the Java hash is linear in its last character, so ids that differ only there
(`key1`/`key2`) get hues that differ by exactly that character's delta (1°). Cosmetic, so it is not on the defect list.

## Measurements

### Row 1: the biome pick (`.hs/measure.mjs`, 5000 seeds, 24 s)

Pairs of regions in ONE world (same seed), current `% total` vs `hashIndex`. "minCov" = the fewest of the n×n joint
cells any pair reaches; P(eq) = the range over pairs of P(both regions pick the same row) (ideal 1/n).

| region ids | n | marginal max\|dev\| cur / fix | cur: minCov, P(eq) | fix: minCov, P(eq) |
|---|---|---|---|---|
| the preset's 10 named ids | 2 | 0.0000 / 0.0015 | **2/4, 0.000..1.000** | 4/4, 0.485..0.513 |
| named | 3 | 0.0042 / 0.0013 | 9/9, 0.299..0.364 | 9/9, 0.320..0.350 |
| named | 4 | 0.0001 / 0.0020 | **4/16, 0.000..1.000** | 16/16, 0.235..0.264 |
| named | 6 | 0.0025 / 0.0015 | **18/36, 0.000..0.364** | 36/36, 0.156..0.180 |
| counter `R0..R23` | 2 | 0.0000 / 0.0009 | **2/4, 0.000..1.000** | 4/4, 0.480..0.522 |
| counter | 3 | 0.0014 / 0.0001 | **6/9, 0.000..0.508** | 9/9, 0.312..0.353 |
| counter | 4 | 0.0000 / 0.0016 | **4/16, 0.000..1.000** | 16/16, 0.231..0.265 |
| counter | 6 | 0.0014 / 0.0010 | **11/36, 0.000..0.496** | 36/36, 0.152..0.183 |
| grid `r{x}_{y}` (16) | 2 / 3 / 4 / 6 | 0.0000 / 0.0004 / 0.0000 / 0.0005 | 2/4, 6/9, 4/16, 11/36 (P(eq) down to 0.000) | all full, P(eq) within ±0.03 of 1/n |

**Verdict: measurably worse.** One pick on its own is near-uniform (marginal ≤ 0.005 both ways). Jointly, at ANY even
total two regions of a world are always the same biome or never are, whatever the seed (P(eq) exactly 0 or 1). At an
odd total with counter or grid ids, some region pairs NEVER share a biome. **At the committed preset's own counts (total
3, its 10 named ids) the current formula is NOT clearly worse** (9/9, P(eq) 0.299..0.364 vs 0.320..0.350): the defect
is in the setting, not in the one recorded world. Weights are user input (a 1 : 1 mix gives total 2, the worst case).

Model check: the current formula, run on the preset's seed (3) and weights, gives `scattered` for exactly the six
rooms whose sidecars carry tile kinds (Overworld, WhiteCastle, WhiteCastlePreVaultPeek, WhiteCastleVault,
CreditsRoomFarSide, BlackCastle) and `classic` for the rest. The measured formula is the one that produced the preset.

### Row 2: the tile-kind cell order (`.hs/rank2.mjs`, 20,000 rng states, 8×8 free cells, real key shape)

How often each cell ranks FIRST for slot 0 (expected 313 each), and how often it is in the top 10 (expected 3125):

| | first-ranked: min (cell) | max (cell) | top-10 membership min / max |
|---|---|---|---|
| raw `hash32` (current) | **58 (6,7)** | **1290 (6,8)** | 2693 / 3746 |
| `fmix32(hash32)` | 277 (2,6) | 354 (3,7) | 3017 / 3270 |

(An earlier run, `.hs/rank.mjs`, with a string seed head: raw 79..1241 against fmix 272..351. Slot i vs i+1, same
top cell: raw 0.0171, fmix 0.0146, 1/N 0.0156. The slots are near-independent; the skew is in the marginal.)
**Verdict: measurably worse.** The cell a tile kind lands on is not uniform: one cell is 4.1× too likely, another 0.19×,
because the high bits cluster on the trailing `x,y` digits. This is the brief's "choose a cell" by a reduction, but
done by sorting.

### Row 3: the mystery clue game's hidden cards (`.hs/mcg.mjs`, the silver-blaze case)

All 1269 ids in the case's JSON (a superset of the hideable cards: relevance was not rebuilt, which is enough for the
hash's own behaviour). 29 counter families of 4 or more members (`t14.1`, `t14.2`, …; 168 ids).

| | shown at share 0.25 / 0.5 / 0.75 | family spread of u (median, min) | families all-or-none at 0.5 |
|---|---|---|---|
| raw FNV (current) | 0.276 / 0.514 / 0.771 | **0.023, 0.012** | **25/29** |
| `fmix32` | 0.268 / 0.525 / 0.774 | 0.802, 0.082 | 2/29 |

**Verdict: measurably worse, jointly.** The overall share is right, but a family of numbered cards sits in a ~2% window
of [0, 1), so at "half" 25 of the 29 families are hidden or shown WHOLE. The option's own docstring wants "the same
cards every time, and a larger share keeps every card a smaller one did". A finalised hash keeps both properties.

## Defect list: what a fix would move

| Defect | Committed output that moves | How to know (dry) | Player-visible? |
|---|---|---|---|
| **D1** biome pick (row 1) → `hashIndex(key, total)` | **`tile_kinds_demo` AP_1** (the only preset with `mazeBiomeSeed`). Under `hashIndex` its scattered rooms become WhiteCastle, WhiteCastleVault, CreditsRoomFarSide, BlackCastle, **BlackCastleVault** (gains tiles); **Overworld** and **WhiteCastlePreVaultPeek** lose theirs (6 → 5 furnished rooms). | The producer's check, `scripts/procgen/make-seedling-spiral-room-preset.mjs` (`--check`, target `tile-kinds-demo` → `tile_kinds_demo`), and `tileKindsDemoWorld.test.js` § "the committed tile_kinds_demo preset IS this world" (byte for byte). The playback-bot row in `playbackBotTests.js:527+` plays it to the end, so it re-runs too. | **Yes**: which rooms are furnished. |
| **D2** cell order (row 2) → rank by `fmix32(hash32(key))` | **`tile_kinds_demo` AP_1** again: every placed cell in every furnished room (`preset_sidecars['1'][room].playable_payload.tileKinds`). It is the only preset that carries `tileKinds`. | The same producer `--check` and the same byte-for-byte test; also the GEN/LEDGE/CROSS pins in `mazeTileKindsGen.test.js`, `tileKindsDemoWorld.test.js` and `wordsStack.test.js` that name cells. | **Yes**: where rugs, pillars and ledges sit. |
| **D3** hidden cards (row 3) → `fmix32` before the threshold | **None committed.** It is runtime-only, and every built-in preset (trivial/easy/medium/…) is `irrelevant: 'all'`, which never hashes. | The submodule's own tests, if any pin a hidden set (not checked). ⚠ It lives in `PeerInfinity/mystery-clue-game`, whose `main` push DEPLOYS Pages (memory: ask first). | **Yes**, for a player who picks few/half/most: which cards are left out. |

D1 and D2 move the same one preset, so a fix slice can take them together with one re-record. D3 is a separate repo
and a separate slice.

## Anything that overturns the brief

- **§Background / § Do 1** ("the planner's grep found ONE candidate"): there are three new defects, not one, and two of
  them are not `% n` at all. D2 is a RANK by the raw hash's high bits. D3 is a threshold `h/2³² ≥ share`, which is the
  brief's `floor(h/2³²·n)`-without-a-finaliser form, in the mystery-clue-game submodule.
- **D1 at the committed counts:** the one committed instance (total 3, named ids) is NOT clearly worse. The defect is
  in the setting (even totals; counter or grid ids). A fix still moves the preset, because the picks change.
- **CLAUDE.md drift** (not this probe's to fix): CLAUDE.md says "NINE git submodules", but `.gitmodules` at
  `06ff24b174` lists ten. `frontend/modules/mystery-clue-game` is the tenth.

## Scripts (scratch, in the worktree's untracked `.hs/`, run with `node .hs/<name>.mjs`)

### `.hs/measure.mjs`

```js
// HSWEEP-1 scratch: pickMazeBiome's `fnv1a32 % total` vs hashIndex, real key shape `${seed}:${regionId}`.
import { fnv1a32 } from '../frontend/modules/procgenCore/contentIdentity.js';
import { hashIndex } from '../frontend/modules/mazeRoom/mazeThings.js';
const cur = (k, n) => parseInt(fnv1a32(k), 16) % n;
const fix = (k, n) => hashIndex(k, n);
const NAMED = ['Menu','WhiteCastlePreVaultPeek','WhiteCastleVault','WhiteCastle','CreditsRoom','Overworld','YellowCastle','CreditsRoomFarSide','BlackCastle','BlackCastleVault'];
const SEEDS = Array.from({ length: 5000 }, (_, i) => i);
function marginal(f, ids, n) {
  const c = new Array(n).fill(0); let t = 0;
  for (const s of SEEDS) for (const r of ids) { c[f(`${s}:${r}`, n)]++; t++; }
  return Math.max(...c.map((x) => Math.abs(x / t - 1 / n))).toFixed(4);
}
// joint: pairs of regions in one world (same seed) — coverage of n×n cells, and P(equal) vs 1/n
function joint(f, ids, n) {
  let worst = n * n, eqs = [];
  for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
    const cells = new Set(); let eq = 0;
    for (const s of SEEDS) { const x = f(`${s}:${ids[a]}`, n), y = f(`${s}:${ids[b]}`, n); cells.add(x * n + y); if (x === y) eq++; }
    worst = Math.min(worst, cells.size); eqs.push(eq / SEEDS.length);
  }
  return `minCov ${worst}/${n * n}  P(eq) ${Math.min(...eqs).toFixed(3)}..${Math.max(...eqs).toFixed(3)} (1/n=${(1 / n).toFixed(3)})`;
}
// one world: per-seed, fraction of the world's regions on each biome — how far a world strays (world-level skew)
const sets = { named10: NAMED, counter: Array.from({ length: 24 }, (_, i) => `R${i}`), grid: Array.from({ length: 16 }, (_, i) => `r${i % 4}_${Math.floor(i / 4)}` ) };
for (const [name, ids] of Object.entries(sets)) for (const n of [2, 3, 4, 6]) {
  console.log(`${name} n=${n}  marg cur ${marginal(cur, ids, n)} fix ${marginal(fix, ids, n)} | cur ${joint(cur, ids, n)} | fix ${joint(fix, ids, n)}`);
}
// the committed preset: seed 3, weights scattered 2 / classic 1 (total 3)
const pick = (f, s, r) => (f(`${s}:${r}`, 3) < 2 ? 'scattered' : 'classic');
console.log('tile_kinds_demo AP_1 cur:', NAMED.map((r) => pick(cur, 3, r)).join(','));
console.log('tile_kinds_demo AP_1 fix:', NAMED.map((r) => pick(fix, 3, r)).join(','));
```

### `.hs/rank2.mjs`

```js
// HSWEEP-1 scratch: as rank.mjs, key = `${rngState}:${regionId}:${i}:${x},${y}` (state = a signed int32, as getState gives).
import { hash32, fmix32 } from '../frontend/modules/mazeRoom/mazeThings.js';
import { createRng } from '../frontend/modules/shared/rng.js';
const cells = []; for (let y = 1; y < 9; y++) for (let x = 1; x < 9; x++) cells.push([x, y]);
const N = cells.length, S = 20000, src = createRng(12345);
const states = Array.from({ length: S }, () => (Math.floor(src.next() * 2 ** 32) | 0));
for (const [name, h] of [['raw', hash32], ['fmix', (k) => fmix32(hash32(k))]]) {
  const top = new Array(N).fill(0), top10 = new Array(N).fill(0);
  for (const st of states) {
    const r = cells.map(([x, y], j) => [h(`${st}:WhiteCastle:0:${x},${y}`), j]).sort((a, b) => a[0] - b[0]);
    top[r[0][1]]++; for (let q = 0; q < 10; q++) top10[r[q][1]]++;
  }
  const hi = top.indexOf(Math.max(...top)), lo = top.indexOf(Math.min(...top));
  console.log(`${name}: top cell min ${Math.min(...top)} (${cells[lo]}) max ${Math.max(...top)} (${cells[hi]}) expect ${(S / N).toFixed(0)};`
    + ` top-10 membership min ${Math.min(...top10)} max ${Math.max(...top10)} expect ${(S * 10 / N).toFixed(0)}`);
}
```

### `.hs/mcg.mjs`

```js
// HSWEEP-1 scratch: mystery-clue-game #hideIrrelevant — a card is hidden when fnv1a(id)/2^32 >= share (no finaliser).
import { readFileSync, readdirSync } from 'node:fs';
import { fmix32 } from '../frontend/modules/mazeRoom/mazeThings.js';
const dir = 'frontend/modules/mystery-clue-game/v1/cases/silver-blaze/';
const ids = new Set();
const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (typeof o.id === 'string') ids.add(o.id); Object.values(o).forEach(walk); } };
for (const f of readdirSync(dir)) if (f.endsWith('.json')) walk(JSON.parse(readFileSync(dir + f, 'utf8')));
const fnv = (id) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; };
const U = { raw: (id) => fnv(id) / 2 ** 32, fmix: (id) => fmix32(fnv(id)) / 2 ** 32 };
const all = [...ids];
console.log(`ids ${all.length}; e.g. ${all.slice(0, 6).join(', ')}`);
// families: ids equal but for a trailing number
const fam = new Map(); for (const id of all) { const m = /^(.*?)(\d+)$/.exec(id); if (m) { const k = m[1]; (fam.get(k) ?? fam.set(k, []).get(k)).push(id); } }
const fams = [...fam.values()].filter((f) => f.length >= 4);
console.log(`counter families (>=4 members): ${fams.length}, members ${fams.reduce((n, f) => n + f.length, 0)}`);
for (const [name, u] of Object.entries(U)) {
  const kept = [0.25, 0.5, 0.75].map((s) => `${s}: ${(all.filter((id) => u(id) < s).length / all.length).toFixed(3)}`);
  // within a family: the span of u (a uniform hash spreads a family over ~[0,1); a clustered one keeps it together)
  const spans = fams.map((f) => { const v = f.map(u); return Math.max(...v) - Math.min(...v); }).sort((a, b) => a - b);
  // all-or-nothing families at share 0.5: every member hidden, or every member kept
  const aon = fams.filter((f) => { const k = f.filter((id) => u(id) < 0.5).length; return k === 0 || k === f.length; }).length;
  console.log(`${name}: shown share ${kept.join('  ')} | family u-span median ${spans[spans.length >> 1]?.toFixed(3)} min ${spans[0]?.toFixed(3)} | all-or-none at 0.5: ${aon}/${fams.length}`);
}
```

### `.hs/scan.py`

```python
import re,subprocess,sys,os
files=subprocess.run(['git','ls-files','-z','--recurse-submodules'],capture_output=True).stdout.decode().split('\0')
skip=('worlds/','frontend/libs/','frontend/external/','frontend/dist/','vendor/','frontend/presets/','node_modules/')
pat=re.compile(r'(?i)(\b\w*(hash|fnv|djb|crc|digest|mix|imul|h|hh|h32|hv)\w*\b\)?|\))\s*(%|&)\s*\(?\s*[\w.\[\]]+')
hint=re.compile(r'(?i)hash|fnv|djb|crc|digest|imul|charCodeAt|codePointAt|hexdigest|0x811c9dc5|16777619|2654435761|murmur|xxh|blake|md5|sha')
out=[]
for p in files:
    if not p.endswith(('.js','.mjs','.cjs','.py')) or p.startswith(skip) or '.test.' in p or '/test/' in p and p.endswith('.py') is False and False: continue
    if not os.path.isfile(p): continue
    try: lines=open(p,'rb').read().decode('utf8','replace').split('\n')
    except: continue
    for i,l in enumerate(lines):
        s=l.strip()
        if s.startswith(('//','*','#','/*')): continue
        if not re.search(r'[^%]%[^%=s d]|%\s*[\w(]|&\s*\(\s*\w+\s*-\s*1\s*\)|& 0x[0-9a-fA-F]*[137f]\b',l): continue
        win='\n'.join(lines[max(0,i-6):i+1])
        if hint.search(win): out.append(f'{p}:{i+1}: {s[:170]}')
print('\n'.join(out)); print(len(out),file=sys.stderr)
```

