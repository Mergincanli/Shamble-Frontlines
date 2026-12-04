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
8b-1b: about 2,400 changed lines (code about 665, 20 tests at 63 lines each, the script 450). Stop at 3,600: past it,
stop, say so here, and no work on the change-set on any branch until the answer.

## 8b-1b: what to build (plan-8b1b.md sections 2 and 8)
- New `match_rules.rs`: `MatchSetup { economy, counts }` and its checks; `MatchInput` Left, BuildingDestroyed,
  TechTier, Joined { player, team, squad: Option<SquadId>, human } (order: Left, HandOver, AskBack, BuildingDestroyed,
  TechTier, SidePick, Joined, Activity); `MatchEvent` KnockedOut, Ended, Refused, Ignored; `MatchRefusal`;
  `MatchStamped`, `MatchSink`, `EconomyFeed` (one writer: Left and TeamOut as applied, each Joined at the step's end);
  `MatchResult` with `Ending` and `Clash`, read by accessors; `EarnedMeter` (every In but Refund, by the event's team);
  `step(tuning, earned, inputs, events, economy)`; the end check (1g among the fallen; one fall of three goes on);
  views (the result, who is out, each player's teams: public; tier and earned: team until the end).
- `tuning.rs` MatchTuning (pick 15 s, AFK 60 s, limit Some(35 min), squad 4); `ids.rs` SquadId; `mod.rs`.
- Tests in tests_match.rs (about 20, by plan-8b1b.md) and its script: a two-team and a three-team run in three input
  orders, condition 5's check both ways after every tick, L6. In tests_rules.rs: RR L2's two buildings and its
  two-player move.
- STATUS (8b-1a's row rewritten; a line for 2e not built as a switch, a Medium; INCOME-TAIL a known gap fixed in
  8b-1e; L5 and L7) and REPO_MAP, in their own commits.

## What is next
1. Build 8b-1b step by step; the gate and tests after each step; push at each finished step.
2. All checks; the review pass (rust-reviewer, game-designer, engine-architect, xhigh); one fix pass; the advisor
   agent's look at the final head, in the foreground; the READY commit (card out, the summary, "READY FOR THE
   ADVISOR"); the ready line to his Advisor.

## Defaults (his message 17 point 3; listed in each summary, not his decisions)
8b-1b: earned through T-1; the 600 counts as earned; the tier's class (team until the end); the end check after the
inputs; JOIN-SQUAD (no squad is 2b's player without one; a rejoin's squad and human fields not read). Later parts:
condition 7's ties, the second knock-out, MATCH-SPLIT, RESTART-600 (a), BARRACKS-OPEN (a).

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C.
