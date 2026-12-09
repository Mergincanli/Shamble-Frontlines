# Card: rules-claims (the 7 December step, part 1 of 3: the claims' clocks; then the split, then LOOP_V2 in place)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-claims` (stands in for `cs/rules-claims`), from main 4265005a (his message of 9 December: "Start
your next step from that main"); worktree `.gate/rules-match`. Main is now 76daf40a (#118: CI's browser-test stop and
job limit, with CHROME-ROOM's record; no rules code or LOOP_V2 line), not taken in: that waits for a MAIN MOVED line.
Plan: `.gate/notes/rules-match/plan-7dec.md`: §§1-9 (delta 1, the rules), §10 (delta 2, his message of 7 December),
§12 (delta 3, LOOP_V2 in place, on 4265005a), §13 (delta 3's look). Its numbers for DECISIONS are 4265005a's.

## Where things stand (9 Dec, 16:25 UTC)
- The advisor agent's look at delta 3: APPROVE, nine conditions (plan §13; whole in the scratchpad's
  `advisor-delta3-handback.md`). The size by parts went to his Advisor at 16:05 UTC: part 1 about 650 changed lines;
  part 2 about 1,300 to 1,450 (2a and 2b at a 900 stop line); part 3 about 270 to 285; his Advisor sets the stop line.
- Its fixes, done in the plan's draft (condition 1): H1, the header's in-place sentence of his and NARROWED-STAYS
  named; M1, TIER-SEEN's "until the match ends"; M2, equal shares first in (2c)'s readings; M3, the 27 November
  station line; with the docs step's L6 applied as WALK-RICH's text moves. The draft LOOP_V2: sha256
  b2f1a8ea26f5ecf15f6cfe8584bc2c83b6d6a8cf4a1a64cf49a9b8837f07d4c6, 429 to 398 lines, 131 changed (the fold-in 110,
  his 5 and 7 December answers 21); quote check 0 missing; unquoted check :397-:398 only; keep check 348 kept and 81
  with an operation; by script 17 moves, 8 new lines and 19 outs, by Edit 15 edits, 2 new lines and 30 outs.
- M4 and M5 in the plan (condition 2): 12.7's three overlaps settled; the docs and view step plans carry a delta of
  9 December; 12.0 names LOOP_V2 :233-:234 and :240 as lane 1's.

## Part 1, this branch (plan §2a, §3, §4)
CLAIM-LIFE (b), HEIR-CLAIM (b) and LEAVE-CLAIM (b), his answers of 7 December, with the defaults named for his veto:
CLAIM-LEAVE (a holder who leaves keeps his claim under the leaver's rule), CLAIM-ONE (one claim per squad, the newer
earned one replaces), CLAIM-GATE ("was active" gates the leaver's claim too) and reading B of LEAVE-CLAIM (the window
bounds his return, the 60 s his ask; A and C named). `MatchTuning` gains `claim_life` (60 s placeholder) and
`reconnect_window` (5 minutes, his WINDOW). The header's "a question for him" lines (:158, :218-:224) are rewritten
(condition 3). Estimate about 650 changed lines (code about 200, tests about 450); stop at 975 (1.5 times).

## What is next (in order)
1. Code: match_rules.rs (`Claim`, `ClaimClock`, `SquadRecord::led_since`, the leave, ask-back, AFK, leader, activity
   and join paths, the squad view), tuning.rs (the two fields, `ZeroClaimLife`, `ZeroReconnect`), mod.rs :70-77 only
   where part 1 reaches.
2. Tests (plan §4, the claims' part): both sides of each boundary in ticks; CLAIM-LEAVE; CLAIM-ONE; the gate; the
   placeholder's 60 s and 5 minutes; the scripted runs' claim invariant; `reached()` reaches every new path.
3. Every check of 8b-2's READY; the STATUS line as small as can be (his item C: no pruning before the status rewrite).
4. One review pass, opus at xhigh: rust-reviewer, game-designer, test-engineer, his paragraph A whole in each prompt
   as his word of 7 December; one fix pass (SMALL-FIX); READY. Then part 2 (2a, 2b by the stop line), then part 3.

## Open for him
- Decisions needed: none. For his veto, named in the pull request text: CLAIM-LEAVE, CLAIM-ONE, CLAIM-GATE, LEAVE-CLAIM
  reading B; part 3's NARROWED-STAYS, LAST-SENTENCE (a) and the (2c) readings.
- Lows, not carried (his item B), for the pull request text: the look's L1 (12.2's leave list missed :380), L2 (12.3's
  list missed ADR 0004 :502), L3 (the §11 pointers' reading label; :227's safe field), the last two on game-designer's
  list for part 3.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past 1.5 times its estimate stops and says so here.
