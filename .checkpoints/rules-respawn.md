# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 568 lines, sha256 b73d96c7…48cc3).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99), main e5d8d321 (#100) taken
in by a merge (the commit before this card's); worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-8b2.md`, every condition written in: the advisor agent's APPROVE of 4 Dec (6
conditions), of delta 1 on 6 Dec (`plan-8b2-delta-1.md`; `advisor-delta-8b2-1.md`, conditions 1 to 14) and of delta 2
on 6 Dec (`plan-8b2-delta-2.md`; `advisor-delta-8b2-2.md`: SIZE-SPLIT (a), one change-set; conditions 15 to 22).
Carry list: `.gate/notes/rules-match/carry-later.md`.

## Where things stand (6 Dec, about 17:05 UTC; last pushed: the commit that carries this card)
- The base question is answered: build now, from main e5d8d321. Main is taken in (the merge before this card).
- Size (delta 2 §4, condition 1): about 2,420 changed lines; the stop at 3,630 (1.5 times).
- The carry commit (delta 1 §2, items 1 to 9) is written, not yet checked or committed: items 1 to 8 (comments and
  the waiting count's `assert_eq!` on 4), item 9's test with its two-team setup `TWO_TEAMS` in tests_rules.rs.
- The rules lane's docs PR (`claude/rules-docs`, worktree `.gate/rules-docs`) is READY again at
  830ee54731a8af29d7813516b01a7c109ae95e97 (main e5d8d321 taken in by a second merge). The advisor agent's look at
  it: APPROVE, no tree change (`.gate/notes/rules-docs/advisor-merge-e5d8.md`), two conditions: (1) the READY line
  only after toolchain is green on it, carrying its corrections (a) to (d) by name; (2) the merge only on his go for
  that exact head. CI on it: gate and smoke green, toolchain running. His Advisor opens the PR and gets his go; this
  chat never opens or merges a pull request.

## What is next (in order)
1. The carry commit's checks: the tests in release and the workspace's, `cargo doc -p sim` free of its two warnings,
   clippy, fmt, the gate. Item 8: a waiting count other than 4 in either run goes here and to the advisor agent,
   never re-pinned silently (condition 8). The commit names each item's source; then the push.
2. The docs PR's READY line again, once toolchain is green on 830ee547, with its corrections (a) to (d).
3. Condition 21's recount of the script before respawn.rs's first edit (past 3,000 goes back to the advisor agent).
4. respawn.rs and tests_respawn.rs by plan-8b2.md and conditions 1 to 22 (eight input kinds, `Left` dropped by
   condition 15 (i)); tuning.rs's `RespawnTuning`; mod.rs's lines; one STATUS row and one REPO_MAP line.
5. Once the docs PR is open: read its body by `gh api` REST for M1's corrected sentence; if it is missing, 8b-2's
   STATUS row carries it as one clause (condition 14).
6. The review pass (rust-reviewer; game-designer, items 7 and 9 by name; netcode-architect, with the engine side);
   READY after the docs PR merges (condition 14), unless his Advisor rules otherwise.
7. Then the leaver's slot (its plan takes EARNED-CHURN, GD-10, EA-2 and GD-D4 from carry-later.md).
For the lane's next docs touch (Lows, no push now): L7, LOOP_V2 :60's "Repair pay:" lead-in; L4, STATUS :17's byte
figure; L6, LOOP_V2 :429's label; L8, "lane 3's row" names one row only while lane 3 holds one in flight. P1
(process): a Medium read as a High's class is relabelled by the advisor agent in writing before the fix pass.

## Open for him (in the READY line, each with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays, as the
  rule files say (his Advisor merged #92 and #98, both recording his words, under BOARD-LOOP: f49ad3ba, d1bb7bdd).
- C12-SIZE: 48 players in three teams is 16 a team, above §3's 12v12v12 goal line. Pick: the goal line stays.
- TIER-SEEN: his answer of 5 December reached his Advisor, not this chat; ask him to paste it here (not blocking).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping, box = tech cache and deposit = uplink, C12's
  refining of maps per mode. 8b-1f's veto list as #99's summary gave it (LEADER-PICKS, PICK-IDLE, SPLIT-PICK-GAP,
  PICK-WAIT, SPLIT-ORDER, SPLIT-TIE, INCOME-TAIL).

## Defaults 8b-2 builds (his BOARD-LOOP point 3: my picks for his veto, never his decisions; plan-8b2.md)
No pick by the respawn: the next standing building. A team's terminal: its barracks while it stands, then the first
standing building after it in the map's order. A moved player comes back after the wait from the move, at his new
team's spawn. A pick holds until he changes it; a move resets it. BARRACKS-OPEN (a) needs no code.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past 1.5 times its estimate stops and says so here.
