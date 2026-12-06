# Card: rules-docs (the rules builder's docs pull request; his item 10 of 29 Nov, message 10, message 12 item 5)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; messages 1-17, 568 lines, sha256
b73d96c7…48cc3; its first 512 lines hash to 057d6602…ab801, as delta 1 was reviewed against; later words only
appended). Branch `claude/rules-docs` (stands in for `cs/rules-docs`), worktree `.gate/rules-docs`. Plans:
`.gate/notes/rules-docs/` (plan.md; plan-delta-1.md; plan-delta-2.md with its section 5).

## Where things stand (6 Dec, 12:30 UTC; last pushed: the commit that carries this card)
- Resumed from this card, not restarted. #90, #91, #93, #96, #97 and #99 are merged; main is still bdfcd7a4.
- Plan delta 2: the advisor agent APPROVE with 13 conditions (`advisor-delta-2.md`); risk tier 1, needs-mustafa,
  no Brave check; merge on his go for the exact READY head.
- Built in four steps: DECISIONS (ea1f5483: 92 entries, 6 notes, 4 quoted lines, additions only, 102 lines); LOOP_V2
  (79e0ea64: 128 lines in 40 blocks, 0 removed); VISION_V2 and UNITS (64c06fe1: VISION 8 lines in 5 blocks, 0
  removed; UNITS :51-53 rewritten as one line, his 3b phrase whole, and the `[IDEA]` block after the Hornet note);
  STATUS and REPO_MAP (the commit of this card): STATUS :3 (last updated), :17 (this PR's row in place of 8b-1f's,
  written last, no quote of his), :33 (the 4d line's clause: WALK-LOOK to WALK-SLOPES now in DECISIONS), :50 (the
  drafts' line: OQ-0006-21 and README :169's trust rule, OQ-0005-AB14, OQ-0004-10, ADR 0001's 60 s against WINDOW,
  ADR 0004 part 18 with MONEY-HOME (a); LOOP_V2 citations :202, :214, :227 now :281, :293, :306), :93 (#99; RR-2
  and EA-1 carried to the wiring); REPO_MAP :192 (LOOP_V2's row) and :207 (UNITS' row).
- Full checks on this tree: quote check 388 of 388 on the four word-bearing files, self-test passes; manifest 371 of
  371, 0 by hand; placement PLACED (LOOP 299 to 427, VISION 115 to 123, UNITS swapped 207 to 211); keep: DECISIONS
  additions only, LOOP and VISION 0 removed, UNITS 3 (the allowed rewrite); equality EQUAL (102, in order); labels
  hold (LOOP 85 and 81, VISION 5 and 2); STATUS and REPO_MAP by word diff: the only added quote marks are STATUS's own
  section names in :3; STATUS 100 lines; repo-map-check OK (277 entries, 115 paths); gate PASS (--no-smoke).
- Size: 260 of the estimate's about 350 (251 in, 9 out; `git diff --numstat` against bdfcd7a4); the stop stays 495.
- Nested quotes, checked whole by the manifest check, listed by hand: W 376, W 382, W 388.

## What is next (in order)
1. The one review pass (game-designer, docs-keeper; opus, xhigh; their notes under `.gate/notes/rules-docs/`); one
   fix pass for Critical and High; a Medium is a STATUS line; a Low causes no push and no new review.
2. Close: this card moves to 8b-2's branch, then a READY commit here (card out, the summary, "READY FOR THE
   ADVISOR"), the advisor agent's look at that head, the push, and the READY line asking his Advisor for his go.
3. Then 8b-2 (respawn; plan-8b2.md approved; its first commit carries carry-later.md's code items and DOCS-CODE's
   three), then the leaver's slot.

## Defaults this PR records (his BOARD-LOOP point 3; never his decisions)
LAST-SENTENCE (a), BARRACKS-OPEN (a), RESTART-600 (a), and #82's R8, R1 with RELAY, OVERCAP with CAP-RETURN, R3, R5
and R7 (R2 needs no line), in the docs' lines; WALK-2DEC (b) and DOCS-NOW (a) in the summary only. His go for the
merge is not a default (his item 10 and CLAUDE.md).

## Open for him (each in the PR summary with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays.
- C12-SIZE: one map carries 48 players; in the default three teams that is 16 a team, above §3's 12v12v12 goal line.
  Pick: the goal line stays as he wrote it, and 16v16v16 waits for his word (nothing in the docs says it).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping (his Tier 1-4 = Tech 1-4, Tech 0 the start),
  box = tech cache and deposit = uplink, C12 refining "maps per mode", and each reading the plan's table marks.

## For the summary at the close
The old text of the rewritten lines (UNITS :51-53, STATUS :33 and :50's citations, REPO_MAP :192 and :207); bytes
beside lines (before the row: 96,462 in, 11,892 out); the process disclosure (a first command with cd and two gits;
one call with `-c core.pager=cat`, refused, nothing ran; greps in for loops behind cd; a note written by a shell
heredoc to its full path, twice; sed then git show in one call); the scripts added after the plan review (manifest,
equality, placement, label (adapted), swap-lines); the 27 and 5 quotes not in DECISIONS word for word, by design;
the stale LEGACY_INVENTORY cites left as they are on main.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command; every file a shell command writes is named in full (repository files by
Edit or Write only). Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line).
A change-set past 1.5 times its estimate stops and says so here.
