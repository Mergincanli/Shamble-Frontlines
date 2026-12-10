# ci-speedup (CI Builder, session_019YNMUUemXge56777MiUWFz)
Goal: his paste of 2026-12-10, item 1 (his message of 9 Dec, 16:27): (a) cards in the docs-only check, (b) the types
written by the three crates that write them, (c) non-timing Chromium specs in parallel; his Advisor's conditions in
item 3. Branch: local `cs/ci-speedup` in `.gate/ci8` from main 0f7be673 (first push tries `cs/ci-speedup` itself, his
item 4; if refused, `claude/keen-tesla-v807cf` as the stand-in). Last pushed commit: none yet. The board add-on is active.

## Plan (revision 1, for the advisor agent)
- Read on main 0f7be673: the step lines 66-92, lines 202-203, line 248 and playwright.config.ts:33 as his Advisor says.
- (a) `.github/workflows/toolchain.yml`, the step "Docs-only check": `git diff --name-only` becomes `git diff --raw`
  (the modes beside each name); a new case: a file named `.checkpoints/*.md` or `.checkpoints/<one folder>/*.md`
  passes only as a regular file (modes 100644 both sides, or added, or deleted); a deeper path, any other mode (link,
  executable, submodule) or any other name under `.checkpoints/` runs every step; docs/ unchanged (LOOK_V2 still
  runs all); the comment, the step's name and the printed count follow. Tests in
  `packages/client/scripts/docs-only-skip.test.mjs`: card at the top, in a task folder, deleted: skipped with docs;
  deeper, `.MD`, `.txt`, a link, executable, card + code: every step runs; the "list stays true" guard also scans for
  code naming a `.checkpoints/` Markdown file. What (a) can and cannot do: the check reads the whole pull request's
  diff against main, so a card push on a pull request that holds code still runs everything (as it must: a skipped
  run never hides untested code); it helps a docs-only pull request whose card is still in the tree. A card-only
  commit already skips CI by `[skip ci]` (CHECKPOINTS.md section 3).
- (b) line 203 `SHAMBLE_WRITE_TYPES=1 cargo test --workspace --locked` becomes, inside the cut: a check that the crates
  whose sources name SHAMBLE_WRITE_TYPES are exactly client-endpoint, content, protocol (else red, naming them), then
  `SHAMBLE_WRITE_TYPES=1 cargo test --locked -p client-endpoint -p content -p protocol`; lines 202 and 204-205 stay.
  Main's run 48596294603 spent 1.3 min on line 203 (16:45:33 -> 16:46:52). Evidence: in a throwaway local worktree a
  committed stale file under packages/types/src/generated: line 202 red, the new line 203 + 204-205 red, the clean
  head green; the log kept; CI's step times before/after.
- (c) The spec reading (notes `.gate/notes/ci-speedup/spec-classification.md`): 23 of 28 Chromium spec files measure
  time, pace, frames, render counts or allocation (ALONE). The other 5 (editor/page, editor/verdict,
  skeleton/isolation, replay/determinism, rules/wasm-rules; 27 cases, 33.8 s of 646.5 s) have no timing check, but
  each is an editor case or one of the 57 yardstick tests of E3-RATIO's terms (638dd847: Chromium seconds read at the
  pace of the 455b6f33 run), so his Advisor's condition keeps them alone too: the parallel set is empty. Even
  without E3-RATIO the gain is about 20 s (3 %), and Playwright 1.65 can keep tests alone only by phases (project
  dependencies: a failing parallel spec leaves the timing specs "did not run") or a per-file exclusive lock (idle
  browsers stay open beside it). Proposed: (c) is not built in this change-set; asked of him as CI-C1. Line 248 and
  playwright.config.ts stay; Chromium's 20-minute stop and the job's 45 stay.
- Docs: DECISIONS a new top entry with his item 1 and its question, by script; `docs/status/kit.md` two lines at most;
  REPO_MAP's toolchain row ("a docs-only pull request skips them" -> docs and cards); STATUS lines 17-18 (the same).
- Size: about 110 counted lines (workflow about 30, the skip test about 45, docs about 15, the (b) check 3).
- Risk tier 2 (CI). Risks: (a) the check's parser (NUL-separated raw records); a skip that hides code (none: only
  Markdown cards); (b) a future type-writing crate (caught by the new check); feature unification may rebuild some
  dependencies for the three-crate run (measured).
- Evidence: gate PASS; the skip test's new cases on the real step text; the plant above; the pull request's own
  toolchain runs (one for (a)+(b); three on the final head if (c) is built), counts per project before/after equal
  (Chromium 114, Firefox 8, cargo and vitest totals), job and step minutes before/after. No run shows: a docs-and-card
  pull request skipping (only the test does, unless one is opened).
- Reviewers, one pass: infra-engineer, security-auditor (the step line by line), test-engineer; the advisor agent on
  the plan and the head. Every `.github/` edit asked of him first with its exact text and the file's sha256.
- Brave: nothing a player sees.

## Done
- Board read; main folder at 0f7be673; worktree `.gate/ci8`; drafts of (a) and (b) outside the tree; spec reading.
- The advisor agent: APPROVE (a) and (b) on 7 conditions, ESCALATE (c) as CI-C1 (asked of him; on the board).
- Draft (scratchpad `speedup/toolchain-draft.yml`, sha256 e484a224...d78c; drift line in double quotes; bash -n ok;
  YAML parses). The skip test's 4 new groups (this commit): 16 of 16 pass on the draft, 3 fail on main's step.
- Plants (local worktree `.gate/plant-b`, never pushed; logs `.gate/notes/ci-speedup/plant-*.log`): a stale file in
  each writer's folder red at line 202 and red at the new 203 + 204-205 alone; a fourth crate naming the variable
  red at the drift check; the clean head green. The three-crate run recompiles about 25 crates (7.9 s here).
- Plan summary and size (about 140 counted lines) on the board. Asked him CI-LINES-A-B (the diff, sha256 e484a224).

## Next
1. His CI-C1 and CI-LINES-A-B. 2. Write the CI file (mode read first, sha256 checked), docs (DECISIONS by script
`.gate/notes/ci-speedup/decisions.mjs`, kit.md 25-26 and one state line, REPO_MAP row 59), gate, push. 3. Review
pass (infra-engineer, security-auditor, test-engineer), CI, the advisor's look, card out, READY on the board.

- His CI-C1 (a) (19:05:12 UTC): (c) dropped, no yardstick re-based. Draft #125 open (his Advisor); stop line 460
  added lines outside docs/ and .checkpoints/ (at 390 stop and post the count). Main 900750cf merged in (no overlap).
- Docs written: DECISIONS entry by script (item 1 + his CI-C1 answer), kit.md (state line + lines 25-26), REPO_MAP row.

## Open for Mustafa
- CI-LINES-A-B: the exact change to toolchain.yml for (a) and (b) (asked 10 Dec, not yet answered).
- Note: the skip test in this commit fails until the CI file change lands (no pull request open, so no CI runs).
