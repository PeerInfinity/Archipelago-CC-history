# As-built: `an-reveal1` (AN-REVEAL-1)

In the mystery cases a visit stays "???" until the player has made a visit that leads to it and has what it needs. Its card says what kind of thing is missing, never which one.

- ⚖ the maintainer 2026-12-24 (11bdc014-210b-4e2d-b665-17c32fb0eb45, question 2 A): "needs a paper", "needs a question solved".
- ⚖ (eef305c4-7612-4085-9025-bc7bdce6723e): no card for a visit that only "???" visits lead to.
- ⚖ (abd9e41e-9207-48f8-9641-36ea4e843fa4): "a paper" and "a question solved" in the Rule and Item lines.
- ⚖ (bf1b5245-77f2-4b54-8e5b-2b7d41aa216f): a question also shows once it can be solved.
- ⚖ (4b209039-133c-43ae-ae79-fd05374c6722): the joined form "??? needs a paper and a question solved", the Inventory's words and the help page's sentences.

Branch tip `5359ab3ea36f171d19e85bc252ecfa0c369dd8fb`. Landed in the train commit `3aa8852138abbd081244d2c346238daa76bb237a` (train 589); main `42caed675133a8138fa67d075308490d7cf0b353`. Deployed to Pages by run 51590396889 (success).

## What a player sees

- With discovery on, the card of a visit that is not ready reads "??? needs a paper", "??? needs a question solved", or both. With nothing missing it is a bare "???": a visit that leads to it has not been made.
- A name that has shown stays until the page is reloaded or a game is loaded.
- Some questions stay hidden until they can matter or can be solved. The main question always shows.
- Rule and Item lines say "a paper" for a paper not held and "a question solved" for a hidden question. Another player's item keeps its name.
- The Loops queue, Loop Stats, the bot's messages, the console, the pick lists and "Completed before" keep the same names back.
- The bot plays the same visits and loops as before. Worlds whose goal is not a question do not change.

## What changed

- `actionNodes/mysteryNames.js` (new): the rule, as pure functions. A world is a mystery when `model.questions` is not empty; no world is named in the code.
- `discovery/nameGate.js` (new): one gate for every way in. `DiscoveryState` asks it, and the texts ask it while discovery is on. The game rules and the plans never read it.
- `actionNodesRuntime.js` keeps what has shown and sets the gate; `actionModel.js` leaves the numbers out of a refusal for a paper not held.
- `loops/`, `inventory/`, `playbackBot/`, `client/ui/`, `discovery/`: their texts ask the gate.
- Docs: `action-nodes.md` § Names a mystery keeps back, and the user page `actionNodes.md`.

## Differences from the brief

- "Show unowned items" hides the name of a hidden question's event. The brief said to leave that box alone.
- The refusal reads "needs a paper"; at first it read "needs a paper 1 (has 0)".
- An old row, `an-same-monday-clock`, expected a refusal to name a paper not held. It now demands the opposite. CI found it.

## Known leaks and limits

1. "Show unowned items" lists the papers by name (off by default).
2. A paper that comes early can name a visit, once a visit that leads to it was made, and that name can say more than the paper.
3. Spoiler Checklist, Path Analyzer, JSON and the cost debugger name everything. The Region Graph's lines show that a hidden visit exists.
4. After a page reload a visit without a check no longer counts as made, so what it led to can be "???" again.
5. In a new game of the same seed in the same browser, the mystery page can show visits of the earlier game (read in the code, never seen).
6. A "???" wait in the queue can show an opening hour.
7. A refusal could read `needs "???" solved`; in the six cases no visit needs a hidden question.

## Tests

- JavaScript unit tests, base to tip: +108 in five files (`mysteryReveal.test.js` 94, `nameGate.test.js` 11, three files +1 each).
- New in-app row `mystery-mode-held-names`: all six cases through their own links.
- Deliberate faults: 26, all caught, in a small stand-in runner in plain node and not in vitest.

## CI

- At the tip, all success: JavaScript unit tests 51555834675 (41,586 passed, 7 skipped; slow 905), train tier 51555837708 (241), unittests 51555834572, templates and on-push batches 51555833881, playback-bot bundled 51555841071, tutorials 51555845139, tutorials-procgen-loops 51555848913, bot-walks 51555852948.
- The new row x8: 8/8 normal (51555856845), 8/8 bundled (51555860889).
- An earlier tip, `464dcd65a5`, was red on `an-same-monday-clock` in both boots.

## Pages check

On the public site at `42caed6751`, after the deploy: fresh profile, real mouse clicks, all six cases, one page load at a time.

- The cards show the approved words. No held name in the visible text, the graph's labels or the visible tooltips: at load, after a click on a "???", after a visit, with Loops, Locations and Playback Bot open, in 14 looks while the bot played, and after a reload.
- A click on a "???" does nothing: no queue row, no act, no message.
- Names that had shown stayed after the visit. After a reload some were "???" again, as in limit 4.
- "Show unowned items" listed five held papers in The Same Monday, and none once turned off again (limit 1).
- No page errors.
- Not checked there: a phone layout, a multiworld with a server, the Discovery panel, the console, "Completed before", and the limits 2, 5 and 6.
