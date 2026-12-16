# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 20:12 UTC: step 4 pushed (9d0f326f); next step 5, block and endpoint._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at 9d0f326f, tracking its
own remote branch; draft #131 (his Advisor's). Restarting `claude/nice-hypatia-7u6c9z` needs a force push: forbidden.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2 with a mode byte. Step 1 (d2e236c7): weapon 2 and movement 5 from his Export by the Testlines tool.
Step 2 (5e10dc69): dummies at the target spawns, health in every row, the shot meets cylinders, the falloff, the fall,
`World::down`, the return; recordings made again (before tables unedited). Step 3a (b7e7cc53): the aim meets bodies,
the line short at a body before its point (`on_cylinder`, `BODY_HOLD` 7.5 mm), NC-6 in the room (`aims_dropped`).
441a38bf: three TypeScript pins (CI on step 2). Step 3b (c749be36): the page's copy casts bodies; the sights text
version 2 (3,624 cases); the replay boundary test's header length (88, step 0's slip). CI on c749be36 all green (gate,
smoke, toolchain with the type checks and both browsers). Heap loops at c749be36: every kind 0 bytes, PASS.
Step 4 (9d0f326f): protocol 4: `ShotEvent` hit and damage (a hit exactly with stop 4), `OwnSoldier.health`,
`OtherSoldier` records (slots rising below 48, occupied, no sprint lock, finite, 1 to 47); the room sends them (his
own never, the lock taken out); the race test writes its snapshot again. 687 Rust tests, 596 release, gate PASS.
EA-H1 (for lane-1.md at the close): 47 new narrowings, 19 seen; 28 unseen: 27 feed only a comparison or an f32 store
(a tie shows them), 1 (the squared radius) only for a start within about 2 cm of the round.
Range rename rides here (his Advisor, RANGE-RENAME): range_01..13 to target_01_..13_, range.ts:34, a 13-dummy test.
For rust-reviewer's brief and the PR text: the fuzz floor for the bundle's form, 5 to 3 in 10,000, a re-baseline by the
test's own half rule (his Advisor: fine, name it). The full run gives 6 with movement 5; the debug run 4; main gave 5.
## Steps (each its own green commit, the gate after each)
5. Block and endpoint: rows' health, shots' hit and damage, every snapshot row written (D2); the endpoint takes the
   others into the block and refuses a record of its own slot (the advisor's trap: the codec cannot); sim-wasm mode 1
   (target_ spawns hold dummies; refuses nothing mode 0 accepts; test-scene's target_yard); the range rename.
6. The page: the line's bodies from the newest block's rows (condition 18), the heap test's frame with a body under the
   cursor (condition 19, moved here from 3b), a second colour, the hit cross, the readout's dummy line, one fire.spec
   test, allocation before and after.
7. Recordings (`shoot` with a dummy). 8. The close (rust-reviewer, netcode-architect, security-auditor; SMALL-FIX A).
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content, sim (done): as listed in the plan; `aim.rs` `AimFrom::Body`, `lies_on`; `shot.rs` `on_face`,
  `on_cylinder`, `BODY_HOLD`, `Bodies::aimed_at`, `holds`, `any_holds`; room `aims_dropped`.
- protocol 4 (done): `SHOT_STOP_SOLDIER`, `NO_HIT`, `MAX_SOLDIERS`; `ShotEvent` hit slot, generation, damage;
  `OwnSoldier.health`; `OtherSoldier`, `MAX_OTHERS` (47), `Snapshot.others`, `other_count`, `FLAG_OTHERS`,
  `OTHER_BYTES`, `DecodeError::Hit`, `Slot`, `EncodeError::Others`; room `other_soldier`.
- block: rows' `health`; shots' `hit`, `damage`. sim-wasm: `MODE_LOCAL_TARGETS` (1). devtools: recording `VERSION` 2,
  `Header.mode`, the sights text's body cases (done).
- page: the copy's body cast (done); the line's bodies from the newest block's rows; other rows' readers; a second
  colour; the hit cross (`PLAIN_LINE_HIT`, feel.json's two numbers); the readout's dummy line; one `fire.spec.ts` test.
## Size (re-summed, condition 6)
4,039 counted lines at 9d0f326f (data and generated files left out), against about 5,650 planned and the 7,500 stop
line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Step 5, block and endpoint. Read CI on #131 at 9d0f326f.
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
