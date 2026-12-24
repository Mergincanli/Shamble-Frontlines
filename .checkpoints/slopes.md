# Card: slopes and the end of Walk (the last piece of his order of 11 December), lane 1, Builder V11
Branch: claude/slopes-179806893319224, cut from main fd7e416f (the walkers, #133). Size stop line 3,300 counted lines (size only).
Start word: his "then slopes and the end of Walk" (11 December) and his Advisor's go of 23 December, 23:35 UTC, once the plan was approved.
Plan reviewed once by the advisor agent (APPROVE, 12 conditions, folded in). It lies outside git: `.gate/notes/slopes/plan.md`.

Command rules (his standing rule for builder chats, by his Advisor, 23 December): (1) files change with Edit and Write, never sed -i, one
written file per shell command; (2) a file written in a shell command by its full path, no variable, substitution or wildcard in it;
(3) writing and reading in separate calls; (4) git and gh always start their own command; (5) when the guard still asks about ordinary
source, tests, content, docs or notes, rewrite the command in this form. A real change to a kit or gate file still asks him.

## The rule (his SLOPE-WHERE (b)): "a steeper surface cannot be stood on and the soldier slides off it"
`slope_limit_deg` 45 in the movement table (version 6), his word alone (the Testlines tool's MOVEMENT_HIS_WORD; nothing in content/source
changes). A ramp over it, judged in whole millimetres, is no top in seven places of body.rs; from its slope's side it is a wall whose line
starts 0.4 m before its foot, so his body stops at the foot as at a wall's; in the air he comes down along that line. A kerb no higher than a
step is still stepped over. From beyond its high end it is a ledge when one other shape goes on from it (`open_end` false), else a wall
with no step in it, however low (`is_wall`).

## Steps
- p1 done: the read of where he stops (six places, both ways round, three speeds): at the foot, never inside, no walk up, no jump.
- p2 done: the independent prototype with the new rule; its tables are `movement_eased.rs`, and the game meets all of them bit for bit.
  Its note (outside git, `.gate/notes/slopes/p2/note.md`) names two throws at a too-steep ramp's side edge: give both to the reviewers.
- s1 done: the rule, version 6, the tests, the contents frozen again (no recording's hash moved), the ride-alongs.
- s2 done: one rule for a ramp's high end in the sweep and the wall pass (no hold at a roof's ridge; the back of a lone ramp is a wall).
- s3 done: the steep piece in the yard (`yard_ramp_slide`, `yard_platform_slide`), the walk recording's new end (3,521 steps), the low
  steep ramp crossed from neither side. The sights' cases: 18 answers changed, each of them meets the new piece.
- s4 done: the count of unhandled query results (PM-0004-35), 0 over the four recordings.
- Next: one review pass on s4's head (brief: `.gate/notes/slopes/review-brief.md`, outside git) (rust-reviewer, netcode-architect, engine-architect), one fix pass, the end of Walk's planted breaks and its
  verifier, CI, the advisor agent's look at the final head, READY.

## Open questions for Mustafa
None.
