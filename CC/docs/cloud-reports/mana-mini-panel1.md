# MANA-MINI-PANEL-1: as built

Landed 2026-12-24 as train 599 (657de7db0a), main 3a658d4de6; branch tip 1ed01368de. Main merged once into the branch (ccb9150ce2, on be7e0ed53e). No gitlink moved.
Licence: ⚖ the maintainer 2026-12-24; the seven texts approved word for word (4564d3a3), the line goes with a closed column (84c48a79).

## What it does
On the desktop, one line above the right column: the pool's name, a bar, "Loop N". The phone is unchanged.
- Shown while the world has mana costs or Loop mode is on; grey with "Loop mode off" after leaving Loop mode. A new loop: the number yellow for 3 s, the bar flashes red once. Below zero: a negative number, a red bar.
- `manaPanel` draws it; `miniPanels` decides when it shows and stores its switch; `app/core/miniStacks.js` holds the strips. A strip is a Golden Layout stack that is never removed: hidden means height 0, because moving its DOM would reload the iframes beside it.
- `miniOnly: true` in the moduleInfo: no phone tab, and not in Quick Launch's "All panels". The switch is in its Mini panels section.
- The switch is stored as on, off or never switched. Never switched means on, except on test and automation boots.
- A press on the strip or on the gap under it does not take the focus.
- Repaired: a column whose tabs are all closed beside a strip gets a proper tab again; a saved layout keeps its column widths; the Loops panel's own bar is empty below zero.

## Checks
- CI at 1ed01368de, all success: Test Templates 51654692102, JavaScript Unit Tests 51654693131 (slow tier included), train tier 51657504575 (5/5), unittests 51654693152. Headroom `fast` 67 % ES, 62 % bundled.
- At 6d6300a719, product code and rows unchanged since: the 7 Mana rows x8, 51650747426 and 51650750864 (8/8 each boot); headroom `incremental` 26 % both boots.
- Two reds at 6d6300a719, both test rosters that count every registered panel: the tutorial census and the Quick Launch button count. A new `miniOnly` panel owes both. Fixed in 1ed01368de, no product change.
- Real mouse on the box (ad62316d6e): focus in the maze kept in the normal and the NES view, with a control that loses it; tab drag, ×, gap drag, a closed column over a window resize.

## On the public site
2026-12-24, 22:46 UTC, one page load, headless Chromium, real mouse and keys; the served bundle carries 3a658d4. World: the omsi substrate test, Loop mode off.
- The line is 26 px high: "Mana", 100/100, "Loop mode off".
- Typing went on in Quick Launch's filter after a press on the name, the bar and the right end.
- The switch in Quick Launch: off 0 px, on again 26 px.
- No page error, no 429 or 503 in 347 requests; one 404, `customData/omsi substrate test_textadventure.json`, also in the local rehearsal.
- Not looked at there: Loop mode on, a new loop, a pool below zero. The in-app rows cover those in the bundled boot.

## Limits
- Mystery mode shows the line in Loop mode and has no switch for it.
- A world with manaEnabled rooms and no loop_costs does not show it with Loop mode off (no committed preset).
- "Loop 1" after a page reload: the count is not saved.
- Dragging another tab onto the strip is not handled.
- Owed: a Mana step in the tutorial `tracker-timer`; `manaPanel` is on NOT_COVERED_YET until then.
