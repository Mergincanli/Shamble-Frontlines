# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 23:50 UTC: its last version, with the pull request text; next the card out._
## Goal
A dummy stands in the yard; he shoots it: 8 of its 100 health a hit (less with distance), at zero it falls, 4 s later it
stands again. NC-6 closes for standing bodies. Stop line 7,500 counted lines; merged by 22 December (READY about 19 December).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` at 2cf21e68 (main 463254e2 merged in): gate, smoke and toolchain green there. Draft #131.
## Done
Steps 0 to 7; lane-1.md; one review pass (security-auditor, netcode-architect, rust-reviewer); the one fix pass (ad0d91ff,
49f65d48, 58f15716); main taken in. Notes outside git: `.gate/notes/dummy-hit/`.
## Next
The card out of the tree (that commit runs CI); the advisor agent's look at that head (a general agent reading main's
advisor.md); READY with needs-musti.
## Open questions for Mustafa
None. To come: his Brave check and his typed go on the exact head (SOURCE-GO; SECURITY-LOW (a)).
## PR text
- His go is needed: this pull request changes content/source/ (SOURCE-GO: nine rows of his Export in testlines-table.json: the
  gun's damage and falloff, the dummy's health and time down, the hit cylinder, a level shot's grace), and security lines stay open.
- What it does: a dummy stands on every spawn whose id begins target_ (the test scene's yard: target_yard at 22, 0, 1; the level
  tool's range: 13). A hit takes 8 of its 100 health, less past 15 m (a fifth at 35 m); at 0 it falls, 4 s later it stands again.
- He aims at a body and the shot goes there: the aim and the shot meet standing bodies on the server, in the client and in the
  page's line alike (equal to the bit over 3,624 cases).
- On the page: other soldiers in a muted brown, his own grey; a small white cross where a shot hits, for 0.2 s; the development
  readout counts the dummies' falls and returns.
- Security: NC-6 closed for standing bodies (the server blanks an aim on no floor, face or standing body). Open in lane 1's
  status: moving bodies, walkers and a pushed dummy (NC-6-WALK); no check the camera saw the point, and the oracle a visibility
  filter will open (NC-6-SEEN); every soldier and hit to every client (SHOT-VIS); NC-6's receipt cost for Slice 3's rate limit
  (measured here: 9 µs a datagram of 8 aims on nothing, 19 µs lifted 1 cm, at 512 boxes and 15 dummies).
- Under the hood: protocol 4; the block 4,104 bytes; recordings name their mode; `shoot` made anew with the yard's dummy, and its
  old route alone still gives main's hashes.
- Defaults for his veto: dummies on target_ spawns in every local match and Play (DUMMY-SPAWN (c)); target_yard's spot; the
  brown; the white cross and its 0.2 s; the 0.6 m level-shot grace; the falloff's curve, distance and rounding; his own health
  100 (a stand-in); a dummy can be pushed; a down dummy cannot be hit; red where a body stops the line; the hit cylinder's 0.3 m radius;
  no crosshair; the dummies' own team; no art-director look.
- His Brave check: (1) walk east about 40 m to the yard: a brown dummy stands there; (2) aim at it: the line ends on it, not red;
  hold the left button: a white cross at each hit, it falls after about a second, lies 4 s, stands again; (3) back off past
  15 m: it takes more hits; (4) the level tool's Play on the range: 13 dummies on their targets.
- Review pass: security-auditor, netcode-architect and rust-reviewer, each REVISE, no Critical or High. The fuzz floor his
  Advisor named (content's bundle form, 5 to 3 in 10,000 by the test's own half rule): the rust-reviewer finds it sound, no
  coverage lost (both error kinds still reached; most of the drift predates this pull request).
- Fixed in the one fix pass, all real defects: an honest aim at a ramp's foot was blanked (NC-1, RR-1); the blanked-aim count
  counted repeated copies (SA-1, NC-2, RR-2); from far cameras the body's hold was smaller than the cast's own f32 error (RR-3:
  the root term rewritten in the simulation and the page's copy, the sights text and shoot hashes made anew); the line read the
  frame's block, not the newest (NC-3); the lying-peer tests now reach the others and the dummies (SA-2, NC-4, RR-4).
- Lows, not carried: a hit rides once inside its shot, so online a lost snapshot loses its cross (ADR 0001 part 6 resends hits);
  past 38 other soldiers a snapshot passes the 1,150 B datagram (no baseline yet); NC-6 judges every received copy, and judging
  only queued copies would cut its cost; the native sights model adds no check of the body cases of its own.
- Tests: Rust 694 (debug) and 603 (release); the page's 530 unit tests and 52 boundary tests in CI; Chromium 126 of 126 in
  12.3 min (the dummy test 30.7 s; main: 125 in 11.8 min); Firefox 9 of 9.
- Allocation, the spec's walking window on GitHub's runner: main 289 B a frame, 720 a block, 24.3 kB a second; this head 275,
  686, 23.3 kB. With the dummy on screen and crosses live (8 s of held fire, two runs here): no rise a frame, 15 to 27 B more a
  block, 0.8 to 2.5 % more for the whole page. The line's heap loop with a dummy under the cursor: 0 bytes.
- Not verified: Firefox's fire test (Firefox runs only the rules and replay specs), a real GPU, his eyes and ears.
- Size: 6,299 counted lines of the 7,500 stop line (about 5,650 planned); the Wasm 376,058 B against main's 351,409 (+7.0 %).
  The gun tuning panel is the next pull request.
