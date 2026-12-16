# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 18:30 UTC: step 0 pushed (cdd1d174); next step 1, the content._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December, so READY by about 19 December. Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7), tracking its own remote
branch. A new branch: restarting `claude/nice-hypatia-7u6c9z` needs a force push, which CLAUDE.md forbids.
## Done
The plan (`.gate/notes/dummy-hit/plan.md`) and the advisor agent's APPROVE on 33 conditions
(`.gate/notes/dummy-hit/advisor-plan.md`), both outside git. Step 0 (cdd1d174): recording format 2 with a mode byte,
both readers take the header's mode, every recording written again (hashes files: first line only); 663 Rust tests,
clippy, rustfmt, wasm32, the gate PASS; the Worker's reader replays every recording on the built Wasm here. The test
that `shoot` replayed alone fails at its first differing step waits for step 7 (`shoot` with a dummy). No draft PR yet,
so CI has not run on this branch (CI-DIET: pushes to a branch run nothing).
## Steps (each its own green commit, the gate after each)
0. Recording format 2 with a mode byte (condition 1): both readers take the header's mode; every recording anew.
1. Content: weapon 2, movement 5, no migrations (VERSION-RULE); the Export's own names, a dummy's (condition 3);
   the Testlines table's rows (`content/source/`: his typed go for the exact head, SOURCE-GO (a)).
2. Simulation: health in hundredths in the shared row (his own a stand-in, never lowered); `down` in the authority's
   part, in time units; `come_back.rs`; the shot meets cylinders (one rule: other, alive, his own left out); falloff by
   the old game's curve, 3D distance; the grace for level shots only; the dead neither push nor are pushed.
3. The aim meets bodies (`shot_stop` once; the page's copy by bits, new vector cases, heap frame); NC-6 in the room:
   an aim on no surface loses its aim only, on its own counter.
4. Protocol 4. 5. Block and endpoint. 6. The page. 7. Recordings. 8. The close (rust-reviewer, netcode-architect,
   security-auditor; SMALL-FIX A in each prompt).
## Symbols to add (condition 5; the close checks the diff against it); none removed
- content: weapon `damage`, `falloff_start_m`, `falloff_end_m`, `falloff_min_share` (version 2); movement
  `dummy_health`, `dummy_down_time_s`, `hit_cylinder_radius_m`, `hit_cylinder_height_m`, `level_shot_height_grace_m`
  (version 5); the table's nine rows; the page's `WEAPON_NUMBERS` and `MOVEMENT_NUMBERS` grow.
- sim: `come_back.rs` (`come_back`, `ComeBack`); `Soldier.health`; `Rules` dummy numbers; `Gun` damage and falloff;
  `shot.rs` `STOP_SOLDIER`, `Bodies`, `damage_at`, `Shot.hit`, `Shot.damage`; `aim.rs` `AimFrom::Body`, `on_face`,
  `on_body`; `World.down`, `MatchSetup.targets`; `soldiers.rs` `TARGET_PREFIX`, `TARGET_TEAM`, `target_spawns`.
- protocol 4: `SHOT_STOP_SOLDIER`; `ShotEvent` hit slot, generation, damage; `OwnSoldier.health`; `OtherSoldier`,
  `MAX_OTHERS` (47), `Snapshot.others`, `Snapshot.other_count`, `FLAG_OTHERS`; their refusals. room: `aims_dropped`.
- block: rows' `health`; shots' `hit`, `damage`. sim-wasm: `MODE_LOCAL_TARGETS` (1). devtools: recording `VERSION` 2,
  `Header.mode`; body cases in the sights text.
- page: the copy's body cast; the line's bodies from the newest block's rows; other rows' readers; a second colour;
  the hit cross (`PLAIN_LINE_HIT`, feel.json's two numbers); the readout's dummy line; one `fire.spec.ts` test.
## Size (re-summed, condition 6)
About 5,650 counted lines against 7,500; the count is posted at 6,375; at 7,500 stop and ask his Advisor.
## Next
Step 1, the content (board posts of the plan's approval, DUMMY-SPAWN and the come-back seam are done).
## Open questions for Mustafa
None. To come: his typed go for the exact head (SOURCE-GO), his Brave list (in the advisor notes), his merge go.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
