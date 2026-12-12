# AN-EFFECTS-1: effects in ActionNodes (as-built)

Session `actionnodes-effects1` (Opus 5.5), planner `concept-library-content-planning-10`. Branch `an-effects1` on
`origin/an-hours1` = `49d69b9357` (AN-HOURS-1, frozen; never pushed to). Three commits, pushed unmerged to
`origin/an-effects1`:

- `3eed6d4c4f`: the mystery gitlink alone, 2672723 → 1eddf26.
- `5cc8a878c8`: code, docs, fixture and pins.
- `4d3764eedd`: one merge of main `33726e4888` (train 318, AN-HOURS-1). Its only conflicts were the generated
  docs-index counts, which were regenerated.

**Frozen tip: `4d3764eeddad3ca0bb418f4307fc29fb3870ff95`.** The landing is content-10's to request from js-35, after
The maintainer's SHA-bound land word.

No committed preset moves, and no hosted case's behaviour moves. No hosted case has `effects`, so `caseLinksForGraph`
returns null for every committed world, and no committed graph has `shuts`.

## 1. Rulings and words

- The maintainer, typed, uuid **33713f1a** (2026-12-06T23:18:41Z): **"I agree with the plan you described."** The plan was:
  - model causes and `needs.caused` as `after`, so discovery hides those visits until one of their causes is first
    made;
  - keep AN-HOURS-1's reason-hiding, extended to "never said";
  - build `shuts` as its own setting.
- The maintainer's wording pick, uuid **a4e63719** (2026-12-06T23:25:57Z): **W1, "Say which visit shut it (Recommended)"**.
  The exact text is `shut: "<shutter name>" was done this loop`. It lives in one place, `actionModel.js`
  `shutWhyOf`.
- **mpa-3 (pin owner)** OK'd the gitlink. They confirmed my reading of the export:
  - the cross product includes the visit's own `after`;
  - a visit is made at most once a loop;
  - `after_told_in` covers the reason for both `after` and `needs.caused`;
  - a box that is not learnt always says the reason.

  They asked for the travel refusal, and later sent an FYI on last-tide (see §3e).
- **Planner rulings (content-10):**
  - The causer-limit refusal is accepted as the answer to the `limit` question.
  - The shape `shuts: [<node id>]` is accepted.
  - Q-A: "never said" applies only inside a learnt box.
  - Q-B: a visit with both an own `after` and `needs.caused` and no `after_told_in` hides the whole merged reason.
  - The region-graph edge leak is noted in the docs, not fixed.
  - `travel-not-modelled` is added wherever the compiler reads an export.
  - The `deriveActionLogic` deep-equal pin and a `train_only` run are required.
  - Phase B order: the gitlink commit first, and it must be green on its own.

## 2. The gitlink: 2672723 → 1eddf26

- 1eddf26 is an ancestor of the game's origin/main: `git merge-base --is-ancestor` rc 0. js-35's GH compare also
  shows it behind by 0.
- `export-visits.mjs --check` at 1eddf26 says "nothing to change" for same-monday f778f1b06ee9, before-the-poll
  abe7a6d8bf85, noon-bell 6c2ede66fbc0 and closing-film ca93a4e7ffa8. custom-house-fire's rules, re-exported to a
  temp file, are cmp IDENTICAL (afed4c87068e). **No hosted version moves.**
- Measured green alone with the code at base and the submodule at 1eddf26:
  - `action-nodes-compile --check`: 6/6 byte-identical;
  - mysteryPin, ClosingFilm, NoonBell and KnownHours: 4 files / 62 tests pass.

  The commits therefore stay split.

## 3. What was built

### a. `needs.caused` becomes `after` (mysteryCaseLogic.js `visitLinksOf`)

- The visit-to-node mapping was a convention pinned by `fixtures/typedWorldPins.js`. It is now code.
- A visit's `after` is a cross product. One factor is the visit's own `after` sets, or the single empty set if it has
  none. The other factors are, for each effect in `needs.caused`, the sets `[c]` for every visit `c` that causes it.
  The result is AND of ORs.
- Members are de-duplicated and sorted within a set, and duplicate sets are dropped. `[[start]]` is used only when the
  result is the single empty set; the start is never added to a caused set.
