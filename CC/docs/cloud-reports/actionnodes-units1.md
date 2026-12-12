# AN-UNITS-1 — a clocked world prints amounts as clock time (as built)

Slice of `concept-library-content-planning-11`. The maintainer's ruling (2026-12-07, via mystery-planning-archipelago-3):
**"Real time: h and min"**. Last Tide counts in half hours, and the card printed `<n> <unit>`, so it would have
said "+2 half hour". The fix: print clock time, as in "+1 h to get to the boatyard", "+30 min", "You would wait 1 h 30 min".

- Branch `an-units1` on the fork. Tip **`6285b50e0e`** (base `03813d65f1`). One commit.
- Next: AN-REGIONS-2 (Last Tide) merges main after this lands.

## What was built

| Where | What |
|---|---|
| `actionNodes/actionModel.js` | `formatPoolTime(n, {unit, minutesPerUnit})`, the ONE printer, exported. `unitAmountOf` and `poolAmountOf` call it (`poolAmountOf` keeps its "N mana" fallback). |
| `actionNodes/actionNodesRuntime.js` | `formatAmount` → `unitAmountOf` (was a third copy of the formula). |
| `actionNodes/nodePerformPlan.js`, `actionLoopBot.js` | the click plan's amounts and the bot's "Wait N (opens …)" label → `formatPoolTime(n, {unit, minutesPerUnit: model.clock?.minutesPerUnit})`. Both keep their `unit` param, so a caller that passes none still gets a bare number. |
| `actionNodes/actionNodesLibrary.js` | `loopSupport.pool()` also returns `amount: (n) => poolAmountOf(rt.model, n)`. |
| `resourceChannels/poolName.js` | `poolOfWorld` passes `amount` through (functions only); `poolAmount` uses it when it answers a non-empty string, else the old form. resourceChannels never imports actionNodes. This reaches the Resources panel's "+N" (`describeGives`) and the Loops queue row's "of N". |
| `docs/.../action-nodes.md` | One bullet under *The labels*; README/docsIndex word count regenerated. |

**The rule.** The clock form applies only when the model has BOTH a `clock` and a `pool.unit`. It takes
`n × minutesPerUnit` minutes, rounded: whole hours print "N h" (zero prints "0 h"), under an hour "M min", otherwise
"N h M min"; a negative gets a leading "-". The pool's `unit` marks the pool as time; the words printed are "h" and "min".
A world with a unit and no clock prints `<n> <unit>`. A world with no unit prints the bare number, or "N mana" via
`poolAmountOf`. A clock with no pool (fixtures harbour-morning, visits-day) keeps its old texts.

**At 60 minutes a unit:** a whole n → "n h", the same bytes as before. A fraction would differ ("1.5 h" → "1 h 30 min"),
but a typed/timed graph is forced to `xpEffect: 'none'`, so its amounts are whole. Pin (1) measures this rather than
assuming it.

## Printing sites (Phase 0 list, all routed)

`poolAmountOf` callers: whyNot "short by", 9 actionPlanner lines, actionNodesPanel results/priceText, nodeCard price,
click "then N", loopRecord amount. `unitAmountOf` callers: "waits N", nodeCard travel, nodeStates travel-changed.
`formatAmount` callers: clockLine leftText, runtime travel-changed / "queue a wait first" / "short of time",
`waitParamsOf`. Also `nodePerformPlan` amount, the `actionLoopBot` wait label, and `poolName.poolAmount`
(resourcesPanel `describeGives`, loopUI queue row).

## Brief corrections (§ In scope)

- **regions-toy was already 30 minutes a unit**, with pool unit "h". So `actionRegions.test.js` was pinning WRONG
  strings ("+1 h to get to the quay" for a 30-minute way). Corrected, with planner GO, in 3 tests (5 strings):
  "+30 min to get to the quay", "click: 30 min to get to the quay, waits 1 h (opens 13:30), then 30 min",
  travel-changed "30 min".

