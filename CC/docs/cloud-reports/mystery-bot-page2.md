# mystery-bot-page2 — in the Custom House Fire the Playback Bot plays the mystery page, and finishes the case

Slice MYSTERY-BOT-PAGE-2 (Opus). Planner `concept-library-content-planning-16`, mystery owner
`mystery-planning-archipelago-4`. Follows MYSTERY-MODE-2 (`mystery-mode2.md`).

⚖ the maintainer 2026-12-16 (1062cedc-c180-4350-a41c-8d97496495a2, 6fe0f68e-2e98-49f6-a3c8-161548b78376,
154410d7-286f-498f-a593-d5ff575393cf): finish the whole case at both speeds; the Instant box is the pace; a click on the
page stops the bot's reader and the status says why; the status lines in § 3.

## 1. Base, head, landing

- **Branch:** `mystery-bot-page2`, base `47423cd6ee`. Work commit `8624836e0c`, then a merge of main `4c9d42c512`.
  Tip `ada785c0de`.
- **Landed:** train 435, main `c80247616eaeb88b39b628c33d76185c3e41a128`. Per the planner, the files are unchanged except
  two generated docs files, which were regenerated.
- No gitlink, preset or engine-closure change (engineMd5 `9129df7fe5819b5a1bba7aad06e96db4`, 43 files).

## 2. The defect

A world whose mystery case is its slot's (the Custom House Fire) has its questions in a plain region. The bot checked
those locations directly: the papers arrived, and the page showed nothing solved.

## 3. What was built

- The bot asks the page to solve each question by name (`mystery:autoSolve`), and the page's answer makes the check. Then
  it has the page read the rest of the case to its end (`finishCase`).
- The controller holds one request until the page has said its last word on it, so Play soon after Stop is not refused.
- Status lines, as approved:
  - `finishing the case on the mystery page`
  - `stopped — the case is not finished. Press Play to go on.`
  - `finished — N locations visited. The case still needs papers that have not arrived.`
  - `error: the mystery page could not finish the case — <reason>`
- Stalls fixed wherever the mystery page is played, each shown on the old code first: Play after Stop went nowhere; Play
  at once after Stop was refused; "Route clicks to bot" took the page's answer to the bot's own request; a question
  somebody else had checked was waited for without end.
- **"Route clicks to bot" on a server.** A question solved by hand was intercepted but still counted as sent, so the
  page's resend was dropped for 5 s. Old code, connected: no packet for the question, in the Custom House Fire and in a
  mystery region. The bot now publishes `playback:checkIntercepted`, and the bridge forgets that location. Fixed build:
  one packet, ticked or not.

## 4. Gates

- CI at `ada785c0de`, all success: JavaScript Unit Tests 49765266611 (35645 passed, 6 skipped; slow tier 807 passed; train
  tier skipped), unittests 49765266557, test-templates 49765274463.
- Repeats of `mystery-mode-bot-custom-house-fire`: normal 8/8 (49765280434), bundled 8/8 (49765285075).
- `fast` headroom: 226.5 of 600 s normal, 224.5 of 600 s bundled.
- Unit tests: 34 more. Every mutant tried went red (22 unit, 1 wiring, 4 in-app).
- `check-procgen-docs.mjs`: all checks passed.

## 5. Live check

Pages run 49790857836 (success, at the landed SHA); the deployed bundle contains `checkIntercepted`. Headless Chrome, one
run each, tab, Instant box and Play clicked with the mouse, on
`https://peerinfinity.github.io/Archipelago-CC/?mode=mystery&case=custom-house-fire`.

| | Instant ticked | Normal speed |
|---|---|---|
| Time from Play | 34.7 s, to the end | 36.1 s, to the first question solved |
| Status | `finished — 21 locations visited` | `Sphere 0.2 → walking to "Question 02" (2/21)` |
| Shown solved on the page | 25 questions, the goal `q.who` among them | `q.set` |
| Story | ¶25 of 25 | ¶9 of 25 |
| Locations checked | 25 of 25, Victory | 1 of 25 |

The Instant run ended with 35 papers on the page: 25 opened, 10 never opened, and 12 counted by the page as not read to
their end. The page also lists two rows without a solved mark; neither is one of the case's questions.

The full case at normal speed was run once before landing, on the local build: 927 s, 25 of 25, Victory.

## 6. Notices

1. **A gap of up to about 1.4 s after a click on the page.** The page takes that long to say its reader stopped. A question
   the player solves by hand inside the gap passes as the bot's answer; the page's messages do not tell the two apart.
   Accepted by the planner.
2. **Older defect, not touched:** in a time-loop case with "Route clicks to bot" ticked BEFORE Play, the visits' own checks
   are swallowed: 0 checks after 2060 loops on the unchanged code. On the planner's list for the maintainer.
