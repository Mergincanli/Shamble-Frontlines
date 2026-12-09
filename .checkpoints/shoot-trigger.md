# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 21:22 UTC: the trigger's step 2a (the tool's gun, the table's rows, the SMG's file) is in the commit that holds this card._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; #115 from it is merged; main
3da1ecac came in by a merge with equal trees, 0e3a26a8). Work copy: the worktree `.gate/shoot-1` (local branch
`v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f. **No pull request is open for the branch
since #115 merged, so CI does not follow the pushes: opening the draft is his Advisor's, and it is told.**
## Last pushed commit before this card: c9e92f5782efc0c1b052cc5183d4d631d8230e46 (step 1, the weapon kind).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions**; conditions 1 to 4 stand in the plan,
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md` (outside git). The shot's events are a list in the hashed
  state; the preview link is the production build, so his Brave list holds only what the link shows.
- **Step 1 is done (c9e92f57): the weapon kind**, format `shamble-weapon`, version 1, six numbers.
- **Step 2a is done: the SMG's file by the hand-over tool.** `packages/client/scripts/testlines.mjs` has a third
  closed target, `content/weapons/smg.json` (mode `write-weapon`; held by `--check`). The table
  (`content/source/testlines-table.json`) gained 8 rows of his Export's `smg` group (5 fields, 3 values held at
  0); 9 more names wait in a list for their readers; a name with neither is refused. Two numbers are his word
  since: the sighted spread 0 (SPREAD-SIGHTS (b)) and the kept click 0.15 s (SANDBOX-RULES (a)), both
  recommendations his answer of 30 November took as put, written into the tool by a script from DECISIONS. The
  rounding report gained the gun's three durations (216, 450, 450 units, exact). The frozen bundles are untouched.
- **Its evidence:** CI's toolchain steps run locally all pass, the gate passes; of the browser specs 113 pass and
  one refuses to judge in this container, `packages/e2e/tests/skeleton/allocation.spec.ts:146` (the page draws
  about 17 frames a second; its limits were measured for 12 or fewer). Main's own development build gives the
  same, 3 runs of 3: the container, not this step; and not ALLOC-FLAKE's line (166).
- **The count after step 2a: 1,161 of 6,600 (17.6 %).** The rule (asked of his Advisor as COUNT-RULE, used until it
  answers): added lines of `git diff --numstat` from main 3da1ecac to the head, in `crates` and `packages`, less
  data and generated files (recordings, vectors, generated types and schemas, `.json`, `.txt`, `.md`). The count is
  posted at 5,610 (85 %); at 6,600 building stops and his Advisor is asked. No test is cut for size.
- **Step 2 is cut in two, each green; 2b is next:** a match without exactly one weapon document is refused by
  name (`crates/sim-wasm/src/lib.rs`, `CreateError::Weapon`, after the soldier's check); the three recordings'
  bundles are frozen again with the gun's file (`make_recordings --freeze <name>`, a plain run, `--check`; each
  `.hashes` equal below its first line, each `.vector.txt` byte for byte); `weapons/smg.json` joins lane 2's
  `packages/editor/src/document/play-copy.test.ts:82` and `crates/sim-wasm/tests/hostile_posts.rs`'s bundle.
- **Step 3's design is written** (`.gate/notes/shoot-1/design-trigger-step-3.md`; a draft of `weapon.rs` beside it).
  It stays green without step 4: the room's row names the weapon and leaves it off the wire until step 4.
- **The trigger's steps, each its own green commit:** 1, 2a done; 2b; 3 the simulation, the recordings made anew;
  4 the wire, room, endpoint, block; 5 the page; 6 the `shoot` recording, hostile tests; 7 docs lines, review, fix, close.
- **Before its READY** (conditions 5 to 10): the Brave list by build; the summary (the ready byte here, the darker
  line in the shot; the class: it changes `content/source/`, his typed go for its exact head); his Export answer's
  clause and GUN-SIZE's pointer by script; the reviewers get his paragraphs A to C and ALLOC-TRIM.
- **His Advisor's dates, merged by:** the trigger 15 December, the shot 18 December, the dummy and the hit
  22 December, the walkers and the punch 24 December, slopes and the end of Walk 27 December.
- **The docs diet (#121, not on main yet):** at that main-in take main's files, then run the decisions script again
  in a changed form (two files), never a hand merge of his words; lane 1's open lines go into its status file.
- **A Low to set right with the trigger's code:** `packages/e2e/tests/node/sources.spec.ts:397-399`'s comment.
## Next, in order
1. The trigger's step 2b, then 3 to 7. The count against 6,600 before and after each step.
2. The shot; the dummy and the hit; the walkers and the punch. Then ROADS-ROOM, then slopes (3,300, his) and the end of Walk.
## Open with his Advisor (none gates code)
The counting rule; how the readout's items reach him; whether the shot's merge waits for his ears; where the
shot's work is pushed between the trigger's READY and its merge; where entries of 29 and 30 November are filed.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes outside git:
`.gate/notes/shoot-1/` (`sources.md`, the plans, rulings and reads, step 3's design, the scripts, `his-words/`).
