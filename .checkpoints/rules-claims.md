# Card: rules-claims (the 7 December step, part 1 of 3: the claims' clocks; then the split, then LOOP_V2 in place)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-claims` (stands in for `cs/rules-claims`), from main 4265005a (his message of 9 December), with
main 3169568d taken in by the merge 21ee4552 and main 3da1ecac by the merge e9abf3e2. Draft pull request #120, opened
by his Advisor, so CI follows each push. Worktree `.gate/rules-match`. Plan: `.gate/notes/rules-match/plan-7dec.md`
§§1-9 (delta 1, the rules), §10 (delta 2), §12 (delta 3, LOOP_V2 in place, on 4265005a), §13 (delta 3's look:
APPROVE, nine conditions), §14 (part 1's fix-pass delta).

## Where things stand (10 Dec, about 06:45 UTC)
- Last pushed: e9abf3e2 (main 3da1ecac taken in, no conflict; CI's gate, smoke and toolchain green on it). This
  commit: the fix pass's two test fixes, T1 and T2, and this card.
- The review pass on e9abf3e2, opus at xhigh, his paragraph A of 7 December whole in each prompt: rust-reviewer
  REVISE (R1, R2 Medium), game-designer REVISE (G1 High, G2 Medium, G3 Low), test-engineer REVISE (T1 Medium, T2 Low).
  No Critical, no security finding. Each fix takes at most 15 lines, so the one fix pass takes them all (SMALL-FIX).
- T1 (= R2): the runs' `replaced` counts a claim only when no leader change of its step names the old holder: 79 in
  the 20-minute run, 137 in the 35-minute run. T2: the held squad's record is asserted None after each lapse step
  too; `<=` for `<` in `stands`'s Back and Away arms now fails the 35-minute run at ticks 39601 and 48602 (reverted).
- Checks on this commit: fmt clean; clippy -D warnings clean on sim with its tests; sim's release tests all pass (299
  in the library); the gate PASS (smoke left to CI; its packages reinstalled by npm ci after the worker restart).
- Open: the advisor agent's verdict on §14 (resumed after the usage limit), chiefly G2: (b), a leader who leaves in
  the step he took the role earns no claim, so the leader's claim stands in either id order (one code line, the game
  designer's pick), or (a), keep the code and write the id dependence down.
- 9db8fdc1's proof stands: 71 match tests (67 on main), five mutants of the clocks and the gate each fail a new test,
  the pinned numbers unchanged. Size against main 3da1ecac: 728 changed lines in `crates/`, 5 in STATUS (post line
  765, stop line 900).

## What is next (in order)
1. The verdict, then the edits it approves: G2 in `leave_squad`; G1's wording at mod.rs :65-:68, match_rules.rs
   :818-:819, tuning.rs :286-:287 and the test docs :2226-:2227, :2650-:2652, :2693-:2698, :2952; G3's one CLAIM-GATE
   definition in the header :173-:174, STATUS :18 and the test doc; the same-step tests.
2. The full checks and the quote check again; the size, on the board once past 765; one commit, push, CI.
3. The game designer's one look at G1's fix; the advisor agent's look at the final head; the READY commit with this
   card out of the tree; the READY line with the full head.
4. Then part 2a (the sharing and the coin), 2b (open slots, SideFull, PICK-WAIT), then part 3 (the records and
   LOOP_V2, alone and last; the game designer's LOOP_V2 lines for it: :183 with his three answers whole under it,
   :201's "HEIR-CLAIM, a question for him" out, :188 with SQUAD-PLACE (a) under it).

## For the pull request text
- Not in plan §3: `MatchRules::squad` now takes the tuning (as `split_view` does), to hide a claim that lapses by the
  next step's start. No doc or plan names its signature.
- For his veto, the defaults named: CLAIM-LEAVE, CLAIM-ONE with its same-step case (as the verdict settles it),
  CLAIM-GATE, LEAVE-CLAIM's reading B (A and C named); CLAIM-ONE's alternatives, a claim per player and the game
  designer's new option, a claim per player where the first ask taken ends the others. Part 3's: NARROWED-STAYS,
  LAST-SENTENCE (a), the (2c) readings.
- The 35-minute run's held squad: scripted after 21:00, so no pinned number moved. STATUS's 8b-2 row: merged as #108.
- Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed ADR 0004 :502), L3 (the
  §11 pointers' reading label; :227's safe field). The review pass's: the zero-only checks of the two numbers,
  `SquadView::claim`'s doc :885-:886, the doc warning at aim.rs :174 (not this diff); STATUS :18's missing
  alternatives, "relayed" on the 7 December answers, the header on a leave ending an idle claim; `squads_hold`'s doc
  :4507, its one-way view check, no unit test of an away holder whose running 60 s lapses while away.

## Open for him
- Decisions needed: none.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
