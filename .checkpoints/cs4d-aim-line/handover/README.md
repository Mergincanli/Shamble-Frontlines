# The hand-over folder: what Builder V8 kept outside git, for Builder V9 (7 December 2026)

Lane 1's seat moves from Builder V8 (his second personal account) to Builder V9 (a new chat), which runs in another
container and sees none of Builder V8's notes. His message of 7 December, 18:00 UTC, item 2, asks that everything
Builder V9 needs from `.gate/notes/` is copied into this one folder, with this README and `SHA256SUMS`. As at the
last seat move, this is the move's one exception to his "no notes folders in git": **Builder V9 takes the folder out
of the tree in its first commit.** Where the work stands and what comes next: the card, `.checkpoints/cs4d-aim-line.md`.

**Paths.** The card and the notes cite `.gate/notes/<path>` (git ignores `.gate/`). Here the same file is `<path>`
under this folder: the card's `.gate/notes/cs4d-sights/close/heap-60.log` is
`.checkpoints/cs4d-aim-line/handover/cs4d-sights/close/heap-60.log`. Copy `cs4d-sights/` and `cs4d-slopes/` back to
`.gate/notes/` and every relative citation holds. The scripts name Builder V8's absolute paths: the worktree
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/` (make yours at that same path and they run unchanged), and the
five files of `cs4d-sights/close/scratch/` name a scratch folder under `/tmp/claude-0/`, which they make again.
`save-his-message-v8.mjs` and `save-his-queued-message-v8.mjs` name Builder V8's chat transcript: point them at yours.

**Renamed so that no tool takes them for sources** (the way of the last two seat moves): every `.rs` file is
`.rs.txt`; `Cargo.toml` and `Cargo.lock` are `Cargo.toml.txt` and `Cargo.lock.txt`; the four draft tests of
`cs4d-sights/step-f/draft/` end in `.txt`. A note citing the old name means the `.txt` file here. Every other file is
byte for byte as in Builder V8's notes at the seat move.

**Board content:** none. His saved messages hold no board address, command, id or post (his 6 December message is
saved as items 1 to 13, without its board add-on; `mustafa-2026-12-04-board-loop.md` is Builder V7's copy with its two
reading commands replaced, as V7's README said). The secret scan ran on every file before the push.

**Model names** appear only inside his own words, saved whole, and in the plans and rulings that quote them, as in
main's `docs/DECISIONS.md` and Builder V7's folder; nothing written for this move names a model. His message of
7 December, 18:59 UTC (`cs4d-sights/his-words/mustafa-2026-12-07-seat-out-for-builder-v9.md`) is the seat move's.

**Left out on purpose:**
- `cs4d-sights/close/sights-cases-4be2b41a.txt`: the committed sights text at step k, the same blob as git holds
  (`git show 4be2b41a:crates/devtools/vectors/sights-cases.txt`, blob 9c754ba8). `close/old-lines-stay.mjs` reads it.
- Seven logs of CI's toolchain job (`step-h/ci-toolchain-2526eeaf.log`, `-fef8f2d2`; `step-j/ci-toolchain-2539ab25.log`,
  `-90b5921`, `-73c834d5`, `-333bdb79`; `main-in-2/ci-toolchain-08a241bc.log`; about 390 KB each): GitHub's own
  records, fetched again by head commit (`gh api "repos/Mergincanli/Shamble-Frontlines/actions/runs?head_sha=<sha>"`,
  then the run's `logs`). STATUS already holds the numbers drawn from them.
- `.gate/notes/handover-v7/` and `.gate/notes/l2-scan-gaps/`: in git at c1e67fda, under
  `.checkpoints/cs4d-aim-line/handover/` (Builder V7's README, sums and l2-scan-gaps files).
- Builds, renders and scratch trees the scripts make again: `.gate/dist-development`, `.gate/dist-production`,
  `.gate/renders/`, `.gate/wb-tool/`, `.gate/mut/`, rust-reviewer's scratch copy of the crates and its targets, and
  the trial copies of STATUS, REPO_MAP and DECISIONS made at the two take-ins of main.

**`SHA256SUMS`** lists every file of this folder but itself, as `sha256sum` prints it from the repository root.
Check it from the repository root: `sha256sum -c .checkpoints/cs4d-aim-line/handover/SHA256SUMS`.

## Where to start (the close's one fix pass, in the advisor agent's order)
1. The card, `.checkpoints/cs4d-aim-line.md` (not in this folder), whole.
2. `cs4d-sights/close/advisor-fix-ruling.md`: the advisor agent's ruling on the fix pass, APPROVE with conditions 1
   to 14; `close/advisor-fix-brief.md` is what it ruled on; `close/findings.md` lists every finding and its handling.
3. The three reviews: `close/netcode-architect-close.md`, `close/engine-architect-close.md`, `close/rust-reviewer-close.md`;
   `close/review-brief.md` was their brief.
4. His word of 7 December: `cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, lines 40-48
   (paragraphs A to E).
5. The two readings the seat move stopped at: `close/heap-60-report.md` with `close/heap-60.log` (run 36, lines
   2591-2665) against `step-h/heap2-fix-360.log`; and the sweep: `close/sweep2.mjs`, `close/sweep2-old-text.log`,
   `close/sweep2-new-text.log`, `close/sweep-after-fix.log` and the engine seat's own `close/scratch/sweep.mjs`.
6. The fix's other evidence: `close/line-tests-red-4be2b41a.log`, `close/bites-fix.log`, `close/heap-red-and-freeze.md`,
   `close/latch-check.cjs` with `close/latch-before-4be2b41a.log` and `close/latch-after-fix.log`,
   `close/copy-mutants.mjs` with its two logs, `close/old-lines-stay.mjs`, `close/seat-out-gate.log`.
7. The pull request's text as drafted so far: `close/pr-text-draft.md`; the art-director's brief: `close/art-brief.md`.

