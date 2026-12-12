# TAARR-2 — the text adventure prints its arrival once (resync skip + pin)

The maintainer's ruling (06:04:45Z, via planning-9): "Fix it (Recommended)". Probe: `content-sets-taarrival.md`.

**Tip `c0644dca4d25d4e913864ade34495b8e651ee965`** on `origin/taarrival2`, one commit on `origin/main` `d7b7f9e0ee`
(still main's head when re-measured at the end). The branch is pushed; it is NOT on main. Landing goes through the
planner's slot request.

## The change (3 files, +138, nothing else)

| file | what |
|---|---|
| `frontend/modules/textAdventureSubstrateWrapper/bridge.js` (+9) | In the `gameState:regionChanged` subscriber: a `resync: true` event naming the room already shown (`engine.state.currentRoomId`, with the world built) only sets `lastSeenRegion` and returns. A resync naming a DIFFERENT room still goes through `applyRegionChange`, because that is how the panel catches up with the host. Commented with the Flash (`flashSubstrate/bridge.js`) and Loops (`loops/loopState.js`) precedent. |
| `frontend/modules/tests/testCases/textAdventureWrapperTests.js` (+124) | New in-app row `tasw-resync-prints-arrival-once` (below). |
| `frontend/test-configs/playwright_tests_config-substrates.json` (+5) | Enrols the row (category `textAdventureSubstrateWrapper` → batch `fast`, on push). |

**Player-visible:** the room's arrival line prints once at boot instead of ~7–10 times. A panel opened later no longer
re-prints it either. Nothing else changes: a real move or a resync to another room still prints that room's arrival.

## The row: `tasw-resync-prints-arrival-once`

It loads the committed `meta_trial` preset (start `region_2_2`) and opens the panel. The expected arrival is computed
from the start sidecar's `prose.description`, and every count is read off the panel's `.tae-msg` elements.
1. After the load settles, the start's arrival is shown **exactly 1** time.
2. **Same-region resync from the REAL producer.** The row publishes another iframe's `iframe:appReady` as the
   `iframeAdapter` (the Cloudberry P4a row's pattern). As a premise, the row checks that gameState then publishes a
   resync naming `region_2_2`. The arrival is still shown 1 time, and the message count does not change.
3. **Different-region resync still applies.** The row posts a resync naming `region_2_3` straight into the text
   adventure iframe, using the adapter's own message shape (`createMessage(EVENT_BUS_MESSAGE, iframeId, …)`).
   - Why not the host bus: that publish would reach ~20 other host-side `regionChanged` subscribers (discovery,
     regionView, maze, playback, …) with a region the host is not in. No real producer ever sends a resync naming a
     region other than the host's, so on the host side there is no "true" way to make one.
   - Asserted: the panel's room title changes, and exactly +1 message appears (that room's arrival).
   - The row then posts a resync naming `region_2_2` and asserts the panel is back on the start.

## Gates

⚖ planning-9: the box could not take local browser runs (memory), so **CI replaces the local solo runs**. The local
×3 / solo-per-row runs were NOT done. My one queued local run was killed by the harness for low memory before it
took the box; no browser of mine ever started.

| gate | result |
|---|---|
| `node --check` testCases file + bridge.js | ok |
| bounded vitest (⚖ 52): `textAdventureSubstrateWrapper/` (all), `tests/testBatches`, `tutorials/tutorials`, `scripts/test/testWebgpu`, `scripts/procgen/lintGateLabels` (the label lint's gate), `client/core/messageHandler.outOfLogicGate` | **19 files, 411/411** |
| unittests (push) | **47287436078** success |
| JSUT (push) | **47287436067** success; `ci-vitest-summary`: suite 32477 passed / 0 failed; slow 474/474 |
| TT (dispatch) | **47287472118** success, all jobs. In the fast batch: `[PROGRESS 43/110] tasw-resync-prints-arrival-once PASSED 4.3s`; `HEADROOM OK test-substrates/fast: 178.9 s of 600.0 s (30%)`. The bundled fast job also succeeded. |
| tutorials batch (`test-substrates-manual`, `batch=tutorials`) | **47287476174** success, 25/25, includes `tutorial-walk-loops-adventure` PASSED; headroom 73.0 of 600 s (12%) |
| ×8 `tasw-resync-prints-arrival-once` | **47287480449**: Rate **8/8** passed |
| ×8 `tasw-thing-examine-in-play` (neighbour) | **47287483979**: Rate **8/8** passed |
| the other two TA walks, ×1 (they are in manual batches `tutorials-procgen` / `feature-checks` that the tutorials batch does not cover) | **47290559590**: `tutorial-walk-procgen-mixed-world` PASSED 42.6 s; `feature-check-content-theme-maze-look` PASSED 1.4 s (short, so it is quoted as a pass only, not as proof the panel was exercised) |
| **mutation red** (`taarrival2-mutant` `214b520ebe`: only the 4-line resync check removed) ×1 | **47287487425**: Rate **0/1**; `FAILED: tasw-resync-prints-arrival-once after 4.3s — condition: a same-region resync leaves region_2_2's arrival printed once (2; 2 message(s), was 1)`. The branch was deleted afterwards (origin + local; `ls-remote` → 0). The mutant push also triggered unittests 47287462918 and JSUT 47287462739; I cancelled the JSUT run. |
| gitlinks | 0 |
| preset moves | 0 (no path under `frontend/presets/`) |
| engine closure (`8626ed2f…`, the 42-file list in `~/.cache/tapick/closure.txt`) ∩ diff | ∅ (0 of 3 paths); train-tier: 0 `*.train.test.js` reference a touched path, so `train_only` is not owed |

- Not separately run: the other TA rows (`tasw-*`, `meta-trial-plays`, `concept-trial-plays`, the 4 TA block-mode
  rows). They are in TT's on-push batches, which all succeeded at this tip.
- Noise: `[sphereStateModule] Could not parse sourceName format: tasw-resync-prints-arrival-once` (warning). This is
  pre-existing, and every row that loads rules under its own `sourceName` logs it (e.g. `concept-trial-plays`,
  `discoveryModeCleanup`).

## Land-ask facts

- Branch `taarrival2`, tip `c0644dca4d25d4e913864ade34495b8e651ee965`, 1 commit on `d7b7f9e0ee` (= origin/main at
  measurement).
- Diff: 3 paths (above), +138/−0.
- Path-list md5 (`git diff --name-only origin/main...taarrival2 | md5sum`): `deb48108adabff7c54e8b20c2ad5cee1`.
- 0 gitlinks, 0 presets.
- CI at the exact tip: ut, JSUT, TT, tutorials, ×8, ×8, walks: all green. Mutant red, quoted above.
