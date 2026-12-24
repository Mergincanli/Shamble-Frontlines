# Card: slopes and the end of Walk (his order of 11 December), lane 1, Builder V11. Last version
Branch: claude/slopes-179806893319224, from main fd7e416f. Built, reviewed once, fixed once; Walk's planted breaks and the verifier done.
Next: this card leaves the tree in the next commit; his Advisor opens the draft from that head; CI; the advisor agent's look; READY.
Command rules (his, for builder chats): (1) files change with Edit and Write, never sed -i, one written file per shell command; (2) a
file written in a shell command by its full path, no variable, substitution or wildcard in it; (3) writing and reading in separate
calls; (4) git and gh always start their own command; (5) when the guard still asks about ordinary source, tests, content, docs or
notes, rewrite the command in this form. A real change to a kit or gate file still asks him.
Open questions for Mustafa: none.
## The pull request's text
- **Merges only on Mustafa's typed go for its exact head:** his words of 9 December name "slopes' row" (`docs/DECISIONS.md`, GUN-WORK's entry, item 8). The
  row is `slope_limit_deg` 45, held as his word in `testlines.mjs`; no file under `content/source/` changes. His SLOPE-WHERE and SLOPE-SCENE words of 29
  November are entered in `docs/DECISIONS.md` here.
- **What it does:** a ramp steeper than 45 degrees is no floor any more. He stops at its foot as at a wall, cannot walk up it or stand on it, and slides down
  it when he comes off its top (his SLOPE-WHERE (b)). A new steep piece stands in the yard: 1.5 m high over 1 m, with a platform behind it, at x 57 to 61, z 8
  to 12. It ends Walk. Also fixed, from main: he was caught for a tick at the ridge of the house roof, and a lone ramp could be run through from behind. The
  top end of every ramp now follows one rule.
- **Defaults for his veto:** (1) 45 degrees, his number, stands in the movement table (version 6). (2) His body stops at the foot, not his centre: otherwise
  he stands up to 0.6 m deep in the drawn face. (3) A steep lip no higher than a step (0.55 m) is still stepped over when it is shorter than 0.4 m with floor
  behind it; a longer one is now a wall (before, he walked up it). (4) A jump still carries him over the face, onto the platform or past it. (5) The face
  looks away from the resting camera, so he sees it only with the camera turned. (6) The slide has no pose: he stays upright, feet up to 0.43 m off the face.
- **To try in Brave, in the yard:** turn the camera about half a turn first (drag with the middle mouse button), or the platform hides the face. (1) Walk into
  the face from below: he stops at its foot. (2) Jump onto the platform and step slowly off over the face: he slides to the foot. (3) Run off at full speed:
  he flies over it. (4) Try to stand on the face or walk up it: he cannot. (5) Up and down both house roofs. (6) Sprint over a roof's ridge: no hitch.
- **Pictures,** three sheets sent in Builder V11's chat: slopes-before-after.png (the yard before and after, the aim sideways and toward the camera; from a
  copy of the map that starts him beside the piece), slopes-the-face.png (him at the steep side's foot and halfway down; the real map, the walk recording),
  slopes-beside-the-old-ramps.png. The art-director's review stands in for the Brave check: APPROVE, nothing drawn wrong that main does not have. The page's
  drawing code is unchanged.
- **How it is proven:** an independent prototype, written from the rule's words and never shown the game's code, gives the same positions bit for bit in every
  pinned table, the review's fixes included. The walk recording grew by 773 steps: a roof's ridge, into the piece, onto it, slowly off, off at full speed.
- **Where he stops (the table the plan promised):** 106 runs at six places, both ways round, at 6.3, 9.6 and 13.3 m/s. Never inside a shape. Walked straight
  in, he stops with his centre 0.40 m before the foot (6 of 6). Dropped onto the face he ends at the foot, or on the platform within 5 cm of its edge. Run off
  at full speed he lands 1.6, 2.7 and 4.1 m before the foot.
- **Review pass:** engine-architect APPROVE, netcode-architect and rust-reviewer REVISE. One High: a wall at a steep ramp's foot let him through when he came
  down the ramp; closed, with a test, and its finder's one look says it holds (nobody through in 75,000 made-up layouts). Six Mediums fixed in the same pass.
  In the code: he bounced on a low box's edge before such a ramp; he was thrown up to 0.70 m aside when he left the face over its side edge (now at most 0.35
  m, what a plain box does); getting over a low steep lip depended on where he started. In the texts: a status line for lane 3, a count of changed answers,
  and the missing entry of his SLOPE-WHERE and SLOPE-SCENE words.
- **The end of Walk, planted breaks:** each of the 439 tests of Walk that had no plant yet is failed by a break: made-up one-line changes for most (655 in
  Rust, 2,709 in the page), and by hand 59 in Rust, 16 in the page, 25 in the browser, 8 in WebAssembly alone and 4 others. A test leaves the made-up run
  after two breaks, so it shows that each test notices something, not how many breaks go unseen. For 36 tests the run had only broken their set-up; the
  verifier's reruns and breaks fail those at a real check, and 5 tests my list had missed. One blind test is mended: the street test passed with a camera that
  does not trail him.
- **The verifier, once:** FAIL on the plan's list of names alone (seven it lacked, now named), no code change asked; the advisor agent ruled it closed. What
  it ran holds: its own harness on the rule (6 of 6 here, 0 of 6 on main), 360,000 random ticks at the piece, both roofs' ridges, the old hashes.
- **What the breaks found:** 12 of 14 breaks in the state's bytes went unnoticed by every test; one new test catches them all. EA-H1 (the page's copy of the
  aim's maths): 95 of 133 single roundings are now noticed, with 27 new cases; the other 38 have a written reason each. No recording compares a head bump or a
  landing between WebAssembly and native: a status line.
- **What moved in the pinned files:** no recorded hash of the four old recordings. With main's old questions on the new scene 20 answers and 1 question of the
  sights' cases changed, each at the new piece; 266 made-up rays now ask about another shape, because the list has two more.
- **Lows, in the status file:** two steep ramps back to back or in a V, a gap before one narrower than he is, a platform just under a steep ramp's top, and a
  walkable ramp before a steep one on a box can still throw him or leave him partly in the slope. None stands on the map. For lane 3: the gym has no ramp at
  the limit, and the editor's "Play from here" still stands the pawn on a steep face. **Not carried:** a full stop in a quote (hand-over tool), old line
  numbers in a comment (`gym.ts`), a ramp's axis written twice, `Near::ask`'s second walk over its candidates, main's 7.5 cm oddity at a box level with a
  ramp's end, a wrap test's start at 0.
- **Tests:** 737 Rust tests pass (debug), the six type checks, the gate; 52 of 53 Chromium tests on 777de46c's build, texts only since (the other, the
  allocation test, says this container draws too fast for its limit: CI decides). 1,020 page tests pass in a stand-in for the test runner, which cannot run 19
  more (the same 19 as before this change): CI runs them all.
- **Size and what is not verified:** 1,807 counted lines of the 3,300 stop line; risk tier 1. Not verified: Firefox before CI, Brave, a real GPU, how the
  slide feels. The tests of Shoot's first half are planted at Slice 1's end. After this, by lane 1's list: ROADS-ROOM, the link simulator, change-set 7.
