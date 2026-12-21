# As built — PANEL-CLICKS-1: Locations and Exits get their own click settings; "Route clicks to bot" goes away

Slice `panel-clicks1`, branch `panel-clicks1`, base origin/main `6318824a18`. Landed as train 489 at main `c5656902cc`
(branch tip `b5e9239ce7`: main merged twice, at `49a14cd135` = train 483 (timer-future 2 at `5cb89a7e88`) and at
`a8f39a7d71` = train 485, which removed the Timer module).
Rulings: ⚖ the maintainer 2026-12-20 (00059293-f202-84af-9b56-26a6301fabf2, "All as recommended"); licences 0739581c,
488d067e, 00059293.

## What changed

- **The Locations and Exits panels each have their own click strip** (`regionView/panelClickStrip.js`, setting
  `moduleSettings.<panel>.clickActions`), built on the shared click-action registry and strip UI. Locations: *check now* /
  *send the bot* (no "add to path" there). Exits: *take the exit now* / *send the bot* (new action `path.takeExit`). The
  strip shows a `Bot: …` line with the bot's status, or "(not loaded)".
- **"Route clicks to bot" is gone**, with its storage key `playbackBot_intercept`, the event `playback:checkIntercepted`
  and `fromVisit`. The bot no longer takes other modules' checks; a panel sends it on purpose (`BOT_SENDER`,
  `sendByClick`). With the bot's panel closed, a send opens it.
- **When a click may not send the bot** (one decision point, `_mayNotBeSent()`): in Loop mode → "a click does not send
  the bot in Loop mode"; during a run of the bot (sphere queue, Discovery, its own "Any reachable location" checker, or
  Loops) → "sphere queue is active — stop or reset first", and the run goes on unchanged. A locked exit says
  `the exit "<name>" is locked`; an already checked location ends the click at once. A refused click stops an older
  click's walk. Stop, Play and Step end a click's walk; ▶ stays enabled during one.
- **Maze**: a new walk clears the "stuck" mark (`mazeRoomVisualizer.walkToTile`), so one walk with no way does not stop
  the next (separate commit `0521eb39d0`).
- Docs: user docs for the bot, Locations, Exits, Region Graph, Region Map, flashPanel; the settings-and-bot tutorial;
  developer docs (action nodes, mystery, playback-and-debugging, path-and-queue settings, procgen index).

## Deviations from the design (all cleared with the planner)

1. After train 483 the bot no longer drove the Timer, and train 485 removed the Timer module: the row for a Timer
   started in its own panel was dropped; the bot's own "Any reachable location" run still refuses.
2. The refusal keeps the approved words "sphere queue is active" also for the reachable-checker run, where they are
   inexact.
3. Play/Step end a click's walk and ▶ stays enabled during one (without it Play did nothing during a click walk; found
   by the mystery row).

## Evidence at the tip `b5e9239ce7`

- JSUT 50707340949: 38007 passed | 7 skipped | 0 failed; per-file delta vs train 485's JSUT 50700637028 = +62
  (sendByClick +29, index.clicks +23 replacing index.intercept 4, panelClickStrip +13, mazeRoomVisualizer +1,
  nodeSelectedRetired +1, mysteryArchipelagoLogic −1: the intercept's own row).
- unittests 50707340932 green; TT 50707350554 green (all batches, bundled included); headroom playback-bot 38 %, fast 56 %.
- Bundled playback-bot batch 50707353794: 52/52.
- Rows `panel-clicks-send-bot-adventure`, `panel-clicks-send-bot-maze`, `mystery-mode-bot-route-clicks` ×8:
  normal 50707356862 Rate 8/8, bundled 50707359645 Rate 8/8.
- Local: bounded vitest 110 files / 2452 passed; mutants M1–M8 all red on their aim, restored byte-identical; the
  Seedling engine closure ∩ changed files is empty.

## The served site at `c5656902cc` (Pages deploy 50722691979, no browser)

- All 40 files this train changed under `frontend/` and `docs/json/developer/procgen/` are served byte-identical to main
  (sha256). `index.intercept.test.js` and `timer/timerLogic.js` answer 404.
- The served `dist/bundle.js` carries the build stamp `c565690`, the Loop mode refusal and `path.takeExit`; it holds no
  "Route clicks to bot", `playbackBot_intercept` or `playback:checkIntercepted`.

## Live check on Pages at `c5656902cc`: PASSED, 9 of 9 (2026-12-20, 19:49 PT, one run)

Real clicks on the public site, headless Chromium, no module imports.

| What | Result |
|---|---|
| Both strips, first visit | "On click: check" (Locations), "On click: go through" (Exits) |
| Default click in Locations (Adventure) | "Catacombs" and "Black Castle Gate" checked at once; the exit BlackCastlePort opened |
| Both strips set by hand | "On click: send the bot"; choices: off / now / send the bot, no "add to path" |
| Exits, "send the bot" | BlackCastlePort: Overworld → BlackCastle |
| Locations, "send the bot", another region | "Blue Labyrinth 0": "Bot: routing via "BlackCastleExit" → …", then "Bot: walking to …"; checked, player in Overworld |
| Text adventure's own check, Locations on "send the bot" | counts (0 → 1, 61 ms); no "Bot:" line, the bot was not sent |
| "Route clicks to bot" | nowhere on the page |
| Page errors | none in either world |

The run did not itself record that the page was the bundled one: the loader imports `dist/bundle.js` from code when it is there, and the
script looked for a script tag. The bundle is served (see above), so that is the path the loader takes.
