# Content sets TAPICK-1: the text adventure's place and things picks use `hashIndex`; `meta_trial` re-recorded

As built. Branch `tapick` (origin, pushed):
- `aa7f703343`: the code, the tests, the docs and the preset (on `origin/main` `7ea2e23f15`).
- `6a221ad529`: the ONE merge of `origin/main` `b83b7b372e` (train 288, fidelity-stays-fixtures). Clean.
- `789025a23a`: comments, doc and one test title only. It corrects a claim of mine (§ *Correction*). Licensed:
  "Land 789025a23a (Recommended)", 2026-12-03T16:14:03.581Z.
- **`a7eb18d56b` (the slot tip):** the re-merge of `origin/main` `88caa967d8` (trains 290–292) for the slot request
  (§ *Resume*).

⚖ the maintainer, 2026-12-03T07:59:09.544Z (via user-decisions-liaison-9), "Next": **"Text adventure pick fix (Recommended)"**.

⚖ Planner (concept-library-content-planning-9), after Phase A:
- **§1 accepted:** both picks are measurably worse at the real counts, so both are fixed.
- **§2 (b) GO:** `procgenCore/hashIndex.js` holds `hash32` / `fmix32` / `hashIndex`, MOVED from `mazeThings.js`, which
  re-exports them. hashIndex's existing pins stay in `mazeThings.test.js`. Add one import pin: the text adventure
  room's closure holds no `mazeRoom/` file.
- **§5 (A):** the red row's `&amp;` expectation was wrong and had never run. Fix it to `&`, pin the split between
  escaped vars and kept template text, and run both holder branches on regions found by the pick. (B), escaping the
  template's own text, is out of scope: no behaviour change.
- **Merge:** merge `b83b7b372e` now and gate at that tip; do not wait for trains 289/290.
- **Correction:** fix the false claim in the tracked files, not just here. Re-gate ut + JSUT at the new tip, plus the
  local static checks and bounded vitest. TT, the ×8 runs and the survey are QUOTED from `6a221ad529`, given the
  proof that no code token changed.

⚖ Queue owner (seedling-js-planning-30), verbatim: *"no queued member touches meta_trial. Measured (diff vs
origin/main 7ea2e23f15): train 288 STAYS b83b7b372e, 289 sdc-frame-cover-input d6b77ef4ac + F3 3bb7fbb6ab, 290
AN-REC-3 fd98539e20 — 0 meta_trial paths, 0 preset_sidecars region_2_2 edits (AN-REC-3's presets are
action_nodes_noon_bell + before_the_poll + preset_files.json only). The last meta_trial move was TPICK-1 (train 286,
already on main …). ⚠ One adjacency: sdc-frame-cover-input (train 289) edits textAdventureSubstrateWrapperPanel.js
(+ its rulesPending test) … If your slice touches that panel or its tests, re-merge after 289 lands"*. This slice
touches neither file, so there is no dependency.

## Phase A: the measurement

**What the packs offer.** Every committed pack was loaded as the stack `[text-adventure, <pack>]`. Only `meta` offers
the text adventure anything: **12 places, 2 holders (a character and an object), 3 infos**. All the others offer 0 / 0 / 0.

**The real defect: the within-room joint tie.** A room's three keys are `<state>:<region>`, `…:holder` and `…:info`.
They share the room's rng state and region id and differ only in their tail. FNV-1a's low bits follow the last
characters' low bits, so under `% n` with even counts the place fixed the holder's index parity. The sweep is 2000
seeds × a 5 × 5 grid (50,000 rooms), each room at its OWN rng state, as the pipeline reads it:
`createRng(deriveRegionSeed(seed, id)).getState()`. The script is `~/.cache/tapick/m3.mjs`.

