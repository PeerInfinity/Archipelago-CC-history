# lost-event-warning1 — the APWorld Editor warns when a replaced room takes an event the rules still ask for

Slice LOST-EVENT-WARNING-1 (Opus). Planners `concept-library-content-planning-17`, then `-18`. Maze-side review:
`tile-primitives-design-20`.

⚖ the maintainer 2026-12-16 (b4589528-706a-49eb-815f-6a492049592c): "Land it, warning next".
⚖ the maintainer 2026-12-16 (14503ae4-fbc1-460f-8a2b-9755d26cc179): "This text, the version for several events, and this
place. The replacement still goes through."; "(this visit)" names stay; the maze's name list: "Yes, complete it".
⚖ The other forms: f0db5ddb-20ef-45f7-acc9-5d88c5d7a2d3 (one event, several rules), c486f3d3-7625-49cc-818b-982b3ade4ffd
(three grammar variants). ⚖ 86e085d8-18c0-462a-a4cd-5016d491d684: the extra true error for hand-pasted room data.

## 1. Base, head, landing

- **Branch:** `lost-event-warning1`, on main `790fc3bfd7`, tip `9d30dbe614`.
- **Landed:** train 447, main `b308f24a413d1b819a7d08c217b47752e22f8668`.
- 9 files. No gitlink and no preset changed. None of the files is in the engine closure (43 files, `78e5a689f3`).

## 2. The defect

Replacing a region's room could lose an event that other rules ask for, and the editor said nothing. On
`seedling_playthrough_maze`, a ready-made room lost one in 60 of the 96 placements over rooms that give events, in 15
regions; Generate in 36 of 58, in 18 regions. The earlier figure, 52 of 84, counted obstacles and buttons but not pick-ups.

## 3. What was built

- `frontend/modules/apworldEditor/lostEvents.js`: `lostEvents(before, after, slot)` and `describeLostEvents`.
- `apworldEditorUI.js`: `_applyOp` asks it after each applied edit, so every route is covered. The warning stands under the
  region's block and in the status line. It belongs to the document that edit made: the next edit or an Undo removes it.
- `mazeRoom/mazeSerializer.js`: `tileGridApLocationNames` also lists lock and button events, never a `local` one. That ended
  33 false "its check can never fire" warnings on the untouched preset.
- Two test files, one in-app row (`apworld-a-ready-made-room-that-loses-an-event-warns`, batch `apworld`), and a section in
  `docs/json/modules/apworldEditor.md`.

## 4. What to know before changing it

- **A substrate change is two edits.** The picker relabels the entry, then Generate replaces the room. Read by its label, the
  old room gave nothing, so the warning came on the relabel and was missing on the replacement. A room is therefore read as
  the substrate that built it (`payloadBuiltBy`).
- **The check is by name, not by play.** A room that kept a lock but lost its button still counts as giving the event.
- **Silent by design:** the flash Seedling rooms (they list no names), deleted regions, `goal` events, a document's
  `helpers`, and events collected on reach whose location a zone deletes.
- **The way shows SHUT, not open,** when the event is lost: the app never holds the event.
- A pick-up refused too early is given on a later step, once its rule is met (43 of 44 events; the 44th has an always-true rule).
- The check costs about 11 ms per edit on the 262-region preset.

## 5. Gates

- CI at `9d30dbe614`, all success: JavaScript Unit Tests 49937183445 (train tier skipped), unittests 49937183762, type check
  49937183711, test-templates 49937180881.
- Repeats of the new row: normal 8/8 (49937197181), bundled 8/8 (49937202481).
- `apworld` headroom: 159.7 s of 600 s; the row takes 1.6 s.
- Unit tests against the same base SHA (49914424944, where the suite ran): 1879 to 1881 files, 36838 to 36868 tests.
- 9 unit mutants and one of the row, each red on its aimed assertion.
- No warning on any of the 68 committed documents with rooms, unreplaced.
- **The row was first built on the whole preset and took 90 to 108 s,** with one wait of 8.5 s against an 8 s limit, because the
  editor redraws all 262 regions on every edit. It now cuts L19 and its neighbours out of the preset when it runs.

## 6. Live check

2026-12-16, headless Chrome, the live page with `?game=seedling_playthrough_maze&seed=1`, after the Pages deploy of `b308f24a41`.
On `level_19__r1c1`: Re-roll, Source *Library entry*, the first entry (Crossroads), Generate. One run.

- The replacement went through, and this stood under the block and at the end of the status line:
  > ⚠ The old room gave the event "L19 flag 1: bosslock@48,32 cleared", and nothing gives it now. A rule still asks for it:
  > exit "level_19__r1c1 -> level_19__r3c3". That way may stay shut in play.
- No warning before it. Undo took it away from both places. No page errors.
- It was slow: 47 s until the entries were listed, 44 s from Generate to the answer, 20 s for Undo (laptop in use by other
  sessions).

## 7. Open

- **Regions left without a room** (text approved in c486f3d3, separate step): replacing a room that several regions share leaves
  the others with none. A ready-made room does it in 55 regions, against 15 that lose an event.
- **The editor is slow on the 262-region preset:** one redraw took roughly 2.6 to 8.5 s on the loaded laptop, and the live
  steps in § 6 took 20 to 47 s. The check adds about 11 ms of that. The editor was not timed without it.
- **The toolbar swells with a long status line** (seen in the live check's screenshot, a panel about 760 px wide): the status text
  wraps in a narrow column, off the right edge, and the toolbar grew to about 520 px, half the panel. The Generate answer alone is
  about 270 characters and goes there too, so the layout is older; this warning adds about 190. The line under the block is fine.
- **For tile-dead-kept-cleanup:** it removes `level_0__r1c6`, which `lostEvents.test.js` pins.
