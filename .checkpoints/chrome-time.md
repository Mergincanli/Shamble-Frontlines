# chrome-time (CI Builder, session_019YNMUUemXge56777MiUWFz)
Goal: his CHROME-TIME (2026-12-01): raise CI's Chromium browser-test stop before lane 1's soldier tests land; never
thin a test. Branch: local `cs/chrome-time` in `.gate/ci6` (main 9ac4950 plus my old pause card merged in and removed),
pushed by hand to `claude/keen-tesla-v807cf` (the checkpoint script pushes the local name; the push is a fast-forward).

## Plan (revision 1, for the advisor agent)
- Evidence: newest lane 1 run 46650891827 (5dfdb20): job 14.8 min; before the browsers about 9.7 min; Chromium "31
  passed (4.5m)" against its 5-minute stop; Firefox "5 passed (31.0s)". His figure: Chromium 4.1 to 4.9 of 5 minutes.
- The change, `.github/workflows/toolchain.yml` only (risk tier 2; the lines shown to him before the write):
  - line 205: Chromium `--global-timeout=300000` becomes `600000` (10 minutes); the echo at line 201 says 10 minutes.
  - line 206: the Firefox echo said "the same limits", no longer true: it says "one worker, no retry, stopped after 5
    minutes". Firefox's stop (line 212, 300000) stays: it runs 31 s.
  - line 38: the job limit 25 becomes 30 (his JOB-LIMIT (a), 1 Dec). Worst case (the script runs with `bash -e`, so a
    Chromium stop ends it): Chromium just under 10 min, then Firefox at its 5-minute stop: 9.8 + 10 + 5 + 0.1 = 24.9 min.
    Time before the browsers grew 6.7 → 9.7 min in one change-set (main's run 46291094838 vs lane 1's); at 30 the stops
    still fire first until that reaches about 14.9 min. Normal case today about 15 minutes.
  - Variants drafted: with the job at 30 (sha256 after: 2549a749d098126925681eea5e725711098395cec2723d0cd7c4b310fd3103f3)
    and at 25 (89a57c09be77694949b45e770ae1dfca436460adf1e95efb06b7bf07f4158cfe); today d1dd16d7...f11c.
- Why 10: today's 4.5 min plus six owed tests (about 9 s each on average now; a soldier test may run longer) leaves
  under a minute at 5; 10 doubles the room. No test, timeout per test (90 s) or worker count changes.
- Docs in the same commits: REPO_MAP's toolchain row (the stops and the job limit); STATUS's follow-up line CHROME-STOP
  closed. DECISIONS: his blocks since #78 copied by script (14:45 of 27 Nov; 1 Dec).
- Reviewers (one pass): security-auditor, infra-engineer; the advisor agent on the plan and the final head.
- Evidence after the write: YAML parses; CI on the head (toolchain must pass; its Chromium line shows the run's time).
- Then: a draft pull request (GitHub REST through gh: the MCP GitHub tools are retired), his go for the exact head.

## Done
- Back on 1 Dec: card, new CLAUDE.md and CHECKPOINTS.md read; main folder fast-forwarded to 9ac4950.
- The advisor agent: APPROVE with 9 conditions (notes `.gate/notes/chrome-time/advisor-plan.md`, gitignored): reviewers
  before the lines go to him; REPO_MAP's three phrases; STATUS gets the in-flight row (no CHROME-STOP line exists on
  main) and a watch line as the chat's own suggestion; his 27 Nov 13:55:19 UTC block goes to
  `docs/archive/DECISIONS-to-2026-11-28.md` (+ a line in `docs/archive/README.md`), copied by script from 7f4477c8
  (948 bytes, sha256 3b62b675...); his 1 Dec block and JOB-LIMIT in the live DECISIONS by script; evidence: gate PASS,
  CI green, the "10 minutes" echo in the log, test counts equal main's (Chromium 29, Firefox 5); this chat never merges.
- His JOB-LIMIT: (a), 30 minutes.

- security-auditor PASS, infra-engineer APPROVE (condition C1: REPO_MAP's three phrases in this pull request), both on
  the job-30 file (notes in `.gate/notes/chrome-time/`).
- His CHROME-LINES (a), 1 Dec: the four lines written with the Edit tool (mode acceptEdits, read before), sha256 after
  2549a749...03f3 = his value; committed alone as 0501a205.

## Next
1. Docs in this pull request: REPO_MAP row 268 (infra-engineer's three exact phrases); STATUS in-flight row + watch line
   (the chat's own suggestion: look again near 8 of 10 minutes); live DECISIONS: his 1 Dec CHROME-TIME block, JOB-LIMIT,
   CHROME-LINES by script from the transcript; archive DECISIONS-to-2026-11-28 + README line: 27 Nov 13:55:19 UTC from
   7f4477c (948 bytes, sha256 3b62b675...).
2. gate PASS; push `cs/chrome-time:claude/keen-tesla-v807cf`; draft pull request by gh api REST (if refused: title and
   text here, tell him). 3. CI on the head (gate, smoke, toolchain; "10 minutes" echo; counts 29/5; durations).
4. Card out in the last commit (runs CI); the advisor agent on that head; summary 10-15 lines with old/new durations;
   report to him at most 15 lines with the full head id. Never merge. After merge: one line, Builder V7 takes main in.

## Open for Mustafa
- Nothing until the head is green and approved; then his go for the exact head.