## Pins (`actionUnits.test.js` 17 tests, `resourceChannels/poolName.test.js` 3 tests)

1. **Byte-identity over every committed world.** `fixtures/unitStrings.js` gathers every amount text of a preset:
   cards (price, travel, click), whyNot at 3 pool levels, wait labels, planPerform text, the live bot's path and
   reasoning, formatAmount, clockLine, and the Resources "+N" and queue "of N" through the real registry hook.
   `fixtures/units-before.strings.json` is the same collector run on the **base code**. It ran on a scratch copy of the
   modules with the 7 changed files restored from `git show 03813d65f1`, so the expected strings are base output and
   not a re-typed formula. Counts: noon-bell 140, closing-film 154, before-the-poll 74, same-monday 67,
   example-village 427, omsi-first-town 560 (1,422 strings). A non-vacuity row requires, for each hosted case,
   >50 "N h" texts, "click: waits N h …", "Wait N h", "+N h" and "of N h"; "+N mana" somewhere; and no "min" anywhere.
2. **30 minutes a unit (regions-toy):** "30 min / 1 h / 1 h 30 min" from formatAmount, clockLine, Resources +N and
   queue "of N"; the card travel, the click, whyNot "short by 1 h 30 min (waits 1 h, opens 13:30)", the wait labels,
   and the bot's wait label (with no unit → "Wait 2").
3. **The printer:** zero, 0.1@30 → "3 min", 1/7@60 → "9 min" (rounds up), negatives, 60 minutes equals the old
   "<n> h" for n = -3…24, the old forms without a clock or unit, and a clock with no pool → "2" / "2 mana".

**Reds under mutation** (each restored afterwards; 17/17 green):

| Mutation | Red |
|---|---|
| M1 whole hours print "hr" | 9: pin 1 on all four 60-minute worlds, pins 2 and 3 |
| M2 "mins" | 4: pins 2 and 3 |
| M3 clock form without needing a unit | 3: the bot's bare "Wait 2", the two no-unit rows |
| M4 hook `amount` = `rt.formatAmount` | 2: pin 1 example-village, omsi-first-town |
| M5 `Math.floor` for `Math.round` | 1: pin 3's fraction row. It **survived at first** (0.1×30 is exact); the 1/7@60 row was added for it. |

## Defect the slice's own pin found

My first draft of the hook returned `amount: rt.formatAmount`, whose unit-less form is the BARE number. In both mana
worlds (example-village, omsi-first-town) the Resources panel's "+N mana" and the queue's "of N mana" would have read
"+1" / "of 1". Pin (1) went red on 402 strings. Fix: the hook goes through `poolAmountOf`, which keeps the pool word.
M4 above holds it.

## Gates

- Bounded vitest: actionNodes + resourceChannels + procgenDocs, 40 files, **1049 passed**.
- Engine closure **md5 `8626ed2f79ca3dd501c2df8e0777e469` over 42 files** (in the worktree); closure ∩ diff = ∅.
- `action-nodes-compile.mjs --check`: all 6 committed presets byte-identical; the tree did not move. No preset moved.
- `generate-procgen-reference.mjs --check`: PASS after regenerating the docs-index word count.
- check-procgen-docs (Chromium) and the full producer battery are left to CI. No local browser run.
- CI at `6285b50e0e`: ut run 47892900983, JSUT run 47892901311, TT run 47892962964 (test-templates.yml,
  dispatched on the branch: it runs on push only for main). Results are read by the planner (no poller here). JSUT base run for the per-file delta: 47788298907 (main push at 03813d65f1).

## Known gap (ruled)

loopUI's queue row prints "Progress: <floor units> of <amount>". At 30 minutes a unit it reads **"Progress: 1 of 1 h"**
(1 unit done out of 2). The maintainer ruled "Both as time" (89df5ad6); a follow-up slice does it with `formatPoolTime`, and
its 60-minute text ("1 of 2 h" → "1 h of 2 h") is the pin that slice moves. Untouched here.
