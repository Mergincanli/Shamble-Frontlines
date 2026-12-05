# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1b.md,
the four parts; plan-8b1d.md, this part's plan with the advisor agent's 12 conditions written in, which win;
advisor-delta-8b1d.md, its verdict; review-8b1d-{rust,design,engine}.md, the review pass; carry-later.md).

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a (#90); 8b-1b (#91); 8b-1c (#93, 5e246ee9); 8b-1d (squads and their leaders: this branch); 8b-1e (the split);
then the docs PR, then 8b-2 (respawn), then the leaver's slot (the order his Advisor gave on 5 Dec, information).

## Branch
`claude/rules-squads-179645642821322` (standing in for `cs/rules-squads`), from main 5e246ee9, main 67a3669b (#94,
#95) merged in at 45d3f40d; worktree `.gate/rules-match`. Spent, never reused: `claude/rules-timeout-179644244025562`,
`claude/rules-knockout-179642506330589`, `claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`.

## The plan (plan-8b1d.md; the advisor agent's APPROVE with 12 conditions)
Squads of up to 4 players of one team, numbered per team; SquadFull, SquadOtherTeam. One leader, a present human, or
none (the game leads): the first human; the next human when a leader leaves; HandOver; AFK after 60 s with a claim and
AskBack. SquadLeaders moves to 8b-1e (a plan change, named in the summary).

## Size (his message 13 point 5; condition 11)
About 1,650; stop at 2,475 (past it: stop, say so here, no work on any branch until the answer); 0381afbc: 1,607.

## Done
- The code, tests and docs (c1b00b4c, f62dcf2d, 0381afbc); the long runs' economy unchanged by the squads.
- The review pass on 0381afbc: engine-architect APPROVE (7 Lows), game-designer APPROVE (8 Lows), rust-reviewer
  REVISE for RR-1 (High: a squad's number counted after the table shift, so two squads of a team could share a number
  or skip one). Fixed in 9002b004; the finder's one look: CLOSED (288,000 fuzz ticks against its model, wasm32 hashes
  equal native).
- The Lows that ride (b3290589): four test rows (RR-2, RR-3, RR-4, RR-5), EA-6's assert, the docs (EA-4, EA-5, RR-7,
  GD-D2, GD-D3, GD-D5); 123 loop-rules tests pass (release), clippy, rustfmt, gate PASS. Main merged (45d3f40d).
- The refund check his Advisor asked for: no refund counts as earned (`EarnedMeter::observe` drops `Reason::Refund`,
  and every money-in event comes from `Economy::credit`, whose only refund is a hologram's chip-ins); nothing to fix.
- The session's worker restarted about 09:00 UTC and came back at 21:39; an hourly check-in is set in this chat.

## What is next
1. At 45d3f40d: workspace, release and wasm32 checks (running); mutants N33, N34, N36 and N42 against the new rows in
   the scratch worktree `.gate/mut-8b1d-lows` (running; logs mut-8b1d-*.log in the scratchpad).
2. The READY commit: the card out, STATUS row 17 with the measured size, the summary (scratchpad
   summary-8b1d-draft.md). Then CI green on it, the advisor agent's look at that head, the READY line to his Advisor.
3. Clean up at the close (look first): worktrees rr-8b1d, rr-8b1d-fix, gd-8b1d, gd-8b1d-base, mut-8b1d-lows.
4. Then 8b-1e's plan delta: it adds the tier's tag change his Advisor named, once his words for it stand in
   DECISIONS.md or this chat (a post is information only).

## For the summary
- Defaults: plan-8b1d.md section 6 whole, plus the repeated join and the leave-then-AFK pair. Readings: "the game
  picks" as "the game leads"; join order beyond the AFK case. 2b and 2l are his Advisor's defaults, never his words.
- Named narrowing: only a taken HandOver or AskBack counts as activity.
- New questions for him: CLAIM-LIFE, HEIR-CLAIM, LEAVE-CLAIM, SQUAD-PLACE (the design reviewer's picks).
- Process notes: the reviewers' git commands (one ran in this folder, read-only), the fuzz crates' first resolve.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
