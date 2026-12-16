# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 23:05 UTC: step 6 pushed (de162464) with the 5b CI fixes (e0146fd4); next step 7._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at de162464, tracking its
own remote branch; draft #131 (his Advisor's). Restarting `claude/nice-hypatia-7u6c9z` needs a force push: forbidden.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2. Step 1 (d2e236c7): weapon 2, movement 5. Step 2 (5e10dc69): dummies, health, hits, falloff, the
fall and the return. Step 3a (b7e7cc53): the aim meets bodies, NC-6. Step 3b (c749be36): the page's copy casts bodies,
sights text version 2; CI all green there. Step 4 (9d0f326f): protocol 4. Step 5a (53e544de): block rows' `health`,
shots' `hit` and `damage` (4,104 bytes, hash 0xc8e3660b); the endpoint aims among the others. Step 5b (a16ac7d8): mode 1
(`MODE_LOCAL_TARGETS`), test-scene's `target_yard` (22, 0, 1), the range's `target_01_..13_`. e0146fd4: three tests that
pinned 5b's old scene and mode (CI's toolchain failed on a16ac7d8 in two; the third was found here). Step 6 (de162464):
every local match is mode 1; other soldiers in a muted brown (0x9c6b4e); a white hit cross (0.15 m, 0.2 s); the line
casts among the newest block's standing others; the readout's dummies (DummyTally, from every block) at the END of the
soldiers' line (a line of its own covered the sights specs' cursor at y 288 in 1280 x 720: measured); fire.spec's dummy
test (walk, cursor by posted rays, hold fire: 13 hits 2-3 ticks apart, the return on the 120th tick).
Checked here for 6: Chromium suite 125 of 126 (the allocation spec refuses this container's 16 fps by its own guard;
printed 257 B a frame, 676 a block, 660 in the link; CI's runner at 3b: 317, 700, 651); unit tests via a vitest
stand-in in Node (`/tmp/.../vitest-shim/`, scratch); heap loops PASS; gate PASS.
EA-H1 (for lane-1.md at the close): 47 new narrowings, 19 seen; 28 unseen: 27 feed only a comparison or an f32 store
(a tie shows them), 1 (the squared radius) only for a start within about 2 cm of the round.
For rust-reviewer's brief and the PR text: the fuzz floor for the bundle's form, 5 to 3 in 10,000, a re-baseline by the
test's own half rule (his Advisor: fine, name it). The full run gives 6 with movement 5; the debug run 4; main gave 5.
## Steps (each its own green commit, the gate after each)
7. Recordings: `shoot` with a dummy (mode 1; the recording's MODES and the Worker's RECORDING_MODES gain 1); walk,
   lane-walk and first-loop checked.
8. The close (rust-reviewer, netcode-architect, security-auditor; SMALL-FIX A); lane-1.md: NC-6, D2, EA-H1, SHOT-VIS.
   PR text: allocation before (main's CI) and after (this head's CI), and the new test's Chromium seconds (28 s here).
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content, sim, protocol 4, block, endpoint, sim-wasm (done): as the commits name them; `Bodies::standing`,
  `MODE_LOCAL_TARGETS`, `Endpoint::new`'s hit size, `take_others`, `write_other`.
- page (done): `standingOthers`, `DummyTally`, `DummyRows`, `OTHER_BODY`, `drawnBody`, `PLAIN_LINE_HIT`,
  `STOP_SOLDIER` (shot/events.ts), `ShotEvents.hitSoldier`, `SightsContent.hitSizeM`.
## Size (re-summed, condition 6)
5,521 counted lines at de162464 (data and generated files left out), against about 5,650 planned and the 7,500 stop
line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Read CI on de162464 (gate, toolchain: the type checks, boundary tests and Playwright have not run in CI since 3b).
Then step 7.
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
