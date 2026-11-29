# Checkpoint: cs4c-soldier (the handoff card, at most 60 lines; 2026-11-29 22:25 Amsterdam)
- **Goal:** change-set 4c, "The first soldier": 4c-2 (the soldier, steps 1 to 7, one pull request) on top of the merged
  scene (#80). Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73;
  push `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** f17bd819 (his look-follow rate; the zip's script kept; CI green: gate 46309724610, toolchain
  46309724624; the advisor agent APPROVED this head). Count 23,220 (he gave GO-ON past his stop line).
- **Rules:** CLAUDE.md and `.claude/CHECKPOINTS.md` as main has them; one git per shell call, full paths, his words by
  script; board add-on active. **My messages to him: at most 15 lines** (his item 12); the detail goes here.
## Done (CI green on each)
- **Steps 1 to 4:** the movement 5ef65ea4; the command path 5a3a9594 to fab82c5d; the snapshot, block and timing
  5df3d3e8 to 0f8ec67f; the page 69b70290, febde260, c4b9f75b. The per-frame allocation limit is 322 + 8 a buffer; CI
  read 283, 316, 296, 272: above the limit goes to the advisor agent with its cause, never a second raise.
- **Step 5, the camera panel (5eb83c76):** presets (the old numbers, not exactly the old picture); `camera/settings.ts`,
  `camera/panel.ts`. **CI's Chromium run took 4.5 and then 4.1 of its 5 minutes: no browser test is added before the
  limit is raised** (Tuesday 1 December, 20:00; a run stopped at the limit is re-run once, a second stop goes to him in
  two lines; no test is cut).
- **The early look:** zip 1 of 5eb83c76; his Brave check 21:16 (WebGPU, 180 frames a second, 0 errors; a roof walked).
  From it, 1462329b: a "default" button; the development aim line from the gun bar's tip (`soldier/stand-in.ts`);
  DECISIONS.md AIM-LINE. Then f17bd819: **LOOK-FOLLOW**, `look_follow_rate_per_s` 5 in `content/camera/follow.json`, his
  typed word, not an Export's. **A later Export must not put 20.5 back without telling him:** `CAMERA_HIS_WORD` in
  `testlines.mjs` refuses an Export whose value there is any other than 20.5. No pin moved with the bundle's bytes. Zip
  2 of f17bd819 is with him (22:25; his Brave check is its first look on WebGPU); its script is kept at
  `.checkpoints/cs4c-soldier/make-zip-4c2.py` until the close (his item 11).
## His answers of 29 November 21:40 (scratch `.gate/mustafa-2026-11-29-six-answers.md`; each entry goes into
  DECISIONS.md where it is built, his item 10)
- **GO-ON (a):** steps 6 and 6c now; 6b and 7 once CI's limit is raised; meanwhile 4d's plan to the advisor agent, then
  the plan of Shoot's first half on top of it. Plans only: no code of 4d or Shoot before 4c-2's last step is pushed.
- **AIM-LINE-NOW (a):** the line trails until 4d (our reading, not measured at 180: its far end is the server's aim, 30
  a second, one to three ticks late). "For 4d's plan, my aim line is this: it starts at the gun's tip, for every weapon;
  it shows only while I aim down the sights; it is drawn every frame from my own mouse, so it never trails; and it
  agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot hold that last point, it
  says so, with the cheapest way that can."
- **SLOPE-WHERE (b), SLOPE-SCENE (a):** in 4d as its own step: one tunable number, 45 degrees to start; steeper cannot
  be stood on and he slides off; steps and ledges keep `step_up_m`; both house roofs stay walkable; one piece clearly
  steeper in the yard.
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
- **RULES BUILDER:** its folder under `crates/sim/src/` and its `pub mod` line are never mine; at Shoot, a soldier's
  return sits behind one function.
## Left in 4c-2
- **Steps 6 and 6c** (the approved sheet: `cs4c-soldier/netcode-architect-read.md` blocks 3 and 4): the `walk` and
  `lane-walk` recordings on four runs, `walk_reaches.rs`, 4B-RAY-WASM's three lines; 2,000,000 hostile commands; the
  yard at the far corner of a 2 km map. **After the limit:** 6b and 7 (**T2-16, 10,000 frames, OPEN until then**).
- **The close** (one pass on 4c-2's final diff): rust-reviewer, netcode-architect, engine-architect. SOURCE-GO first;
  libm vectors check before every push; his item 12 a (`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six-number line;
  PM-0002-14 "half"; STATUS lines (PM-0004-20, -60, ridge flag, EASED (a), spawn, rays refused, the ray's 30 KB a
  second, Firefox's -1.00 ms delivery, T2-16). The notes under `.checkpoints/` and this card leave the tree before the
  pull request is ready.
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (this card at 0f8ec67f), every test of steps 4 and 5 and
  of the early look's fixes.
## Open questions for Mustafa
- None. (The street's grey: no word from him.)