## One line per file
- `README.md` (0 bytes): This file (Builder V7's words)
- `SHA256SUMS` (57,149 bytes): The sha256 of every other file here, from the repository root (Builder V7's words)
- `cs4d-sights/a1/a1-probe.mjs` (4,991 bytes): a1's probe: #95's Lows 1 and 3 on the real rules of `sources.spec.ts`, a1's head against main 67a3669b, with two plants (Builder V7's words)
- `cs4d-sights/a1/a1-probe.txt` (1,799 bytes): Its output (Builder V7's words)
- `cs4d-sights/a1/main-67a3669b.spec.ts` (27,093 bytes): `sources.spec.ts` as at main 67a3669b (Builder V7's words)
- `cs4d-sights/a1/numstat-a1.txt` (44 bytes): a1's diff size: one file, 7 lines added, 5 removed (Builder V7's words)
- `cs4d-sights/a1/rules-head-without-and-equals.mts` (12,573 bytes): The head's rules with `&&=` taken out (a plant) (Builder V7's words)
- `cs4d-sights/a1/rules-head-without-or-equals.mts` (12,585 bytes): The head's rules with `\|\|=` taken out (a plant) (Builder V7's words)
- `cs4d-sights/a1/rules-head.mts` (12,606 bytes): The same at a1's head (Builder V7's words)
- `cs4d-sights/a1/rules-main.mts` (12,531 bytes): The rules of `sources.spec.ts` at main 67a3669b, as the probe reads them (Builder V7's words)
- `cs4d-sights/a1/status-a1.mjs` (10,019 bytes): a1's STATUS script (Builder V7's words)
- `cs4d-sights/a2/adr-aim.mjs` (7,825 bytes): a2's ADR script: ADR 0004 parts 7 and 10, ADR 0001 Q4 and Q7 in engine-architect's wording, proved word for word (Builder V7's words)
- `cs4d-sights/a2/advisor-a2-scope.md` (4,991 bytes): The advisor agent on a2's DECISIONS scope and its ten drafted entries (5 December); its conditions bind g (UPRIGHT-MARK entered in g's commit) and the close (SIZE-84 and EASED-FOLLOWS named in the summary) (Builder V7's words)
- `cs4d-sights/a2/decisions-aim.mjs` (16,284 bytes): a2's DECISIONS script: ten entries, each quote a line of his saved message, its sha256 checked (Builder V7's words)
- `cs4d-sights/a2/entries-show.txt` (8,637 bytes): The ten entries as the script wrote them (Builder V7's words)
- `cs4d-sights/a2/status-a2.mjs` (2,731 bytes): a2's STATUS script: the aim line's row (Builder V7's words)
- `cs4d-sights/advisor-8b-brief.md` (2,897 bytes): The brief for that ruling (Builder V7's words)
- `cs4d-sights/advisor-8b.md` (6,792 bytes): The advisor agent's ruling on his 8B ask at b's green boundary: NO (g, h, j and k each need c to f's work) (Builder V7's words)
- `cs4d-sights/advisor-close-brief.md` (4,224 bytes): The brief for that look (Builder V7's words)
- `cs4d-sights/advisor-close.md` (7,839 bytes): The advisor agent's look at the sights' final head (3 December) (Builder V7's words)
- `cs4d-sights/advisor-plan-aim-r4.md` (22,285 bytes): The advisor agent on revision 4, section 7 only (his aim reference): REVISE; its conditions are written into section 7 (Builder V7's words)
- `cs4d-sights/advisor-plan-aim.md` (28,914 bytes): The advisor agent's plan review of the aim line's delta (4 December): REVISE; its rulings are the delta's section 4 (Builder V7's words)
- `cs4d-sights/advisor-plan-sights.md` (7,789 bytes): The advisor agent's plan review of the sights' delta (2 December) (Builder V7's words)
- `cs4d-sights/advisor-recheck-brief.md` (2,972 bytes): The brief for that look (Builder V7's words)
- `cs4d-sights/advisor-recheck.md` (21,433 bytes): The advisor agent's look at point 5's re-check, with the fit (5 December): APPROVE, with conditions; the approval the build runs on (Builder V7's words)
- `cs4d-sights/advisor-step2-firefox.md` (2,870 bytes): The advisor agent on two corrections at the sights' step 2: Firefox runs only the `rules/` and `replay/` specs; REPO_MAP:46 (Builder V7's words)
- `cs4d-sights/aim-recheck-prestage.md` (4,273 bytes): Point 5's re-check staged early (5 December), which became the delta's section 8 (Builder V7's words)
- `cs4d-sights/close/advisor-fix-brief.md` (16,330 bytes): Brief for the advisor agent: the plan of the close's one fix pass (the aim line, 4d's second pull request)
- `cs4d-sights/close/advisor-fix-ruling.md` (10,861 bytes): The aim line's close, the one fix pass: the advisor agent's plan review (from main's `advisor.md`), on head 4be2b41ae530473d976a614f4cb28bd730c3075...
- `cs4d-sights/close/art-brief.md` (7,203 bytes): The aim line: the look at its before-and-after pictures (art-director; renders only)
- `cs4d-sights/close/bites-fix.log` (2,742 bytes): Log; its first line: unchanged: exit 0, 36 tests passed
- `cs4d-sights/close/build-dev-fix.log` (5,235 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.04s
- `cs4d-sights/close/commit-card-1400.txt` (384 bytes): Text; its first line: cs4d-aim-line: the card at the close's review pass [skip ci]
- `cs4d-sights/close/commit-card-1440.txt` (437 bytes): Text; its first line: 4d aim line, close: the handoff card, in the one fix pass [skip ci]
- `cs4d-sights/close/commit-wip-fix.txt` (1,719 bytes): Text; its first line: 4d aim line, close: the one fix pass so far, work in progress for the seat move
- `cs4d-sights/close/copy-mutants-new-text.log` (1,140 bytes): Log; its first line: unchanged: passes
- `cs4d-sights/close/copy-mutants-old-text.log` (233 bytes): Log; its first line: unchanged: passes
- `cs4d-sights/close/copy-mutants.mjs` (2,521 bytes): The ruling's point 5, "in the copy": the three wrong variants the new named shots are for, each made in a copy of
- `cs4d-sights/close/engine-architect-close.md` (37,807 bytes): engine-architect: the one review pass at the close of 4d's second pull request (the aim line)
- `cs4d-sights/close/find-2.log` (4,868 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/find-3.log` (1,627 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/find-trial.log` (13,393 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/find.log` (13,919 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/findings.md` (12,468 bytes): The one review pass: findings and what becomes of each (outside git)
- `cs4d-sights/close/gate-fix-1.log` (2,046 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/heap-60-read.mjs` (3,625 bytes): A reader for heap-60.log (the fix pass's 60 runs of the committed heap test on the new bytes): E7's items in short.
- `cs4d-sights/close/heap-60-report.md` (3,238 bytes): The fix pass's 60 runs of the committed heap test, on the new bytes (7 December, 14:31:55 to 14:38:52 UTC)
- `cs4d-sights/close/heap-60.log` (289,433 bytes): Log; its first line: ===== run 1: passed (exit 0) 2026-12-07T14:31:55.512Z
- `cs4d-sights/close/heap-60.mjs` (1,033 bytes): The committed heap test, run again and again as CI runs it (vitest, from the page's package), every run's whole
- `cs4d-sights/close/heap-red-and-freeze.md` (3,494 bytes): The heap files in the fix pass: written, run red on the old line.ts, frozen, then the fix read (condition 6)
- `cs4d-sights/close/latch-after-fix.log` (2,868 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/latch-before-4be2b41a.log` (1,176 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/latch-check.cjs` (9,286 bytes): A one-off check on the real page for NC-1 / EA-H2 (never committed; outside git): after a keep, does the figure's
- `cs4d-sights/close/line-tests-draft.txt` (8,626 bytes): Text; its first line: // A draft, outside git, of the tests for NC-1 / EA-H2's fix (mechanism M2 of advisor-fix-brief.md), to go into
- `cs4d-sights/close/line-tests-red-4be2b41a.log` (1,784 bytes): Log; its first line: The red run (7 December, about 14:21 UTC): the fix pass's line.test.ts (every call with a post; the changed test and
- `cs4d-sights/close/map-shapes.mjs` (556 bytes): Prints the test scene's shapes, one a line: id, type, min and max (and a ramp's own fields). Reads the map named
- `cs4d-sights/close/netcode-architect-close.md` (19,854 bytes): netcode-architect: the one review pass at the close of 4d's second pull request (the aim line)
- `cs4d-sights/close/old-lines-stay.mjs` (1,943 bytes): Condition 8: every line of the committed text as it stood at 4be2b41a stays in the new text, in order; what
- `cs4d-sights/close/pr-text-draft.md` (4,094 bytes): The pull request's text: a draft (outside git; the card carries the final one)
- `cs4d-sights/close/renders-v1.cjs` (11,749 bytes): The close's before-and-after renders for the aim line (never committed; outside git). Two passes:
- `cs4d-sights/close/renders.cjs` (14,337 bytes): The close's before-and-after renders for the aim line (never committed; outside git). Two passes:
- `cs4d-sights/close/review-brief.md` (8,752 bytes): The aim line (change-set 4d, second pull request): the one review pass at its close
- `cs4d-sights/close/rust-reviewer-close.md` (9,761 bytes): rust-reviewer: the one review pass at the close of 4d's second pull request (the aim line), the Rust side
- `cs4d-sights/close/scratch/e7-check.mjs` (2,608 bytes): Advisor's own independent read of the 360-run log (not the builder's reader).
- `cs4d-sights/close/scratch/facing-rate.mjs` (2,300 bytes): Scratch (engine-architect close review, not committed): how often three narrowings of the copy's `turn` that no
- `cs4d-sights/close/scratch/facing-rate2.mjs` (2,743 bytes): Scratch (engine-architect close review, not committed): the sweep's own mutated copies (m-<i>/cast.ts, each with one
- `cs4d-sights/close/scratch/keep-drift.mts` (2,912 bytes): Scratch evidence for the netcode-architect's close review (never in the tree).
- `cs4d-sights/close/scratch/sweep.mjs` (2,650 bytes): Scratch sweep (engine-architect close review, not committed): take out each Math.fround of cast.ts alone, in a
- `cs4d-sights/close/seat-out-cargo-sim.log` (27,772 bytes): Log; its first line: Compiling sim v0.0.0 (/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/crates/sim)
- `cs4d-sights/close/seat-out-gate.log` (1,484 bytes): Log; its first line: SHAMBLE FRONTLINES gate | base merge-base(HEAD, origin/main) = ddf117c (files in legacy/) | head = working tree (files in legacy/)
- `cs4d-sights/close/shoot-after-2.log` (174 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/shoot-after-3.log` (119 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/shoot-after.log` (262 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/shoot-before-2.log` (177 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/shoot-before-3.log` (120 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/shoot-before.log` (269 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/close/sweep-after-fix.log` (3,227 bytes): Log; its first line: unchanged: passes; 78 Math.fround in cast.ts
- `cs4d-sights/close/sweep2-new-text.log` (5,531 bytes): Log; its first line: unchanged: passes; 78 Math.fround in cast.ts
- `cs4d-sights/close/sweep2-old-text.log` (5,459 bytes): Log; its first line: unchanged: passes; 78 Math.fround in cast.ts
- `cs4d-sights/close/sweep2.mjs` (2,919 bytes): The engine seat's sweep (scratch sweep.mjs), with the text as an argument, so that the old text and the new one
- `cs4d-sights/close/typecheck-page.sh` (1,078 bytes): The toolchain job's type checks of the page and of the browser specs alone (local-checks-v8.sh's own lines), for
- `cs4d-sights/close/veto-passages.mjs` (805 bytes): Prints the passages of STATUS's aim line row that say "veto" or "default", each with some words around it.
- `cs4d-sights/count-4c.mjs` (2,220 bytes): The count by 4b-2's method (the advisor agent's ruling of 27 November) of a saved `git diff --numstat` against the base; the stop line is 8,400 counted lines (in git: `count-4c.mjs`) (Builder V7's words)
- `cs4d-sights/decisions-4d.mjs` (14,222 bytes): The sights' DECISIONS script: his words entered by script from his saved messages (Builder V7's words)
- `cs4d-sights/ea-close-letgo.mjs` (2,418 bytes): engine-architect's scratch check at the sights' close: does the follow camera come back after he lets go (Builder V7's words)
- `cs4d-sights/engine-architect-close-look.md` (2,323 bytes): engine-architect's one look at the fix of F1 at the sights' close (Builder V7's words)
- `cs4d-sights/engine-architect-read-4d.md` (34,209 bytes): engine-architect's read of 4d's plan: the page's cast, its place, the figure, input, camera, allocation (in git: `handover/4d/`) (Builder V7's words)
- `cs4d-sights/engine-architect-recount-step2.md` (11,829 bytes): engine-architect's recount of the sights' step 2 in designed lines (estimates; nothing run) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-11-30-all-as-recommended.md` (644 bytes): His answer to the nine questions on 4d and Shoot's first half (in git: `handover/his-words/`) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-11-30-eight-answers.md` (2,501 bytes): His answers to 4d's eight questions, the window must-fix and the controller note (in git: `handover/his-words/`) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-11-30-three-answers.md` (653 bytes): His TURN-NOW, CAST-COPY and SIGHTS-CUT answers (in git: `handover/his-words/`) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-84-merged-4d-start.md` (2,388 bytes): #84 merged; 4d on this branch; his words on PM-0004-39, PM-0004-20 and PM-0004-35; the model for the sights (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-model-flag.md` (1,555 bytes): MODEL-FLAG: Fable only for the steps rated first; the model's check at every green step boundary (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-shoot-and-later-stops.md` (1,908 bytes): Five points for the Shoot plan and later stops (two marks, the fade, the camera at respawn, Space's vault, harvesters and ramps) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-sight-ends-screenshots-and-export.md` (19,652 bytes): His message with three screenshots of the sights sliders and a new Export (its text; the images are not in the file) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-sight-ends.md` (1,864 bytes): SIGHT-ENDS (b): the four sliders' ends, and the check on the Export's build (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-02-what-do-you-want-to-know.md` (521 bytes): What do you want to know from Testlines (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-03-export-new-and-8b.md` (1,607 bytes): EXPORT-NEW (keep the saved Export); block 8B's rule until Sunday (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-03-state-and-l1-order.md` (1,696 bytes): His Advisor's state of lane 1, as he passed it on (L1-ORDER after the sights) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-a2-reach.md` (488 bytes): A2-REACH (a): a rule for map heights only; the shot stays a straight cast a ledge can block (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-after-the-84-answer.md` (1,649 bytes): AIM-CLOSE-WHERE (b), SIZE-84, EASED-FOLLOWS, and UPRIGHT-MARK at line 14 (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-after-the-merge.md` (1,684 bytes): #87 merged; start again from main; the aim line's plan delta, rated, reviewed, the card, then stop (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-aim-height-and-collision.md` (1,025 bytes): His aim reference: the crosshair must tell higher ground from a ledge, reliably on moving targets; a height line and red on collision, both, in our own style (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-aim-height-and-collision.png` (275,989 bytes): The annotated screenshot of another game that came with that message (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-board-loop.md` (5,340 bytes): BOARD-LOOP (4 December, 19:17): how the lanes work and report from then on; lines 27 and 28 left out (above) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-brave-and-second-block.md` (7,847 bytes): His Brave check of 8003e39 passed; his second block (the follow.ts comment, two STATUS lines, one commit) (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-lane-1-on-its-own.md` (2,704 bytes): Lane 1 runs on its own until Shoot (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-04-level-tool-first-code.md` (3,063 bytes): The level tool first (L1, then L2); his aim reference waits for the aim line (Builder V7's words)
- `cs4d-sights/his-words/mustafa-2026-12-06-for-builder-v8.md` (6,151 bytes): Mustafa, 6 December 2026: FOR BUILDER V8, the seat-in block, items 1 to 13
- `cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md` (7,781 bytes): Mustafa, 7 December 2026: his four decisions after an outside audit (SMALL-FIX, LOW IDS, STATUS and REPO_MAP, CI), for Builder V8
- `cs4d-sights/his-words/mustafa-2026-12-07-seat-out-for-builder-v9.md` (3,581 bytes): Mustafa, 7 December 2026: Fable hit its limit; Opus only packs and pushes a clean SEAT-OUT for Builder V9 (no new coding, no review agents), with h...
- `cs4d-sights/local-checks-d-tree-rest.sh` (4,250 bytes): The part of local-checks-v8.sh after its Rust lines (the packages, the two page builds, the type checks, the
- `cs4d-sights/local-checks-v8-rest.sh` (4,211 bytes): The part of local-checks-v8.sh after its Rust lines (the packages, the two page builds, the type checks, the
- `cs4d-sights/local-checks-v8.sh` (6,369 bytes): Builder V8's copy of the local checks (the hand-over's `local-checks.sh` beside this file, with this worktree's
- `cs4d-sights/local-checks.sh` (5,530 bytes): CI's toolchain job's commands, run by hand in its order (Builder V7's copy; differs from V6's in git) (Builder V7's words)
- `cs4d-sights/main-in/inspect.mjs` (1,796 bytes): Reads the three stages of the four conflicted docs during the take-in of main (base :1:, ours :2:, main :3:)
- `cs4d-sights/main-in/resolve.mjs` (7,216 bytes): The take-in of main (ba4be1f0) into the aim line's branch: resolves the four docs conflicts by script, keeping both
- `cs4d-sights/main-in/row-tokens.mjs` (1,272 bytes): The take-in of main: REPO_MAP's row for `packages/e2e/tests/node/sources.spec.ts` was changed on both sides (ours:
- `cs4d-sights/main-in-2/commit-msg-merge.txt` (2,382 bytes): Text; its first line: 4d aim line: main taken in once more (ddf117cf, #102 to #106), the three docs conflicts keeping both sides whole
- `cs4d-sights/main-in-2/inspect.mjs` (2,358 bytes): The second take-in of main (ddf117cf) into the aim line's branch, before its READY head: reads the three versions
- `cs4d-sights/main-in-2/line3.mjs` (1,446 bytes): The second take-in of main: how STATUS's "Last updated" line (line 3) differs on the three sides. Reads through
- `cs4d-sights/main-in-2/local-checks-all.log` (226,490 bytes): Log; its first line: == format and lints (not in CI's job: run by hand)
- `cs4d-sights/main-in-2/npm-ci.log` (141 bytes): Log; its first line: added 56 packages, and audited 64 packages in 5s
- `cs4d-sights/main-in-2/numstat-main-in-08a241bc.txt` (3,321 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/main-in-2/resolve.mjs` (14,760 bytes): The second take-in of main (ddf117cf) into the aim line's branch, before its READY head (his Advisor's MAIN MOVED:
- `cs4d-sights/main-in-2/result.md` (2,834 bytes): The second take-in of main: where it stands
- `cs4d-sights/main-in-2/row-tokens.mjs` (2,993 bytes): The second take-in of main (ddf117cf): four long lines were changed on both sides, and git cannot merge inside a
- `cs4d-sights/netcode-architect-count-step1.md` (9,129 bytes): netcode-architect's count of the sights' step 1: the wire, the block, the endpoint, the room's share (Builder V7's words)
- `cs4d-sights/numstat-head.txt` (337 bytes): Text; its first line: 191 7 crates/sim/src/aim.rs
- `cs4d-sights/numstat-main-in-455954f2.txt` (193 bytes): Text; its first line: 27 0 packages/client/src/soldier/stand-in-ties.test.mjs
- `cs4d-sights/numstat-seat-in-c1e67fda.txt` (193 bytes): Text; its first line: 27 0 packages/client/src/soldier/stand-in-ties.test.mjs
- `cs4d-sights/numstat-step-c.txt` (337 bytes): Text; its first line: 191 7 crates/sim/src/aim.rs
- `cs4d-sights/numstat-step-c2.txt` (1,742 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/numstat-step-d-alone.txt` (483 bytes): Text; its first line: 1 1 crates/devtools/vectors/content-worlds.txt
- `cs4d-sights/numstat-step-d-with-lane3.txt` (666 bytes): Text; its first line: 1 1 crates/devtools/vectors/content-worlds.txt
- `cs4d-sights/numstat-step-d.txt` (483 bytes): Text; its first line: 1 1 crates/devtools/vectors/content-worlds.txt
- `cs4d-sights/numstat-step-e-wip.txt` (2,163 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/plan-4d.md` (47,110 bytes): 4d's approved plan, revision 11 (in git: `plan-4d.md`) (Builder V7's words)
- `cs4d-sights/plan-delta-aim.md` (63,582 bytes): The aim line's plan delta, revision 8, against `plan-4d.md` revision 11, the advisor agent's rulings written in; section 5 the commits and their ratings, section 6 his Brave list (Builder V7's words)
- `cs4d-sights/plan-delta-sights.md` (10,174 bytes): The delta of 4d's first pull request, "the sights" (merged): what the aim line builds on (Builder V7's words)
- `cs4d-sights/plan-shoot-1.md` (23,720 bytes): Shoot's first half's plan, revision 8 (in git: `plan-shoot-1.md`) (Builder V7's words)
- `cs4d-sights/pw-exec.cjs` (1,219 bytes): A preload that gives the gate's smoke check the container's own Chromium (`executablePath`), written at the seat move when this container had Playwright's browser build 1243 and `tools/` wants 1194: `node --require ./.checkpoints/cs4d-aim-line/handover/cs4d-sights/pw-exec.cjs tools/gate.mjs` (Builder V7's words)
- `cs4d-sights/rr-scratch/cases-final.txt` (1,684 bytes): rust-reviewer's named cases for that rule, as run (Builder V7's words)
- `cs4d-sights/rr-scratch/grid_check.py` (1,680 bytes): rust-reviewer's scratch: the f32 facts behind the "stops short" rule (`python3 -I grid_check.py`) (Builder V7's words)
- `cs4d-sights/rr-scratch/shortcheck/Cargo.lock.txt` (9,180 bytes): Its lock file (`Cargo.lock`, renamed) (Builder V7's words)
- `cs4d-sights/rr-scratch/shortcheck/Cargo.toml.txt` (276 bytes): The scratch crate's manifest (`Cargo.toml`, renamed) (Builder V7's words)
- `cs4d-sights/rr-scratch/shortcheck/src/main.rs.txt` (28,441 bytes): The scratch crate: the rule against the real cast and aim rule at main 08cd1ca8 (`main.rs`, renamed) (Builder V7's words)
- `cs4d-sights/rr-scratch/sweep-final.txt` (17,945 bytes): rust-reviewer's sweep for that rule (seed 1, 400,000 targets × 6 soldiers) (Builder V7's words)
- `cs4d-sights/rust-reviewer-close.md` (6,148 bytes): rust-reviewer's review pass at the sights' close (Builder V7's words)
- `cs4d-sights/rust-reviewer-read-4d.md` (36,894 bytes): rust-reviewer's design read of 4d, the simulation side; the delta cites its lines (in git: `handover/4d/`) (Builder V7's words)
- `cs4d-sights/rust-reviewer-short-rule.md` (4,230 bytes): rust-reviewer's short read of that rule, taken whole in the delta (section 8, point 2): HOLD 0.0055 m, `RayHit` unchanged (Builder V7's words)
- `cs4d-sights/save-his-message-v8.mjs` (3,599 bytes): Builder V8's copy of Builder V7's `save-his-message.mjs` (beside this file): saves one message of his from this
- `cs4d-sights/save-his-message.mjs` (2,314 bytes): Saves his newest typed message from a chat's transcript into `his-words/`, byte for byte, never retyped (Builder V7's words)
- `cs4d-sights/save-his-queued-message-v8.mjs` (3,081 bytes): Builder V8's copy of Builder V7's `save-his-queued-message.mjs` (beside this file), for this chat's transcript.
- `cs4d-sights/save-his-queued-message.mjs` (2,811 bytes): The same for a message of his that came while a turn was running (Builder V7's words)
- `cs4d-sights/secret-scan.mjs` (1,946 bytes): A scratch copy of the card tool's secret patterns, run on a commit's files before a hand push (Builder V7's words)
- `cs4d-sights/short-rule-draft.md` (7,395 bytes): The draft of the "stops short" rule put to rust-reviewer (Builder V7's words)
- `cs4d-sights/step-c/advisor-step-c-gaps.md` (20,980 bytes): Advisor agent: ruling on step c's open points G1 to G12 (2026-12-06)
- `cs4d-sights/step-c/commit-msg.txt` (7,559 bytes): Text; its first line: 4d aim line, c: a shot's path in the simulation (shot.rs), the gun's height, the floor test, rule 2i as one call, the lift
- `cs4d-sights/step-c/design.md` (8,462 bytes): Step c, as Builder V8 reads the approved delta (working notes, outside git; 2026-12-06)
- `cs4d-sights/step-c2/c2.patch` (297,850 bytes): A patch; its first line: diff --git a/content/movement/soldier.json b/content/movement/soldier.json
- `cs4d-sights/step-c2/card-msg.txt` (872 bytes): Text; its first line: Card: steps d and c2 built locally and held; the close aim's recordings measured [skip ci]
- `cs4d-sights/step-c2/checks-run.txt` (1,219 bytes): Text; its first line: Step c2's local checks, run 2026-12-06 on the tree d + c2 (before lane 3's lines for d were in), c2 alone saved as
- `cs4d-sights/step-c2/commit-msg-draft.txt` (6,639 bytes): Text; its first line: 4d aim line, c2: the close aim as content (movement kind version 4), the walk to the window, the three recordings frozen again
- `cs4d-sights/step-c2/commit-msg.txt` (7,609 bytes): Text; its first line: 4d aim line, c2: the close aim as content (movement kind version 4), the walk to the window, the three recordings frozen again
- `cs4d-sights/step-c2/files.txt` (1,370 bytes): Text; its first line: content/movement/soldier.json
- `cs4d-sights/step-d/card-msg.txt` (662 bytes): Text; its first line: Card: step d built locally and held; three of lane 3's tests read the scene [skip ci]
- `cs4d-sights/step-d/commit-msg-draft.txt` (2,951 bytes): Text; its first line: 4d aim line, d: the window wall in the test scene, and the named casts on it
- `cs4d-sights/step-d/commit-msg.txt` (5,245 bytes): Text; its first line: 4d aim line, d: the window wall in the test scene, and the named casts on it
- `cs4d-sights/step-d/d.patch` (101,031 bytes): A patch; its first line: diff --git a/content/maps/test-scene.json b/content/maps/test-scene.json
- `cs4d-sights/step-d/lane3-lines.patch` (9,327 bytes): A patch; its first line: diff --git a/packages/e2e/tests/editor/verdict.spec.ts b/packages/e2e/tests/editor/verdict.spec.ts
- `cs4d-sights/step-d/trial-lane3-tests.diff` (2,895 bytes): A patch; its first line: diff --git a/packages/e2e/tests/editor/verdict.spec.ts b/packages/e2e/tests/editor/verdict.spec.ts
- `cs4d-sights/step-e/advisor-ruling-e.md` (7,884 bytes): The advisor agent's ruling on step e's design note (2026-12-06, about 21:50 UTC; saved by builder V8 as given)
- `cs4d-sights/step-e/card-msg-1.txt` (833 bytes): Text; its first line: Card: steps d and c2 checked and sealed, still held; step e's design at the advisor agent [skip ci]
- `cs4d-sights/step-e/commit-msg-e1-draft.txt` (4,983 bytes): Text; its first line: 4d aim line, e (first part): the sights' cases, the committed text and its writer
- `cs4d-sights/step-e/commit-msg-e1.txt` (6,143 bytes): Text; its first line: 4d aim line, e (first part): the sights' cases, the committed text and its writer
- `cs4d-sights/step-e/commit-msg-e2-draft.txt` (5,182 bytes): Text; its first line: 4d aim line, e (second part): a model of the page's copy gives the sights' cases line for line; its four shadows; the boundary test
- `cs4d-sights/step-e/commit-msg-e2.txt` (6,737 bytes): Text; its first line: 4d aim line, e (second part): a model of the page's copy gives the sights' cases line for line; its four shadows; the boundary test
- `cs4d-sights/step-e/design-note.md` (8,625 bytes): Step e, the vector: design note for the advisor agent's ruling (builder V8, 2026-12-06)
- `cs4d-sights/step-e/e1.patch` (487,858 bytes): A patch; its first line: diff --git a/crates/devtools/src/lib.rs b/crates/devtools/src/lib.rs
- `cs4d-sights/step-e/e2.patch` (109,556 bytes): A patch; its first line: diff --git a/crates/devtools/tests/sights_cases.rs b/crates/devtools/tests/sights_cases.rs
- `cs4d-sights/step-e/files-e1.txt` (253 bytes): Text; its first line: .checkpoints/cs4d-aim-line.md
- `cs4d-sights/step-e/files-e2.txt` (145 bytes): Text; its first line: .checkpoints/cs4d-aim-line.md
- `cs4d-sights/step-e/model-draft.rs.txt` (16,503 bytes): DRAFT in the notes (not in the tree): the model of the page's copy for tests/sights_cases.rs, written while the
- `cs4d-sights/step-e/numstat-e1.txt` (2,163 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-e/numstat-e2.txt` (2,214 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-e/wasm-check.mjs` (1,071 bytes): Scratch (outside git): the sights' cases through the test-only WebAssembly module of the clean worktree
- `cs4d-sights/step-f/advisor-ruling-f.md` (7,758 bytes): The advisor agent's rulings on step e's condition 7 as built and on step f's design note (2026-12-06, about 23:20 UTC; saved by builder V8 as given)
- `cs4d-sights/step-f/commit-msg-f.txt` (7,388 bytes): Text; its first line: 4d aim line, f: the page's copy of the cast, the aim and the shot gives the sights' cases bit for bit
- `cs4d-sights/step-f/design-note.md` (6,057 bytes): Step f, the page's copy: design note (Builder V8, 2026-12-06; the delta's row f, revision 8, rated first)
- `cs4d-sights/step-f/draft/cast.test.mjs.txt` (5,365 bytes): The page's copy of the cast, the aim and the shot (cast.ts, world.ts) against the committed text
- `cs4d-sights/step-f/draft/cast.ts` (18,382 bytes): The page's copy of the simulation's cast, aim and shot (change-set 4d, the aim line). Presentation, never
- `cs4d-sights/step-f/draft/check-scratch.mjs` (1,959 bytes): Scratch (notes only): the draft copy against the committed text. Run with
- `cs4d-sights/step-f/draft/check.ts` (9,373 bytes): The copy held to the committed text (change-set 4d, the aim line): crates/devtools/vectors/sights-cases.txt is
- `cs4d-sights/step-f/draft/f32-scratch.mjs` (1,870 bytes): Scratch (notes only): the draft f32.ts against the exact reference's digests. Run with
- `cs4d-sights/step-f/draft/f32.test.mjs.txt` (4,001 bytes): The copy's f32 arithmetic (f32.ts) against the exact reference the simulation's own float vectors are held to:
- `cs4d-sights/step-f/draft/f32.ts` (2,311 bytes): The page's f32 arithmetic (change-set 4d, the aim line): the simulation computes in `f32`, the page in doubles.
- `cs4d-sights/step-f/draft/fence.test.mjs.txt` (3,486 bytes): The copy's fence (change-set 4d, the aim line). The folder holds numbers only: its files import each other and
- `cs4d-sights/step-f/draft/world.test.ts.txt` (5,911 bytes): The copy's static world (world.ts) on documents built in code: what the committed text cannot hold, because no
- `cs4d-sights/step-f/draft/world.ts` (6,004 bytes): The static world as the page's copy of the cast holds it (change-set 4d, the aim line): the map's solid shapes
- `cs4d-sights/step-f/f.patch` (143,194 bytes): A patch; its first line: diff --git a/docs/REPO_MAP.md b/docs/REPO_MAP.md
- `cs4d-sights/step-f/files-f.txt` (351 bytes): Text; its first line: .checkpoints/cs4d-aim-line.md
- `cs4d-sights/step-f/numstat-f.txt` (2,547 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-g/advisor-ruling-g.md` (13,372 bytes): The advisor agent's ruling on step g's design note (received 2026-12-07, about 00:15 UTC; saved as given)
- `cs4d-sights/step-g/bites/bites-g.log` (11,414 bytes): Log; its first line: unchanged: exit 0, 30 tests passed
- `cs4d-sights/step-g/bites/run-bites.mjs` (9,129 bytes): Bite checks for step g (never committed): each new rule changed alone, in memory, must fail a test. Runs the
- `cs4d-sights/step-g/bites/vitest.mut.config.mjs` (1,299 bytes): Bite checks for step g (never committed): the client package's own Vite settings with one plugin more, which
- `cs4d-sights/step-g/commit-msg-card-g-start.txt` (434 bytes): Text; its first line: cs4d aim line: the card at step g's start [skip ci]
- `cs4d-sights/step-g/commit-msg-g.txt` (3,319 bytes): Text; its first line: 4d aim line, step g: the sights' line on the page, in every build
- `cs4d-sights/step-g/decisions-g.mjs` (10,025 bytes): Writes two of Mustafa's words into docs/DECISIONS.md with the aim line's step g, in that file's form (one line an
- `cs4d-sights/step-g/design-note.md` (8,990 bytes): Step g, the line, the upright mark and his figure: design note for the advisor agent's ruling (builder V8, 2026-12-07)
- `cs4d-sights/step-g/draft/line.ts` (8,934 bytes): The sights' line and the page's own turn (change-set 4d, the aim line). Presentation, never authority: once a
- `cs4d-sights/step-g/g-final.patch` (275,974 bytes): A patch; its first line: diff --git a/docs/DECISIONS.md b/docs/DECISIONS.md
- `cs4d-sights/step-g/g.patch` (275,361 bytes): A patch; its first line: diff --git a/docs/DECISIONS.md b/docs/DECISIONS.md
- `cs4d-sights/step-g/render-counts-prediction.md` (2,200 bytes): Step g: the render counts, predicted before they are measured (the advisor agent's condition 8)
- `cs4d-sights/step-g/renders/counts-at-spawn.cjs` (3,096 bytes): A one-off reading for step g (never committed): the built development page's render counts at the spawn, before
- `cs4d-sights/step-g/renders/render-thin-wall.cjs` (5,480 bytes): A one-off render for step g (never committed): the built development page with its soldier put in front of the
- `cs4d-sights/step-g/renders/thin-wall-as-built.png` (27,033 bytes): An image
- `cs4d-sights/step-g/renders/thin-wall-depth-on.png` (26,982 bytes): An image
- `cs4d-sights/step-g/renders/thin-wall-not-aiming.png` (25,977 bytes): An image
- `cs4d-sights/step-h/advisor-ruling-h-band.md` (7,233 bytes): <!-- The advisor agent's ruling on step h's band method (band-method.md), its final message word for word (7 December 2026, about 07:25 UTC; agent ...
- `cs4d-sights/step-h/advisor-ruling-h-c.md` (5,824 bytes): <!-- The advisor agent's ruling on step h's three points (condition 12's misses, the merge clause, the shape changes), its final message word for w...
- `cs4d-sights/step-h/advisor-ruling-h-e7.md` (6,706 bytes): Step h, E7: the advisor agent's ruling on the 360 runs (from main's `advisor.md`), on local commit 3704923edc49074e6a70216a07d4e02c86d6dc74 (unpush...
- `cs4d-sights/step-h/advisor-ruling-h-flake.md` (19,984 bytes): The advisor agent's ruling on the heap test's flake (step h), word for word
- `cs4d-sights/step-h/advisor-ruling-h.md` (19,307 bytes): <!-- The advisor agent's ruling on step h's plan change, its final message word for word (7 December 2026, about 06:55 UTC; agent a824c50f55911a384...
- `cs4d-sights/step-h/band-method-2.md` (7,027 bytes): Step h: the heap test's flake, and a proposal for what a window's reading is (written 2026-12-07, about 09:10 UTC)
- `cs4d-sights/step-h/band-method.md` (9,103 bytes): Step h: the heap test's band and how it is read (written 7 December 2026, 07:20 UTC)
- `cs4d-sights/step-h/bites-after-c.txt` (24,802 bytes): Text; its first line: unchanged: exit 0, 40 tests passed
- `cs4d-sights/step-h/chrome-after-fix-2.txt` (2,711 bytes): Text; its first line: LAUNCH 1
- `cs4d-sights/step-h/chrome-after-fix-pause.txt` (8,583 bytes): Text; its first line: PAUSE-AND-UNSAMPLED 0 20000 LAUNCH 1
- `cs4d-sights/step-h/chrome-after-fix-reordered-2.txt` (5,268 bytes): Text; its first line: LAUNCH 1
- `cs4d-sights/step-h/chrome-after-fix-reordered.txt` (5,522 bytes): Text; its first line: LAUNCH 1
- `cs4d-sights/step-h/chrome-after-fix-warm.txt` (8,261 bytes): Text; its first line: WARM 60000 LAUNCH 1
- `cs4d-sights/step-h/chrome-after-fix.txt` (2,664 bytes): Text; its first line: LAUNCH 1
- `cs4d-sights/step-h/chrome-before-g.txt` (4,882 bytes): Text; its first line: LAUNCH 1
- `cs4d-sights/step-h/chrome-readings.md` (5,249 bytes): Step h: Chromium's readings, before and after (evidence only, never the mark; B4, conditions 2 and 11)
- `cs4d-sights/step-h/commit-msg-card-1.txt` (440 bytes): Text; its first line: 4d aim line: the card in step h, its plan change [skip ci]
- `cs4d-sights/step-h/commit-msg-card-2.txt` (437 bytes): Text; its first line: 4d aim line: the card in step h, the ruling in [skip ci]
- `cs4d-sights/step-h/commit-msg-card-3.txt` (471 bytes): Text; its first line: The aim line's card: step h's fix is built in the tree, three rulings [skip ci]
- `cs4d-sights/step-h/commit-msg-card-4.txt` (396 bytes): Text; its first line: 4d aim line: the card, h's first part pushed [skip ci]
- `cs4d-sights/step-h/commit-msg-h-close.txt` (1,336 bytes): Text; its first line: 4d aim line, step h's close: the advisor agent's look at the 360 runs, its wording points
- `cs4d-sights/step-h/commit-msg-h-part2-wip-2.txt` (1,830 bytes): Text; its first line: 4d aim line, step h part 2 (work in progress): the heap test by the ruled reading
- `cs4d-sights/step-h/commit-msg-h-part2-wip.txt` (1,638 bytes): Text; its first line: cs4d aim line, step h part 2, work in progress: the heap test is saved, not closed
- `cs4d-sights/step-h/commit-msg-h-repomap-word.txt` (436 bytes): Text; its first line: 4d aim line, step h (work in progress): REPO_MAP's heap line claims no cause it has not traced
- `cs4d-sights/step-h/commit-msg-h-status.txt` (1,510 bytes): Text; its first line: 4d aim line, step h: STATUS's lines, the 360 runs, the card
- `cs4d-sights/step-h/commit-msg-h1.txt` (2,402 bytes): Text; its first line: 4d aim line, step h, part 1: the page's copy boxes no number; one more facing case
- `cs4d-sights/step-h/controls-1.json` (5,458 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":["--no-turbo-inlining"],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"plante...
- `cs4d-sights/step-h/controls-2.json` (5,458 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":["--no-turbo-inlining"],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"plante...
- `cs4d-sights/step-h/controls-3.json` (5,455 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":["--no-turbo-inlining"],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"plante...
- `cs4d-sights/step-h/design-note.md` (13,074 bytes): Step h, the Node heap test: a plan change for the advisor agent's ruling
- `cs4d-sights/step-h/e7-report.md` (3,379 bytes): Step h: the 360 runs (E7 of `advisor-ruling-h-flake.md`), the report
- `cs4d-sights/step-h/gate-h-close-2.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-h/gate-h-close.log` (2,046 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-h/gate-part1.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-h/gate-part2-b.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-h/gate-part2.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-h/h-part1.patch` (56,517 bytes): A patch; its first line: diff --git a/crates/devtools/src/sights_cases.rs b/crates/devtools/src/sights_cases.rs
- `cs4d-sights/step-h/heap-bite-a.log` (9,604 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-b.log` (6,003 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-c.log` (5,146 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-d.log` (8,492 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-e.log` (8,168 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-f.log` (7,827 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bite-g.log` (9,054 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap-bites.txt` (4,249 bytes): Text; its first line: Step h: the bites against the heap test (line-heap.test.mjs with line-heap.loops.mjs), 2026-12-07.
- `cs4d-sights/step-h/heap-fix-100.log` (307,995 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client
- `cs4d-sights/step-h/heap-fix-20.log` (60,993 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client
- `cs4d-sights/step-h/heap-fix-first.log` (3,037 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client
- `cs4d-sights/step-h/heap-g-as-committed-2.log` (9,708 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/g-tree/packages/client
- `cs4d-sights/step-h/heap-g-as-committed.log` (1,216 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/g-tree/packages/client
- `cs4d-sights/step-h/heap-run-ci.sh` (458 bytes): Scratch (outside git): the heap test run as CI runs the page's unit tests (`vitest run`, no flag that shows a
- `cs4d-sights/step-h/heap-run-e7.sh` (1,322 bytes): Scratch (outside git): the 360 runs the advisor agent's ruling asks (E7). Runs the committed heap test of the
- `cs4d-sights/step-h/heap-run.sh` (688 bytes): Runs the committed heap test (src/cast/line-heap.test.mjs) of the tree whose root is the first argument, with
- `cs4d-sights/step-h/heap2-bite-a.log` (34,880 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-b.log` (10,835 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-c.log` (9,311 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-d.log` (18,770 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-e.log` (18,273 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-f.log` (16,941 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bite-g.log` (26,288 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/packages/client
- `cs4d-sights/step-h/heap2-bites.txt` (4,169 bytes): Text; its first line: Step h: the heap test by the ruled reading (the bytes under the loops script's `run`), before the fix is read by it.
- `cs4d-sights/step-h/heap2-fix-360.log` (1,617,592 bytes): Log; its first line: BEFORE at 10:00:18
- `cs4d-sights/step-h/heap2-fix-first.log` (4,459 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client
- `cs4d-sights/step-h/heap2-g-as-committed.log` (48,303 bytes): Log; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/g-tree/packages/client
- `cs4d-sights/step-h/node-plain-fix-1.json` (5,087 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/node-plain-fix-2.json` (5,107 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/node-plain-fix-3.json` (5,113 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/node-plain-g-1.json` (5,970 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/node-plain-g-2.json` (5,899 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/node-plain-g-3.json` (5,936 bytes): Text; its first line: {"node":"v22.23.5","v8":"12.4.254.21-node.57","flags":[],"calls":20000,"windows":9,"stops":{"reach":true,"floor":true},"planted":{"a":64,"b":true},...
- `cs4d-sights/step-h/numstat-h-close.txt` (3,231 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-h/numstat-h-wip-2.txt` (3,231 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-h/numstat-h-wip.txt` (3,230 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-h/old-new-proof.txt` (5,034 bytes): Text; its first line: unchanged: exit 0, tests failed: none
- `cs4d-sights/step-h/other-hosts.md` (2,861 bytes): Step h: the other hosts, before and after (B4, conditions 2 and 11; evidence only, never the mark)
- `cs4d-sights/step-h/page-quick.sh` (1,126 bytes): Step h's quick check, from the worktree's root: the page's two type checks (local-checks-v8.sh's own lines), then
- `cs4d-sights/step-h/part2-checks-2.log` (5,621 bytes): Log; its first line: TYPE CHECK page: exit 0
- `cs4d-sights/step-h/part2-checks.log` (4,082 bytes): Log; its first line: TYPE CHECK page: exit 0
- `cs4d-sights/step-h/part2-checks.sh` (1,519 bytes): Step h, part 2: the checks before its push, from the worktree's root, one after the other (nothing beside them):
- `cs4d-sights/step-h/readings-kinds.md` (4,075 bytes): Step h: the heap, kind of frame by kind of frame (scratch readings, 7 December, 06:45 to 06:51 UTC)
- `cs4d-sights/step-h/status-h-draft.md` (6,569 bytes): Step h: the STATUS row's lines, drafted (outside git). RUNS marks what the 360 runs fill in.
- `cs4d-sights/step-h/vitest-fix-1.txt` (5,526 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/vitest-fix-2.txt` (5,519 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/vitest-fix-3.txt` (5,567 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/vitest-g-1.txt` (6,371 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/vitest-g-2.txt` (6,327 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/vitest-g-3.txt` (6,308 bytes): Text; its first line: RUN v5.1.0 /home/user/Shamble-Frontlines/.gate/cs4d-aim-line
- `cs4d-sights/step-h/whole-check-part1.log` (173,996 bytes): Log; its first line: == format and lints (not in CI's job: run by hand)
- `cs4d-sights/step-j/advisor-j-guard.md` (3,333 bytes): Step j, the guard on the page's-turn test: the advisor agent's word (from main's `advisor.md`), on 333bdb79 plus the uncommitted diff
- `cs4d-sights/step-j/advisor-plan-j-points.md` (4,142 bytes): Step j, four points before the first edit: the advisor agent's ruling (from main's `advisor.md`), head 2539ab25b64fbab3012445c038f7c06e9a14e84c
- `cs4d-sights/step-j/advisor-plan-j.md` (8,410 bytes): Step j (the browser specs): the advisor agent's plan review (from main's `advisor.md`), on head 2539ab25b64fbab3012445c038f7c06e9a14e84c, design no...
- `cs4d-sights/step-j/bite-a.log` (2,164 bytes): Log; its first line: Running 1 test using 1 worker
- `cs4d-sights/step-j/bite-a2.log` (6,165 bytes): Log; its first line: Running 3 tests using 1 worker
- `cs4d-sights/step-j/bite-b.log` (1,873 bytes): Log; its first line: Running 1 test using 1 worker
- `cs4d-sights/step-j/bite-b2.log` (6,165 bytes): Log; its first line: Running 3 tests using 1 worker
- `cs4d-sights/step-j/bite-build-a.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.02s
- `cs4d-sights/step-j/bite-build-a2.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.03s
- `cs4d-sights/step-j/bite-build-b.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.03s
- `cs4d-sights/step-j/bite-build-b2.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.05s
- `cs4d-sights/step-j/bite-build-c.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.03s
- `cs4d-sights/step-j/bite-build-control.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.04s
- `cs4d-sights/step-j/bite-build-d.log` (4,299 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.02s
- `cs4d-sights/step-j/bite-c.log` (1,941 bytes): Log; its first line: Running 1 test using 1 worker
- `cs4d-sights/step-j/bite-control.log` (1,997 bytes): Log; its first line: Running 5 tests using 1 worker
- `cs4d-sights/step-j/bite-d.log` (2,232 bytes): Log; its first line: Running 1 test using 1 worker
- `cs4d-sights/step-j/bite-e.log` (3,974 bytes): Log; its first line: Running 2 tests using 1 worker
- `cs4d-sights/step-j/bites.md` (4,955 bytes): Step j: the bites (the advisor agent's condition 7), 2026-12-07, 11:43 to 11:50 UTC
- `cs4d-sights/step-j/build-dev-1.log` (4,508 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.43s
- `cs4d-sights/step-j/build-dev-2.log` (4,312 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.02s
- `cs4d-sights/step-j/build-prod-1.log` (1,591 bytes): Log; its first line: Finished `release` profile [optimized] target(s) in 0.02s
- `cs4d-sights/step-j/ci-seconds.mjs` (3,653 bytes): Step j, J5: each browser test's seconds in two of CI's toolchain logs (a base and a head), by project, file and
- `cs4d-sights/step-j/commit-msg-j-card.txt` (472 bytes): Text; its first line: 4d aim line, step j: the card at j's close
- `cs4d-sights/step-j/commit-msg-j-card2.txt` (362 bytes): Text; its first line: 4d aim line, step j: the card names the guard's commit rightly
- `cs4d-sights/step-j/commit-msg-j1.txt` (1,631 bytes): Text; its first line: 4d aim line, step j (1): the sights' cases in the browsers' own engines
- `cs4d-sights/step-j/commit-msg-j2.txt` (2,805 bytes): Text; its first line: 4d aim line, step j (2): the line and the page's own turn held in Chromium
- `cs4d-sights/step-j/commit-msg-j3.txt` (1,427 bytes): Text; its first line: 4d aim line, step j (3): the page's-turn test counts an agreement only for the moved cursor
- `cs4d-sights/step-j/design-note.md` (11,259 bytes): Step j: the browser specs. Design note and the points for the advisor agent's ruling (outside git)
- `cs4d-sights/step-j/gate-j1.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-j/gate-j2.log` (2,046 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-j/gate-j3.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/step-j/j-bite-specs.sh` (915 bytes): Step j's bites: the named browser specs of the SCRATCH tree .gate/j-tree in the container's Chromium, one worker, no
- `cs4d-sights/step-j/j-specs.sh` (838 bytes): Step j: the named browser specs in the container's Chromium on the built development page, one worker, no retry,
- `cs4d-sights/step-j/j-types.sh` (1,371 bytes): Step j's type checks, from the worktree's root (local-checks-v8.sh's own lines, the flags written out): the page,
- `cs4d-sights/step-j/numstat-j1.txt` (3,277 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-j/numstat-j2.txt` (3,504 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-j/numstat-j3.txt` (3,504 bytes): Text; its first line: 5 4 crates/content/src/bundle.rs
- `cs4d-sights/step-j/seconds.md` (4,076 bytes): Step j: CI's seconds (J5) and CI's allocation reading (J4)
- `cs4d-sights/step-j/specs-affected-1.log` (8,883 bytes): Log; its first line: Running 21 tests using 1 worker
- `cs4d-sights/step-j/turn-guard-8.log` (4,257 bytes): Log; its first line: Running 8 tests using 1 worker
- `cs4d-sights/step-k/check-row.mjs` (2,927 bytes): Step k's check of STATUS (outside git): against the committed file, only line 3 and the aim line's row changed,
- `cs4d-sights/step-k/commit-msg-k.txt` (1,632 bytes): Text; its first line: 4d aim line, step k: the docs lines for step j and the take-in of main, and the card
- `cs4d-sights/step-k/drafts.md` (9,136 bytes): Step k: the docs lines, drafted before the base is known
- `cs4d-sights/step-k/gate-k.log` (2,048 bytes): Log; its first line: [pw-exec] chromium.launch uses /opt/pw-browsers/chromium_headless_shell
- `cs4d-sights/strict-line.txt` (291 bytes): The type checks' flags, read by the two scripts above (in git: `handover/tools/`) (Builder V7's words)
- `cs4d-sights/ts-checks.sh` (1,841 bytes): The fast type checks while a page step is written (Builder V7's copy) (Builder V7's words)
- `cs4d-slopes/advisor-plan-slopes.md` (16,217 bytes): The advisor agent's plan review of slopes' delta (revision 1): APPROVE on 9 conditions, written into revision 2 as C1 to C9 (Builder V7's words)
- `cs4d-slopes/build-a.txt` (2,679 bytes): The build log of run (a)'s scratch copy of the crates (Builder V7's words)
- `cs4d-slopes/plan-delta-slopes.md` (32,101 bytes): Slopes' plan delta, revision 3 (his SLOPES-350 (b), relayed, taken in) (Builder V7's words)
- `cs4d-slopes/proto/drive-a/out-a5-b5-ridge.txt` (12,786 bytes): The same run with the ridge switch (Builder V7's words)
- `cs4d-slopes/proto/drive-a/out-a5-b5.txt` (12,786 bytes): The prototype's drive (a) run, cited by the read at line 216 (Builder V7's words)
- `cs4d-slopes/proto/eased-digests-c5.py` (3,205 bytes): The eased runs' digests from the prototype's traces (in git: `eased-digests-c5.py`) (Builder V7's words)
- `cs4d-slopes/proto/eased-tables-c5.py` (2,891 bytes): Writes the eased digest tables into `movement_eased.rs` from the prototype's traces (in git: `eased-tables-c5.py`) (Builder V7's words)
- `cs4d-slopes/proto/proto22.rs.txt` (124,969 bytes): rust-reviewer's prototype, round 8 (`proto22.rs`, renamed; in git: `rr22/proto22.rs.txt`) (Builder V7's words)
- `cs4d-slopes/proto/run22.sh` (3,002 bytes): Its run script as run on 29 November (in git: `rr22/run22.sh`) (Builder V7's words)
- `cs4d-slopes/runs/a/b12.txt` (9,849 bytes): Group b12's trace in `ws`, from `tools/dump_check.py`'s dump (the large traces are left out, above) (Builder V7's words)
- `cs4d-slopes/runs/a/b20.txt` (2,346 bytes): The same for group b20 (Builder V7's words)
- `cs4d-slopes/runs/a/b21x.txt` (2,720 bytes): The same for group b21x (Builder V7's words)
- `cs4d-slopes/runs/a/out.txt` (30,275 bytes): sim's tests in `ws` (the crates as they are), by `tools/run_ws.sh` (Builder V7's words)
- `cs4d-slopes/runs/b/devtools.txt` (2,837 bytes): devtools' `recordings` test in `ws-b` (5 passed, 1 failed) (Builder V7's words)
- `cs4d-slopes/runs/b/out.txt` (25,792 bytes): sim's tests in `ws-b` (the slope rule's six sites and its tables) (Builder V7's words)
- `cs4d-slopes/runs/b/probe-f.txt` (2,643 bytes): The same probe in `ws-f` (the seventh site) (Builder V7's words)
- `cs4d-slopes/runs/b/probe.txt` (2,519 bytes): The printing probe in `ws-b` (`tools/probe_head.py`): ramps with a box at the head (Builder V7's words)
- `cs4d-slopes/runs/b/walk_reaches.txt` (488 bytes): devtools' `walk_reaches` test in `ws-b` (2 passed) (Builder V7's words)
- `cs4d-slopes/runs/c/out.txt` (23,177 bytes): sim's tests in `ws-c` (the slope rule with a tangent of infinity) (Builder V7's words)
- `cs4d-slopes/runs/d/out.txt` (24,047 bytes): sim's tests in `ws-d` (the ridge) (Builder V7's words)
- `cs4d-slopes/runs/e/out.txt` (29,429 bytes): sim's tests in `ws-e` (the yard from rest) (Builder V7's words)
- `cs4d-slopes/runs/f/out.txt` (25,716 bytes): sim's tests in `ws-f` (`ws-b` and a seventh site) (Builder V7's words)
- `cs4d-slopes/runs/g/out.txt` (25,839 bytes): sim's tests in `ws-g` (`ws-f` and an eighth site) (Builder V7's words)
- `cs4d-slopes/runs/g/probe.txt` (2,404 bytes): The printing probe in `ws-g` (Builder V7's words)
- `cs4d-slopes/runs/numstat-ea189c7c.txt` (1,621 bytes): The numstat of the sights' freeze commit ea189c7c: the read's measure of a freeze's size (Builder V7's words)
- `cs4d-slopes/runs/r/out.txt` (29,289 bytes): sim's tests in `ws-r` (the eased tables from rest) (Builder V7's words)
- `cs4d-slopes/runs/ramp_grades.txt` (723 bytes): Every ramp in the movement tests with its grade in degrees (`tools/ramp_grades.py`) (Builder V7's words)
- `cs4d-slopes/rust-reviewer-read-brief.md` (5,564 bytes): The brief for that read (Builder V7's words)
- `cs4d-slopes/rust-reviewer-read-slopes.md` (20,548 bytes): rust-reviewer's read of slopes before its delta, with its scratch runs (`runs/`, `proto/`, `tables/`) (Builder V7's words)
- `cs4d-slopes/src-advisor-c5-2.md` (32,194 bytes): The advisor agent's C5 second rulings, 28 November (in git: `advisor-c5-2.md`) (Builder V7's words)
- `cs4d-slopes/src-advisor-steps1to7.md` (18,807 bytes): The advisor agent's plan review of 4c-2's steps 1 to 7, 28 November (in git: `advisor-steps1to7.md`) (Builder V7's words)
- `cs4d-slopes/src-pm-wording-4c2.md` (10,179 bytes): PM-0004-20 and PM-0004-35, the old and the new wording side by side (in git: `pm-wording-4c2.md`) (Builder V7's words)
- `cs4d-slopes/tables/base/movement_eased.rs.txt` (77,082 bytes): The eased tables the prototype writes as it is; equal to today's `crates/sim/src/movement_eased.rs` (Builder V7's words)
- `cs4d-slopes/tables/both/movement_eased.rs.txt` (81,466 bytes): The tables with the slope limit and the ridge switch both on (Builder V7's words)
- `cs4d-slopes/tables/rest/movement_eased.rs.txt` (77,355 bytes): The tables with every run eased from rest (`EASE_REST`) (Builder V7's words)
- `cs4d-slopes/tables/ridge/movement_eased.rs.txt` (77,082 bytes): The tables with the ridge switch (`RIDGE_FIX=1`) (Builder V7's words)
- `cs4d-slopes/tables/slope/movement_eased.rs.txt` (81,466 bytes): The tables with the slope limit on (`SLOPE_LIMIT=1`) (Builder V7's words)
- `cs4d-slopes/tables/slope-off/movement_eased.rs.txt` (77,082 bytes): The same with the slope switch off; equal to today's file too (Builder V7's words)
- `cs4d-slopes/tables/slope.diff` (13,809 bytes): Today's `movement_eased.rs` against `tables/slope/` (Builder V7's words)
- `cs4d-slopes/tools/body-and-lib.prototype.patch` (3,695 bytes): `body.rs` and `lib.rs` against rust-reviewer's 4d prototype (in git: `handover/rr-4d/`) (Builder V7's words)
- `cs4d-slopes/tools/dump_check.py` (1,565 bytes): Makes `movement_eased.rs`'s `check()` write each group's trace and print its differing lines instead of panicking (Builder V7's words)
- `cs4d-slopes/tools/eased-tables-scratch.py` (2,921 bytes): The eased-tables writer, as used on the scratch copies (Builder V7's words)
- `cs4d-slopes/tools/fix_read.py` (1,060 bytes): Corrected four line citations in rust-reviewer's read (Builder V7's words)
- `cs4d-slopes/tools/fix_read2.py` (3,558 bytes): Wrote the advisor agent's four fixes and five sharpenings into the read (Builder V7's words)
- `cs4d-slopes/tools/fix_read3.py` (342 bytes): Corrected one more citation in the read (Builder V7's words)
- `cs4d-slopes/tools/make_variants.py` (2,923 bytes): Makes the scratch copies of the crates for runs (c), (d) and (e) under `ws-<x>/crates` (Builder V7's words)
- `cs4d-slopes/tools/patch_f.py` (576 bytes): Makes `ws-f`: `ws-b` and a seventh site (a too-steep ramp makes no slope's head) (Builder V7's words)
- `cs4d-slopes/tools/patch_g.py` (710 bytes): Makes `ws-g`: `ws-f` and an eighth site (the sweep meets a too-steep ramp's low end and sides as a wall) (Builder V7's words)
- `cs4d-slopes/tools/probe_head.py` (1,875 bytes): Appends the printing probe to `ws-b`'s `movement_yard.rs` (Builder V7's words)
- `cs4d-slopes/tools/proto_rest.py` (932 bytes): Gives the prototype the switch `EASE_REST`: every run eases from rest (Builder V7's words)
- `cs4d-slopes/tools/proto_slope.py` (2,934 bytes): Gives the prototype the slope limit as a switch, `SLOPE_LIMIT` (tangent 1.0, 45 degrees) (Builder V7's words)
- `cs4d-slopes/tools/ramp_grades.py` (1,047 bytes): Lists every ramp in the movement tests with its grade in degrees (Builder V7's words)
- `cs4d-slopes/tools/run23.sh` (1,437 bytes): Runs the prototype's stage tags b5 and bg5 into a folder, with extra switches (Builder V7's words)
- `cs4d-slopes/tools/run_ws.sh` (478 bytes): Runs sim's tests in one `ws-<x>` into `runs/<x>/out.txt` (Builder V7's words)
- `cs4d-slopes/tools/slope-body.patch` (3,359 bytes): The slope rule's six sites in `body.rs`, which make `ws-b` (Builder V7's words)
- `cs4d-slopes/tools/table_lines.py` (761 bytes): The line count of each digest table in a `movement_eased.rs`, and their sum (Builder V7's words)
- `cs4d-slopes/tools/variant.sh` (864 bytes): One variant of the prototype's final form: its traces and the eased tables it writes (Builder V7's words)
- `README.md`: this file
- `SHA256SUMS`: the sha256 of every other file here, from the repository root
