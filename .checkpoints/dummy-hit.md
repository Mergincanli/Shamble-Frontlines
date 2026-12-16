# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 21:45 UTC: step 7 pushed (434d8343) with step 6's CI fix (389cf746); next the close._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at 434d8343, tracking its
own remote branch; draft #131 (his Advisor's). Restarting `claude/nice-hypatia-7u6c9z` needs a force push: forbidden.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2. Step 1 (d2e236c7): weapon 2, movement 5. Step 2 (5e10dc69): dummies, health, hits, falloff, the
fall and the return. Step 3a (b7e7cc53) and 3b (c749be36): the aim meets bodies, NC-6, the page's copy, sights text 2.
Step 4 (9d0f326f): protocol 4. Step 5a (53e544de): block rows and the endpoint among the others. Step 5b (a16ac7d8):
mode 1, test-scene's `target_yard` (22, 0, 1), the range's `target_01_..13_`. e0146fd4: three tests that pinned 5b.
Step 6 (de162464): every local match mode 1; others drawn muted brown (0x9c6b4e); a white hit cross (0.15 m, 0.2 s);
the line among the newest block's standing others; the readout's dummies (DummyTally) at the END of the soldiers' line
(a line of its own covered the sights specs' cursor at y 288 in 1280 x 720: measured); fire.spec's dummy test.
389cf746: content.test.ts's `made` takes a movement key (CI's tsc, TS2345; CI had passed units, builds, boundary).
Step 7 (434d8343): `shoot` frozen anew (+ target_yard only) and made anew in mode 1 (1,396 steps): to 8 m south of the
dummy, 13 hits of 800 (the 13th on step 26), the return on the 120th tick; shoot_fires.rs checks every shot among the
bodies met; the old route alone gives his row bit for bit and main's hashes of before (recordings.rs keeps `shoot`).
Checked here: Chromium suite 125 of 126 at step 6 (the allocation spec refuses this container's 16 fps by its own
guard: 257 B a frame, 676 a block, 660 in the link; CI's runner at 3b: 317, 700, 651); at 7 the replay, rules and
paced specs (12); boundary tests 58; devtools tests; units through a vitest stand-in (scratch); gate PASS.
EA-H1 (for lane-1.md at the close): 47 new narrowings, 19 seen; 28 unseen: 27 feed only a comparison or an f32 store
(a tie shows them), 1 (the squared radius) only for a start within about 2 cm of the round.
For rust-reviewer's brief and the PR text: the fuzz floor for the bundle's form, 5 to 3 in 10,000, a re-baseline by the
test's own half rule (his Advisor: fine, name it). The full run gives 6 with movement 5; the debug run 4; main gave 5.
## Steps
8. The close: CI green on 434d8343 first (the specs' type check and Playwright have not run in CI since 3b); lane-1.md
   (NC-6, D2, EA-H1, SHOT-VIS); one review pass (reviewers per the advisor's conditions; SMALL-FIX A); one fix pass;
   CI; the advisor agent's look; the card out of the tree; READY. PR text: allocation before (main's CI) and after
   (this head's CI), the new test's Chromium seconds (28 s here), the defaults for his veto, the Brave list.
## Symbols added (condition 5; the close checks the diff against it); none removed
- content, sim, protocol 4, block, endpoint, sim-wasm: as the commits name them; `Bodies::standing`,
  `MODE_LOCAL_TARGETS`, `Endpoint::new`'s hit size, `take_others`, `write_other`; devtools `MODE_TARGETS`.
- page: `standingOthers`, `DummyTally`, `DummyRows`, `OTHER_BODY`, `drawnBody`, `PLAIN_LINE_HIT`, `STOP_SOLDIER`
  (shot/events.ts), `ShotEvents.hitSoldier`, `SightsContent.hitSizeM`.
## Size (re-summed, condition 6)
5,786 counted lines at 434d8343 (data and generated files left out), against about 5,650 planned and the 7,500 stop
line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Read CI on 434d8343. Then the close (step 8).
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
