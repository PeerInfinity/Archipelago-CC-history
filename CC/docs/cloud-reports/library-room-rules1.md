# library-room-rules1 — a library room in the APWorld Editor brings its own rules

Slice LIBRARY-ROOM-RULES-1 (Opus). Planners `concept-library-content-planning-22`, then `-23`.

⚖ the maintainer 2026-12-20:
- fe3c76fb-6f54-4449-a09c-3c240f2c03ff: Generate with a library room takes the room's own rules ("3 C for now. We might want to change this later, but not to A.").
- 6cbdbfed-cea5-4bb5-b710-d5fe9acc70bd: both warnings of the room save check appear after it too.
- f9ef9142-5b96-4abd-8dde-f0704ac32ae2 (2026-12-21 UTC): the world's locks and hand-written rules on that region go; "could not be checked" shows for a library room too; the texts as written.

## 1. Base, head, landing

- **Branch:** `library-room-rules1` on main `8c31894eaa`, tip `954498b846`.
- **Commits:** `9e11f2a98b` (bounce), `b9f77b936c` (editor), `954498b846` (in-app rows, docs).
- **Landed:** train 496, merge and main `a9d132631a`; all 21 files equal the tip. Pages run 50765893791.
- 21 files. No gitlink, preset, world or region library file changed. None of the files is in the engine closure.

## 2. The defect

Generate with a library room put the room in but kept the region's old rules. The rules could then ask for things the new room does not need, or
miss what it does need, and nothing said so.

## 3. What was built

- `apworldEditor/roomRules.js` (new): works the rules out from the placed room, puts them on the region, words the message. A rule that asks for the same
  thing keeps the world's own spelling and is not named as changed.
- Room and rules are one edit: `set-region-sidecar` takes an optional `rules` map, `regenerate-region-sidecar` writes the same with a library source.
- After Generate the room check runs, compared with the world as it was opened. Its words for a library room are `LIBRARY_ROOM_WORDING` in `saveCheck.js`.
- `bounceDemo/bounceLibraryEntry.js` says what each exit needs without a plan slot too. The editor tells every room which side the player comes in by;
  cloudberry needs that for its free way back.
- An entry that does not say what an exit or a check needs is refused. No shipped file is like that.

Generate without a library room and the pipeline's own library rooms give the same bytes as before.

## 4. Effects to know

- The lost-event warning no longer comes when only the replaced region's own rules asked for the event: those rules go with the old room. Level 19 of
  `seedling_playthrough_maze` is the example; level 101 still warns.
- To change the rulings later: keeping old locks is `withRoomRules` in `roomRules.js`; not saying "could not be checked" is `notChecked` in
  `LIBRARY_ROOM_WORDING`. Each also has tests and doc lines.

## 5. Checks

- Before and after, byte-identical: 848 single Generates and 138 pipeline worlds. 12 more `shuffledSpiral` worlds refuse with the same error in both.
- 14 mutants, all red. Tests: `libraryRoomRules.test.js`, `bounceLibraryEntryNeeds.test.js`, more in `lostEvents`, `saveCheck` and `saveCheckPanel`.
- In-app rows (batch `apworld`): new `apworld-a-library-room-brings-its-own-rules-and-is-checked` and
  `apworld-a-ready-made-room-whose-rule-goes-too-does-not-warn`; `apworld-a-ready-made-room-that-loses-an-event-warns` moved from level 19 to 101.
- CI at the tip: JSUT 50740557931, TT 50740557139, `apworld` bundled 50740560274, `tutorials-procgen` 50740609152 and 50740622502 (bundled), the five new
  and changed rows x8 50740563376 and 50740565997 (bundled): all green, both rates 8/8.
- **Live check on Pages** (2026-12-21, main `a9d132631a`; two changed files equal main by sha256, and the bundle holds the change), real clicks:
  - 12 of 12: a shipped room on `concept_maze` `region_3_4` brings its own rules, both named, one edit, one Undo brings back all; both warnings word for
    word, gone after Undo; no event line at level 19 of `seedling_playthrough_maze`, one at level 101; no page errors.
  - The two refusal texts were not checked on the live site; a unit test compares both word for word, and the 'every exit' form was seen in the browser
    before landing.
  - No shipped file brings both warnings. For that part the script served a changed copy of `demo-maze-pack.json`, with one wall more in the room Spur.
    Everything else came from the site.

## 6. Open

- Edit ▸ on a placed bounce room is refused; not part of this slice.
- A message with 72 changed rules takes almost half of a 420 px panel. No shipped room fits a region that big, so there is no height limit.
- Not checked: Safari, Firefox, real phones, a screen reader.
