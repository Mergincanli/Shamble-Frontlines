# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan.md with
conditions 1-13; plan-8b1b.md, the four parts, with the plan review's 14 conditions as its section 8;
advisor-plan-8b1b.md; plan-8b2.md). The docs task's card stays on `claude/rules-docs`.

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a merged (PR 90, main cc8c48ee); 8b-1b (a team knocked out and a match's end by it: this branch); 8b-1c (the
time-out and its showdown); 8b-1d (squads and their leaders); 8b-1e (the split). Each later part brings a short delta
to the advisor agent before its build. Then 8b-2 (respawn), the docs PR, the leaver's slot.

## Branch
`claude/rules-knockout-179642506330589` (standing in for `cs/rules-knockout`: this cloud session pushes claude/
branches only), from main cc8c48ee, worktree `.gate/rules-match`. `claude/rules-match` and
`claude/gracious-davinci-wxk1x0` are merged and never reused; `claude/rules-match-draft` is spent (left as it is).

## Size (his message 13, point 5; condition 10)
8b-1b: estimate about 2,400 changed lines; stop at 3,600 (past it: stop, say so here, no work on the change-set on any
branch until the answer). At 8f3ba677: 2,570 (2,555 added, 15 removed), the card apart.

## Done (all pushed)
- 5ee72f0d the code: `match_rules.rs` (setup and checks, MatchInput, MatchEvent, the end check with 1g among the
  fallen, EarnedMeter, views, EconomyFeed as the one writer), `MatchTuning` in tuning.rs, `SquadId`, mod.rs.
- 1f9e3e71 the tests: tests_match.rs (18 tests and two scripted runs in three input orders, both modules checked to
  agree after every tick, with L6); tests_rules.rs: RR L2's two-building knock-out and two-player move; tests_order.rs
  shares its Script.
- 7a5bc77e STATUS (8b-1b's row; the lane's line: 2e not a switch, a Medium; INCOME-TAIL, a gap fixed in 8b-1e);
  6e10ebb2 REPO_MAP.
- Review pass (notes: rust-reviewer-8b1b.md, game-designer-8b1b.md, engine-architect-8b1b.md): rust reviewer CHANGES
  (1 High, 2 Medium, 10 Low), game designer CHANGES (1 High, 2 Medium, 7 Low), engine architect APPROVE (10 Low). The
  one High (both found it): STATUS named his Advisor's defaults as his rules. 8f3ba677, the one fix pass: the High,
  the four Mediums and the cheap Lows; both finders' one look: FIXED. Carried to later parts: carry-later.md (notes).
- Local at 6e10ebb2: workspace 476 and release 421 tests pass, wasm32, clippy, rustfmt, the gate. At 8f3ba677: sim
  226 pass, clippy, rustfmt, the gate; workspace, release and wasm32 running. Scripted-run numbers: 5,178 joins and
  1,210 leaves handed on, 3,706 wrong-team joins refused, team 0 won on credits 1,276,385 to 658,823.

## What is next
1. The workspace, release and wasm32 results at 8f3ba677.
2. The READY commit by hand (card out, STATUS's size 2,570, the summary, "READY FOR THE ADVISOR"); CI green on it.
3. The advisor agent's look at that READY head, in the foreground; then the ready line to his Advisor.

## For the summary
- Defaults (his message 17 point 3; not his decisions): earned through T-1; the 600 counts as earned; the tier's
  class (team until the end); the end check after the inputs; JOIN-SQUAD (no squad is 2b's player without one; a
  rejoin's squad and human fields not read).
- A variation from the plan: the three-team script knocks team 2 out at 15:00 (the match goes on, its players wait)
  and teams 0 and 1 together at 19:30 (1g on the credits); the plan had two teams falling at 20:00.
- The LOOP_V2 §8 line; the kit's class (needs-mustafa, a new mechanic) beside risk tier 1.
- For his veto: TIER-SEEN (built: the team's own until the end; the game designer leans to everyone) and EARNED-CHURN
  (a newcomer's 300 counts as earned; the leaver's-slot rules settle it).

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C.
