# MYSTERY-NOTICE-HEADER-1: as built

Landed 2026-12-25 as slot 615, main 2eb5b71848; branch tip b835635868. Gitlink `frontend/modules/mystery-clue-game` dd6c6a8463 → 72254cacd2; the game's main was pushed first, as a fast-forward, and its public site was built from it. No spoilers in this file.
Licence: ⚖ the maintainer 96a12fd3 ("B: follow the header's real height").

## What it does
- On a phone a long notice stays below the header, so it no longer covers Hint and Settings. The notice scrolls inside, as before.
- `ui/world.js` measures the header (and the lock line, when it is shown) with a ResizeObserver and hands the height to the stylesheet as `--top`; `.notices` in `ui/world.css` takes its height limit from it. Until the script has measured, the old limit holds (screen height less 90 px).
- Four test scripts (random-links-check, loop-box-check, loop-effects-check, loop-regions-check) wait until the page is ready before they click.

## Measured
- 100 places (sizes, layouts, titles, lock line) before and after: no header button is covered after the change. Above 600 px four places differ, all of them places where a header button had been covered.
- 320x568: the notice's top moves from 78 to 119 px and 437 px are left for it (406 with a long title, 350 with the lock line). The least room is 168 px, at 568x320 with the lock line.

## Checks
- New checks in `scripts/saved-timeline-check.mjs`, one of them with a header grown by a row: 10 fail on the old page in each of 2 cases, all green on the new one.
- The four scripts: with the page 1.5 s late, loop-regions and random-links were red before and are green now; loop-box and loop-effects were green both ways, and red before / green now at 3 s. A page that never gets ready still fails all four.
- Game at 72254cacd2: `npm test` 315/315, `validate-world` 46 cases, 0 errors, page checks 48 of 48 cases, each once.
- CI at b835635868: JavaScript Unit Tests 51746407358 (train tier skipped, as on every slice push), unittests 51746407386 (Python jobs skipped), Test Templates 51746406372 with the mystery batch 36/36 in both boots.

## On the public sites
Real mouse, headless Chrome, the game's own notice up, at 320x568, 390x844 and 1400x900: every header button is free and Settings opens and closes.
- The game's own site, 2026-12-25 06:47 UTC: 0 failed; Hide pressed at each size.
- Our site, 2026-12-25 09:44 UTC, the mystery page opened by itself: 0 failed, one page load, resized; Hide pressed at 1400x900 only. The two served files equal 72254cacd2.

## Limits, older and unchanged
- A long notice can still lie over the autoplay's strip, which is below the header.
- Above 600 px, where the header has two rows, the notice overlaps the lower edge of the buttons by 1 px.

## Not checked
- The page inside the app's own panel on the live site: covered by the stand-in host and the in-app rows only.
