# Card: rules-claims (the 7 December step, part 1 of 3: the claims' clocks; then the split, then LOOP_V2 in place)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 771 lines, sha256 7770d3a7…351320).
Branch `claude/rules-claims` (stands in for `cs/rules-claims`), from main 4265005a (his message of 9 December), with
main 3169568d taken in by the merge 21ee4552. Draft pull request #120, opened by his Advisor, so CI follows each
push. Worktree `.gate/rules-match`. Plan: `.gate/notes/rules-match/plan-7dec.md` §§1-9 (delta 1, the rules), §10
(delta 2), §12 (delta 3, LOOP_V2 in place, on 4265005a), §13 (delta 3's look: APPROVE, nine conditions).

## Where things stand (9 Dec, about 21:15 UTC)
- Last pushed: 1e5260b4 (the code of 695358b5, and WINDOW marked as relayed). This commit: the tests, the STATUS row
  and this card. Main is 3da1ecac now (#115, lane 1; no rules file), to take in by a merge after this commit.
- The code: `Claim`, `ClaimClock` (Idle, Away, Back), `SquadRecord::led_since`, the gate, the clocks, CLAIM-LEAVE,
  `MatchTuning::claim_life` (60 s placeholder) and `reconnect_window` (5 minutes, his WINDOW) with `ZeroClaimLife` and
  `ZeroReconnect`, the header's squad lines, mod.rs's one sentence.
- The tests: four new, each quoting his answer (CLAIM-LIFE (b); LEAVE-CLAIM (b); HEIR-CLAIM (b) with CLAIM-GATE on both
  paths and CLAIM-ONE's same-step case; CLAIM-LEAVE); four rewritten in the code commit; the tuning test's two errors
  and its placeholder's 60 s and 5 minutes. The scripted runs count the claims each step (`Claims`): `reached()` asserts
  a claim earned at a leave and asked back, one replaced, one kept by an idle holder who left, and AFK losses that
  earned none. The 35-minute run holds one squad from 21:00 (`HELD_AT`, its inputs scripted) till a 60 s claim and a
  5-minute claim lapse in it, and asserts both. The pinned numbers are unchanged (the split's 3, 2, [3, 2, 0] and
  [7, 5, 0]; waiting 4; spawned 12 and 4; back 1,356 and 2,475).
- Proof: the match tests 71 of 71 (67 on main); the workspace's and the release tests all pass; the two vector checks
  and the two wasm32 builds pass; five mutants of the clocks and the gate each fail a new test (reverted: the rules
  files equal 1e5260b4's); clippy -D warnings and fmt clean; cargo doc's two warnings are outside this change (content
  :40, aim.rs :176); the gate PASS (smoke left to CI); repo map OK. Quote check: 87 quoted segments in the changed
  comments, his three sentences of 7 December word for word; the 4 not found are the older non-quotes of 695358b5.
- Size against main 3169568d: 719 changed lines in `crates/`, 5 in STATUS (post line 765, stop line 900).
- REPO_MAP unchanged (no new file; the loop_rules row stays true). STATUS: the #120 row, and 8b-2's row's first and
  last cells (merged as #108); nothing pruned (his item C).

## What is next (in order)
1. The merge of main 3da1ecac (it adds one STATUS row at :22, apart from this branch's lines), the quick checks, push.
2. One review pass on the final diff, opus at xhigh: rust-reviewer, game-designer, test-engineer, his paragraph A whole
   in each prompt as his word of 7 December; one fix pass (SMALL-FIX); CI green on the exact head; the advisor agent's
   look; the READY line with the full head; this card out of the tree in the READY commit.
3. Then part 2a (the sharing and the coin), 2b (open slots, SideFull, PICK-WAIT), then part 3 (the records and
   LOOP_V2, alone and last).

## For the pull request text
- Not in plan §3: `MatchRules::squad` now takes the tuning (as `split_view` does), to hide a claim that lapses by the
  next step's start. No doc or plan names its signature.
- For his veto, the defaults named: CLAIM-LEAVE, CLAIM-ONE with its same-step case (a leader and his active heir leave
  in one step: the heir, leader for the rest of that step's inputs, earns the newer claim and replaces the leader's, so
  after a squad-wide drop the right is the heir's), CLAIM-GATE, LEAVE-CLAIM's reading B (A and C named). Part 3's:
  NARROWED-STAYS, LAST-SENTENCE (a), the (2c) readings.
- The 35-minute run's held squad: scripted after 21:00, so no pinned number moved.
- Lows, not carried (his item B): L1 (12.2's leave list missed :380), L2 (12.3's list missed ADR 0004 :502), L3 (the
  §11 pointers' reading label; :227's safe field).

## Open for him
- Decisions needed: none.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
