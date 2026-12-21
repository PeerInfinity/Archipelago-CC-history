# As built — JTA-ENERGY-FORMULA: Energetic Memory pays for the highest zone completed in the run

Small step `jta-energy-formula`, taken out of NEW-LOOP-RESETS-1. Base `c5656902cc`, main `8c31894eaa` merged once, tip
`a477edcee3`. Landed as train 492, together with train 493, at main `b32e065548`.
Rulings, ⚖ the maintainer 2026-12-21: 6dbfdb3c (the formula follows the highest JtA zone completed during the run);
cf0c99d6 (a zone is completed when it is left by its travel task; only inside this app; the push to `substrate`);
dc459255 (changelog entry; the text in the generated datasets).

## Why

The game's perk Energetic Memory raises the maximum energy at every energy reset by the zone the player stands in. With
NEW-LOOP-RESETS-1 every new loop, also Restart and Clear Queue, starts a new JtA run, so pressing Restart three times
would have paid +0.3 for nothing.

## What changed

- **The game** (`frontend/modules/journey-to-ascension`, fork commit `52a57d31fe` on `substrate`, before it
  `6241b770a2`): the state holds the highest zone crossed in this run. It is set when a Travel task finishes and cleared
  at every reset, after the gain is taken. Zones the reset skips for free don't count, nor do zones the app hands over
  as already completed. It is saved with the game, so a reload during a run keeps it.
- **Only inside this app** (managed mode). The stand-alone game keeps the original formula and tooltip.
- **Texts:** the perk's tooltip inside the app, the changelog entry "Fork 1.14", `docs/substrate-integration.md`, and
  the perk text in generated datasets (`generateDataset.js`).
- **Presets** `jta_dataset_test` and `jta_schedule_test`: tooltip text, `content_hash` and `dataset_id` only. No rule,
  no cost.
- **Test:** `frontend/modules/jtaSubstrateWrapper/energeticMemory.test.js`, 12 tests on the game's own build.

## Effect on play, measured

1,500 automated runs per formula with the stats driver. The gain is one zone (0.1) below the old one for a run that is
simply played; tasks finished (214 of 269) and highest maximum energy (752) stay the same.

| Case inside the app | Before | Now |
|---|---|---|
| Restart three times, nothing played | +0.3 | 0 |
| Zone 9 finished earlier in the loop, walked through | +1.0 | 0 |
| Zone 9 entered, not crossed | +0.9 | 0 |
| Zone 3 crossed, then back to zone 1 | +0.1 | +0.3 |
| Free zones skipped at the reset, three Restarts | +0.3 | 0 |

Still possible: cross zone 1 and Restart, again and again, for +0.1 each. That is played, so it stays.

## Evidence at the tip `a477edcee3`

- unittests 50733665398, JSUT 50733665469, TT 50733674312 (incremental 41/41 normal and bundled, apworld 147/147,
  playback-bot 52/52), apworld bundled 50733677336 (147/147): all green. JSUT per file against 50724764647:
  `energeticMemory.test.js` +12, nothing lost.
- Five mutants red, each restored byte-identical: free zones counted; handed-over zones counted; not cleared at a reset;
  active in the stand-alone game; not saved.
- Stand-alone game unchanged: old and new build give the same digest over 1,500 runs, 1,208 of them with the perk. The
  parity check (4 scenarios) passes too, but it never reaches the perk, so it does not cover this formula.
- `check-jta-*`: cost-hooks, dataset-load, dataset-transfer, generated-dataset, locations-roundtrip, managed-zone-skip
  and dataset-pipeline-preset pass.

## Not covered

- `jta_dataset_test` isn't played in the app by any test that runs: its row `jta-dataset-world-progression` was already
  switched off on main. `jta_schedule_test` is played (`jta-cross-substrate-foreign-award`).
- Not run: `check-jta-dataset-url-boot` (browser), `check-jta-balance-pass` (needs an exported rules file),
  `run-ui-parity`.
- Balance figures come from the stand-alone driver with the new formula patched in, not from play inside the app.

## Live

- The fork's own site was deployed by the push to `substrate` (run 50732064262) and serves the new build.
- This repository's Pages site: deploy run 50762570327 at `b32e065548` is green. Seven served files have the same sha256
  as that main: `generateDataset.js`, `datasetBehaviors.js`, both presets, and the game's `simulation.js`, `perks.js`,
  `changelog.js`. The same comparison before the deploy showed all seven as different. Files only: not played in a browser.
