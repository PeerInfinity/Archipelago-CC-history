# TAARR-1 — why the text adventure printed its arrival text 7× (probe)

Probe only, no fix built. Measured on `origin/main` `d7b7f9e0ee` in the scratch worktree
`Archipelago-CC-wt-taarrival`, with its own server on :8137, under the box lock (kind `browser`), using headless chromium,
`?rules=./presets/meta_trial/AP_1/AP_1_rules.json` (start `region_2_2`, *The Stopover*).

## Verdict: the APP (b), on a normal user path. Not the script, and not the click

- **Cause.** Two host-side "where the player is" re-sync publishers broadcast `gameState:regionChanged`
  `{ newRegion: <current>, oldRegion: null, resync: true }` to **every** iframe whenever **any** iframe connects:
  - `frontend/modules/iframeAdapter/iframeAdapterCore.js:229`: 500 ms after each iframe's first registration;
  - `frontend/modules/gameState/index.js:332` (`handleRemoteAppReady`): when each remote announces ready.

  The default layout mounts **9 iframes** at boot. Measured, in addition to the text adventure: maze lab, seedling lab,
  JtA, omsi, flash placeholder, bounce, cloudberry and noiz2sa. So the text-adventure iframe receives one re-sync per
  iframe that connects. Its bridge does not check `resync`: `textAdventureSubstrateWrapper/bridge.js:805`
  → `applyRegionChange` (`:779`) pushes `arrivalLine(...)` through `engine.displayMessage` for **every** event, even when
  the room is already current. `engine.setCurrentRoom` is idempotent, but the message log is not.
- **The examine click is not involved.** In TAPICK's shots, the arrival shot shows 1 print and the examined shot shows 7.
  In this probe, **10 arrivals were already in the DOM before any click**, and the click delivered **0** further events.
  TAPICK's arrival shot most likely caught the log just after a `rebuildWorld` → `engine.loadWorld` (which clears
  `messages`), before the later re-syncs arrived. That is inferred from timing, not measured. The count (7, 9, 10) varies
  with how many iframes connect after the world is built.

## Measurements (iframe-side `message` listener + `.tae-msg` count)

| run | how the panel was opened | arrival prints | `regionChanged` received (all `resync: true`, all `region_2_2`) |
|---|---|---|---|
| bus #1 | `ui:activatePanel` (as TAPICK's script) | 9 (at Items visible) | 9 at that point |
| bus #2 | same | 10 | 18 |
| bus #3 | same | 5 at +5 s → 10 at +6.5 s | 16 at +6.5 s: 9 from `gameState-init`, 8 from the iframe adapter |
| **tab** | **clicking the "Text Adventure Substrate" tab, as a user does** | **10** | 18 |

- After the click, every run printed **+0** arrivals and received **+0** `regionChanged`. (The probe's own click on the
  thing missed: the link element was not found. That does not matter here, because the duplicates were there before the
  click.)
- Every `regionChanged` received carried `resync: true`. No real move happened in any run.
- 0 page errors in every run.
- Shot of the user path: `content-sets-taarrival-shots/ta-region_2_2-tab-path.png` (10× "Most rooms are on the way to
  somewhere else…"). Probe script: `content-sets-taarrival-shots/probe.mjs`.
- **Not measured, but follows from the same code:** any iframe that registers LATER (a panel first opened mid-game)
  sends another re-sync, so the current room's arrival line would print again mid-play.

## Known family: this exact trap was already fixed elsewhere

- `flashSubstrate/bridge.js:708` has `if (data?.resync === true) return;`. Its comment describes the exact mechanism
  ("gameState and the iframe adapter publish one to EVERY iframe whenever ANY iframe connects or announces ready …
  it says nothing about this page's region"; Cloudberry P4a).
- `loops/loopState.js:488` skips `resync` the same way.
- The text-adventure bridge is the consumer that was missed. It is NOT the "remounted panel keeps old listeners" family:
  one subscriber, many events.

## Fix shape (NOT built; needs GO, and it is player-visible → the maintainer)

- **Where:** `frontend/modules/textAdventureSubstrateWrapper/bridge.js:805-807`, the `gameState:regionChanged`
  subscriber, ~3 lines plus a comment pointing at the flash precedent:
  `if (data?.resync === true && world && engine.state?.currentRoomId === data.newRegion) { lastSeenRegion = data.newRegion; return; }`
- **Why it is conditional, not a blanket return like flash:** the re-sync is how the text adventure first learns the
  host's region when the snapshot lacks one. It also re-centres the panel if it ever disagrees with the host. Skip only
  the no-op case (same room already shown); a re-sync to a DIFFERENT room still goes through `applyRegionChange`.
- **Player-visible:** yes. The log shows the arrival text once instead of ~7–10 times at boot (and no re-print when
  another iframe panel first opens).
- **Pins:**
  - an in-app row in `tests/testCases/textAdventureWrapperTests.js`: boot `meta_trial`, open the panel, settle, assert
    exactly 1 arrival `.tae-msg`; then publish a same-region `resync` and assert the count is still 1.
  - optionally a vitest on the bridge's region handler.
  - Re-run the existing text-adventure substrate rows (some may count messages).