- `typedWorldPins.js` now checks each committed typed world against `visitLinksOf` (`after`, and `shuts ?? []`).
- **Limit.** A visit is made at most once a loop, and mapped nodes have `limit: 1`, so cleared = made. The compile
  check refuses any causer or shutter node whose limit ≠ 1 (`mystery-effect-causer-limit`), which keeps the mapping
  exact by construction.
- **Compiler.** `compileActionGraph` takes `caseLinks` from the CLI's `caseLinksForGraph`. For an export *with*
  effects, `checkCaseLinks` refuses, by name, a node whose `after` or `shuts` is not the mapping's:
  `mystery-effects-after-mismatch` or `mystery-effects-shuts-mismatch`. The `after` comparison ignores order. An
  export without effects gives null, and nothing is checked or written.
- Other refusals:
  - `mystery-effect-unknown`: a `causes` or `needs.caused` names an effect missing from `effects`;
  - `mystery-effect-never-caused`: no visit causes an effect.
- **Discovery is unchanged.** A node is revealed on the first clear of a member of one of its `after` sets
  (`actionNodesRuntime.js` ~790–799), so a caused node stays hidden until a causer is first made, in any loop. It
  then stays revealed, because `discovered` persists across loops.

### b. Never-said reasons (extends AN-HOURS-1; no new words)

- In a learnt box, `boxOf` writes `after: false` for a visit with `needs.caused` and no `after_told_in`. That means
  told nowhere, never said.
- `toldBoonsOf` passes `false` through. `knownHours.js` treats `false` as hidden, so every reason path AN-HOURS-1
  wired up says "not now".
