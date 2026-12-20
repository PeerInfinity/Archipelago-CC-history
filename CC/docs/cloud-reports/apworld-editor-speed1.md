# apworld-editor-speed1 — the APWorld Editor draws only the regions that changed

Slice APWORLD-EDITOR-SPEED-1 (Opus). Planners `concept-library-content-planning-19`, then `-20`. Follows
[lost-room-warning1](lost-room-warning1.md), whose record left the editor's slowness open.

⚖ the maintainer 2026-12-19 (64806fbd-b963-4638-a7bb-df67297f62e5): make the editor answer faster on big worlds. Nothing but the speed may differ.

## 1. Base, head, landing

- **Branch:** `apworld-editor-speed1`, with main `04bd7f4183` merged in, tip `67eab3f766`.
- **Commits:** `8f78fb60dd` (code, 51 tests, doc), `95fffe5b31` (in-app row).
- **Landed:** train 476, merge `cabd4e6583`, main `feb330d3a3`.
- 9 files. No gitlink and no preset changed. None of the files is in the engine closure (43 files).

## 2. The defect

Every edit emptied the Regions tab and drew every region block again, and every destination picker got one option per region. On
`seedling_playthrough_maze` (263 regions) the tab held 269,614 elements, 236,775 of them options; on `ladx` (379 regions) 435,331.

## 3. What was built

In `frontend/modules/apworldEditor/`:
- `regionBlockInputs.js`: the ONE list of what a region block is drawn from. `_renderRegionsTab` compares it with what each block was drawn from
  and draws only the blocks that differ, plus any block a person pressed, typed in or focused.
- `pickerFill.js`: a closed name picker holds its blank, the shown name and the widest name. It gets the full list on focus or mouse press.
- The rule editors share one list of item suggestions instead of one per rule.
- `regionBlocks.test.js` with a fake page in `panelDom.testkit.js`: for every op kind and its Undo, the page equals a full fresh draw; blocks and options
  are counted, not milliseconds. In-app row `apworld-a-region-edit-keeps-the-scroll-position` (batch `apworld`).
- `docs/json/modules/apworldEditor.md`, section "The Regions tab draws only what changed".

## 4. Times

Main against the build in one slot on a quiet box, headless Chrome, median of 3, seconds:

| Step | Maze, before | Maze, after | `ladx`, before | `ladx`, after |
|---|---|---|---|---|
| Open the Regions tab | 4.7 | 2.5 | 11.9 | 2.9 |
| Re-roll opens its form | 8.1 | 0.25 | | |
| Choose a source | 16.0 | 1.4 | | |
| Choose a library entry | 8.6 | 0.13 | | |
| Generate | 18.5 | 3.3 | | |
| Undo the Generate | 9.8 | 0.27 | | |
| Edit an exit | 8.8 | 0.25 | 15.8 | 0.9 |
| Undo it | 6.9 | 0.23 | 13.8 | 0.5 |
| Rename a region | 8.0 | 2.4 | 15.4 | 3.0 |
| Undo the rename | 8.9 | 2.4 | 16.9 | 2.9 |

**Live site, beside the 12-19 run:** the maze world, the same scripted clicks, one run each (2026-12-20 02:36 PT, main `feb330d3a3`, load average
3.3 to 4.6). Seconds, the script's own waits included, so the editor's own gain is larger than these ratios:

| Step | 12-19 | 12-20 |
|---|---|---|
| Page loaded, until the library entry is chosen (tab opened, Re-roll, source, entry) | 55.1 | 5.2 |
| Generate, until both warnings show | 26.3 | 7.0 |
| Undo | 13.3 | 2.6 |
| From the start of the run until after the Undo (page load included) | 122.2 | 30.1 |

New steps with no 12-19 number: exit edit 0.31, its undo 0.25, rename 3.1, its undo 3.2. The page held 26,668 options, both warnings were word for
word as before, and there were no page errors.

## 5. CI at the tip `67eab3f766`

- JavaScript Unit Tests 50597898885: 37,229 passed, 7 skipped, 0 failed; slow 858 passed. Against main's run 50587475877 the only change outside the
  train tier is `regionBlocks.test.js`, +51.
- Test templates 50597944285: 13 of 13 jobs. Type check 50597898901: green. unittests 50597898871: no Python tests needed, so skipped.
- The new row: 8/8 normal (50597946030), 8/8 bundled (50597947977). Batch `apworld`: 146/146 normal (50597951518) and bundled (50597949882).

## 6. What to know before changing it

- **A block that reads something new owes a line in `regionBlockInputs.js`.** A forgotten document part or panel field makes every block be drawn (slow, not
  wrong). Another region's data or a module's own state is NOT caught that way.
- **A rename still draws everything.** It rebuilds the whole document, so every part is a new object. Opening the tab is the other full draw.
- **`getRegionEditor(id)` returns a new object at each call.** Compared by identity it redraws everything; compare whether there is one.
- **Scroll position.** When a block above changes height the browser shifts the page to keep its own anchor element in place. Turning `overflow-anchor`
  off for the draw is not enough: Chrome keeps the anchor and applies the shift at the NEXT draw. `_renderRegionsTab` moves the position by one pixel and
  back, which drops it. A check that scrolls again before each step cannot see this; the in-app row does its steps without scrolling between them.
- **Code that finds a picker by its options** must focus or press it first. The rule-type picker keeps its full list.

## 7. Mutants

27 on the unit tests and 3 scroll mutants on the in-app row, all red. Six were green at first because the test rows were too weak; the rows were tightened.

## 8. Not checked

Safari and real phones. A screen reader finds fewer options in a closed picker: read from the accessibility tree, not heard. Pickers and scroll position were
compared with main in Chrome 153 and Firefox 142.
