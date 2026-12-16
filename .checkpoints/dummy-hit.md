# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-17 00:05 UTC: the look's REVISE (AL-1) on b7b524e0; one question open._
## Goal and branch
A dummy he shoots: 8 of its 100 health a hit (less from far off), at 0 it falls, 4 s later it stands again; NC-6 closed
for standing bodies. `claude/dummy-hit-179744027613707` at b7b524e0 (the card out; gate, smoke, toolchain green). Draft #131.
## Done
Steps 0 to 7; lane-1.md; the one review pass; the one fix pass (ad0d91ff, 49f65d48, 58f15716); main in (2cf21e68); the
card's earlier last version 21026d75; the advisor agent's look at b7b524e0 (a general agent on main's advisor.md): REVISE.
## Open question (AL-1-FIX, to his Advisor)
The look's AL-1 (High): three comments call DUMMY-SPAWN (c), a default for his veto, his: crates/sim-wasm/src/lib.rs:26
and :648, packages/sim-worker/src/worker.ts:49. Everything else holds (its note: fixes bite, 694 + 603 tests, gate, CI).
advisor.md: a High open after the fix pass stops the change-set and goes to Mustafa. (a) fix the 3 comment lines now,
no new review; the PR text below takes the look's corrections a to e; the next look checks only that diff and CI on
the new head (my pick, the look's too). (b) hold for his word. Next, on (a): the 3 lines, gate, this card's last
version, the card out (its CI), the look on that head, READY with needs-musti.
## PR text (the head it names is AL-1's new head)
- His go is needed: this pull request changes content/source/ (SOURCE-GO: nine rows of his Export, build 4c34e750, in
  testlines-table.json: the gun's damage and falloff, the dummy's health and time down, the hit cylinder, a level shot's
  grace), and security lines stay open in lane 1's status.
- What it does, on his answers of 30 November (HIT-SHAPE, COME-BACK, SANDBOX-RULES, VISION-USE, all (a)): a dummy stands on
  every spawn whose id begins target_ (the test scene's yard: target_yard at 22, 0, 1; the level tool's range: 13). A hit
  takes 8 of its 100 health, less past 15 m (a fifth at 35 m); at 0 it falls, 4 s later it stands again at its spot.
- He aims at a body and the shot goes there: the aim and the shot meet standing bodies on the server, in the client and in
  the page's line alike (equal to the bit over 3,624 cases).
- On the page: other soldiers in a muted brown, his own grey; a small white cross where a shot hits, for 0.2 s; the readout
  counts the dummies' falls and returns. Renders (development page, Chromium's software renderer; main's yard has no dummy):
  the brown dummy standing near his grey soldier, the readout at 6 falls and 6 returns; the dummy on its side after a
  felling hit, the white cross and the tracer at it.
- Security: NC-6 closed for standing bodies (the server blanks an aim on no floor, face or standing body). Open in lane 1's
  status: moving bodies, walkers and a pushed dummy (NC-6-WALK); no check the camera saw the point, and the oracle a
  visibility filter will open (NC-6-SEEN); every soldier and hit to every client (SHOT-VIS); NC-6's receipt cost for Slice
  3's rate limit (measured here: 9 µs a datagram of 8 aims on nothing, 19 µs lifted 1 cm, at 512 boxes and 15 dummies).
- Under the hood: protocol 4; the block 4,104 bytes; recordings name their mode; `shoot` made anew with the yard's dummy,
  and its old route alone still gives main's hashes.
- Defaults for his veto: dummies on target_ spawns in every local match and Play (DUMMY-SPAWN (c)); target_yard's spot; the
  brown; the white cross and its 0.2 s; the 0.6 m level-shot grace; the falloff's curve, distance and rounding; his own
  health 100 (a stand-in); a dummy can be pushed; a down dummy cannot be hit; the line on a body (its end, the upright
  mark); red where a body stops the line; the hit cylinder's 0.3 m radius; no crosshair; the dummies' own team; no
  art-director look. Step 6's commit message (de162464) calls DUMMY-SPAWN his: the squash message leaves that out.
- Brave list, on the preview: (0) the head the link names is this one; (1) walk east about 40 m to the yard: a brown dummy
  stands there; (2) aim at it: the line ends on it, not red; hold the left button: a white cross at each hit, it falls after
  about a second, lies 4 s, stands again; (3) back off past 15 m: it takes more hits; (4) the level tool's Play on the
  range: 13 dummies on their targets. All pass: "merge #131".
- Review pass: security-auditor, netcode-architect, rust-reviewer, each REVISE, no Critical or High. The fuzz floor his
  Advisor named (the bundle's form, 5 to 3 in 10,000 by the test's own half rule): sound, no coverage lost (rust-reviewer).
- Fixed in the one fix pass, the real defects: an honest aim at a ramp's foot was blanked (NC-1, RR-1); the blanked-aim
  count counted repeated copies (SA-1, NC-2, RR-2); from far cameras a body's hold was smaller than the cast's own f32
  error (RR-3: the root term rewritten in both casts, data made anew); the line read the frame's block, not the newest
  (NC-3); and the test gaps: the lying-peer tests reach the others and the dummies (SA-2, NC-4, RR-4). At the look: AL-1.
- Lows, not carried: a hit rides once inside its shot, so online a lost snapshot loses its cross (ADR 0001 part 6 resends);
  from 38 other soldiers a snapshot passes the 1,150 B datagram (no baseline yet); NC-6 judges every received copy (judging
  only queued copies would cut its cost); the native sights model adds no check of the body cases of its own.
- Tests: Rust 694 (debug) and 603 (release); the page's 530 unit tests and 52 boundary tests in CI; Chromium 126 of 126 in
  12.3 min (the dummy test 30.7 s; main at 22c5609b: 125 in 11.8 min); Firefox 9 of 9.
- Allocation, the spec's walking window on GitHub's runner: main at 22c5609b 289 B a frame, 720 a block, 24.3 kB a second;
  this code in two runs (2cf21e68, b7b524e0) 275 and 303, 686 and 712, 23.3 and 24.3 kB. Dummy on screen, crosses live
  (8 s of held fire, two runs here): no rise a frame, 15 to 27 B more a block. The line's heap loop on a dummy: 0 bytes.
- Not verified: Firefox's fire test (Firefox runs only the rules and replay specs), a real GPU, his eyes and ears.
- Size: 6,299 counted lines of the 7,500 stop line (about 5,650 planned); the Wasm 376,058 B against main's 351,409
  (+7.0 %). The gun tuning panel is the next pull request.
