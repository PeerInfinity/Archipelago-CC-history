# AN-GOALMANA-1 — the goal item gives 0 starting mana (as built)

Session `actionnodes-goalmana1`, 2026-12-08. Planner `concept-library-content-planning-12`.
Branch `an-goalmana1`, tip **721b89e5aeffd8f0364f0913cff43a728903fc32**, on origin/main c862a05fb7. Pushed, not landed.

## The defect
Found by AN-COUNTTEN-1 (Count at Ten, repeat run 48153231252: 0/8, "the loop's starting mana stayed 8 at every act
… [8,18,18,18]"). The compiler's `actionNodesBlockOf` writes a `boosts` row for every item and event item, but none for
the goal item (`GOAL_ITEM`, `Victory`). The runtime's `perItemManaTableOf` → `gameState.setPerItemManaTable` gave a
row-less item `mana_per_item_default` (10). When the goal's paper lands on a question slot, the world is won while
visits remain, and the day grows by 10 mid-loop.

## What overturned the brief
The brief's fix was (a): a mana-0 `boosts` row for the goal item in the compiled block, re-recording all 7 AN presets.
Phase 0 measured it with a throwaway probe: each preset gets +6/-0 lines, one hunk, the row as boosts' last key. That
part was as predicted. **But every boosts row is also a Resources-panel row** (runtime `model.boons` →
`_publishBoosts` → `resourceLedger.setBoosts` → `resourcesPanel.js` one row per boost). So all 7 worlds would show
"Victory: 0 held: nothing". That is player-visible, so the session stopped and the question went to the maintainer.
⚖ **the maintainer 2026-12-08: "Victory gives 0 mana (Recommended)"**: the runtime's table gives the goal item 0. There is no
block row, no preset moves, and the panel is unchanged.

## As built (7 files, +85/-13)
- `actionNodesRuntime.js`: `perItemManaTableOf` returns `{...rows, [GOAL_ITEM]: 0}` (GOAL_ITEM from
  `procgenCore/goalItem.js`). Nothing else in the runtime changed. `model.boons` is untouched. The at-once gain
  (`_applyBoosts`) loops `model.boons` and never saw Victory, so the table was the only path for the +10.
- `actionEventMana.test.js`:
  - the old pin "every item but the goal item has a row" is kept;
  - new it.each over the 7 committed presets plus the compiled `visits-day` fixture:
    - (a) no GOAL_ITEM row, default > 0, and the table gives 0;
    - (b) a real runtime + GameState + ledger, loaded, with a check visit left. A no-row control item adds the
      default. Receiving GOAL_ITEM leaves maxMana, currentMana and the loop counts unchanged. The panel's boosts have
      no goal entry and equal the block's rows.
- `actionNodesRuntime.test.js` :302: the table's keys are the block rows ∪ {GOAL_ITEM}.
- Docs: the compiler's doc comment, `action-nodes.md` (:25, :187), and the regenerated procgen docs index word counts
  (`procgen/README.md` region, `procgenDocs/generated/docsIndex.js`).

## Mutation
Dropping the `[GOAL_ITEM]: 0` line gives 17 red (8×(a), 8×(b), and the :302 key pin). Quotes:
- "expected undefined to be +0";
- The Noon Bell: "the loop's starting mana after Victory: expected 14 to be 4", the defect exactly.

## Gates
- Engine closure md5 8626ed2f79ca3dd501c2df8e0777e469, 42 files; closure ∩ diff = ∅.
- `action-nodes-compile --check`: all 7 byte-identical.
- `check-sidecar-fields`: ALL PASS. `generate-procgen-reference --check`: all match after the regen.
  `check-procgen-docs`: ALL PASS.
- Bounded vitest:
  - actionNodes/ + mysteryArchipelago/ + procgenDocs/: 1150 pass;
  - slow tier actionNodes/: 26 pass;
  - quickLaunch/ + rowInputKey + ciDocsOnly: 195 pass.
- CI at 721b89e5ae:
  - unittests 48158658910 success;
  - JavaScript Unit Tests 48158658911 success (3 shards, slow, producer --checks, browser and headless gates; train
    tier skipped, as on a slice push);
  - TT test-templates 48158763340 (dispatch) success, every batch. HEADROOM OK on every batch (max seedling-wasm
    327.5/600 s, 55%).
- JSUT per-file delta vs the train-339 push run 48124227181 at c862a05fb7: 1664 files on both sides. The only change
  is `actionEventMana.test.js`, 17 → 33 tests, all ✓.
- AN rows: 52 rows over fast, fast-bundled and playback-bot, status identical to base TT 48124226860
  (train-339 @ c862a05fb7), all passed.
- `git merge-tree` vs origin/main c862a05fb7: clean. Vs the queue's last trial, TRAIN 345 @68812a6de5: conflicts only
  in the two GENERATED word-count files (`procgen/README.md` region, `docsIndex.js`). Both sides regenerated counts.
  Resolve by re-running `generate-procgen-reference.mjs` at landing. No source conflict.

## Next
AN-COUNTTEN-1 merges this landing and re-records its own preset. Its playback-bot row should then hold the starting
mana at 8.
