# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 18:56 UTC: step 2 pushed (5e10dc69); next step 3, the aim and NC-6._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), at 5e10dc69, tracking its
own remote branch. A new branch: restarting `claude/nice-hypatia-7u6c9z` needs a force push, which CLAUDE.md forbids.
## Done
The plan and the advisor agent's APPROVE on 33 conditions (`.gate/notes/dummy-hit/`, outside git). Step 0 (cdd1d174):
recording format 2 with a mode byte. Step 1 (d2e236c7): weapon 2 and movement 5 from his Export by the Testlines tool;
the rules and the gun take them, each refused by name past its count. Step 2 (5e10dc69): dummies at the target spawns
(rules' targets), health in every row, the shot meets cylinders (`cylinder_t`, one rule `counts`, the grace for level
shots), the falloff, the fall, `come_back` kept in `World::down`, the return; the felled neither move nor push. The
recordings made again: with the new fields left out every tick hashes as main's (before tables unedited). 678 Rust
tests, 588 release, clippy, rustfmt, the built file's check, gate PASS; the recordings and the spread vector replay on
the built Wasm. No draft PR yet, so CI has not run: the TypeScript tests of steps 0 to 2 are unrun (vitest is refused
here). Slip: the four `--freeze` runs of step 1 went through one shell loop with the name in a variable.
For rust-reviewer's brief, a named question: the fuzz run's floor for the bundle's form went from 5 to 3 in 10,000 by
its own rule (half of the full run's 6 with movement 5; the debug run gives 4, main gave 5). A loosened test needs a ruling.
## Steps (each its own green commit, the gate after each)
3. The aim meets bodies (`shot_path` and `aim_point` get the bodies; the page's copy by bits, new vector cases, heap
   frame); NC-6 in the room: an aim on no surface loses its aim only, on its own counter.
4. Protocol 4. 5. Block and endpoint; sim-wasm mode 1. 6. The page. 7. Recordings (`shoot` with a dummy).
8. The close (rust-reviewer, netcode-architect, security-auditor; SMALL-FIX A in each prompt).
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content (done): weapon `damage`, `falloff_start_m`, `falloff_end_m`, `falloff_min_share` (version 2); movement
  `dummy_health`, `dummy_down_time_s`, `hit_cylinder_radius_m`, `hit_cylinder_height_m`, `level_shot_height_grace_m`
  (version 5); the table's nine rows; the page's `WEAPON_NUMBERS` and `MOVEMENT_NUMBERS` grow.
- sim (done): `health.rs` `hundredths`; `come_back.rs` `come_back`, `ComeBack`, `down_units`; `Soldier.health`;
  `Rules` dummy numbers and `targets` (in place of `MatchSetup.targets`: the return reads a dummy's spawn in a tick,
  where only the lent constants are); `RulesError` `DummyHealth`, `DownTime`, `DownTooLong`; `Gun` damage and falloff,
  `GunError` `Damage`, `FalloffEndsBeforeStart`; `shot.rs` `STOP_SOLDIER`, `ShotStop::Soldier`, `Bodies`, `counts`,
  `cylinder_t`, `damage_at`, `Shot.hit`, `Shot.damage`; `World.down`; `soldiers.rs` `TARGET_PREFIX`, `TARGET_TEAM`,
  `MAX_TARGETS`, `Targets`, `target_spawns`. To come: `aim.rs` `AimFrom::Body`, `on_face`, `on_body`.
- protocol 4: `SHOT_STOP_SOLDIER`; `ShotEvent` hit slot, generation, damage; `OwnSoldier.health`; `OtherSoldier`,
  `MAX_OTHERS` (47), `Snapshot.others`, `Snapshot.other_count`, `FLAG_OTHERS`; their refusals. room: `aims_dropped`.
- block: rows' `health`; shots' `hit`, `damage`. sim-wasm: `MODE_LOCAL_TARGETS` (1). devtools: recording `VERSION` 2,
  `Header.mode` (done); body cases in the sights text.
- page: the copy's body cast; the line's bodies from the newest block's rows; other rows' readers; a second colour;
  the hit cross (`PLAIN_LINE_HIT`, feel.json's two numbers); the readout's dummy line; one `fire.spec.ts` test.
## Size (re-summed, condition 6)
2,053 counted lines at 5e10dc69 (8,214 of data and generated files left out), against about 5,650 planned and the
7,500 stop line; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Step 3, the aim meets bodies and NC-6. The board's draft request stands (two steps of TypeScript unrun).
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
