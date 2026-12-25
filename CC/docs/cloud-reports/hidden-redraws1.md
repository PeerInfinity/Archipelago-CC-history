# hidden-redraws1: a hidden Region Graph waits for its tab (train 609, main 54bccd3c78)

⚖ the maintainer 2026-12-25 (option B): when Loop mode starts, the Region Graph redraws only when its tab is opened; an open Cost Debugger no longer redraws after every planned step.
Slice tip a42ec880c0 (code 29f7afde5a, in-app row 9d4bfc849c, main 8ac684b0b3 merged).

## What is built
- `regionGraph/regionGraphUI.js`: the discovery mode, each discovery setting and the first snapshot of a new world go through `whenVisible('rebuild', …)`; a discovery's recolouring through `whenVisible('discovery', …)`. `flushHiddenWork()` does each once on the next show.
- While the graph drawn is not the loaded world's and a rebuild waits, snapshots, moves and paths are skipped (`drawsAnotherWorld()`).
- After the layout of the rebuild that waited (`onDeferredRebuildSettled()`): the path is marked again from the game state, then the labels are written from the snapshot. A rebuild that starts no layout does the same at once; a failed one marks nothing.
- `graphInteractionManager.js` `onLayoutSettled`: a centring asked for while hidden is made there.
- `loopsCostDebugger/costDebuggerUI.js`: `stepPlanned` sets the selected step at once and draws once a frame at most; hidden, on the next show.

## Traps
- A rebuild reads the path but does not mark it, and a path event writes plain names over the labels' check counts: path first, snapshot after.
- A graph in front writes exit labels only when it builds, so an exit found since still reads "???" there. The in-app row leaves exit labels out for this reason, and the side of the player marker (it follows the layout).
- Loop mode's start writes discovery settings only if the Loops panel existed at the world's `stateManager:ready`. A row or a measurement in the small layout opens Loops BEFORE it loads the world. (An older bug; its repair belongs to a later slice.)
- The worker has no `uncheckLocation` command.

## Checks
CI at a42ec880c0, all green: JSUT 51721243783, unittests 51721243695, test-templates 51721252695, playback-bot bundled 51721257470, row x8 51721262677 (8/8) and bundled 51721267583 (8/8), tutorials 51721272430, -tracker 51721277520, -procgen 51721282552, -procgen-loops 51721287866, feature-checks 51721292643. Batch incremental at 31 % (bundled 32 %) of its budget.
Mutants: 16 of 16 by unit tests (`hiddenRedraws.test.js`, `costDebuggerFrames.test.js`); one in the row `region-graph-hidden-catches-up`.

## Times
Quiet box, three presses, ms; Generate Costs click to Loop mode on with its settings written, graph hidden.

| | before | after |
|---|---|---|
| players' layout, 357 regions | 5612/5098/4502 | 2552/2367/2396 |
| players' layout, A Link to the Past | 2731/2688/2863 | 1026/847/679 |
| players' layout, Seedling maze | 2252/2272/1949 | 430/354/359 |
| full layout, A Link to the Past | 6310/5797/5741 | 1008/918/733 |

Opening the tab afterwards: drawn within 0.3 s, at rest after about 1.1 s, in A Link to the Past 4.4 to 5.2 s (before: 0.2 s, and 1.1 to 1.6 s). The licence said 2 to 3 seconds.

## Left alone, not checked
A graph in view still rebuilds nine times at Loop mode's start. Not timed: a Cost Debugger in view while steps are planned. Not tried: a phone.

## Live check
2026-12-24 22:39 PT, public site at `?layoutPreset=default`, one page load, A Link to the Past. Deploy 51738218104 of 54bccd3c78 concluded success; the served `regionGraphUI.js` and `costDebuggerUI.js` equal main's, `dist/bundle.js` holds the new code and the running panel has it.
- A real click on Generate Costs: Loop mode on with its settings written after 0.74 s; hidden graph rebuilt 0 times.
- A real click on the Region Graph tab: one build, drawn after 0.22 s, at rest after 5.3 s; 239 regions and the player marker. No page errors.
- Not by hand: the Loops panel was opened and the world loaded by the script, not by clicks.
- The few discovered regions are small in the middle, because the view fits the hidden ones too; the same before this slice.
