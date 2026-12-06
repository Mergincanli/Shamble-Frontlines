# Card: rules-docs (the rules builder's docs pull request; his item 10 of 29 Nov, message 10, message 12 item 5)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only; messages 1-17, 568 lines, sha256
b73d96c7…48cc3; its first 512 lines hash to 057d6602…ab801, as delta 1 was reviewed against; later words only
appended). Branch `claude/rules-docs` (stands in for `cs/rules-docs`), worktree `.gate/rules-docs`. Plans:
`.gate/notes/rules-docs/` (plan.md; plan-delta-1.md; plan-delta-2.md with its section 5).

## Where things stand (6 Dec, about 14:00 UTC; last pushed: the commit that carries this card)
- Resumed from this card, not restarted; main still bdfcd7a4 (#99). Delta 2 APPROVE (13 conditions); tier 1,
  needs-mustafa, no Brave check. Steps: ea1f5483, 79e0ea64, 64c06fe1, 1715b50b (CI all green on 1715b50b).
- The one review pass at 1715b50b (notes: review-game-designer.md, review-docs-keeper.md): docs-keeper APPROVE (DK-D1,
  DK-D2 Medium; DK-D3 to -D5 Low); game-designer REVISE on one High, GD-D1 (AFK-LEADER's entry left join order out of
  the proposal his answer replied to, W 432 and W 347, and filed who the next human is as the builder's default);
  Mediums GD-D2 to -D4; Lows GD-D5 to -D13.
- The fix pass (the commit of this card), by the advisor tool's scope: GD-D1 fixed facts only in DECISIONS (the
  AFK-LEADER entry) and LOOP_V2 §8 (the SQUAD-LEADER and AFK-LEADER line); GD-D2 (PROTECT-OWN's option (a), LOOP_V2
  §14) and GD-D3 (2d's note; 2e split into two `[DECIDED]` sub-lines) fixed as the High's class, disclosed for the
  advisor agent's look; GD-D4 and DK-D2 as clauses on STATUS :50, DK-D1 (TIER-SEEN) on :93; Lows riding: GD-D5, -D7,
  -D11, -D12, DK-D3 (:93: LEADER-PICKS, M1 and M4, the lane's next steps), DK-D4 and DK-D5 (the row; two pointers
  now "below"); left: GD-D6, GD-D9, GD-D8 and GD-D10 (summary), GD-D13 (8b-2's carry list, with GD-D1's code half).
  Every change went through the templates and the generator; one Edit first put the WALK-TEAM-BUY pointer inside his
  quote, caught by the quote check (1 missing) and fixed to the regenerated line before any commit.
- Checks on this tree: quote 388 of 388 with its self-test; manifest 371 of 371, 0 by hand; placement PLACED (LOOP 299
  to 429, 40 blocks, 130 lines; VISION 115 to 123; UNITS swapped 207 to 211); keep: DECISIONS additions only, LOOP
  and VISION 0 removed, UNITS 3; equality EQUAL (102); labels hold (LOOP 85 and 81, VISION 5 and 2; 27 and 5 quotes
  not in DECISIONS word for word, by design); STATUS 100 lines, added quote marks only its own section names; repo
  map OK; gate PASS (--no-smoke). Citations re-derived by text: STATUS :50 LOOP_V2 (:283, :295, :308), REPO_MAP :192
  `docs/LOOP_V2.md:347`. Size 262 (252 in, 10 out; 102,606 bytes in, 15,327 out before the row) of about 350, stop 495.

## What is next (in order)
1. The game-designer's one look, on GD-D1's fix only (SendMessage to the same agent).
2. Close: this card moves to 8b-2's branch (`claude/rules-respawn`, plan-8b2.md), then a READY commit here (card out,
   the summary, "READY FOR THE ADVISOR"), the advisor agent's look at that head, the push, and the READY line.
3. Then 8b-2 (first commit: carry-later.md's code items, GD-D1's code half and GD-D13 among them), the leaver's slot.

## Defaults this PR records (his BOARD-LOOP point 3; never his decisions)
LAST-SENTENCE (a), BARRACKS-OPEN (a), RESTART-600 (a), and #82's R8, R1 with RELAY, OVERCAP with CAP-RETURN, R3, R5
and R7 (R2 needs no line), in the docs' lines; WALK-2DEC (b) and DOCS-NOW (a) in the summary only. His go for the
merge is not a default (his item 10 and CLAUDE.md).

## Open for him (each in the PR summary with my pick)
- MERGE-ROUTE: does BOARD-LOOP point 4 also cover pull requests that record his decisions? Pick: his go stays.
- C12-SIZE: 48 players in three teams is 16 a team, above §3's 12v12v12 goal line (GD-D8 asked for a bracket: no, by
  design). Pick: the goal line stays, 16v16v16 waits for his word.
- TIER-SEEN: his answer of 5 December reached his Advisor, not this chat; ask him to paste it here (not blocking).
- The readings he confirms with his go: LAST-SENTENCE, the tier mapping (his Tier 1-4 = Tech 1-4, Tech 0 the start;
  GD-D10: tech tiers only, the Leaper stays a T1 unit at Tech 0), box = tech cache and deposit = uplink, C12 refining
  "maps per mode". GD-D9 for the veto list: with BARRACKS-OPEN (a), spawn camping meets only the 3 s protection.

## For the summary at the close
Old text of rewritten lines (UNITS :51-53, STATUS :33, :50's citations, REPO_MAP :192, :207); bytes beside lines;
the process disclosure (cd and two gits in one command; a refused `-c core.pager=cat`; greps in loops behind cd; a
heredoc note to its full path, twice; sed then git show; a cd into the scratchpad that reset the shell to the main
folder, no git there; the game-designer's wc before git); scripts added after the plan; LEGACY_INVENTORY's cites.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command; every file a shell command writes is named in full (repository files by
Edit or Write only). Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line).
A change-set past 1.5 times its estimate stops and says so here.
