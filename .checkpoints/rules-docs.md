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
- Step 1 done (ea1f5483), DECISIONS: 92 entries, 6 notes, 4 quoted lines, additions only (102 lines).
- Step 2 done (79e0ea64), LOOP_V2: 128 lines added in 40 blocks, 0 removed.
- Step 3 done (this commit), VISION_V2 and UNITS. VISION: 8 lines in 5 blocks (header; §3 LEVEL-C12's dated note and
  a LEVEL-B1 pointer for #88's M4; §5 the trust rule's and the 6 Nov rule's dated notes, COMMUNITY-XP with W 376-378,
  XP-MERGE, the 2d `[OPEN]` line), 0 removed. UNITS: the Allies line (:51-53) rewritten as one line (his 3b phrase
  whole, W 388), and the `[IDEA]` block after the Hornet note (W 385-386, 389-395). Checks on the four files' diff:
  placement PLACED for VISION (main) and UNITS (main with :51-53 swapped, `swap-lines.py`; it differs from main only
  there); labels 5 and landings 2 (COMMUNITY-XP and XP-MERGE in §5) hold, LOOP still 85 and 81 (`label-check.py`
  now takes the doc name and the "Dated note" form); manifest 371 of 371, 0 marks by hand; quote check 388 of 388,
  self-test passes; keep: DECISIONS additions only, LOOP and VISION 0 removed, UNITS 3 removed (the allowed rewrite);
  gate PASS (--no-smoke). Nested quotes, checked whole by the manifest check, listed by hand: W 376, W 382, W 388.
- Size: 246 of the estimate's about 350 (`git diff --numstat` against bdfcd7a4); the stop stays 495.
- The tool advisor's points on step 3, applied: the "16 a team" sentence cut from the C12 note (now a decision for
  him in the summary, below); W 378 folded into COMMUNITY-XP's line; UNITS keeps his phrase whole, dated 6 Dec.

## What is next (in order)
1. STATUS and REPO_MAP: :3 (last updated), :33's clause fixed in place (old text to the summary), :50 (the drafts'
   line: OQ-0006-21 and README :169's trust rule, OQ-0005-AB14 answered by PROTECTION, OQ-0004-10 with LATE-RETURN
   and HANDOVER-STAKES, ADR 0001's 60 s against WINDOW, ADR 0004 part 18 with MONEY-HOME (a); LOOP_V2 (:202, :214,
   :227) -> (:281, :293, :306)), :93 ("8b-1f, #99"; 8b-1f's RR-2 and EA-1 carried to the wiring), REPO_MAP :192
   (`docs/LOOP_V2.md:345`) and :207. The row (:17) last, after the full checks, with their numbers; it names the LEVEL
   codes as E1's row does, and the defaults; DOCS-NOW's "merged only on his go" rests on CLAUDE.md, never a default.
2. Full checks: quote check on the four word-bearing files; STATUS and REPO_MAP by `git diff --word-diff=porcelain`
   (no quote of his in the added words); manifest, placement, labels, keep, gate, repo-map-check, size; landing grep.
3. The one review pass (game-designer, docs-keeper; opus, xhigh); one fix pass for Critical and High.
4. Close: this card moves to 8b-2's branch, then a READY commit here (card out, the summary, "READY FOR THE
   ADVISOR"), the advisor agent's look at that head, the push, and the READY line asking his Advisor to get his go.
5. Then 8b-2 (respawn; plan-8b2.md approved; its first commit carries carry-later.md's code items and DOCS-CODE's
   three), then the leaver's slot.

## Defaults this PR records (his BOARD-LOOP point 3; never his decisions)
LAST-SENTENCE (a), BARRACKS-OPEN (a), RESTART-600 (a), and #82's R8, R1 with RELAY, OVERCAP with CAP-RETURN, R3, R5
and R7 (R2 needs no line), in the docs' lines; WALK-2DEC (b) and DOCS-NOW (a) in the summary only. His go for the
merge is not a default (CLAUDE.md).

## Open for him (each in the PR summary with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays.
- C12-SIZE: one map carries 48 players; in the default three teams that is 16 a team, above §3's 12v12v12 goal line.
  Pick: the goal line stays as he wrote it, and 16v16v16 waits for his word (nothing in the docs says it).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping (his Tier 1-4 = Tech 1-4, Tech 0 the start),
  box = tech cache and deposit = uplink, C12 refining "maps per mode", and each reading the plan's table marks.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command; every file a shell command writes is named in full (repository files by
Edit or Write only). Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line).
A change-set past 1.5 times its estimate stops and says so here.
