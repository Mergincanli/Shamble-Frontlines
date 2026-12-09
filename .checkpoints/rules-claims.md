# Card: rules-claims (the 7 December step, part 1 of 3: the claims' clocks; then the split, then LOOP_V2 in place)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-claims` (stands in for `cs/rules-claims`), from main 4265005a (his message of 9 December), with
main 3169568d (#118, #116: no rules code, no LOOP_V2 line) taken in by the merge 21ee4552 on his Advisor's MAIN
MOVED line of 9 December. Draft pull request #120, opened by his Advisor, so CI follows each push. Worktree
`.gate/rules-match`. Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules), §10 (delta 2), §12
(delta 3, LOOP_V2 in place, on 4265005a), §13 (delta 3's look). DECISIONS numbers there are 4265005a's (+16 now).

## Where things stand (9 Dec, about 17:35 UTC)
- Plan delta 3: the advisor agent's APPROVE with nine conditions (plan §13). Its fixes are in the plan's draft; the
  draft LOOP_V2's sha256 b2f1a8ea26f5ecf15f6cfe8584bc2c83b6d6a8cf4a1a64cf49a9b8837f07d4c6 (part 3 builds it).
- His Advisor's stop lines (board, 9 Dec): part 1 900 changed lines, with the count posted at 85 percent (765);
  part 2 as 2a and 2b, 950 each; part 3, the records and LOOP_V2 alone and last, after 2b, 400. So parts 1 and 2
  hold no DECISIONS or LOOP_V2 line.
- Part 1's code: commit 695358b5 (`Claim`, `ClaimClock`, `SquadRecord::led_since`, the gate, the clocks, the two
  tuning fields and errors, the header's squad lines, mod.rs's one sentence) and the next commit (WINDOW marked as
  relayed in three places). Four tests rewritten to the new rules, and the scripted runs' claim check pins each clock
  to its holder's presence. Rules tests 161 of 161; clippy and fmt clean. Quote check: 84 quoted segments in the
  changed comment blocks, his three sentences of 7 December found word for word; the 4 not found are older
  non-quotes (a term, two readings, one elided test quote).
- Not in plan §3, for the pull request text: `MatchRules::squad` now takes the tuning (as `split_view` does), to hide
  a claim that lapses by the next step's start. No doc or plan names its signature.
- The header: part 1 rewrote HEIR-CLAIM's "a question for him" line (condition 3) and the claim lines; the picks
  lines (:212-:225 on 4265005a: PICK-IDLE, SPLIT-PICK-GAP, PICK-WAIT, LEADER-PICKS) are part 2's.

## Part 1 (plan §2a, §3, §4)
CLAIM-LIFE (b), HEIR-CLAIM (b), LEAVE-CLAIM (b), his answers of 7 December, with the defaults named for his veto:
CLAIM-LEAVE, CLAIM-ONE, CLAIM-GATE and LEAVE-CLAIM's reading B (A and C named). `MatchTuning` gains `claim_life`
(60 s placeholder) and `reconnect_window` (5 minutes, his WINDOW).

## What is next (in order)
1. `reached()`: counters for a claim lapsed after 60 s, a leave claim asked back, a leave claim lapsed at 5:00; see
   which the scripts reach before any script change (a change recounts the pinned numbers by the runs).
2. The tests of plan §4: both sides of each boundary in ticks, the holder acting inside the 60 s and his join sent
   again (a clock that restarts would pass with one activity), `Left` sent again mid-window (`left_at` holds), the
   leader kept active through each wait, the first ask the tick after a rejoin (AskBack sorts before Joined), the
   gate on both paths, CLAIM-LEAVE, CLAIM-ONE, the tuning's two errors and the placeholder's 60 s and 5 minutes.
3. Count the changed lines after each group (post at 765). Every check of 8b-2's READY; the STATUS line as small as
   can be (his item C). One review pass, opus at xhigh: rust-reviewer, game-designer, test-engineer, his paragraph A
   whole in each prompt as his word of 7 December; one fix pass (SMALL-FIX); READY.

## Open for him
- Decisions needed: none. For his veto, named in the pull request text: CLAIM-LEAVE, CLAIM-ONE, CLAIM-GATE, LEAVE-CLAIM
  reading B, and CLAIM-ONE's same-tick case (a leader and his active heir leave in one tick: the heir, leader for the
  rest of that tick's inputs, earns the newer claim and replaces the leader's, so after a squad-wide drop the right
  is the heir's), pinned by a test; part 3's NARROWED-STAYS, LAST-SENTENCE (a) and the (2c) readings.
- Lows, not carried (his item B), for the pull request text: the look's L1 (12.2's leave list missed :380), L2 (12.3's
  list missed ADR 0004 :502), L3 (the §11 pointers' reading label; :227's safe field).

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