| pair | counts | `% n` reachable | `hashIndex` reachable |
|---|---|---|---|
| place × holder | 12 × 2 (meta's) | **12 / 24** (max\|dev\| 0.043) | 24 / 24 (0.002) |
| place × holder | 2 × 2 | **2 / 4** | 4 / 4 |
| holder × info | 2 × 3 (meta's) | 6 / 6 (0.003) | 6 / 6 (0.003) |

At one FIXED state (`~/.cache/tapick/measure.mjs`, `m2.mjs`: 100 region ids × 6 states): holder × info was 2/4 at 2 × 2,
4/16 at 4 × 4, 4/8 at 2 × 4 and 12/24 at 6 × 4; `hashIndex` dealt every pair (max\|dev\| ≤ 0.036). The 2 × 3, 3 × 2
and 3 × 3 rows were complete under both.

### Correction: the grid-neighbour claim (my own error, fixed at `789025a23a`)

My Phase A sweep held the rng state fixed across neighbouring regions, and from it I reported that under `% n`
grid-neighbour rooms never share a place or a holder (P 0.000). With each room at its own state, that is false:
P(same place) is 0.081 (ideal 0.083) and P(same holder) 0.499 (ideal 0.5). It holds only at ONE fixed rng state:
state 0, which is what an rng without `getState` reads as. The claim went into `6a221ad529`'s commit message, both
doc comments in `textAdventureRoom.js`, `text-adventure.md`, the test describe's doc and one row title. `789025a23a`
corrects all of them except the commit message, which was already pushed. **This paragraph corrects that commit
message.** The neighbour row stays: it is a valid `hashIndex` property at a fixed state, and its title now says so.

## §2: where `hashIndex` lives

| option | facts | verdict |
|---|---|---|
| (a) import from `mazeRoom/mazeThings.js` | adds **32 files** to `textAdventureRoom.js`'s 20-file closure, including `mazeRoomEngine.js` and the rule engine, against its own "no engine import" header | rejected |
| (b) new `procgenCore/hashIndex.js` | engineMd5 unchanged; 0 of the 53 train-tier closures hold `textAdventureRoom.js` or `mazeThings.js`, so none gains the file; the TA room closure goes 20 → 22 (+`hashIndex.js`, +`contentIdentity.js`, which has no imports) | **ruled** |
| (c) put it in `procgenCore/contentIdentity.js` | `contentIdentity.js` is in **34 of the 53** train-tier closures, so train_only would be owed | rejected |

## What changed (8 files; `git diff --name-only origin/main 789025a23a`)

| file | change |
|---|---|
| `frontend/modules/procgenCore/hashIndex.js` | NEW. `hash32` (over `contentIdentity.fnv1a32`), `fmix32` and `hashIndex`, with their KPICK-1 docs, MOVED verbatim from `mazeThings.js`. |
| `frontend/modules/mazeRoom/mazeThings.js` | Imports the three and re-exports them, so its importers are unchanged. No formula left here. |
| `frontend/modules/textAdventureSubstrateWrapper/textAdventureRoom.js` | Its private `hash32` is deleted. `roomPlace`: `candidates[hashIndex(\`${state}:${regionId}\`, n)]`. `roomThings`' `pick`: `list[hashIndex(\`${state}:${regionId}:${what}\`, n)]`. Same keys; no new formula or literal. The doc comments give the hashIndex form and the reason. |
| `frontend/modules/textAdventureSubstrateWrapper/textAdventureContent.test.js` | The S1 row is rewritten over both branches, plus 1 escape pin and a ⛓ TAPICK-1 describe of 6 rows (§ *Tests*). |
| `docs/json/developer/procgen/text-adventure.md` | The place and things sentences: the hashIndex form and the reason. |
| `docs/json/developer/procgen/README.md`, `frontend/modules/procgenDocs/generated/docsIndex.js` | Regenerated (`generate-procgen-reference.mjs`; `--check` rc 0). |
| `frontend/presets/meta_trial/AP_1/AP_1_rules.json` | Re-recorded: `make-seedling-spiral-room-preset.mjs --state=meta-trial`, 1.2 s. |

`preset_files.json` is untouched, and there are 0 gitlinks.

## `meta_trial`: the delta (the only preset that moves)

Before the re-record, only `meta-trial` failed `--check` of the 12 producer states. After it, all 12 pass. I scanned
every committed preset with a text-adventure region: only `meta_trial` carries a TA place or things, and only in
`region_2_2`, its start.

Against the control (`origin/main`'s preset), **9 leaves move, all under
`preset_sidecars/1/region_2_2/playable_payload`**:

| | before | after |
|---|---|---|
| place (`prose.name`, `.description`) | The Generated Room | **The Stopover** |
| holder (`things[0]`: concept, name, description, says) | `meta:character/placeholder`, Placeholder | **`meta:character/narrator`, Narrator** |
| information (`things[0].info`: concept, name, body) | `meta:info/exits`, On exits | **`meta:info/checks`, On checks** |

The maze regions `region_2_3` and `region_1_3` are untouched. Every other top-level key is byte-equal: `regions`,
`sphere_log`, `procgen_metadata` (with `longestShortestPath`), `world`, `items`, `exporter` and the rest.

## Tests and pins

**The red at Phase A: a latent dead branch with a wrong expectation (S1, `263ae7c3dd`), found by this fix.**
`textAdventureContent.test.js:163` asserted a character's `says` only under `if (t.kind === 'character')`. Under
`% n`, region `Keep` at state 7 picked the LEDGER (an object), so that branch never ran. `hashIndex` picks the CLERK,
the branch ran for the first time, and it failed. It expected the template's own `&` to come out as `&amp;`. The code
escapes only the filled vars (`{regionId}`, `{roomName}`); the template is authored markup, as `roomThings`' doc and
`escapeHtml`'s say.
- before: `expect(t.says).toBe('You are in The Lobby (Keep) &amp; I keep {unknown}.');`, reached only by the clerk
- after: for EACH holder (clerk, ledger), the first `region_<i>` whose pick it is (found by the pick, not a literal),
  then `expect(t.says).toBe(\`You are in The Lobby (${region}) & I keep {unknown}.\`)` or no `says`. A branch can no
  longer go dead without the row failing.
- New: "the filled vars are HTML-escaped; the template's own text is kept". `roomName: 'A & <B>'` and a region id
  holding `<…>` give `You are in A &amp; &lt;B&gt; (r&lt;i&gt;) & I keep {unknown}.`

**New, `⛓ TAPICK-1` describe.** The set is the first committed pack offering ≥ 2 places, holders and infos, read off
`packs.json` (that is `meta`):
- premise: such a pack exists;
- `roomPlace` takes `candidates[hashIndex(…)]` on a key whose `% n` answer differs (found by search); deterministic;
- `roomThings` takes the holder and the information by `hashIndex(…)` on keys whose `% n` answers differ;
  deterministic;
- joint coverage over 400 rooms: every place × holder pair (24) and every holder × info pair (6) is dealt, plus a
  2 × 2 holder × info subset (all 4);
- at one rng state, grid-neighbour rooms share a place within 0.05 of 1/12 and a holder within 0.1 of 1/2;
- the import pin: `textAdventureRoom.js`'s closure holds `procgenCore/hashIndex.js` and no `mazeRoom/` file.

**Mutants, all red:**

| mutant | red rows |
|---|---|
| place back to `hash32 % n` | 2: the place pin and the neighbour row |
| holder/info `pick` back to `hash32 % n` | 3: the things pin, the joint-coverage row and the neighbour row |
| `import { hashIndex } from '../mazeRoom/mazeThings.js'` | 1: the import pin |

(With only the place reverted, the joint row stays green: one `% n` side alone does not tie the pair.)

## Gates

**Local, at `aa7f703343` and again at the merged tip `6a221ad529`:**
- 12/12 `make-seedling-spiral-room-preset.mjs --state=… --check` rc 0 (17 s CPU for all 12).
- `ci-producer-checks`: 100 run, 0 red, 1 standing skip (`plan-seedling-r7-ends-meet`, wasm), 5 m 29 s wall.
- `check-sidecar-fields` (62 s), `generate-procgen-reference --check`, `check-procgen-docs`, `check-maze-lab`: rc 0.
- engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files, unchanged. At `6a221ad529`: engine closure ∩ diff = ∅ (8
  diff files). 0 of the 53 `*.train.test.js` closures intersect the diff, so **train_only is not owed**. 0 gitlinks.
- Bounded vitest (⚖ 52): **47 files, 1366/1366**: `textAdventureSubstrateWrapper/` (all), `mazeThings`,
  `mazeTileKindsGen`, `mazeTileKindRotate`, `mazeCompositeArt`, `mazeConceptArt`, `mazeConvertedLoad`, `mazeMetaArt`,
  `mazeTileKindEditor`, `mazeTileNeeds`, `mazeTileOneWay`, `mazeTileKindOverlay`, `mazeTilePass`, `mazeTileKinds`,
  `mazeRoomLibrary`, `mazeThingOverlay`, `metaTrialWorld`, `contentPicker`, `presetDefs`, `procgenDocs/`, and the
  derived-roster sweep and registries (`gateRoster`, `rosterCategories`, `sidecarFieldsRegistry`, `presetIndexGuard`,
  `wordsStack`, `regionContent`, `tileKindsDemoWorld`). Slow tier: `scatteredBiomeWorld` 8/8, the one slow or train
  file that reads `meta_trial`.
- **Browser**, on this worktree's own server :8130 (its cwd checked). Each row solo, all PASSED:
  `meta-trial-plays` 3.2 s, `tasw-thing-examine-in-play` 2.6 s, `maze-thing-shows-text` 2.0 s,
  `meta-trial-maze-tile-art` 0.7 s, `meta-trial-composite-map-art` 1.0 s, `feature-check-content-theme-maze-look`
  2.1 s. Six `apworld-*` rows and `tutorial-walk-metamath-demo` / `-multiworld` also PASSED; my config search caught
  them by the substring `meta`, and they do not necessarily read `meta_trial`.
- **Spoiler** `meta_trial` seed 1: PASSED, totalEvents 4 / processed 4, errorCount 0, from
  `./presets/meta_trial/AP_1/AP_1_rules.json#sphere_log`; `sourceName ./presets/meta_trial/AP_1/AP_1_rules.json
  (source: urlOverride)`.
- **The merge moved only what main brought.** `git diff --name-only aa7f703343 6a221ad529` equals
  `git diff --name-only 7ea2e23f15 b83b7b372e`: 63 paths, with **0 per-file patch-id mismatches** (`git patch-id
  --stable`). `git diff --name-only origin/main 6a221ad529` is this slice's 8 files.

**At the final tip `789025a23a`, local:** `generate-procgen-reference --check` and `check-procgen-docs` rc 0; bounded
vitest `textAdventureSubstrateWrapper/` + `procgenDocs/`: 22 files, 755/755. `6a221ad529..789025a23a` touches 5
files: the 4 named (`textAdventureRoom.js`, `textAdventureContent.test.js`, `text-adventure.md`, the README) plus the
regenerated `docsIndex.js`. **Comment-free proof** (`~/.cache/tapick/tokdiff.mjs`: esbuild with whitespace
minification and comments dropped, each file vs `6a221ad529`):
```
frontend/modules/textAdventureSubstrateWrapper/textAdventureRoom.js comment-free form IDENTICAL 17755 chars
frontend/modules/textAdventureSubstrateWrapper/textAdventureContent.test.js differs: "" → "at one rng state, "
```

**CI** (`gh run list --commit`):

| run | id | tip | result |
|---|---|---|---|
| ut (`unittests`) | 47069093797 | **`789025a23a`** | success |
| JSUT (`JavaScript Unit Tests`) | 47069093869 | **`789025a23a`** | success: 18 jobs success, 2 skipped. Suite: vitest (unfiltered) **32304 passed / 0 skipped / 0 failed**; slow battery 474/474 (`ci-vitest-summary.mjs`). Covers `lintGateLabels` on the retitled row. |
| TT (`Test ALTTP Spoiler & Frontend Regression`) | 47068224272 | `6a221ad529` (QUOTED, ruled) | success, 12/12 jobs. Headroom OK on every batch: fast 35–36 %, bundled fast and incremental 22 %, playback-bot 37 %, apworld 23 %, seedling-js-solver 37 %, seedling-wasm 55 %, seedling-js 61 % of 600 s. |
| ×8 `meta-trial-plays` | 47068233682 | `6a221ad529` | Rate: 8/8 passed |
| ×8 `tasw-thing-examine-in-play` | 47068238156 | `6a221ad529` | Rate: 8/8 passed |
| ×8 `maze-thing-shows-text` | 47068242834 | `6a221ad529` | Rate: 8/8 passed |
| ×8 `meta-trial-maze-tile-art` | 47068246781 | `6a221ad529` | Rate: 8/8 passed |
| ×8 `meta-trial-composite-map-art` | 47068250764 | `6a221ad529` | Rate: 8/8 passed |
| ×8 `feature-check-content-theme-maze-look` | 47068255465 | `6a221ad529` | Rate: 8/8 passed |
| Seedling survey `route=both shards=12` (default bound, through 4.2) | 47068229041 | `6a221ad529` | success: full 42/42 SOLVED, route-only 29/29 SOLVED, boot checks 13/13. **0 movers per step** on both routes against main's `47064679433` (at `b83b7b372e`, the same inputs: 26 jobs each). Fields compared: verdict, ticks, agreesWithKnown, refusal, replans, passes, goals, all present on every row. Same step keys on both sides. `check-frontier` rc=1 (`coverage.full (answer)`) by design, and its PASS/FAIL lines are identical to the control's; `campaign-frontier.json` is byte-identical. Artifacts: `~/.cache/tapick-ci/survey/`. |
| train_only | — | — | not owed: 0 of 53 train-tier closures intersect the diff. |

- ut 47068131893 and JSUT 47068131882 at `6a221ad529` were cancelled when the push of `789025a23a` superseded them
  (concurrency). The gating ut and JSUT are the ones at `789025a23a`.
- TT, the ×8 runs and the survey are quoted from `6a221ad529`, as the planner ruled: `789025a23a` changes no code
  token (proof above), and touches only the 4 named files plus the regenerated `docsIndex.js`.
- ⚠ My background CI polls were stopped by Claude Code under memory pressure and not restarted. The planner read TT
  and JSUT to completion; I read them once at the end.


## Shots

`content-sets-tapick-shots/`: the Text Adventure Substrate panel (the real app, `?rules=` the preset) at
`meta_trial`'s start `region_2_2`. Each is shown on arrival and after examining the thing. "before" is the control's
preset, served from a temporary copy in this tree that was removed afterwards. "after" is the re-recorded one.
- `ta-region_2_2-before.png` / `-before-examined.png`: *The Generated Room*; Placeholder says "Sorry about the name…";
  *On exits*.
- `ta-region_2_2-after.png` / `-after-examined.png`: *The Stopover*; Narrator says "This is The Stopover. The rules
  know it as region_2_2."; *On checks*.
- Only ONE room's place or thing moved (the brief asked for two): `meta_trial` is the only committed preset with a
  text-adventure place or things, and `region_2_2` is its only text-adventure region.
- ⚠ Observation, NOT this slice's: in both "examined" shots the arrival description is printed 7 times above the
  thing's lines. It shows on the control's preset too, so it is not this change's. It is unmeasured: it may come from my
  script (it activates the panel through the bus and clicks the link) and not from the app. Script:
  `~/.cache/tapick/shots.mjs`.

## Deltas to the brief

- **§ "Where things stand":** "some combinations can never come up" did NOT hold for holder × info at the real counts
  (2 × 3: 6/6). It holds for **place × holder** (12/24), a pair the brief did not name.
- **§ In scope 5, "the existing text-adventure rows stay green as written":** one went red. Ruled (A): the
  expectation was wrong, and the code is unchanged.
- **§ Gates, "Shots … two rooms":** only one text-adventure room exists in a moved preset.

## Resume: the re-merge onto `88caa967d8` and the slot packet

The queue owner is now seedling-js-planning-31. Its packet list is below, everything at the EXACT tip
**`a7eb18d56b045729a59d073485896c629cd02898`**: `origin/tapick`, and the merge of `origin/main` `88caa967d8` into
`789025a23a`.

**The merge.** It had 2 conflicts, both generated word counts: `docs/json/developer/procgen/README.md` and
`frontend/modules/procgenDocs/generated/docsIndex.js`. Both were resolved by taking main's side and regenerating
(`generate-procgen-reference.mjs`; `--check` rc 0). 0 gitlinks. `git diff origin/main a7eb18d56b` is this slice's 8
files.

**Merge proof:**
- `git diff --name-only 789025a23a a7eb18d56b` equals main's own diff since the merge base: **65 paths each way**.
- Per-file `git patch-id --stable` over those 65 paths: 63 equal. 2 differ: the README and `docsIndex.js` above,
  regenerated over the merged text.
- My 8 files, comparing patch-ids pre-merge (`7ea2e23f15..789025a23a`) against post-merge (`88caa967d8..a7eb18d56b`):
  **6 SAME** (`text-adventure.md`, `mazeThings.js`, `hashIndex.js`, `textAdventureContent.test.js`,
  `textAdventureRoom.js`, `meta_trial/AP_1/AP_1_rules.json`).
- 2 DIFF, both generated: `README.md` and `docsIndex.js`. Each differs from main by word counts only (total 591,621 →
  591,705; text-adventure.md 2542 → 2626).

**Local, at `a7eb18d56b`:**
- 12/12 producer `--check` rc 0.
- `check-sidecar-fields` ALL PASS (2514 entries).
- `generate-procgen-reference --check`, `check-procgen-docs`, `check-maze-lab`: rc 0. The last two queued on the box
  (`--wait-for-box`) behind another tree's `npm test`.
- Bounded vitest: 32 files, 1060/1060. Plus all of `procgenCore/` and `docLinks`: 90 files, 2561/2561.

**Enumerators, main `88caa967d8` → tip:**

| enumerator | main | tip | why |
|---|---|---|---|
| `bindingContract.test.js` SHIPPING (`procgenCore/*.js` + `elements/*.js`, tests excluded) | 105 | **106** | `hashIndex.js` joins; `it.each(SHIPPING)` gains 1 row, which passes |
| `documentLibrary.test.js` importer census (files importing `documentLibrary{,Memory,Idb}.js`) | 17 | 17 | — |
| `documentLibrary.test.js` IndexedDB openers | 2 | 2 | — |
| `procgenCore/` tracked files | 195 | 196 | `hashIndex.js`. No test pins a literal procgenCore file list |
| procgen docs (`docLinks` FILES, `*.md`) | 33 | 33 | — |
| slow test files | 43 | 43 | none touched |
| train test files | 53 | 53 | none touched |
| JSUT suite, vitest unfiltered (CI) | 32431 | **32439** (+8) | `textAdventureContent` 29 → 36 tests (+7), and SHIPPING +1 |
| slow battery (CI) | 474 | 474 | — |

**Closure, re-measured at the tip:**
- engineMd5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files.
- engine closure ∩ diff = ∅. `hashIndex.js` is not in the closure list (`~/.cache/tapick/closure.txt`, 42 lines, 0
  hits).
- 0 of the 53 train-tier closures intersect the diff.

**`meta_trial` vs main (JSON path diff):** exactly 9 leaves, all under
`/preset_sidecars/1/region_2_2/playable_payload`:
- `prose/{name,description}`
- `things[0]/{concept,name,description,says}`
- `things[0]/info/{concept,name,body}`

0 leaves outside it. `regions`, `sphere_log` and `procgen_metadata` are byte-equal.

**CI at `a7eb18d56b`** (read once, after the planner reported all runs final; no pollers ran):

| run | id | result |
|---|---|---|
| train_only (`unittests_frontend.yml -f train_only=true`) | 47203482812 | success: 3/3 shards; 18 + 17 + 18 = 53 files; 63 + 57 + 46 = 166 tests passed |
| JSUT (push) | 47203484042 | success: suite **32439 passed / 0 skipped / 0 failed**; slow 474/474 |
| ut (push) | 47203484110 | success |
| TT | 47203488487 | success. In-app totals all green: 109, 142, 15, 23, 31, 41, 55 and 62 run, 0 failed. Headroom OK on every batch: fast 34–35 %, incremental 21–22 %, apworld 30 %, playback-bot 38 %, seedling-js-solver 38 %, seedling-wasm 39 %, seedling-js 62 % of 600 s |
| `tutorials` batch (`test-substrates-manual.yml -f batch=tutorials`) | 47203510822 | success: 25 run, 25 passed. Headroom OK 159.2 s of 600 s (27 %) |
| ×8 `meta-trial-plays` | 47203522699 | Rate: 8/8 passed |
| ×8 `tasw-thing-examine-in-play` | 47203527785 | Rate: 8/8 passed |
| ×8 `maze-thing-shows-text` | 47203532751 | Rate: 8/8 passed |
| ×8 `meta-trial-maze-tile-art` | 47203538295 | Rate: 8/8 passed |
| ×8 `meta-trial-composite-map-art` | 47203543284 | Rate: 8/8 passed |
| ×8 `feature-check-content-theme-maze-look` | 47203549140 | Rate: 8/8 passed |
| survey `route=both shards=12` (default bound, through 4.2) | 47203516796 | success: full 42/42 SOLVED, route-only 29/29 SOLVED, boot checks 13/13. **0 movers per step** on both routes against main's control **47203567392** (at `88caa967d8`, the same inputs; dispatched for this packet, since none existed at that SHA). Fields compared: verdict, ticks, agreesWithKnown, refusal, replans, passes, goals, all present on every row; same step keys. `check-frontier` rc=1 (`coverage.full (answer)`) is identical to the control's, by design, and `campaign-frontier.json` is byte-identical. Artifacts: `~/.cache/tapick-ci/survey2/`. |
