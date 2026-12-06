# The hand-over folder: what Builder V7 kept outside git, for Builder V8 (6 December 2026)

Lane 1's seat moves to Builder V8, which runs in another container and sees none of Builder V7's notes. His SEAT-OUT
message of 6 December, item 2, asks that everything the card and the two plan deltas point to is copied into this one
folder, with this README and `SHA256SUMS`. It is the seat move's one exception to his "no notes folders in git":
**Builder V8 takes the folder out of the tree in its first commit** (his item 2). Where the work stands and what comes
next: the card, `.checkpoints/cs4d-aim-line.md`, its HAND-OVER section first.

**Paths.** The card and the notes cite `.gate/notes/<path>` (Builder V7's notes folder, which git ignores through
`.gitignore`'s `.gate/`). Here the same file is `<path>` under this folder, as at the last seat move: the card's
`.gate/notes/cs4d-sights/advisor-8b.md` is `.checkpoints/cs4d-aim-line/handover/cs4d-sights/advisor-8b.md`. The notes
cite each other by relative paths, which hold here unchanged.

**Renamed so that no tool takes them for sources** (Builder V6's way at the last move): every `.rs` file is `.rs.txt`,
and `Cargo.toml` and `Cargo.lock` are `Cargo.toml.txt` and `Cargo.lock.txt`. A note citing `proto/proto22.rs` or
`shortcheck/src/main.rs` means the `.txt` file here.

**Written for the move:** this README, `SHA256SUMS` and `cs4d-sights/pw-exec.cjs` (the gate's smoke check, below).
**Byte for byte as Builder V7 had them** (the renames aside): 139 of the 140 files copied. Seventeen of them are the
same blobs git already holds at `94055a82546a118eafe38dd023ab327edd88191e` (marked "in git" below; checked by blob id).
**One file is changed on purpose:** `cs4d-sights/his-words/mustafa-2026-12-04-board-loop.md`. Its lines 27 and 28 each
held a reading command with the address that his point 6 of that same message keeps out of the repository; each is
replaced by a one-line note, and nothing else differs. The original's sha256 is
`d37b40b1b789a4606c29dbd1d22c3781ff9833081989ab19baafef81e9701ed2`. The sha256 in that file's header is of his message
as sent, so it no longer matches this copy. His SEAT-OUT message itself is not saved here: its item 5 holds the text
of a post, which his rule keeps out of the repository.

**Running a script.** The scripts name Builder V7's absolute paths: the worktree
`/home/user/Shamble-Frontlines/.gate/cs4c-soldier/` and its `.gate/notes/`. `save-his-message.mjs` and
`save-his-queued-message.mjs` also name Builder V7's chat transcript, which Builder V8's container does not have: point
them at the new chat's transcript and folder first. Each script says at its top what it reads and writes.

**`SHA256SUMS`** lists every file of this folder but itself, as `sha256sum` prints it from the repository root. Check
it from the repository root: `sha256sum -c .checkpoints/cs4d-aim-line/handover/SHA256SUMS`.

**Left outside git on purpose** (builds, copies and large traces the scripts here make again):
- the prototype's three builds (`proto/proto23`, `proto-slope`, `proto-rest`, about 4.8 MB each), their build logs
  (`proto/build.txt`, `build-slope.txt`, `build-rest.txt`), and the two sources `proto-slope.rs` and `proto-rest.rs`,
  which `tools/proto_slope.py` and `tools/proto_rest.py` make from `proto/proto22.rs`;
- the prototype's trace folders `proto/base`, `both`, `rest`, `rest-off`, `ridge`, `slope` and `slope-off` (24 to 48
  traces, 28 to 56 MB each), written by `tools/variant.sh`; the tables they gave are under `tables/`;
- the scratch copies of the crates, `cs4d-slopes/ws` and `ws-b` to `ws-r` (about 6.3 MB each), made from the crates by
  `tools/make_variants.py`, `tools/slope-body.patch`, `tools/patch_f.py`, `tools/patch_g.py` and
  `tools/probe_head.py`; their shared `target/`; and `cs4d-sights/rr-scratch/shortcheck/target/`;
- eight large traces of run (a), written by `tools/dump_check.py`'s dump in `ws`: `runs/a/b21.txt` (6.36 MB),
  `b21__after_each_push.txt` (5.86 MB), `b6.txt` (1.02 MB), `b21w.txt` (696 KB), `b5.txt` (495 KB),
  `b6__after_each_push.txt` (167 KB), `b9__his_sandbox_s_headroom_test.txt` (164 KB) and `b9.txt` (162 KB);
- the other files of `l2-scan-gaps/` (its draft and two reviewers' scratch folders) and the older notes of merged work
  (4c-2, the sights' build, L1, L2), which neither the card nor the two deltas point to.

**Already in git, so not copied** (read with `git show <commit>:<path>`): at `94055a82546a118eafe38dd023ab327edd88191e`,
an ancestor of main, under `.checkpoints/cs4c-soldier/`: Builder V6's letter `for-builder-v7.md` (the aim line's
delta cites its lines as the "hand-over copy"), 4c-2's card (`.checkpoints/cs4c-soldier.md`), Builder V6's hand-over
folder `handover/` (his messages to 1 December, the two reads before 4d, the prototype `rr-4d/`), rust-reviewer's
round 8 `rr22/`, and every "in git" file below at its own path there.

## What each file is, and which step needs it
**Needed by:** `c`, `d`, `c2`, `e`, `f`, `g`, `h`, `j`, `k`: the aim line's remaining commits, in that order
(`cs4d-sights/plan-delta-aim.md:188-202`; c to f are rated first) · `main`: taking main in, the card's next step 1 ·
`each`: every green boundary and push (the checks, the count, the model check, the secret scan) · `close`: the aim
line's close (one review pass, the advisor agent's look at the final head, the summary) · `slopes`: 4d's third pull
request, after the aim line merges · `Shoot`: Shoot's first half, with the re-check the aim line's delta leaves for it
(section 7, points 3 to 5) · `record`: no step runs or edits it; it is what a ruling, a quote or a number rests on.

| File | What it is | Needed by |
|---|---|---|
| `README.md` | This file | Builder V8's first commit takes the folder out |
| `SHA256SUMS` | The sha256 of every other file here, from the repository root | before trusting a copy |
| `cs4d-sights/plan-delta-aim.md` | The aim line's plan delta, revision 8, against `plan-4d.md` revision 11, the advisor agent's rulings written in; section 5 the commits and their ratings, section 6 his Brave list | c to k, main, close |
| `cs4d-sights/plan-4d.md` | 4d's approved plan, revision 11 (in git: `plan-4d.md`) | c to k (all the delta leaves as it is) |
| `cs4d-sights/plan-shoot-1.md` | Shoot's first half's plan, revision 8 (in git: `plan-shoot-1.md`) | Shoot |
| `cs4d-sights/plan-delta-sights.md` | The delta of 4d's first pull request, "the sights" (merged): what the aim line builds on | record |
| `cs4d-sights/advisor-plan-aim.md` | The advisor agent's plan review of the aim line's delta (4 December): REVISE; its rulings are the delta's section 4 | c to k |
| `cs4d-sights/advisor-plan-aim-r4.md` | The advisor agent on revision 4, section 7 only (his aim reference): REVISE; its conditions are written into section 7 | c, g |
| `cs4d-sights/advisor-recheck.md` | The advisor agent's look at point 5's re-check, with the fit (5 December): APPROVE, with conditions; the approval the build runs on | c to k |
| `cs4d-sights/advisor-recheck-brief.md` | The brief for that look | record |
| `cs4d-sights/advisor-8b.md` | The advisor agent's ruling on his 8B ask at b's green boundary: NO (g, h, j and k each need c to f's work) | c |
| `cs4d-sights/advisor-8b-brief.md` | The brief for that ruling | record |
| `cs4d-sights/advisor-close.md` | The advisor agent's look at the sights' final head (3 December) | close (the form of that look) |
| `cs4d-sights/advisor-close-brief.md` | The brief for that look | record |
| `cs4d-sights/advisor-plan-sights.md` | The advisor agent's plan review of the sights' delta (2 December) | record |
| `cs4d-sights/advisor-step2-firefox.md` | The advisor agent on two corrections at the sights' step 2: Firefox runs only the `rules/` and `replay/` specs; REPO_MAP:46 | j, k |
| `cs4d-sights/aim-recheck-prestage.md` | Point 5's re-check staged early (5 December), which became the delta's section 8 | record |
| `cs4d-sights/short-rule-draft.md` | The draft of the "stops short" rule put to rust-reviewer | record |
| `cs4d-sights/rust-reviewer-short-rule.md` | rust-reviewer's short read of that rule, taken whole in the delta (section 8, point 2): HOLD 0.0055 m, `RayHit` unchanged | c, g |
| `cs4d-sights/rust-reviewer-read-4d.md` | rust-reviewer's design read of 4d, the simulation side; the delta cites its lines (in git: `handover/4d/`) | c, d, c2, e |
| `cs4d-sights/engine-architect-read-4d.md` | engine-architect's read of 4d's plan: the page's cast, its place, the figure, input, camera, allocation (in git: `handover/4d/`) | f, g, h |
| `cs4d-sights/rust-reviewer-close.md` | rust-reviewer's review pass at the sights' close | record |
| `cs4d-sights/engine-architect-close-look.md` | engine-architect's one look at the fix of F1 at the sights' close | record |
| `cs4d-sights/engine-architect-recount-step2.md` | engine-architect's recount of the sights' step 2 in designed lines (estimates; nothing run) | record |
| `cs4d-sights/netcode-architect-count-step1.md` | netcode-architect's count of the sights' step 1: the wire, the block, the endpoint, the room's share | record |
| `cs4d-sights/ea-close-letgo.mjs` | engine-architect's scratch check at the sights' close: does the follow camera come back after he lets go | record |
| `cs4d-sights/count-4c.mjs` | The count by 4b-2's method (the advisor agent's ruling of 27 November) of a saved `git diff --numstat` against the base; the stop line is 8,400 counted lines (in git: `count-4c.mjs`) | each, from c on; main (the base becomes the main commit taken in) |
| `cs4d-sights/local-checks.sh` | CI's toolchain job's commands, run by hand in its order (Builder V7's copy; differs from V6's in git) | each |
| `cs4d-sights/ts-checks.sh` | The fast type checks while a page step is written (Builder V7's copy) | f, g, h, j |
| `cs4d-sights/strict-line.txt` | The type checks' flags, read by the two scripts above (in git: `handover/tools/`) | each |
| `cs4d-sights/pw-exec.cjs` | A preload that gives the gate's smoke check the container's own Chromium (`executablePath`), written at the seat move when this container had Playwright's browser build 1243 and `tools/` wants 1194: `node --require ./.checkpoints/cs4d-aim-line/handover/cs4d-sights/pw-exec.cjs tools/gate.mjs` | each (only if check 5a finds no Chromium) |
| `cs4d-sights/secret-scan.mjs` | A scratch copy of the card tool's secret patterns, run on a commit's files before a hand push | each |
| `cs4d-sights/decisions-4d.mjs` | The sights' DECISIONS script: his words entered by script from his saved messages | g (a model for its entries) |
| `cs4d-sights/save-his-message.mjs` | Saves his newest typed message from a chat's transcript into `his-words/`, byte for byte, never retyped | g, and whenever his words are quoted |
| `cs4d-sights/save-his-queued-message.mjs` | The same for a message of his that came while a turn was running | the same |
| `cs4d-sights/a1/a1-probe.mjs` | a1's probe: #95's Lows 1 and 3 on the real rules of `sources.spec.ts`, a1's head against main 67a3669b, with two plants | record (a1, fc1d5df0), close |
| `cs4d-sights/a1/a1-probe.txt` | Its output | record, close |
| `cs4d-sights/a1/main-67a3669b.spec.ts` | `sources.spec.ts` as at main 67a3669b | record |
| `cs4d-sights/a1/rules-main.mts` | The rules of `sources.spec.ts` at main 67a3669b, as the probe reads them | record |
| `cs4d-sights/a1/rules-head.mts` | The same at a1's head | record |
| `cs4d-sights/a1/rules-head-without-or-equals.mts` | The head's rules with `\|\|=` taken out (a plant) | record |
| `cs4d-sights/a1/rules-head-without-and-equals.mts` | The head's rules with `&&=` taken out (a plant) | record |
| `cs4d-sights/a1/numstat-a1.txt` | a1's diff size: one file, 7 lines added, 5 removed | close |
| `cs4d-sights/a1/status-a1.mjs` | a1's STATUS script | record |
| `cs4d-sights/a2/advisor-a2-scope.md` | The advisor agent on a2's DECISIONS scope and its ten drafted entries (5 December); its conditions bind g (UPRIGHT-MARK entered in g's commit) and the close (SIZE-84 and EASED-FOLLOWS named in the summary) | g, close |
| `cs4d-sights/a2/decisions-aim.mjs` | a2's DECISIONS script: ten entries, each quote a line of his saved message, its sha256 checked | g (the model for UPRIGHT-MARK's and SLOPES-350's entries) |
| `cs4d-sights/a2/entries-show.txt` | The ten entries as the script wrote them | record |
| `cs4d-sights/a2/adr-aim.mjs` | a2's ADR script: ADR 0004 parts 7 and 10, ADR 0001 Q4 and Q7 in engine-architect's wording, proved word for word | record |
| `cs4d-sights/a2/status-a2.mjs` | a2's STATUS script: the aim line's row | k (the row the close brings up to date) |
| `cs4d-sights/his-words/mustafa-2026-11-30-all-as-recommended.md` | His answer to the nine questions on 4d and Shoot's first half (in git: `handover/his-words/`) | record |
| `cs4d-sights/his-words/mustafa-2026-11-30-eight-answers.md` | His answers to 4d's eight questions, the window must-fix and the controller note (in git: `handover/his-words/`) | d |
| `cs4d-sights/his-words/mustafa-2026-11-30-three-answers.md` | His TURN-NOW, CAST-COPY and SIGHTS-CUT answers (in git: `handover/his-words/`) | e, f |
| `cs4d-sights/his-words/mustafa-2026-12-02-84-merged-4d-start.md` | #84 merged; 4d on this branch; his words on PM-0004-39, PM-0004-20 and PM-0004-35; the model for the sights | slopes |
| `cs4d-sights/his-words/mustafa-2026-12-02-model-flag.md` | MODEL-FLAG: Fable only for the steps rated first; the model's check at every green step boundary | each |
| `cs4d-sights/his-words/mustafa-2026-12-02-shoot-and-later-stops.md` | Five points for the Shoot plan and later stops (two marks, the fade, the camera at respawn, Space's vault, harvesters and ramps) | Shoot, slopes |
| `cs4d-sights/his-words/mustafa-2026-12-02-sight-ends.md` | SIGHT-ENDS (b): the four sliders' ends, and the check on the Export's build | record |
| `cs4d-sights/his-words/mustafa-2026-12-02-sight-ends-screenshots-and-export.md` | His message with three screenshots of the sights sliders and a new Export (its text; the images are not in the file) | record |
| `cs4d-sights/his-words/mustafa-2026-12-02-what-do-you-want-to-know.md` | What do you want to know from Testlines | record |
| `cs4d-sights/his-words/mustafa-2026-12-03-export-new-and-8b.md` | EXPORT-NEW (keep the saved Export); block 8B's rule until Sunday | c |
| `cs4d-sights/his-words/mustafa-2026-12-03-state-and-l1-order.md` | His Advisor's state of lane 1, as he passed it on (L1-ORDER after the sights) | record |
| `cs4d-sights/his-words/mustafa-2026-12-04-a2-reach.md` | A2-REACH (a): a rule for map heights only; the shot stays a straight cast a ledge can block | c |
| `cs4d-sights/his-words/mustafa-2026-12-04-after-the-84-answer.md` | AIM-CLOSE-WHERE (b), SIZE-84, EASED-FOLLOWS, and UPRIGHT-MARK at line 14 | c2, g (line 14 entered whole), close, slopes |
| `cs4d-sights/his-words/mustafa-2026-12-04-after-the-merge.md` | #87 merged; start again from main; the aim line's plan delta, rated, reviewed, the card, then stop | record |
| `cs4d-sights/his-words/mustafa-2026-12-04-aim-height-and-collision.md` | His aim reference: the crosshair must tell higher ground from a ledge, reliably on moving targets; a height line and red on collision, both, in our own style | g, his Brave check |
| `cs4d-sights/his-words/mustafa-2026-12-04-aim-height-and-collision.png` | The annotated screenshot of another game that came with that message | g |
| `cs4d-sights/his-words/mustafa-2026-12-04-board-loop.md` | BOARD-LOOP (4 December, 19:17): how the lanes work and report from then on; lines 27 and 28 left out (above) | each |
| `cs4d-sights/his-words/mustafa-2026-12-04-brave-and-second-block.md` | His Brave check of 8003e39 passed; his second block (the follow.ts comment, two STATUS lines, one commit) | record |
| `cs4d-sights/his-words/mustafa-2026-12-04-lane-1-on-its-own.md` | Lane 1 runs on its own until Shoot | each |
| `cs4d-sights/his-words/mustafa-2026-12-04-level-tool-first-code.md` | The level tool first (L1, then L2); his aim reference waits for the aim line | record |
| `cs4d-sights/rr-scratch/grid_check.py` | rust-reviewer's scratch: the f32 facts behind the "stops short" rule (`python3 -I grid_check.py`) | c |
| `cs4d-sights/rr-scratch/cases-final.txt` | rust-reviewer's named cases for that rule, as run | c |
| `cs4d-sights/rr-scratch/sweep-final.txt` | rust-reviewer's sweep for that rule (seed 1, 400,000 targets × 6 soldiers) | c |
| `cs4d-sights/rr-scratch/shortcheck/Cargo.toml.txt` | The scratch crate's manifest (`Cargo.toml`, renamed) | c |
| `cs4d-sights/rr-scratch/shortcheck/Cargo.lock.txt` | Its lock file (`Cargo.lock`, renamed) | c |
| `cs4d-sights/rr-scratch/shortcheck/src/main.rs.txt` | The scratch crate: the rule against the real cast and aim rule at main 08cd1ca8 (`main.rs`, renamed) | c |
| `cs4d-slopes/plan-delta-slopes.md` | Slopes' plan delta, revision 3 (his SLOPES-350 (b), relayed, taken in) | slopes; g (its C7 and C9: SLOPES-350 into DECISIONS, STATUS:33 and STATUS:76, in the next commit that writes DECISIONS) |
| `cs4d-slopes/advisor-plan-slopes.md` | The advisor agent's plan review of slopes' delta (revision 1): APPROVE on 9 conditions, written into revision 2 as C1 to C9 | slopes; g (C7, C9) |
| `cs4d-slopes/rust-reviewer-read-slopes.md` | rust-reviewer's read of slopes before its delta, with its scratch runs (`runs/`, `proto/`, `tables/`) | slopes |
| `cs4d-slopes/rust-reviewer-read-brief.md` | The brief for that read | record |
| `cs4d-slopes/src-advisor-c5-2.md` | The advisor agent's C5 second rulings, 28 November (in git: `advisor-c5-2.md`) | slopes |
| `cs4d-slopes/src-advisor-steps1to7.md` | The advisor agent's plan review of 4c-2's steps 1 to 7, 28 November (in git: `advisor-steps1to7.md`) | slopes |
| `cs4d-slopes/src-pm-wording-4c2.md` | PM-0004-20 and PM-0004-35, the old and the new wording side by side (in git: `pm-wording-4c2.md`) | slopes |
| `cs4d-slopes/build-a.txt` | The build log of run (a)'s scratch copy of the crates | record |
| `cs4d-slopes/runs/a/out.txt` | sim's tests in `ws` (the crates as they are), by `tools/run_ws.sh` | slopes |
| `cs4d-slopes/runs/a/b12.txt` | Group b12's trace in `ws`, from `tools/dump_check.py`'s dump (the large traces are left out, above) | slopes |
| `cs4d-slopes/runs/a/b20.txt` | The same for group b20 | slopes |
| `cs4d-slopes/runs/a/b21x.txt` | The same for group b21x | slopes |
| `cs4d-slopes/runs/b/out.txt` | sim's tests in `ws-b` (the slope rule's six sites and its tables) | slopes |
| `cs4d-slopes/runs/b/devtools.txt` | devtools' `recordings` test in `ws-b` (5 passed, 1 failed) | slopes |
| `cs4d-slopes/runs/b/walk_reaches.txt` | devtools' `walk_reaches` test in `ws-b` (2 passed) | slopes |
| `cs4d-slopes/runs/b/probe.txt` | The printing probe in `ws-b` (`tools/probe_head.py`): ramps with a box at the head | slopes |
| `cs4d-slopes/runs/b/probe-f.txt` | The same probe in `ws-f` (the seventh site) | slopes |
| `cs4d-slopes/runs/c/out.txt` | sim's tests in `ws-c` (the slope rule with a tangent of infinity) | slopes |
| `cs4d-slopes/runs/d/out.txt` | sim's tests in `ws-d` (the ridge) | slopes |
| `cs4d-slopes/runs/e/out.txt` | sim's tests in `ws-e` (the yard from rest) | slopes |
| `cs4d-slopes/runs/f/out.txt` | sim's tests in `ws-f` (`ws-b` and a seventh site) | slopes |
| `cs4d-slopes/runs/g/out.txt` | sim's tests in `ws-g` (`ws-f` and an eighth site) | slopes |
| `cs4d-slopes/runs/g/probe.txt` | The printing probe in `ws-g` | slopes |
| `cs4d-slopes/runs/r/out.txt` | sim's tests in `ws-r` (the eased tables from rest) | slopes |
| `cs4d-slopes/runs/numstat-ea189c7c.txt` | The numstat of the sights' freeze commit ea189c7c: the read's measure of a freeze's size | slopes |
| `cs4d-slopes/runs/ramp_grades.txt` | Every ramp in the movement tests with its grade in degrees (`tools/ramp_grades.py`) | slopes |
| `cs4d-slopes/tables/base/movement_eased.rs.txt` | The eased tables the prototype writes as it is; equal to today's `crates/sim/src/movement_eased.rs` | slopes |
| `cs4d-slopes/tables/slope-off/movement_eased.rs.txt` | The same with the slope switch off; equal to today's file too | slopes |
| `cs4d-slopes/tables/slope/movement_eased.rs.txt` | The tables with the slope limit on (`SLOPE_LIMIT=1`) | slopes |
| `cs4d-slopes/tables/slope.diff` | Today's `movement_eased.rs` against `tables/slope/` | slopes |
| `cs4d-slopes/tables/ridge/movement_eased.rs.txt` | The tables with the ridge switch (`RIDGE_FIX=1`) | slopes |
| `cs4d-slopes/tables/rest/movement_eased.rs.txt` | The tables with every run eased from rest (`EASE_REST`) | slopes |
| `cs4d-slopes/tables/both/movement_eased.rs.txt` | The tables with the slope limit and the ridge switch both on | slopes |
| `cs4d-slopes/tools/make_variants.py` | Makes the scratch copies of the crates for runs (c), (d) and (e) under `ws-<x>/crates` | slopes |
| `cs4d-slopes/tools/slope-body.patch` | The slope rule's six sites in `body.rs`, which make `ws-b` | slopes |
| `cs4d-slopes/tools/body-and-lib.prototype.patch` | `body.rs` and `lib.rs` against rust-reviewer's 4d prototype (in git: `handover/rr-4d/`) | slopes |
| `cs4d-slopes/tools/patch_f.py` | Makes `ws-f`: `ws-b` and a seventh site (a too-steep ramp makes no slope's head) | slopes |
| `cs4d-slopes/tools/patch_g.py` | Makes `ws-g`: `ws-f` and an eighth site (the sweep meets a too-steep ramp's low end and sides as a wall) | slopes |
| `cs4d-slopes/tools/probe_head.py` | Appends the printing probe to `ws-b`'s `movement_yard.rs` | slopes |
| `cs4d-slopes/tools/run_ws.sh` | Runs sim's tests in one `ws-<x>` into `runs/<x>/out.txt` | slopes |
| `cs4d-slopes/tools/dump_check.py` | Makes `movement_eased.rs`'s `check()` write each group's trace and print its differing lines instead of panicking | slopes |
| `cs4d-slopes/tools/proto_slope.py` | Gives the prototype the slope limit as a switch, `SLOPE_LIMIT` (tangent 1.0, 45 degrees) | slopes |
| `cs4d-slopes/tools/proto_rest.py` | Gives the prototype the switch `EASE_REST`: every run eases from rest | slopes |
| `cs4d-slopes/tools/run23.sh` | Runs the prototype's stage tags b5 and bg5 into a folder, with extra switches | slopes |
| `cs4d-slopes/tools/variant.sh` | One variant of the prototype's final form: its traces and the eased tables it writes | slopes |
| `cs4d-slopes/tools/eased-tables-scratch.py` | The eased-tables writer, as used on the scratch copies | slopes |
| `cs4d-slopes/tools/table_lines.py` | The line count of each digest table in a `movement_eased.rs`, and their sum | slopes |
| `cs4d-slopes/tools/ramp_grades.py` | Lists every ramp in the movement tests with its grade in degrees | slopes |
| `cs4d-slopes/tools/fix_read.py` | Corrected four line citations in rust-reviewer's read | record |
| `cs4d-slopes/tools/fix_read2.py` | Wrote the advisor agent's four fixes and five sharpenings into the read | record |
| `cs4d-slopes/tools/fix_read3.py` | Corrected one more citation in the read | record |
| `cs4d-slopes/proto/proto22.rs.txt` | rust-reviewer's prototype, round 8 (`proto22.rs`, renamed; in git: `rr22/proto22.rs.txt`) | slopes |
| `cs4d-slopes/proto/run22.sh` | Its run script as run on 29 November (in git: `rr22/run22.sh`) | slopes |
| `cs4d-slopes/proto/eased-tables-c5.py` | Writes the eased digest tables into `movement_eased.rs` from the prototype's traces (in git: `eased-tables-c5.py`) | slopes |
| `cs4d-slopes/proto/eased-digests-c5.py` | The eased runs' digests from the prototype's traces (in git: `eased-digests-c5.py`) | slopes |
| `cs4d-slopes/proto/drive-a/out-a5-b5.txt` | The prototype's drive (a) run, cited by the read at line 216 | slopes |
| `cs4d-slopes/proto/drive-a/out-a5-b5-ridge.txt` | The same run with the ridge switch | slopes |
| `l2-scan-gaps/advisor-look.md` | The advisor agent's final look at l2-scan-gaps (#95) at 0092e80d; its three Lows were a1's work | record |
| `l2-scan-gaps/rules-base.mts` | The rules of `sources.spec.ts` at that pull request's base | record |
| `l2-scan-gaps/rules-head.mts` | The same at its head | record |
| `l2-scan-gaps/c3-harness-fix.txt` | The harness check of the fix, case by case, base against head | record |
| `l2-scan-gaps/sa-combos-fix.txt` | The generated combinations' check of the fix (regressions 0) | record |
| `l2-scan-gaps/scratch-advisor/header-probe.mjs` | The advisor agent's probe: the head's header, form by form | record |
| `l2-scan-gaps/scratch-advisor/ops-probe.mjs` | The advisor agent's generated probe of one finding's class of forms | record |
| `l2-scan-gaps/scratch-advisor/as-type.mjs` | The advisor agent's probe: a destructuring from `x as T` and `x satisfies T` | record |
| `l2-scan-gaps/scratch-advisor/paren-key.mjs` | The advisor agent's probe: a member's key in parentheses | record |
| `l2-scan-gaps/scratch-advisor/rules-main.mts` | The rules at main, as those probes read them | record |
| `l2-scan-gaps/scratch-advisor/rules-head.mts` | The rules at that head, as those probes read them | record |
