# find-game1 — connecting finds the slot's game

Slice FIND-GAME-1 (Opus), slice B of AN-MULTIWORLD-1. Build session `an-multiworld1`, planner
`concept-library-content-planning-15`, mystery owner `mystery-planning-archipelago-4`.

⚖ the maintainer 2026-12-15 (848cad4b-4ebc-45da-8ae0-9fb826f0e098): "Find it, for every game".

## Landing

- **Base:** main `219a46c91e`. Branch `find-game1`, one commit, never rebased.
- **Slice commit:** `0db14e68d0d078bd02334e541cf8ef1f06a744ba`, four files, all in `frontend/modules/client/core`.
- **Landed:** train 429; main `8aa690356e181d9d0332a8021ddaaa6afb474aa2` contains it, with `messageHandler.js` identical.
- **CI at the slice commit, all success:** JSUT 49650073835 (35,431 tests, 0 failed; against main only
  `messageHandler.connect.test.js` differs, 48 -> 64 tests), test-templates 49650116212 (the multiclient job passed;
  fast batch 149/149, 34% headroom), unittests 49650073749 (its Python jobs were skipped: no Python changed).

## What it does
When nothing loaded says which game the slot plays, the client tries the room's games in turn. InvalidGame alone moves to the next one; the loaded rules' game goes first. Once a game is accepted, its packets wait while that game's rules are found, as if the player had picked it, so it logs in once. No new text on screen.

## Four choices beyond the ruling (accepted by the planner)
1. If the server refuses both game and password, only InvalidPassword is shown: the game was the client's guess.
2. A server that hangs up during the tries is tried on two connections, then the player is asked. This stops an endless retry.
3. A game typed while the tries run is used only if every game of the room is refused.
4. If the loaded rules' game was already refused, it is not tried again.

## The 16 changed tests: why each follows from the ruling
connect.test.js
1. waits for a pick, then connects as picked: the question now comes only after every game is refused; the pick part is unchanged.
2. multi-game room, no preset: the games are tried (loaded one first) instead of asking at once.
3. multiworld rules, another player's name: the loaded game is now tried first, not withheld; once refused, the next goes out.
4. builder game at another seed, another name: the question comes after the refusals; still nothing is built for a game only tried.
5. local generated world at this seed, another name: the same.
6. overlay refused with InvalidGame: the build is still dropped; the room's other game is tried before asking (Connects 1 -> 2).
7. no preset after a refusal: the other games are tried, never the refused one again, then the question.
8. reconnect gets no second retry: its claim is unchanged; one extra Connect (a try) happens before the drop (2 -> 3).
9-11. a new attempt gets its own retry (three rows): the retry now shows as the next game being sent, not as the question.
12. a pick at the retry's question: the question must be reached through refusals first; the claim is unchanged.
13. loaded builder game as the fallback: the build is still dropped; the other game is tried before asking (1 -> 2).
lookupCarry.test.js
14. the waiting state: carried while the games are tried, cleared when the question appears.
seededGapHold.test.js
15-16. another slot logs in: Questy's game was reached by the prompt, now by tries. The held checks are still dropped and nothing is sent, but they are looked at once that game's rules load, as after a pick.

## Tests
34 test files naming messageHandler: 560 passed.

## Mutants (connect.test.js; each restored, sha256 equal, 64 passed after)
- Tries ignore InvalidSlot: 2 failed / 62 passed. "a wrong slot name stops at the first refusal, shown as today": expected length 1 but got 2.
- Tries survive a closed socket: 5 failed / 59 passed. "the socket drops mid-way ...": expected { seq: 1, ... } to be null.
- Loaded game not first: 3 failed / 61 passed. "the loaded rules' game goes first ...": expected [ 'A Hat in Time', ... ] to equal [ 'APQuest', ... ].

## Real server, real browser (Chrome headless, link with playerName only)
The room listing and Connects are from the page's own socket. The question never appeared in any run.
| Room, slot | Games tried | Result |
|---|---|---|
| 4 games, The Noon Bell, mystery mode | A Short Hike, The Noon Bell | Connected, right case loaded |
| the same, after a reload | A Short Hike, The Noon Bell | the same |
| 4 games, The Last Tide, default mode | The Noon Bell, The Last Tide | Connected, right case loaded |
| no mystery, APQuest (+ reload, same) | ChecksFinder, A Short Hike, APQuest | Logged in; waiting for APQuest rules |
| no mystery, A Short Hike | ChecksFinder, A Short Hike | Logged in; waiting for its rules |
| no mystery, ChecksFinder | APQuest, A Short Hike, ChecksFinder | Logged in; waiting for its rules |
| wrong slot name | one | Connection refused: InvalidSlot |
| password room, no password in the link | one | Connection refused: InvalidPassword |
| one-game room, APQuest | APQuest | Logged in; waiting for APQuest rules |
"waiting for ... rules" is today's behaviour for a hand-written world with no preset for the room; picking the game by hand ends in the same place.
The server announced each login once, as "playing <game>", and nothing for a refused try.

## Not run
- A wrong password typed by a person (only a missing one; the server gives the same refusal).
- "No game fits" against a real server (unit test only: a real room always lists the slot's game).
- The browser run was at base 99aa0641ba, before the fast-forward to 219a46c91e. The four files are the same; the unit tests were rerun after it.
- The multiclient row: in CI (TT).

## Finding: the app has no password field

Every connect call in `mainContentUI.js` passes an empty password, and no field asks for one. A room with a password
cannot be joined from the app. This was so before the slice and is not fixed here; the mystery multiworld guide tells
hosts not to set one.
