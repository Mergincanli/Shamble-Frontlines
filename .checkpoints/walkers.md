# Card: the walkers and the punch (Shoot's first half, pull request 4 of 4), lane 1, Builder V11
Goal: two of three yard dummies walk; a shot aimed at a moving body as he sees it hits it; health bars over hurt dummies.
Branch: claude/walkers-179805549928218, cut from main 5890fdc2 (23 December). Stop line 2,400 counted lines, count posted at 2,040.
Start word: his typed "I played its good, continue" (23 December, 20:49 Amsterdam, his Advisor's thread; read at its source).
Plan: short, reviewed once by the advisor agent (APPROVE, 14 conditions, folded in).

Command rules (his standing rule for builder chats, by his Advisor, 23 December)
1. Change and create files with Edit and Write, never sed -i; one written file per shell command.
2. Every file written in a shell command by its full path from /home/user, also after a cd; no variable, substitution or wildcard in it.
3. Writing and reading in separate calls: a write alone, then the greps and pipes.
4. git and gh always start their own command, never behind xargs, env or a wrapper.
5. When the guard still asks about ordinary source, tests, content, docs or notes: rewrite the command in this form, leave no question
   standing. A real change to a kit or gate file still asks him.

Built (steps 1 to 7, head 5ac372ce): walkers.rs; the aim carried through the shot's tick (aim.rs `carried`); the endpoint's half (the
bodies as he saw them); the sights' line on the drawn bodies; health bars; recordings and the Chromium test; the riding hit cross.
Reviewed once at 5ac372ce: netcode-architect APPROVE (F1 and F2 to fix), art-director APPROVE (two fixes), rust-reviewer REVISE
(F1 High: the hit test printed and did not assert its rim misses; F2: the graze).

The one fix pass (this commit), 2,324 counted lines
- The graze: a slanted shot up to 1.5 cm beside a body's round meets it (shot.rs `cylinder_t`, cast.ts the same, `GRAZE`). Two of 3,624
  shared cases change; all recordings stay as they were.
- The hit test asserts every shot: 5 cm inside the edge, three dummies, five frame rates, and a dummy from 36 sides (6,479 of 6,479).
- The endpoint refuses a view time 16 or more ticks old also where a lost snapshot left the old place standing.
- The hit cross lies across the view, not across the shot's way; the bars are 0.7 m wide and off-white (his to change).
- Status lines NC-6-WALK, NC-6-SEEN and SHOT-DEPTH; two map lines.
With the carry switched off 207 of 577 shots at moving bodies miss (measured again after the graze fix).

Checks: debug 715 and release 623 Rust tests, clippy, fmt, gate (no smoke), six type checks, Chromium 15 of 15 (fire, sights,
determinism, query-counts). The allocation spec fails on this container for its speed alone: CI decides.
Next: the rust-reviewer's one look at its High; the draft pull request and CI; the advisor agent's look at the final head; READY.
The draft pull request is not open: messages to his Advisor's session are refused (not found), so no CI has run yet.
Open for Mustafa: nothing before the merge; his typed go on the exact head then.
