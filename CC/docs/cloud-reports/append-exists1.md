# append-exists1: "Append sphere" works in a generated world loaded from its file, and moves the goal cleanly (BUILD)

- **Slice:** APPEND-EXISTS-1 (Opus, local), planners `concept-library-content-planning-25`, then `-26`.
- **Rulings:** ⚖ the maintainer 2026-12-22 (4efc437b-df47-44f3-b2a2-0eb496729a94), "A: repair both"; ⚖ the maintainer
  2026-12-22 (5ec60539-0986-4d7d-a0b2-29eb92a35648), "A: repair it too" (the goal).
- **Base** `1d6a8941ef`, **tip** `5a596d4ed8`, **landed** train 539, main `d2bb95a99ad1d1447167f73bea5bdd5dfe9ea489`.

## The three faults and their repairs (`frontend/modules/procgenPipeline/`)

| Commit | Fault | Repair |
|---|---|---|
| `c140cd7d9a` | A loaded world that records `exists` got a content set without those packs; the append was refused | `worldContent.js` `attachEnvelopeContent` passes `exists` to the stack and the load; a held set read without them is read again |
| `3399ab05d8` | Loaded rooms carried no `exits_placed`; the append stopped with `reading 'find'` | `rebuildEnvelopeFromRulesJson` gives each room the list its generator gave it (`restoreExitsPlaced`) |
| `5a596d4ed8` | An append built rooms again only from the first room that gained a child; an earlier old goal room kept its goal (live worlds too) | `appendSphere` marks the old goal room, `realiseSphereBatchGen` starts at it when it comes first |

Things to know:
- **Who gets no list:** `top-down-sphere` worlds, and worlds whose rooms or exits were moved. `sphereTreeMatchesGrid`
  compares the sphere tree with the grid at loading and again in `appendSphere` (`dropRebuiltExitsPlaced`), because
  a loaded node's cell goes stale when a room is moved after loading.
- **The goal repair needs a list in every room.** Without one it does nothing, so a world that stops today still stops
  instead of coming out wrong.
- **Exit ids are read by the map's key.** A loaded generated Seedling room's exits carry no `exit_id` of their own.
- **Marks in files:** never in rules.json or a library room. A saved envelope copies rooms whole, so one exported from a
  loaded world carries `exits_placed` and `exits_placed_rebuilt`; the moved-room check needs the second one there.
- After loading a rules.json the panel wants "Run 4 Compile" before "Append sphere" shows. Unchanged.

## Measured (node probes; "right on main" = byte-equal after)

- 248 generated worlds (mixes × none / furniture / ledges / hazards / furniture+hazards, seeds 1-8): one append 248/248,
  two appends 248/248.
- 11 further kinds (bounce, atlas, room library, Seedling, batches …), 1/2/4 items then one: 474/474; 54 had two goals
  on main and are right now. `append-many-twice`, seeds 1-16: 84/84, 12 repaired.
- Edited worlds end as on main: 64/64 edited before saving, 64/64 after loading, 64/64 in a reopened envelope.
- Committed worlds: only `concept_trial` and `meta_trial` change (stop → ok).

## Tests and gates

- `appendLoadedWorld.test.js`, 33 rows; 15 mutants, all red. No new in-app row.
- At the tip: unittests 51162990700, JSUT 51162990727 (39770 passed, 0 failed), Test Templates 51163143403, train tier
  51167606819 (240 tests in 74 files), all success.
- Real clicks before landing: plain, furniture, two items then one more; each saved, loaded, appended and walked into
  the new room.
- Pages: the published files equal main at `d2bb95a99a` (a later deploy, `0f91e4c72e`, was already live). The same three
  cases by real clicks, one page load per world, all pass, one goal each, no page errors.

## Limits (as before the slice)

- Worlds with moved rooms or exits; `Grid.resize is grow-only` in very crowded worlds (5 of 248, second append after
  loading).
- rules.json files with bounce, atlas or room-library rooms; saved envelopes of the last two when the append needs that
  source (`atlasSource.reserve` / `librarySources[id].fill is not a function`).
- After an append that stopped halfway, most retries stop, on main too; the error text can differ (16 of 96).
- `seedling_atlas_sphere`'s sorter route was read, not run.
