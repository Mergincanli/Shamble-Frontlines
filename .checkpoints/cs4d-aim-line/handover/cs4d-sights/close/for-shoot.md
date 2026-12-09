# What the aim line's close leaves for Shoot (and for whoever builds on the aim line next)

Written 2026-12-09 by Builder V9 at its seat-out, after the merge. Sources: GitHub (pull request #114 and its
text), the repository at 1ce9b840dce9c52634d210104fc2d454af1c9049 and this close's notes. Nothing of the board is
in this file. Paths without a folder are under `cs4d-sights/close/`.

## Where the aim line stands (read on GitHub)
- Pull request #114 is merged: 2026-12-09 13:22:13 UTC, a squash, into main as
  4335aa52c5c538e9e8e473d0c32a9ee077f69714, at exactly head 1ce9b840. Main moved on to
  4265005ad1db851842d1418dec96d3456d220a03 (#113 after it). The branch `claude/relaxed-meitner-r5qapn` holds the
  116 commits the squash folded; this hand-over is one more commit on it and merges nowhere.
- #114's text is this seat's text (from the card at 693241ebe7943687f418066259b4b2843c835b2a) with the merging
  session's part under it. It lists: the open lines, the Lows not carried, his defaults for his veto, his Brave
  check's eight steps and the art-director's six checks (both his to play when he wants; no preview was built for
  #114, since a draft gets none: `hosting/preview.mjs:235-236`).
- The whole account of the close: `state-after-card-out.md`; of main's last take-in: `../main-in-3/result.md`; the
  advisor agent's rulings and looks, word for word: `advisor-step1-ruling.md`, `advisor-status-form-ruling.md`,
  `advisor-late-low-ruling.md`, `advisor-art-ruling.md`, `../main-in-3/advisor-take-in-ruling.md`,
  `advisor-final-look.md` (APPROVE of 1ce9b840).

## What Shoot's plan must take up
- **NC-6 (security, open, for Shoot's plan):** a made-up command can name any point as a shape aim. Shoot's server
  step checks that a shape aim lies on a shape or on a body (`netcode-architect-close.md`; STATUS's open line).
- **`postUsed` and the keep's rule:** a snapshot without his soldier keeps his row while the post moves on. That
  cannot occur while his slot is occupied from the match's start. **Once a slot can empty (a death, a respawn, a
  dummy that goes away), the keep's rule is read again** (STATUS, open; `netcode-architect-fix-look.md`). At the
  last take-in, main's respawn was tests only inside `crates/sim/src/loop_rules/`, so no slot emptied
  (`../main-in-3/result.md`).
- **No test with injected latency or loss touches the keep's rule;** the local match is the only match today.
- **The driving test is still missing:** the post's hand-over in `packages/client/src/app/boot.ts` is held by text
  only (`packages/client/src/cast/fence.test.mjs`, "held by its text"; `advisor-late-low-ruling.md`, condition 6;
  `post-handover-test-draft.md`). The netcode seat's words for the case: `netcode-architect-fix-look.md:92-94`.
- **The shot's geometry is in the core now:** `crates/sim/src/shot.rs`, with 3,201 committed cases
  (`crates/devtools/vectors/sights-cases.txt`, written by `crates/devtools/src/bin/sights_cases.rs`) that read the
  same natively, in WebAssembly, in Node and in both browsers' engines. The page holds a TypeScript copy of the
  cast (`packages/client/src/cast/`), fenced by `fence.test.mjs`. A change to the cast changes both and the text.
- **The copy's unseen steps:** 34 of 78 narrowings are unseen by the committed text (49 by the script, 15 set
  aside by reading): slopes' acceptance, not Shoot's (`../../cs4d-slopes/from-the-aim-lines-close.md`), but a
  Shoot step that edits `cast.ts` meets them.
- **The close aim:** inside 0.3 m of his feet he keeps his facing (`aim_dead_zone_m`, one row under
  `content/source/`; the movement table is at version 4). The settle after a keep has no bound in the rule.
- **The eight open lines** stand in `docs/STATUS.md` at 1ce9b840, lines 81 to 88: RR-AL-5, NC-5, Safari, EA-H1's
  rest, `postUsed`, the heap mark, AD-M1, NC-6.

## The heap test: the standing rule and the tally (71 runs, one event)
- The rule (`advisor-step1-ruling.md`, 2 (iii)), for every change-set that runs the committed test
  (`packages/client/src/cast/line-heap.test.mjs` with `line-heap.loops.mjs`): every run is read window by window
  (`grep -n "under its calls" <log>`: 13 subject readings, each "0 of 9 windows hold a byte"; the 2 planted loops
  9 of 9); a kind of frame with bytes in 3 or more of its 9 windows in one run goes to the advisor agent before
  that change-set closes; a failed run is traced, never run again to pass.
- The tally at the merge: 71 runs, none failed: the 60 runs alone on the new bytes (`heap-60.log`,
  `heap-60-report.md`), two suite runs, two local checks' runs, and CI's toolchain runs on c83d2b87, f3d66f43,
  c3185bc1, 823d16bc, 4f5fca67, d5a1e3f7 and 1ce9b840 (the last: lines 3425 to 3481 of GitHub's log of job
  148169388650, run 48265394227).
- The one event, run 36 of the 60 (`heap-60.log`, lines 2591 to 2665; `reading-b-heap.md`): one kind of frame (a
  wall top) held bytes under its calls in 2 of its 9 windows (528 and 696 bytes; median 0; the run passed). Its
  cause is not shown. `heap-diag-200.log` with `scratch/heap-diag-*.mjs` is the search that did not find it.
- The six heap files and their sha256 stand in STATUS's row for the aim line; a change to one of them is the fix
  ruling's condition 12 again (`advisor-fix-ruling.md`; `heap-red-and-freeze.md`): the new hashes and runs alone on
  the new bytes. Its "inlining off" rests on Node 22's default of Maglev off (`engine-architect-close.md:381-384`).

## ALLOC-FLAKE (Medium, open; lane 1's test, not the aim line's change)
- What happened (STATUS, the aim line's row): the per-frame allocation limit
  (`packages/e2e/tests/skeleton/allocation.spec.ts:166`) failed once in CI on another lane's head whose player
  files are main's: toolchain run 47707993389 on 9fe062c3, 380.4 bytes a frame against the limit's 354.4, with
  only 61 frames in the 8.3 s window and 4,464 bytes of the window charged to the key diagram.
- What the check is (`../step-j/seconds.md:42-60`): bytes sampled under the page's `frame`, `follow` and
  `blockArrived` in an 8 second window; the limit a frame is 322 and 8 for each block of a frame, so it moves with
  how fast the runner draws (354.4 at 61 frames and 247 blocks). It sums by those names, so it cannot see the
  casts or the line.
- Cause so far: not found. A reading of the numbers, not a finding: four CI runs on this branch's own commits
  read 317, 304, 325 and 300 bytes a frame (64, 61, 46 and 61 frames), with 80, 0, 224 and 80 bytes of the whole
  window in the key diagram; each held the limit. The failing run's key diagram share is 4,464 bytes, 73.2 a
  frame at 61 frames; without it the run reads 307.2, inside the passing range, and its excess over the limit is
  26.0. So the key diagram's bytes in that window are what a trace would follow first; the frame count (61) is
  the same as in two runs that passed.
- The fix's fence (STATUS's words): "its cause and a fix that keeps the limit's meaning (never a higher number
  alone) come with perf-auditor in a small pull request after the aim line, and first if it fails twice more
  before then".

## For the later docs step (named in #114's text by the merging session; none needs a push of its own)
- `docs/STATUS.md` says the heap event came "in 1 of 60 runs" where the text says 70 (71 with the final head's
  run); its row for the pull request still says "(not yet opened)".
- Two clauses in the new DECISIONS entries are out of date: CAST-COPY's "takes engine-architect's wording" and
  AIM-CLOSE-WHERE's "SLOPES-350 is still asked". Four Lows of the merging session's advisor agent beside them.
- STATUS has 109 lines against its header's 100: eight are this pull request's open lines, one each; nothing was
  pruned (his paragraph C: `../his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, lines 40 to 48).

## Look's, not built (the art-director's look: `art-director-close.md`; `advisor-art-ruling.md`)
- AD-M1 (Medium, open): the stand-in line's end is hard to find on light tops; its cure is a colour or a width.
- Its two leans against the build: AIM-RAISED (b), a level line on the top he stands on, and the red cross tied
  to the aimed spot. All 11 aiming stills aim straight up the picture, away from the camera: the next renders hold
  one sideways aim and one toward the camera (`renders.cjs` moves the cursor on the middle column only).

## How this seat ran things (commands from the worktree's root; `git` and `gh` each start their own command)
- The gate: `node --require ./.gate/notes/cs4d-sights/pw-exec.cjs tools/gate.mjs` (`../pw-exec.cjs` points
  Playwright at the container's Chromium). The map check: `node .claude/scripts/repo-map-check.mjs`.
- The page's unit tests: `(cd packages/client && node ../../node_modules/vitest/vitest.mjs run)`; the browser-free
  specs: `(cd packages/e2e && node ../../node_modules/@playwright/test/cli.js test --project=node --trace off --reporter=line)`.
- The count against his stop line: `git diff --numstat <base> -- crates packages > <a notes file>`, then
  `node .gate/notes/cs4d-sights/count-4c.mjs <that file>`. The local checks whole: `../local-checks-v9.sh`.
- His messages are saved by script, never retyped: `../save-his-message-v9.mjs` (point it at your transcript). An
  agent's hand-back is saved word for word by `scratch/save-handback.mjs`.
- CI since the CI diet: a run starts on a pull request and on main only; a head whose message holds `[skip ci]`
  starts no run and cancels none; a plain push cancels a run in progress. The toolchain job takes 20 to 27 minutes.
- Slips to avoid (this seat's and the last one's, from the card at 0747408b): `cd` inside a longer command; `git -C`
  or `git -c` (the guard refuses them); a second git read behind another program in one command; work unpushed
  for more than an hour.
