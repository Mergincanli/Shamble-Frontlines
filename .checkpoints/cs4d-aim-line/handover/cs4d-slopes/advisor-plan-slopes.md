# The advisor agent: plan review of slopes' delta, revision 1 (4d's third pull request, "slopes and the end of Walk")
_2026-12-05. Worktree head 3c8194e4, main 67a3669b. Against plan-4d.md revision 11 (94055a82), DECISIONS lines 24, 25,
26 and 132, rust-reviewer's read beside the delta and its scratch. Plans only: nothing was built or edited._

## Verdict: APPROVE, on 9 conditions (below), written into revision 2 before the re-check against the aim line's merged head
Why: the scope matches the approved plan and his words. Step 4 left as AIM-CLOSE-WHERE (b) says. The two items moved in
from the aim line are the ones AIM-FIT (b) moved. The seventh site fixes a real defect. Way 1 for eased is what
EASED-FOLLOWS and SIZE-84 point to. The sums and the quotes hold. There is no Critical or High finding. Three Mediums
are gaps in the plan's text: the exact symbols, the limit's range against `not_finite`, and the order of the end of
Walk. One Medium is about process (the read's git calls). SLOPES-350 goes to him through his Advisor, as planned.
Risk tier 1, needs-mustafa: a row under `content/source/` (SOURCE-GO), his DECISIONS entries, and a change he sees.
The three reviewers named at the close are the right ones; no security-auditor is needed.

## What I checked myself
- His words, word for word, against `docs/DECISIONS.md`: SLOPES-350 (:132), EASED-FOLLOWS (:26), SIZE-84's
  "Keep the headroom mode and movement_eased.rs." (:25). His 1 December block, item 6, "Its first rating means:
  Fable 5.2 builds." (`git show 94055a8:.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-12-01-builder-v7-start.md`).
  "You cut paperwork and never a test." (CLAUDE.md). The line from ruling 3 (`advisor-c5-2.md:230-231`, my own words,
  not his). All exact. Section 1's slope lines are a paraphrase and not in quote marks: correct.
- The sums: 760 hand-written. 760 x 3.3 + 507 to 551 = 3,015 to 3,059. (760 + 507 to 551) x 3.3 = 4,181 to 4,326.
  At 2.35: 2,293 to 2,337. Without EASED (a): 710 x 3.3 + 96 = 2,439, and 806 x 3.3 = 2,660. The plan's
  1,105 x 3.3 = 3,647 (its "350 over"). The 2.35 at `plan-delta-aim.md:76-77` (4,091 / 1,740). All hold.
- Eased's tables, reproduced with `git diff --no-index --numstat` against today's `movement_eased.rs`. The controls
  `tables/base` and `tables/slope-off` print nothing. `tables/slope` is 93 / 47; `tables/both` (with the ridge) is
  96 / 50. B21_EASED has 151 cases today, 291 with the limit and 159 from rest, printed 3 to a line.
- The prototype's sources: the scratch `proto22.rs` and `run22.sh` match b78254c1's blobs. `eased-tables-c5.py` and
  `eased-digests-c5.py` match ba3e7bdf^'s blobs (`git hash-object`), and b78254c1 is an ancestor of main.
- The pull share in f32 (a Node harness, `Math.fround`, the step's own two operations at `movement.rs:276-285`):
  4.9e-8 leaves 0.3 m unchanged and 5.1e-8 shrinks it (STATUS:73, reproduced). The least share that shrinks a pull
  runs from 2^-25 (a mantissa of 1) to 2^-24 (a mantissa just over 1); for 0.3 it is 4.97e-8. At 1e-6, none of
  274,000 normal pulls (2^-126 to 2^11) failed to shrink. A pull never reaches the subnormals: its length underflows
  to 0 first (about 2.6e-23), and 0 is under every end that `Rules::take` keeps.
- The sites and their lines: `body.rs` :297, :625, :791, :831, :847, :902 and `at_slope_head` :263-282 (the ramp test
  at :268); `collision.rs` :86-91, :300, :1362; `movement_yard.rs:82-90`; `fmath.rs` :123 (90 degrees, [1, 0]) and
  :141 (45 degrees, equal bits); `lib.rs:25`; `REPO_MAP.md:52`; 1,551 lines in eased; `camera.rs` :10-12, :46-48,
  :729-730; `advisor-close.md:22`; STATUS :21, :68, :73, :76; the 4c-2 card's line 59 at 94055a8 and its list of tests
  with no plant at 0f8ec67f (in main's history).
- The test scene: 23 shapes. Its ramps are 43.67, 43.67, 41.82, 41.82, 14.04 and 26.57 degrees, all under 45. The
  piece, 1.5 over 1.0, is 56.31 degrees.
- How the measured stop comes about. `is_wall` reads `height_near` at his centre, so outside the foot the nearest
  point is the low edge at height 0. `first_contact` (`body.rs:448`) and `wall_pass` (`:726`) therefore pass the foot
  until his centre crosses it. `set_back_on` with a lift of 0 then puts his centre back on the edge. The sides are
  stopped at his circle, since their height there is above his feet. The read's probe agrees: `runs/b/probe.txt`
  against `probe-f.txt`.
- `Rules::not_finite` (`rules.rs:315-340`) names every field of `Rules` and refuses any one that is not finite.
- The worktree is clean (`git status`), and the notes folder is gitignored.
- Not checked: I ran no cargo test or prototype. The read's sim and recordings runs, the seventh site's probe, the
  ridge's 4.447 and the from-rest 411 rest on its outputs, which I read but did not re-run.

## Rulings on P1 to P7
- **P1, APPROVE.** Point 10 now covers only the yard's three tests (`movement_yard.rs` :764, :1241, :1614), and eased's
  three follow way 1. That is more coverage than my ruling of 30 November: eased then pins the too-steep cases under the
  real limit. Each of the three yard tests says in its doc why it runs with no limit. How those rules are built:
  condition 2.
- **P2, APPROVE, on condition 4.** Carrying the patch in eased's header is no notes folder. It is the only way the new
  tables can be made again from main's history and the file.
- **P3, APPROVE.** The seventh site goes into s1. Its probe becomes a test of the 0.2 m and 0.3 m runs at all three
  speeds, ending at the box's face (x 59.6). The end of Walk plants its removal.
- **P4, ruled: build your pick if a bounded read holds it, else the measured stop (condition 5).** Both readings fit the
  approved point 8's "stopped at its foot". The measured stop is the centre-based standing that every ramp and roof
  already uses. Your pick, his circle at the foot, keeps his body out of the face, as a wall does. But it is a rule
  nobody has measured, and its push-out after the slide can go wrong: `set_back_on` moves his centre, not his circle,
  and pushing him out of the ramp's footprint could send him back toward the platform. Under BOARD-LOOP (his point 3) a
  feel choice is built as the recommended default and listed for his veto. So it is no question to him, and s0 records
  no P4 answer. His Brave check, or whatever stands in for it then, sees it either way.
- **P5, APPROVE: 0.000001, and `rules.rs:228` left as it is.** The content refuses small shares at load. The rules keep
  their own refusal of a share that narrows to 0, so `NarrowedToZero("pull_share")` stays reachable from tables built in
  Rust, and its tests at :591-593 still bite. Fix the wording (Low): a share under 2^-25 (2.98e-8) never shrinks any
  pull, and one over 2^-24 (5.96e-8) shrinks every normal pull; between the two it depends on the pull (0.3 m: 4.97e-8).
  Tests: 1e-6 is accepted and the next double below it refused, and a pull of mantissa 1 + 2^-23 shrinks at 1e-6.
- **P6, APPROVE.** Apply 3.3 to the hand-written designed lines and count the generated tables as measured. The 3.3
  corrects estimates made by hand, and the tables are made by script and counted exactly by `count-4c.mjs` (added lines
  under `crates/` and `packages/`, data under `vectors/` and the recordings' frozen files left out). The stop line
  binds on the real count at each green boundary, not on either projection. Both projections go to him, as section 3
  does. Name the count's base (condition 8).
- **P7, APPROVE recommending (b): move EASED (a) behind Shoot's first half.** It is the item that grew, from 0 / 90 to
  about 460 to 505 lines. My own ruling 3 judged what it adds small, no existing test is cut, and slopes keeps every pin
  it has today. If he takes (b), the end of Walk's verifier runs without EASED (a). That changes my placement of
  2 December ("before the end of Walk's verifier", STATUS:76), and I accept the change on ruling 3's own grounds.
  The form, should he keep it here: condition 7.

## Conditions (to write into revision 2; the re-check before s0 confirms them, no new review round)
1. **Exact symbols (Medium).** List every symbol added, and say that none is removed. That covers: `Solid`'s two fields
   (names, i32 millimetres); `too_steep` (its signature and home); the tangent field in `Rules` (its name, and its
   place in `take`, in `not_finite`'s destructure and list, and in the named-field lists at `rules.rs` :303, :320, :330,
   :389, :426); `slope_limit_deg` (its range at both ends, its unit, its schema text, its his-word row); any new
   `RulesError` variant; the test-only constructor for no limit; the counter's field and every place it is incremented
   (and whether `cast_ray` counts, which touches the cast the aim line mirrors: re-check at s0); the ridge's per-ramp
   flag; and P4's form. Why: CLAUDE.md step 2, and at the end of Walk the verifier FAILs any symbol the plan did not
   name (`verifier.md`, step 2). A verifier FAIL counts as High.
2. **The limit's range and "no limit" (Medium).** A tangent of +infinity (90 degrees, `fmath.rs:123`) is refused by
   `not_finite` (`rules.rs:315-340`) if the tangent joins its list, and the delta names neither the range nor how
   point 10's rules get past `take`. My preference: every rule in play stays finite. That means 90 lies outside the
   content's range, the tangent joins `not_finite`, and the three yard tests get no limit from a `#[cfg(test)]`
   constructor beside `with_headroom_feet` (`rules.rs:342-345`). Test both ends of the range from both sides.
3. **The order of the end of Walk (Medium).** Use the approved plan's order (revision 11, lines 298-300): the review
   pass and its one fix pass, then the plant run and the verifier once on that head, then the close. Any test the fix
   pass changes gets its plant in the same run. In section 5, s6 moves after section 10's review. Otherwise the
   verifier must run twice (`verifier.md`: "and again after fixes"), or its evidence stands on a head that is not
   final.
4. **Eased's header (P2).** Name the commits by id: b78254c1 for `proto22.rs.txt` and `run22.sh`, and a commit that
   holds `eased-tables-c5.py` and `eased-digests-c5.py` (ba3e7bdf^ does). Replace today's sentence "`git log --
   .checkpoints/cs4c-soldier/rr22/proto22.rs.txt` names the commit": on main it prints nothing (measured, 0 lines), and
   only `--full-history` finds it. Carry the whole patch as run: the seven sites, P4's form as built, and the
   `SLOPE_LIMIT` switch (`RIDGE_FIX` is already a switch in proto22). Carry the run's switches too: run22.sh's `b5` and
   `bg5`, with `SLOPE_LIMIT=1` and `RIDGE_FIX=1`.
5. **P4's read, before s1 and before the prototype's new run.** Build his circle at the foot only if a short read
   (rust-reviewer, in scratch) shows all of these:
   - every point-8 behaviour holds;
   - the slow step-off ends standing at the foot, with no push back toward the platform;
   - the walk-off at full speed lands beyond the foot;
   - at rest at the foot there is no jitter over at least 60 ticks;
   - approaches from straight on, at a slant and at the corners;
   - the seventh site's probe unchanged;
   - the three recordings at their hashes;
   - about 30 designed lines or fewer, with the prototype's own form of it.
   Otherwise build the measured stop. The result comes to me with the re-check before s0. Whichever form is built is a
   default in the summary, and step 1 of his Brave list says which. The prototype's new run carries the form as built.
6. **The pull share (P5).** The wording and the two tests as ruled above.
7. **SLOPES-350's two branches.** Under (b): STATUS:76's line on EASED (a) gives its new home (behind Shoot's first
   half, beside BUILT-LAST's small change-set), the form ruled here, and its size as measured. Under (a) or (c): build
   form (ii), the prototype's from-rest tables beside today's full-speed pins, from the run with the limit and the ridge
   on. Measure those tables before s5 and project again at s4's boundary. Replacing the full-speed pins, or using form
   (i), is not allowed: the first deletes pins that exist, and the second is unsized and moves the yard numbers that
   condition 1 of ruling 3 keeps on the prototype's drive.
8. **The Lows, written in (no push and no review of their own):**
   - label "455" an estimate, with its method (B21's 132 more cases at 3 to a line), or measure it;
   - drop Brave step 7, which is something he has checked (his 1 December item 12, "only what is new"); the recordings'
     hashes prove it;
   - add his DECISIONS entries to section 10's reasons for his go ("a decision of mine set or changed");
   - name the count's base, main at the aim line's merge by `count-4c.mjs`'s method, which counts the generated types
     as well (they are missing from section 3's table);
   - name the runner for the browser plants: run locally, or, if CI must run them, on a throwaway branch that is never
     merged, since "none is committed" cannot hold otherwise;
   - say that the rounding to millimetres is a new caller of `C::round` (`packages/client/scripts/maths-allowed.mjs:40-41`,
     whose "why" lists its callers): add that caller in one line, or say the text goes stale by one caller;
   - list s2's yard pins after `movement_yard.rs:592` that the read did not reach (`:600-601` on), each from the same
     drive-a run.
9. **SLOPES-350's entry** quotes only his own words from a saved message. An answer relayed by his Advisor is marked as
   relayed and is never quoted as his.

## Findings (CLAUDE.md's scale)
- Medium: the symbols are not named (condition 1).
- Medium: the range and the no-limit tangent against `not_finite` (condition 2).
- Medium: the end of Walk is put before the review pass (condition 3).
- Medium, process: rust-reviewer's read put `cd`, `sed` and `grep` in front of git (its last section), against his
  interim rule "git and gh always start their own command, with no other program in front of them." The calls were
  read-only, the worktree is clean, and they got past no refusal or ask of the guard. Nothing needs redoing. The next
  brief to any agent repeats the rule in its first lines.
- Low: the 2^-24 wording (P5); "455" unlabelled; Brave step 7; section 10's reasons; the count's base; the browser
  plants' runner; `C::round`'s "why"; s2's unreached pins (condition 8).
- Low, process, my own: one read-only call ran `git hash-object` and `git rev-parse` inside `$( )` in a shell loop.
  Nothing else stood in front of git; I mention it for completeness. One `sed -i` on this note was refused by the guard
  and the note was written again whole.
- Ratings: s0 and s7 second, s1 to s6 first. That agrees with his rule: item a (a fix in the movement is first-rated),
  item e (in doubt, Fable: s5 and s6) and MODEL-FLAG. No second-rated commit sits between first-rated ones. It takes
  two model switches, after s0 and before s7, both his.
- For information, no condition: BOARD-LOOP's point 4 (renders and art-director's review in place of his Brave check)
  and CLAUDE.md's lines on his go both stand today, as the BOARD-LOOP entry says. Section 10 follows CLAUDE.md, and
  SOURCE-GO asks for his go anyway. If at slopes' close his Advisor merges under point 4, the renders and art-director's
  review come with it.

## Decisions needed
- **SLOPES-350** (his own question, put through his Advisor as BOARD-LOOP asks).
  - The question: the slopes pull request, with all three items carried in from the soldier, comes to about 3,040
    counted lines against his limit of 3,300 if the generated test tables count as they are, or about 4,250 if they
    are scaled like the hand-written lines.
  - Why it matters: going past the limit stops the build mid-way.
  - Options: (a) keep 3,300 and build all three, stopping to ask at 3,300; (b) move the re-measure from rest
    (EASED (a)) behind the first half of Shoot, which brings slopes to about 2,440 to 2,660; (c) raise the limit.
  - Recommendation: (b). It is the item that grew most, its value was judged small, and no existing test is lost.

## For Mustafa
Nothing now: SLOPES-350 goes to his Advisor. His Brave check and his go come at slopes' close.
