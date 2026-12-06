# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 581 lines, sha256 906ae5d2…20b08).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99), main e5d8d321 (#100) taken
in by a merge; worktree `.gate/rules-match`. Main is now ba4be1f0 (#101), not taken in yet.
Plan: `.gate/notes/rules-match/plan-8b2.md`, every condition written in: conditions 1 to 35 (4 Dec and deltas 1 to 3)
and the fix pass's 36 to 50 (delta 4, `advisor-delta-8b2-fix.md`). Carry list: `.gate/notes/rules-match/carry-later.md`.

## Where things stand (6 Dec, about 22:45 UTC; last pushed: the commit that carries this card)
- The review pass at ff55fefa (`review-8b2-*.md`): rust-reviewer APPROVE (RR-1 to 4 Low); netcode-architect APPROVE
  (NC-2 Medium, NC-3 to 10 Low); game-designer REVISE (GD-1 High: a first spawn unprotected; GD-2, 3 Medium; 4-8 Low).
- The fix pass, the commit that carries this card: F1 `FirstSpawn` (a first spawn opens a range as a respawn's: a
  reading; `NotFirst` refuses a second one, or one while waiting or blocked); F2 the tier line (GD-2); F3 STATUS's
  UNIT-LINES line names three docs (GD-3); F4 the Lows (test rows RR-1, RR-2 = NC-6, RR-3, NC-7, GD-5; comments GD-4,
  GD-8, NC-4 and NC-5; DECISIONS.md GD-6 and GD-7, outside every quote; the recount, NC-10).
- Tests: 161 rules tests pass in release (2 new here, 18 new against e5d8d321). Mutants (condition 40,
  `.gate/notes/rules-match/fix-8b2/mutants.log`): 9 of 9 killed; m9 (FirstSpawn after Fell) changes no behaviour and
  dies by the order pin alone.
- Quote checks (condition 46), spans at ff55fefa and here, lost 0 and new 0 in each: respawn.rs 10, mod.rs 7,
  match_rules.rs 79, tests_respawn.rs 2, tests_match.rs 27; DECISIONS.md's nine entries 9 of 9 identical (7 lines
  byte-identical, the 2 changed outside quotes); STATUS :17 holds no quote before or after.
- Checks (condition 48; script and logs in `.gate/notes/rules-match/fix-8b2/`, `checks-8b2-fixpass.sh`): rules,
  workspace, release, wasm32, wasm32-devtools, clippy, doc, fmt, gate, quotes-rs, quotes-decisions: each exit 0.
- Size: about 2,680 changed lines against e5d8d321 (estimate about 2,390; stop at 3,585); the fix pass alone 336
  without this card, over delta 4's guess of 170 to 240 (the tests' rows).

## What is next (in order)
1. This commit is pushed first: its edits sat unpushed past an hour across a usage-limit pause (condition 47's own
   fallback). Then the game designer's one look (condition 47) on its SHA, F1's diff only; its asks in a second
   commit (no amend), the checks again, one more push, no second look. GD-1 still open: stop, the advisor agent, him.
2. CI on each pushed head; a status line on the board.
3. READY after the docs PR (#102) merges (condition 14): main taken in by a merge (STATUS :3 keeps both entries
   whole, :17 stays 8b-2's row), CI, the advisor agent's final look (condition 49: the Lows, GD-6, GD-7, F2's wording
   and F1's netcode side), the READY line, the summary. The merge route is needs-mustafa (condition 33): his go in
   his own words on the exact final head.
4. Then the leaver's slot; TIER-SEEN in the next step that touches the tier view; `core_prompt` (carry-later).
Next docs touch: UNITS.md :21, :60-65, LOOP_V2.md :74-75 (GD-3; VISION_V2.md :39 is his); L4, L6-L8 (carry-later).

## Open for him (8b-2's summary)
- ANSWER-QUESTIONS: OUT-BEFORE, SWITCHES, RULES-PACE and UNIT-LINES answer his Advisor's questions, whose wording
  never reached this chat; DECISIONS.md gives my readings, OUT-BEFORE and SWITCHES unconfirmed. (a) he pastes the four
  questions here, copied by script; (b) he confirms the readings in his own words; (c) the PR merges with them marked
  unconfirmed. Pick (a). Asked of his Advisor; it blocks nothing.
- DOCS-PUSH: his Advisor asks for one push to #102; his word of 17:53 UTC says it stays as reviewed. Held until his
  word in this chat covers that push; #102 conflicts with main at STATUS :3 until then.
- For his veto, not Decisions needed: FIRST-SPAWN-SHIELD (a first spawn is protected 3 s as a respawn is: a reading
  of LOOP_V2 §2's decided spawn protection; GD-1, condition 38); RESPAWN-TERMINAL and MOVED-WAIT, the game designer's
  suggestions, as built. One line: the first SWITCHES wording stays in f3e6c81d's history (no rewrite).

## Defaults 8b-2 builds (his BOARD-LOOP point 3: my picks for his veto, never his decisions; plan-8b2.md)
No pick: the next standing building. The terminal: the barracks, then the first standing building after it. A moved
player comes back after the wait from the move (a wait still running restarts), at his new team's place. A pick holds
until he changes it or the split moves him. A wait ending while his team is out: blocked until his move. A death or a
move ends his protection. Zero wait or protection refused. BARRACKS-OPEN (a) needs no code. Readings: respawn.rs:52.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past 1.5 times its estimate stops and says so here.
