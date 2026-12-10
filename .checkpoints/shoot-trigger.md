# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-10 19:07 UTC: the trigger's steps 1 to 6 are done (step 6, the `shoot` recording and the hostile tests, is the commit that holds this card); step 7, the docs lines, the one review pass, the one fix pass and the close, is next._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 0f7be673, the docs diet,
is in it). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: 1bc7351a10d6aab9a634a22a6b8308d94c263c2a (step 5; CI gate, smoke and toolchain green on it).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1 to 5:** c9e92f57 the weapon kind;
  4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun; b8cd1250 the simulation
  holds the weapon (`crates/sim/src/weapon.rs`); f74a24ec took main in (his paragraph C); 1294fbf3 the wire
  (`PROTOCOL_VERSION` 2); 1bc7351a the page (fire is the left mouse button; the development readout's gun line).
- **Step 6 (this commit):** a fourth committed recording, `shoot` (983 steps; `crates/devtools/src/scripts.rs`
  `SHOOT_ROUTE`, `FIRE`, a stretch's `clicks`): one click, fire held, a double click, ten clicks at once, a count
  gone backwards, fire at a walk, in a sprint, in the sights, in a jump, clicks with rays that are no ray, fire held
  for twenty seconds. `crates/devtools/tests/shoot_fires.rs` reads it back tick by tick: 345 shots, each on the tick
  his 216 units give (held: 0, 3, 5, 7, 9, 11, 13, 16 ...; 278 in 600 ticks), the wait after a sprint 450 down to 0,
  ammo and reload 0 on every tick, the pacer's refusals (8 flooded, 10 backwards). The hostile runs hold his gun
  now (sim, room, the Wasm door): a lawful weapon record, no sprint while fire is held and no two shots on ticks
  in a row, on every tick. Two new tests at the Wasm door: a burst of ten clicks a post fires at a hold's rate and
  banks no shot; a click with a ray that is no ray is an honest click (equal hashes with a twin; a control parts them).
- **For the reviewers' briefs and the summary, where the build leaves the plan's or a note's letter.** (1) Step 4's
  room test: a press every tick fires at a hold's rate and differs by the kept click's bit alone (34 shots to 33);
  a jumping counter is refused at the door until stood out, then is one press. (2) Step 5: a replay's blocks feed
  the gun's latch too; `readOwn` got no field for the gun; every sprint that ends is followed by a wait, so the
  readout counts the stop after a sprint as well as fire's. (3) Step 6, a plan addition said on the board before
  it was built: his gun is in the sim's and the room's 2,000,000-command hostile runs (the plan named only the two
  new hostile tests); no threshold of theirs was touched, and each held with his gun (debug, sim: sprinted 1,131
  against a mark of 322; room: 2,251 against 435; release, sim: 437,945 shots in 1,600,246 ticks; room: 538,326
  in 2,199,567). The margins before and after are in the notes' design file (`design-trigger-step-6.md`).
- **Evidence for step 6:** CI's toolchain steps run locally, all of them: both Rust profiles, the recordings' check,
  the boundary's and the browser's replay of `shoot`, 115 of 115 browser specs. The gate. No other recording moved.
- **The count after step 6: 4,522 of 6,600 (68.5 %)**; data and generated lines left out: 8,938 (the rule: added
  lines of `git diff --numstat`, main to head, `crates` and `packages`; after step 5 it was 3,739, not the 3,730
  an earlier card said). Posted at 5,610; at 6,600 his Advisor is asked.
- **His word of 10 December** (saved by script: `.gate/notes/shoot-1/his-words/`): the steps follow one another
  with no wait for him; a stop only at 85 % of a stop line, at a question that blocks code, or at READY; no timer.
- **Step 7 is next, its docs lines first:** the map's rows for `crates/content/` (its kinds) and `crates/sim/` (the
  weapon); lane 1's lines EXPORT-NEW (its record is written now) and 4B-FIRE-RATE; the comments that point at
  STATUS (`cast.ts:40`, `worker-link.test.ts`); `packages/e2e/tests/node/sources.spec.ts:397-399`. Then the one
  review pass (rust-reviewer, netcode-architect, engine-architect; his paragraphs A to C by script), one fix pass.
- **Before its READY** (conditions 5 to 10): the Brave list holds only what the preview link shows; the readout's
  gun row is evidence, a before-and-after pair from a development build in the summary; the class (it changes
  `content/source/`: his typed go for its exact head); his Export answer's clause and GUN-SIZE's pointer by
  script; `play-copy.test.ts:82`'s one line named for the editor's lane; the card out of the tree.
- **After the trigger's READY its head does not move:** the shot goes onto `claude/shoot-the-shot`. **His Advisor's
  dates, merged by:** the trigger 15 December, the shot 18, the dummy and the hit 22, the walkers 24, slopes 27.
## Next, in order
1. The trigger's step 7. 2. The shot; the dummy and the hit; the walkers and the punch; ROADS-ROOM; slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head. Defaults for his veto, for the summary: fire is
the left mouse button with no key; holding fire stops the sprint; the key diagram's eighth box is "LMB"; the gun
fires in the air as on the ground; firing does not slow a walk.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
