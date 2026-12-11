# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-11 14:51 UTC: the one review pass is done and the one fix pass is the commit that holds this card; main 97cd2681 comes in by merge next, then the close._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 900750cf, lane 3's E4, is
in it by the merge commit 5b84bde0). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: f1041f3f14ce1d5460610efb7ad7708cb183c6d3 (his words into DECISIONS; CI gate, smoke and toolchain green on it).
## State
- **Steps 1 to 7** (the plan: `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git, with the advisor
  agent's 14 conditions): c9e92f57 the weapon kind; 4303cdde the SMG's file; 29fec40d one gun a match; b8cd1250 the
  simulation's weapon; 1294fbf3 the wire (`PROTOCOL_VERSION` 2); 1bc7351a the page; 0b5ed438 the `shoot` recording
  and his gun in the hostile runs; e7c3573a step 7's docs lines; f1041f3f his words into DECISIONS by script
  (MAIN-LINE, GUN-ORDER, GUN-WORK). Mains in by merge: f74a24ec (the docs diet), 5b84bde0 (E4).
- **The one review pass, on f1041f3f** (on Opus at extra high effort as passed; the agents could not read their
  effort from inside): rust-reviewer APPROVE (RR-2 Medium: the allocation test had no gun; RR-1 Low: two comments
  said a click in the wait is always kept); netcode-architect REVISE (NA-T1 High: the fire button's press bound of 2
  decides his 3B-PACER-255 and lane 1's line said 255; NA-T2 Medium: two presses that the room runs in one tick,
  its catch-up, fired once); engine-architect APPROVE (seven Lows; E3, security wording: the S2 line's "only").
- **The one fix pass (this commit).** NA-T2: the fold counts the commands that moved the fire counter
  (`Fire.again`); a second press on a shot nothing was owed for is a click a tick into the new gap, kept by the
  keep's rule; on any other shot it goes with that shot. Tests: the room runs the same pair on time and caught up
  (at rest 2 and 2 shots; across the wait's end 1 and 1; sprinting into it 1 and 1); the step on three guns and on
  every state; two presses every tick fire at a hold's rate. Not an equivalence: a gun with no wait after a sprint
  would fire 2 on time and 1 caught up (no gun of the game has none). RR-2: the allocation test has the test
  bundle's gun (0 allocations over 18,000 ticks). RR-1: both comments; a test of the short sprint. NA-T1: lane 1's
  pacer line (2 for fire, a default for his veto, his to set). E3: the S2 line and the source test's comment.
- **Evidence:** release tests of the seven crates 606 passed, 0 failed; fmt; clippy; the recordings' check; the
  gate; the map's check. Two planted breaks went red (the at-rest condition dropped; no keep at all). Hostile runs:
  438,946 shots in 1,600,246 ticks (simulation), 538,332 in 2,199,567 (room).
- **The count: 4,732 of 6,600 (71.7 %)** from main 900750cf; data and generated lines left out: 8,938. After the
  main-in it is counted from main 97cd2681. Posted at 5,610; asked at 6,600.
- **His word of 11 December** (in this chat; saved by script in the notes' `his-words/`): Opus 5.5 at max for the
  trigger's close, its three review agents on Opus; a lean close (a short summary with the defaults for his veto; the
  card out; the READY head in one line to him); stop at READY: a fresh chat cuts the shot from main after the merge.
- **Before its READY** (conditions 5, 6 and 10): the Brave list holds only what the preview link shows; the
  readout's gun row is evidence, a before-and-after pair from a development build in the summary; row e is split
  (the byte here, the darker line in the shot); the class (it changes `content/source/`: his typed go for its exact
  head); `play-copy.test.ts:82`'s one line named for the editor's lane; the card out of the tree.
## Next, in order
1. Main 97cd2681 in by merge (it changes only `loop_rules` and `docs/status/rules.md`). 2. NA-T1's one look by
   netcode-architect, on that fix only. 3. The summary into this card. 4. The card out: the final head. 5. CI green
   and the advisor agent's look at the final head; READY. 6. Then stop: a fresh chat cuts the shot from main after
   #123's merge.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head. Defaults for his veto, for the summary: fire is
the left mouse button with no key; holding fire stops the sprint; the key diagram's eighth box is "LMB"; the gun
fires in the air as on the ground; firing does not slow a walk; the block's `ready` byte is 1 between two shots;
fire's press pacer holds 2 (3B-PACER-255, his; every other button 255).
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
