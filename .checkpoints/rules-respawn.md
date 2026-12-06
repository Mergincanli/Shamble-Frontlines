# Card: rules-respawn (8b-2: when and where a soldier comes back; the rules lane after its docs PR)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; 568 lines, sha256 b73d96c7…48cc3).
Branch `claude/rules-respawn` (stands in for `cs/rules-respawn`), from main bdfcd7a4 (#99), main e5d8d321 (#100) taken
in by a merge; worktree `.gate/rules-match`.
Plan: `.gate/notes/rules-match/plan-8b2.md`, every condition written in: the advisor agent's APPROVE of 4 Dec (6
conditions), of delta 1 on 6 Dec (`plan-8b2-delta-1.md`; `advisor-delta-8b2-1.md`, conditions 1 to 14) and of delta 2
on 6 Dec (`plan-8b2-delta-2.md`; `advisor-delta-8b2-2.md`: SIZE-SPLIT (a), one change-set; conditions 15 to 22); then
its sections "Condition 21's recount" and "Before respawn.rs's first edit". Carry list:
`.gate/notes/rules-match/carry-later.md`.

## Where things stand (6 Dec, about 17:50 UTC; last pushed: the commit that carries this card)
- The carry commit (delta 1 §2, items 1 to 9) is pushed: f3b4b1a9d9dd2ac71480569e26067d524b5d04d5. Its checks: the
  rules tests in release 144 of 144, the workspace 526 of 526, CI's release set 471 of 471, both wasm32 builds,
  clippy and `cargo doc -p sim` with no warning, fmt, gate PASS. The waiting count holds at exactly 4 in both runs.
- Condition 21's recount: respawn's script extends `scripted`; about 2,390 changed lines; the stop at 3,585 (1.5
  times); under 3,000, so no return to the advisor agent.
- Building now: respawn.rs, tuning.rs's `RespawnTuning`, mod.rs's lines. No respawn code is committed yet.
- The rules lane's docs PR (`claude/rules-docs`) is READY again at 830ee54731a8af29d7813516b01a7c109ae95e97: CI green
  (gate, smoke, toolchain), the advisor agent's APPROVE, the READY line posted. His Advisor opens the PR and gets his
  go for that exact head; this chat never opens or merges a pull request.

## What is next (in order)
1. respawn.rs by plan-8b2.md and conditions 1 to 22 (eight input kinds, `Left` dropped by condition 15 (i)), with the
   choices of "Before respawn.rs's first edit"; tuning.rs's `RespawnTuning`; mod.rs's lines.
2. `Game` and `agree` in tests_match.rs gain respawn; the existing tests run unchanged (the waiting count still 4).
3. tests_respawn.rs: the rule tests, the readings, condition 2's two joins, the pin of eight kinds, the refusals by
   name, who may see; then the script's stream in `scripted` with `Run` and `reached`'s counts.
4. All checks; one STATUS row and one REPO_MAP line; the push.
5. Once the docs PR is open: read its body by `gh api` REST for M1's corrected sentence; if it is missing, 8b-2's
   STATUS row carries it as one clause (condition 14).
6. The review pass (rust-reviewer; game-designer, items 7 and 9 by name; netcode-architect, with the engine side),
   briefs first on respawn.rs and the rules that cross (condition 22); READY after the docs PR merges (condition 14).
7. Then the leaver's slot (its plan takes EARNED-CHURN, GD-10, EA-2 and GD-D4 from carry-later.md).
For the lane's next docs touch (Lows, no push now): L7, LOOP_V2 :60's "Repair pay:" lead-in; L4, STATUS :17's byte
figure; L6, LOOP_V2 :429's label; L8, "lane 3's row" names one row only while lane 3 holds one in flight. P1
(process): a Medium read as a High's class is relabelled by the advisor agent in writing before the fix pass.

## Open for him (in the docs PR's READY line, each with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays.
- C12-SIZE: 48 players in three teams is 16 a team, above §3's 12v12v12 goal line. Pick: the goal line stays.
- TIER-SEEN: his answer of 5 December reached his Advisor, not this chat; ask him to paste it here (not blocking).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping, box = tech cache and deposit = uplink, C12's
  refining of maps per mode. 8b-1f's veto list as #99's summary gave it.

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
