# Card: slopes and the end of Walk (his order of 11 December), lane 1, Builder V11. Last version
Branch: claude/slopes-179806893319224, from main fd7e416f. Built, reviewed once, fixed once; Walk's planted breaks and the verifier done.
Next: his Advisor opens the draft from this branch; CI; this card leaves the tree; the advisor agent's look at that head; READY.
Command rules (his, for builder chats): (1) files change with Edit and Write, never sed -i, one written file per shell command; (2) a
file written in a shell command by its full path, no variable, substitution or wildcard in it; (3) writing and reading in separate
calls; (4) git and gh always start their own command; (5) when the guard still asks about ordinary source, tests, content, docs or
notes, rewrite the command in this form. A real change to a kit or gate file still asks him.
Open questions for Mustafa: none.

## The pull request's text
- **What it does:** a ramp steeper than 45 degrees is no floor any more. He stops at its foot as at a wall, cannot walk up it or stand on it, and slides down
  it when he comes off its top (his SLOPE-WHERE (b)). A new steep piece stands in the yard: 1.5 m high over 1 m, with a platform behind it, at x 57 to 61, z 8
  to 12. It ends Walk.
- **Also fixed, from main:** he was caught for a tick at the ridge of the house roof, and a lone ramp could be run through from behind. The top end of every
  ramp now follows one rule.
- **Defaults for his veto:** (1) 45 degrees, his number, stands in the movement table (version 6). (2) His body stops at the foot, not his centre: otherwise
  he stands up to 0.6 m deep in the drawn face. (3) A steep lip no higher than a step (0.55 m) is still stepped over when it is shorter than 0.4 m with floor
  behind it; a longer one is now a wall (before, he walked up it). (4) A jump still carries him over the face, onto the platform or past it.
- **To try in Brave, in the yard:** the face looks away from the camera, so walk round to the piece's far side or turn the camera. (1) Walk into the face from
  below: he stops at its foot. (2) Jump onto the platform and step slowly off over the face: he slides to the foot. (3) Run off at full speed: he flies over
  it. (4) Try to stand on the face or walk up it: he cannot. (5) Up and down both house roofs. (6) Sprint over a roof's ridge: no hitch. On the slide his feet
  are drawn up to 0.43 m above the face, most near its foot, and the readout says "in the air": say if it bothers him.
- **Pictures:** slopes-before-after.png (the yard before and after, one aim sideways, one toward the camera; and him on the platform and at the foot), sent in
  Builder V11's chat. They come from a copy of the map that starts him beside the piece; the page's drawing code is unchanged.
- **How it is proven:** an independent prototype, written from the rule's words and never shown the game's code, gives the same positions bit for bit in every
  pinned table, and was run again for the review's fixes: one line changed in each of two tables, and the game met both. The walk recording grew by 773 steps:
  over a roof's ridge, into the piece, onto its platform, slowly off, off at full speed.
- **Where he stops (the table the plan promised):** 106 runs at six places, both ways round, at 6.3, 9.6 and 13.3 m/s. Walked straight in, he stops with his
  centre 0.40 m before the foot every time (6 of 6) and is never inside a shape. Dropped onto the face he ends at the foot, or on the platform when he lands
  within 5 cm of its edge. Run off at full speed he lands 1.6, 2.7 and 4.1 m before the foot.
- **Review pass:** engine-architect APPROVE, netcode-architect and rust-reviewer REVISE. One High: a wall at a steep ramp's foot let him through when he came
  down the ramp; closed, with a test, and its finder's one look says it holds (75,000 made-up layouts, nobody through; with the fix taken out, 6,044 crossings
  in 2,500 of them). Six Mediums fixed in the same pass. In the code: he bounced on a low box's edge before such a ramp; he was thrown up to 0.70 m aside when
  he left the face over its side edge (now at most 0.35 m, what a plain box does); getting over a low steep lip depended on where he started. In the texts: a
  status line for lane 3, a count of changed answers, and the missing entry of his SLOPE-WHERE and SLOPE-SCENE words.
- **The end of Walk, planted breaks:** each of the 439 tests of Walk that had no plant yet is failed by a break: made-up one-line changes for most (655 in
  Rust, 2,709 in the page), and by hand 59 in Rust, 16 in the page, 25 in the browser, 8 in WebAssembly alone and 4 others. A test leaves the made-up run
  after two breaks, so the run shows that each test notices something, not how many breaks go unseen. In that run 34 Rust and 2 page tests had failed only in
  their set-up, which proves little; the verifier's reruns and its own breaks fail all 36 at a real check, and 5 tests my list had missed. One test was blind
  and is mended: the street test passed with a camera that does not trail him (it asked for 0.25 m; it now asks for 0.9 m, and a camera without trailing gives
  0.5 m).
- **The verifier, once:** FAIL on the plan's list of names alone (an exported row, a parameter, two signatures and three tests it did not name; now named, for
  the advisor agent's ruling), no code change asked. What it ran holds: its own harness on the rule 6 of 6 here and 0 of 6 on main, 360,000 random ticks at
  the piece, both roofs' ridges, the old hashes, and ten tests drawn at random, each failed by its break.
- **What the breaks found:** 12 of 14 breaks in the state's bytes went unnoticed by every test; one new test catches them all. EA-H1 (the page's copy of the
  aim's maths): 95 of 133 single roundings are now noticed, with 27 new cases; the other 38 have a written reason each. No recording compares a head bump or a
  landing between the players' file and native: a status line.
- **What moved in the pinned files:** no recorded hash of the four old recordings. With main's old questions on the new scene 20 answers and 1 question of the
  sights' cases changed, each at the new piece; 266 made-up rays now ask about another shape, because the list has two more.
- **Lows, in the status file:** two steep ramps back to back or in a V, a gap before one narrower than he is, a platform just under a steep ramp's top, and a
  walkable ramp before a steep one on a box can still throw him or leave him partly in the slope. None stands on the map. For lane 3: the gym has no ramp at
  the limit, and the editor's "Play from here" still stands the pawn on a steep face. **Not carried:** a full stop inside a quote in the hand-over tool, moved
  line numbers in a comment of `gym.ts`, a ramp's axis written twice, `Near::ask` walking its candidates once more, main's old 7.5 cm oddity at a box level
  with a ramp's end, a wrap test that starts its new field at 0.
- **Tests:** 737 Rust tests pass (debug), the six type checks, the gate; 52 of 53 Chromium tests on this head's build (the other, the allocation test, says
  this container draws too fast for its limit, on main too: CI decides). 1,020 page tests pass in a stand-in for the test runner, which cannot run 19 more
  (the same 19 as before this change): CI runs them all.
- **Size and what is not verified:** 1,807 counted lines of the 3,300 stop line; risk tier 1. Not verified: Brave, a real GPU, how the slide feels. The tests
  of Shoot's first half are planted at Slice 1's end. After this, by lane 1's list: ROADS-ROOM, the link simulator, change-set 7.
