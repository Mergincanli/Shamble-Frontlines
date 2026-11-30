# Checkpoint: cs4c-soldier (the handoff card, at most 60 lines; 2026-11-30 17:19 Amsterdam)
- **Goal:** change-set 4c-2, "The first soldier" (steps 1 to 7, one pull request) on top of the merged scene (#80).
  Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73; push `origin
  cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** 379e82c7, green: steps 6 and 6c are done. Notes since: the two plans (f27bbe6e, green: toolchain
  46329933143) and this commit (his answers of 30 November written into both). Count 28,361 (1,740 of it two generated
  vector files).
- **Rules:** CLAUDE.md and `.claude/CHECKPOINTS.md` as main has them; one git per shell call, full paths, his words by
  script; board add-on active. **My messages to him: at most 15 lines** (his item 12).
## Done (CI green on each)
- **Steps 1 to 5:** the movement 5ef65ea4; the command path to fab82c5d; the snapshot, block and timing to 0f8ec67f; the
  page to c4b9f75b; the camera panel 5eb83c76. The per-frame allocation limit is 322 + 8 a buffer and CI reads 281 to
  316: above it goes to the advisor agent with its cause, never a second raise. **CI's Chromium run takes 4.1 to 4.9 of
  its 5 minutes: no browser test before the limit is raised** (Tuesday 1 December, 20:00; a run stopped at the limit is
  re-run once, a second stop goes to him in two lines; no test is cut).
- **The early look:** zip 1 checked by him (WebGPU, 180 frames a second, 0 errors). 1462329b: the "default" button, the
  aim line from the gun bar's tip. f17bd819: **LOOK-FOLLOW**, `look_follow_rate_per_s` 5, his typed word. **A later
  Export must not put 20.5 back without telling him** (`CAMERA_HIS_WORD` in `testlines.mjs`). Zip 2 of f17bd819 is with
  him, sent again on 30 November; its script: `.checkpoints/cs4c-soldier/make-zip-4c2.py`.
- **Steps 6 and 6c:** `lane-walk` 70e56cf3; `walk`, `roam` e5cbd7f0; `static-world.txt` version 2, `PATHS`, the
  recordings' query counts 5643bec6 (and fb834412, a 60 s limit for one Node test); 2,000,000 hostile commands 265c532d
  (1.92 s in CI's release line; PM-0004-60 stays open in STATUS); `far_corner.rs` afc24007, with **the advisor agent's
  reading of PM-0004-39's 0.1 %, named in STATUS: one line to him at the close**; 379e82c7 (the move pairs by a counter;
  REPO_MAP and STATUS lines; GO-ON in DECISIONS.md).
## His answers of 29 November 21:40 (scratch `.gate/mustafa-2026-11-29-six-answers.md`)
- **GO-ON (a):** plans only: no code of 4d or Shoot before 4c-2's last step is pushed; 6b and 7 after CI's limit.
- **AIM-LINE-NOW (a):** the development line trails until 4d. "For 4d's plan, my aim line is this: it starts at the
  gun's tip, for every weapon; it shows only while I aim down the sights; it is drawn every frame from my own mouse, so
  it never trails; and it agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot
  hold that last point, it says so, with the cheapest way that can."
- **SLOPE-WHERE (b), SLOPE-SCENE (a); AMMO-HALF (a), SHOOT (agreed):** in the two plans, his words by script.
## His walk results (29 November 17:27), kept here by his item 9; the Rules Builder records them
- **AIM CLOSE (4d):** "0.3 m, from my sandbox export. Keep it tunable." **VISION:** "An enemy counts as seen when its
  head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **EARLY LOOK:** "Movement must feel right first. Camera and aim come second, as one package: the camera decides what
  you can see, and so what you can shoot."
- **SLOPES (row 9's open half, decided):** "Walkable slopes up to about 45° to start; steeper means sliding off."
- **RULES BUILDER:** its `crates/sim/src/` folder and `pub mod` line are never mine; at Shoot his return is one call.
## His answers of 30 November 17:11 (scratch `.gate/mustafa-2026-11-30-eight-answers.md`; whole, by script, in
  `plan-4d.md` section 8)
- In my words, not his: only the gun waits after a sprint, and the aim line is darker grey while it cannot fire
  (Shoot's); aim on the right mouse button only, no Q; the sights camera as in Testlines; the sight check when shooting
  first uses it; the built-last checks after Shoot's first half; the camera turns only while the middle mouse button is
  held; the aim line as planned is enough for 4d; stop line 3,450; 4d on this branch on top of 4c-2. **Must-fix: the aim
  helper sees through openings: 4d is tested against a wall with a window hole.** A controller after Slice 1; named
  actions if cheap. Their DECISIONS.md entries come at 4d's docs step.
## Left
- **4c-2:** steps 6b and 7 after the limit (**T2-16 OPEN until then; the browsers' compare of the query counts is owed
  at step 7**); **no plant runs: PM-0004-21's plant half is open until 4d**. The close (one pass on the final diff:
  rust-reviewer, netcode-architect, engine-architect): SOURCE-GO first; his item 12 a (`pm-wording-4c2.md` at 34d5781e);
  REPO_MAP's six numbers; PM-0002-14 "half"; STATUS lines (PM-0004-20, -60, ridge flag, EASED (a), spawn, rays refused,
  the ray's 30 KB a second, Firefox's -1.00 ms delivery, T2-16). The notes and this card leave the tree before the pull
  request is ready.
- **Plans, in the notes folder:** `plan-4d.md` revision 6 and `plan-shoot-1.md` revision 4 hold his answers; the advisor
  agent approved both (its conditions are written in; RELOAD-FLAG is information, not a question). **Both must outlive
  this folder's removal: each goes to its own branch.** Now: the two reads before 4d's step 1 (rust-reviewer,
  engine-architect with the ADR check; notes under `.gate/notes/4d/`; each answer back to the advisor agent as a delta).
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (this card at 0f8ec67f) and every test since.
## Open for Mustafa: AIM-THROUGH, SIZE-4D-AGAIN (`plan-4d.md` section 8); Shoot's eight (`plan-shoot-1.md` section 7);
  zip 2
