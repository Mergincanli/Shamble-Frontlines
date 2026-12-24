# Card: slopes and the end of Walk (the last piece of his order of 11 December), lane 1, Builder V11
Branch: claude/slopes-179806893319224, cut from main fd7e416f (the walkers, #133). Size stop line 3,300 counted lines (size only).
Start word: his "then slopes and the end of Walk" (11 December) and his Advisor's go of 23 December, 23:35 UTC, once the plan was approved.
Plan reviewed once by the advisor agent (APPROVE, 12 conditions, folded in). It lies outside git: `.gate/notes/slopes/plan.md`.
Last pushed code: d9e5dac4 (the review's fixes, all in).

Command rules (his standing rule for builder chats, by his Advisor, 23 December): (1) files change with Edit and Write, never sed -i, one
written file per shell command; (2) a file written in a shell command by its full path, no variable, substitution or wildcard in it;
(3) writing and reading in separate calls; (4) git and gh always start their own command; (5) when the guard still asks about ordinary
source, tests, content, docs or notes, rewrite the command in this form. A real change to a kit or gate file still asks him.

## The rule (his SLOPE-WHERE (b)): "a steeper surface cannot be stood on and the soldier slides off it"
`slope_limit_deg` 45 in the movement table (version 6), his word alone. A ramp over it is no top in seven places of body.rs; from its
slope's side it is a wall whose line starts 0.4 m before its foot, so his body stops at the foot; in the air he comes down along that
line, stopped by what stands at the foot, and it holds him until his circle is off its side. A steep lip he can reach over is stepped
over. From beyond its high end it is a ledge when one other shape goes on from it (`open_end` false), else a wall with no step in it.

## Steps
- p1, p2, s1 to s4 done (the read of where he stops, the prototype, the limit, the high end, the steep piece, the counter).
- One review pass done: engine-architect APPROVE; netcode-architect and rust-reviewer REVISE. The one fix pass done: NA-SL-1 (High,
  through a wall at the foot; its finder's one look: HOLDS on d9e5dac4), NA-SL-2, RR-1, RR-2 (Medium), RR-3 (a test), EA-SL-1 to -3.
- The independent prototype was run again for RR-1 and RR-2 (`p3/` beside the plan): one pinned line moved, the game meets it.
- The end of Walk's planted breaks run on d9e5dac4 (tools and tables: `.gate/notes/slopes/plants/`); test files only change after it.
- Next: the verifier once, CI (his Advisor opens the draft), the advisor agent's look at the final head, READY. The pull request's
  text is drafted in `.gate/notes/slopes/pr-text.md` and comes into this card's last version; then the card leaves the tree.

## Open questions for Mustafa
None.
