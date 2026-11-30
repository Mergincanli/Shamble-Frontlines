# Checkpoint: cs4c-soldier (the handoff card, at most 60 lines; 2026-11-30 18:29 Amsterdam)
- **Goal:** change-set 4c-2, "The first soldier" (steps 1 to 7). Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`,
  local `cs/4c-soldier`, counted against 946fef73; push `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** 379e82c7, green: steps 6 and 6c are done. Notes since: the plans (f27bbe6e, b78254c1), his "all
  as recommended" (e1972bed) and this commit (both reads in 4d's plan). Count 28,361 counted lines against 946fef73
  (1,740 of it two generated vector files), unchanged: no code.
- **Rules:** CLAUDE.md and `.claude/CHECKPOINTS.md` as main has them; one git per shell call, full paths, his words by
  script; board add-on active. **My messages to him: at most 15 lines** (his item 12).
## Done (CI green on each)
- **Steps 1 to 5:** the movement 5ef65ea4; the command path to fab82c5d; the snapshot, block and timing to 0f8ec67f; the
  page to c4b9f75b; the camera panel 5eb83c76. The per-frame allocation limit is 322 + 8 a buffer and CI reads 281 to
  316: above it: the advisor agent, never a second raise. **CI's Chromium run takes 4.1 to 4.9 of its 5 minutes: no
  browser test before the limit is raised** (Tuesday 1 December, 20:00; a stopped run is re-run once, then he hears).
- **The early look:** zip 1 checked by him. f17bd819: **LOOK-FOLLOW**, `look_follow_rate_per_s` 5, his typed word. **A
  later Export must not put 20.5 back without telling him** (`CAMERA_HIS_WORD` in `testlines.mjs`). **Zip 2 (f17bd819):
  his Brave check of 30 November, 18:27 (scratch `.gate/mustafa-2026-11-30-zip2-check.md`): all works; his one comment,
  in my words: he misses the camera's turn for this look (TURN-NOW, open).** His pasted camera values equal the file;
  his report: 0 errors, frame time 5.60 ms. The zip's script: `.checkpoints/cs4c-soldier/make-zip-4c2.py`.
- **Steps 6 and 6c:** `lane-walk` 70e56cf3; `walk`, `roam` e5cbd7f0; `static-world.txt` version 2, `PATHS`, the
  recordings' query counts 5643bec6 (and fb834412, a 60 s limit for one Node test); 2,000,000 hostile commands 265c532d
  (PM-0004-60 stays open); `far_corner.rs` afc24007, with **the advisor agent's reading of PM-0004-39's 0.1 %, named in
  STATUS: one line to him at the close**; 379e82c7 (docs lines; GO-ON in DECISIONS.md).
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
## His answers of 30 November (whole, by script, in `plan-4d.md` section 8; scratch `.gate/mustafa-2026-11-30-*.md`)
- **17:11, his eight on 4d**, in my words: aim on the right mouse button only, no Q; the middle mouse button held turns
  the camera; **Must-fix: the aim helper sees through openings (a window wall in the scene).**
- **17:48, "all as recommended" to my nine**, in my words: the line leaves level at gun height over the floor and goes
  to the point on a shape (AIM-THROUGH (a)); 4d is two pull requests ("sights", stop line 9,250; "slopes and the end of
  Walk", 3,300); Shoot's first half is three (9,350, 6,600, 2,850); **the spread is 0 at the sights too, his typed word
  (marked as LOOK-FOLLOW is)**; the rest as `plan-shoot-1.md` section 7 lists. DECISIONS entries: at each docs step.
## Left
- **4c-2:** steps 6b and 7 after the limit (**T2-16 OPEN until then; the browsers' compare of the query counts is owed
  at step 7**); **no plant runs: PM-0004-21's plant half is open until 4d**. The close (one pass on the final diff:
  rust-reviewer, netcode-architect, engine-architect): SOURCE-GO first; his item 12 a (`pm-wording-4c2.md` at 34d5781e);
  REPO_MAP's six numbers; PM-0002-14 "half"; STATUS lines (PM-0004-20, -60, ridge flag, EASED (a), spawn, rays refused,
  the ray's 30 KB a second, Firefox's -1.00 ms delivery, T2-16). Notes and card leave the tree before it is ready.
- **Plans, in the notes folder:** `plan-4d.md` revision 9, `plan-shoot-1.md` revision 7. **Both must outlive this
  folder's removal: each goes to its own branch.** Both reads before 4d's step 1 are in (section 6 holds their points
  and the advisor agent's rulings: aim close keeps the facing and **exactly 0.3 m turns**; "slides off" is a fall down
  the face; the 1 cm lift; VERSION-RULE again; the tool's `constants.` place). **Open, his: CAST-COPY** (the page's copy
  of the aim cast breaks two sentences of his draft ADR 0004; step 3 waits) **and SIGHTS-CUT** (the reads put "sights"
  at 11,950 against his 9,250; I propose three pull requests: 7,200, 8,400, his 3,300). AIM-RAISED is information: his
  rule stands, two cases go on his Brave list. The Rust read's scratch copy `.gate/rr-4d` stays outside git, its
  `target/` too (a delete was refused here; I try no other way). **Shoot's three lines are summed again after its reads;
  netcode-architect counts step 1's wire share when "sights" opens.**
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (this card at 0f8ec67f) and every test since.
## Open for Mustafa: CAST-COPY, SIGHTS-CUT (`plan-4d.md` section 8); TURN-NOW (the turn now in 4c-2, or with "sights")
