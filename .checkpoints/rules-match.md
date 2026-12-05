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
- The plan delta and its verdict (APPROVE, two parts); the conditions written into the plan text; the plan change
  posted in my status thread. 8b-1d merged as #96 (main's tree equals its READY head, so nothing 8b-1e builds on moved).

## What is next
1. The code: match_rules.rs (`SplitRecord`, `MatchRules::split`, `Placed`, `MatchEvent::SquadPlaced`, `open_split`,
   `place`, `move_to`, the header, `KnockedOut`'s doc, the step's order), income.rs (`PlayerMoved` empties his
   buckets), mod.rs (the summary and the step).
2. The tests (plan section 6, with conditions 2, 3, 5 and 6): 9 new, 2 extended, 1 rewritten, the two long runs.
3. The docs: STATUS rows 17 (five change-sets; #96's row merged, no longer "(not yet opened)"), 50 and 93; REPO_MAP.
4. Checks (workspace, release, wasm32, clippy, rustfmt, the gate); the review pass (rust-reviewer, game-designer,
   engine-architect at xhigh, each with its own build folder and the repository's Cargo.lock, `--locked --offline`);
   one fix pass; the READY commit (card out); CI green; the advisor agent's look; the READY line.
5. Then 8b-1f with P-1's re-estimate.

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
