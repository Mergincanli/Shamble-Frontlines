# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-10 16:54 UTC: main 0f7be673 (the docs diet, #121) is taken in by the merge commit that holds this card; the trigger's steps 1 to 3 are done; step 4, the wire, is next._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 0f7be673 is in it, by the
merge that holds this card). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: b8cd12502b23a4abf995c73db25aed79b4079b20 (step 3).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1, 2a, 2b, 3 are done:** c9e92f57 the
  weapon kind; 4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun; b8cd1250 the
  simulation holds the weapon (`crates/sim/src/weapon.rs`: the gun's rules in whole time units, the weapon's 10
  bytes closing the soldier's row, the trigger's step; `BUTTON_FIRE` 7; `ROW_BYTES` 70; the recordings made anew,
  and `crates/devtools/tests/recordings.rs` proves the old hashes come back with the weapon's fields left out).
- **The main-in after the docs diet (this commit), by his paragraph C of 7 December and his Advisor's rulings:**
  main's `docs/STATUS.md`, `docs/REPO_MAP.md` and `docs/DECISIONS.md` taken whole. Then, by script (step 0's made
  lines, byte for byte): GUN-SIZE, ALLOC-TRIM, ADR-WORDS, GUN-FIRST, lane 1's half of EXPORT-NEW and
  AIM-CLOSE-WHERE's clause into `docs/DECISIONS.md`; the nine entries of 29 and 30 November into
  `docs/archive/DECISIONS-to-2026-12-02.md` at their old places, with one line under its header and one in the
  archive's README. The script's proof: both files less the made lines are main's, line for line; the entries
  stand in the branch's order. `docs/status/lane-1.md`: the order of work, where the nine entries stand, the
  waiting line on the ADR wording dropped (his answer is ADR-WORDS' entry), ADR 0001's two reasons as one line.
  `docs/STATUS.md`: only "its ADR wording" left its lane 1 line. `docs/REPO_MAP.md`: one row, `content/weapons/`.
- **Not carried, a default his Advisor is asked about (CAST-CLAUSE):** step 0 had changed one clause of CAST-COPY's
  entry (30 November). That entry stands in the archive now, whose header quotes his point 7e on an entry's
  words, so the archive's line stays as main has it. If the answer is to carry it: one script run.
- **Evidence for step 3:** CI's toolchain steps run locally all pass, and the gate; of the browser specs 113 pass
  and one refuses to judge here (`packages/e2e/tests/skeleton/allocation.spec.ts:146`, as on main's own build; not
  ALLOC-FLAKE's line, 166). CI could not run on b8cd1250 (the diet's conflict); it judges this merge's head.
- **The count after step 3: 2,635 of 6,600 (39.9 %)**; data and generated lines left out: 6,733. The rule (his
  Advisor's answer): added lines of `git diff --numstat`, main to the head, under `crates` and `packages`, less
  data and generated files (a hand-written fixture counts); both numbers are posted. The diet changed nothing
  under either folder, so the count is the same against main 0f7be673. Posted at 5,610 (85 %); at 6,600 building
  stops and his Advisor is asked. No test is cut for size.
- **Step 4 is next: the wire** (`.gate/notes/shoot-1/design-trigger-step-4.md`). Until it, the snapshot's row is
  the row less the weapon: `own_soldier` (`crates/room/src/lib.rs`), `as_row` and `row_bits`
  (`crates/sim-wasm/src/local_match.rs`) name the weapon and leave it out. Step 4: the row of 70 bytes on the
  wire, `PROTOCOL_VERSION` 1 to 2, the press pacer's bound of 2 for fire, the block's `ready` byte, S4 whole
  again. Then 5 the page; 6 the `shoot` recording and the hostile tests; 7 docs lines, review, fix, close.
- **For step 7's docs lines:** the map's rows for `crates/content/` (its kinds) and `crates/sim/` (the weapon);
  lane 1's lines EXPORT-NEW (its record is written now) and 4B-FIRE-RATE; the comments that point at STATUS
  (`cast.ts:40`, `worker-link.test.ts:495`) when next changed; `packages/e2e/tests/node/sources.spec.ts:397-399`.
- **Before its READY** (conditions 5 to 10): the Brave list holds only what the preview link shows; the readout's
  gun row is evidence, a before-and-after pair from a development build in the summary; the class (it changes
  `content/source/`: his typed go for its exact head); his Export answer's clause and GUN-SIZE's pointer by
  script; `play-copy.test.ts:82`'s one line named for the editor's lane; reviewers get his paragraphs A to C.
- **After the trigger's READY its head does not move:** the shot is cut from that head onto `claude/shoot-the-shot`
  and pushed there (if that push is refused: one line to him, local commits meanwhile, no way round). **His
  Advisor's dates, merged by:** the trigger 15 December, the shot 18 (on his typed go after his listen), the dummy
  and the hit 22, the walkers and the punch 24, slopes 27 December.
## Next, in order
1. The trigger's steps 4 to 7. 2. The shot; the dummy and the hit; the walkers and the punch; ROADS-ROOM; slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
