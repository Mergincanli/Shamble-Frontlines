# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 23:30 UTC: the fix pass pushed (ad0d91ff), main taken in (2cf21e68)._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b, at 2cf21e68 (main 463254e2, #129, merged in), tracking its own
remote branch; draft #131 (his Advisor's). Restarting `claude/nice-hypatia-7u6c9z` needs a force push: forbidden.
## Done
Steps 0 to 7 (cdd1d174 to 434d8343, with e0146fd4 and 389cf746): recording format 2; weapon 2, movement 5; dummies,
health, hits, falloff, the fall and the return; the aim meets bodies, NC-6, the page's copy (sights text 2); protocol
4; block rows, the endpoint among the others; mode 1 and the yard's target; the page (others brown, a white hit
cross, the readout's dummies); `shoot` made anew with the yard's dummy. CI green on 434d8343 (Chromium 126 of 126,
12.3 min; the dummy test 30.4 s; allocation 309 B a frame, 674 a block, 23,170 B/s; main 22c5609b: 289, 720, 24,326).
Step 8, the close: lane-1.md (b6b98b5b); one review pass (security-auditor, netcode-architect, rust-reviewer: all
REVISE, no Critical or High; notes in `.gate/notes/dummy-hit/`); the one fix pass, every finding a real defect fixed:
- ad0d91ff: NC-6 counts only the copy the queue takes (SA-1, NC-2, RR-2); a lifted aim at a ramp's foot is taken and
  one inside a shape is not (NC-1, RR-1); the round's root term as a r^2 - cross^2 in the simulation and the page's
  copy (RR-3): honest aims from 150 m back hold; sights text, shoot.hashes made anew.
- 49f65d48: the sights' line meets the newest block's soldiers (NC-3).
- 58f15716: the lying-peer tests reach the others and the dummies (SA-2, NC-4, RR-4); a no-memory tick with the dummy
  falling; the Lows that are real defects; lane-1.md (EA-H1 49/31, NC-6-WALK, NC-6-SEEN, the receipt cost line).
Checked here on the fix pass: Rust 694 tests (debug) and 603 (release) pass; clippy native and wasm32 clean; fmt;
recordings and vector checks; 331 page tests through the stand-in; gate PASS before and after main came in.
NC-6's receipt cost, measured here in release: 9 us a datagram of 8 aims on nothing, 19 us lifted 1 cm, 0.23 us none.
## Steps
8. Left: CI green on 2cf21e68; the card's last version with the PR text; the card out of the tree (that commit runs
   CI); the advisor agent's look at that head (a general agent reading main's advisor.md, which changed after this
   session began); READY with needs-musti (his typed go: content/source/, and the open security lines).
## Symbols added (condition 5); none removed
- content, sim, protocol 4, block, endpoint, sim-wasm: as the commits name them; `Bodies::standing`,
  `MODE_LOCAL_TARGETS`, `Endpoint::new`'s hit size, `take_others`, `write_other`; devtools `MODE_TARGETS`.
- page: `standingOthers`, `DummyTally`, `DummyRows`, `OTHER_BODY`, `drawnBody`, `PLAIN_LINE_HIT`, `STOP_SOLDIER`
  (shot/events.ts), `ShotEvents.hitSoldier`, `SightsContent.hitSizeM`; `AimLine.update`'s `newest`.
## Size
6,299 counted lines at 2cf21e68 (data and generated files left out), under 6,375 (no count post) and the 7,500 line.
## Next
Read CI on 2cf21e68; then the PR text, the card out, the advisor's look, READY.
## Open questions for Mustafa
None. To come: his Brave list and his typed go on the exact head (SOURCE-GO; SECURITY-LOW (a)).
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`. Reviewers'
build folders under `.gate/` (rr-*, sec-*, nc-*) are left: the rust-reviewer was refused their removal.
