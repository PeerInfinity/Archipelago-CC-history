# lost-room-warning1 — the APWorld Editor warns when replacing a room leaves other regions without one

Slice LOST-ROOM-WARNING-1 (Opus). Planners `concept-library-content-planning-18`, then `-19`. Follows
[lost-event-warning1](lost-event-warning1.md).

⚖ the maintainer 2026-12-16 (14503ae4-fbc1-460f-8a2b-9755d26cc179): "Warn there too".
⚖ the maintainer 2026-12-16 (c486f3d3-7625-49cc-818b-982b3ade4ffd), "Use this": "It appears in the same place as the first
warning and goes away the same way. When both apply, this one comes first, because it's the bigger loss. The replacement
still goes through." Landing licences: 86e085d8 and c486f3d3.
⚖ the maintainer 2026-12-16 (97918515-aa84-4b1d-b072-64b3bd8cdfbd), "Own line": "The message goes under the buttons, across the
full width, and wraps there. The words stay the same."

## 1. Base, head, landing

- **Branch:** `lost-room-warning1`, with main `ac6a735f30` merged in, tip `1f737438b1`.
- **Commits:** `b746fb54b5` (the warning), `c5db4e99bc` (the status text).
- **Landed:** train 454, main `90eda9112a`.
- 6 files. No gitlink and no preset changed. None of the files is in the engine closure (43 files).

## 2. The defect

- Some levels are one room that several regions share: one entry holds the room, the others only name it. Replacing that room
  left the others with none, and only the issue list showed it. On `seedling_playthrough_maze` as it was then, 61 of 67 shared
  rooms had other regions, up to 13.
- The status text sat among the toolbar's buttons. With both warnings in it, the button row grew to 643 px in a 760 px wide panel.

## 3. What was built

- `frontend/modules/apworldEditor/lostEvents.js`: `lostRooms(before, after, slot)` and `describeLostRoom`. `_applyOp` asks it beside
  `lostEvents`, so every route is covered. The next edit or an Undo removes the line.
- `apworldEditorUI.js`: the lost-room line stands above the lost-event line, under the block and in the status text. The status
  text is its own full-width line under the buttons, and the buttons wrap.
- Tests in `lostEvents.test.js` (26 to 39). The in-app row `apworld-a-ready-made-room-that-loses-an-event-warns` now checks both lines.
  New row: `apworld-the-status-text-has-its-own-line`. A section in `docs/json/modules/apworldEditor.md`.

## 4. What to know before changing it

- **The reader is the issue list's own,** `sharedWorldAliasError` (`procgenCore/sidecarFields.js`), asked without the substrate labels.
  With them, the picker's relabel warned and the replacement after it was silent.
- **Silent by design:** a region that had no room before, one that gets its own room in the same edit, a deleted region, a room
  edit that keeps the shared world, a relabel, a rename.

Three points the planner accepted as built:
1. **Several shared rooms replaced in one edit give one line each.** Only a Document-tab edit can do that. All the lines also go in the
   status text, so there can be dozens.
2. **A hand edit that takes `shared_world` out of the payload but leaves it on the entry** warns, and the issue list agrees. The player
   reads the entry, so in play the other regions would get the new room.
3. **At 400 px** the tab bar runs off the right edge, and the exits' region pickers reach it. Both did before; left alone.

Not tested: redo. The panel has no Redo button, and the session's own redo does not pass through `_applyOp`.

## 5. Gates

- CI at `1f737438b1`, all success: JavaScript Unit Tests 49984719293 (train tier skipped), unittests 49984719371, test-templates
  49984717977, type check 49984719418, modified files 49984719342, rules addon 49984719340.
- Repeats, all 8/8: the L19 row normal 49984721211 and bundled 49984724551; the status row normal 49984727784 and bundled 49984731105.
- `apworld` headroom: 133.6 s of 600 s.
- Unit tests per file against main's suite run 49965446617: only `lostEvents.test.js` changed.
- Measured on every shared room, 0 differences from the raw JSON: a ready-made room (55 of 60 placements warn), Generate, a `jta` zone and
  a whole-key edit (61 of 67 each), relabel and rename (none).
- 8 unit mutants, each red on its aim. One stayed green at first, because two guards did the same job; one was removed.
- The status row against the old toolbar: red on the button row's height at both widths. An earlier mutant, the new line moved back
  among the buttons, was red on position and width but not on height.
- No committed preset with rooms gives the line, untouched or after an edit that replaces none.

## 6. Live check

2026-12-19, headless Chrome, `?game=seedling_playthrough_maze&seed=1`, Pages deployed from main `70b3666305`. On `level_19__r1c1`:
Re-roll, Source *Library entry*, Crossroads, Generate. One run, no page errors.

- The replacement went through. Under the block, in this order, and at the end of the status text:
  > ⚠ The old room was also the room of 3 other regions, which have no room now: "level_19__r1c5", "level_19__r3c3", "level_19__r5c5".

  > ⚠ The old room gave the event "L19 flag 1: bosslock@48,32 cleared", and nothing gives it now. A rule still asks for it:
  > exit "level_19__r1c1 -> level_19__r3c3". That way may stay shut in play.
- The button row kept its height: 64 px at a panel width of 760 px, 94 px at 400 px, before and after. The status text took 82 and
  157 px under it, the full width, with nothing past the edge.
- No warning before Generate. Undo took both lines away from both places.
- Still slow on the whole preset: about 55 s from opening the page until an entry could be picked, 26 s for Generate, 13 s for Undo.

## 7. Open

- The editor redraws every region on every edit, which is the slowness above. Not part of this slice.
