# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1b.md,
the parts; plan-8b1e.md, this part's plan with the advisor agent's conditions written in, section 12, which win;
advisor-delta-8b1e.md, its verdict; carry-later.md, the items carried from earlier reviews).

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a (#90); 8b-1b (#91); 8b-1c (#93); 8b-1d (#96, squash 8e860d6b of a2656fe1); 8b-1e (the game places the
knocked-out team: this branch); 8b-1f (the leaders' picks); then the docs PR, 8b-2 (respawn), the leaver's slot (the
order his Advisor gave on 5 Dec, information).

## Branch
`claude/rules-split-1796514223268` (standing in for `cs/rules-split`), from main 8e860d6b; worktree `.gate/rules-match`.
Spent, never reused: `claude/rules-squads-179645642821322`, `claude/rules-timeout-179644244025562`,
`claude/rules-knockout-179642506330589`, `claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`.

## The plan (plan-8b1e.md; the advisor agent's APPROVE in two parts, 10 conditions for 8b-1e, P-1 to P-6 for 8b-1f)
One team of three knocked out with two standing opens a 15 s window (`pick_window`) at the end of the knock-out's step.
At its end the game places the team's squads and its players with no squad, half the places to each side (the odd one
to fewer players, then fewer buildings, then the lower id), most members first (my pick, a default), every member,
present or away, with `PlayerMoved` to the economy and `SquadPlaced` (Public); a second knock-out or the time-out
inside the window moves nobody more. INCOME-TAIL (b): the income meter empties a moved player's buckets. His 1c's
leaders' picks come with 8b-1f (the interim, said in the header, mod.rs, STATUS and the summary).

## Size (his message 13 point 5; condition 9)
About 1,300 (code about 350, tests about 920, docs about 15); stop at 1,950 (past it: stop, say so here, no work on
the change-set on any branch until the answer).

## Done
- The plan delta, its verdict (APPROVE, two parts) and its conditions in the plan text; 8b-1d merged as #96.
- The code and tests at fdfb3812: 132 rules tests pass in release (9 new, 3 extended, 1 rewritten, an order-pin row);
  the 20- and 35-minute runs place team 2 at 15:15 (3 squads and 2 players with no squad; places 3 and 2; 7 and 5
  players; 3 away players and 4 bots moved; restarts 4,200 and 3,000).
- The docs at dab889f4: STATUS lines 3, 17 (8b-1e's row; #96 merged), 50 and 93; REPO_MAP line 43. Size 1,306
  (crates and docs against 8e860d6b; code 374, tests 922, docs 10).
- The full checks found `count.max(1)` in `leave_one` (rules_scan: write `u32::max(count, 1)`); fixed in 5c416e0b.
  On 5c416e0b: workspace 514 and release 459 pass, 0 fail; wasm32, clippy, rustfmt, the gate; CI green (00:42 UTC).
- Review pass on 5c416e0b (notes `.gate/notes/rules-match/review-8b1e-*.md`): engine-architect APPROVE, 5 Lows;
  game-designer APPROVE, 10 Lows (GD-3 and GD-5 weighed: Low, as it argued) and veto items SPLIT-ORDER, SPLIT-TIE,
  INCOME-TAIL (d). rust-reviewer stopped at 00:49 UTC on the usage limit, findings drafted; resumed at 01:45.

## What is next
1. The rust-reviewer's findings; one fix pass for Critical and High (a real Medium rides along, and the wording Lows
   GD-3, GD-5, GD-6, GD-9, EA-2, EA-3, EA-5 ride only if there is a push); the finder of a High looks at its fix.
2. The READY commit (card out); CI green; the advisor agent's look at that head; the READY line with the summary.
3. Then 8b-1f with P-1's re-estimate.

## For the summary
- Defaults: plan-8b1e.md section 9 whole (the game's order, the odd place, SquadPlaced naming `from`, INCOME-TAIL (b),
  the ignored new-player join in a move's tick, the interim). Plan changes: section 10. 2c built as rules, beside 2b,
  2e, 2g, 2h and 2l. The docs PR: SQUAD-LEADER and AFK-LEADER whole from the words file; TIER-SEEN stays as built.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
