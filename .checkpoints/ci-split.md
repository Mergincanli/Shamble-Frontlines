# ci-split (CI Builder, session_019YNMUUemXge56777MiUWFz)
Goal: his CI-SPLIT go (2026-12-26), on his Advisor's brief of that day: the browser tests split over machines side by side,
so the toolchain check takes about half as long and Chromium has room again. Branch `cs/ci-split` in `.gate/ci9` from
main 2da2ed4f. Last pushed commit: this card's. The board add-on is active.

## Facts (main's run 51943567953, job 160599468489, read by the main session)
- Job 30.1 min: setup 0.4; cargo/npm/tsc tests 9.4; both page builds 2.2; boundary tests 1.1; type checks 0.3;
  Chromium 15.8 (130 cases, 944.5 s over 31 files, the largest 103.9 s); Firefox 0.8 (9 cases). Last 8 green runs 24-33 min.
- By seconds the 31 files split 472/472 s over two machines or 315/315/315 s over three (greedy, largest first).
  Playwright's own `--shard` splits by count in file order: skeleton/ (665 s) would land mostly on one machine.

## Plan (revision 1, for the advisor agent, infra-engineer and security-auditor)
- `.github/workflows/toolchain.yml`, jobs (each `timeout-minutes: 45`, `cache-mode: none`, `contents: read`):
  1. `scope`: the docs-only step as it is (`id: scope`), its output `docs_only` for every job below.
  2. `build` (needs scope): today's setup (Node, the pinned Rust, the wasm-bindgen tool checked and installed, fetch),
     then in the cut: both page builds, the Wasm print, the boundary tests, the Worker/page/spec type checks, and
     `playwright test --list` for chromium and firefox (counts only); uploads the two builds as run artifacts
     (retention 1 day) with the pinned upload-artifact.
  3. `tests` (needs scope): setup without the tool; in the cut: today's lines 202-223 unchanged (cargo, types written
     again with the drift check, release tests, vectors, wasm32 builds, npm ci, npm test, strict tsc).
  4. `browsers` (needs scope, build; matrix shard 1..3, fail-fast off): Node, npm ci, the development build fetched
     with the pinned download-artifact (already used in preview.yml); in the cut, one browser at a time, no retry,
     `--global-timeout=1200000` per machine: shard 1 and 2 run `--test-list packages/e2e/shards/<n>.txt` (whole spec
     files), shard 3 runs `--test-list-invert` of both lists (every other file, so a new spec cannot be missed), then
     Firefox's 9 (the firefox project, its 5 minutes) on shard 3; each prints its listed and passed counts as outputs.
  5. `toolchain` (needs all, `if: always()`): red unless every part's result is `success`; the counts: shard 1 + 2 + 3
     equals build's full Chromium list, each shard passed exactly its listed count, Firefox equals its list; then the
     two hand-over steps as today (names unchanged, so hosting/preview.mjs finds them), on the production build fetched
     from `build`. The required check `toolchain` stays this job's name; main's rules untouched.
- `packages/e2e/shards/1.txt`, `2.txt`: whole spec files, balanced by main's seconds; a Node test (the `node` project,
  run by CI's npm test) that every listed file exists and no file is on both lists.
- Expected: build about 4.5 min, then three browser machines about 6 min each; tests about 10 min beside them: about 12 min
  in all against 30 (a slow machine scales the same). Free: public repository, standard runners; 7 jobs a run.
- Size: about 250-300 changed lines in the workflow (moved text counts); tests not counted. YAML anchors, if GitHub
  allows them, would cut the repeated setup (to be confirmed from GitHub's docs).
- Risks: an artifact made inside one cut and served in another (same build, same trust as today); a lane's "at pace"
  readings now span three logs; 7 jobs per run against the free plan's parallel limit; a failed part must never pass.
- Rehearsal before any `.github` edit: the whole file in the scratchpad; YAML parse; `bash -n` of every run block; the
  docs-only and preview-name tests against it; the aggregator's result and count script tested on success, failure,
  cancelled, skipped and missing parts; the three lists against the real specs locally (`--list`: 130 in all, no overlap).
- Evidence after: the pull request's own toolchain run: every part green, counts printed (130 = shard sums, Firefox 9),
  wall time and per-shard Chromium minutes beside main's. No run shows a red part on GitHub (the script test does).
- Docs: DECISIONS (his CI-SPLIT go with its question, by script), docs/status/kit.md one line, REPO_MAP's toolchain row.
- Reviewers, one pass: infra-engineer, security-auditor, test-engineer. Every `.github/` edit in one ask, one sitting.

## Next
1. Plan review (advisor) and design reads (infra-engineer, security-auditor); one revision. 2. Rehearsal. 3. One ask.
