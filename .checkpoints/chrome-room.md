# chrome-room (CI Builder, session_019YNMUUemXge56777MiUWFz)
Goal: his CHROME-ROOM (a) and JOB-LIMIT-20 (paste of 2026-12-09): CI's Chromium browser-test stop 16 -> 20 minutes, the
toolchain job's limit 39 -> 43; Firefox keeps 5; no lane's own time bar changes. Branch: local `cs/chrome-room` in
`.gate/ci7` from main 4265005a, pushed to `claude/keen-tesla-v807cf` (a fast-forward: its tip d630041a is inside main).
Last pushed commit: this card's. The board add-on is active.

## Plan (revision 2, for the advisor agent)
- Before any edit: infra-engineer counts the floor on today's runs (his item 2). Above 38: stop, tell him the number.
  Result: FLOOR 40 (above 38): 14.06 min before Chromium (run 47837329368, job 146691580054, 14:03:17 -> "Running 96
  tests" 14:17:20.64; his slow run 48151043693 gives 13.94) + 20 + 0.1 + 5 + 0.5 + 0.1 = 39.76. Checked in the logs by
  the main session. 43 leaves 3.2 minutes, not 5. Asked him JOB-LIMIT-20-VALUE: (a) 43, (b) 45 keeps 5 (my pick),
  (c) 48 also covers the docs-only step hanging to its 3-minute limit. Below, "43" stands for his answer.
- The change, exactly his lines (main 4265005a, file sha256 3bbdc4cf...7be6 today):
  - `.github/workflows/toolchain.yml` line 39 `timeout-minutes: 39` -> `43`; line 245 the printed line "after 16
    minutes" -> "after 20 minutes"; line 249 `--global-timeout=960000` -> `1200000`. Firefox's 300000 (line 256) stays.
  - Drafted outside the tree: sha256 after cd402672bbc611aca38b61179a2109424932419fd09facf5ccf70399c22983da.
  - Written in Accept edits, the mode read right before; the exact lines and that sha256 asked of him first (as
    CHROME-LINES-3). A different sha256 after the write: stop and tell him.
- Docs in the same pull request: `docs/DECISIONS.md` a new entry on top with his items 1 and 2, copied by script
  word for word from his message (2026-12-09T14:24:19Z, uuid 1a46cfff), saying it replaces CHROME-16's 16 and 39
  (CHROME-16's entry stays); `docs/REPO_MAP.md` the toolchain row: "39-minute limit (his JOB-LIMIT-16 ...)" -> 43
  (his JOB-LIMIT-20), "stopped after 16 minutes, his CHROME-16 of 2026-12-01" -> 20 (his CHROME-ROOM (a)); STATUS one
  line: line 58's 4B-CHROMIUM-TIME segment (says 16 and "look again near 13 of 16", past already) -> 20, and the
  chat's own watch point near 16 of 20.
- Not mine: docs/EDITOR_V2.md (352, 395) and packages/e2e/tests/editor/verdict.spec.ts (8, 381) name 16 (lane 3's).
- Size: about 30 counted lines against his Advisor's stop line of 60.
- Risk tier 2 (a CI file). Risks: a stuck run holds a free runner 4 minutes longer; the docs diet rewrites STATUS and
  REPO_MAP today: whoever is READY second takes main in.
- Evidence: gate PASS (local smoke may not start: CI's smoke); the sha256 equals the ask; the pull request's own
  toolchain run green, its log printing "after 20 minutes", the Chromium count equal to main's (114), Chromium and job
  times beside main's 12.7 and 24.5. No run can show: a stop firing, or a 16-to-20-minute Chromium run passing.
- Reviewers, one pass: infra-engineer and security-auditor; one fix pass; the advisor agent on the plan and the head.
- Brave: nothing a player sees. Merge: his Advisor after its merge check, on his typed go for the exact head.

## Done
- Board read (nothing for ci-builder); main folder fast-forwarded to 4265005a; worktree `.gate/ci7`; draft written.

## Next
1. infra-engineer's floor. 2. The advisor agent on this plan. 3. The ask to him. 4. Write, docs, push (board +
one line to him: his Advisor opens the draft). 5. Review pass, CI, the advisor's look, READY on the board.

## Open for Mustafa
- JOB-LIMIT-20-VALUE (43, 45 or 48); then the ask with the exact lines and the sha256, after the plan review.
