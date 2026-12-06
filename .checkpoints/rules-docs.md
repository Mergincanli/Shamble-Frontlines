# Card: rules-docs (the rules builder's docs pull request; his item 10 of 29 Nov, message 10, message 12 item 5)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; messages 1-17, 568 lines, sha256
b73d96c7…48cc3; its first 512 lines hash to 057d6602…ab801, as delta 1 was reviewed against; later words only
appended). Branch `claude/rules-docs` (stands in for `cs/rules-docs`), worktree `.gate/rules-docs`. Plans:
`.gate/notes/rules-docs/` (plan.md; plan-delta-1.md; plan-delta-2.md with its section 5).

## Where things stand (6 Dec, 11:45 UTC; last pushed: the commit that carries this card)
- Resumed from this card, not restarted. #90, #91, #93, #96, #97 and #99 are merged; main is still bdfcd7a4
  (fetched 11:44). A worker restart cost 10:09 to 11:42; nothing was lost.
- Plan delta 2: the advisor agent APPROVE with 13 conditions (`advisor-delta-2.md`); risk tier 1, needs-mustafa,
  no Brave check; merge on his go for the exact READY head.
- Step 1 done (ea1f5483), DECISIONS: 92 entries, 6 notes, 4 quoted lines, additions only (102 lines).
- Step 2 done, LOOP_V2: 128 lines added in 40 blocks, 0 removed. Every quote of his is copied by script
  (`loop-template.md`, 177 tokens). Placement check: the file equals main's with each block after its line, byte for
  byte (`placement-check.py`). Label check: 85 labels (date, code, relayed) match their DECISIONS entries, and the 81
  promises the new entries make of a LOOP_V2 section land there (`label-check.py`). Manifest check 347 of 347 over
  both manifests; quote check 362 of 362 (D source: main's LEVEL lines), self-test passes; keep check 0 removed in
  either file; gate PASS (--no-smoke). 27 quotes are not in DECISIONS word for word by design (his start block's
  defaults, his Advisor's 2a-2l, his block of 2 December); the header says so.
- Scripts written after the plan review (the summary says so): manifest-check.py, equality-check.py,
  placement-check.py, label-check.py. The tool advisor's points on step 2 are applied (BARRACKS-OPEN and LAST-SENTENCE
  "built in these docs", the header narrowed, STATION-REBUILD's open point marked relayed, the A2 pointer named).
- Size: 230 of the estimate's about 350 (`git diff --numstat` against bdfcd7a4); the stop stays 495.

## What is next (in order)
1. VISION_V2 §3 and §5, UNITS §0, STATUS, REPO_MAP. In VISION and UNITS, W 376-378, 380 and 386-394 carry their own
   outer quote marks: anchored tokens only there. STATUS must hold what LOOP_V2 now points to: WINDOW against ADR
   0001's 60 s; this PR's row naming its defaults (BARRACKS-OPEN (a), LAST-SENTENCE (a), RESTART-600 (a), #82's six);
   the rules lane's line on OVERCAP and RELAY until his final call (LOOP §14 points there).
2. Checks: quote-check.py, manifest-check.py over every manifest, placement-check.py per file, label-check.py,
   keep-check.py, the gate (`--no-smoke`), repo-map-check, the size; then the STATUS half of the landing grep.
3. The one review pass (game-designer, docs-keeper; opus, xhigh); one fix pass for Critical and High.
4. Close: this card moves to 8b-2's branch, then a READY commit here (card out, the summary, "READY FOR THE
   ADVISOR"), the advisor agent's look at that head, the push, and the READY line asking his Advisor to get his go.
   Nothing is pushed while it waits.
5. Then 8b-2 (respawn; plan-8b2.md approved; its first commit carries carry-later.md's code items and DOCS-CODE's
   three), then the leaver's slot.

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
