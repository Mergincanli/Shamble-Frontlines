# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-10 18:20 UTC: the trigger's steps 1 to 5 are done (step 5, the page, is the commit that holds this card); step 6, the `shoot` recording and the hostile tests, is next._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 0f7be673, the docs diet,
is in it). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: 1294fbf3e422fa26ee062ce10db5c9e544d41658 (step 4; CI gate, smoke and toolchain green on it).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1 to 4:** c9e92f57 the weapon kind;
  4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun; b8cd1250 the simulation
  holds the weapon (`crates/sim/src/weapon.rs`; `BUTTON_FIRE` 7; `ROW_BYTES` 70; the recordings made anew);
  f74a24ec took main in (his paragraph C); 1294fbf3 the wire (`OwnWeapon`, a record of 70 bytes,
  `PROTOCOL_VERSION` 2, the press pacer's bound of 2 for fire, the block's `ready` byte from `sim::weapon::ready`).
- **Step 5, the page (this commit):** `ACTIONS[7]` is `"fire"`: the left mouse button and no key ("LMB", the key
  diagram's eighth box); its press on the picture is counted as the aim's is, and is not cancelled (a click on the
  picture still takes the focus back). `ownGun` (`packages/client/src/soldier/rows.ts`) reads his row's `ready`
  byte: up, down while he sprints, down in the wait after a sprint. In a development build the link hands every
  block's gun to `GunLatch` (`packages/client/src/app/gun-latch.ts`); the readout's new line reads
  `gun: ready · waits: 1 · last wait: 5 ticks`, and the copy report has `gun.state`, `gun.waits`, `gun.lastWaitTicks`.
- **For the reviewers' briefs and the summary, where the build leaves the plan's or a note's letter.** (1) Step 4's
  room test: the plan said a client that presses every tick or whose counter jumps "leaves the weapon's bytes in
  its snapshot's row equal to one that holds". By step 3's rules a press every tick fires at a hold's rate, differs
  by the kept click's bit alone, and its last click is kept (34 shots to 33); a jumping counter is refused at the
  door until stood out, then is one press. The test asserts that. (2) Step 5: a replay's blocks feed the gun's
  latch too (the readout shows the soldier of the match its blocks are of); `readOwn` got no field for the gun;
  every sprint that ends is followed by a wait, so the readout counts the stop after a sprint as well as fire's.
- **Evidence for step 5:** `packages/e2e/tests/skeleton/fire.spec.ts`, his Brave steps 2 and 3 tick by tick: fire
  held broke the sprint for 38 ticks, the gun down 5 and then up, he walked at 6.300 to 6.302 m/s; one click broke
  it for 6 ticks and it came back; the aim and fire as a chord by the real mouse; a drag, a double and a triple
  click select no text. CI's toolchain steps run locally, all of them: the client's 492 tests, 115 of 115 browser
  specs in 621 s (the allocation spec judged and passed this time). The gate. No latch in the production build.
- **The count after step 5: 3,730 of 6,600 (56.5 %)**; data and generated lines left out: 6,769 (the rule: added
  lines of `git diff --numstat`, main to head, `crates` and `packages`). Posted at 5,610; at 6,600 his Advisor is asked.
- **His word of 10 December** (saved by script: `.gate/notes/shoot-1/his-words/`): lane 1 is the main line until
  Shoot's first half is merged; the steps follow one another without a wait for him; a stop only at 85 % of a stop
  line, at a question that blocks code, or at READY, said on the board; no timer; nothing is trimmed.
- **Step 6 is next:** the `shoot` recording (four files; the scripts' `FIRE`; ammo and reload 0 on every tick) and the
  hostile tests (a burst of clicks; a click with a non-finite aim). Then 7: docs lines, one review pass, one fix pass, the close.
- **For step 7's docs lines:** the map's rows for `crates/content/` (its kinds) and `crates/sim/` (the weapon);
  lane 1's lines EXPORT-NEW (its record is written now) and 4B-FIRE-RATE; the comments that point at STATUS
  (`cast.ts:40`, `worker-link.test.ts`) when next changed; `packages/e2e/tests/node/sources.spec.ts:397-399`.
- **Before its READY** (conditions 5 to 10): the Brave list holds only what the preview link shows; the readout's
  gun row is evidence, a before-and-after pair from a development build in the summary; the class (it changes
  `content/source/`: his typed go for its exact head); his Export answer's clause and GUN-SIZE's pointer by
  script; `play-copy.test.ts:82`'s one line named for the editor's lane; reviewers get his paragraphs A to C.
- **After the trigger's READY its head does not move:** the shot is cut from that head onto `claude/shoot-the-shot`
  and pushed there. **His Advisor's dates, merged by:** the trigger 15 December, the shot 18 (on his typed go
  after his listen), the dummy and the hit 22, the walkers and the punch 24, slopes 27 December.
## Next, in order
1. The trigger's steps 6 and 7. 2. The shot; the dummy and the hit; the walkers and the punch; ROADS-ROOM; slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head. Defaults for his veto, for the summary: fire is
the left mouse button with no key; holding fire stops the sprint; the key diagram's eighth box is "LMB".
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
