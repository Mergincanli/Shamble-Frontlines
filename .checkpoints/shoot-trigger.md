# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-10 17:36 UTC: the trigger's steps 1 to 4 are done (step 4, the wire, is the commit that holds this card); step 5, the page, is next._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 0f7be673, the docs diet,
is in it). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: f74a24eca4e2ce0a1585726479846c9fc38e1f0b (the main-in; step 3 is b8cd1250).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1 to 3:** c9e92f57 the weapon kind;
  4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun; b8cd1250 the simulation
  holds the weapon (`crates/sim/src/weapon.rs`; `BUTTON_FIRE` 7; `ROW_BYTES` 70; the recordings made anew).
  f74a24ec took main in (his paragraph C; CUTOVER (a), NOV-ENTRIES (a); by script with its proof).
- **Step 4, the wire (this commit):** the snapshot's own soldier holds his weapon (`OwnWeapon`; the record is 70
  bytes, the longest snapshot 101); a weapon flag bit that means nothing refuses the snapshot on both sides;
  `PROTOCOL_VERSION` 2, and the room refuses versions 1 and 3 by name; the press pacer's bound per button
  (`crates/client-endpoint/src/press.rs`: 2 for fire: a burst of ten clicks in a tick fires on two commands, eight
  dropped and counted); the block's `ready` byte from `sim::weapon::ready` (0 while he sprints and in the wait
  after a sprint, 1 otherwise, the gap between two shots included; the layout's hash does not move); S4 in
  `crates/sim-wasm/src/local_match.rs` compares the weapon's six fields with the rest.
- **Where step 4's room test leaves the plan's letter (for the reviewers' briefs and the summary):** the plan said a
  client that presses every tick or whose counter jumps "leaves the weapon's bytes in its snapshot's row equal to
  one that holds". By step 3's rules that is not exactly so; the test asserts what is so: a press every tick fires
  at a hold's rate (equal timers on every firing tick), differs by the kept click's bit alone, and its last click
  is kept, one shot more (34 to 33); a jumping counter is refused at the door until stood out, then is one press.
- **Evidence for step 4:** every crate's tests, the format check, clippy with warnings denied, the gate; CI's
  toolchain steps run locally: the page's tests pass, 113 browser specs pass and one refuses to judge here
  (`packages/e2e/tests/skeleton/allocation.spec.ts:146`, as on main's own build; not ALLOC-FLAKE's line, 166).
  The recordings do not move. The endpoint's any-bytes test hands in 3,618 snapshots whose one fault is a weapon
  flag bit: each is refused. CI on f74a24ec (step 3's code): gate, smoke and toolchain green.
- **The count after step 4: 3,240 of 6,600 (49.1 %)**; data and generated lines left out: 6,769. The rule (his
  Advisor's answer): added lines of `git diff --numstat`, main to the head, under `crates` and `packages`, less
  data and generated files; both numbers are posted. Posted at 5,610 (85 %); at 6,600 building stops and his
  Advisor is asked. No test is cut for size.
- **Step 5 is next: the page** (`.gate/notes/shoot-1/design-trigger-step-5.md`): `ACTIONS[7]` is `"fire"`, bound to
  mouse button 0 ("LMB" in the key diagram); `rows.ts` reads the `ready` byte; the readout's gun row, counted from
  every block by a latch in the link (development builds); the tests that used the left button as "a button no
  row has" move to button 3; a browser spec for his Brave steps 2 and 3. Then 6 the `shoot` recording and the
  hostile tests; 7 docs lines, the one review pass, the one fix pass, the close.
- **Asked, not blocking (CAST-CLAUSE, his Advisor):** CAST-COPY's changed clause is not in the archive file (his 7e); to carry it is one script run.
- **For step 7's docs lines:** the map's rows for `crates/content/` (its kinds) and `crates/sim/` (the weapon);
  lane 1's lines EXPORT-NEW (its record is written now) and 4B-FIRE-RATE; the comments that point at STATUS
  (`cast.ts:40`, `worker-link.test.ts:495`) when next changed; `packages/e2e/tests/node/sources.spec.ts:397-399`.
- **Before its READY** (conditions 5 to 10): the Brave list holds only what the preview link shows; the readout's
  gun row is evidence, a before-and-after pair from a development build in the summary; the class (it changes
  `content/source/`: his typed go for its exact head); his Export answer's clause and GUN-SIZE's pointer by
  script; `play-copy.test.ts:82`'s one line named for the editor's lane; reviewers get his paragraphs A to C.
- **After the trigger's READY its head does not move:** the shot is cut from that head onto `claude/shoot-the-shot`
  and pushed there. **His Advisor's dates, merged by:** the trigger 15 December, the shot 18 (on his typed go
  after his listen), the dummy and the hit 22, the walkers and the punch 24, slopes 27 December.
## Next, in order
1. The trigger's steps 5 to 7. 2. The shot; the dummy and the hit; the walkers and the punch; ROADS-ROOM; slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
