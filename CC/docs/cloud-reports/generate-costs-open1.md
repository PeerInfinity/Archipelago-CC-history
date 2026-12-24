# GENERATE-COSTS-OPEN-1: as built

Landed 2026-12-24 as train 595, main 16224a4a35; branch tip 4925672d87. Submodule `shared` a4a277c9b6.
Licence: ⚖ the maintainer 2026-12-24 (18a1da41, part 1 A: "no stored prices, better Generate Costs"; 24de2fbb, A: "change it everywhere").

## What it does
A cost plan's way to a check uses only exits that can be passed with what is held after the checks before it. If there is no such way, the shortest one is planned as before and the log says so.
- One module, `frontend/modules/procgenCore/openWays.js`, for every caller: Generate Costs, entering Loop mode without prices, the cost debugger, the APWorld Editor, the world generator, Noiz2sa. What is held comes from a StateManager of its own over a copy of the rules; the running game is not read.
- `shared` got one hook, `preparePlanner`, in `loopCostGenerator.js`.
- `buildRulesJson` is handed `openWaysFor` by its callers and throws in loop mode without it. It must not import it: the maze lab and other standalone pages load the pipeline engine, and open ways bring the state manager and `app/core` with them. The first pushed tip (66578b429f) was red for that in gate maze-lab.
- No stored price changed. Docs: `docs/json/developer/modules/loopsCostDebugger.md` § Open ways.

## Numbers
- 240 committed player slots: 215 can be planned, 71 change, none of the 21 with stored prices. No plan needed the fallback.
- In seven of the 71 the start region plays a part: the old plan began at the first region in the file, the new way is searched from the declared start (Noita, The Legend of Zelda, Kirby's Dream Land 3, two Seedling playthrough and two Seedling atlas worlds).
- Generated worlds: 4 of 132 get other prices.
- Played with the real loop runner before the final code, outside the app, 21 worlds: fewer loops in 18, the same in 2, more in 1 (The Legend of Zelda, 42 to 49).

## Times
Local, bundled, headless Chromium, median of three real clicks, from the click until Loop mode is on (before = 732450acd7, after = 16224a4a35):

| World | Before | After |
|---|---|---|
| A Link to the Past | 5.9 s | 6.0 s |
| Seedling playthrough maze | 4.4 s | 4.8 s |
| Dependency Graph, 357 regions | 21.0 s | 23.0 s |

Start of the page, 10 starts each: 3.70 s and 3.72 s. The times in the question to the maintainer (0.2 to 1 s, up to 6 s) were the planning alone, in Node. Most of a press was slow before this slice; why was not looked into.

## Checks
- 34 mutants, all killed. One-model check 6 of 6. New in-app row `generate-costs-open-ways` (batch playback-bot), 8 of 8 in both boots.
- CI at 4925672d87, all success: JavaScript Unit Tests 51582943903 and train tier 51582947518, unittests 51582943724, Test Templates 51582942996, repeat runs 51582952032 and 51582956291, tutorials-procgen-loops 51595199486, noiz2sa 51595204004, playback-bot bundled 51595208191.
- World editor with Loop mode on: seen on the local bundle of 16224a4a35 (Adventure, 10 of 10 regions priced in the worker).

## On the public site
2026-12-24, 14:54 UTC, one page load, headless Chromium; the served bundle carries 16224a4. Real clicks on Generate Costs:
- A Link to the Past: 239 regions and 251 locations priced, Loop mode on after 6.2 s.
- Seedling playthrough maze: Levels 0 to 11 cost 0, 50, 6, 6, 7, 7, 8, 9, 11, 14, 21, 54, Loop mode on after 4.8 s.
- Prices as on the local build. No page error; two 404s for `customData` files, which the build before this slice has too. No 429 in 2,146 requests.

Evidence: `generate-costs-open1-evidence/`.

## Not checked
- The Cloudberry loop-mode row (`cloudberryLoopModeTests.js`): in no CI batch, needs a local Cloudberry build; syntax check only.
- The world editor on the public site itself.
- Memory use of the second StateManager.
