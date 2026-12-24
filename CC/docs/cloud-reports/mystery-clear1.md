# MYSTERY-CLEAR-1: as built

Landed 2026-12-24 as train 601, main 3a658d4de6; branch tip 264c42d4b9. Gitlink `frontend/modules/mystery-clue-game` 233579e162 → a9de045474; the game's main was pushed first, as a fast-forward, and its public site was built from it. No spoilers in this file.
Licence: ⚖ the maintainer 1499b3d1, 24de2fbb, ffcd85e5, 9e126568. The built words and the room rule equal the answers.

## What it does
- A mystery that was played before in this browser, started with nothing checked yet in this game: the page asks "You have played this mystery before in this browser. Clear what was saved?" ("Clear it" / "Keep it") before the page shows anything of the case. On a server it waits for the player's checks first. Not after a reload, and not when the mystery had only been opened.
- The host decides (`frontend/modules/mysteryArchipelago/newGame.js`): it tells the page whether it may ask, and clears its own saved loops along with the page's save.
- "Start over…" and "Reset trust…" ask in question boxes of the page (`ui/ask.js`) and work inside the app. "Watch the autoplay…" is hidden there.
- While a question is open the Playback Bot waits up to 30 seconds, then says "the mystery page is waiting for your answer".
- Joining a room frames the page anew, with the room's own save.
- Closing Film: one visit has a new name, so the case has a new version (graph, preset and string fixture went along in the same commit).

## Checks
- Game at a9de045474: `npm test` 315/315, `validate-world` 0 errors, page checks: 47 cases green by `page-checks-all`. **custom-house-fire hung** in that run and was stopped; run again with a runner of our own, in three lanes with time limits, 30 of 30 checks green.
- CI at 264c42d4b9: JavaScript Unit Tests 51659917661 (42068 passed, 7 skipped, 0 failed; slow 913), unittests 51659917660. At 7ecb77904c, which differs only in two vitest files: train tier 51650291681, Test Templates 51650295441 (with `mysteryServer.spec.js`; mystery batch 35/35 in both boots), manual batches 51650299401, 51650303098, 51650306655, 51650310330, and the rows `mystery-mode-clear-saved` and `-bot` ×8 in both boots, 8/8 each (51650313795, 51650317407, 51650320843, 51650324466).
- One red on the way: at 7ecb77904c three tests in `docLinks` and `docsRender` pinned the number of doc links; a new link needs both counts raised.
- 24 mutants killed; one redundant guard removed.

## On the public sites
2026-12-24, real mouse, headless Chrome.
- The game's own site, 20:27 UTC: played alone it does not ask; both buttons ask and work; starting over keeps the page's settings; the three published files compared equal a9de045474. The script answered the reload itself.
- Our site, 22:48 UTC, served bundle carries 3a658d4, two page loads, The Noon Bell: first visit no question; second visit the question, with the saves untouched while it asks; "Keep it" keeps the reading; both buttons ask in the approved words; starting over goes back to the first paragraph. No page error, no 429.

## Limits, accepted or known
- If the app is about to send checks made offline to the room, the player is not asked; "Start over…" clears.
- The same file offline and in a room shares one list of loops; "Clear it" clears both.
- Two rooms of one seed, neither with a check, in one session: no second question.
- Two tabs on one case: the other tab can write its old save back after a clear.
- A multiworld already under way with the old Closing Film can't be finished on our site (said in ffcd85e5).
- On a server every world counts its checked locations once per snapshot: about 2.3 microseconds with 95 checked.
- The page is empty behind the question; the Region Graph beside it already shows the start of the new game.

## Older fault found
While the notice "Before ¶N, the story gives away the answer" is up, it covers "Reset trust…" and "Start over…" in the open Settings menu until "Hide" is pressed; the same before this change. The repair is approved (ab5efa06) and is a slice of its own, MYSTERY-SETTINGS-COVERED-1.

## Not checked
- Why custom-house-fire hung (path-check seed 456, right after random-links in the same tab), and whether it does so at the older game commit 4120f6e.
- "Clear it" on the opening question, and joining a room, on the live site: covered by the in-app rows and the server spec only.
- Reconnecting in the same page after a dropped connection: unit tests; the server spec covers the drop.
