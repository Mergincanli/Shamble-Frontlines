# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-10 16:42 UTC: the trigger's step 3 (the simulation: the weapon in the soldier's row, the fire button, the trigger's step) is in the commit that holds this card. It was built and green on 9 December about 22:30 UTC; a usage cut held its commit and push until now._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 3da1ecac is in it, by the
merge 0e3a26a8). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name); the start
folder stays at main 11c1077f. **Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: 29fec40defecbb9af864f4c10bd79cc873d7d0bd (step 2b).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1, 2a, 2b are done:** c9e92f57 the
  weapon kind; 4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun.
- **Step 3 is done: the simulation holds the weapon.** `crates/sim/src/weapon.rs` (new): the gun's rules from the
  weapon table in whole time units (`Gun::take`; a table no tick can count is refused by name, `GunError`), the
  weapon's state (10 bytes closing the soldier's row: gun, flags, gap, wait, rounds, reload), and its step: the
  fire button held or pressed fires; many presses in a tick are one; a click is kept when at most 0.15 s of the gap
  is left, and always in the wait after a sprint; a held or kept fire ends a sprint that tick and the gun waits out
  the sprint's end; the gap carries what a tick leaves (his SMG: 833 shots in 1,800 ticks). `BUTTON_FIRE` is 7; a
  press takes the aim of its own command. A match's rules carry its gun (`Rules.gun`; `CreateError::Gun` in
  `crates/sim-wasm/src/lib.rs`; ten checks: seed, mode, content, map, soldier, one weapon document, world, rules,
  gun, padding). A shot leaves no trace yet. `ROW_BYTES` 70, the shared state 3,382 bytes, the whole 3,414.
- **The recordings are made anew** by `make_recordings`: each `.rec` and bundle is unchanged; each `.hashes` moved
  in its tick lines; each `.vector.txt` gained 288 lines (the weapon's six names a row, at rest at tick 900).
  **The proof that nothing else moved** (`crates/devtools/tests/recordings.rs`): with the weapon's six fields left
  out of the canonical bytes, every tick's two hashes of all three recordings are those of before, and the fields
  left out were not zero on 409 ticks of `walk` (the one that sprints). `world.rs` holds its known answers the
  same way (`before_the_weapon`). The Wasm replay gives the new `.hashes` too (the boundary tests).
- **Evidence:** CI's toolchain steps run locally all pass, and the gate; of the browser specs 113 pass and one
  refuses to judge here, `packages/e2e/tests/skeleton/allocation.spec.ts:146`, as on main's own build (not
  ALLOC-FLAKE's line, 166). CI on #123 is the judge of the pushed head.
- **The count after step 3: 2,635 of 6,600 (39.9 %)**; data and generated lines left out: 6,733. The rule (his
  Advisor's answer): added lines of `git diff --numstat`, main 3da1ecac to the head, under `crates` and `packages`,
  less data and generated files (a hand-written fixture counts); both numbers are posted. Posted at 5,610 (85 %);
  at 6,600 building stops and his Advisor is asked. No test is cut for size.
- **Step 4 is next: the wire** (`.gate/notes/shoot-1/design-trigger-step-4.md`). Until it, the snapshot's row is
  the row less the weapon: `own_soldier` (`crates/room/src/lib.rs`), `as_row` and `row_bits`
  (`crates/sim-wasm/src/local_match.rs`, S4's comparison) name the weapon and leave it out, and
  `crates/protocol/src/codec.rs:20` still says 60 bytes. Step 4: the row of 70 bytes on the wire,
  `PROTOCOL_VERSION` 1 to 2, the press pacer's bound of 2 for fire, the block's `ready` byte, S4 whole again.
  Then 5 the page; 6 the `shoot` recording and the hostile tests; 7 docs lines, review, fix, close.
- **Before its READY** (conditions 5 to 10): the Brave list holds only what the preview link shows; the readout's
  gun row is evidence, a before-and-after pair from a development build in the summary; the class (it changes
  `content/source/`: his typed go for its exact head); his Export answer's clause and GUN-SIZE's pointer by
  script; `play-copy.test.ts:82`'s one line named for the editor's lane; reviewers get his paragraphs A to C.
- **After the trigger's READY its head does not move:** the shot is cut from that head onto `claude/shoot-the-shot`
  and pushed there (if that push is refused: one line to him, local commits meanwhile, no way round). **His
  Advisor's dates, merged by:** the trigger 15 December, the shot 18 (on his typed go after his listen), the dummy
  and the hit 22, the walkers and the punch 24, slopes 27 December.
- **The docs diet (#121):** at that main-in take main's files and run the decisions script in a changed form; the
  nine entries of 29 and 30 November go whole into `docs/archive/DECISIONS-to-2026-12-02.md` by script, one line
  in lane 1's status file. **A Low to set right:** `packages/e2e/tests/node/sources.spec.ts:397-399`'s comment.
## Next, in order
1. The trigger's steps 4 to 7. 2. The shot; the dummy and the hit; the walkers and the punch; ROADS-ROOM; slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
