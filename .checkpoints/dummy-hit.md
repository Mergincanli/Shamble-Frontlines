# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 18:19 UTC: step 1 pushed (d2e236c7); next step 2, the simulation._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at d2e236c7, tracking its
own remote branch. A new branch: restarting `claude/nice-hypatia-7u6c9z` needs a force push, which CLAUDE.md forbids.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2 with a mode byte. Step 1 (d2e236c7): weapon 2 and movement 5 from his Export by the Testlines tool
(nine table rows; its check passes); the rules take a dummy's health in hundredths and its time down in units, the gun
its damage and falloff, each refused by name past its count (end before start too). Frozen bundles made again with
`--freeze` (only the two tables moved), every step hash unchanged; spread vector unchanged. 668 Rust tests (+5), clippy,
rustfmt, wasm32, content_bundle check, gate PASS; all four recordings and the spread vector replay on the built Wasm;
a node check of the TypeScript side on the real files (27 checks). No draft PR yet, so CI has not run: the TypeScript
tests of steps 0 and 1 are unrun (vitest is refused here).
Flag for the review pass: the fuzz run's floor for the bundle's form went from 5 to 3 in 10,000 by its own rule (half
of the full run's 6 with version 5; the debug run gives 4, main gave 5). Slip: the four `--freeze` runs went through
one shell loop with the name in a variable (the rule asks for each written file's name spelled out); later runs are
one command each.
## Steps (each its own green commit, the gate after each)
2. Simulation: health in hundredths in the shared row (his own a stand-in, never lowered); `down` in the authority's
   part, in time units; `come_back` (when and where); the shot meets cylinders (other, alive, his own left out);
   falloff by the old game's curve, 3D distance; the grace for level shots only; the dead neither push nor are pushed.
3. The aim meets bodies (`shot_stop` once; the page's copy by bits, new vector cases, heap frame); NC-6 in the room:
   an aim on no surface loses its aim only, on its own counter.
4. Protocol 4. 5. Block and endpoint. 6. The page. 7. Recordings. 8. The close (rust-reviewer, netcode-architect,
   security-auditor; SMALL-FIX A in each prompt).
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content: weapon `damage`, `falloff_start_m`, `falloff_end_m`, `falloff_min_share` (version 2); movement
  `dummy_health`, `dummy_down_time_s`, `hit_cylinder_radius_m`, `hit_cylinder_height_m`, `level_shot_height_grace_m`
  (version 5); the table's nine rows; the page's `WEAPON_NUMBERS` and `MOVEMENT_NUMBERS` grow. (done)
- sim: `health.rs` `hundredths` (added at step 1); `come_back.rs` (`down_units` done; `come_back`, `ComeBack`);
  `Soldier.health`; `Rules` dummy numbers and `RulesError` `DummyHealth`, `DownTime`, `DownTooLong` (done); `Gun`
  damage and falloff and `GunError` `Damage`, `FalloffEndsBeforeStart` (done); `shot.rs` `STOP_SOLDIER`, `Bodies`,
  `damage_at`, `Shot.hit`, `Shot.damage`; `aim.rs` `AimFrom::Body`, `on_face`, `on_body`; `World.down`,
  `MatchSetup.targets`; `soldiers.rs` `TARGET_PREFIX`, `TARGET_TEAM`, `target_spawns`.
- protocol 4: `SHOT_STOP_SOLDIER`; `ShotEvent` hit slot, generation, damage; `OwnSoldier.health`; `OtherSoldier`,
  `MAX_OTHERS` (47), `Snapshot.others`, `Snapshot.other_count`, `FLAG_OTHERS`; their refusals. room: `aims_dropped`.
- block: rows' `health`; shots' `hit`, `damage`. sim-wasm: `MODE_LOCAL_TARGETS` (1). devtools: recording `VERSION` 2,
  `Header.mode` (done); body cases in the sights text.
- page: the copy's body cast; the line's bodies from the newest block's rows; other rows' readers; a second colour;
  the hit cross (`PLAIN_LINE_HIT`, feel.json's two numbers); the readout's dummy line; one `fire.spec.ts` test.
## Size (re-summed, condition 6)
773 counted lines at d2e236c7 (131 of data and generated files left out), against about 5,650 planned and the 7,500
stop line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Step 2, the simulation. Then the board post of step 3 asks again for the draft (two steps of TypeScript unrun).
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