- With `after_told_in`, the reason is said once that paper is held (AN-HOURS-1's mechanism).

### c. `shuts` (a new node field)

- Graph field: `shuts: [<node id>]`, non-empty and of distinct strings. The validator refuses `shuts-unknown-node`,
  `shuts-start` and `shuts-self`, and the start node may not carry `shuts`.
- Model: `buildActionModel` precomputes `shutBy` with `shutByOf`. After the limit check, `whyNot` refuses a node if
  any node that shuts it has a count above zero this loop. The code is `shut`, and the text comes from `shutWhyOf`
  (W1). The state key stays the counts vector, so `enumerateLoop` and `deriveActionLogic` mirror the rule with no
  change to the search.
- The runtime (`runtimeModelOf`) reads `payload.shuts`. The compiler writes `payload.shuts` only when the node has
  it, so other payloads stay byte-identical.
- The planner's `notThisLoop` says the `shut` refusal as-is. `nodeCard` gives no unmet line for `shut`.

### d. Fixture and tests

- Fixture `fixtures/effects-box.json` with its `.visits.json`. It is neutral and has a learnt box:
  - lamp and oil cause `lit`, and key causes `keyed`;
  - door needs `[lit, keyed]`, never said, so its `after` is `[[key,lamp],[key,oil]]`;
  - cellar needs `[lit]` with `after_told_in` door_no, so its `after` is `[[lamp],[oil]]`;
  - bell shuts gate.
- `actionEffects.test.js` (16 tests):
  - the mapping, the cross product and every refusal;
  - travel in both forms;
  - committed worlds give null and have no effects;
  - a test-only read of count-at-ten's export;
  - discovery on the first causer, kept after a loop reset;
  - door says "not now" everywhere;
  - cellar is hidden until door_no is held;
  - shut in the model and the runtime, with the W1 text;
  - the validator refusals and the payload;
  - the search never makes gate after bell;
  - a gate that needs bell is refused `check-never-earnable`.
- `actionEffects.slow.test.js` (7 tests): no committed graph has `shuts`, and `deriveActionLogic` gives deep-equal
  results with and without `shutBy` on each committed graph.
- Docs: `action-nodes.md` gains § "Effects and shuts", which quotes both uuids and notes the edge leak. The model's
  order line gains "no node performed this loop `shuts` it". The procgen docs index was regenerated.

### e. `travel-not-modelled` (added at Phase A)

`refuseUnmodelled(visits)` throws `travel-not-modelled` if the export has a top-level `travel` or any visit carries
its own `region` (finding 204). It is called in both places the compiler reads an export: `boxOf` (caseBox) and
`caseLinksForGraph`. mpa-3 sent an FYI on last-tide (game 9150ebe). I checked that its export is refused as exported,
and still refused with `travel` removed, by both readers. Our pin stays at 1eddf26.

## 4. Gates

- Phase A, at the slice tip, and again after the merge:
  - `action-nodes-compile --check`: all 6 committed presets byte-identical;
  - engine closure: md5 `8626ed2f79ca3dd501c2df8e0777e469`, 42 files; closure ∩ diff = ∅;
  - bounded vitest (actionNodes, mysteryArchipelago, procgenDocs): 39 files / 1022 tests pass;
  - actionNodes slow tier: 3 files / 26 tests pass.
- Phase A only:
  - `ci-producer-checks`: 100 run, 0 red, 1 skipped, 0 known-red (13m28s);
  - in-app, under the box lock on :8150: 16/16 mystery rows pass (3.8 m).
- **CI at `4d3764eedd`, all green:**

  | Run | ID |
  |---|---|
  | unittests | 47726708700 |
  | JSUT (push) | 47726708719 |
  | train_only, 3/3 | 47726706880 |
  | TT | 47726710699 |

- **Per-file JSUT**, compared with train 318's run 47718354457 at main `33726e4888`:
  - 1677 → 1679 files. Only `actionEffects.test.js` (16) and `actionEffects.slow.test.js` (7) are new.
  - No other file's count moved, including the typedWorldPins readers actionNoonBell and actionClosingFilm.
  - Default tier: 1629/33142 → 1630/33158. Slow tier: 48/483 → 49/490.
  - `actionEffects.slow.test.js` takes **10.6 s in CI** (46.7 s locally).
- **TT headroom**, all OK:

  | Batch | Span (s) | Budget used |
  |---|---|---|
  | fast | 170.8 | 28% |
  | fast (bundled) | 169.5 | 28% |
  | incremental | 115.8 | 19% |
  | incremental (bundled) | 116.3 | 19% |
  | seedling-js | 362.1 | 60% |
  | seedling-js-solver | 177.5 | 30% |
  | seedling-wasm | 224.9 | 37% |
  | playback-bot | 157.4 | 26% |
  | apworld | 137.2 | 23% |

  Every on-push mystery row passed. The fast rows were:
  - mystery-bridge-round-trip
  - mystery-real-page-handshake
  - mystery-region-office-and-street
  - mystery-real-page-lock
  - an-mystery-bridge-papers-loop

  The playback-bot rows were:
  - an-mystery-goal-by-page, -question-by-page, -solve-failed-ends-run, -poll-by-page, -noon-bell-record and
    -closing-film-record
  - mystery-playback-bot-plays-the-case
  - mystery-playback-bot-loop-mode
  - mystery-spiral-office-played

  The two feature-check rows are in a manual batch and passed locally.
- **Mutation reds.** Each mutation was reverted after it went red:

  | # | Mutation | Result |
  |---|---|---|
  | M1 | cross product dropped | 2 red |
  | M2 | start added to caused sets | red at collection, `mystery-effects-after-mismatch` |
  | M3 | never-said marker removed | 3 red |
  | M4 | hiddenOf ignores `false` | 1 red |
  | M5 | whyNot shut check removed | 4 red |
  | M6 | shut ignores counts | red at collection, `check-never-earnable` |
  | M7 | `payload.shuts` not written | 2 red |
  | M8 | travel refusal removed | 1 red |
  | M9 | causer-limit check removed | 1 red |
  | M10 | every node shut by itself | slow pin, 6 red |

## 5. What this overturned in the brief, and defects

- The brief called the visit-to-node mapping the compiler's. It was a convention in a test fixture
  (`typedWorldPins.js`). It is now code (`visitLinksOf`), and the compile check enforces it for exports with effects.
- A hidden `after` reason does not give a "not now" line on the card. A not-reached card has `unmet: null` and gives
  no reason, so it names no causer. "Not now" shows where a reason is spoken (whyNot, planner, bot).
- `travel-not-modelled` was added (not in the brief), for finding 204's `travel` and per-visit `region`.
- My own tests found no defects in the existing code.

## 6. Next

- Hosting count-at-ten needs nothing more from AN for effects. Its export maps, and the compile check passes the test
  read. What remains is the world itself.
- Hosting last-tide (travel and regions) needs a travel slice first. Until then it is refused by name.
- Still deferred by the maintainer: label grouping, and a Wait control (its own slice when a learnt case is hosted).
