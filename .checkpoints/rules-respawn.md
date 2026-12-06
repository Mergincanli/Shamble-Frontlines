# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 581 lines, sha256 906ae5d2…20b08).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99), main e5d8d321 (#100) taken
in by a merge; worktree `.gate/rules-match`. Main is now ba4be1f0 (#101), not taken in yet.
Plan: `.gate/notes/rules-match/plan-8b2.md`, every condition written in: the advisor agent's APPROVE of 4 Dec (6
conditions), of delta 1 (conditions 1 to 14), of delta 2 (SIZE-SPLIT (a), one change-set; 15 to 22), its sections
"Condition 21's recount" and "Before respawn.rs's first edit", and of delta 3 (6 Dec, his nine answers of 5 December;
`advisor-delta-8b2-decisions.md`, conditions 23 to 35). Carry list: `.gate/notes/rules-match/carry-later.md`.

## Where things stand (6 Dec, about 19:00 UTC; last pushed: the commit that carries this card)
- Pushed: f3b4b1a9 (the carry commit), da88582f (card), f3e6c81d (respawn.rs, its tests, his nine answers in
  DECISIONS.md), 692f2f89 (respawn in the scripted runs; rustfmt and clippy). This commit: the nine entries fixed
  forward (conditions 23 to 28), the four decided codes relabelled in comments (31), the STATUS row (32), this card.
- His message of 6 Dec, 17:53 UTC (words file 570-581): his nine answers, recorded by script in f3e6c81d (the first
  commit, f3b4b1a9, was pushed before his message); TIER-SEEN (every team sees every team's tier; the Tab leaderboard
  shows a Roman numeral by the team name) is built in the next step that touches the tier view, not in 8b-2; the docs
  PR (#102) stays as it was reviewed: no push to it without his word in this chat.
- Quote checks at this head: the nine entries' quoted spans byte-identical to f3e6c81d's (by script, 9 of 9, 0
  failures); the quote check: 32 quotes, 27 found, 0 by hand, 5 missing, the 5 being wrapped multi-line questions
  found whole by a second script (5 of 5).
- Size: 2,390 changed lines committed at 692f2f89 against e5d8d321 (estimate about 2,390; stop at 3,585). There, 159
  rules tests pass in release (15 new), clippy and rustfmt clean; the full checks run at this head before the push.

## What is next (in order)
1. The review pass (conditions 22 and 34), Opus at effort xhigh: rust-reviewer; game-designer (items 7 and 9 by name,
   the nine entries against words file 569-581 only and the code); netcode-architect with the engine side. Briefs
   first on respawn.rs and the rules that cross. One fix pass for Critical and High.
2. READY after the docs PR merges (condition 14), unless his Advisor rules otherwise: main taken in by a merge (STATUS
   :3 and :17 conflict with the docs PR's: keep both :3 entries whole, :17 becomes 8b-2's row), CI, the advisor
   agent's look. The merge route is needs-mustafa (condition 33): his go in his own words on the exact final head.
3. Then the leaver's slot (its plan takes GD-10's split count, EA-2 and GD-D4 from carry-later.md); TIER-SEEN in the
   next step that touches the tier view; `core_prompt`'s free-slot count for another team's building (carry-later).
For the lane's next docs touch: UNITS.md :21 and :60-65 against UNIT-LINES (a Medium in 8b-2's STATUS row); L7,
LOOP_V2 :60's "Repair pay:" lead-in; L4, STATUS :17's byte figure; L6, LOOP_V2 :429's label; L8, lane 3's row. P1
(process): a Medium read as a High's class is relabelled by the advisor agent in writing before the fix pass.

## Open for him (8b-2's summary: Decisions needed, each with my pick)
- ANSWER-QUESTIONS: OUT-BEFORE, SWITCHES, RULES-PACE and UNIT-LINES answer his Advisor's questions, whose wording never
  reached this chat; DECISIONS.md gives my readings, OUT-BEFORE and SWITCHES marked unconfirmed. (a) he pastes the four
  questions here, copied by script; (b) he confirms the readings in his own words; (c) the PR merges with them marked
  unconfirmed. Pick (a). Asked of his Advisor; it blocks nothing.
- DOCS-PUSH: his Advisor asks for one push to #102 (main merged in, M1's attribution swap by script, two Lows); his
  word of 17:53 UTC says it stays as reviewed. Held until his word in this chat covers that push; #102 conflicts
  with main at STATUS :3 until then.
- For him, one line: the first SWITCHES wording stays in f3e6c81d's history on the branch; the fix-forward clears the
  tree only (no history rewrite).

## Defaults 8b-2 builds (his BOARD-LOOP point 3: my picks for his veto, never his decisions; plan-8b2.md)
No pick by the respawn: the next standing building. A team's terminal: its barracks while it stands, then the first
standing building after it in the map's order. A moved player comes back after the wait from the move, at his new
team's place. A pick holds until he changes it or the split moves him. A wait that ends while his team is out is
blocked until his move. A death or a move ends his protection. Zero wait or protection refused. BARRACKS-OPEN (a)
needs no code.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past 1.5 times its estimate stops and says so here.
