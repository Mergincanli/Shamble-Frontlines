# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 568 lines, sha256 b73d96c7…48cc3).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99); worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-8b2.md` (the advisor agent's APPROVE of 4 Dec, its 6 conditions written in) and its
delta 1 of 6 Dec (`plan-8b2-delta-1.md`: what 8b-1c to 8b-1f built that respawn reads, the carry items, Q1 to Q5),
which the advisor agent has not looked at yet. Carry list: `.gate/notes/rules-match/carry-later.md`.

## Where things stand (6 Dec, about 14:25 UTC; last pushed: the commit that carries this card)
- The rules lane's docs PR (`claude/rules-docs`, worktree `.gate/rules-docs`) is READY at
  51c6a8ef72dcb4a986371d4650118f6ce5524cfb: CI gate, smoke and toolchain green on that SHA (toolchain done 14:08
  UTC). The advisor agent's look at that SHA: APPROVE, no tree change, two conditions (its note:
  `.gate/notes/rules-docs/advisor-ready-head.md`): (1) the READY line and the PR body carry its corrections (M1's
  corrected "Not verified" sentence, L1's merge basis and precedent, advisor.md in MERGE-ROUTE (b), every code
  glossed, L5's line); (2) the merge only on his go for that exact head, in the merging session's chat. The READY
  line went to his Advisor at 14:18 UTC with all of condition 1. His Advisor opens the PR and gets his go; this
  chat never opens or merges a pull request.
- 8b-2 not started: this card only.

## What is next (in order)
1. Once the docs PR is open: read its body by `gh api` REST for M1's corrected sentence; if it is missing, 8b-2's
   STATUS row carries it as one clause (condition 1's fallback; carry-later.md's last section).
2. The advisor agent's look at plan-8b2-delta-1.md, before any edit. Brief: it has no Write tool, so it writes its
   note by a shell heredoc to a literal full path under `.gate/notes/rules-match/`.
3. No `crates/` edit until his Advisor answers the base question (Q5; my pick: build now from bdfcd7a4 and take the
   docs PR's STATUS and REPO_MAP lines in by a merge of main once it lands; it touches `docs/` only).
4. Build 8b-2 by plan-8b2.md and delta 1: the first commit carries the carry items (delta 1 §2: tuning.rs's two doc
   warnings, economy.rs:109, income.rs:5-7, match_rules.rs's L1, L3, "relayed" and GD-D1's code half, the waiting
   count pinned at 4 with 55 steps, GD-D13's test of OVERCAP's bound); then respawn.rs and tests_respawn.rs, two
   tuning fields, one STATUS row and one REPO_MAP line. Estimate about 690 changed lines (delta 1 §3); stop at 1,035.
5. Then the leaver's slot (its plan takes EARNED-CHURN, GD-10, EA-2 and GD-D4 from carry-later.md).
For the lane's next docs touch (the look's Lows, no push now): L7, LOOP_V2 :60's "Repair pay:" lead-in; L4, STATUS
:17's byte figure; L6, LOOP_V2 :429's label. P1 (process): a Medium read as a High's class is relabelled by the
advisor agent in writing before the fix pass. Each in carry-later.md's last section.

## Open for him (in the READY line, each with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays.
- C12-SIZE: 48 players in three teams is 16 a team, above §3's 12v12v12 goal line. Pick: the goal line stays.
- TIER-SEEN: his answer of 5 December reached his Advisor, not this chat; ask him to paste it here (not blocking).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping, box = tech cache and deposit = uplink, C12's
  refining of maps per mode. 8b-1f's veto list as #99's summary gave it (LEADER-PICKS, PICK-IDLE, SPLIT-PICK-GAP,
  PICK-WAIT, SPLIT-ORDER, SPLIT-TIE, INCOME-TAIL).

## Defaults 8b-2 builds (his BOARD-LOOP point 3: my picks for his veto, never his decisions; plan-8b2.md)
No pick by the respawn: the next standing building. A team's terminal: its barracks while it stands, then the first
standing building after it in the map's order. A moved player comes back after the wait from the move, at his new
team's spawn. A pick holds until he changes it. BARRACKS-OPEN (a) needs no code.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past 1.5 times its estimate stops and says so here.
