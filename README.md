# Archipelago-CC-history

> AI-agent working notes from developing [Archipelago-CC](https://github.com/PeerInfinity/Archipelago-CC): the reports, evidence and tools that its Claude Code sessions (mostly cloud sessions) wrote. This is not git history; the code is in Archipelago-CC.

> LLMs did all the work. I just provided the prompts and did some testing.
> — PeerInfinity

Nothing here is needed to build, run or test Archipelago-CC. It is kept for provenance.

## Layout

Every file sits at the same relative path it had in the main repo, so a citation such as `CC/docs/cloud-reports/seedling-hammer-c4.md` resolves here unchanged. New main-repo citations are written `Archipelago-CC-history:<path>`.

| Path | What it holds |
|---|---|
| `CC/docs/cloud-reports/<slice>.md` + `<slice>-evidence/` | one report per slice session, with its evidence and tools |
| `cloud-report-rules-*.md` (root) | two reports written at the main repo's root before the convention settled |
| `fuzz_output/` | a stale fuzzer output committed once by accident |

## Provenance

Moved out of the main repo on 2026-11-29 (slice `h-ap1-history-repo`, from main 1e1d62594e). The blob ids were checked identical to the main repo's `git ls-tree` before the originals were removed. The main repo's `git log` is the history of everything here up to that date; this repo's log starts at the move. The 2026-12-03 commit "Personal-info scrub: 'the maintainer', ~ paths, <scratchpad>" then replaced the maintainer's first name and absolute home paths in 104 files, so from that commit on those blobs differ from the main repo's; the commits before it keep the originals.

## Writing here

Cloud sessions still commit their report (`CC/docs/cloud-reports/<slice>.md`, plus `<slice>-evidence/`) on their own `claude/*` branch of Archipelago-CC. At harvest, the planner copies that report directory here at the same path, commits and pushes it, and removes it from the slice before the slice lands on Archipelago-CC main. Local sessions write their reports straight into a clone of this repo.
