# boost-record1 — an ActionNodes boost is worked out from the items held, so a reconnect can't give it twice

Slice BOOST-RECORD-1 (Opus). Build session `content-sets-boost-record1`, planner `concept-library-content-planning-18`.
This record was written by `concept-library-content-planning-19` from the slice's notes and its landing packet; nothing was
measured again for it.

⚖ the maintainer 2026-12-16: 073eb22d (the mana fault needs a proper fix); 37e85a52-d8dd-4227-b668-e98dc8976401 (the design);
298030fa-e503-4213-87d0-97cacb0c0d06 (a wait or move made before the first item update is kept).

## Landing

- **Tip:** `530c9c6620f3f2738f9f6c4ecaa45ab5a7d061a7`, branch `boost-record1`. It merges client-connect-one-update
  `30a9263239` and main `ac6a735f30`. The two slices landed together: alone, the connect change would start a fresh page at 100
  of 140 mana in Omsi town.
- **Landed:** train 453, main `3d71a43ff5`, 2026-12-16 (PT).
- **CI at the tip, all success:** JavaScript Unit Tests 49985136834 (36,420 passed, 7 skipped; slow tier 845 passed),
  unittests 49985136811, test-templates 49985216835 with the multiclient job and all on-push batches. No in-app row changed.
- **No live check on the Pages site was made.** The browser runs below used the pair's own tree.

## The fault

A connect emptied the inventory and filled it again, and each refill gave every boost once more. Omsi town with everything checked:
280 mana, then 460, 640 and 820 after three reconnects. The single-update connect fixes plain reconnects, but not checks made offline:
there the item really goes away and comes back.

## What was built

| Commit | What |
|---|---|
| `7da29926a7` | The build, 14 files. |
| `529aac4348` | The citation of 298030fa beside two tests. |

A total is now **the loop's own part + copies held × what the item gives**. Nothing is added when an item arrives.

- `gameState/state.js`: the same for mana, only in a world with a per-item table (only ActionNodes sets one). Without a table it
  is the plain number, as before.
- `resourceChannels/resourceLedger.js`: the same for stats and resources. `resetRun()` takes no totals any more.
- `actionNodes/actionNodesRuntime.js`: only reports what is held. The adding code and its baseline are gone.
- `actionNodes/actionLiveSim.js`: an item's mana enters the simulated pool when it is received.
- `loops/loopState.js`: a save keeps the loop's own mana (`ownMana`), not the sum. Saving the sum counted the items twice when the save was
  loaded before they arrived.

## What a player sees

1. A reconnect or `/sync` no longer gives held boosts again.
2. Items that arrive before the first action give their mana at once (Omsi town 140 of 140, was 130).
3. Load Game gives back the mana the loop had, plus the mana of items received after saving. An older loop save starts with 100 of its own.
4. A wait or move made before the first item update is kept.
5. While an offline check's item is away after connecting, its boost is away too. If much was already spent, a running queue can
   end its loop early. Closing that gap is the job of a separate client slice, client-kept-offline-items.

No new player text.

## Measured in the app (the pair, headless Chromium, real MultiServers)

Every value equals the one added up by hand from the room's placements and the boost table.

| Case | Measured |
|---|---|
| Omsi: offline checks, connected, Send, two reconnects | 140, 100, 140, 140, 140 |
| Example, same steps: strength / gold | 1/5, 0/0, 1/5, 1/5, 1/5 |
| Omsi, fresh page, the slot already holds four items; rules loaded or built on connect | 140 of 140, both |
| Everything checked, three reconnects, `/sync`: Omsi mana; Example | 280; 1/5 throughout |
| Omsi: saved at 90, 20 more spent, Load Game | 90 of 140 |
| Omsi, new page: Load Game before the connect, then connected | 50 of 100, then 90 of 140 |

Limits: save and load went through the functions, not through clicks; the fresh-page cases ran once per route; the comparison
with main's old connect was made at `529aac4348`, not on the pair. The NES maze part was left out of these runs.

## Checks

- Bounded unit tests on the pair: 3,108 passed in 148 files, and 773 in 40 other files that name a changed file.
- Old against new gameState without a table: 800,240 values and 88,490 events, 0 different.
- 15 mutants, all red, restored byte-identical, control green before and after.
- Seedling engine closure: no changed file in it.

## Traps

- Boosts must stay **worked out**. Code that adds on receipt brings the fault back at the next path that empties the inventory.
- Save the loop's own part, never the sum.
- A mana pool can now be negative for a moment, while an item is away. The loop reset checks "0 or less".
- Point 5 above is expected behaviour here, not a fault of this slice.
