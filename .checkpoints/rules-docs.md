# Card: rules-docs (the rules builder's docs pull request; his item 10 of 29 Nov, message 10, message 12 item 5)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; messages 1-17, 568 lines, sha256
b73d96c7…48cc3; its first 512 lines hash to 057d6602…ab801, as delta 1 was reviewed against; later words only
appended). Branch `claude/rules-docs` (stands in for `cs/rules-docs`), worktree `.gate/rules-docs`. Plans:
`.gate/notes/rules-docs/` (plan.md; plan-delta-1.md; plan-delta-2.md with its section 5).

## Where things stand (6 Dec, 09:00 UTC)
- Resumed from this card, not restarted. The match rules came first (his 4 Dec line, W 564): #90, #91, #93, #96, #97
  and #99 (8b-1f, squashed as bdfcd7a4) are merged; main is bdfcd7a4.
- Plan delta 2 (what came since 2 Dec: lane 3's LEVEL entries of his 2 Dec walk, his messages 13 to 17, and my former
  questions to him, now defaults under his BOARD-LOOP point 3): the advisor agent APPROVE with 13 conditions, written
  into plan-delta-2.md section 5 and its table (`advisor-delta-2.md`). Risk tier 1, needs-mustafa, no Brave check;
  merge on his go for the exact READY head.
- Its rulings: his go stands (Q1); the crates/ wording fixes go to 8b-2's first commit (Q2; carry-later.md
  re-addressed); six `[DEFAULT]` sub-lines in LOOP_V2 §14 plus pointers in §3 and §8 (Q3); no entries for messages
  14 to 16 (Q4).
- Main bdfcd7a4 merged into this branch (the merge commit just before this card); every line number is re-read on it.
- Estimate: about 350 changed lines by `git diff --numstat` against that base (condition 12); the stop stays 495.

## What is next (in order)
1. Build from the plans (plan.md; delta 1's conditions and table; delta 2's section 5): the DECISIONS entries (about
   92, by script from the words file, additions only), LOOP_V2 (old lines byte for byte; pointers as dated
   sub-lines), VISION_V2 §3 and §5, UNITS §0, STATUS (this PR's row in 8b-1f's place, :33 fixed, the drafts' line),
   REPO_MAP.
2. Checks: quote-check.py and keep-check.py on a saved diff, the gate (`--no-smoke`), repo-map-check, the size.
3. The one review pass (game-designer, docs-keeper; opus, xhigh); one fix pass for Critical and High.
4. Close: this card moves to 8b-2's branch, then a READY commit here (card out, the summary, "READY FOR THE
   ADVISOR"), the advisor agent's look at that head, the push, and the READY line asking his Advisor to get his go.
   Nothing is pushed while it waits.
5. Then 8b-2 (respawn; plan-8b2.md approved; its first commit carries carry-later.md's code items), then the
   leaver's slot.

## Defaults this PR records (his BOARD-LOOP point 3; never his decisions)
LAST-SENTENCE (a), BARRACKS-OPEN (a), WALK-2DEC (b), DOCS-NOW (a), RESTART-600 (a), and #82's R8, R1 with RELAY,
OVERCAP with CAP-RETURN, R3, R5 and R7 (R2 needs no line). His go for the merge is not a default (CLAUDE.md).

## Open for him (each in the PR summary with my pick)
- MERGE-ROUTE (the advisor agent's heads-up): does BOARD-LOOP point 4 also cover pull requests that record his
  decisions? Pick: his go stays (CLAUDE.md as it is).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping (his Tier 1-4 = Tech 1-4, Tech 0 the start),
  box = tech cache and deposit = uplink, and each reading the plan's table marks.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command; every file a shell command writes is named in full (repository files by
Edit or Write only). Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line).
A change-set past 1.5 times its estimate stops and says so here.
