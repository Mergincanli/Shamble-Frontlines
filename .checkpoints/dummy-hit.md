# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 20:37 UTC: step 5 pushed (5a 53e544de, 5b a16ac7d8); next step 6, the page._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at a16ac7d8, tracking its
own remote branch; draft #131 (his Advisor's). Restarting `claude/nice-hypatia-7u6c9z` needs a force push: forbidden.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2. Step 1 (d2e236c7): weapon 2, movement 5. Step 2 (5e10dc69): dummies, health, hits, falloff, the
fall and the return. Step 3a (b7e7cc53): the aim meets bodies, NC-6. 441a38bf: three TypeScript pins. Step 3b
(c749be36): the page's copy casts bodies; sights text version 2 (3,624 cases); CI all green there; heap loops PASS.
Step 4 (9d0f326f): protocol 4 (a shot's hit and damage only with stop 4, his health, other soldiers). Step 5a
(53e544de): block rows' `health`, shots' `hit` and `damage` (4,104 bytes, hash 0xc8e3660b by a second implementation);
every snapshot soldier has his row (D2 closes: a lane-1.md line at the close); the endpoint aims among the others
(`Bodies::standing`) and refuses a record in its own slot. Step 5b (a16ac7d8): `MODE_LOCAL_TARGETS` (1); test-scene's
`target_yard` at (22, 0, 1) facing 270; the range's targets renamed `target_01_..13_`; a boundary test plays the range
with 13 dummies. 691 Rust tests, gate PASS; the Worker still asks for mode 0 until step 6.
EA-H1 (for lane-1.md at the close): 47 new narrowings, 19 seen; 28 unseen: 27 feed only a comparison or an f32 store
(a tie shows them), 1 (the squared radius) only for a start within about 2 cm of the round.
For rust-reviewer's brief and the PR text: the fuzz floor for the bundle's form, 5 to 3 in 10,000, a re-baseline by the
test's own half rule (his Advisor: fine, name it). The full run gives 6 with movement 5; the debug run 4; main gave 5.
## Steps (each its own green commit, the gate after each)
6. The page: the Worker asks for `MODE_LOCAL_TARGETS` (page and Play); the other rows drawn in a second colour; the
   line's bodies from the newest block's rows (condition 18; test: one ray, one block, equal cm with the endpoint);
   the heap test's frame with a body under the cursor (condition 19); the hit cross (feel.json's two numbers) in the
   plain-line buffer; the readout's dummy line; one fire.spec test; allocation before and after.
7. Recordings: `shoot` with a dummy (mode 1; the recording's MODES and the Worker's RECORDING_MODES gain 1).
8. The close (rust-reviewer, netcode-architect, security-auditor; SMALL-FIX A); lane-1.md: NC-6, D2, EA-H1, SHOT-VIS.
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content, sim, protocol 4, block, endpoint, sim-wasm (done): as the commits name them; `Bodies::standing`,
  `MODE_LOCAL_TARGETS`, `Endpoint::new`'s hit size, `take_others`, `write_other`.
- page: the copy's body cast (done); the line's bodies from the newest block's rows; other rows' readers; a second
  colour; the hit cross (`PLAIN_LINE_HIT`, feel.json's two numbers); the readout's dummy line; one `fire.spec.ts` test.
## Size (re-summed, condition 6)
4,631 counted lines at a16ac7d8 (data and generated files left out), against about 5,650 planned and the 7,500 stop
line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Step 6, the page. Read CI on #131 (9d0f326f's toolchain was cancelled by the next push; 53e544de's and a16ac7d8's).
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
