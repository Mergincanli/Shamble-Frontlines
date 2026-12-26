# ci-split (CI Builder, session_019YNMUUemXge56777MiUWFz)
Goal: his CI-SPLIT go (2026-12-26), on his Advisor's brief of that day: the toolchain check's work split over machines
side by side, so it takes about half as long and Chromium has room again. Branch `cs/ci-split` in `.gate/ci9` from main
2da2ed4f. Risk tier 2 (a CI file): merged on his typed go for the exact head; nothing to check in Brave.

## Facts (main's run 51943567953, job 160599468489, read by the main session)
- Job 30.1 min: setup 0.4; cargo/npm/tsc tests 9.4; both page builds 2.2; boundary tests 1.1; type checks 0.3;
  Chromium 15.8 (130 cases, 944.5 s over 31 files, the largest 103.9 s); Firefox 0.8 (9 cases). Last 8 green: 24-33 min.

## Plan (revision 2, after the advisor agent's REVISE and infra-engineer's and security-auditor's CHANGES)
- Revision 1 had separate build/tests/browser jobs passing the development build; the browser specs also need the
  Wasm package, the economy viewer's package, `.gate/rules-module/` and Rust (isolation starts Vite, which runs cargo).
  So: today's one job becomes the matrix `parts` with four machines, each with today's whole setup and its own cut:
  - `units`: today's cargo, types, release, vectors, wasm32, npm ci, npm test, strict tsc lines, unchanged.
  - `chromium_1`..`chromium_3`: both page builds as today, then one share of the Chromium specs (one browser, no retry,
    `--global-timeout=1200000`); chromium_1 also the boundary tests and type checks; chromium_3 also Firefox.
  - Shares: `packages/e2e/shards/1.txt`, `2.txt` (whole spec files, paths from packages/e2e, Playwright's `--test-list`);
    chromium_3 `--test-list-invert` of both, so a new spec runs there. Balanced by main's seconds: each machine
    about 360 s (1: 276 s + 84 s boundary/tsc; 2: 360 s; 3: 309 s + 51 s Firefox).
  - Each browser machine counts with Playwright's own `--list`: all, list 1, list 2, the rest; each 1-9999 (an empty or
    mistyped list fails), together exactly all; then its run's JSON report: run + skipped = its share, failed + flaky = 0.
  - The docs-only step stays in place in `parts` (its `steps.scope` checks unchanged); its output docs_only.
  - chromium_1 runs today's plain-file check on the production build, then uploads it as `tested-production` (1 day),
    pull requests from this repository only; a last step `done` writes the machine's own output (`<part>=yes`).
- New job `toolchain` (needs parts, `if: always()`, no checkout, no repository code, no `name:`): green only when
  `needs.parts.result` is exactly success and all four outputs are exactly yes (each through env); then the pinned
  download-artifact (v8.0.2, as preview.yml) fetches tested-production, and today's two hand-over steps (names and
  artifact unchanged; their `if:` reads `needs.parts.outputs.docs_only`).
- Size: the rehearsed draft changes 120 lines of toolchain.yml (110 added, 10 removed); tests not counted.
- Expected wall: about 10.5 min against 30 (units about 10; each browser machine about 8.5); 5 jobs a run; free.
- Risks: counts and done marks catch honest failures, not a hostile pull request (code in the cut can write files;
  CUT-ESCAPE, a stated limit); the free plan's 20 parallel jobs only queue; GitHub's merge of matrix outputs: if it
  kept one machine's only, `toolchain` fails closed (red), never open.

## Done (rehearsal, no protected file touched)
- Draft: scratchpad `split/toolchain-draft.yml` (sha256 in the ask); YAML parses (jobs parts, toolchain); `bash -n` of all
  12 run blocks and the cut script; no single quote in the cut; every line of main's cut kept but the 3 Chromium lines.
- Tests on the draft: new `packages/client/scripts/toolchain-parts.test.mjs` (the check step run with bash: green only for
  success and four yes; failure, cancelled, skipped, empty, unset, other words red; text: two jobs, needs, always(),
  outputs; the shard lists) and docs-only-skip: 25 of 25; hosting/preview.test.mjs: 193 of 193; tool.test.ts's regexes
  match once each. Against main's file the new test fails (it tests the change).
- Local counts with Playwright 1.65: 130 = 42 (1.txt) + 30 (2.txt) + 58 (the other 9 files).
- build-checks.test.mjs: PART added to the names the cut sets. Docs: DECISIONS (his go, by script), kit.md, REPO_MAP.

## Next
1. The advisor agent on revision 2. 2. One ask to him: toolchain.yml whole (diff + sha256), type go. 3. Push; his Advisor
opens the draft; review pass (infra-engineer, security-auditor, test-engineer); CI; the advisor's look; READY.
