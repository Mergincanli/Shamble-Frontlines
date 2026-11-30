# Checkpoint: cs4c-soldier (the handoff card, at most 60 lines; 2026-11-30 01:36 Amsterdam)
- **Goal:** change-set 4c-2, "The first soldier" (steps 1 to 7, one pull request) on top of the merged scene (#80).
  Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73; push `origin
  cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** 379e82c7, green: steps 6 and 6c are done. Notes: 23ad312e (4d's plan; green: gate 46326628139,
  toolchain 46326628169) and this one (Shoot's plan). Count 28,361 (1,740 of it two generated vector files).
- **Rules:** CLAUDE.md and `.claude/CHECKPOINTS.md` as main has them; one git per shell call, full paths, his words by
  script; board add-on active. **My messages to him: at most 15 lines** (his item 12).
## Done (CI green on each)
- **Steps 1 to 4:** the movement 5ef65ea4; the command path to fab82c5d; the snapshot, block and timing to 0f8ec67f; the
  page to c4b9f75b. The per-frame allocation limit is 322 + 8 a buffer; CI read 283 to 316 on six heads: above the limit
  goes to the advisor agent with its cause, never a second raise.
- **Step 5, the camera panel (5eb83c76).** **CI's Chromium run takes 4.1 to 4.9 of its 5 minutes: no browser test is
  added before the limit is raised** (Tuesday 1 December, 20:00; a run stopped at the limit is re-run once, a second
  stop goes to him in two lines; no test is cut).
- **The early look:** his Brave check of zip 1 (WebGPU, 180 frames a second, 0 errors; a roof walked). 1462329b: a
  "default" button; the aim line from the gun bar's tip; DECISIONS.md AIM-LINE. f17bd819: **LOOK-FOLLOW**,
  `look_follow_rate_per_s` 5, his typed word. **A later Export must not put 20.5 back without telling him:**
  `CAMERA_HIS_WORD` in `testlines.mjs` refuses it. Zip 2 of f17bd819 is with him; its script:
  `.checkpoints/cs4c-soldier/make-zip-4c2.py`.
## His answers of 29 November 21:40 (scratch `.gate/mustafa-2026-11-29-six-answers.md`; each entry goes into
  DECISIONS.md where it is built, his item 10)
- **GO-ON (a):** steps 6 and 6c now; 6b and 7 once CI's limit is raised; meanwhile 4d's plan to the advisor agent, then
  the plan of Shoot's first half on top of it. Plans only: no code of 4d or Shoot before 4c-2's last step is pushed.
- **AIM-LINE-NOW (a):** the line trails until 4d (our reading, not measured at 180: its far end is the server's aim, 30
  a second, one to three ticks late). "For 4d's plan, my aim line is this: it starts at the gun's tip, for every weapon;
  it shows only while I aim down the sights; it is drawn every frame from my own mouse, so it never trails; and it
  agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot hold that last point, it
  says so, with the cheapest way that can."
- **SLOPE-WHERE (b), SLOPE-SCENE (a):** 4d's own step: one tunable number, 45 degrees first; steeper cannot be stood on
  and he slides off; steps and ledges keep `step_up_m`; both roofs stay walkable; one steeper piece in the yard.
- **AMMO-HALF (a), SHOOT (agreed):** the first half is the SMG without a magazine, the weapon's state shaped for ammo
  and reload, its step cut in two (the owner's part; the authority's); the kick and the sound come forward with the
  dummies; until Lag the flash, tracer, kick and sound follow the server's shot event, and the readout shows the time
  from his click to the flash. Ammo and reload open the second half, before the rifle.
## His walk results (29 November 17:27), kept here by his item 9; the Rules Builder records them
- **AIM CLOSE (4d):** "0.3 m, from my sandbox export. Keep it tunable." **VISION (4d's plan):** "An enemy counts as seen
  when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **EARLY LOOK:** "Movement must feel right first. Camera and aim come second, as one package: the camera decides what
  you can see, and so what you can shoot."
- **SLOPES (row 9's open half, decided):** "Walkable slopes up to about 45° to start; steeper means sliding off."
- **RULES BUILDER:** its `crates/sim/src/` folder and `pub mod` line are never mine; at Shoot his return is one call.
## Left in 4c-2
- **Steps 6 and 6c are built:** 6-i 70e56cf3 `lane-walk`; 6-ii e5cbd7f0 `walk`, `roam`; 6-iii 5643bec6
  (`static-world.txt` version 2, `PATHS`, the recordings' query counts) with fb834412 (a 60 s limit for one Node replay
  test: 6.3 s on CI); 6c 265c532d (PM-0004-60's 2,000,000 per CI run: the room's, 62 % run, 1.92 s in CI's release line;
  STATUS keeps the mark open) and this commit (`far_corner.rs`, PM-0004-39, with **the advisor agent's reading of its
  0.1 %, named in STATUS: one line to him at the close**). **Owed at step 7: the browsers' compare of the query
  counts.** **No plant runs: PM-0004-21's plant half is open until 4d**; 4d's `walk` adds a roof and the steeper piece.
  **After the limit:** 6b and 7 (**T2-16 OPEN until then**). **Now, plans only:** `plan-4d.md` in the notes folder
  (revision 4; the advisor agent approved revision 3 on nine conditions, all written in, and ruled AIM-CLOSE-IS a
  reading, in STATUS) and `plan-shoot-1.md` (Shoot's first half, revision 3, approved by the advisor agent; about 15,050
  lines at the soldier's ratio of 3.3, in three pull requests; **its seven questions go to him only after 4d's eight**).
  **Both must outlive this folder's removal at the close: each goes to its own branch.**
- **The close** (one pass on 4c-2's final diff): rust-reviewer, netcode-architect, engine-architect. SOURCE-GO first;
  his item 12 a (`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six numbers; PM-0002-14 "half"; STATUS lines (PM-0004-20,
  -60, ridge flag, EASED (a), spawn, rays refused, the ray's 30 KB a second, Firefox's -1.00 ms delivery, T2-16). The
  notes under `.checkpoints/` and this card leave the tree before the pull request is ready.
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (this card at 0f8ec67f) and every test since.
## Open questions for Mustafa: 4d's eight (`plan-4d.md`, section 8); zip 2's Brave check
