# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 568 lines, sha256 b73d96c7…48cc3).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99); worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-8b2.md` (the advisor agent's APPROVE of 4 Dec, its 6 conditions written in).
Carry list: `.gate/notes/rules-match/carry-later.md` (its three sections "For 8b-2's first commit" and the items they name).

## Where things stand (6 Dec, about 13:15 UTC; last pushed: the commit that carries this card)
- 8b-2 not started: this card only. The rules lane's card moved here from `claude/rules-docs` before that pull
  request's READY commit (its plan's condition J), so the lane keeps a card.
- The rules lane's docs PR (`claude/rules-docs`, worktree `.gate/rules-docs`): built; its one review pass and its fix
  pass done (45563c0b; CI gate and smoke green; GD-D1's finder's look: CLOSED). Its close is next: the READY commit
  (its card out, the summary, "READY FOR THE ADVISOR"), the advisor agent's look naming that full SHA, the push, CI
  green, then the READY line asking his Advisor to get his go for that exact head (it merges only on his go).

## What is next (in order)
1. The docs PR's close, as above (notes: `.gate/notes/rules-docs/`; its card's last text is in 45563c0b).
2. 8b-2's plan delta, for the advisor agent's look before any edit: the carry list's code items by file:line re-read
   on bdfcd7a4 (delta 2's condition 7 of 6 Dec): tuning.rs:3 and :71 (two doc warnings); economy.rs:109; income.rs:5-6
   (INCOME-TAIL (b) as built); match_rules.rs:204-206 (L1), :216-219 (L3), :149 (GD-D1's code half: join order named
   by the proposal his answer replied to, facts only) and SQUAD-LEADER's "relayed" at :216 and mod.rs:74;
   tests_match.rs:4790-4798 (the waiting count pinned at 4, L4's 55 steps); a test of OVERCAP's bound (GD-D13); and
   what 8b-1c to 8b-1f built since 4 Dec that respawn reads (the match rules' events, moves, squads and the split).
3. Build 8b-2 by plan-8b2.md: the first commit carries those items; then respawn.rs and tests_respawn.rs, the two
   tuning fields, one STATUS row and one REPO_MAP line. Estimate about 600 changed lines; stop at 900.
4. Then the leaver's slot (its plan takes EARNED-CHURN, GD-10, EA-2 and GD-D4 from carry-later.md).
Base: 8b-2 builds from main bdfcd7a4 while the docs PR waits for his go; once that merges, main is merged in here
(STATUS's lines are the only overlap). The READY line says so, for his Advisor to stop it if it should wait.

## Open for him (in the docs PR's summary, each with my pick)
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
